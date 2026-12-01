// Part 2 · The Gherkin language: lessons 4 to 6.
// Lesson 4 reads a feature file the way the parser does, lesson 5 is about the step keywords
// and what each promises, and lesson 6 structures a feature with rules and backgrounds.
// Every feature runs against the café in projects/ (the "default" project) unless a cell says
// otherwise.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 2 · The Gherkin language';

  // The steps a lesson 4 challenge may use, shown in its prompt.
  const bookingSteps = g`Given {visitor} has booked a slot for a {item}
Given the {bench} bench is full
When {visitor} books a slot for a {item}
Then {visitor} holds {count} bookings
Then {visitor}'s {item} booking is at {slot}
Then the booking is accepted
Then the booking is refused because {reason}`;

  // A Python raw string holding a feature, for tests that compare with the starter.
  const py = text => `r'''${text}'''`;

  const sayWhyStarter = g`# Visitors book online instead of ringing Noor. These examples
# come from the example map for the story "Pick a slot on a form".
Feature: Booking a repair

  # Noor closes booking the evening before, so that the door list
  # is ready when Jo opens the café on Saturday morning.
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    # The steps that set the time are in cafe_steps.py.
    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: Just before the close
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: At the close
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
`;

  const whichRuleStarter = g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Example: A full bench refuses the booking
    Given the electrical bench is full
    When Sam books a slot for a lamp
    Then the booking is refused because the electrical bench is full
`;

  const groupStarter = g`Feature: Booking a repair

  Scenario: A second booking is accepted
    Given Sam has booked a slot for a lamp
    When Sam books a slot for a kettle
    Then Sam holds 2 bookings

  Scenario: Fourteen days before, booking is open
    Given it is 14 days before the session
    When Sam books a slot for a lamp
    Then Sam holds 1 booking

  Scenario: A third booking is refused
    Given Sam has booked a slot for a lamp
    And Sam has booked a slot for a kettle
    When Sam books a slot for a toaster
    Then the booking is refused because the booking limit is reached

  Scenario: Fifteen days before, booking has not opened
    Given it is 15 days before the session
    When Sam books a slot for a lamp
    Then the booking is refused because booking has not opened yet

  Scenario: The limit covers every bench
    Given Sam has booked a slot for a lamp
    And Sam has booked a slot for a jacket
    When Sam books a slot for a bike
    Then the booking is refused because the booking limit is reached
`;

  const extractStarter = g`Feature: The day of the session

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show

    Example: Ten minutes late
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      When the clock reaches 10:40
      Then Sam is a no-show
      And the 10:30 slot at the electrical bench is free

    Example: Nine minutes late
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      When 9 minutes pass
      Then Sam is not a no-show

    Example: Checked in on time
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      And Sam has checked in
      When the clock reaches 10:40
      Then Sam is not a no-show
`;

  const perRuleStarter = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then Sam holds no bookings

    Example: Cancelling too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel

    Example: Moving to a free slot
      Given Sam has booked the 12:00 slot for a lamp
      When Sam moves the lamp booking to 12:30
      Then Sam's lamp booking is at 12:30
      And the 12:00 slot at the electrical bench is free
`;

  // A hook that builds one café for the whole feature, so that examples leak into each other.
  const leakyHook = g`"""Builds one café for the whole feature, instead of one for each example."""

from cafe import Cafe, Clock


def before_feature(context, feature):
    context.cafe = Cafe(clock=Clock())
`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'feature-files',
      title: 'Anatomy of a feature file',
      category: part,
      minutes: 25,
      summary: 'Read a feature file the way the parser does: one line at a time. Every line is one token, a colon decides whether a keyword opens a section, and indentation decides nothing.',
      topics: ['Tokens', 'Keywords and colons', 'Descriptions and comments', 'Parse errors'],
      sections: [
        {
          title: 'One token per line',
          body: [
            'Lessons 1 to 3 read feature files the way a person does. The parser reads them differently, and most surprises in Gherkin come from the difference. The reference parser starts with a **scanner** that looks at one line at a time and gives each line exactly one **token**: a label saying what kind of line it is. Only then does the parser fit the tokens together into a feature, its rules and its examples.',
            'This cell does not run behave. It asks the reference parser for the token of every line in the file. Press Run.',
            { run: g`# Agreed with Noor and Ade at the volunteers' meeting in May.
@booking
Feature: Booking a repair
  Visitors book a 30-minute slot at the bench that repairs their item.

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given these bookings:
        | visitor | item   | slot  |
        | Sam     | lamp   | 10:00 |
        | Sam     | kettle | 10:30 |
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Sam's confirmation
      When Sam books a slot for a lamp
      Then Sam receives this confirmation:
        """
        Hello Sam,

        Your booking at the repair café is confirmed.

        Time: 10:00
        Room: Back room
        Item: lamp
        """
`, name: 'features/booking.feature', command: 'tokens', expect: `(1:1)Comment:/# Agreed with Noor and Ade at the volunteers' meeting in May./
(2:1)TagLine://1:@booking
(3:1)FeatureLine:()Feature/Booking a repair/
(4:1)Other:/  Visitors book a 30-minute slot at the bench that repairs their item./
(5:1)Other://
(6:3)RuleLine:()Rule/A visitor holds at most 2 bookings in one session/
(7:1)Empty://
(8:5)ScenarioLine:()Example/A third booking is refused/
(9:7)StepLine:(Context)Given /these bookings:/
(10:9)TableRow://11:visitor,21:item,30:slot
(11:9)TableRow://11:Sam,21:lamp,30:10:00
(12:9)TableRow://11:Sam,21:kettle,30:10:30
(13:7)StepLine:(Action)When /Sam books a slot for a toaster/
(14:7)StepLine:(Outcome)Then /the booking is refused because the booking limit is reached/
(15:7)StepLine:(Conjunction)And /Sam holds 2 bookings/
(16:1)Empty://
(17:3)RuleLine:()Rule/Every booking is confirmed with a message giving the time, the room and the item/
(18:1)Empty://
(19:5)ScenarioLine:()Example/Sam's confirmation/
(20:7)StepLine:(Action)When /Sam books a slot for a lamp/
(21:7)StepLine:(Outcome)Then /Sam receives this confirmation:/
(22:9)DocStringSeparator:()"""//
(23:1)Other:/Hello Sam,/
(24:1)Other://
(25:1)Other:/Your booking at the repair café is confirmed./
(26:1)Other://
(27:1)Other:/Time: 10:00/
(28:1)Other:/Room: Back room/
(29:1)Other:/Item: lamp/
(30:9)DocStringSeparator:()"""//
EOF
` },
            'Each line of output is one line of the file. `(9:7)` means line 9, column 7: the column where the text starts once the indentation is skipped. Then comes the token type, and for a keyword line the keyword and the rest of the line between slashes. A step\'s token also carries the type of its keyword in brackets; lesson 5 is about those types.',
            { table: { head: ['Token', 'A line that', 'In the file above'], rows: [
              ['`Comment`', 'starts with `#`', 'line 1'],
              ['`TagLine`', 'starts with `@`. Tags are lesson 9', 'line 2'],
              ['`FeatureLine`, `RuleLine`, `ScenarioLine`', 'starts with a title keyword and its colon. `BackgroundLine` and `ExamplesLine` are the same for `Background:` and `Examples:`', 'lines 3, 6, 8, 17 and 19'],
              ['`StepLine`', 'starts with a step keyword followed by a space', 'lines 9, 13 to 15, 20 and 21'],
              ['`TableRow`', 'starts with `|`. Tables are lesson 7', 'lines 10 to 12'],
              ['`DocStringSeparator`', 'opens or closes a doc string with `"""`. Doc strings are lesson 7', 'lines 22 and 30'],
              ['`Empty`', 'holds nothing but spaces', 'lines 7, 16 and 18'],
              ['`Other`', 'is anything else: description text, and the lines inside a doc string', 'lines 4, 5 and 23 to 29'],
            ] } },
            'Two places are worth a second look. Line 5 is blank, yet its token is `Other`, not `Empty`: the parser was reading the feature\'s description at that point, and there a blank line is part of the text. Lines 23 to 29 could hold anything at all, a `#` or a keyword included: inside a doc string every line is `Other` until the closing `"""`.',
            'So a token depends on how the line starts, and on what the parser expects at that point in the file. The rest of this lesson follows from those two facts.',
            { aside: 'The scanner, the parser and the compiler that turns the parsed file into test cases are three stages, and lesson 10 takes them in turn. The token view you just used is the first stage on its own. The Cucumber project generates its parser for JavaScript, Java, Ruby, Python and its other languages from one grammar, so all of them give these lines the same tokens.' },
          ],
        },
        {
          title: 'Title keywords take a colon, step keywords do not',
          body: [
            '`Feature:`, `Rule:`, `Example:`, `Scenario:`, `Background:` and `Examples:` are **title keywords**, and the colon is part of the keyword. `Feature` without its colon is not a keyword at all. **Step keywords**, `Given`, `When`, `Then`, `And`, `But` and `*`, are followed by a space and never by a colon.',
            'Acceptance criteria in a ticket are sometimes written with a colon after each keyword, and the habit carries over into feature files. The mistake is silent. Here is an example written that way:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given: Sam has booked a slot for a lamp
      And: Sam has booked a slot for a kettle
      When: Sam books a slot for a toaster
      Then: the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', command: 'tokens', expect: `(1:1)FeatureLine:()Feature/Booking a repair/
(2:1)Empty://
(3:3)RuleLine:()Rule/A visitor holds at most 2 bookings in one session/
(4:1)Empty://
(5:5)ScenarioLine:()Example/A third booking is refused/
(6:1)Other:/      Given: Sam has booked a slot for a lamp/
(7:1)Other:/      And: Sam has booked a slot for a kettle/
(8:1)Other:/      When: Sam books a slot for a toaster/
(9:1)Other:/      Then: the booking is refused because the booking limit is reached/
EOF
` },
            'None of the four lines is a step. `Given:` is not a step keyword, so line 6 is not a `StepLine`, and directly under a title line anything that is not a keyword is description text. The parser reads the four lines as the example\'s description. Now run the same file with behave:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given: Sam has booked a slot for a lamp
      And: Sam has booked a slot for a kettle
      When: Sam books a slot for a toaster
      Then: the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
0 steps passed, 0 failed, 0 skipped
` },
            'The example **passed**. It has no steps, so nothing could fail, and behave counts an example with nothing to fail as passed. It would pass in the same way against a café with no limit at all. The only clue is the last line: `0 steps passed`.',
            'The silence depends on where the colons are. A colon on a step after real steps is not taken for a description, because by then the parser expects another step, a table, a doc string or a new section. That one stops the parse with an error, which the last section of this lesson reads.',
            { pitfall: 'An example with no steps passes. When you add or edit an example, check that the count of steps went up. A count that does not move means the parser read your steps as something else.' },
          ],
        },
        {
          title: 'Indentation means nothing',
          body: [
            'The scanner skips the indentation before it looks at a line, and the parser never looks at it again. The column in `(9:7)` is recorded so that messages and tools can point at the right place. Two spaces per level is a convention, the one the Cucumber reference recommends, and it makes a file readable. It does not make it mean anything. The one exception is inside a doc string, where, in the reference\'s words, "the indentation inside the triple quotes, however, is significant"; lesson 7 covers it.',
            'What decides which rule an example belongs to is order. Once a `Rule:` line has appeared, every example after it belongs to that rule, until the next `Rule:` line or the end of the file. Here a writer added the last example at the end and indented it like the rules, meaning it to stand on its own, beside them:',
            { run: g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Example: A full bench refuses the booking
    Given the electrical bench is full
    When Sam books a slot for a lamp
    Then the booking is refused because the electrical bench is full
`, name: 'features/booking.feature', command: 'ast', expect: `Feature: Booking a repair   line 1
  Rule: A booking takes a free slot on the bench that repairs the item   line 3
    Example: A lamp goes to the electrical bench   line 5
      Step (Action) When Sam books a slot for a lamp   line 6
      Step (Outcome) Then Sam's lamp booking is at 10:00   line 7
  Rule: A visitor holds at most 2 bookings in one session   line 9
    Example: A third booking is refused   line 11
      Step (Context) Given Sam has booked a slot for a lamp   line 12
      Step (Conjunction) And Sam has booked a slot for a kettle   line 13
      Step (Action) When Sam books a slot for a toaster   line 14
      Step (Outcome) Then the booking is refused because the booking limit is reached   line 15
    Example: A full bench refuses the booking   line 17
      Step (Context) Given the electrical bench is full   line 18
      Step (Action) When Sam books a slot for a lamp   line 19
      Step (Outcome) Then the booking is refused because the electrical bench is full   line 20
` },
            'This cell shows the **syntax tree**, the parser\'s outline of the file, indented by what contains what. "A full bench refuses the booking" sits inside the limit rule, which has nothing to do with full benches. behave reads the file the same way:',
            { run: g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Example: A full bench refuses the booking
    Given the electrical bench is full
    When Sam books a slot for a lamp
    Then the booking is refused because the electrical bench is full
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp ... passed
      Then Sam's lamp booking is at 10:00 ... passed

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

    Example: A full bench refuses the booking
      Given the electrical bench is full ... passed
      When Sam books a slot for a lamp ... passed
      Then the booking is refused because the electrical bench is full ... passed

1 feature passed, 0 failed, 0 skipped
2 rules passed, 0 failed, 0 skipped
3 scenarios passed, 0 failed, 0 skipped
9 steps passed, 0 failed, 0 skipped
` },
            'behave\'s report indents the full-bench example as one of the limit rule\'s examples. Every example still passes, so nothing warns you. The cost is to the reader: the file no longer reads as the rule book, and when the limit rule changes, someone will edit or delete an example that was never about it. The fix is to move the example under the rule it illustrates.',
          ],
        },
        {
          title: 'One feature, in a fixed order',
          body: [
            'The grammar the Cucumber project publishes says what a file may hold, and in what order. Its rule for a feature is one line:',
            { code: 'Feature := FeatureHeader Background? ScenarioDefinition* Rule*\nRule    := RuleHeader Background? ScenarioDefinition*', lang: 'text', name: 'From the Gherkin grammar, simplified' },
            'Read it as: a feature header (its tags, the `Feature:` line and a description), then at most one background, then any number of examples that belong to no rule, then any number of rules. A rule has the same shape without the rules. A file holds at most one feature.',
            { list: [
              'A second `Feature:` line in a file is an error. One file, one feature.',
              'A `Background:` after an example is an error. Backgrounds are lesson 6.',
              'Examples that belong to no rule must come before the first `Rule:`. After it, as the previous section showed, they belong to a rule. From lesson 6 on, every example in this course sits under a rule, so that part of the grammar stays empty.',
            ] },
            'Here is the first mistake, two features in one file:',
            { run: g`Feature: Booking a repair

  Example: A lamp goes to the electrical bench
    When Sam books a slot for a lamp
    Then Sam's lamp booking is at 10:00

Feature: Cancelling a booking

  Example: Cancelling well ahead
    Given Sam has booked the 12:00 slot for a lamp
    When Sam cancels the lamp booking
    Then Sam holds no bookings
`, name: 'features/booking.feature', fails: 'ParserError' },
            'And the second, a background added at the bottom of a file:',
            { run: g`Feature: Booking a repair

  Example: A lamp goes to the electrical bench
    When Sam books a slot for a lamp
    Then Sam's lamp booking is at 10:00

  Background:
    Given it is 14 days before the session
`, name: 'features/booking.feature', fails: 'ParserError' },
            'Each time behave stops before running anything and names the line. Its `REASON` line says what the grammar says: one feature to a file, and a background before the examples.',
            { link: 'https://github.com/cucumber/gherkin', label: 'The reference parser and its grammar (GitHub)' },
          ],
        },
        {
          title: 'Descriptions',
          body: [
            'Any free text directly under a `Feature:`, `Rule:`, `Background:` or `Example:` line is a **description** of it. A description is kept in the syntax tree, where reports and documentation tools can show it, and it never runs.',
            'A description ends at the first line that starts with something the parser expects next. Under a feature or a rule, that is a title keyword or a tag. Under an example it is also a step keyword, and that causes a surprise:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A cancelled booking does not count
      Noor's answer to a red card from the mapping session.
      When Sam cancels, the slot goes back to the bench.
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings
`, name: 'features/booking.feature', command: 'tokens', expect: `(1:1)FeatureLine:()Feature/Booking a repair/
(2:1)Empty://
(3:3)RuleLine:()Rule/A visitor holds at most 2 bookings in one session/
(4:1)Empty://
(5:5)ScenarioLine:()Example/A cancelled booking does not count/
(6:1)Other:/      Noor's answer to a red card from the mapping session./
(7:7)StepLine:(Action)When /Sam cancels, the slot goes back to the bench./
(8:7)StepLine:(Context)Given /Sam has booked a slot for a lamp/
(9:7)StepLine:(Conjunction)And /Sam has cancelled the kettle booking/
(10:7)StepLine:(Action)When /Sam books a slot for a toaster/
(11:7)StepLine:(Outcome)Then /Sam holds 2 bookings/
EOF
` },
            'The writer meant two lines of explanation. The second begins with the word "When", so it is a step, line 7, of type Action, and it ends the description. The example now opens with an event nobody agreed and two `When` steps. Under a feature or a rule the same sentence would have been description text, because steps cannot appear there.',
            'What belongs in a description is what a reader needs to understand the examples and cannot get from them: why the feature exists, whose rule it is, the reasoning behind a number, the story or the conversation the examples came from.',
            { code: g`Feature: Booking a repair
  Visitors book a 30-minute slot at the bench that repairs their item,
  instead of ringing Noor. These examples come from the example map
  for the story "Pick a slot on a form".

  Rule: A visitor holds at most 2 bookings in one session
    Two bookings let a visitor bring a second item. The limit stops one
    visitor from filling a bench. Cancelled bookings do not count.

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached`, lang: 'gherkin', name: 'features/booking.feature' },
            { tip: 'Indent a description one level under its title line. The parser does not care, but a reader sees at once what the text describes, and a line that should have been a step stands out.' },
          ],
        },
        {
          title: 'Comments',
          body: [
            'A **comment** is a whole line that starts with `#`, after any indentation. Comments may go between any two lines of the file, except inside a doc string, where every line is text. A `#` anywhere else is an ordinary character. Here someone left a reminder at the end of a step:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings # todo: ask Noor about cancelled bookings
`, name: 'features/booking.feature', exits: 1 },
            'The reminder became part of the step\'s text. No step definition matches "Sam holds 2 bookings # todo: ask Noor about cancelled bookings", so the step is undefined, and behave\'s snippet for it includes the reminder.',
            'Comments and descriptions are both ignored when the examples run, and they have different readers. A **description** is for the people who read the examples, Noor included. A **comment** is for whoever maintains the file next: "the steps for times are in `cafe_steps.py`", "keep this in step with the door list feature". A question for Noor belongs in neither. It is a red card, with someone named to answer it, as lesson 2 said.',
            { compare: 'In Python, `#` starts a comment anywhere on a line. In Gherkin it does so only at the start of one. If you are used to trailing comments in Python, this is the habit to drop.' },
            { link: 'https://cucumber.io/docs/gherkin/reference/', label: 'Gherkin reference (Cucumber documentation): keywords, descriptions and comments' },
          ],
        },
        {
          title: 'Names',
          body: [
            'A feature is named for a **capability**: something the system lets people do, or something it keeps track of. "Booking a repair", "The waiting list", "The door list". The file is named the same way: `features/booking.feature`.',
            { table: { head: ['Name', 'Problem'], rows: [
              ['"As a visitor I want to book online"', 'A story. The story is finished in a week, and the rules it introduced stay'],
              ['"CAFE-212: pick a slot on a form"', 'A ticket. Nobody reading the file next year knows what it was'],
              ['"Sprint 14 booking changes"', 'A sprint. Next sprint\'s change to the same rule needs a new file, and the rule is split across two'],
              ['"BookingService"', 'A class. Noor does not know it exists, and it may be renamed'],
            ] } },
            'A capability outlives every story that changes it. When a rule changes, its examples change in the same file, and a list of feature files reads as a list of what the system does. Lesson 23 comes back to this, when the features become documentation. A rule is named with its statement, as the rule book words it, and lesson 6 is about naming examples.',
          ],
        },
        {
          title: 'Reading a parse error',
          body: [
            'When a file does not fit the grammar, both parsers say so before anything runs. Here a colon has crept onto a `Then` that follows other steps. This cell asks the reference parser for the test cases, so it shows the reference parser\'s message:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then: the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', command: 'pickles', fails: 'expected:' },
            'Read it in three parts. `(9:7)` is the line and the column. After `expected:` comes every token the parser would have accepted at that point, and after `got` the line it found. Here it would have taken the end of the file, a table, a doc string, another step, a tag, a new section, a comment or a blank line, and it got a line that is none of them. The list is a question to ask yourself: which of these did I mean this line to be? A step, so the colon goes.',
            'behave has a parser of its own, and it words the same error differently:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then: the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', fails: 'Parser failure' },
            { aside: ['behave\'s parser reports the **state** it was in, here `steps`, meaning it was reading an example\'s steps, and the line it could not fit. Sometimes it adds a `REASON` line, as it did for the background in the wrong place. The reference parser lists the tokens it expected instead. Both name the line, and the line is where to look.', 'The reference parser also carries on after an error, so one message can list several problems. When the first mistake is near the top, the parser can lose its place and report later lines that are fine. Fix the first problem and run again.'], title: 'In behave' },
          ],
        },
      ],
      takeaways: [
        'The parser reads one line at a time and gives each line one token. How the line starts, and where the parser is in the file, decide the token.',
        'Title keywords end in a colon; step keywords are followed by a space. `Given:` under a title line is description text, and an example with no steps passes.',
        'Indentation means nothing. An example belongs to the rule above it, however it is indented.',
        'One feature per file: header, at most one background, examples outside any rule, then rules.',
        'Descriptions are for readers and comments for maintainers. A comment is a whole line; a `#` after a step is part of the step.',
        'Name a feature for a capability, not a story, a ticket or a sprint.',
      ],
      quiz: [
        {
          kind: 'predict',
          q: 'The second example is indented under the first, and the third starts at the left margin. behave runs the file. What does its line counting the scenarios say?',
          name: 'features/booking.feature',
          format: 'scenarios',
          code: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
        Example: A third booking is refused
        Given Sam has booked a slot for a lamp
        And Sam has booked a slot for a kettle
        When Sam books a slot for a toaster
        Then the booking is refused because the booking limit is reached

Example: The limit covers every bench
  Given Sam has booked a slot for a lamp
  And Sam has booked a slot for a jacket
  When Sam books a slot for a bike
  Then the booking is refused because the booking limit is reached
`,
          answer: '3 scenarios passed, 0 failed, 0 skipped',
          explain: 'Indentation means nothing. An `Example:` line starts a new example wherever it is indented, so there are three, and all three belong to the rule above them. Each holds for the café.',
        },
        {
          q: 'Every step of an example is written with a colon: `Given: Sam has booked a slot for a lamp`, `When: Sam books a slot for a toaster`, and so on. What does behave report?',
          options: [
            { t: 'The example passes, with no steps run', ok: true, why: 'With a colon, none of the lines is a step. Directly under the `Example:` line they are read as its description, and an example with no steps has nothing to fail.' },
            { t: 'A parse error on the first step', why: 'That happens to a colon on a step after real steps. Straight after a title line, free text is a description, which is allowed.' },
            { t: 'The same as without the colons: the colon is ignored', why: 'The colon decides the token. `Given:` is not a step keyword, so the line is not a step.' },
            { t: 'Every step is undefined', why: 'An undefined step is a step with no matching definition. These lines are not steps at all, so behave never looks for definitions.' },
          ],
        },
        {
          q: 'A step reads `Then Sam holds 2 bookings # todo`. Is `# todo` a comment?',
          options: [
            { t: 'No. It is part of the step\'s text, so behave looks for a definition of "Sam holds 2 bookings # todo"', ok: true, why: 'A comment must be a whole line starting with `#`. Anywhere else, `#` is an ordinary character.' },
            { t: 'Yes. Everything after `#` is ignored, as in Python', why: 'That is Python\'s rule. In Gherkin a comment is only a line that starts with `#`.' },
            { t: 'Yes, but only because there is a space before the `#`', why: 'Spaces make no difference. The line starts with `Then`, so the whole line is a step.' },
          ],
        },
        {
          q: 'Where can a description go?',
          options: [
            { t: 'Directly under a `Feature:`, `Rule:`, `Background:` or `Example:` line, before anything else that belongs to it', ok: true, why: 'A description is the free text that follows a title line. It ends at the first line the parser expects next, such as a step or another title.' },
            { t: 'Anywhere, as long as it is indented more than the steps around it', why: 'Indentation means nothing. A line of free text after a step is a parse error however far it is indented.' },
            { t: 'Only under the `Feature:` line', why: 'Rules, backgrounds and examples can each have a description too.' },
            { t: 'After the last step of an example', why: 'There the parser expects a step, a table, a doc string or a new section. Free text is an error.' },
          ],
        },
        {
          q: 'Which line of this file stops the parse?',
          code: g`@booking
Feature: Booking a repair
  # Rules agreed in May.

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      Noor checked this one with Ade.
`,
          lang: 'gherkin',
          name: 'features/booking.feature',
          command: 'pickles',
          verify: "got 'Noor checked this one with Ade.'",
          options: [
            { t: '`Noor checked this one with Ade.`', ok: true, why: 'After a step the parser expects another step, a table, a doc string, a comment or a new section. Free text fits none of them. As a comment, with `#` in front, it would be fine.' },
            { t: '`# Rules agreed in May.`', why: 'A comment is allowed between any two lines, including in the middle of a description.' },
            { t: '`@booking`', why: 'A tag line may come before `Feature:`. Lesson 9 is about tags.' },
            { t: '`Rule: A visitor holds at most 2 bookings in one session`', why: 'A rule may follow the feature\'s header directly. Nothing has to come between them.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these keywords are written with a colon?',
          options: [
            { t: '`Feature`', ok: true },
            { t: '`Rule`', ok: true },
            { t: '`Example`', ok: true },
            { t: '`Background`', ok: true },
            { t: '`Given`', why: 'A step keyword is followed by a space. `Given:` makes the line something other than a step.' },
            { t: '`And`', why: 'A step keyword, like `Given`. No colon.' },
          ],
          hint: 'Title keywords take a colon. There are four here.',
        },
        {
          q: 'Which is the best name for the feature that holds the examples for the booking limit and the booking window?',
          options: [
            { t: '"Booking a repair"', ok: true, why: 'It names a capability. Every story that changes booking adds or changes examples in this one file.' },
            { t: '"Sprint 14: online booking"', why: 'A sprint ends. The next change to the same rules would need another file, and the rules would be split between them.' },
            { t: '"CAFE-212 Pick a slot on a form"', why: 'A ticket is one change. The rules outlive it, and a reader next year will not know what CAFE-212 was.' },
            { t: '"BookingService tests"', why: 'It names a class and calls the examples tests. Noor reads this file, and she does not know what BookingService is.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'three-parse-errors',
          title: 'Three parse errors',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          command: 'pickles',
          prompt: [
            'This file has three mistakes, and neither parser accepts it. The console shows the reference parser\'s view: its errors while the file is broken, and its test cases once the file parses. Fix one error at a time, from the top, and run again after each.',
            'Keep both examples, and keep the note about Noor and Ade as a comment.',
          ],
          starter: g`Feature Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
      Noor to confirm with Ade

    Example A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
      # Noor to confirm with Ade

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          hints: [
            'The first error is on line 1. Every line after it is reported only because the parser never found a feature.',
            'Title keywords need their colon: `Feature:` and `Example:`. A note between steps must be a comment.',
            'Write `Feature: Booking a repair`, `# Noor to confirm with Ade` and `Example: A third booking is refused`.',
          ],
          tests: [
            { label: 'Both parsers accept the file', body: g`must_parse()` },
            { label: 'Both examples are there and pass', body: g`must_parse()
names = [s.name for s in scenarios()]
assert names == ["A second booking is accepted", "A third booking is refused"], f"the examples are {names}; keep both, with their names"
must_run()` },
            { label: 'The note is a comment', body: g`must_parse()
comments = [c["text"] for c in doc().get("comments", [])]
assert any("Noor to confirm with Ade" in c for c in comments), "keep the note as a comment: a whole line starting with #"` },
            { label: 'The examples still pin the limit down', body: g`must_parse()
must_catch("limit-3")` },
          ],
        },
        {
          id: 'the-silent-colon',
          title: 'The silent colon',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Both examples pass. One of them checks nothing: it passes against a café that allows three bookings, or any number. Find out why from the count of steps, and repair it without changing the words of any step.',
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given: Sam has booked a slot for a lamp
      And: Sam has booked a slot for a kettle
      When: Sam books a slot for a toaster
      Then: the booking is refused because the booking limit is reached
`,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          hints: [
            'Two examples, seven step lines, and the console counts three steps. Which lines are not steps?',
            'Step keywords never take a colon. With one, the lines under the `Example:` line are its description.',
            'Remove the colon after each of `Given`, `And`, `When` and `Then` in the second example. If you remove only some, the parser reports an error or still reads some lines as description.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'Every example has steps', body: g`for example in scenarios():
    assert example.steps, f"“{example.name}” has no steps: its lines are read as a description"
assert len(steps()) == 7, f"the file has {len(steps())} steps; it should have 7"` },
            { label: 'It fails against a café that allows three bookings', body: g`must_catch("limit-3", message="Every example passes against a café that allows three bookings. The third booking example has to run its steps to catch it.")` },
          ],
        },
        {
          id: 'say-why',
          title: 'Say why',
          level: 'core',
          file: 'features/booking.feature',
          prompt: [
            'The writer of this file explained the feature and its rule in comments, where only the next maintainer will look. Two of the comments are for Noor and anyone else who reads the examples: make them **descriptions** of the feature and of the rule. The third is a note for the maintainer: leave it as a comment.',
            'Nothing that runs may change: the file must compile to the same test cases as before. The console shows behave\'s plain report, which leaves descriptions out, so check your work with the tests.',
          ],
          starter: sayWhyStarter,
          solution: g`Feature: Booking a repair
  Visitors book online instead of ringing Noor. These examples
  come from the example map for the story "Pick a slot on a form".

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before
    Noor closes booking the evening before, so that the door list
    is ready when Jo opens the café on Saturday morning.

    # The steps that set the time are in cafe_steps.py.
    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: Just before the close
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: At the close
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
`,
          hints: [
            'A description is free text directly under its title line. A comment above the title line belongs to nothing.',
            'Move the first two lines under `Feature: Booking a repair`, and the next two under the `Rule:` line, without their `#`.',
            'Indent each description one level under its title line. Leave `# The steps that set the time are in cafe_steps.py.` where it is.',
          ],
          tests: [
            { label: 'The same test cases as before', body: 'must_have_same_pickles(' + py(sayWhyStarter) + ', message="the test cases changed: a description must not turn into a step, and no step may change")' },
            { label: 'The feature has a description', body: g`described = feature_node().get("description", "").lower()
assert described.strip(), "the Feature has no description: put the explanation directly under the Feature line, without #"
assert "ringing noor" in described and "example map" in described, "the feature's description should say what the first comment said"` },
            { label: 'The rule has a description', body: g`(rule,) = [child["rule"] for child in feature_node()["children"] if "rule" in child]
described = rule.get("description", "").lower()
assert described.strip(), "the Rule has no description: put its explanation directly under the Rule line, without #"
assert "door list" in described, "the rule's description should say what the second comment said"` },
            { label: 'The note for maintainers is still a comment', body: g`comments = " ".join(c["text"] for c in doc().get("comments", []))
assert "cafe_steps.py" in comments, "keep the note about cafe_steps.py as a comment"
assert "ringing Noor" not in comments and "door list" not in comments, "the explanations for readers should be descriptions now, not comments"
must_run()` },
          ],
        },
        {
          id: 'which-rule-owns-it',
          title: 'Which rule owns it?',
          level: 'core',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Every example passes, and two of them are under the wrong rule. One was added at the end of the file and indented to stand on its own; the other was pasted under the first rule it found. Move each example under the rule it illustrates, so that the file reads as the rule book. Change nothing inside the examples.',
          ],
          starter: whichRuleStarter,
          solution: g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    Example: A full bench refuses the booking
      Given the electrical bench is full
      When Sam books a slot for a lamp
      Then the booking is refused because the electrical bench is full

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached
`,
          hints: [
            'Read the console: behave\'s report indents each example under the rule that owns it. Which rule owns "A full bench refuses the booking"?',
            'An example belongs to the last `Rule:` line above it. The full-bench example is about benches; "The limit covers every bench" is about the limit.',
            'Cut "The limit covers every bench" from under the bench rule and paste it at the end of the limit rule; cut "A full bench refuses the booking" from the end and paste it after "A lamp goes to the electrical bench".',
          ],
          tests: [
            { label: 'Every example still passes', body: g`must_run()` },
            { label: 'The bench rule owns the bench examples', body: g`owned = rules().get("A booking takes a free slot on the bench that repairs the item", [])
assert sorted(owned) == ["A full bench refuses the booking", "A lamp goes to the electrical bench"], f"the bench rule owns {owned}"` },
            { label: 'The limit rule owns the limit examples', body: g`owned = rules().get("A visitor holds at most 2 bookings in one session", [])
assert sorted(owned) == ["A second booking is accepted", "A third booking is refused", "The limit covers every bench"], f"the limit rule owns {owned}"` },
            { label: 'No example changed', body: 'assert sorted(test_cases()) == sorted(test_cases(source=' + py(whichRuleStarter) + ')), "move whole examples, and change nothing inside them"' },
          ],
        },
      ],
    },

    {
      id: 'given-when-then',
      title: 'Given, When, Then',
      category: part,
      minutes: 35,
      summary: 'Each step keyword makes a promise to the reader: Given is a state, When is the one event, Then is something somebody could see. Keep the promise, and know how behave uses the keyword to find the step.',
      topics: ['Context, event, outcome', 'And, But and *', 'Keywords and matching', 'House style'],
      sections: [
        {
          title: 'A scenario is a state transition',
          body: [
            'An example describes the world before something happens, the one thing that happens, and the world after it. Martin Fowler, in "Given When Then" (2013), puts it this way: the given part "describes the state of the world before you begin the behavior you\'re specifying", the when section "is that behavior that you\'re specifying", and the then section "describes the changes you expect due to the specified behavior".',
            'The shape will be familiar from testing. Fowler points out that it matches what Gerard Meszaros calls the Four-Phase Test: setup is Given, exercise is When, verify is Then. The fourth phase, teardown, has no keyword. In the café it happens outside the example, because each example starts with a fresh café; lesson 18 is about that.',
            'Here is an example for the waiting list rule (R5), followed step by step. Watch what each kind of step does to the café.',
            { run: g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered the 10:00 slot
`, name: 'features/waiting_list.feature', expect: `Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio ... passed
      And the electrical bench is full ... passed
      And Lena is on the waiting list for the electrical bench ... passed
      When Sam cancels the radio booking ... passed
      Then Lena is offered the 10:00 slot ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
5 steps passed, 0 failed, 0 skipped
` },
            { table: { head: ['Step', 'Kind', 'The café after it'], rows: [
              ['(before the first step)', '', 'A fresh café. It is 12:00, seven days before the session, so booking is open. Every bench has six free slots and nobody is waiting.'],
              ['`Given Sam has booked a slot for a radio`', 'context', 'Sam holds the 10:00 slot at the electrical bench, the first free one. Five slots there are free.'],
              ['`And the electrical bench is full`', 'context', 'Five other visitors hold 10:30 to 12:30. No slot is free.'],
              ['`And Lena is on the waiting list for the electrical bench`', 'context', 'The waiting list for the electrical bench holds Lena.'],
              ['`When Sam cancels the radio booking`', 'event', 'Sam\'s booking is cancelled. The 10:00 slot is offered to Lena and held for her for 24 hours, so it is still not free. Lena has left the waiting list and has a message about the slot.'],
              ['`Then Lena is offered the 10:00 slot`', 'outcome', 'Nothing changes. The step looks at the café and compares.'],
            ] } },
            'The three givens build a situation. They are not what the example is about; they are what has to be true for it to make sense. The event is the one change the example exists to show, and it changes more than its own subject: Sam cancels, and Lena gets an offer. The outcome reads the result and changes nothing.',
            { compare: 'Arrange, act, assert is the same shape. The difference is the audience: a pytest test arranges with code only a developer reads, and this example arranges with sentences Noor can check.' },
            { link: 'https://martinfowler.com/bliki/GivenWhenThen.html', label: 'Martin Fowler: Given When Then (2013)' },
          ],
        },
        {
          title: 'Given: a state, not a history of clicks',
          body: [
            'A `Given` puts the world in a state: "Sam has booked a slot for a lamp". It says what is true when the event happens, not how it came to be true. Present perfect, "has booked", is the natural grammar for that: a state now, the result of something earlier.',
            'The café\'s first suite was written against its booking form, and its examples set up their context by working the form. Every booking in this example\'s context is spelled out as clicks:',
            { code: g`Example: A third booking is refused
  Given Sam is logged in
  When Sam opens the booking page
  And Sam chooses "lamp" in the "Item" list
  And Sam clicks "Book"
  And Sam chooses "kettle" in the "Item" list
  And Sam clicks "Book"
  And Sam books a slot for a toaster
  Then the booking is refused because the booking limit is reached`, lang: 'gherkin', name: 'Smell: the context, clicked through the form' },
            'Three things are wrong with it. The fact that matters, Sam already holds two bookings, is never stated; the reader has to count clicks to find it. The example breaks when the form changes, though the rule has not. And it has six actions before the one it is about, so the reader cannot tell which event the example exists to show.',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'The repair states the context as facts. How those facts are made true is the step definition\'s business, not the reader\'s: the catalogue\'s definition books directly with the café and never goes near a form. Dan North\'s advice in "What\'s in a Story?" (2007) applies to the content of the givens too: they "should define all of, and no more than, the required context".',
            { link: 'https://dannorth.net/blog/whats-in-a-story/', label: 'Dan North: What\'s in a Story? (2007)' },
          ],
        },
        {
          title: 'When: the one event',
          body: [
            'The `When` is the event the example is about, and there is one. The example\'s name says what is different about it, and the `When` is usually where the difference shows.',
            'The event is often a person\'s action, such as "Sam books a slot for a toaster". It does not have to be. It can come from another system, or from time passing. The no-show rule (R6) has no actor at all: nobody does anything, and at ten minutes past the start of the slot, Sam becomes a no-show.',
            { run: g`Feature: The day of the session

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show

    Example: Ten minutes late
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      When the clock reaches 10:40
      Then Sam is a no-show
`, name: 'features/no_show.feature', expect: `Feature: The day of the session

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show

    Example: Ten minutes late
      Given Sam has booked the 10:30 slot for a lamp ... passed
      And it is 10:30 on the day of the session ... passed
      When the clock reaches 10:40 ... passed
      Then Sam is a no-show ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'The clock reaching 10:40 is the event. It is written as a `When` because it is the change the example is about, and the café\'s step definition moves the café\'s own clock rather than waiting ten minutes. Lesson 21 is about controlling time like this.',
            { pitfall: 'A second `When` usually means a second behaviour. "Sam moves the booking, then cancels it" is two examples, each with its own context. The example that has both fails for two reasons and is named for neither.' },
          ],
        },
        {
          title: 'Then: something somebody could observe',
          body: [
            'A `Then` states an outcome that someone could see: the door list, a message, a refusal and its reason, a waiting list. Noor can check those. She cannot check a row in a database or a field on an object, and an example that asserts one has stopped being about the café\'s behaviour.',
            { code: g`Example: Sam's booking is on the door list
  Given Lena has booked the 11:00 slot for a jacket
  When Sam books the 10:30 slot for a lamp
  Then the bookings table has 2 rows`, lang: 'gherkin', name: 'Smell: an outcome nobody can see' },
            'The bookings table is storage. Two rows prove that two bookings were saved, and nothing about what the door volunteer sees. The door list is what the rule (R10) is about, so the outcome should be the door list:',
            { run: g`Feature: The door list

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: Sam's booking is on the door list
      Given Lena has booked the 11:00 slot for a jacket
      When Sam books the 10:30 slot for a lamp
      Then the door list shows:
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |
`, name: 'features/door_list.feature', expect: `Feature: The door list

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: Sam's booking is on the door list
      Given Lena has booked the 11:00 slot for a jacket ... passed
      When Sam books the 10:30 slot for a lamp ... passed
      Then the door list shows: ... passed
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
3 steps passed, 0 failed, 0 skipped
` },
            'The table under the step is the door list as Jo sees it. Lesson 7 is about tables; here, notice what the outcome now pins down that the row count did not: the order, the names and the statuses. A café that listed bookings in the order they were made would pass "the bookings table has 2 rows" and fail this.',
            'A `Then` only looks. It must not book, cancel or move anything, or the next `Then` checks a café the event did not produce.',
          ],
        },
        {
          title: 'And, But and *',
          body: [
            '`And` and `But` continue the kind of the step before them. Three givens read better as `Given`, `And`, `And` than as three `Given` lines, and the parser treats the `And` lines as givens. `But` is the same with a contrast in it, usually for an outcome that says something did not happen or stayed the same.',
            '`*` is a bullet, for steps that read like a list. The reference parser gives it no kind of its own, because `*` is a keyword of every kind. This cell shows the test case the reference parser compiles, with each step\'s kind:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      But Sam holds 2 bookings
      * Sam's lamp booking is at 10:00
`, name: 'features/booking.feature', command: 'pickles', expect: `Pickle 1: A third booking is refused
  Context  Sam has booked a slot for a lamp
  Context  Sam has booked a slot for a kettle
  Action   Sam books a slot for a toaster
  Outcome  the booking is refused because the booking limit is reached
  Outcome  Sam holds 2 bookings
  Unknown  Sam's lamp booking is at 10:00
1 pickle
` },
            'The compiler calls givens Context, the event Action and outcomes Outcome. The `And` became a context, like the `Given` before it, and the `But` an outcome, like the `Then`. The `*` is Unknown: in the reference compiler, `*` does not inherit.',
            'behave does make `*` inherit. Run the same file:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      But Sam holds 2 bookings
      * Sam's lamp booking is at 10:00
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed
      But Sam holds 2 bookings ... passed
      * Sam's lamp booking is at 10:00 ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
6 steps passed, 0 failed, 0 skipped
` },
            'The `*` step passed. The catalogue defines "Sam\'s lamp booking is at 10:00" only as an outcome, and, as the next section shows, behave matches a step only against definitions of its own kind. So behave took the `*` for an outcome: the kind of the step before it.',
            'This course uses `And` and `But`, and keeps `*` for the rare list that really is a list.',
          ],
        },
        {
          title: 'The keyword is part of the binding',
          body: [
            'The Cucumber reference says that keywords "are not taken into account when looking for a step definition". In Cucumber, a step definition matches a line\'s text, and `Given`, `When` and `Then` are there for the reader.',
            'behave is different, and so is pytest-bdd. A step definition is registered as a given, a when or a then, and a step is matched only against definitions of its own kind. The catalogue has "Sam has booked a slot for a lamp" as a given and "Sam books a slot for a lamp" as a when. Here both are used under the wrong keyword:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam has booked a slot for a toaster
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', exits: 1 },
            'behave found no **when** called "Sam has booked a slot for a toaster", so the step is undefined, though a given with exactly that text exists. Its snippet starts with `@when`.',
            'The two steps are not two spellings of one idea. "Sam has booked a slot for a lamp" promises a state, and "Sam books a slot for a lamp" promises an event whose result the example will check. The catalogue\'s Python keeps the promises differently:',
            { code: g`@given("{visitor} has booked a slot for a {item}")
def step_has_booked(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_books(context, visitor, item):
    _refusal(context, lambda: context.cafe.book(visitor, item))`, name: 'features/steps/cafe_steps.py' },
            'The given books, and if the café refuses, the example stops with an error: its context could not be set up, so it says nothing either way. The when keeps a refusal for a `Then` to check, because a refusal is a possible outcome of the event. One wording per promise, and each keyword where it belongs.',
            { link: 'https://cucumber.io/docs/gherkin/reference/', label: 'Gherkin reference (Cucumber documentation): steps and their keywords' },
            { aside: ['behave matches by keyword, as the cell above shows. A `*` takes the kind of the step before it.', 'behave also refuses a scenario that starts with `And` or `But`, when there is no background before it to continue from. The reference parser accepts it and gives the step the kind Unknown. Run both:', { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      And Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', command: 'pickles', expect: `Pickle 1: A third booking is refused
  Unknown  Sam has booked a slot for a lamp
  Unknown  Sam has booked a slot for a kettle
  Action   Sam books a slot for a toaster
  Outcome  the booking is refused because the booking limit is reached
1 pickle
` }, { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      And Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', fails: 'AND-STEP REQUIRES' }, 'Start every example with `Given`, or with `When` when it needs no context. Both parsers accept that.'], title: 'In behave' },
          ],
        },
        {
          title: 'House grammar',
          body: [
            'Gherkin has no rules about grammar, and the people who write about it disagree. A suite needs one convention, kept everywhere, because two phrasings of one step are two step definitions. This course\'s convention:',
            { list: [
              '**Third person, with named people.** "Sam books a slot", not "I book a slot" or "the user books a slot". A name carries who it is: Sam is a visitor, Noor is the coordinator, and Ade runs the electrical bench. "The user" carries nothing, and "I" means a different person in every example.',
              '**Present tense.** "Sam has booked", "Sam books", "the booking is refused". The example describes what is true, in the order it happens.',
              '**No "should".** "The booking is refused", not "the booking should be refused". The example states the outcome; checking it is the runner\'s job.',
            ] },
            'You will meet the others, and they are not wrong, only different:',
            { table: { head: ['Convention', 'Example', 'Who recommends it'], rows: [
              ['Third person, present tense throughout', '`Given Sam has booked a slot` · `When Sam books a slot` · `Then the booking is refused`', 'Andrew Knight, "BDD 101: Writing Good Gherkin" (2017): "use present tense for all step types", in the third person. This course follows it'],
              ['Past tense for Given, present for When, future for Then', '`Given Sam booked a slot` · `When Sam books a slot` · `Then the booking will be refused`', 'Gojko Adzic, "How to get the most out of Given-When-Then" (2015), so that givens read as preconditions and thens as expectations'],
              ['First person', '`Given I have booked a slot` · `When I book a slot`', 'Written from the user\'s point of view, so "I" is a different person in each example. Knight argues for the third person instead'],
              ['"should" in outcomes', '`Then the booking should be refused`', 'Reads as an expectation rather than a fact. Neither Knight\'s examples nor Adzic\'s use it'],
            ] } },
            { tip: 'When you join a project, read its step catalogue before writing a step, and follow its grammar even where it is not yours. A suite in one consistent style beats a suite in the best style mixed with the old one.' },
            { link: 'https://automationpanda.com/2017/01/30/bdd-101-writing-good-gherkin/', label: 'Andrew Knight: BDD 101, Writing Good Gherkin (2017)' },
            { link: 'https://gojko.net/2015/02/25/how-to-get-the-most-out-of-given-when-then/', label: 'Gojko Adzic: How to get the most out of Given-When-Then (2015)' },
          ],
        },
        {
          title: 'Order and count',
          body: [
            'Givens first, then one `When`, then the outcomes. Neither parser enforces it: the example in this lesson\'s challenge "Two events, two examples" has a `When` after a `Then`, and behave runs it. The order is a convention, and the sources agree on it. Knight writes that "Given-When-Then steps must appear in order and cannot repeat", and Adzic that each scenario "should ideally have only one When clause".',
            'Three to five steps is a good size. Fewer than three usually means a missing context or a missing outcome. More than five usually means detail the rule does not depend on, or two behaviours in one example; lessons 11 and 12 are about each. Knight\'s own limit is looser, fewer than ten.',
            { table: { head: ['The example has', 'It probably needs'], rows: [
              ['no `Given`', 'nothing, if the fresh café is the context. "A lamp goes to the electrical bench" starts from an empty café'],
              ['no `When`', 'a look: either the event is hidden in a given, or the example checks a state as it stands, such as the door list after some bookings, which can be fine'],
              ['no `Then`', 'an outcome. Without one it passes against any café'],
              ['two `When` steps', 'splitting into two examples'],
              ['eight steps', 'the detail moving into step definitions, or a split'],
            ] } },
          ],
        },
      ],
      takeaways: [
        'A scenario is a state transition: givens build the state, one When changes it, thens observe the result.',
        'A Given states a fact, not the clicks that made it true. A Then states something a person could see, not storage.',
        'The When is often an action, and can be another system or the clock.',
        '`And` and `But` take the kind of the step before them. In behave so does `*`; the reference compiler calls it Unknown.',
        'behave and pytest-bdd match a step only against definitions of its own kind. "Sam has booked" and "Sam books" are different steps with different promises.',
        'House style: third person, named people, present tense, no "should", givens then one When then outcomes, three to five steps.',
      ],
      quiz: [
        {
          q: 'What kind of step is "Sam has checked in"?',
          options: [
            { t: 'Context: a Given', ok: true, why: 'It states something already true when the event happens. "Has checked in" describes a state.' },
            { t: 'Action: a When', why: 'The action would be "Sam checks in". "Has checked in" is the state that action leaves behind.' },
            { t: 'Outcome: a Then', why: 'It could be checked as an outcome in some example, but the wording describes a state to start from, which is what givens do.' },
          ],
        },
        {
          q: 'What kind of step is "the clock reaches 10:40", in an example for the no-show rule?',
          options: [
            { t: 'Action: a When', ok: true, why: 'It is the event the example is about. Nobody acts, but something changes, and the outcome follows from it.' },
            { t: 'Context: a Given', why: 'A given sets the time before the event, as "it is 10:30 on the day of the session" does. Reaching 10:40 is the change that makes Sam a no-show.' },
            { t: 'Outcome: a Then', why: 'Nobody checks the clock. The outcome is that Sam is a no-show.' },
          ],
        },
        {
          q: 'Which of these outcomes could Noor check herself?',
          options: [
            { t: '`Then Lena is told about the free slot`', ok: true, why: 'A message to a visitor is something a person sees. Noor can ask Lena.' },
            { t: '`Then the offers list has 1 entry`', why: 'That is a data structure inside the system. It might be right while Lena is never told.' },
            { t: '`Then the booking\'s status field is "cancelled"`', why: 'A field on an object is storage. What a person sees of a cancellation is, for example, a free slot or a message.' },
            { t: '`Then the café saves the booking`', why: 'Saving is how, not what. What anyone can observe is that the booking appears, for example on the door list.' },
          ],
        },
        {
          q: 'An example starts: `Given Sam opens the booking page and clicks "Book" twice`. What is wrong with it?',
          options: [
            { t: 'It says how the context was reached through the form instead of stating it, so the fact that Sam holds two bookings is hidden and the example breaks when the form changes', ok: true, why: 'A given should state the situation: "Sam has booked a slot for a lamp", "And Sam has booked a slot for a kettle".' },
            { t: 'A Given may not contain the word "and"', why: 'Gherkin has no such rule. The problem is that the step describes clicks rather than a state.' },
            { t: 'Nothing, as long as a step definition exists for it', why: 'A step definition makes it run. It does not make it readable, or stable when the form is redesigned.' },
          ],
        },
        {
          kind: 'predict',
          q: 'The catalogue defines "Sam has booked a slot for a kettle" only with `@given`. behave runs this file. What does its line counting the scenarios say?',
          name: 'features/booking.feature',
          format: 'scenarios',
          exits: 1,
          code: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam has booked a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          answer: '1 scenario passed, 0 failed, 1 error, 0 skipped',
          explain: 'In the first example, the `When` has the text of a given, and behave looks only at when definitions for it, so it is undefined and the example is an error. The second example uses each step under its own keyword and passes.',
          hint: 'behave matches a step only against definitions registered with its own keyword.',
        },
        {
          q: 'An `And` follows a `Then`. What kind of step is it?',
          options: [
            { t: 'An outcome, like the Then before it', ok: true, why: '`And` continues the kind of the step before it, in both parsers. behave matches it against then definitions.' },
            { t: 'A context, because `And` always means Given', why: '`And` has no kind of its own. After a `Then`, it is an outcome.' },
            { t: 'Unknown', why: 'That is the reference compiler\'s kind for `*`, and for an `And` with nothing before it. After a `Then`, an `And` is an outcome.' },
          ],
        },
        {
          q: 'Which example holds two behaviours?',
          lang: 'gherkin',
          code: g`Example: A — A third booking is refused
  Given Sam has booked a slot for a lamp
  And Sam has booked a slot for a kettle
  When Sam books a slot for a toaster
  Then the booking is refused because the booking limit is reached
  And Sam holds 2 bookings

Example: B — Cancelling and rebooking
  Given Sam has booked a slot for a lamp
  When Sam cancels the lamp booking
  Then Sam holds no bookings
  When Sam books a slot for a kettle
  Then Sam holds 1 booking

Example: C — The first visitor on the list is offered the slot
  Given Sam has booked a slot for a radio
  And the electrical bench is full
  And Lena is on the waiting list for the electrical bench
  When Sam cancels the radio booking
  Then Lena is offered a slot`,
          options: [
            { t: 'B', ok: true, why: 'Two events, each with its own outcome: a cancellation and a booking. It is two examples, and its name has "and" in it.' },
            { t: 'A', why: 'One event with two outcomes. Both outcomes are results of the refused booking, so they belong together.' },
            { t: 'C', why: 'Three givens and one event. A long context is not a second behaviour.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which steps are in this course\'s house style?',
          options: [
            { t: '`Given Sam has booked a slot for a lamp`', ok: true },
            { t: '`When Sam books a slot for a toaster`', ok: true },
            { t: '`Then the booking is refused because the booking limit is reached`', ok: true },
            { t: '`Then Sam should hold 2 bookings`', why: 'The house style states outcomes without "should".' },
            { t: '`Given I have booked a slot for a lamp`', why: 'First person. Steps name the person: Sam.' },
            { t: '`When the user books a slot for a toaster`', why: '"The user" says nothing about who. Name the visitor.' },
            { t: '`Then Sam held 2 bookings`', why: 'Past tense. The house style is present tense throughout.' },
          ],
          hint: 'There are three.',
        },
      ],
      challenges: [
        {
          id: 'right-keyword',
          title: 'The right keyword',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Every step here exists in the catalogue, and behave reports most of them as undefined. The writer treated the keywords as decoration. Give each step the keyword that matches what it promises, and the catalogue\'s definition. Change only keywords, never the words after them.',
            'These are the catalogue\'s steps for these examples, each under its own keyword:',
            { text: bookingSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      And Sam books a slot for a kettle
      And the booking is accepted

    Example: A third booking is refused
      When Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      Then Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          hints: [
            'The snippets behave prints show which keyword each undefined step was taken for. Compare with the list in the prompt.',
            '"has booked" is a given, "books" is a when, and "is accepted" and "is refused" are thens. An `And` takes the kind of the step before it.',
            'In the first example: `Given`, `When`, `Then`. In the second: `Given`, `And`, `When`, `Then`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'Only keywords changed', body: g`assert step_texts() == ["Sam has booked a slot for a lamp", "Sam books a slot for a kettle", "the booking is accepted", "Sam has booked a slot for a lamp", "Sam has booked a slot for a kettle", "Sam books a slot for a toaster", "the booking is refused because the booking limit is reached"], "change the keywords only, not the words of any step"` },
            { label: 'Each example has one event and an outcome', body: g`for example in scenarios():
    assert len(example.actions()) == 1, f"“{example.name}” has {len(example.actions())} When steps; it needs one"
    assert example.outcomes(), f"“{example.name}” has no Then"` },
            { label: 'They pin the limit to 2', body: g`must_catch("limit-1")
must_catch("limit-3")` },
          ],
        },
        {
          id: 'state-not-clicks',
          title: 'State, not clicks',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'This example comes from the café\'s first suite, written against the booking form. It passes today. Next month the form is redesigned: its labels change, and so does the button. Rewrite the context as the state it sets up, using the catalogue\'s steps, so that the example says what it is about and survives the redesign.',
            { text: bookingSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam is logged in
      When Sam opens the booking page
      And Sam chooses "lamp" in the "Item" list
      And Sam clicks "Book"
      And Sam chooses "kettle" in the "Item" list
      And Sam clicks "Book"
      And Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          hints: [
            'What does the context leave true? Count the bookings Sam holds before the toaster.',
            'Two bookings: a lamp and a kettle. The catalogue has a given that states a booking as a fact.',
            'Replace everything before the toaster with `Given Sam has booked a slot for a lamp` and `And Sam has booked a slot for a kettle`, and make the toaster line the `When`.',
          ],
          tests: [
            { label: 'The example passes', body: g`must_run()` },
            { label: 'No step mentions the form', body: g`found = banned(["logged in", "page", "clicks", "chooses", "list", "button"])
assert not found, f"these words describe the form, not the café: {found}"` },
            { label: 'One event', body: g`(example,) = scenarios()
assert len(example.actions()) == 1, f"the example has {len(example.actions())} When steps; the booking of the toaster is the one event"` },
            { label: 'It passes against the redesigned form', body: g`must_run(env={"CAFE_FORM": "redesigned"}, message="the example fails once the form is redesigned: " + run(env={"CAFE_FORM": "redesigned"}).why())` },
            { label: 'It fails against a café that allows three bookings', body: g`must_catch("limit-3")` },
          ],
        },
        {
          id: 'something-you-could-see',
          title: 'Something you could see',
          level: 'core',
          kind: 'fix',
          file: 'features/door_list.feature',
          prompt: [
            'The rule is about the door list, and the outcome checks a database table. It passes against a café whose door list is in the wrong order. Replace both `Then` steps with one that checks the door list, the thing Jo actually reads.',
            'The catalogue\'s step for it takes a table under it, one row per booking in the order Jo sees them. Tables are lesson 7; for now, copy this shape and fill in the rows:',
            { code: g`Then the door list shows:
  | slot  | visitor | item | status |
  | 10:00 | Tom     | bike | booked |`, lang: 'gherkin', name: 'The shape of the step' },
          ],
          starter: g`Feature: The door list

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: Sam's booking is on the door list
      Given Lena has booked the 11:00 slot for a jacket
      When Sam books the 10:30 slot for a lamp
      Then the bookings table has 2 rows
      And the bookings table has a row for "Sam"
`,
          solution: g`Feature: The door list

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: Sam's booking is on the door list
      Given Lena has booked the 11:00 slot for a jacket
      When Sam books the 10:30 slot for a lamp
      Then the door list shows:
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |
`,
          hints: [
            'Who holds which slot after the `When`? Lena has 11:00 and Sam has 10:30.',
            'The door list is in slot order, so Sam\'s row comes first, although Lena booked first. Both are `booked`: nobody has checked in.',
            'Use `Then the door list shows:` with the header row `| slot | visitor | item | status |`, then `| 10:30 | Sam | lamp | booked |` and `| 11:00 | Lena | jacket | booked |`.',
          ],
          tests: [
            { label: 'The example passes', body: g`must_run()` },
            { label: 'No step mentions storage', body: g`found = banned(["table", "row", "rows"])
assert not found, f"these words describe storage: {found}"` },
            { label: 'The outcome is the door list', body: g`(example,) = scenarios()
assert any("door list" in step.text for step in example.outcomes()), "the Then should check the door list"` },
            { label: 'It fails against a door list in booking order', body: g`must_catch("door-list-unsorted", message="The example passes against a café that lists bookings in the order they were made. Check the order of the rows.")` },
          ],
        },
        {
          id: 'two-whens',
          title: 'Two events, two examples',
          level: 'core',
          kind: 'fix',
          file: 'features/changes.feature',
          prompt: [
            'This example has three events and two outcomes, and it fails for either of two reasons: against a café that allows changes only up to 3 hours before a slot, and against one that allows them up to 1 hour before. Split it into two examples under the same rule, each with one `When` and named for what is different about it, so that each fault fails exactly one example.',
            'Give each example its own context with givens. The second must not depend on what the first did.',
            { text: g`Given {visitor} has booked the {slot} slot for a {item}
Given it is {time} on the day of the session
When {visitor} moves the {item} booking to {slot}
When {visitor} cancels the {item} booking
Then {visitor}'s {item} booking is at {slot}
Then the cancellation is refused because {reason}` },
          ],
          starter: g`Feature: Changing a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Moving, then cancelling too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then Sam's lamp booking is at 12:30
      When the clock reaches 10:31
      And Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
`,
          solution: g`Feature: Changing a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Moving exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then Sam's lamp booking is at 12:30

    Example: Cancelling 1 hour 59 minutes before is too late
      Given Sam has booked the 12:30 slot for a lamp
      And it is 10:31 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
`,
          hints: [
            'The first behaviour is the move; the second is the late cancellation. What is true just before Sam cancels? Which slot, and what time?',
            'The second example starts with Sam holding the 12:30 slot at 10:31. State both as givens, booking first and the time second, because booking closes before the day of the session.',
            'Second example: `Given Sam has booked the 12:30 slot for a lamp`, `And it is 10:31 on the day of the session`, `When Sam cancels the lamp booking`, and the refusal.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'Two examples, one event each', body: g`found = scenarios()
assert len(found) >= 2, "split the example into two"
for example in found:
    assert len(example.actions()) == 1, f"“{example.name}” has {len(example.actions())} When steps; give it one"` },
            { label: 'Each fault fails exactly one example', body: g`early, late = failing("change-3h"), failing("change-1h")
assert len(early) == 1, f"against a café that allows changes only up to 3 hours before, these fail: {early}; exactly one should"
assert len(late) == 1, f"against a café that allows changes up to 1 hour before, these fail: {late}; exactly one should"
assert early != late, f"the same example, “{early[0]}”, fails for both reasons; split the behaviours apart"` },
            { label: 'Both examples sit under the rule', body: g`owned = list(rules().values())
assert len(owned) == 1 and len(owned[0]) >= 2, "keep both examples under the one Rule"` },
          ],
        },
        {
          id: 'time-is-an-event',
          title: 'Time is an event',
          level: 'stretch',
          file: 'features/no_show.feature',
          prompt: [
            'Write the examples for the no-show rule (R6). Nobody acts in them: in each one, the event is time passing. Together they must fail against a café that makes a visitor a no-show after 15 minutes, one that does it after 5, and one that keeps a no-show\'s slot instead of releasing it.',
            'These steps are in the catalogue. The café\'s clock starts seven days before the session, while booking is open, so book before you set the time.',
            { text: g`Given {visitor} has booked the {slot} slot for a {item}
Given it is {time} on the day of the session
Given {visitor} has checked in
When the clock reaches {time}
When {minutes} minutes pass
Then {visitor} is a no-show
Then {visitor} is not a no-show
Then the {slot} slot at the {bench} bench is free` },
          ],
          starter: g`Feature: The day of the session

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show
`,
          solution: g`Feature: The day of the session

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show

    Example: Ten minutes late
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      When the clock reaches 10:40
      Then Sam is a no-show
      And the 10:30 slot at the electrical bench is free

    Example: Nine minutes late
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      When 9 minutes pass
      Then Sam is not a no-show
`,
          hints: [
            'The boundary is 10 minutes. One example sits on it, and one just inside it.',
            'Ten minutes after the slot starts, Sam is a no-show and the slot is free again. Nine minutes after, Sam is not a no-show yet.',
            'Book Sam\'s 10:30 slot, set the time to 10:30 on the day, then `When the clock reaches 10:40` with two outcomes, and a second example with `When 9 minutes pass` and `Then Sam is not a no-show`.',
          ],
          tests: [
            { label: 'The examples pass', body: g`must_run(message="there are no examples yet, or one fails: " + run().why())` },
            { label: 'In every example, the event is the clock', body: g`for example in scenarios():
    events = example.actions()
    assert len(events) == 1, f"“{example.name}” has {len(events)} When steps; it needs one"
    assert events[0].text.startswith("the clock reaches") or events[0].text.endswith(("minutes pass", "hours pass")), f"the event in “{example.name}” is “{events[0].text}”; make it time passing"` },
            { label: 'It fails against a café that waits 15 minutes', body: g`must_catch("no-show-15")` },
            { label: 'It fails against a café that waits only 5 minutes', body: g`must_catch("no-show-5")` },
            { label: 'It fails against a café that keeps a no-show\'s slot', body: g`must_catch("no-show-keeps-slot")` },
          ],
        },
      ],
    },

    {
      id: 'examples-rules-backgrounds',
      title: 'Examples, rules and backgrounds',
      category: part,
      minutes: 30,
      summary: 'Structure a feature so that its outline reads as the rule book: one rule per business rule, examples named for what is different, backgrounds that every example needs, and examples that stand alone.',
      topics: ['Example and Scenario', 'Naming examples', 'Rule', 'Background', 'Independence'],
      sections: [
        {
          title: 'Example and Scenario',
          body: [
            '`Example:` and `Scenario:` are one keyword with two spellings. The Cucumber reference says so in a line: "The keyword Scenario is a synonym of the keyword Example." behave runs both, and its report keeps the spelling you wrote:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Scenario: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Scenario: A second booking is accepted
      Given Sam has booked a slot for a lamp ... passed
      When Sam books a slot for a kettle ... passed
      Then Sam holds 2 bookings ... passed

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
7 steps passed, 0 failed, 0 skipped
` },
            '`Scenario` is the older spelling, and older suites use it throughout. `Example` arrived with `Rule` in Gherkin 6, in 2018, and it reads better under a rule: here is the rule, and here are examples of it. This course writes `Example` under `Rule`, and from this lesson on, every example sits under a rule.',
          ],
        },
        {
          title: 'Names say what is different',
          body: [
            'Dan North gave this advice in "What\'s in a Story?" (2007): "The scenario title should say what\'s different". The examples under one rule share the rule, so repeating it in each name tells the reader nothing. What a name has to say is which case this is.',
            { table: { head: ['Name', 'The trouble', 'Better'], rows: [
              ['"Booking test 2"', 'says nothing at all', '"A third booking is refused"'],
              ['"Happy path"', 'which one? Every rule has several allowed cases', '"A second booking is accepted"'],
              ['"Sam books a toaster after a lamp and a kettle and is refused"', 'retells the steps, which the reader is about to read anyway', '"A third booking is refused"'],
              ['"Limit check"', 'names the rule, not the case', '"The limit covers every bench"'],
              ['"Cancelled bookings"', 'a topic, with no outcome', '"A cancelled booking does not count"'],
            ] } },
            'A good test is to read only the names under a rule. They should read as the rule\'s cases: its boundaries, its exceptions, the questions someone asked about it. For the no-show rule, "Ten minutes late" and "Nine minutes late" do that in three words each: they are the two sides of the boundary.',
            'Some teams start every name with "The one where": "The one where Sam cancels the kettle first". It forces a name to say what happens differently, and a list of them reads like an episode guide. This course leaves the prefix off and keeps the habit.',
            { link: 'https://dannorth.net/blog/whats-in-a-story/', label: 'Dan North: What\'s in a Story? (2007)' },
          ],
        },
        {
          title: 'Rule: one business rule',
          body: [
            'The Cucumber reference describes the keyword this way: "The purpose of the Rule keyword is to represent one business rule that should be implemented." A rule has a name, which is the rule itself as the rule book states it, an optional description, an optional background, and the examples that illustrate it.',
            'A feature formulated from an example map has the map\'s shape. Here is part of the map from lesson 2:',
            { widget: 'exampleMap', title: 'Two rules from the map for "Pick a slot on a form"', story: 'Pick a slot on a form',
              rules: [
                { text: 'A visitor holds at most 2 bookings in one session', examples: [
                  { text: 'A lamp, then a kettle: both accepted' },
                  { text: 'A lamp and a kettle held: a toaster is refused' },
                  { text: 'A lamp and a jacket held: a bike is refused' },
                ] },
                { text: 'Booking opens 14 days before the session and closes at 18:00 the day before', examples: [
                  { text: '14 days before: Sam can book' },
                  { text: '15 days before: not open yet' },
                ] },
              ],
              questions: [{ text: 'Does a visitor who booked by phone see that booking on the form?' }],
              caption: 'Blue rules, green examples under each, and a red question to one side.' },
            'And here is the feature\'s outline, as the reference parser sees it:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet
`, name: 'features/booking.feature', command: 'ast', expect: `Feature: Booking a repair   line 1
  Rule: A visitor holds at most 2 bookings in one session   line 3
    Example: A second booking is accepted   line 5
      Step (Context) Given Sam has booked a slot for a lamp   line 6
      Step (Action) When Sam books a slot for a kettle   line 7
      Step (Outcome) Then Sam holds 2 bookings   line 8
    Example: A third booking is refused   line 10
      Step (Context) Given Sam has booked a slot for a lamp   line 11
      Step (Conjunction) And Sam has booked a slot for a kettle   line 12
      Step (Action) When Sam books a slot for a toaster   line 13
      Step (Outcome) Then the booking is refused because the booking limit is reached   line 14
    Example: The limit covers every bench   line 16
      Step (Context) Given Sam has booked a slot for a lamp   line 17
      Step (Conjunction) And Sam has booked a slot for a jacket   line 18
      Step (Action) When Sam books a slot for a bike   line 19
      Step (Outcome) Then the booking is refused because the booking limit is reached   line 20
  Rule: Booking opens 14 days before the session and closes at 18:00 the day before   line 22
    Example: Fourteen days before, booking is open   line 24
      Step (Context) Given it is 14 days before the session   line 25
      Step (Action) When Sam books a slot for a lamp   line 26
      Step (Outcome) Then Sam holds 1 booking   line 27
    Example: Fifteen days before, booking has not opened   line 29
      Step (Context) Given it is 15 days before the session   line 30
      Step (Action) When Sam books a slot for a lamp   line 31
      Step (Outcome) Then the booking is refused because booking has not opened yet   line 32
` },
            'Each blue card is a `Rule`, and each green card an `Example` under it, named for the card. The red card is not in the file: a question is not an example, and it waits for an answer.',
            'Rules do not nest. A `Rule:` line inside a rule does not open a rule within it; as lesson 4 showed, indentation means nothing, so it ends the first rule and starts the next. Here someone tried to put the opening and the closing of booking under one heading:',
            { run: g`Feature: Booking a repair

  Rule: Booking is open for a limited time
    Rule: Booking opens 14 days before the session

      Example: Fourteen days before, booking is open
        Given it is 14 days before the session
        When Sam books a slot for a lamp
        Then Sam holds 1 booking

    Rule: Booking closes at 18:00 the day before

      Example: At the close
        Given it is the day before the session at 18:00
        When Sam books a slot for a lamp
        Then the booking is refused because booking has closed
`, name: 'features/booking.feature', command: 'ast', expect: `Feature: Booking a repair   line 1
  Rule: Booking is open for a limited time   line 3
  Rule: Booking opens 14 days before the session   line 4
    Example: Fourteen days before, booking is open   line 6
      Step (Context) Given it is 14 days before the session   line 7
      Step (Action) When Sam books a slot for a lamp   line 8
      Step (Outcome) Then Sam holds 1 booking   line 9
  Rule: Booking closes at 18:00 the day before   line 11
    Example: At the close   line 13
      Step (Context) Given it is the day before the session at 18:00   line 14
      Step (Action) When Sam books a slot for a lamp   line 15
      Step (Outcome) Then the booking is refused because booking has closed   line 16
` },
            'Three rules side by side, and the first has no examples. A rule that seems to need rules inside it is several rules. Write them side by side; the feature already groups them.',
          ],
        },
        {
          title: 'One example, one rule',
          body: [
            'An example illustrates one rule. Here is one that tries to illustrate two:',
            { code: g`Example: Cancelling exactly 2 hours before offers the slot to the first visitor waiting
  Given Sam has booked the 12:00 slot for a lamp
  And the electrical bench is full
  And Lena is on the waiting list for the electrical bench
  And Tom is on the waiting list for the electrical bench
  And it is 10:00 on the day of the session
  When Sam cancels the lamp booking
  Then the cancellation is accepted
  And Lena is offered the 12:00 slot
  And Tom is not offered a slot`, lang: 'gherkin', name: 'Smell: one example, two rules' },
            'It holds two boundaries: the 2-hour limit on cancelling (R4) and the order of the waiting list (R5). It fails against a café that allows cancelling only up to 3 hours before, and against a café that offers the slot to the last visitor waiting, and the failure does not say which rule broke. It has no obvious place in the file either: under which `Rule` would you put it?',
            'Split it, one example per rule, each with the context it needs and nothing more:',
            { run: g`Feature: Cancelling a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then Sam holds no bookings

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot
`, name: 'features/cancelling.feature', expect: `Feature: Cancelling a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp ... passed
      And it is 10:00 on the day of the session ... passed
      When Sam cancels the lamp booking ... passed
      Then Sam holds no bookings ... passed

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio ... passed
      And the electrical bench is full ... passed
      And Lena is on the waiting list for the electrical bench ... passed
      When Sam cancels the radio booking ... passed
      Then Lena is offered a slot ... passed

1 feature passed, 0 failed, 0 skipped
2 rules passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
9 steps passed, 0 failed, 0 skipped
` },
            'Sometimes an example seems to need two rules because the rule book does not say how they meet. R5 says a freed slot is offered to the first visitor on the waiting list; R7 says walk-ins are seen in free or released slots. When a no-show\'s slot is released on the morning (R6), which comes first, the waiting list or the walk-in at the door? An example that picks one decides the question without anyone noticing. It is a question for Noor, on a red card.',
          ],
        },
        {
          title: 'Background',
          body: [
            'A `Background` holds steps that run before every example below it. Under the `Feature:` line, it runs before every example in the file; under a `Rule:` line, before every example of that rule. The Cucumber reference allows one of each: "You can only have one set of Background steps per Feature or Rule." When there are both, the feature\'s runs first.',
            'The reference compiler copies the background steps into each test case. This cell shows the test cases for a feature with both kinds:',
            { run: g`Feature: Booking a repair

  Background:
    Given it is 3 days before the session

  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle

    Example: A third booking is refused
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: The limit covers every bench
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', command: 'pickles', expect: `Pickle 1: A third booking is refused
  Context  it is 3 days before the session
  Context  Sam has booked a slot for a lamp
  Context  Sam has booked a slot for a kettle
  Action   Sam books a slot for a toaster
  Outcome  the booking is refused because the booking limit is reached
Pickle 2: The limit covers every bench
  Context  it is 3 days before the session
  Context  Sam has booked a slot for a lamp
  Context  Sam has booked a slot for a kettle
  Action   Sam books a slot for a bike
  Outcome  the booking is refused because the booking limit is reached
2 pickles
` },
            'Each test case has five steps: the feature\'s background, then the rule\'s, then the example\'s own. The background itself is gone; lesson 10 is about what the compiler keeps. behave runs a background under a rule in the same way:',
            { run: g`Feature: Booking a repair

  Background:
    Given it is 3 days before the session

  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle

    Example: A third booking is refused
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: The limit covers every bench
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', expect: `Feature: Booking a repair
  Background: 

  Rule: A visitor holds at most 2 bookings in one session
    Background: 

    Example: A third booking is refused
      Given it is 3 days before the session ... passed
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

    Example: The limit covers every bench
      Given it is 3 days before the session ... passed
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a bike ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
10 steps passed, 0 failed, 0 skipped
` },
            'A background is not a hook. The reference says it runs "before each scenario, but after any Before hooks". The café\'s hook, in `features/environment.py`, builds a fresh café before each example, and the background\'s steps book into that café. This cell replaces the hook with one that prints a line, and runs behave with `--no-capture`, which lets through what hooks and steps print. Normally behave keeps it, and shows it only when a step fails.',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle

    Example: A third booking is refused
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/environment.py (read-only) ===
from cafe import Cafe, Clock


def before_scenario(context, scenario):
    print(f"before_scenario hook: a fresh café for “{scenario.name}”")
    context.cafe = Cafe(clock=Clock())
`, args: ['--no-capture'], expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session
    Background: 

    Example: A third booking is refused
before_scenario hook: a fresh café for “A third booking is refused”
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'The hook\'s line comes first, then the background, then the example. That order is what lets a background rely on a fresh café, and it is why technical setup belongs in the hook: it is done before the reader\'s first step.',
            { compare: 'A rule\'s background is like a pytest fixture that every test in a class uses, with one difference: Noor reads it. A fixture can hide whatever it likes; a background is part of every example it precedes, and the reader has to carry it in their head.' },
          ],
        },
        {
          title: 'Using a background well',
          body: [
            'The Cucumber reference ends its section on backgrounds with tips. Three of them are the core of it:',
            { list: [
              '"Keep your Background section short." It adds: "If the Background is more than 4 lines long, consider moving some of the irrelevant details into higher-level steps."',
              '"Make your Background section vivid." Named people and real values, as in any example.',
              '"Don\'t use Background to set up complicated states, unless that state is actually something the client needs to know."',
            ] },
            'And one more that follows from what a background does: every step in it must be needed by every example below it. A step that only one example needs is read as context for all of them, and the others become harder to understand. It belongs in the example that needs it.',
            { code: g`Background:
  Given the booking database is empty
  And the café's clock is set to 12:00 seven days before the session
  And Sam has booked a slot for a lamp
  And Lena is on the waiting list for the electrical bench`, lang: 'gherkin', name: 'Smell: a background full of setup' },
            'The first two steps are technical setup. Noor cannot check them, and they are true of every example in every feature, which is what a hook is for. The café\'s hook already does both: a fresh café is empty, and its clock starts at 12:00 seven days before the session.',
            { code: g`from cafe import Cafe, Clock


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock())
    context.refusal = None
    context.form = None`, name: 'features/environment.py' },
            'The third step is real context, and it stays if every example needs it. The fourth, Lena on the waiting list, matters to one example about offers and is noise in the rest. It moves into that example. Lesson 18 is about hooks, and about what a hook must not do: create business context the reader cannot see.',
            { link: 'https://cucumber.io/docs/gherkin/reference/', label: 'Gherkin reference (Cucumber documentation): Rule and Background' },
          ],
        },
        {
          title: 'Every example stands alone',
          body: [
            'Each example builds its own world. It states all the context it needs in givens and relies on nothing another example did, so it passes when it runs alone, first, last or in any order. The café\'s hook makes that possible by giving every example a fresh café.',
            'Here is what happens without it. This bundle\'s hook builds one café for the whole feature, so whatever one example books is still there for the next. The second example has no givens at all:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/environment.py (read-only) ===
"""Builds one café for the whole feature, instead of one for each example."""

from cafe import Cafe, Clock


def before_feature(context, feature):
    context.cafe = Cafe(clock=Clock())
`, expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp ... passed
      When Sam books a slot for a kettle ... passed
      Then Sam holds 2 bookings ... passed

    Example: A third booking is refused
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
5 steps passed, 0 failed, 0 skipped
` },
            'Both pass, in this order. The third booking is refused because the first example happened to book two slots for Sam. behave runs a single example when you give it the file and the line of the example, here line 10:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/environment.py (read-only) ===
"""Builds one café for the whole feature, instead of one for each example."""

from cafe import Cafe, Clock


def before_feature(context, feature):
    context.cafe = Cafe(clock=Clock())
`, args: ['features/booking.feature:10'], exits: 1 },
            'Alone, the example fails: Sam holds nothing, so the toaster is accepted. The example was never true as written. It depended on another example, and the shared café hid that until someone ran it alone. With a fresh café for each example it would have failed on its first run, which is better: the fix, two givens, is obvious at once.',
            { pitfall: 'An example that relies on the one before it also fails in the wrong place. Break the first example and the second fails too, and the report points at both. Every example should be able to fail only for its own reason.' },
            { native: 'On your machine, `uv run behave features/booking.feature:10` runs the example that starts on line 10. Running one example alone is the quickest check that it states its own context.' },
          ],
        },
      ],
      takeaways: [
        '`Example` and `Scenario` are the same keyword. This course writes `Example` under `Rule`.',
        'Name an example for what is different about it. The names under a rule should read as its cases.',
        'A `Rule` is one business rule and its examples. Rules do not nest, and an example illustrates one rule.',
        'A background runs before each example below it, after the hooks. One per feature and one per rule, the feature\'s first.',
        'Keep a background short, vivid and needed by every example. Technical setup belongs in a hook.',
        'Every example states its own context and passes alone and in any order.',
      ],
      quiz: [
        {
          q: 'How many steps does the test case for "A third booking is refused" have?',
          lang: 'gherkin',
          code: g`Feature: Booking a repair

  Background:
    Given it is 3 days before the session

  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle

    Example: A third booking is refused
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings`,
          options: [
            { t: '6', ok: true, why: 'The feature\'s background (1), then the rule\'s (2), then the example\'s own steps (3). Both backgrounds are copied into the test case.' },
            { t: '3', why: 'Those are the example\'s own steps. Both backgrounds run before them, and both are part of the test case.' },
            { t: '5', why: 'That counts the rule\'s background but not the feature\'s. A feature\'s background runs before every example in the file, rules included.' },
            { t: '4', why: 'That counts the feature\'s background but not the rule\'s. The rule\'s background runs before each of its examples too.' },
          ],
        },
        {
          q: 'An example has a background, and `environment.py` has a `before_scenario` hook. Which runs first?',
          options: [
            { t: 'The hook, then the background', ok: true, why: 'A background runs before each example "but after any Before hooks", as the Cucumber reference puts it. That is why a background can use the fresh café the hook built.' },
            { t: 'The background, then the hook', why: 'The hook prepares the world the background\'s steps act on. It runs first.' },
            { t: 'The background runs once for the feature, and the hook before each example', why: 'A background runs before every example below it, not once.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Every example under this rule starts the same way. Which of these steps belong in the rule\'s background?',
          lang: 'gherkin',
          code: g`Rule: A visitor holds at most 2 bookings in one session

  Example: A second booking is accepted
    Given it is 3 days before the session
    And Sam has booked a slot for a lamp
    When Sam books a slot for a kettle
    Then Sam holds 2 bookings

  Example: A third booking is refused
    Given it is 3 days before the session
    And Sam has booked a slot for a lamp
    And Sam has booked a slot for a kettle
    When Sam books a slot for a toaster
    Then the booking is refused because the booking limit is reached

  Example: The limit covers every bench
    Given it is 3 days before the session
    And Sam has booked a slot for a lamp
    And Sam has booked a slot for a jacket
    When Sam books a slot for a bike
    Then the booking is refused because the booking limit is reached`,
          options: [
            { t: '`Given it is 3 days before the session`', ok: true, why: 'Every example needs it, and it is a fact a reader can check.' },
            { t: '`Given Sam has booked a slot for a lamp`', ok: true, why: 'Every example starts from it.' },
            { t: '`Given Sam has booked a slot for a kettle`', why: 'Only one example needs it. In the background it would be context for the others too, and "The limit covers every bench" would stop meaning what its name says.' },
            { t: '`Given a fresh café with an empty database`', why: 'Technical setup that is true of every example everywhere. It belongs in a hook, and the café\'s hook already does it.' },
            { t: '`When Sam books a slot for a toaster`', why: 'An event. A background sets up context; each example has its own event.' },
          ],
          hint: 'There are two.',
        },
        {
          q: 'An example: Sam has booked a lamp and cancelled a kettle booking, books a toaster, and holds 2 bookings. Which is the best name for it?',
          options: [
            { t: '"A cancelled booking does not count"', ok: true, why: 'It says what is different about this case: the cancelled booking, and its effect on the limit.' },
            { t: '"Sam books a toaster after cancelling a kettle"', why: 'It retells the steps. The reader is about to read them; the name should say why the example exists.' },
            { t: '"Cancellation test"', why: 'It names a topic, not the case, and calls the example a test.' },
            { t: '"Happy path"', why: 'Every rule has several allowed cases. This name does not say which one.' },
          ],
        },
        {
          q: 'Can a `Rule` contain another `Rule`?',
          options: [
            { t: 'No. A `Rule:` line inside a rule ends it and starts a new rule beside it', ok: true, why: 'The grammar has no nested rules, and indentation means nothing, so the inner rule is simply the next one.' },
            { t: 'Yes, if the inner rule is indented further', why: 'Indentation means nothing to the parser. The inner rule becomes the next rule, and the outer one is left without examples.' },
            { t: 'Yes, up to two levels', why: 'There is no nesting at any level. Rules sit side by side under the feature.' },
          ],
        },
        {
          q: 'An example has no givens, because the example above it books the two slots it needs. What is wrong with that?',
          options: [
            { t: 'It fails when run alone or in another order, and when the example above it breaks, it fails too', ok: true, why: 'It is only true by accident of order. Each example should state its own context and fail only for its own reason.' },
            { t: 'Nothing, as long as the file always runs from top to bottom', why: 'Running one example alone, running in another order, or splitting a suite all break it. And a reader cannot understand it on its own.' },
            { t: 'Nothing; behave keeps the café from one example to the next', why: 'The café\'s hook builds a fresh café for every example, so with the real hook this example fails every time.' },
          ],
        },
        {
          q: 'How many backgrounds can one feature file have?',
          options: [
            { t: 'One for the feature, and one for each rule', ok: true, why: 'The reference allows one set of Background steps per Feature or Rule. The feature\'s runs first, then the rule\'s.' },
            { t: 'Exactly one', why: 'Each rule can have its own as well, beside the feature\'s.' },
            { t: 'As many as you like; they run in the order they appear', why: 'A second background in the same feature or rule is a parse error.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'group-under-rules',
          title: 'Group them under rules',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'These five scenarios illustrate two rules, and the file does not say so. Group them under two rules named from the café\'s rule book, "A visitor holds at most 2 bookings in one session" and "Booking opens 14 days before the session and closes at 18:00 the day before", and write each as an `Example`. Change nothing inside the examples.',
          ],
          starter: groupStarter,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet
`,
          hints: [
            'Three examples are about how many bookings Sam may hold, and two about when booking opens.',
            'Add a `Rule:` line for each, and move each example under its rule. An example belongs to the last `Rule:` above it.',
            'Replace `Scenario:` with `Example:` in all five, and indent them one level under their rule.',
          ],
          tests: [
            { label: 'Every example still passes', body: g`must_run()` },
            { label: 'The limit rule owns the limit examples', body: g`owned = rules().get("A visitor holds at most 2 bookings in one session", [])
assert sorted(owned) == ["A second booking is accepted", "A third booking is refused", "The limit covers every bench"], f"the limit rule owns {owned}"` },
            { label: 'The window rule owns the window examples', body: g`owned = rules().get("Booking opens 14 days before the session and closes at 18:00 the day before", [])
assert sorted(owned) == ["Fifteen days before, booking has not opened", "Fourteen days before, booking is open"], f"the window rule owns {owned}"` },
            { label: 'Every example is an Example under a rule', body: g`for example in scenarios():
    assert example.rule, f"“{example.name}” is not under a rule"
    assert example.keyword == "Example", f"“{example.name}” is written with {example.keyword}; write Example under a Rule"` },
            { label: 'No example changed', body: 'assert sorted(test_cases()) == sorted(test_cases(source=' + py(groupStarter) + ')), "move whole examples, and change nothing inside them"' },
          ],
        },
        {
          id: 'extract-a-background',
          title: 'Extract a background',
          level: 'core',
          kind: 'fix',
          file: 'features/no_show.feature',
          prompt: [
            'All three examples start with the same two steps. Move them into a `Background`, so that each example shows only what is different about it. The examples must compile to exactly the same test cases as before.',
          ],
          starter: extractStarter,
          solution: g`Feature: The day of the session

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show

    Background:
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session

    Example: Ten minutes late
      When the clock reaches 10:40
      Then Sam is a no-show
      And the 10:30 slot at the electrical bench is free

    Example: Nine minutes late
      When 9 minutes pass
      Then Sam is not a no-show

    Example: Checked in on time
      Given Sam has checked in
      When the clock reaches 10:40
      Then Sam is not a no-show
`,
          hints: [
            'The shared steps are Sam\'s 10:30 booking and the time, 10:30 on the day. Keep them in that order.',
            'Put `Background:` under the `Rule:` line, before the first example, with the two steps under it. Then delete them from each example.',
            'The third example now starts with `Given Sam has checked in`. Start it with `Given`, not `And`: an `And` would continue a step the reader cannot see in the example.',
          ],
          tests: [
            { label: 'The same test cases as before', body: 'must_have_same_pickles(' + py(extractStarter) + ')' },
            { label: 'There is a background with the shared steps', body: g`found = backgrounds()
assert len(found) == 1, f"the file has {len(found)} backgrounds; it needs one"
assert found[0][1] == ["Sam has booked the 10:30 slot for a lamp", "it is 10:30 on the day of the session"], f"the background holds {found[0][1]}"` },
            { label: 'No example repeats them', body: g`shared = {"Sam has booked the 10:30 slot for a lamp", "it is 10:30 on the day of the session"}
for example in scenarios():
    repeated = [step.text for step in example.steps if step.text in shared]
    assert not repeated, f"“{example.name}” still has {repeated}"` },
            { label: 'Every example passes', body: g`must_run()` },
          ],
        },
        {
          id: 'shrink-the-background',
          title: 'Shrink the background',
          level: 'core',
          kind: 'fix',
          file: 'features/waiting_list.feature',
          prompt: [
            'This background has a step that only one example needs. In the other two, Tom stands in the queue for no reason, and a reader looks for what he has to do with the example. Move him into the example that needs him, and leave in the background only what every example needs.',
          ],
          starter: g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Background:
      Given Lena has been offered the 10:00 slot at the electrical bench
      And Tom is on the waiting list for the electrical bench

    Example: An offer that is not accepted in time moves on
      When 24 hours pass
      Then Tom is offered the 10:00 slot
      And Lena is not offered a slot

    Example: An offer is still open after 23 hours
      When 23 hours pass
      Then Lena is offered the 10:00 slot

    Example: Accepting an offer
      When Lena accepts the offer for a kettle
      Then Lena's kettle booking is at 10:00
`,
          solution: g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Background:
      Given Lena has been offered the 10:00 slot at the electrical bench

    Example: An offer that is not accepted in time moves on
      Given Tom is on the waiting list for the electrical bench
      When 24 hours pass
      Then Tom is offered the 10:00 slot
      And Lena is not offered a slot

    Example: An offer is still open after 23 hours
      When 23 hours pass
      Then Lena is offered the 10:00 slot

    Example: Accepting an offer
      When Lena accepts the offer for a kettle
      Then Lena's kettle booking is at 10:00
`,
          hints: [
            'Which examples mention Tom? Only one needs him on the waiting list.',
            'Delete Tom\'s step from the background and add it to the first example, as its first step.',
            'The first example starts `Given Tom is on the waiting list for the electrical bench`, then `When 24 hours pass`.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'The background holds only what every example needs', body: g`found = backgrounds()
assert len(found) == 1, f"keep one background; the file has {len(found)}"
assert found[0][1] == ["Lena has been offered the 10:00 slot at the electrical bench"], f"the background holds {found[0][1]}; only Lena's offer is needed by every example"` },
            { label: 'Tom is where he is needed', body: g`moves_on = scenario("An offer that is not accepted in time moves on")
assert "Tom is on the waiting list for the electrical bench" in [step.text for step in moves_on.contexts()], "the example where the offer moves on needs Tom on the waiting list, as a Given"
for name in ("An offer is still open after 23 hours", "Accepting an offer"):
    assert not any("Tom" in step.text for step in scenario(name).steps), f"“{name}” does not need Tom"` },
            { label: 'The examples still pin the 24 hours down', body: g`must_catch("offer-12h")
must_catch("offer-48h")` },
          ],
        },
        {
          id: 'a-background-per-rule',
          title: 'A background for each rule',
          level: 'core',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Each rule\'s examples repeat a context of their own, and the two contexts are different. Give each rule its own `Background`, so that every example shows only what is different about it. One background for the whole feature would not do: look closely at the two first steps. The examples must compile to exactly the same test cases as before.',
          ],
          starter: perRuleStarter,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Background:
      Given Sam has booked a slot for a lamp

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: A cancelled booking does not count
      Given Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Background:
      Given Sam has booked the 12:00 slot for a lamp

    Example: Cancelling exactly 2 hours before
      Given it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then Sam holds no bookings

    Example: Cancelling too late
      Given it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel

    Example: Moving to a free slot
      When Sam moves the lamp booking to 12:30
      Then Sam's lamp booking is at 12:30
      And the 12:00 slot at the electrical bench is free
`,
          hints: [
            'The limit rule\'s examples start with "Sam has booked a slot for a lamp"; the changes rule\'s with "Sam has booked the 12:00 slot for a lamp". Those are different steps.',
            'Put a `Background:` under each `Rule:` line with that rule\'s shared step, and delete the step from the rule\'s examples.',
            'An example whose next step was an `And` now starts with `Given`, for example `Given it is 10:00 on the day of the session`.',
          ],
          tests: [
            { label: 'The same test cases as before', body: 'must_have_same_pickles(' + py(perRuleStarter) + ')' },
            { label: 'Each rule has its own background', body: g`found = dict(backgrounds())
assert None not in found, "a background for the whole feature would run before every example of both rules; give each rule its own"
assert found.get("A visitor holds at most 2 bookings in one session") == ["Sam has booked a slot for a lamp"], "the limit rule's background should hold Sam's lamp booking"
assert found.get("A visitor can cancel or move a booking up to 2 hours before its slot") == ["Sam has booked the 12:00 slot for a lamp"], "the changes rule's background should hold Sam's 12:00 lamp booking"` },
            { label: 'No example repeats its rule\'s background', body: g`found = dict(backgrounds())
for example in scenarios():
    shared = set(found.get(example.rule, []))
    repeated = [step.text for step in example.steps if step.text in shared]
    assert not repeated, f"“{example.name}” still has {repeated}"` },
            { label: 'behave runs both backgrounds', body: g`result = must_run()
assert len(result.passed) == 6, f"{len(result.passed)} of 6 examples passed: " + result.why()` },
          ],
        },
        {
          id: 'stand-alone',
          title: 'Stand alone',
          level: 'stretch',
          kind: 'fix',
          prompt: [
            'This project\'s hook builds one café for the whole feature, instead of one for each example, and you cannot change it here; lesson 18 is about hooks. The three examples pass in file order only because each relies on what the one before it booked.',
            'Make every example pass when it runs alone and when the file runs in reverse order. Keep the three examples, their names, and an event that books a lamp, a kettle and a toaster in turn. They must still catch a café with the wrong limit. Remember that the café is shared: whatever one example books is still there for the next, whichever order they run in.',
          ],
          starter: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A first booking is accepted
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A third booking is refused
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/environment.py (read-only) ===
` + leakyHook,
          solution: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A first booking is accepted
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: A second booking is accepted
      Given Lena has booked a slot for a lamp
      When Lena books a slot for a kettle
      Then Lena holds 2 bookings

    Example: A third booking is refused
      Given Tom has booked a slot for a lamp
      And Tom has booked a slot for a kettle
      When Tom books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/environment.py (read-only) ===
` + leakyHook,
          hints: [
            'Each example needs givens for the bookings it relies on. Add them for Sam and run the tests: what happens to a given that books for Sam when an earlier example has already booked for him?',
            'In a shared café, Sam\'s bookings from one example are still there in the next. Give each example its own visitor, so that no example sees another\'s bookings: Sam, Lena and Tom.',
            'Second example: `Given Lena has booked a slot for a lamp`, `When Lena books a slot for a kettle`, `Then Lena holds 2 bookings`. Third: Tom, with a lamp and a kettle booked, books the toaster.',
          ],
          tests: [
            { label: 'The examples pass in file order', body: g`must_run()` },
            { label: 'Each example passes alone', body: g`for example in scenarios("features/booking.feature"):
    line = example.node["location"]["line"]
    result = run(f"features/booking.feature:{line}")
    assert result.ok, f"“{example.name}” fails when it runs alone: {result.why()}"` },
            { label: 'They pass in reverse order', body: g`import pathlib
lines = read("features/booking.feature").splitlines(keepends=True)
starts = [example.node["location"]["line"] - 1 for example in scenarios("features/booking.feature")]
blocks = ["".join(lines[a:b]).rstrip("\n") + "\n\n" for a, b in zip(starts, starts[1:] + [len(lines)])]
target = pathlib.Path("features/reversed/booking.feature")
target.parent.mkdir(exist_ok=True)
target.write_text("".join(lines[:starts[0]]) + "".join(reversed(blocks)))
try:
    result = run(str(target))
finally:
    target.unlink()
    target.parent.rmdir()
assert result.ok, f"with the examples in reverse order: {result.why()}"` },
            { label: 'The same three examples and events', body: g`found = scenarios("features/booking.feature")
names = [example.name for example in found]
assert names == ["A first booking is accepted", "A second booking is accepted", "A third booking is refused"], f"keep the three examples and their names; the file has {names}"
for example, item in zip(found, ["lamp", "kettle", "toaster"]):
    events = example.actions()
    assert len(events) == 1 and events[0].text.endswith(f"books a slot for a {item}"), f"“{example.name}” should have one When, booking a slot for a {item}"` },
            { label: 'They still catch a café with the wrong limit', body: g`must_catch("limit-1")
must_catch("limit-3")` },
          ],
        },
      ],
    },
  );
})();
