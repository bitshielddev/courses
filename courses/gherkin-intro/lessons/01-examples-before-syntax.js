// Part 1 · Examples before syntax: lessons 1 to 3.
// Every feature here runs against the café in projects/ (the "default" project: the café, its
// step catalogue and the test helpers in checks.py). Lesson 3 also uses the "bare" project,
// which has the café but no step definitions.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 1 · Examples before syntax';

  // The steps a Part 1 challenge may use, shown in its prompt.
  const bookingSteps = g`Given {visitor} has booked a slot for a {item}
Given {visitor} has cancelled the {item} booking
When {visitor} books a slot for a {item}
Then {visitor} holds {count} bookings
Then {visitor} holds 1 booking
Then the booking is accepted
Then the booking is refused because {reason}`;

  const windowSteps = g`Given it is {days} days before the session
Given it is the day before the session at {time}
When {visitor} books a slot for a {item}
Then {visitor} holds 1 booking
Then the booking is refused because {reason}`;

  const benchSteps = g`Given the {bench} bench is full
When {visitor} books a slot for a {item}
Then {visitor}'s {item} booking is at {slot}
Then the {bench} bench has {count} free slots
Then the booking is refused because {reason}`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'why-examples',
      title: 'What Gherkin is for',
      category: part,
      minutes: 20,
      summary: 'Gherkin is the written form of examples that a team has agreed. Before any syntax: what an example settles that a sentence cannot, and what running one tells you.',
      topics: ['Rules and examples', 'Discovery, formulation, automation', 'A first run'],
      sections: [
        {
          title: 'How this manual works',
          body: [
            'Each lesson has three tabs. **Learn** is the reading. **Questions** checks it, with feedback on every answer, right or wrong. **Challenges** gives you a feature file or some Python to write, and grades it with tests when you press Run tests.',
            'Everything runs in this page. Python 3.14, compiled to WebAssembly, starts the first time you press Run, which takes a couple of seconds. After that a run takes a fraction of a second. The tools are the real ones: behave 1.3, the most widely used Python runner for Gherkin, and the reference Gherkin parser that the Cucumber project maintains. Nothing you type is sent anywhere.',
            'The examples are all about one place: a community repair café. On Saturday mornings volunteers fix what visitors bring in, such as lamps, kettles, jackets and bikes. Visitors book a 30-minute slot at the bench that repairs their item. If you took the User Story Mapping course, it is the same café, and this course specifies the booking system that course planned. If you did not, everything you need is here.',
          ],
        },
        {
          title: 'A sentence everyone agreed on',
          body: [
            'Noor, the café\'s coordinator, writes the rule on a card: **Visitors can book up to two repairs per session.** Everyone in the room nods. Now read it again as the developer who has to build it. Here are four systems that all obey the sentence:',
            { list: [
              'Each visitor holds at most two bookings in a session, whatever the bench.',
              'At most two at each bench: two at the electrical bench and two more at textiles.',
              'One booking can cover two items, so a visitor brings a lamp and a kettle to one slot.',
              'Two bookings, and a cancelled booking still counts, so a visitor who cancels has used up a place.',
            ] },
            'Each reading is a different system, and each would pass a review of the sentence, because a sentence is general. Each reader fills the gaps from their own experience, and nobody finds out until the software exists and does the wrong thing to a real visitor.',
            { pitfall: 'A longer sentence does not fix this. "Visitors can hold at most two bookings per session across all benches, not counting cancelled ones" rules out three readings, and it will still meet a case nobody thought of, such as a booking moved from one bench to another. The fix is a different kind of statement.' },
          ],
        },
        {
          title: 'An example settles what a sentence cannot',
          body: [
            'A **rule** is general: it says what should happen in every case of a kind. An **example** is one concrete case: these people, this situation, this event, this outcome.',
            { text: 'Sam has booked a slot for a lamp and a slot for a kettle.\nSam tries to book a slot for a toaster.\nThe booking is refused, and Sam still holds two bookings.' },
            'Nobody can read that two ways. It rules out the second reading, a limit per bench, only if the lamp and the toaster are at the same bench, which they are, so a second example is needed for that: a lamp, a jacket and then a bike. And it says nothing about cancelled bookings, so someone asks "what if Sam had cancelled the kettle?", and the answer becomes a third example.',
            'That is how examples find the gaps in a rule. They make you choose names, numbers and an order of events, and the gaps are where those choices are hard to make.',
            'This is the idea of **behaviour-driven development** (BDD): agree on examples of how the system should behave before building it, write them down in a form everyone involved can read, and run them against the software so that they stay true.',
          ],
        },
        {
          title: 'Three practices, in order',
          body: [
            'BDD is three practices, and they happen in this order:',
            { steps: [
              '**Discovery.** People who want the software, people who build it and people who test it talk through a rule using examples until they agree what it means. Lesson 2.',
              '**Formulation.** Someone writes the agreed examples down precisely, in Gherkin, a small language with a grammar. Lessons 4 to 14.',
              '**Automation.** Code connects each line of the examples to the system, so that a tool can check them. Lessons 15 to 21.',
            ] },
            'Most of the value is in the first. The misunderstanding in the previous section is caught in a conversation, before anyone writes code. Formulation turns that conversation into a record, and automation keeps the record honest as the system changes.',
            'A team that starts with the tool, and writes Gherkin afterwards to test code that already exists, pays for all three practices and gets the benefit of none. The Cucumber project\'s own documentation says the same: the tool is the least important part.',
            { compare: 'A pytest test arranges some state, acts, and asserts. An example in Gherkin has the same shape (Given, When, Then), written in words that Noor can read. It does not test better than pytest. The difference is that Noor can tell you whether it is right.' },
          ],
        },
        {
          title: 'Where it came from',
          body: [
            'In 2006 Dan North published "Introducing BDD". He had been teaching test-driven development and noticed that the word "test" sent people in the wrong direction: they asked what to test, when the useful question was what the code should do. He renamed the practice around behaviour, wrote a Java tool called JBehave, and worked out with Chris Matts, a business analyst, a template for acceptance criteria: **Given** some context, **When** an event happens, **Then** an outcome follows.',
            'In 2008 Aslak Hellesøy released Cucumber, a Ruby tool that read plain-text examples written in that template. The plain-text format grew a grammar and a parser of its own and took the name Gherkin. The Cucumber project now maintains the language and a reference parser in more than a dozen programming languages, and runners for other languages read the same files: behave and pytest-bdd for Python, Behat for PHP, Cucumber-JS for TypeScript.',
            { aside: 'The Cucumber project left SmartBear, the company that had sponsored it, at the end of 2024, and is now run by volunteers. The language is stable. This course uses version 43 of the reference parser, from November 2026, and its core has not changed since 2018, when `Rule` and `Example` were added.' },
          ],
        },
        {
          title: 'First contact',
          body: [
            'Here is Noor\'s rule written in Gherkin, with two examples. Read it aloud. It should sound like a person explaining the rule, because that is what it is.',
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
`, name: 'features/booking.feature', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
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
            'Press Run. behave reads the file, finds a piece of Python for each step line, and runs the steps in order against the café\'s booking system. Every step passed, so both examples hold for the system as it is today. That is all a pass means: these examples are true. Whether they are the right examples is a question for the people who agreed them.',
            'The capitalized words are the language. `Feature`, `Rule` and `Example` begin sections and take a colon. `Given`, `When`, `Then` and `And` begin steps. Lesson 4 covers the grammar line by line. For now, notice what the file leaves out: nothing about forms, buttons or databases. It says what the café does, in the café\'s words.',
            'Now one number is wrong. The café holds two bookings for Sam, and the example claims three:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 3 bookings
`, name: 'features/booking.feature', exits: 1 },
            'behave reports the step that failed and the reason the step gave: Sam holds 2, the lamp and the kettle. A failure tells you that the example and the system disagree. It cannot tell you which one is wrong. Here the example is; on another day it will be the system, and finding out which is a conversation, not a code change.',
            { tip: 'behave prints `USING RUNNER: behave.runner:Runner` before every run, and a line saying how long the run took at the end. This page leaves both out, because neither says anything about the examples. You will see them on your own machine.' },
          ],
        },
        {
          title: 'What it buys, and what it costs',
          body: [
            'Examples that are written down and run give a team three things: an understanding that was tested in conversation, a safety net that fails when the software stops doing what was agreed, and documentation that cannot drift from the system without somebody noticing.',
            'They cost something too: a second language to learn, a layer of Python between the text and the system that has to be designed and maintained, and runs that are slower than unit tests.',
            { table: { head: ['Gherkin pays for itself when', 'Plain pytest is enough when'], rows: [
              ['people outside the development team read the examples and say whether they are right', 'only developers will ever read the tests'],
              ['the rules are business rules, with names and numbers that matter to someone', 'the code is a technical component, such as a parser or a cache'],
              ['examples are agreed before the code is written', 'tests are written after the code, to check it'],
            ] } },
            'If nobody but developers will read your examples, write them as pytest tests: same examples, less machinery. Lesson 24 returns to this choice with a whole lesson behind you.',
          ],
        },
      ],
      takeaways: [
        'A rule is general and can be read several ways. An example is one concrete case and can be read only one way.',
        'BDD is discovery, then formulation, then automation. Most of the value comes from the conversation in the first.',
        'A passing run means the examples are true of the system today. It does not mean they are the right examples.',
        'A failing run means the example and the system disagree. Which one is wrong is a question for people.',
        'Gherkin pays for itself when someone outside the development team reads the examples.',
      ],
      quiz: [
        {
          kind: 'multi',
          q: 'Which of these are examples, not rules?',
          options: [
            { t: 'Sam has booked a lamp and a kettle, so a third booking is refused.', ok: true, why: 'One visitor, two named items, one event, one outcome: a single concrete case.' },
            { t: 'At 18:00 the day before the session, Lena tries to book a slot and is refused.', ok: true, why: 'A particular person at a particular time. It illustrates the rule about when booking closes.' },
            { t: 'Visitors can book up to two repairs per session.', why: 'It talks about every visitor and every session, so it is a rule. It is the one with four readings.' },
            { t: 'Booking closes the day before the session.', why: 'A general statement about all bookings: a rule. It does not even say at what time.' },
            { t: 'A walk-in is seen after the booked visitors who have checked in.', why: 'It covers every walk-in, so it is a rule. An example would name the walk-in and the booked visitor.' },
          ],
          hint: 'An example names particular people and things. There are two.',
        },
        {
          q: 'In what order do the three practices of BDD happen?',
          options: [
            { t: 'Discovery, formulation, automation', ok: true, why: 'Agree the examples, write them down precisely, then connect them to the system.' },
            { t: 'Formulation, discovery, automation', why: 'Formulation writes down what was agreed. Before discovery there is nothing agreed to write down.' },
            { t: 'Automation, formulation, discovery', why: 'That is writing tests for code that already exists and describing them afterwards. It pays for every practice and skips the conversation that gives BDD its value.' },
          ],
        },
        {
          q: 'Both examples of a rule pass. What does that tell you?',
          options: [
            { t: 'Both examples are true of the system as it is today', ok: true, why: 'That is exactly what a run checks: each step did what the example says.' },
            { t: 'The rule is implemented correctly in every case', why: 'Only the cases in the examples were checked. A rule with a boundary nobody gave an example for can still be wrong.' },
            { t: 'The examples are the right ones for the rule', why: 'A tool cannot judge that. Whether an example says what the business wants is decided by the people who agreed it.' },
          ],
        },
        {
          q: 'Who is a feature file written for, first of all?',
          options: [
            { t: 'The people who agreed the examples, including those who do not write code', ok: true, why: 'Noor has to be able to read it and say whether it is right. If she cannot, it is a test script in disguise.' },
            { t: 'The test runner', why: 'The runner reads it, but if the runner were the only reader, a pytest test would do the same job with less machinery.' },
            { t: 'The developers who write the step definitions', why: 'They read it too. A file written for them tends to fill up with technical detail that nobody else can check.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these suggest that Gherkin is the wrong tool for a team?',
          options: [
            { t: 'Nobody outside the development team will read the scenarios.', ok: true, why: 'Then the plain-language layer has no reader, and pytest gives the same checks for less.' },
            { t: 'The scenarios are written after the code, to test it.', ok: true, why: 'The conversation that gives the examples their value has been skipped. What is left is slow tests in a second language.' },
            { t: 'The coordinator wants to check the rules before the build starts.', why: 'That is the case Gherkin is for: a reader who cares whether the examples are right.' },
            { t: 'The rule has awkward boundary cases.', why: 'Examples are good at boundaries. Each side of a boundary becomes a named example.' },
          ],
          hint: 'There are two.',
        },
        {
          kind: 'predict',
          q: 'behave runs this file. What does its line counting the scenarios say?',
          name: 'features/booking.feature',
          format: 'scenarios',
          exits: 1,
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
      Then Sam holds 3 bookings
`,
          answer: '1 scenario passed, 1 failed, 0 skipped',
          explain: 'behave counts examples as scenarios. The first holds; the second claims Sam holds 3 bookings after a refused booking, and the café holds 2.',
        },
      ],
      challenges: [
        {
          id: 'first-run',
          title: 'One number is wrong',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'This example was written down from the conversation about Noor\'s rule, and one number in it is wrong. Run the tests to see which, then correct it. Change nothing else.',
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 3 bookings
`,
          solution: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings
`,
          hints: [
            'The console shows which step failed and what the café actually holds.',
            'The toaster booking is refused, so Sam still holds the lamp and the kettle.',
            'The last line should read `      Then Sam holds 2 bookings`.',
          ],
          tests: [
            { label: 'The example passes against the café', body: g`must_run()` },
            { label: 'It fails against a café that allows three bookings', body: g`must_catch("limit-3", message="With 3 bookings allowed, Sam would hold 3. The example should say what the real café holds.")` },
            { label: 'Only the number changed', body: g`assert len(scenarios()) == 1, "keep the one example"
texts = step_texts()
assert texts[:3] == ["Sam has booked a slot for a lamp", "Sam has booked a slot for a kettle", "Sam books a slot for a toaster"], "change only the number in the last step"` },
          ],
        },
        {
          id: 'finish-the-example',
          title: 'Finish the example',
          level: 'warm-up',
          file: 'features/booking.feature',
          prompt: [
            'This example has a situation and an event, but no outcome. As it stands it passes, and checks nothing: it would pass against a café with no limit at all. Add a `Then` step that says what happens to the toaster booking.',
            'These are the steps the café\'s step catalogue has for bookings. Words in braces are filled in with a value.',
            { text: bookingSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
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
            'The example\'s name says what should happen. Which step in the list says it?',
            'The reason is the café\'s own wording: `the booking limit is reached`.',
            'Add `      Then the booking is refused because the booking limit is reached` as the last line.',
          ],
          tests: [
            { label: 'The example passes against the café', body: g`must_run()` },
            { label: 'It has an outcome', body: g`(example,) = scenarios()
assert example.outcomes(), "add a Then step: without one, the example checks nothing"` },
            { label: 'It fails against a café with no limit', body: g`must_catch("no-limit", message="The example still passes against a café with no limit, so it does not check the refusal.")` },
          ],
        },
        {
          id: 'the-other-side',
          title: 'The other side of the rule',
          level: 'core',
          file: 'features/booking.feature',
          prompt: [
            'This rule has one example, and it shows only what is allowed. It passes against a café that allows two bookings, and also against one that allows three or ten. Add a second example under the same rule, the counter-example, that shows what is not allowed.',
            'Keep the first example as it is. Name the new one for what is different about it.',
            { text: bookingSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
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
            'What happens when Sam already holds two bookings and asks for a third?',
            'Start the new example with two `Given` steps, one for each booking Sam already holds.',
            'Copy the shape of the first example: two bookings in `Given` and `And`, a toaster in `When`, and `Then the booking is refused because the booking limit is reached`.',
          ],
          tests: [
            { label: 'Both examples pass against the café', body: g`must_run()` },
            { label: 'The first example is unchanged', body: g`first = scenario("A second booking is accepted")
assert [s.text for s in first.steps] == ["Sam has booked a slot for a lamp", "Sam books a slot for a kettle", "Sam holds 2 bookings"], "leave the first example as it was"` },
            { label: 'Both examples sit under the rule', body: g`examples = list(rules().values())
assert len(examples) == 1 and len(examples[0]) == 2, "put the new example under the same Rule, after the first"` },
            { label: 'It fails against a café that allows three bookings', body: g`must_catch("limit-3")` },
          ],
        },
      ],
    },

    {
      id: 'rules-examples-questions',
      title: 'Rules, examples and questions',
      category: part,
      minutes: 30,
      summary: 'Discovery before any Gherkin: take one story through a conversation and leave with rules, examples and the questions nobody could answer yet.',
      topics: ['Three points of view', 'Example mapping', 'Good examples', 'Questions as a result'],
      sections: [
        {
          title: 'A story is a placeholder for a conversation',
          body: [
            'The café\'s story map has a card in its second release: **Pick a slot on a form.** Until now Sam booked by ringing Noor. The new form lets Sam choose a session, a bench and a slot without ringing anyone.',
            'A card like that is not a specification. It is a reminder that the people involved need to talk, and the talk is where the rules come out: how many slots a visitor may take, when booking opens and closes, what happens when a bench is full.',
            { aside: 'In the User Story Mapping course, the card sits under the activity "Book a repair" in release 2, "Any bench, booked online". That course stops at the plan; this lesson picks up the conversation the card was a placeholder for.' },
          ],
        },
        {
          title: 'Three points of view',
          body: [
            'The conversation works best with at least three people in it, each asking a different question:',
            { table: { head: ['Who', 'Asks', 'In the café'], rows: [
              ['Someone who knows what the business needs', 'What is the rule?', 'Noor, the coordinator'],
              ['Someone who will build it', 'What about this case?', 'The developer'],
              ['Someone who will test it', 'How would we know it works?', 'Ade, who runs the electrical bench and tests every booking change on Saturdays'],
            ] } },
            'The trio is often called the "three amigos". The name matters less than the mix: one person alone will write down the examples that fit their own understanding, which is the misunderstanding you were trying to find.',
            'Liz Keogh describes two questions that find missing examples:',
            { list: [
              '**Context questioning:** is there a situation in which this event has a different outcome? "Sam books a third slot and is refused. Is there a situation where Sam would be allowed?" Perhaps if one booking was cancelled.',
              '**Outcome questioning:** is there another outcome that matters? "The booking is refused. Is anything else supposed to happen?" Perhaps Sam is told why.',
            ] },
          ],
        },
        {
          title: 'Example mapping',
          body: [
            'Matt Wynne\'s **example mapping** gives the conversation a shape and a time limit, typically 25 minutes. It uses four colours of card:',
            { list: [
              '**Yellow:** the story, at the top.',
              '**Blue:** a rule, one per card, in a row under the story.',
              '**Green:** an example, under the rule it illustrates. Written briefly: "Sam has a lamp and a kettle booked; a toaster is refused."',
              '**Red:** a question nobody in the room can answer, set to one side.',
            ] },
            'Here is the café\'s map for the form card, built up as the conversation went.',
            { widget: 'exampleMap', title: 'Pick a slot on a form', story: 'Pick a slot on a form',
              rules: [
                { text: 'A visitor holds at most 2 bookings in one session', step: 1, examples: [
                  { text: 'A lamp, then a kettle: both accepted', step: 2 },
                  { text: 'A lamp and a kettle held: a toaster is refused', step: 2 },
                  { text: 'A lamp and a jacket held: a bike is refused', step: 3 },
                  { text: 'A lamp held, a kettle cancelled: a toaster is accepted', step: 3 },
                ] },
                { text: 'Booking opens 14 days before the session and closes at 18:00 the day before', step: 1, examples: [
                  { text: '14 days before: Sam can book', step: 2 },
                  { text: '15 days before: not open yet', step: 2 },
                  { text: '17:59 the day before: Sam can book', step: 3 },
                  { text: '18:00 the day before: closed', step: 3 },
                ] },
                { text: 'A booking takes a free slot on the bench that repairs the item', step: 1, examples: [
                  { text: 'A lamp goes to the electrical bench', step: 2 },
                  { text: 'The electrical bench is full: refused', step: 2 },
                ] },
              ],
              questions: [
                { text: 'Can a visitor book for a neighbour who has no phone?', step: 4 },
                { text: 'Does a visitor who booked by phone see that booking on the form?', step: 4 },
              ],
              stages: [
                'The story card goes on the table first. Everything else is about it.',
                'Noor states the rules she knows. Each gets a blue card.',
                'For each rule the group finds the obvious examples: one that is allowed and one that is not.',
                'Context questioning adds more. "Is a limit per bench a different case?" gives the bike example. "What if Sam cancelled one?" gives the cancelled kettle. The boundary of the booking window gets an example on each side of 18:00.',
                'Two questions nobody can answer go on red cards. Noor will find out.',
              ],
              caption: 'Blue rules across the top, green examples under each, red questions to one side. The map takes about 25 minutes.' },
          ],
        },
        {
          title: 'What makes a good example',
          body: [
            'An example earns its card when it would catch a misunderstanding. Five properties help:',
            { list: [
              '**Concrete.** Names and numbers, not "a visitor" and "some bookings". "Sam has a lamp and a kettle booked" can be checked; "a visitor at the limit" invites the same disagreement as the rule.',
              '**One rule.** It illustrates one blue card. An example that seems to need two rules is a sign that one of them is unclear.',
              '**Named for what is different.** "A third booking is refused" says why it exists. "Booking test 2" says nothing.',
              '**A counter-example for every rule.** Something allowed and something refused. A rule with only allowed examples passes against a system that allows everything.',
              '**Both sides of every boundary.** 17:59 and 18:00, two bookings and three. Most mistakes sit on a boundary, one step to one side of it.',
            ] },
            'An example that adds nothing new is one whose outcome nobody could get wrong once the others are agreed. "A lamp, then a radio: both accepted" says the same as "a lamp, then a kettle". Leave it off the map.',
          ],
        },
        {
          title: 'Reading the finished map',
          body: [
            'The shape of the map tells you about the story before anyone writes Gherkin:',
            { table: { head: ['The map has', 'It means'], rows: [
              ['many blue cards', 'the story is too big. Split it, roughly one story per rule or group of rules'],
              ['many red cards', 'the story is not ready. Answer the questions before building it'],
              ['many green cards under one blue card', 'the rule is probably several rules. Look for the word "and", or for examples that are really about something else'],
              ['a blue card with no green cards', 'nobody can say what the rule means in practice. Treat it like a red card'],
            ] } },
            'The map for the form card has three rules and two questions, which is fine for one story. The form itself (which fields, which order) is not on the map at all, because it is not a rule. It is a design decision, and it can change without changing any example.',
          ],
        },
        {
          title: 'Questions are a result',
          body: [
            'A red card is not a failure of the session. It is something the session found that would otherwise have been found by a visitor. Each one is written down, and someone is named to answer it before the story is built. Noor takes both of today\'s to the next volunteers\' meeting.',
            'A question is not an example. Do not write a scenario for "can Sam book for a neighbour?" that guesses the answer. Once the answer comes back, it becomes a rule or an example like any other.',
            { pitfall: 'Developers tend to answer red cards themselves, quietly, in the code. The answer may even be right, but nobody else knows it was a decision, and the examples no longer say what the system does.' },
          ],
        },
        {
          title: 'Formulation is a separate step',
          body: [
            'Wynne advises against writing Gherkin during the session: it slows the conversation down to the speed of one person typing, and the group starts arguing about wording instead of rules. The cards are enough.',
            'Afterwards, one or two people formulate the map. Its shape becomes the file\'s shape: the story becomes a `Feature`, each blue card a `Rule`, each green card an `Example` under it.',
            { code: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
    Example: A third booking is refused
    Example: The limit covers every bench
    Example: A cancelled booking does not count

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
    Example: Fifteen days before, booking has not opened`, lang: 'gherkin', name: 'The map, before any steps are written' },
            'That skeleton is valid Gherkin, but its examples have no steps yet, so a run would pass every one of them and check nothing. The next lesson takes one green card the whole way, from a sentence on a card to a passing run.',
          ],
        },
      ],
      takeaways: [
        'A story card is a reminder to have a conversation. The rules come out of the conversation.',
        'Example mapping: yellow story, blue rules, green examples, red questions. About 25 minutes.',
        'Good examples are concrete, illustrate one rule, are named for what is different, and cover both sides of each boundary.',
        'The map\'s shape is a diagnosis: many rules, split the story; many questions, it is not ready.',
        'A question is a result. Name who will answer it, and do not guess the answer in a scenario.',
      ],
      quiz: [
        {
          q: 'A card says: "A visitor holds at most 2 bookings in one session." What colour is it?',
          options: [
            { t: 'Blue: a rule', ok: true, why: 'It is a general statement about every visitor, so it is a rule.' },
            { t: 'Green: an example', why: 'An example names a particular visitor and items. This covers every visitor.' },
            { t: 'Red: a question', why: 'Nobody is unsure about it. It is the rule the examples illustrate.' },
          ],
        },
        {
          q: 'A card says: "Does a booking made by phone count towards the limit?" Nobody in the room knows. What colour is it?',
          options: [
            { t: 'Red: a question', ok: true, why: 'Nobody can answer it, so it goes to one side with a name on it.' },
            { t: 'Green: an example', why: 'It does not state an outcome. An example would say what happens, and nobody knows yet.' },
            { t: 'Blue: a rule', why: 'It could become a rule once it is answered. For now it is an open question.' },
          ],
        },
        {
          q: 'The map already has "A lamp, then a kettle: both accepted" and "A lamp and a kettle held: a toaster is refused". Which of these adds nothing new?',
          options: [
            { t: 'A lamp, then a radio: both accepted', ok: true, why: 'Same bench, same count, same outcome as the lamp and the kettle. Nobody who agreed the first would get this one wrong.' },
            { t: 'A lamp and a jacket held: a bike is refused', why: 'It settles whether the limit is per bench, which the other examples leave open.' },
            { t: 'A lamp held, a kettle cancelled: a toaster is accepted', why: 'It settles whether cancelled bookings count, one of the four readings of the rule.' },
          ],
        },
        {
          q: 'Which question is context questioning?',
          options: [
            { t: '"Is there a situation where Sam could book a third slot?"', ok: true, why: 'It looks for a context in which the same event has a different outcome.' },
            { t: '"Besides the refusal, does anything else happen?"', why: 'That is outcome questioning: it looks for other outcomes of the same event.' },
            { t: '"Which button does Sam press?"', why: 'That is a question about the interface, not about the rule.' },
          ],
        },
        {
          q: 'An example map for one story ends with eight blue cards. What does that tell you?',
          options: [
            { t: 'The story is too big and should be split', ok: true, why: 'Each rule is work. Eight rules is several stories, and splitting lets the team deliver and learn sooner.' },
            { t: 'The rules are well understood', why: 'Having many rules does not mean they are understood. What matters is whether each one has examples and no open questions.' },
            { t: 'The team needs more examples', why: 'The problem is the size of the story, not a lack of examples.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which properties make an example a good one?',
          options: [
            { t: 'It names particular people and values', ok: true },
            { t: 'It illustrates exactly one rule', ok: true },
            { t: 'Its name says what is different about it', ok: true },
            { t: 'It describes the steps on the booking form', why: 'The form is a design decision. An example about a rule should survive a redesign of the form.' },
            { t: 'It covers several rules at once, to save time', why: 'Then a failure has several possible causes, and the example is no longer named for one thing.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'What should happen to a red card after the session?',
          options: [
            { t: 'Someone is named to find the answer before the story is built', ok: true, why: 'The question is a result of the session. It needs an owner and an answer.' },
            { t: 'A developer decides the answer while writing the code', why: 'Then a business decision is made silently, and the examples no longer describe the system.' },
            { t: 'It is written as a scenario that guesses the answer', why: 'A scenario records an agreed example. A guess written as one looks agreed when it is not.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'map-to-skeleton',
          title: 'From the map to the file',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Someone formulated three rules from the map in a hurry, and put the examples under the wrong rules. Every example passes, but the file no longer reads as the rule book. Move each example, with its steps, under the rule it illustrates. Do not change any example.',
          ],
          starter: g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

  Rule: A visitor holds at most 2 bookings in one session

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: A full bench refuses the booking
      Given the electrical bench is full
      When Sam books a slot for a lamp
      Then the booking is refused because the electrical bench is full
`,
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
            'Read each example\'s name and ask which blue card it came from: the bench, the limit or the booking window.',
            'Two examples belong under each rule. Cut and paste whole examples, from the `Example:` line to the last step.',
            'The bench rule gets "A lamp goes to the electrical bench" and "A full bench refuses the booking"; the limit gets the second and third bookings; the window gets fourteen and fifteen days.',
          ],
          tests: [
            { label: 'Every example still passes', body: g`must_run()` },
            { label: 'The bench rule owns the bench examples', body: g`owned = rules().get("A booking takes a free slot on the bench that repairs the item", [])
assert sorted(owned) == ["A full bench refuses the booking", "A lamp goes to the electrical bench"], f"the bench rule has {owned}"` },
            { label: 'The limit rule owns the limit examples', body: g`owned = rules().get("A visitor holds at most 2 bookings in one session", [])
assert sorted(owned) == ["A second booking is accepted", "A third booking is refused"], f"the limit rule has {owned}"` },
            { label: 'The window rule owns the window examples', body: g`owned = rules().get("Booking opens 14 days before the session and closes at 18:00 the day before", [])
assert sorted(owned) == ["Fifteen days before, booking has not opened", "Fourteen days before, booking is open"], f"the window rule has {owned}"` },
            { label: 'No example changed', body: g`assert len(test_cases()) == 6, "keep all six examples"
assert sorted(len(s.steps) for s in scenarios()) == [2, 3, 3, 3, 3, 4], "move the examples without changing their steps"` },
          ],
        },
        {
          id: 'missing-counter-example',
          title: 'The missing counter-example',
          level: 'core',
          file: 'features/booking.feature',
          prompt: [
            'The rule about when booking opens has one example, and it shows only an allowed booking. It passes against a café that opens booking 15 days ahead, or 30. Add the counter-example: one day earlier, and refused.',
            { text: windowSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: Booking opens 14 days before the session

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking
`,
          solution: g`Feature: Booking a repair

  Rule: Booking opens 14 days before the session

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
            'The boundary is 14 days. The counter-example sits one day outside it.',
            'The café\'s reason is `booking has not opened yet`.',
            'Add an example with `Given it is 15 days before the session`, the same `When`, and `Then the booking is refused because booking has not opened yet`.',
          ],
          tests: [
            { label: 'Both examples pass against the café', body: g`must_run()` },
            { label: 'The allowed example is still there', body: g`scenario("Fourteen days before, booking is open")` },
            { label: 'It fails against a café that opens 15 days ahead', body: g`must_catch("opens-15")` },
            { label: 'Both examples sit under the rule', body: g`examples = list(rules().values())
assert len(examples) == 1 and len(examples[0]) == 2, "put the counter-example under the same Rule"` },
          ],
        },
        {
          id: 'both-sides-of-the-limit',
          title: 'Both sides of the limit',
          level: 'core',
          file: 'features/booking.feature',
          prompt: [
            'Write the two examples that pin Noor\'s rule to its number: one on each side of the limit. Together they must fail against a café that allows only one booking and against one that allows three.',
            { text: bookingSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session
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
            'The limit is 2, so the two sides are the second booking and the third.',
            'The second booking must be accepted; the third must be refused.',
            'Use the two examples from lesson 1: "A second booking is accepted" and "A third booking is refused".',
          ],
          tests: [
            { label: 'The examples pass against the café', body: g`must_run(message="there are no examples yet, or one of them fails: " + run().why())` },
            { label: 'They fail against a café that allows only 1 booking', body: g`must_catch("limit-1")` },
            { label: 'They fail against a café that allows 3 bookings', body: g`must_catch("limit-3")` },
            { label: 'They sit under the rule', body: g`examples = list(rules().values())
assert examples and len(examples[0]) >= 2, "write at least two examples under the Rule"` },
          ],
        },
        {
          id: 'split-the-rule',
          title: 'One rule hides two',
          level: 'stretch',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'This rule has four examples, and they are about two different things: which bench an item goes to, and how many bookings a visitor may hold. Split it into two rules, named for what each says, and put each example under the right one. Keep the examples unchanged.',
            'Use these names, which come from the café\'s rule book: "A booking takes a free slot on the bench that repairs the item" and "A visitor holds at most 2 bookings in one session".',
          ],
          starter: g`Feature: Booking a repair

  Rule: Bookings are accepted when there is room

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings

    Example: A full bench refuses the booking
      Given the electrical bench is full
      When Sam books a slot for a lamp
      Then the booking is refused because the electrical bench is full

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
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
`,
          hints: [
            '"There is room" means two things here: a free slot at the bench, and room under the visitor\'s limit.',
            'Two examples are about benches and two are about the limit.',
            'Replace the one `Rule:` line with two, named as the prompt says, and put "A lamp goes to the electrical bench" and "A full bench refuses the booking" under the first.',
          ],
          tests: [
            { label: 'Every example still passes', body: g`must_run()` },
            { label: 'There are two rules, named from the rule book', body: g`assert sorted(rules()) == ["A booking takes a free slot on the bench that repairs the item", "A visitor holds at most 2 bookings in one session"], f"the rules are {list(rules())}"` },
            { label: 'The bench examples are under the bench rule', body: g`owned = rules().get("A booking takes a free slot on the bench that repairs the item", [])
assert sorted(owned) == ["A full bench refuses the booking", "A lamp goes to the electrical bench"], f"the bench rule has {owned}"` },
            { label: 'The examples still catch both kinds of mistake', body: g`must_catch("any-bench")
must_catch("limit-3")` },
          ],
        },
      ],
    },

    {
      id: 'one-example-end-to-end',
      title: 'One example, end to end',
      category: part,
      minutes: 30,
      summary: 'Follow one green card from a sentence to a passing run: formulate it, run it with nothing behind it, write the step definitions, and make it pass by changing the system.',
      topics: ['Formulation', 'Undefined steps', 'Step definitions', 'Statuses'],
      sections: [
        {
          title: 'Formulate the card',
          body: [
            'Take one green card from the map: "A lamp and a kettle held: a toaster is refused." Formulation means turning it into steps, and each wording choice is a decision:',
            { code: g`Example: A third booking is refused
  Given Sam has booked a slot for a lamp
  And Sam has booked a slot for a kettle
  When Sam books a slot for a toaster
  Then the booking is refused because the booking limit is reached`, lang: 'gherkin', name: 'features/booking.feature' },
            { list: [
              'The name says what is different about this example: it is the third booking.',
              'The situation is two `Given` steps, written as things that are already true ("has booked"), not as actions Sam performs during the example.',
              'There is one `When`: the event the example is about.',
              'The outcome uses the café\'s own reason, so the example also records what Sam is told.',
              'Sam is named. "A visitor" would hide the fact that the bookings belong to the same person, which is the whole point.',
            ] },
          ],
        },
        {
          title: 'Run it with nothing behind it',
          body: [
            'On a new project, the feature file comes before any code. Run this one in a project that has the café\'s booking system but no step definitions yet: an empty steps file.',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/booking_steps.py ===
# No step definitions yet.
`, project: 'bare', exits: 1 },
            'Every step is **undefined**: behave found no Python for any of them. The report stops at the first one, and the summary counts all four. Then behave prints a snippet for each missing step, ready to paste into a steps file. It reports the example as an error, not a failure, because nothing was checked.',
            'Notice the snippet for the `And` line: behave wrote `@given`. An `And` takes the kind of the step before it. Lesson 5 shows why that matters more in behave than in other runners.',
          ],
        },
        {
          title: 'A step definition',
          body: [
            'A **step definition** is a Python function with a decorator. The decorator registers the function with behave under a pattern, and behave calls it for every step whose text matches the pattern.',
            { code: g`from behave import given, when, then

from cafe import Cafe, Refused


@given("Sam has booked a slot for a lamp")
def step_impl(context):
    context.cafe.book("Sam", "lamp")`, lang: 'python', name: 'features/steps/booking_steps.py' },
            '`context` is an object behave passes to every step of the example, so that a later step can see what an earlier one did. Lesson 17 is about it. Here, a hook in `features/environment.py` puts a fresh café on it before each example; lesson 18 is about hooks.',
            'A pattern can capture parts of the text. `{visitor}` matches any text and passes it to the function as an argument called `visitor`, so one definition serves every visitor and every item:',
            { code: g`@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)`, lang: 'python' },
            'The function name is ignored: behave finds steps by pattern, so every function can be called `step_impl`. That is the name its snippets use.',
            { compare: 'In pytest you call your own functions. In behave the text calls them: each step line is matched against every registered pattern, and the matching function is called with the captured values. A step definition is closer to a URL route than to a test function.' },
          ],
        },
        {
          title: 'Fail for the right reason',
          body: [
            'Here are all four step definitions, and a café as it was before Noor\'s rule existed: `environment.py` switches the limit off. Run it.',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/environment.py ===
from dataclasses import replace

import cafe.rules
from cafe import Cafe


def before_all(context):
    # The café before the rule: no limit on bookings.
    cafe.rules.RULES = replace(cafe.rules.RULES, booking_limit=99)


def before_scenario(context, scenario):
    context.cafe = Cafe()
`, project: 'bare', exits: 1 },
            'This is the failure you want. Every step is defined, the situation and the event ran, and the outcome step failed with a message that says exactly what is wrong: the booking was accepted. The example is failing because the system does not do what was agreed, not because of a typing mistake in a pattern.',
            'Read a failure from the top: which example, which step, and the message the step gave. The steps after a failed step are skipped, because the example is already known to be broken.',
            { pitfall: 'A step that asserts nothing passes against any system. If you write a `Then` and have never seen it fail, you do not know that it can. Run it once against a system that is wrong, as here, before trusting it.' },
          ],
        },
        {
          title: 'Change the system, not the example',
          body: [
            'The example records what Noor agreed, so when it fails against the system, the system changes. In the café\'s code the rule is a check in `cafe/cafe.py`, reading the limit from the rule book:',
            { code: g`def _check_limit(self, visitor, bench):
    counted = [
        booking for booking in self.bookings
        if booking.visitor == visitor
        and (booking.status != "cancelled" or rules.RULES.cancelled_bookings_count)
        and (booking.bench == bench or not rules.RULES.limit_per_bench)
    ]
    if len(counted) >= rules.RULES.booking_limit:
        raise Refused("the booking limit is reached")`, lang: 'python', name: 'cafe/cafe.py' },
            'Delete the `before_all` hook in the cell above, so the real rule book applies, and run it again: the example passes. Nothing in the feature file changed.',
            'In real work this step has its own, faster loop of unit tests for `_check_limit`. Lesson 22 puts the two loops together.',
            { pitfall: 'When an example fails, the quickest way to green is to edit the example until it matches what the code does. Sometimes the example really is wrong, but that is a finding to take back to the people who agreed it, not a typo to fix alone.' },
          ],
        },
        {
          title: 'Statuses',
          body: [
            'Every step ends a run with a status, and an example takes the worst status of its steps:',
            { table: { head: ['Status', 'Meaning', 'Was the example checked?'], rows: [
              ['passed', 'The step definition ran and raised nothing', 'yes'],
              ['failed', 'An assertion in the step definition failed', 'yes, and it does not hold'],
              ['undefined', 'No step definition matches the text', 'no'],
              ['skipped', 'An earlier step in the example did not pass, or the example was not selected', 'no'],
              ['pending', 'The step definition exists but raises behave\'s `StepNotImplementedError`, as its snippets do: someone has started it', 'no'],
              ['error', 'behave\'s status for an example that hit an undefined or pending step, and for a step that raised something other than a failed assertion (a plain `NotImplementedError` included)', 'no'],
            ] } },
            'Only passed and failed mean the example was checked. A run where some examples are undefined, skipped or pending has told you nothing about them, which is why behave exits with an error status for them, as it does for a failure.',
          ],
        },
        {
          title: 'The layout of a project',
          body: [
            'behave looks for a folder called `features/`. Feature files go in it, step definitions go in `features/steps/` (every `.py` file there is loaded, whatever its name), and hooks go in `features/environment.py`.',
            { code: g`features/
  booking.feature          for Noor: the examples
  steps/
    booking_steps.py       for developers: the step definitions
  environment.py           for developers: setup around each example
cafe/
  cafe.py                  the system under test`, lang: 'text' },
            'The people who agreed the examples should be able to read every `.feature` file. They never need to open the Python. The developer who writes a step definition reads both. That split is the design: the feature file is in the business\'s words, and the step definitions translate them into calls on the system.',
            { native: 'To set the same project up on your machine with uv: `uv init cafe-bdd`, then `uv add behave`, then create `features/booking.feature` and `features/steps/booking_steps.py`, and run `uv run behave`. On your machine behave colours its output and uses its "pretty" formatter, which also prints the location of each step definition; this page uses "plain" because it is shorter.' },
          ],
        },
      ],
      takeaways: [
        'Formulation turns a card into steps: a name for what is different, situations as things already true, one event, the café\'s own words.',
        'A step definition is a function registered under a pattern. Captured fields such as `{item}` become arguments. Function names are ignored.',
        'Run new examples before the code exists and make sure they fail for the right reason: every step defined, and the outcome step failing.',
        'When a correct example fails, change the system. When an example is wrong, take it back to the people who agreed it.',
        'Only passed and failed mean an example was checked. Undefined, skipped, pending and error mean it was not.',
      ],
      quiz: [
        {
          kind: 'predict',
          q: 'The step "Sam books a slot for a toaster" has no step definition; the others do. What is the line that counts the scenarios?',
          code: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      Then Sam holds 1 booking

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings
=== features/steps/booking_steps.py ===
from behave import given, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} holds 1 booking")
def step_impl(context, visitor):
    assert len(context.cafe.bookings_for(visitor)) == 1


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    assert len(context.cafe.bookings_for(visitor)) == count
=== features/environment.py ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`,
          project: 'bare',
          format: 'scenarios',
          exits: 1,
          answer: '1 scenario passed, 0 failed, 1 error, 0 skipped',
          explain: 'The first example passes. The second reaches an undefined step, which behave reports as an error: the example was not checked, so it is neither passed nor failed.',
        },
        {
          q: 'In an example with four steps, the second step fails. What happens to the third and fourth?',
          options: [
            { t: 'They are skipped', ok: true, why: 'Once a step has failed, the example is known to be broken, so behave does not run the rest.' },
            { t: 'They run, and their results are reported too', why: 'behave stops an example at its first failing step. The later steps depend on a state that was never reached.' },
            { t: 'They are reported as undefined', why: 'Undefined means no step definition matches. These have definitions; they simply did not run.' },
          ],
        },
        {
          q: 'What is the difference between an undefined step and a failed one?',
          options: [
            { t: 'Undefined: no step definition matches its text. Failed: one matched, ran, and an assertion failed', ok: true, why: 'An undefined step never ran. A failed step ran and found the system disagreeing with the example.' },
            { t: 'Undefined: the step\'s assertion has no message. Failed: it has one', why: 'Messages make failures easier to read, but have nothing to do with being undefined.' },
            { t: 'There is no difference; both mean the example did not pass', why: 'Both stop the example, but only a failure checked anything. An undefined step means the binding is missing.' },
          ],
        },
        {
          q: 'Where does behave look for step definitions?',
          options: [
            { t: 'In every Python file in `features/steps/`', ok: true, why: 'It loads all of them, whatever their names, into one registry before running any example.' },
            { t: 'In a Python file with the same name as the feature file', why: 'File names do not matter to behave. A step defined in any steps file can be used by any feature.' },
            { t: 'In `features/environment.py`', why: 'That file holds hooks, such as setup before each example. Step definitions go in `features/steps/`.' },
          ],
        },
        {
          q: 'An example that Noor agreed fails because the café accepts a third booking. What should change?',
          options: [
            { t: 'The café\'s code, so that it refuses the third booking', ok: true, why: 'The example records what was agreed. The system is what disagrees with it.' },
            { t: 'The example, so that it expects the booking to be accepted', why: 'That makes the run green by recording what the code does instead of what was agreed. If the agreement was wrong, that is a conversation with Noor.' },
            { t: 'The step definition, so that it no longer checks the refusal', why: 'Then the example passes against any café, and checks nothing.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which statuses mean that an example was not checked?',
          options: [
            { t: 'undefined', ok: true },
            { t: 'skipped', ok: true },
            { t: 'pending', ok: true },
            { t: 'failed', why: 'A failed example was checked, and it does not hold for the system.' },
            { t: 'passed', why: 'A passed example was checked, and it holds.' },
          ],
          hint: 'Only two statuses mean the steps ran to a verdict.',
        },
        {
          q: 'Noor, Ade and the developer each open the project. Which files does Noor need to be able to read?',
          options: [
            { t: 'The `.feature` files', ok: true, why: 'They are written in the café\'s words so that she can say whether the examples are right.' },
            { t: 'The `.feature` files and the step definitions', why: 'The step definitions are Python that connects the words to the system. Noor should never need to read them.' },
            { t: 'Only `environment.py`', why: 'That holds technical setup for developers.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'define-the-missing-step',
          title: 'Define the missing step',
          level: 'warm-up',
          project: 'bare',
          prompt: [
            'The feature is agreed, and every step has a definition except the outcome. Write the step definition for `Then Sam holds 2 bookings` in `booking_steps.py`, so that one definition would serve any visitor and any count.',
            'The café has a method `context.cafe.bookings_for(visitor)` that returns the visitor\'s bookings as a list.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`,
          solution: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`,
          hints: [
            'Run the tests first: behave prints a snippet for the undefined step. Start from it.',
            'Capture the visitor with `{visitor}` and the count with `{count:d}`, which turns the text "2" into the number 2.',
            'Inside, compare `len(context.cafe.bookings_for(visitor))` with `count` in an `assert`.',
          ],
          tests: [
            { label: 'The example passes', body: g`must_run()` },
            { label: 'It fails against a café that allows three bookings', body: g`must_catch("limit-3", message="Your Then passes even when Sam holds 3 bookings. Does it compare the count?")` },
            { label: 'One definition serves any visitor and count', body: g`source = read("features/steps/booking_steps.py")
assert "Sam holds 2" not in source, "capture the visitor and the count instead of writing \"Sam\" and \"2\" into the pattern"` },
          ],
        },
        {
          id: 'a-then-that-asserts',
          title: 'A Then that can fail',
          level: 'warm-up',
          kind: 'fix',
          project: 'bare',
          prompt: [
            'This feature passes, and it would pass against any café at all: the outcome step looks at the refusal but never checks it. Fix the step definition so that it fails when the booking was accepted or refused for a different reason.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    if context.refusal != reason:
        print(f"the booking was refused because {context.refusal}")
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`,
          solution: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`,
          hints: [
            'A step fails only by raising an exception. Printing a message does not fail anything.',
            'Replace the `if` and `print` with an `assert` that compares `context.refusal` with `reason`.',
            'Two assertions read best: one that the booking was refused at all (`context.refusal is not None`), one that the reason matches.',
          ],
          tests: [
            { label: 'The example passes against the café', body: g`must_run()` },
            { label: 'It fails against a café with no limit', body: g`must_catch("no-limit", message="Against a café with no limit the toaster is accepted, and your Then still passes. It must fail.")` },
            { label: 'It fails against a café that allows three bookings', body: g`must_catch("limit-3")` },
          ],
        },
        {
          id: 'capture-a-number',
          title: 'Capture a number',
          level: 'core',
          project: 'bare',
          prompt: [
            'Someone wrote one step definition for each number of free slots. The feature now needs a third, and there will be more. Replace the two definitions with one that captures the number as an `int`, so that all three outcome steps use it.',
            'The café\'s `context.cafe.free_slots(bench)` returns the bench\'s free slots as a list.',
          ],
          starter: g`=== features/benches.feature (read-only) ===
Feature: Free slots

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: An empty bench
      Then the electrical bench has 6 free slots

    Example: One booking
      Given Sam has booked a slot for a lamp
      Then the electrical bench has 5 free slots

    Example: Two bookings at the same bench
      Given Sam has booked a slot for a lamp
      And Lena has booked a slot for a kettle
      Then the electrical bench has 4 free slots
=== features/steps/bench_steps.py ===
from behave import given, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("the electrical bench has 6 free slots")
def step_impl(context):
    assert len(context.cafe.free_slots("electrical")) == 6


@then("the electrical bench has 5 free slots")
def step_impl(context):
    assert len(context.cafe.free_slots("electrical")) == 5
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`,
          solution: g`=== features/benches.feature (read-only) ===
Feature: Free slots

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: An empty bench
      Then the electrical bench has 6 free slots

    Example: One booking
      Given Sam has booked a slot for a lamp
      Then the electrical bench has 5 free slots

    Example: Two bookings at the same bench
      Given Sam has booked a slot for a lamp
      And Lena has booked a slot for a kettle
      Then the electrical bench has 4 free slots
=== features/steps/bench_steps.py ===
from behave import given, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("the {bench} bench has {count:d} free slots")
def step_impl(context, bench, count):
    free = context.cafe.free_slots(bench)
    assert len(free) == count, f"the {bench} bench has {len(free)} free slots"
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`,
          hints: [
            'The three steps differ only in the number. That is the part to capture.',
            '`{count:d}` captures digits and passes them as an `int`. Without `:d` the function would receive the string "6".',
            'You can capture the bench too: `@then("the {bench} bench has {count:d} free slots")`.',
          ],
          tests: [
            { label: 'All three examples pass', body: g`must_run()` },
            { label: 'One definition covers every count', body: g`import re
patterns = re.findall(r'@then\("([^"]*)"\)', read("features/steps/bench_steps.py"))
free = [p for p in patterns if "free slot" in p]
assert len(free) == 1, f"there are {len(free)} definitions for free slots; write one"
assert ":d}" in free[0], "capture the count with {count:d}, so it arrives as an int"` },
            { label: 'It checks the number', body: g`r = run()
assert r.ok, r.why()
import pathlib
pathlib.Path("features/extra.feature").write_text("Feature: Wrong\n  Scenario: A wrong count\n    Then the electrical bench has 3 free slots\n")
wrong = run()
assert not wrong.ok, "a step claiming 3 free slots on an empty bench passed, so the definition does not compare the count"` },
          ],
        },
        {
          id: 'second-example-no-new-python',
          title: 'A second example, no new Python',
          level: 'core',
          project: 'bare',
          prompt: [
            'The rule has its counter-example. Write the example on the other side of the limit, a second booking that is accepted, using only the steps that `booking_steps.py` already defines. The steps file is read-only here: a good step vocabulary lets you write new examples without new code.',
          ],
          starter: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/booking_steps.py (read-only) ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"


@then("the booking is accepted")
def step_impl(context):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`,
          solution: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted
      And Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/booking_steps.py (read-only) ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"


@then("the booking is accepted")
def step_impl(context):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
`,
          hints: [
            'Read the patterns in the steps file. Which ones describe one existing booking, a new booking, and an accepted outcome?',
            'The second booking needs one `Given` (a lamp), a `When` (a kettle) and a `Then`.',
            'Use `Then the booking is accepted`, optionally followed by `And Sam holds 2 bookings`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'They fail against a café that allows only one booking', body: g`must_catch("limit-1")` },
            { label: 'There are two examples under the rule', body: g`examples = list(rules("features/booking.feature").values())
assert examples and len(examples[0]) == 2, "add one example under the Rule"` },
          ],
        },
      ],
    },
  );
})();
