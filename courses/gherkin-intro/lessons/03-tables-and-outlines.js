// Part 2 · The Gherkin language: lessons 7 and 8, data tables, doc strings and scenario outlines.
// Every feature runs against the café in projects/ ("default": the café, its step catalogue and
// the test helpers). Cells that show what a parser does with odd input use the "bare" project and
// a small step file of their own that prints what it receives.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 2 · The Gherkin language';

  // ---------- Lesson 7: shared sources ----------

  const doorListFeature = g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: Sam checks in
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | jacket | 11:00 |
        | Sam     | lamp   | 10:30 |
      When Sam checks in
      Then the door list shows:
        | slot  | visitor | status     |
        | 10:30 | Sam     | checked in |
        | 11:00 | Lena    | booked     |
`;

  const notesBundle = g`=== features/notes.feature ===
Feature: What a cell holds

  Scenario: Jo's notes for the door
    Given Jo has these notes:
      | note                     |
      | lamp \| kettle           |
      | Back room\nup the stairs |
      | shelf A\\B               |
      |                          |
      |      ring the bell       |
=== features/steps/note_steps.py ===
from behave import given


@given("Jo has these notes:")
def step_impl(context):
    for row in context.table:
        print(f"[{row['note']}]")
`;

  const confirmationFeature = g`Feature: Confirmations

  Rule: R8 · Every booking is confirmed with a message giving the time, the room and the item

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
`;

  const backtickFeature = confirmationFeature.replace(/"""/g, '```');

  const bothArgumentsBundle = g`=== features/notice.feature ===
Feature: Two arguments on one step

  Scenario: The doc string first
    Given Noor sends this notice:
      """
      The café is closed on 20 June.
      """
      | visitor |
      | Sam     |
      | Lena    |

  Scenario: The table first
    Given Noor sends this notice:
      | visitor |
      | Sam     |
      | Lena    |
      """
      The café is closed on 20 June.
      """
=== features/steps/notice_steps.py ===
from behave import given


@given("Noor sends this notice:")
def step_impl(context):
    print(f"text: [{context.text}]")
    print(f"to:   {[row['visitor'] for row in context.table]}")
`;

  const doorListSteps = g`Given these bookings:          a table with the columns visitor, item and slot
When {visitor} checks in
When {visitor} cancels the {item} booking
Then the door list shows:      a table with any of the columns slot, visitor, item and status;
                               its rows must be in the door list's order`;

  const scriptSteps = g`"""A step from the café's first suite: it runs a table of actions, one per row."""

from behave import given


@given("these things happen:")
def step_these_things_happen(context):
    """A table with the columns who, action, item and slot."""
    for row in context.table:
        if row["action"] == "books":
            context.cafe.book(row["who"], row["item"], row["slot"] or None)
        elif row["action"] == "cancels":
            context.cafe.cancel(row["who"], row["item"])
        elif row["action"] == "checks in":
            context.cafe.check_in(row["who"])
        else:
            raise ValueError(f"unknown action {row['action']!r}")
`;

  // ---------- Lesson 8: shared sources ----------

  const r3 = 'Rule: R3 · Booking opens 14 days before the session and closes at 18:00 the day before';

  const windowOutline = g`Feature: Booking a repair

  ${r3}

    Scenario Outline: Booking <days> days before the session
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      Examples:
        | days |
        | 14   |
        | 10   |
        | 7    |
        | 3    |
        | 2    |
`;

  const blocksOutline = g`@booking
Feature: Booking a repair

  ${r3}

    @window
    Scenario Outline: Booking <moment>
      Given it is <moment>
      When Sam books a slot for a lamp
      Then Sam holds <held>

      Examples: Booking is open
        | moment                              | held      |
        | 14 days before the session          | 1 booking |
        | 7 days before the session           | 1 booking |
        | the day before the session at 17:59 | 1 booking |

      @refused
      Examples: Booking is not open
        | moment                              | held        |
        | 15 days before the session          | no bookings |
        | the day before the session at 18:00 | no bookings |
`;

  const describedOutline = blocksOutline.replace('      Examples: Booking is open\n', '      Examples: Booking is open\n        From the start of the fourteenth day before the session until 18:00 the day before.\n\n');

  const timeSteps = g`Given it is {days} days before the session
Given it is the day before the session at {time}
Given it is {time} on the day of the session
When {visitor} books a slot for a {item}
Then {visitor} holds 1 booking
Then {visitor} holds no bookings`;

  const benchExamples = g`Feature: Booking a repair

  Rule: R1 · A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00
      And the electrical bench has 5 free slots

    Example: A jacket goes to the textiles bench
      When Sam books a slot for a jacket
      Then Sam's jacket booking is at 10:00
      And the textiles bench has 5 free slots

    Example: A bike goes to the bikes bench
      When Sam books a slot for a bike
      Then Sam's bike booking is at 10:00
      And the bikes bench has 5 free slots
`;

  const cancelOutline = g`Feature: Changing a booking

  Rule: R4 · A booking can be cancelled or moved up to 2 hours before its slot

    Scenario Outline: Sam cancels at <time>
      Given Sam has booked the 12:00 slot for a lamp
      And it is <time> on the day of the session
      When Sam cancels the lamp booking
      Then Sam holds <held>

      Examples:
        | time  | held        |
        | 10:01 | 1 booking   |
        | 9:00  | no bookings |
        | 11:30 | 1 booking   |
        | 10:00 | no bookings |
`;

  const changeOutline = g`Feature: Changing a booking

  Rule: R4 · A booking can be cancelled or moved up to 2 hours before its slot

    Scenario Outline: Sam changes the booking in time
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam <change>
      Then <outcome>

      Examples:
        | change                          | outcome                        |
        | cancels the lamp booking        | Sam holds no bookings          |
        | moves the lamp booking to 12:30 | Sam's lamp booking is at 12:30 |
`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'tables-and-doc-strings',
      title: 'Data tables and doc strings',
      category: part,
      minutes: 30,
      summary: 'Some examples need more than a sentence: the day\'s bookings, the whole door list, a message word for word. A step can carry a table or a block of text, and both come with rules of their own.',
      topics: ['Step arguments', 'Four shapes of table', 'Cells and escapes', 'Doc strings', 'Tables as outcomes'],
      sections: [
        {
          title: 'A step argument belongs to the step above it',
          body: [
            'Some examples need more than a sentence can carry. Jo, the door volunteer, works from the door list: every booking of the day, in slot order, with each visitor\'s status. An example of R10 has to say what is on that list, and a `Then` step for every row would bury the list in prose.',
            'So a step may carry one block of data on the lines under it, called a **step argument**. There are two kinds. A **data table** is a grid of cells between `|` characters. A **doc string** is a block of text between two lines of three double quotes. Here is R10 with two tables:',
            { run: doorListFeature, name: 'features/door_list.feature', expect: "Feature: The door list\n\n  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status\n\n    Example: Sam checks in\n      Given these bookings: ... passed\n        | visitor | item   | slot  |\n        | Lena    | jacket | 11:00 |\n        | Sam     | lamp   | 10:30 |\n      When Sam checks in ... passed\n      Then the door list shows: ... passed\n        | slot  | visitor | status     |\n        | 10:30 | Sam     | checked in |\n        | 11:00 | Lena    | booked     |\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n3 steps passed, 0 failed, 0 skipped\n" },
            'Two steps carry a table. `Given these bookings:` sets up the day, three facts per booking, and `Then the door list shows:` says what Jo sees once Sam has checked in. The `When` between them carries nothing.',
            'Steps in the café\'s catalogue that take an argument end with a colon, so that the reader expects something underneath. That is a convention, not grammar, and the colon is part of the step\'s text: the step definition\'s pattern is `these bookings:`, colon included. At the end of a step it is harmless. Lesson 4\'s warning was about a colon straight after the keyword, as in `Given:`.',
            { code: g`@given("these bookings:")
def step_these_bookings(context):
    """A table with the columns visitor, item and slot."""
    for row in context.table:
        context.cafe.book(row["visitor"], row["item"], row["slot"])`, lang: 'python', name: 'features/steps/cafe_steps.py' },
            'behave hands a table to the step definition as `context.table`, and a doc string as `context.text`. Each row of a table can be read by its column\'s heading. Lesson 16 turns tables into objects in Python. This lesson is about the text.',
            'An argument belongs to the step on the line directly above it. The parser goes by position, not by what the step says. Here the bookings table has slipped below the next step, and the reference parser\'s compiled test case shows where it went:',
            { run: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: Sam checks in
      Given these bookings:
      When Sam checks in
        | visitor | item   | slot  |
        | Lena    | jacket | 11:00 |
        | Sam     | lamp   | 10:30 |
      Then the door list shows:
        | slot  | visitor | status     |
        | 10:30 | Sam     | checked in |
        | 11:00 | Lena    | booked     |
`, name: 'features/door_list.feature', command: 'pickles', expect: "Pickle 1: Sam checks in\n  Context  these bookings:\n  Action   Sam checks in\n           | visitor | item | slot |\n           | Lena | jacket | 11:00 |\n           | Sam | lamp | 10:30 |\n  Outcome  the door list shows:\n           | slot | visitor | status |\n           | 10:30 | Sam | checked in |\n           | 11:00 | Lena | booked |\n1 pickle\n" },
            'The table now belongs to `Sam checks in`. The reference parser accepts the file, because any step may carry a table, but `these bookings:` has nothing left to read, and the check-in step carries a table that its definition never looks at. Lesson 10 covers compiled test cases, which the reference parser calls **pickles**. For now they are a handy way to see what the parser understood.',
          ],
        },
        {
          title: 'Four shapes of table',
          body: [
            'A table has no types and no fixed layout. It is a grid of strings, and what the grid means is agreed between the table and the step that reads it. Four shapes cover almost every use:',
            { table: { head: ['Shape', 'Layout', 'Suits', 'In the café'], rows: [
              ['List', 'One column, one value per row', 'Several values of one kind, often in order', 'The waiting list'],
              ['Records', 'A heading row, then one row per thing', 'Several things with the same fields', 'The day\'s bookings, the door list'],
              ['Key and value', 'Two columns: the name of a field and its value', 'One thing with several fields', 'The details of one booking'],
              ['Matrix', 'Headings across the top and down the side', 'A value for every pair of two things', 'Which slots are free at each bench'],
            ] } },
            { code: g`Given Sam's booking is:
  | item  | lamp       |
  | bench | electrical |
  | slot  | 10:30      |

Then the free slots are:
  |            | 10:00 | 10:30 | 11:00 |
  | electrical | taken | taken | free  |
  | textiles   | free  | taken | free  |`, lang: 'gherkin', name: 'Key and value, and a matrix (not in the catalogue)' },
            'The café\'s catalogue uses two of the shapes: records, for bookings and the door list, and a list for the waiting list of R5, where the order of the rows is the point:',
            { run: g`Feature: The waiting list

  Rule: R5 · A visitor can join the waiting list of a full bench

    Example: Visitors wait in the order they joined
      Given the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      When Tom joins the waiting list for the electrical bench
      Then the waiting list for the electrical bench is:
        | visitor |
        | Lena    |
        | Tom     |
`, name: 'features/waiting_list.feature', expect: "Feature: The waiting list\n\n  Rule: R5 · A visitor can join the waiting list of a full bench\n\n    Example: Visitors wait in the order they joined\n      Given the electrical bench is full ... passed\n      And Lena is on the waiting list for the electrical bench ... passed\n      When Tom joins the waiting list for the electrical bench ... passed\n      Then the waiting list for the electrical bench is: ... passed\n        | visitor |\n        | Lena    |\n        | Tom     |\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n4 steps passed, 0 failed, 0 skipped\n" },
            'The list still has a heading, `visitor`. behave takes the first row of every table as its headings, whatever its shape, and the step definition reads `row["visitor"]`. A key-and-value table or a matrix has to be read another way, which lesson 16 shows.',
            'In a records table the heading row is an agreement between the table and its step. `these bookings:` reads the columns `visitor`, `item` and `slot`. Call the first one `name` and the agreement is broken:',
            { run: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: A new booking takes its place in slot order
      Given these bookings:
        | name | item   | slot  |
        | Lena | jacket | 11:30 |
        | Sam  | lamp   | 10:00 |
      When Tom books the 10:30 slot for a bike
      Then the door list shows:
        | slot  | visitor |
        | 10:00 | Sam     |
        | 10:30 | Tom     |
        | 11:30 | Lena    |
`, name: 'features/door_list.feature', exits: 1 },
            'behave reports an error, not a failure. The step stopped with a `KeyError` before anything about the café was checked, and the rest of the example was skipped. The headings a table step expects are part of its definition, so the catalogue documents them, and every challenge in this lesson lists them.',
            { compare: 'In pytest you would build this data in the test itself, as a list of dictionaries, or in a fixture. A table holds the same data where Noor can read it and say whether it is right. The price is that every value arrives as a string, and the step definition has to make sense of it.' },
          ],
        },
        {
          title: 'Cells',
          body: [
            'Every cell holds a string. Three rules decide which one:',
            { list: [
              '**Cells are trimmed.** The spaces around a cell are removed, so columns can be padded to line up. `|   Sam   |` holds `Sam`.',
              '**An empty cell holds an empty string.** It is not a missing value. A step that treats "no value" specially has to decide what the empty string means.',
              '**Three escapes.** `\\|` is a pipe inside a cell, `\\n` a line break and `\\\\` a backslash. Every other character stands for itself.',
            ] },
            'Here is a table with all five cases in it, through the reference parser. The step file beside it is used by the aside below.',
            { run: notesBundle, command: 'pickles', expect: "Pickle 1: Jo's notes for the door\n  Context  Jo has these notes:\n           | note |\n           | lamp | kettle |\n           | Back room\nup the stairs |\n           | shelf A\\B |\n           |  |\n           | ring the bell |\n1 pickle\n" },
            'The heading row has one cell, and so does every row under it. This view draws cells between pipes without escaping them, so the first note looks like two cells, but it is one: `lamp | kettle`, with the backslash gone. `\\n` became a real line break, which is why the second note spills onto two lines. `\\\\` became one backslash, the empty cell holds nothing, and the padding around the last note is gone.',
            'A table must also be rectangular: every row needs as many cells as the heading row. A pipe meant as text, without its backslash, ends the cell early and gives the row one cell too many, and then neither parser accepts the file. The second challenge starts from a file in that state.',
            { aside: [
              'behave decodes only `\\|`. The other two escapes reach the step definition as written, backslashes and all. This step prints each note between brackets; `--no-capture` lets the print through.',
              { run: notesBundle, project: 'bare', args: ['--no-capture'], expect: "Feature: What a cell holds\n\n  Scenario: Jo's notes for the door\n[lamp | kettle]\n[Back room\\nup the stairs]\n[shelf A\\\\B]\n[]\n[ring the bell]\n    Given Jo has these notes: ... passed\n      | note                      |\n      | lamp \\| kettle            |\n      | Back room\\\\nup the stairs |\n      | shelf A\\\\\\\\B              |\n      |                           |\n      | ring the bell             |\n\n1 feature passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n1 step passed, 0 failed, 0 skipped\n" },
              'The pipe came through. The second note still holds a backslash and an `n`, and the third holds two backslashes. When behave prints the table back in its report it escapes each backslash again, which is why the report shows them doubled. If a step needs a line break, give it a doc string.',
            ], title: 'In behave' },
          ],
        },
        {
          title: 'Doc strings',
          body: [
            'A doc string carries text that is too long or too exact for a step line: a message, a letter, a notice. It opens with a line of three double quotes and closes with another. R8 says every booking is confirmed with a message giving the time, the room and the item, and this example quotes the message whole:',
            { run: confirmationFeature, name: 'features/confirmation.feature', expect: "Feature: Confirmations\n\n  Rule: R8 · Every booking is confirmed with a message giving the time, the room and the item\n\n    Example: Sam's confirmation\n      When Sam books a slot for a lamp ... passed\n      Then Sam receives this confirmation: ... passed\n        \"\"\"\n        Hello Sam,\n        \n        Your booking at the repair café is confirmed.\n        \n        Time: 10:00\n        Room: Back room\n        Item: lamp\n        \"\"\"\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n2 steps passed, 0 failed, 0 skipped\n" },
            'The content is every line between the two delimiters, blank lines included. Indentation is measured from the opening delimiter: as many spaces as stand in front of it are removed from every line, and anything further in is kept. In the file this doc string is indented by eight spaces, and none of them reach the step definition, which compares the text with the café\'s message character for character.',
            'After the opening delimiter you may name a **media type**, such as `"""json` or `"""markdown`, to tell tools what the text is. An editor may colour it and a report may render it. The content does not change. This notice has a media type and two lines indented further than its delimiter:',
            { run: g`Feature: Notices

  Rule: R3 · Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Noor's notice for the next session
      Given Noor pins up this notice:
        """markdown
        Booking for Saturday 13 June:
          opens on Saturday 30 May
          closes at 18:00 on Friday 12 June
        """
`, name: 'features/notice.feature', command: 'pickles', expect: "Pickle 1: Noor's notice for the next session\n  Context  Noor pins up this notice:\n           \"\"\"markdown\n           Booking for Saturday 13 June:\n             opens on Saturday 30 May\n             closes at 18:00 on Friday 12 June\n           \"\"\"\n1 pickle\n" },
            'The two extra spaces before each date are part of the content, and the media type travels with it. The compiled test case keeps no record of which delimiter the file used, so this view always draws `"""`.',
            { aside: [
              'The reference parser also accepts three backticks as the delimiter, the way Markdown fences code. behave 1.3 does not. Here is the confirmation from above, fenced with backticks:',
              { run: backtickFeature, name: 'features/confirmation.feature', fails: 'ParserError' },
              'behave stops at the first fence before anything runs. The reference parser compiles the same text:',
              { run: backtickFeature, name: 'features/confirmation.feature', command: 'pickles', expect: "Pickle 1: Sam's confirmation\n  Action   Sam books a slot for a lamp\n  Outcome  Sam receives this confirmation:\n           \"\"\"\n           Hello Sam,\n           \n           Your booking at the repair café is confirmed.\n           \n           Time: 10:00\n           Room: Back room\n           Item: lamp\n           \"\"\"\n1 pickle\n" },
              'behave also drops the media type. It accepts `"""json`, and the step definition receives the text with its `content_type` set to `text/plain` all the same:',
              { run: g`=== features/request.feature ===
Feature: Media types

  Scenario: A doc string with a media type
    Given this request:
      """json
      {"visitor": "Sam", "item": "lamp"}
      """
=== features/steps/request_steps.py ===
from behave import given


@given("this request:")
def step_impl(context):
    print(f"text: {context.text}")
    print(f"content_type: {context.text.content_type}")
`, project: 'bare', args: ['--no-capture'], expect: "Feature: Media types\n\n  Scenario: A doc string with a media type\ntext: {\"visitor\": \"Sam\", \"item\": \"lamp\"}\ncontent_type: text/plain\n    Given this request: ... passed\n      \"\"\"\n      {\"visitor\": \"Sam\", \"item\": \"lamp\"}\n      \"\"\"\n\n1 feature passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n1 step passed, 0 failed, 0 skipped\n" },
              'So in files behave reads, open doc strings with `"""`, and treat a media type as a note for human readers: nothing in behave can see it.',
            ], title: 'In behave' },
            { aside: [
              'Since Gherkin 42, released in July 2026, a step may carry a doc string and a table together. The reference parser accepts them in either order and keeps both, as these two test cases show (this view lists the table first either way):',
              { run: bothArgumentsBundle, command: 'pickles', expect: "Pickle 1: The doc string first\n  Context  Noor sends this notice:\n           | visitor |\n           | Sam |\n           | Lena |\n           \"\"\"\n           The café is closed on 20 June.\n           \"\"\"\nPickle 2: The table first\n  Context  Noor sends this notice:\n           | visitor |\n           | Sam |\n           | Lena |\n           \"\"\"\n           The café is closed on 20 June.\n           \"\"\"\n2 pickles\n" },
              'behave 1.3 is older than that change. It accepts both arguments, but only reads them correctly with the doc string first. With the table first, the doc string keeps all the indentation it has in the file:',
              { run: bothArgumentsBundle, project: 'bare', args: ['--no-capture'], expect: "Feature: Two arguments on one step\n\n  Scenario: The doc string first\ntext: [The café is closed on 20 June.]\nto:   ['Sam', 'Lena']\n    Given Noor sends this notice: ... passed\n      \"\"\"\n      The café is closed on 20 June.\n      \"\"\"\n      | visitor |\n      | Sam     |\n      | Lena    |\n\n  Scenario: The table first\ntext: [      The café is closed on 20 June.]\nto:   ['Sam', 'Lena']\n    Given Noor sends this notice: ... passed\n      \"\"\"\n            The café is closed on 20 June.\n      \"\"\"\n      | visitor |\n      | Sam     |\n      | Lena    |\n\n1 feature passed, 0 failed, 0 skipped\n2 scenarios passed, 0 failed, 0 skipped\n2 steps passed, 0 failed, 0 skipped\n" },
              'Two arguments on one step are rare, and the parsers disagree about them, so give each step one argument.',
            ], title: 'In behave' },
          ],
        },
        {
          title: 'Tables well used',
          body: [
            'Real data, and only the data the rule depends on. That principle matters most in tables, because a table makes another column look free. This example was copied from Noor\'s spreadsheet:',
            { code: g`Example: A new booking takes its place in slot order
  Given these bookings:
    | visitor | email            | phone        | item   | slot  |
    | Lena    | lena@example.org | 01632 960001 | jacket | 11:30 |
    | Sam     | sam@example.org  | 01632 960002 | lamp   | 10:00 |
  When Tom books the 10:30 slot for a bike
  Then the door list shows:
    | slot  | visitor | item   | status |
    | 10:00 | Sam     | lamp   | booked |
    | 10:30 | Tom     | bike   | booked |
    | 11:30 | Lena    | jacket | booked |`, lang: 'gherkin', name: 'Smell: columns the rule does not use' },
            'Nothing in this example uses Lena\'s email address. `these bookings:` reads only the visitor, the item and the slot, so the extra columns are never read at all. They still cost something: every reader has to work out that they do not matter, and the next person to write an example copies them. In the door list, `item` and `status` are checked, but this example is about the order, and every status is `booked`.',
            'The repair keeps what the rule depends on. The item stays in `these bookings:`, because it decides the bench and the step needs it. The door list keeps the slot, which is the order, and the visitor, which makes the order readable:',
            { run: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: A new booking takes its place in slot order
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | jacket | 11:30 |
        | Sam     | lamp   | 10:00 |
      When Tom books the 10:30 slot for a bike
      Then the door list shows:
        | slot  | visitor |
        | 10:00 | Sam     |
        | 10:30 | Tom     |
        | 11:30 | Lena    |
`, name: 'features/door_list.feature', expect: "Feature: The door list\n\n  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status\n\n    Example: A new booking takes its place in slot order\n      Given these bookings: ... passed\n        | visitor | item   | slot  |\n        | Lena    | jacket | 11:30 |\n        | Sam     | lamp   | 10:00 |\n      When Tom books the 10:30 slot for a bike ... passed\n      Then the door list shows: ... passed\n        | slot  | visitor |\n        | 10:00 | Sam     |\n        | 10:30 | Tom     |\n        | 11:30 | Lena    |\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n3 steps passed, 0 failed, 0 skipped\n" },
            'That works because of how the catalogue\'s door list step was written. It compares only the columns the table names, and it compares the whole list, in order:',
            { code: g`@then("the door list shows:")
def step_door_list(context):
    """A table with the columns slot, visitor, item and status, in order. Only these columns
    are compared, so a table may leave some out."""
    columns = context.table.headings
    rows = [dict(zip(("slot", "visitor", "item", "status"), row)) for row in context.cafe.door_list()]
    actual = [[row[column] for column in columns] for row in rows]
    expected = [list(row.cells) for row in context.table]
    assert actual == expected, "the door list is\n" + "\n".join(" | ".join(row) for row in actual)`, lang: 'python', name: 'features/steps/cafe_steps.py' },
            'A table as an outcome checks a whole observation at once. One `Then` per row, such as "Sam is first on the door list", says the same thing at greater length and still misses a row that should not be there. This table fails if any row is missing, extra or out of place. Letting a table leave columns out was a design decision about the step; lesson 13 treats the whole catalogue as an interface designed that way.',
          ],
        },
        {
          title: 'Doc strings well used',
          body: [
            'A doc string is for text a person reads, where the words themselves matter. The confirmation is what Sam actually receives, so the R8 example quotes it word for word, and its step compares the whole message with the doc string, which arrives as `context.text`:',
            { code: g`@then("{visitor} receives this confirmation:")
def step_confirmation(context, visitor):
    """The message, word for word, as a doc string."""
    messages = context.cafe.messages_for(visitor)
    assert messages, f"{visitor} received no messages"
    assert messages[-1] == context.text, f"{visitor} received:\n{messages[-1]}"`, lang: 'python', name: 'features/steps/cafe_steps.py' },
            'That pins everything down. The example fails if the room drops out of the message, and it also fails if someone rewords the greeting.',
            'Whether that is right is a question for Noor. If the exact wording was agreed, quote it. If only the facts matter, the catalogue has a step for each, and the wording can change without breaking the example:',
            { run: g`Feature: Confirmations

  Rule: R8 · Every booking is confirmed with a message giving the time, the room and the item

    Example: The confirmation gives the time, the room and the item
      When Lena books a slot for a jacket
      Then Lena's confirmation gives the time
      And Lena's confirmation gives the room
      And Lena's confirmation gives the item
`, name: 'features/confirmation.feature', expect: "Feature: Confirmations\n\n  Rule: R8 · Every booking is confirmed with a message giving the time, the room and the item\n\n    Example: The confirmation gives the time, the room and the item\n      When Lena books a slot for a jacket ... passed\n      Then Lena's confirmation gives the time ... passed\n      And Lena's confirmation gives the room ... passed\n      And Lena's confirmation gives the item ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n4 steps passed, 0 failed, 0 skipped\n" },
            'Doc strings attract technical text, and that is where they go wrong. A team that tested through the café\'s JSON interface wrote its request into the feature:',
            { code: g`Example: Booking a lamp
  When the client posts to /bookings:
    """json
    {"visitor": "Sam", "item": "lamp", "session": "2026-06-13"}
    """
  Then the response status is 201`, lang: 'gherkin', name: 'Smell: a request body in a feature Noor reads' },
            'Noor cannot check that, and it is not about a rule. It is about an endpoint, a field layout and a status code, all of which can change while the rule stays the same. The repair says what happened in the café\'s words and leaves the JSON to the step definitions:',
            { code: g`Example: Booking a lamp
  When Sam books a slot for a lamp
  Then Sam holds 1 booking`, lang: 'gherkin', name: 'Repair: the event in the café\'s words' },
            'JSON in a doc string is honest in one case: when the people who agree the examples really do read JSON. If another team\'s app called the café\'s JSON interface, that team\'s developers would be the readers, and a request body would be their language. Even then, show the smallest body that makes the point. Lesson 19 runs the same features through that interface without a line of JSON in them.',
          ],
        },
        {
          title: 'A table used as a script',
          body: [
            'A table can hold actions as well as data, and then it is a program. This example was written by someone who wanted the whole story in a single step:',
            { code: g`Example: The booking limit
  Given these things happen:
    | who | action  | item    |
    | Sam | books   | lamp    |
    | Sam | books   | kettle  |
    | Sam | cancels | kettle  |
    | Sam | books   | toaster |
  Then Sam holds 2 bookings`, lang: 'gherkin', name: 'Smell: a table used as a script' },
            'The rows are actions, so the step definition behind `these things happen:` has to be a small interpreter with its own grammar of verbs. The example has no `When`, so nobody can say which event it is about. And the rule is hidden: to see that a cancelled booking does not count towards the limit, a reader has to run the table in their head.',
            'The repair sorts the rows. Everything that happened before the example is context, written as facts under `Given`. The one thing the example is about becomes the `When`. The script turns into a named example of R2:',
            { run: g`Feature: Booking a repair

  Rule: R2 · A visitor holds at most 2 bookings in one session

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then the booking is accepted
      And Sam holds 2 bookings
`, name: 'features/booking.feature', expect: "Feature: Booking a repair\n\n  Rule: R2 · A visitor holds at most 2 bookings in one session\n\n    Example: A cancelled booking does not count\n      Given Sam has booked a slot for a lamp ... passed\n      And Sam has cancelled the kettle booking ... passed\n      When Sam books a slot for a toaster ... passed\n      Then the booking is accepted ... passed\n      And Sam holds 2 bookings ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n5 steps passed, 0 failed, 0 skipped\n" },
            'The test is simple. If the rows of a table are things people do, it is a script. A table of data describes a state of the world, such as the day\'s bookings or Jo\'s list, and belongs in a `Given` or a `Then`. A table of actions belongs nowhere.',
            { pitfall: 'A table also turns into a spreadsheet when it grows a row for every combination: every item, every slot, every bench. Twelve rows nobody reads are not documentation. Keep the rows that illustrate the rule and test the combinations elsewhere. The next lesson prunes an outline\'s table, and lesson 22 moves combinations into unit tests.' },
            { link: 'https://cucumber.io/docs/gherkin/reference/', label: 'Gherkin reference (Cucumber documentation): step arguments, data tables and doc strings' },
          ],
        },
      ],
      takeaways: [
        'A step argument, a table or a doc string, belongs to the step on the line above it. In the café\'s catalogue, a step that takes one ends with a colon, by convention.',
        'A table is a grid of strings in one of four shapes: list, records, key and value, matrix. Its heading row is an agreement with the step that reads it.',
        'Cells are trimmed, an empty cell holds an empty string, and `\\|`, `\\n` and `\\\\` are escapes. behave decodes only `\\|`.',
        'A doc string\'s indentation is measured from its opening delimiter. In files behave reads, open it with `"""` and expect no media type.',
        'Put in only the columns the rule depends on, quote text word for word only when the words were agreed, and never write actions into a table.',
      ],
      quiz: [
        {
          q: 'The reference parser reads this table. What does the second row hold?',
          code: g`| visitor            | note | item |
| Tom \| Hove Scouts |      | bike |`,
          lang: 'gherkin',
          options: [
            { t: 'Three cells: `Tom | Hove Scouts`, an empty string and `bike`', ok: true, why: 'The escaped pipe stays inside the first cell and loses its backslash, the empty cell holds an empty string, and the padding is trimmed.' },
            { t: 'Three cells: `Tom \\| Hove Scouts`, an empty string and `bike`', why: 'The backslash is an escape, not part of the text. Both parsers remove it.' },
            { t: 'Two cells: `Tom` and `Hove Scouts`, because the empty cell is dropped', why: 'An escaped pipe does not end a cell, and an empty cell is kept as an empty string. A row must have as many cells as the heading.' },
            { t: 'Three cells: `Tom | Hove Scouts`, `None` and `bike`', why: 'Gherkin has no missing values. Every cell is a string, and an empty one is the empty string.' },
          ],
        },
        {
          q: 'What is the second line of this doc string\'s content?',
          code: g`    Given Noor pins up this notice:
      """
      Booking for Saturday 13 June:
        opens on Saturday 30 May
      """`,
          lang: 'gherkin',
          options: [
            { t: '`  opens on Saturday 30 May`, with two spaces in front', ok: true, why: 'The six spaces in front of the opening delimiter are removed from every line. The two further in are part of the text.' },
            { t: '`opens on Saturday 30 May`, with no spaces in front', why: 'Only the delimiter\'s indentation is removed. Anything indented further is kept, which is how a doc string can hold indented text.' },
            { t: '`        opens on Saturday 30 May`, with all eight spaces', why: 'The spaces up to the delimiter\'s column belong to the file\'s layout, not to the text, so they are removed.' },
          ],
        },
        {
          q: 'An example ends with the waiting list for the electrical bench: Lena first, then Tom. Which shape of table suits it?',
          options: [
            { t: 'A list: one column, one visitor per row, in order', ok: true, why: 'One kind of value, and the order is the point. That is exactly what the catalogue\'s `the waiting list for the electrical bench is:` takes.' },
            { t: 'Records: a heading row and one row per visitor, with their item and slot', why: 'A visitor on the waiting list has no slot yet. Columns the rule does not depend on would only be noise.' },
            { t: 'Key and value: `first | Lena` and `second | Tom`', why: 'Key and value describes one thing with several fields. A waiting list is several things of one kind.' },
            { t: 'A matrix of visitors against positions', why: 'A matrix gives a value for every pair of two things. Here there is only one dimension, the order.' },
          ],
        },
        {
          q: 'Ade wants an example that shows, after a morning of bookings, which slots are free and which are taken at each of the three benches. Which shape of table suits it?',
          options: [
            { t: 'A matrix: benches down the side, slots across the top, `free` or `taken` in each cell', ok: true, why: 'There is a value for every pair of bench and slot. A matrix shows all eighteen at a glance.' },
            { t: 'A list of the free slots', why: 'A single list cannot say which bench each free slot belongs to.' },
            { t: 'Key and value, one row per bench', why: 'Each bench has six values, not one. Squeezing them into one cell hides them from the reader and the step.' },
            { t: 'A doc string with a picture of the benches', why: 'A doc string is text for a person to read word for word. A step would have to take the picture apart to check it.' },
          ],
        },
        {
          kind: 'multi',
          q: 'An example illustrates that the door list is in slot order. Every booking in it is still `booked`. Its door list table has the columns below. Which are incidental to this example?',
          options: [
            { t: '`email`', ok: true, why: 'Nothing about the order of the door list depends on how to email anyone.' },
            { t: '`item`', ok: true, why: 'The item decides the bench, which matters when bookings are made, but the order example compares nothing about items.' },
            { t: '`status`', ok: true, why: 'Every row says `booked`, so the column checks nothing this example is about. Status deserves an example of its own.' },
            { t: '`slot`', why: 'The order is slot order. Without the slot, the reader cannot see why the rows come in that order.' },
            { t: '`visitor`', why: 'The visitor says whose booking each row is. Without it the rows are just times.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'A doc string opens and closes with three backticks, as a Markdown code fence does. What happens?',
          options: [
            { t: 'The reference parser accepts it, and behave stops with a `ParserError`', ok: true, why: 'Gherkin allows the backtick fence, but behave 1.3\'s parser does not know it. The two cells in the doc strings section show both.' },
            { t: 'Both parsers accept it', why: 'Only the reference parser does. behave fails at the first fence, before any step runs.' },
            { t: 'Both parsers reject it', why: 'The reference parser accepts backticks as well as `"""`.' },
            { t: 'behave runs it and treats the backticks as part of the text', why: 'behave never reaches the doc string. It stops at the line with the first fence.' },
          ],
        },
        {
          q: 'Which step receives the table?',
          code: g`      Given these bookings:
      When Sam checks in
        | visitor | item | slot  |
        | Sam     | lamp | 10:30 |
      Then the door list shows:`,
          lang: 'gherkin',
          options: [
            { t: '`When Sam checks in`, the step directly above it', ok: true, why: 'An argument belongs to the step on the line above it, whatever that step says. The first section\'s pickles show it.' },
            { t: '`Given these bookings:`, because its colon says a table follows', why: 'The colon is a convention for readers. The parser goes by position.' },
            { t: '`Then the door list shows:`, the next step with a colon', why: 'An argument always comes after its step, never before it.' },
            { t: 'None: the file does not parse', why: 'Any step may carry a table, so the file parses. The mistake is in meaning, not in grammar.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'the-door-list',
          title: 'The door list',
          level: 'warm-up',
          file: 'features/door_list.feature',
          prompt: [
            'Three visitors have booked, not in slot order, and Sam has just checked in. Add a `Then` step with a table that shows the door list Jo now sees: every booking in slot order, with the columns `slot`, `visitor` and `status`.',
            'These are the catalogue steps for the door list:',
            { text: doorListSteps },
          ],
          starter: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: Sam checks in
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | jacket | 11:00 |
        | Tom     | bike   | 12:30 |
        | Sam     | lamp   | 10:30 |
      When Sam checks in
`,
          solution: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: Sam checks in
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | jacket | 11:00 |
        | Tom     | bike   | 12:30 |
        | Sam     | lamp   | 10:30 |
      When Sam checks in
      Then the door list shows:
        | slot  | visitor | status     |
        | 10:30 | Sam     | checked in |
        | 11:00 | Lena    | booked     |
        | 12:30 | Tom     | booked     |
`,
          hints: [
            'The door list is in slot order, so the first row is the earliest slot, whichever booking was made first.',
            'A visitor who has not checked in is `booked`. Sam is `checked in`.',
            'Add `Then the door list shows:` with the heading `| slot | visitor | status |` and three rows: 10:30 Sam, 11:00 Lena, 12:30 Tom.',
          ],
          tests: [
            { label: 'The example passes against the café', body: g`must_run()` },
            { label: 'It has a door list with the slot, the visitor and the status', body: g`tables = [step.table for step in steps() if step.text == "the door list shows:"]
assert tables, "add a step 'Then the door list shows:' with a table under it"
assert tables[0] and tables[0][0] == ["slot", "visitor", "status"], f"give the door list the headings slot, visitor and status; it has {tables[0][0] if tables[0] else 'no table'}"` },
            { label: 'It fails against a café whose door list is in booking order', body: g`must_catch("door-list-unsorted", message="Against a café that lists bookings in the order they were made, the example still passes. Are the rows in slot order?")` },
          ],
        },
        {
          id: 'escape-the-pipe',
          title: 'Escape the pipe',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/door_list.feature',
          prompt: [
            'Visitors type their own names into the booking form. Tom typed `Tom | Hove Scouts`, to say which group he is booking for, and Noor wants an example showing that the door list keeps a name exactly as it was typed.',
            'The file does not parse. Run the tests to see what the parsers say, then fix the two cells so that each holds the whole name. Change nothing else.',
          ],
          starter: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: A name is shown as it was typed
      Given these bookings:
        | visitor           | item | slot  |
        | Tom | Hove Scouts | bike | 10:00 |
      Then the door list shows:
        | slot  | visitor           |
        | 10:00 | Tom | Hove Scouts |
`,
          solution: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: A name is shown as it was typed
      Given these bookings:
        | visitor            | item | slot  |
        | Tom \| Hove Scouts | bike | 10:00 |
      Then the door list shows:
        | slot  | visitor            |
        | 10:00 | Tom \| Hove Scouts |
`,
          hints: [
            'The parsers count the cells in each row. Where does the extra cell come from?',
            'A pipe inside a cell needs a backslash in front of it.',
            'Write the name as `Tom \\| Hove Scouts` in both tables.',
          ],
          tests: [
            { label: 'Both parsers accept the file', body: g`must_parse()` },
            { label: 'The example passes against the café', body: g`must_run()` },
            { label: 'Each table holds the whole name in one cell', body: g`(example,) = scenarios()
bookings, door_list = example.steps[0].table, example.steps[1].table
assert bookings[1] == ["Tom | Hove Scouts", "bike", "10:00"], f"the bookings row holds {bookings[1]}"
assert door_list[1] == ["10:00", "Tom | Hove Scouts"], f"the door list row holds {door_list[1]}"` },
          ],
        },
        {
          id: 'only-the-columns-that-matter',
          title: 'Only the columns that matter',
          level: 'core',
          kind: 'fix',
          file: 'features/door_list.feature',
          prompt: [
            'These two examples were copied from a spreadsheet with every column it had. The visitors\' email addresses and phone numbers mean nothing to R10, and each door list checks columns its example is not about. Cut every table down to the columns its example depends on:',
            { list: [
              '`these bookings:` needs `visitor`, `item` and `slot`: the item decides the bench. Drop the rest.',
              'The order example\'s door list needs `slot` and `visitor`.',
              'The check-in example\'s door list needs `visitor` and `status`.',
            ] },
            'Change no visitor, item or slot.',
          ],
          starter: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: A new booking takes its place in slot order
      Given these bookings:
        | visitor | email            | phone        | item   | slot  |
        | Lena    | lena@example.org | 01632 960001 | jacket | 12:00 |
        | Sam     | sam@example.org  | 01632 960002 | lamp   | 10:30 |
      When Tom books the 11:00 slot for a bike
      Then the door list shows:
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Tom     | bike   | booked |
        | 12:00 | Lena    | jacket | booked |

    Example: A visitor who checks in is shown as checked in
      Given these bookings:
        | visitor | email            | phone        | item   | slot  |
        | Sam     | sam@example.org  | 01632 960002 | lamp   | 10:00 |
        | Lena    | lena@example.org | 01632 960001 | jacket | 11:30 |
      When Lena checks in
      Then the door list shows:
        | slot  | visitor | item   | status     |
        | 10:00 | Sam     | lamp   | booked     |
        | 11:30 | Lena    | jacket | checked in |
`,
          solution: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: A new booking takes its place in slot order
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | jacket | 12:00 |
        | Sam     | lamp   | 10:30 |
      When Tom books the 11:00 slot for a bike
      Then the door list shows:
        | slot  | visitor |
        | 10:30 | Sam     |
        | 11:00 | Tom     |
        | 12:00 | Lena    |

    Example: A visitor who checks in is shown as checked in
      Given these bookings:
        | visitor | item   | slot  |
        | Sam     | lamp   | 10:00 |
        | Lena    | jacket | 11:30 |
      When Lena checks in
      Then the door list shows:
        | visitor | status     |
        | Sam     | booked     |
        | Lena    | checked in |
`,
          hints: [
            'Remove whole columns: the heading cell and the cell under it in every row.',
            'The door list step compares only the columns its table names, so a narrower table still passes.',
            'The first door list becomes `| slot | visitor |` with three rows; the second becomes `| visitor | status |` with two.',
          ],
          tests: [
            { label: 'Both examples pass against the café', body: g`must_run()` },
            { label: 'The bookings tables hold only the visitor, the item and the slot', body: g`for step in steps():
    if step.text == "these bookings:":
        assert sorted(step.table[0]) == ["item", "slot", "visitor"], f"a bookings table has the columns {step.table[0]}"` },
            { label: 'The order example compares the slot and the visitor', body: g`(table,) = [step.table for step in scenario("A new booking takes its place in slot order").steps if step.text == "the door list shows:"]
assert sorted(table[0]) == ["slot", "visitor"], f"the order example's door list has the columns {table[0]}"` },
            { label: 'The check-in example compares the visitor and the status', body: g`(table,) = [step.table for step in scenario("A visitor who checks in is shown as checked in").steps if step.text == "the door list shows:"]
assert sorted(table[0]) == ["status", "visitor"], f"the check-in example's door list has the columns {table[0]}"` },
            { label: 'The order example still fails against a door list in booking order', body: g`assert "A new booking takes its place in slot order" in failing("door-list-unsorted"), "keep the order example's bookings and Tom's booking as they are, and its door list in slot order"` },
          ],
        },
        {
          id: 'the-confirmation',
          title: 'The confirmation, word for word',
          level: 'core',
          file: 'features/confirmation.feature',
          prompt: [
            'R8 says every booking is confirmed with a message giving the time, the room and the item. Finish the example: add a `Then` step with Lena\'s confirmation, word for word, as a doc string.',
            'This is the confirmation Sam received for a lamp. Lena\'s follows the same pattern. Each visitor gets the first free slot at the bench for their item; the electrical bench is in the Back room, textiles in the Main hall and bikes in the Yard.',
            { text: 'Hello Sam,\n\nYour booking at the repair café is confirmed.\n\nTime: 10:00\nRoom: Back room\nItem: lamp' },
            { text: 'Then {visitor} receives this confirmation:     a doc string: the message, word for word' },
          ],
          starter: g`Feature: Confirmations

  Rule: R8 · Every booking is confirmed with a message giving the time, the room and the item

    Example: Lena's confirmation
      Given Sam has booked a slot for a coat
      When Lena books a slot for a jacket
`,
          solution: g`Feature: Confirmations

  Rule: R8 · Every booking is confirmed with a message giving the time, the room and the item

    Example: Lena's confirmation
      Given Sam has booked a slot for a coat
      When Lena books a slot for a jacket
      Then Lena receives this confirmation:
        """
        Hello Lena,

        Your booking at the repair café is confirmed.

        Time: 10:30
        Room: Main hall
        Item: jacket
        """
`,
          hints: [
            'A coat and a jacket both go to the textiles bench, and Sam took its first slot.',
            'Lena\'s slot is 10:30, in the Main hall. Keep the blank lines: the step compares every character.',
            'Add `Then Lena receives this confirmation:`, then a line of `"""`, the seven lines of the message with Lena\'s name, time, room and item, and a closing `"""`.',
          ],
          tests: [
            { label: 'The example passes against the café', body: g`must_run()` },
            { label: 'The message is a doc string', body: g`found = [step for step in steps() if step.text == "Lena receives this confirmation:"]
assert found, "add the step 'Then Lena receives this confirmation:'"
assert found[0].doc_string is not None, "put the message in a doc string under the step, between two lines of three double quotes"` },
            { label: 'It fails against a café whose confirmation leaves out the room', body: g`must_catch("no-room")` },
            { label: 'It fails when the time or the item is left out', body: g`must_catch("no-time")
must_catch("no-item")` },
          ],
        },
        {
          id: 'a-table-is-not-a-script',
          title: 'A table is not a script',
          level: 'stretch',
          kind: 'fix',
          prompt: [
            'This example drives the café with a table of actions. It passes, but a reader has to run the table in their head to find the rules, and two behaviours hide in it: a visitor who checks in is shown as checked in, and a cancelled booking leaves the door list.',
            'Rewrite it as two examples under the same rule, each with one `When`, using only catalogue steps. Keep at least one set of bookings out of slot order, as the script has them, so that the examples still catch a door list in booking order.',
            { text: doorListSteps },
          ],
          starter: g`=== features/door_list.feature ===
Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list
      Given these things happen:
        | who  | action    | item   | slot  |
        | Lena | books     | jacket | 11:00 |
        | Tom  | books     | bike   | 10:00 |
        | Sam  | books     | lamp   | 10:30 |
        | Tom  | cancels   | bike   |       |
        | Sam  | checks in |        |       |
      Then the door list shows:
        | slot  | visitor | status     |
        | 10:30 | Sam     | checked in |
        | 11:00 | Lena    | booked     |
=== features/steps/script_steps.py (read-only) ===
${scriptSteps}`,
          solution: g`=== features/door_list.feature ===
Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: A visitor who checks in is shown as checked in
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | jacket | 11:00 |
        | Sam     | lamp   | 10:30 |
      When Sam checks in
      Then the door list shows:
        | slot  | visitor | status     |
        | 10:30 | Sam     | checked in |
        | 11:00 | Lena    | booked     |

    Example: A cancelled booking leaves the door list
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | jacket | 11:00 |
        | Tom     | bike   | 10:00 |
      When Tom cancels the bike booking
      Then the door list shows:
        | slot  | visitor |
        | 11:00 | Lena    |
=== features/steps/script_steps.py (read-only) ===
${scriptSteps}`,
          hints: [
            'Each row of the script is either a fact about the day before the example starts or the event the example is about. Facts go in `Given these bookings:`; the event becomes the `When`.',
            'Split by event: one example in which Sam checks in, one in which Tom cancels his bike booking.',
            'The first example books Lena at 11:00 and Sam at 10:30, then `When Sam checks in`; the second books Lena at 11:00 and Tom at 10:00, then `When Tom cancels the bike booking`, and its door list shows only Lena.',
          ],
          tests: [
            { label: 'The examples pass against the café', body: g`must_run()` },
            { label: 'No step runs a table of actions', body: g`assert "these things happen:" not in step_texts(), "describe the bookings with 'these bookings:' and the event with a When, instead of a table of actions"` },
            { label: 'Two examples, one for the check-in and one for the cancellation', body: g`found = list(rules().values())
assert found and len(found[0]) >= 2, "write two examples under the Rule"
actions = [action.text for example in scenarios() for action in example.actions()]
assert any(text.endswith("checks in") for text in actions), "one example's When should be a visitor checking in"
assert any(" cancels the " in text for text in actions), "one example's When should be a visitor cancelling a booking"` },
            { label: 'Each example has exactly one When', body: g`for example in scenarios():
    assert len(example.actions()) == 1, f"'{example.name}' has {len(example.actions())} When steps; give it one"` },
            { label: 'They still catch a door list in booking order', body: g`must_catch("door-list-unsorted", message="Against a café that lists bookings in the order they were made, every example passes. Book at least two visitors out of slot order.")` },
          ],
        },
      ],
    },

    {
      id: 'scenario-outlines',
      title: 'Scenario outlines',
      category: part,
      minutes: 35,
      summary: 'When examples of one rule differ only in their data, an outline writes the steps once and the data as a table. What it compiles to, how to choose its rows, and when not to use one.',
      topics: ['Scenario Outline', 'Placeholders', 'Examples blocks', 'Boundaries', 'When not to'],
      sections: [
        {
          title: 'The same example written five times',
          body: [
            'R3 says booking opens 14 days before the session and closes at 18:00 the day before. Noor wants to be sure a visitor can book at any point in that window, so someone writes the examples down, one by one:',
            { run: g`Feature: Booking a repair

  ${r3}

    Example: Fourteen days before
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Ten days before
      Given it is 10 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: A week before
      Given it is 7 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Three days before
      Given it is 3 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Two days before
      Given it is 2 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking
`, name: 'features/window.feature', expect: "Feature: Booking a repair\n\n  Rule: R3 · Booking opens 14 days before the session and closes at 18:00 the day before\n\n    Example: Fourteen days before\n      Given it is 14 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Example: Ten days before\n      Given it is 10 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Example: A week before\n      Given it is 7 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Example: Three days before\n      Given it is 3 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Example: Two days before\n      Given it is 2 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n5 scenarios passed, 0 failed, 0 skipped\n15 steps passed, 0 failed, 0 skipped\n" },
            'Five examples, fifteen steps, and one number that changes. A reader has to compare them line by line to find that out, and a change to the wording of the `When` has to be made five times, by someone who will miss one.',
            'Section 6 asks whether five is the right number of examples. First, a way to write them once.',
          ],
        },
        {
          title: 'Scenario Outline, placeholders and Examples',
          body: [
            'A **scenario outline** writes the steps once, with **placeholders** in angle brackets where the data goes. An **Examples** table follows, with a column for each placeholder and a row for each example:',
            { run: windowOutline, name: 'features/window.feature', expect: "Feature: Booking a repair\n\n  Rule: R3 · Booking opens 14 days before the session and closes at 18:00 the day before\n\n    Scenario Outline: Booking 14 days before the session -- @1.1 \n      Given it is 14 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Scenario Outline: Booking 10 days before the session -- @1.2 \n      Given it is 10 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Scenario Outline: Booking 7 days before the session -- @1.3 \n      Given it is 7 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Scenario Outline: Booking 3 days before the session -- @1.4 \n      Given it is 3 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Scenario Outline: Booking 2 days before the session -- @1.5 \n      Given it is 2 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n5 scenarios passed, 0 failed, 0 skipped\n15 steps passed, 0 failed, 0 skipped\n" },
            'behave runs the outline once per row, five scenarios as before. It names each after the outline with the row\'s values put in, and adds `-- @1.1`: the first `Examples` block, its first row.',
            'The keywords have synonyms: `Scenario Template` means the same as `Scenario Outline`, and `Scenarios` the same as `Examples`. The reference parser goes further and treats a plain `Scenario` or `Example` followed by an `Examples` table as an outline. behave does not, as the aside shows.',
            { aside: [
              'Here is the outline above with `Scenario:` in place of `Scenario Outline:`. behave refuses it:',
              { run: windowOutline.replace('Scenario Outline:', 'Scenario:'), name: 'features/window.feature', fails: 'ParserError' },
              'The reference parser compiles the same text to five test cases:',
              { run: windowOutline.replace('Scenario Outline:', 'Scenario:'), name: 'features/window.feature', command: 'pickles', expect: "Pickle 1: Booking 14 days before the session\n  Context  it is 14 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 2: Booking 10 days before the session\n  Context  it is 10 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 3: Booking 7 days before the session\n  Context  it is 7 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 4: Booking 3 days before the session\n  Context  it is 3 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 5: Booking 2 days before the session\n  Context  it is 2 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\n5 pickles\n" },
              'In files behave reads, start an outline with `Scenario Outline` or `Scenario Template`.',
            ], title: 'In behave' },
            { compare: '`@pytest.mark.parametrize` is the nearest thing in pytest: one test function, a list of argument tuples, one test per tuple. An outline differs in where the values go. They are put into the text, so each row reads as an example a person can check, not as arguments passed to a function.' },
          ],
        },
        {
          title: 'Substitution is text replacement',
          body: [
            'Before any step is matched, each placeholder is replaced by the row\'s value, as plain text. Step definitions never see `<days>`. They see `it is 14 days before the session`, which matches the catalogue\'s `it is {days:d} days before the session` like any step written out in full. A placeholder has no type: turning the text `14` into the number 14 is the step definition\'s job, as it is for every step.',
            'The replacement happens wherever a placeholder appears: in the outline\'s name, in step text, in doc strings and in table cells. This outline confirms a booking at each bench, with the visitor, the item and the room put into the message:',
            { run: g`Feature: Confirmations

  Rule: R8 · Every booking is confirmed with a message giving the time, the room and the item

    Scenario Outline: <visitor>'s confirmation for a <item>
      When <visitor> books a slot for a <item>
      Then <visitor> receives this confirmation:
        """
        Hello <visitor>,

        Your booking at the repair café is confirmed.

        Time: 10:00
        Room: <room>
        Item: <item>
        """

      Examples:
        | visitor | item   | room      |
        | Sam     | lamp   | Back room |
        | Lena    | jacket | Main hall |
        | Tom     | bike   | Yard      |
`, name: 'features/confirmation.feature', expect: "Feature: Confirmations\n\n  Rule: R8 · Every booking is confirmed with a message giving the time, the room and the item\n\n    Scenario Outline: Sam's confirmation for a lamp -- @1.1 \n      When Sam books a slot for a lamp ... passed\n      Then Sam receives this confirmation: ... passed\n        \"\"\"\n        Hello Sam,\n        \n        Your booking at the repair café is confirmed.\n        \n        Time: 10:00\n        Room: Back room\n        Item: lamp\n        \"\"\"\n\n    Scenario Outline: Lena's confirmation for a jacket -- @1.2 \n      When Lena books a slot for a jacket ... passed\n      Then Lena receives this confirmation: ... passed\n        \"\"\"\n        Hello Lena,\n        \n        Your booking at the repair café is confirmed.\n        \n        Time: 10:00\n        Room: Main hall\n        Item: jacket\n        \"\"\"\n\n    Scenario Outline: Tom's confirmation for a bike -- @1.3 \n      When Tom books a slot for a bike ... passed\n      Then Tom receives this confirmation: ... passed\n        \"\"\"\n        Hello Tom,\n        \n        Your booking at the repair café is confirmed.\n        \n        Time: 10:00\n        Room: Yard\n        Item: bike\n        \"\"\"\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n3 scenarios passed, 0 failed, 0 skipped\n6 steps passed, 0 failed, 0 skipped\n" },
            'Cells work the same way. The reference parser\'s view of this door list outline shows the values in place:',
            { run: g`Feature: The door list

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Scenario Outline: <visitor> checks in
      Given these bookings:
        | visitor   | item   | slot   |
        | <visitor> | <item> | <slot> |
      When <visitor> checks in
      Then the door list shows:
        | slot   | visitor   | status     |
        | <slot> | <visitor> | checked in |

      Examples:
        | visitor | item   | slot  |
        | Sam     | lamp   | 10:30 |
        | Lena    | jacket | 11:00 |
`, name: 'features/door_list.feature', command: 'pickles', expect: "Pickle 1: Sam checks in\n  Context  these bookings:\n           | visitor | item | slot |\n           | Sam | lamp | 10:30 |\n  Action   Sam checks in\n  Outcome  the door list shows:\n           | slot | visitor | status |\n           | 10:30 | Sam | checked in |\nPickle 2: Lena checks in\n  Context  these bookings:\n           | visitor | item | slot |\n           | Lena | jacket | 11:00 |\n  Action   Lena checks in\n  Outcome  the door list shows:\n           | slot | visitor | status |\n           | 11:00 | Lena | checked in |\n2 pickles\n" },
            'Because the value is only text, it can be more than one word, and each row\'s steps are matched afresh. Section 5 uses that to put moments as different as "15 days before the session" and "the day before the session at 18:00" in one column. Each row\'s `Given` then matches a different time step from the catalogue, and every one of them sets the café\'s clock.',
            'Text replacement has a sharp edge. A placeholder with no column of its name is not an error: it stays in the step as written, angle brackets and all. Here `<visitor>` is misspelt in the last step:',
            { run: g`Feature: Booking a repair

  Rule: R1 · A booking takes a free slot on the bench that repairs the item

    Scenario Outline: <visitor> books a slot for a <item>
      When <visitor> books a slot for a <item>
      Then <vistor> holds 1 booking

      Examples:
        | visitor | item   |
        | Sam     | lamp   |
        | Lena    | jacket |
`, name: 'features/booking.feature', exits: 1 },
            'behave matched `<vistor> holds 1 booking` with the catalogue\'s `{visitor} holds 1 booking` and looked up a visitor called `<vistor>`, who holds nothing. Both rows failed, each on its own. When a failure names someone in angle brackets, look for a misspelt placeholder.',
          ],
        },
        {
          title: 'One row, one test case',
          body: [
            'Each row becomes a test case of its own: the outline\'s steps with that row\'s values in place. In the reference parser\'s terms each row compiles to its own pickle; lesson 10 covers what else the compiler does. Rows share nothing. Each gets a fresh café, as every example does, and a failing row does not stop the next, as the misspelt placeholder showed.',
            'So each row needs a name. Without a placeholder in the outline\'s name, every row gets the same one:',
            { run: g`Feature: Booking a repair

  ${r3}

    Scenario Outline: Booking in the window
      Given it is <days> days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

      Examples:
        | days |
        | 14   |
        | 7    |
        | 2    |
`, name: 'features/window.feature', command: 'pickles', expect: "Pickle 1: Booking in the window\n  Context  it is 14 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 2: Booking in the window\n  Context  it is 7 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 3: Booking in the window\n  Context  it is 2 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\n3 pickles\n" },
            'Three test cases called "Booking in the window". When one fails, the report names it, and you have to count rows in the table to find out which. behave appends `-- @1.2` to tell them apart, which helps a machine and means nothing to Noor. With a placeholder in the name, as in section 2, each row names itself: "Booking 7 days before the session".',
            { tip: 'Name the outline for what its rows share, and let a placeholder say how each differs. A name that reads well once the values are in, such as "Booking <moment>", reads well in a report.' },
          ],
        },
        {
          title: 'Several Examples blocks',
          body: [
            'An outline can have more than one `Examples` block, and each block can have its own name and its own tags. Rows can then be grouped by what they mean instead of sitting in one long table. Here R3\'s rows are split into the moments when booking is open and those when it is not. The outcome is a placeholder too: `Sam holds <held>` reads "Sam holds 1 booking" or "Sam holds no bookings", the same observation with a different value.',
            { run: blocksOutline, name: 'features/window.feature', expect: "Feature: Booking a repair\n\n  Rule: R3 · Booking opens 14 days before the session and closes at 18:00 the day before\n\n    Scenario Outline: Booking 14 days before the session -- @1.1 Booking is open\n      Given it is 14 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Scenario Outline: Booking 7 days before the session -- @1.2 Booking is open\n      Given it is 7 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Scenario Outline: Booking the day before the session at 17:59 -- @1.3 Booking is open\n      Given it is the day before the session at 17:59 ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Scenario Outline: Booking 15 days before the session -- @2.1 Booking is not open\n      Given it is 15 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds no bookings ... passed\n\n    Scenario Outline: Booking the day before the session at 18:00 -- @2.2 Booking is not open\n      Given it is the day before the session at 18:00 ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds no bookings ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n5 scenarios passed, 0 failed, 0 skipped\n15 steps passed, 0 failed, 0 skipped\n" },
            'behave numbers rows within their block and adds the block\'s name: `-- @2.1 Booking is not open` is the first row of the second block.',
            'Tags go to the rows. Through the reference parser, every test case carries the feature\'s `@booking` and the outline\'s `@window`, and only the second block\'s rows carry `@refused`:',
            { run: blocksOutline, name: 'features/window.feature', command: 'pickles', expect: "Pickle 1: Booking 14 days before the session   @booking @window\n  Context  it is 14 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 2: Booking 7 days before the session   @booking @window\n  Context  it is 7 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 3: Booking the day before the session at 17:59   @booking @window\n  Context  it is the day before the session at 17:59\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 4: Booking 15 days before the session   @booking @window @refused\n  Context  it is 15 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds no bookings\nPickle 5: Booking the day before the session at 18:00   @booking @window @refused\n  Context  it is the day before the session at 18:00\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds no bookings\n5 pickles\n" },
            'Lesson 9 is about tags and how they are inherited. For now, a tagged block lets you pick out one group of rows, and its name tells a reader what the rows have in common.',
            { aside: [
              'The reference parser accepts a description under an `Examples` line, as it does under `Feature` or `Rule`. behave 1.3 does not. Here is the outline above with a line of description under its first block:',
              { run: describedOutline, name: 'features/window.feature', fails: 'ParserError' },
              'The reference parser accepts it and compiles the same five test cases. A description is for readers, and it does not reach a test case:',
              { run: describedOutline, name: 'features/window.feature', command: 'pickles', expect: "Pickle 1: Booking 14 days before the session   @booking @window\n  Context  it is 14 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 2: Booking 7 days before the session   @booking @window\n  Context  it is 7 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 3: Booking the day before the session at 17:59   @booking @window\n  Context  it is the day before the session at 17:59\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds 1 booking\nPickle 4: Booking 15 days before the session   @booking @window @refused\n  Context  it is 15 days before the session\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds no bookings\nPickle 5: Booking the day before the session at 18:00   @booking @window @refused\n  Context  it is the day before the session at 18:00\n  Action   Sam books a slot for a lamp\n  Outcome  Sam holds no bookings\n5 pickles\n" },
              'In files behave reads, let the block\'s name say what its rows mean.',
            ], title: 'In behave' },
          ],
        },
        {
          title: 'Choosing rows',
          body: [
            'An outline makes rows cheap, and cheap rows multiply. The rows worth keeping are the ones that could catch a mistake. Two ideas from testing find them:',
            { list: [
              '**Equivalence classes.** Moments the rule treats alike form a class. R3 has three: too early, open and too late. One row from a class shows that the class exists. A second row from the same class rarely adds anything, because the café treats it exactly as it treats the first.',
              '**Boundaries.** Mistakes gather where one class meets the next: a `>` written for `>=`, a deadline counted from the wrong minute. A row on each side of each boundary catches a café that is one step out.',
            ] },
            { table: { head: ['Edge of the window', 'Last moment on one side', 'First moment on the other'], rows: [
              ['Opening', '15 days before: refused', '14 days before: accepted'],
              ['Closing', 'the day before at 17:59: accepted', 'the day before at 18:00: refused'],
            ] } },
            'The five rows from section 1 (14, 10, 7, 3 and 2 days) all sit in the open class, and only the first is on a boundary. Here they are against a faulty café that opens booking a day early. The hook in `environment.py` changes its rule book before the run:',
            { run: g`=== features/window.feature ===
Feature: Booking a repair

  ${r3}

    Scenario Outline: Booking <moment>
      Given it is <moment>
      When Sam books a slot for a lamp
      Then Sam holds <held>

      Examples:
        | moment                     | held      |
        | 14 days before the session | 1 booking |
        | 10 days before the session | 1 booking |
        | 7 days before the session  | 1 booking |
        | 3 days before the session  | 1 booking |
        | 2 days before the session  | 1 booking |
=== features/environment.py (read-only) ===
from dataclasses import replace

import cafe.rules
from cafe import Cafe


def before_all(context):
    # A faulty café: booking opens 15 days before the session, a day early.
    cafe.rules.RULES = replace(cafe.rules.RULES, opens_days_before=15)


def before_scenario(context, scenario):
    context.cafe = Cafe()
    context.refusal = None
`, format: 'summary', expect: "1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n5 scenarios passed, 0 failed, 0 skipped\n15 steps passed, 0 failed, 0 skipped\n" },
            'All five pass, so none of them can tell this café from the real one. Add the row `| 15 days before the session | no bookings |` to the table and run it again: that row fails, because this café lets Sam book a day early.',
            'Testers often add a third row at each edge, one step further in, such as 13 days. For a rule with a single threshold, the two rows either side of it already catch any café that is one step out, so the third row earns its place only when it makes the examples clearer to the people who read them.',
            'So R3 needs four rows: 15 and 14 days before, and 17:59 and 18:00 the day before. Each of the five cafés that are one step out (opening 13 or 15 days ahead, closing at 17:00, 18:01 or 19:00) fails at least one of them, and the challenges check it.',
          ],
        },
        {
          title: 'When not to use an outline',
          body: [
            'An outline is the right tool when examples differ only in their data. Several things look like that and are not.',
            '**Rows that take different paths.** This outline holds two of R2\'s examples, and its columns hold whole steps:',
            { code: g`Scenario Outline: Sam asks for another booking
  Given Sam has booked a slot for a lamp
  And <before>
  When Sam books a slot for a toaster
  Then <outcome>

  Examples:
    | before                               | outcome                                                     |
    | Sam has cancelled the kettle booking | Sam holds 2 bookings                                        |
    | Sam has booked a slot for a kettle   | the booking is refused because the booking limit is reached |`, lang: 'gherkin', name: 'Smell: columns that hold whole steps' },
            'Read the steps without the table and you cannot say what the example checks: `Then <outcome>` could be anything. The rows are two behaviours, a cancelled booking that does not count and a third booking that is refused, with different contexts and different outcomes. Each deserves an example with a name:',
            { run: g`Feature: Booking a repair

  Rule: R2 · A visitor holds at most 2 bookings in one session

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', expect: "Feature: Booking a repair\n\n  Rule: R2 · A visitor holds at most 2 bookings in one session\n\n    Example: A cancelled booking does not count\n      Given Sam has booked a slot for a lamp ... passed\n      And Sam has cancelled the kettle booking ... passed\n      When Sam books a slot for a toaster ... passed\n      Then Sam holds 2 bookings ... passed\n\n    Example: A third booking is refused\n      Given Sam has booked a slot for a lamp ... passed\n      And Sam has booked a slot for a kettle ... passed\n      When Sam books a slot for a toaster ... passed\n      Then the booking is refused because the booking limit is reached ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n2 scenarios passed, 0 failed, 0 skipped\n8 steps passed, 0 failed, 0 skipped\n" },
            'The test is to read an outline\'s steps with the placeholders left in. If each step still says what it does, with a value missing, the rows differ in data: `Given it is <moment>` sets the clock, `Then Sam holds <held>` counts Sam\'s bookings. If a step is nothing but a placeholder, or a placeholder holds a verb, the rows differ in behaviour.',
            '**An "expected error" column.** A column that is empty for rows that succeed and holds a message for rows that fail hides the same split. The step definition has to branch on it, and a reader cannot see that the empty rows check anything at all.',
            '**Twenty rows that belong in a unit test.** An outline with a row for every item the café repairs is a lookup table. Noor agreed one rule, that an item goes to the bench for its kind. A row per bench illustrates it, and the full list of items is something the café\'s unit tests can check in milliseconds. Lesson 22 is about what goes where.',
            '**An outline with nothing in front of it.** An outline is abstract: the reader has to substitute `<moment>` and `<held>` in their head. Start the rule with one example written out in full, the one that tells its story best, and let the outline cover the edges:',
            { run: g`Feature: Booking a repair

  ${r3}

    Example: Sam is a minute too late
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed

    Scenario Outline: Booking <moment>
      Given it is <moment>
      When Sam books a slot for a lamp
      Then Sam holds <held>

      Examples:
        | moment                              | held        |
        | 15 days before the session          | no bookings |
        | 14 days before the session          | 1 booking   |
        | the day before the session at 17:59 | 1 booking   |
`, name: 'features/window.feature', expect: "Feature: Booking a repair\n\n  Rule: R3 · Booking opens 14 days before the session and closes at 18:00 the day before\n\n    Example: Sam is a minute too late\n      Given it is the day before the session at 18:00 ... passed\n      When Sam books a slot for a lamp ... passed\n      Then the booking is refused because booking has closed ... passed\n\n    Scenario Outline: Booking 15 days before the session -- @1.1 \n      Given it is 15 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds no bookings ... passed\n\n    Scenario Outline: Booking 14 days before the session -- @1.2 \n      Given it is 14 days before the session ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n    Scenario Outline: Booking the day before the session at 17:59 -- @1.3 \n      Given it is the day before the session at 17:59 ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam holds 1 booking ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n4 scenarios passed, 0 failed, 0 skipped\n12 steps passed, 0 failed, 0 skipped\n" },
            { link: 'https://cucumber.io/docs/gherkin/reference/', label: 'Gherkin reference (Cucumber documentation): Scenario Outline and Examples' },
          ],
        },
      ],
      takeaways: [
        'An outline writes the steps once with `<placeholders>` and adds an `Examples` table: one row, one test case.',
        'Substitution is plain text replacement before matching, in the name, the steps, cells and doc strings. A misspelt placeholder stays in the text.',
        'Put a placeholder in the outline\'s name so that each row names itself. Group rows into named, tagged `Examples` blocks by what they mean.',
        'Choose rows by equivalence class and boundary: one row on each side of each edge. More rows from the middle of a class add little.',
        'In behave an outline needs `Scenario Outline` or `Scenario Template`, and an `Examples` block takes no description.',
        'Use an outline only when rows differ in data. Columns that hold whole steps, or a verb, are separate examples.',
      ],
      quiz: [
        {
          kind: 'predict',
          q: 'behave runs this file. What does its line counting the scenarios say?',
          name: 'features/window.feature',
          format: 'scenarios',
          code: g`Feature: Booking a repair

  ${r3}

    Scenario Template: Booking <moment>
      Given it is <moment>
      When Sam books a slot for a lamp
      Then Sam holds <held>

      Examples: Booking is open
        | moment                              | held      |
        | 14 days before the session          | 1 booking |
        | 7 days before the session           | 1 booking |
        | the day before the session at 17:59 | 1 booking |

      Scenarios: Booking is not open
        | moment                              | held        |
        | 15 days before the session          | no bookings |
        | the day before the session at 18:00 | no bookings |
`,
          answer: '5 scenarios passed, 0 failed, 0 skipped',
          explain: '`Scenario Template` is another spelling of `Scenario Outline`, and `Scenarios` of `Examples`. Each row is one scenario, whichever block it is in: three and two.',
        },
        {
          q: 'Which step does the second row produce?',
          code: g`Scenario Outline: <visitor> books the <slot> slot
  When <visitor> books the <slot> slot for a <item>
  Then <visitor>'s <item> booking is at <slot>

  Examples:
    | visitor | slot  | item   |
    | Sam     | 10:30 | lamp   |
    | Lena    | 11:30 | jacket |`,
          lang: 'gherkin',
          options: [
            { t: '`When Lena books the 11:30 slot for a jacket`', ok: true, why: 'Each placeholder is replaced by the second row\'s value, and the result is matched like any other step.' },
            { t: '`When <visitor> books the <slot> slot for a <item>`, with Lena, 11:30 and jacket passed as arguments', why: 'That is how a step definition\'s pattern works, after matching. An outline\'s substitution is text replacement before matching: no step definition ever sees `<visitor>`.' },
            { t: '`When Sam books the 10:30 slot for a lamp`', why: 'That is the first row. Rows are numbered from the top of each block, below the heading row.' },
            { t: '`When Lena books the 11:30 slot for a jacket`, but only if a step definition captures all three values', why: 'Substitution does not depend on the step definitions. It happens first, whatever the steps will match.' },
          ],
        },
        {
          q: 'Which tags does the third test case carry?',
          code: g`@booking
Feature: Booking a repair

  Rule: R3 · Booking opens 14 days before the session and closes at 18:00 the day before

    @window
    Scenario Outline: Booking <moment>
      Given it is <moment>
      When Sam books a slot for a lamp
      Then Sam holds <held>

      Examples: Booking is open
        | moment                              | held      |
        | 14 days before the session          | 1 booking |
        | the day before the session at 17:59 | 1 booking |

      @refused
      Examples: Booking is not open
        | moment                              | held        |
        | 15 days before the session          | no bookings |
        | the day before the session at 18:00 | no bookings |`,
          lang: 'gherkin',
          options: [
            { t: '`@booking`, `@window` and `@refused`', ok: true, why: 'The third row is the first row of the second block. It carries the feature\'s tag, the outline\'s tag and its block\'s tag.' },
            { t: '`@refused` only', why: 'A test case also carries the tags of everything around it: here the feature and the outline.' },
            { t: '`@booking` and `@window`', why: 'The first block has two rows, so the third test case comes from the second block, which is tagged `@refused`.' },
            { t: '`@window` and `@refused`', why: 'The feature\'s tag is inherited too, by every test case in the file.' },
          ],
        },
        {
          kind: 'multi',
          q: 'An outline for R3 has these rows. Which could you delete without losing the power to catch a café whose window is one step out?',
          options: [
            { t: '10 days before the session: accepted', ok: true, why: 'It is in the same class as 14 days and on no boundary. Any café that accepts 14 days ahead accepts 10.' },
            { t: '30 days before the session: refused', ok: true, why: 'It is in the same class as 15 days. A café that opens a day early still refuses 30 days ahead.' },
            { t: '9:00 on the day of the session: refused', ok: true, why: 'It is in the same class as 18:00 the day before, and far from the boundary. A café that closes at 19:00 still refuses it.' },
            { t: '14 days before the session: accepted', why: 'It is the first open moment. A café that opens 13 days ahead fails here and nowhere else.' },
            { t: '15 days before the session: refused', why: 'It is the last moment before opening. A café that opens a day early fails here.' },
            { t: 'The day before the session at 18:00: refused', why: 'It is the first closed moment. Cafés that close at 18:01 or 19:00 fail here.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'R6: a booked visitor who has not checked in 10 minutes after the slot starts is a no-show. Sam has booked the 10:30 slot. Which pair of rows pins down the boundary?',
          options: [
            { t: 'At 10:39 Sam is not a no-show; at 10:40 Sam is', ok: true, why: 'The last moment on one side and the first on the other. A café that waits 9 minutes or 11 minutes fails one of them.' },
            { t: 'At 10:30 Sam is not a no-show; at 10:40 Sam is', why: '10:30 is far from the boundary. A café that marks no-shows after 5 minutes passes both rows.' },
            { t: 'At 10:40 Sam is a no-show; at 10:50 Sam is too', why: 'Both rows sit on the same side of the boundary, so a café that waits only 5 minutes passes both.' },
            { t: 'At 10:39 Sam is not a no-show; at 10:41 Sam is', why: 'Close, but 10:41 is one step past the first no-show moment. A café that waits 11 minutes passes both rows.' },
          ],
        },
        {
          q: 'R1 has four examples: a lamp goes to the electrical bench, a jacket to textiles, a bike to bikes, and a full bench refuses a booking. Which should be an outline?',
          options: [
            { t: 'The first three, with the item and the bench as columns. The full bench stays a plain example', ok: true, why: 'The first three differ only in data. The full bench has a different context and a different outcome: it is a different behaviour.' },
            { t: 'All four, with a column for the outcome', why: 'A column that changes the outcome makes the rows take different paths, and `Then <outcome>` no longer says what is checked.' },
            { t: 'None: an outline is always harder to read than plain examples', why: 'When examples differ only in data, an outline shows exactly what varies. The cost is abstraction, which one plain example in front of it pays for.' },
            { t: 'The full bench and one of the others, because they are about the same bench', why: 'Sharing a bench is not sharing steps. The two examples have different contexts and outcomes.' },
          ],
        },
        {
          q: 'An outline has a column `visitor`, but one step says `Then <vistor> holds 1 booking`. What happens?',
          options: [
            { t: '`<vistor>` stays in the step, which matches `{visitor} holds 1 booking` with a visitor called `<vistor>`, and fails', ok: true, why: 'Substitution only replaces names that have a column. The rest is plain text, and `{visitor}` matches any text, angle brackets included. The cell in section 3 shows it.' },
            { t: 'The parser stops with an error naming the unknown placeholder', why: 'Neither parser checks that a placeholder has a column. Nothing complains until the step runs.' },
            { t: 'The nearest column, `visitor`, is used', why: 'There is no guessing. A placeholder is replaced only by a column with exactly its name.' },
            { t: 'The step is reported as undefined', why: 'It would be undefined only if no pattern matched it. `{visitor}` matches anything, so the step runs and fails.' },
          ],
        },
        {
          q: 'A file uses `Scenario:` with placeholders in its steps, followed by an `Examples:` table. What do the two parsers make of it?',
          options: [
            { t: 'The reference parser compiles it as an outline; behave stops with a `ParserError`', ok: true, why: 'The reference parser treats any scenario with an `Examples` table as an outline. behave insists on `Scenario Outline` or `Scenario Template`, as section 2\'s aside shows.' },
            { t: 'Both treat it as an outline', why: 'Only the reference parser does. behave refuses the `Examples` line.' },
            { t: 'Both reject it', why: 'The reference parser accepts it and compiles one test case per row.' },
            { t: 'behave runs it once, with the placeholders left in', why: 'behave does not get that far. It stops at the `Examples` line before anything runs.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'collapse-to-an-outline',
          title: 'Collapse to an outline',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'These three examples of R1 differ only in the item and its bench. Rewrite them as one scenario outline with an `Examples` table, so that it compiles to exactly the same three test cases, names included.',
          ],
          starter: benchExamples,
          solution: g`Feature: Booking a repair

  Rule: R1 · A booking takes a free slot on the bench that repairs the item

    Scenario Outline: A <item> goes to the <bench> bench
      When Sam books a slot for a <item>
      Then Sam's <item> booking is at 10:00
      And the <bench> bench has 5 free slots

      Examples:
        | item   | bench      |
        | lamp   | electrical |
        | jacket | textiles   |
        | bike   | bikes      |
`,
          hints: [
            'Two things change from example to example: the item and the bench. Each becomes a placeholder and a column.',
            'The names must come out the same, so the outline\'s name needs placeholders too: "A <item> goes to the <bench> bench".',
            'Write `Scenario Outline: A <item> goes to the <bench> bench`, the three steps with `<item>` and `<bench>` in place, and an `Examples:` table with the columns `item` and `bench` and one row per example.',
          ],
          tests: [
            { label: 'The examples pass against the café', body: g`must_run()` },
            { label: 'It is one outline with three rows', body: g`found = scenarios()
assert len(found) == 1, f"the file has {len(found)} scenarios; write one outline"
rows = sum(len(block.get("tableBody", [])) for block in found[0].examples)
assert rows == 3, f"the outline has {rows} rows in its Examples; it needs one per example"` },
            { label: 'It compiles to the same test cases, names included', body: g`ORIGINAL = """${benchExamples}"""
must_have_same_pickles(ORIGINAL)` },
          ],
        },
        {
          id: 'boundary-rows',
          title: 'Rows on the boundaries',
          level: 'core',
          file: 'features/window.feature',
          prompt: [
            'This outline has one row from the middle of each class. It passes against the real café, and also against cafés whose window is a day or an hour out. Add rows on both sides of both edges of the window, so that it fails against each of these cafés:',
            { list: [
              'one that opens booking 13 days before the session, a day late',
              'one that opens it 15 days before, a day early',
              'one that closes at 17:00 the day before, an hour early',
              'one that closes at 18:01 the day before, a minute late',
            ] },
            'Add rows only to the outline\'s `Examples` blocks. These are the catalogue steps the rows can turn into:',
            { text: timeSteps },
          ],
          starter: g`Feature: Booking a repair

  ${r3}

    Scenario Outline: Booking <moment>
      Given it is <moment>
      When Sam books a slot for a lamp
      Then Sam holds <held>

      Examples: Booking is open
        | moment                    | held      |
        | 7 days before the session | 1 booking |

      Examples: Booking is not open
        | moment                         | held        |
        | 30 days before the session     | no bookings |
        | 9:00 on the day of the session | no bookings |
`,
          solution: g`Feature: Booking a repair

  ${r3}

    Scenario Outline: Booking <moment>
      Given it is <moment>
      When Sam books a slot for a lamp
      Then Sam holds <held>

      Examples: Booking is open
        | moment                              | held      |
        | 7 days before the session           | 1 booking |
        | 14 days before the session          | 1 booking |
        | the day before the session at 17:59 | 1 booking |

      Examples: Booking is not open
        | moment                              | held        |
        | 30 days before the session          | no bookings |
        | 9:00 on the day of the session      | no bookings |
        | 15 days before the session          | no bookings |
        | the day before the session at 18:00 | no bookings |
`,
          hints: [
            'Each edge needs the last moment on one side and the first moment on the other.',
            'The opening edge is between 15 and 14 days before; the closing edge is between 17:59 and 18:00 the day before.',
            'Add `14 days before the session` and `the day before the session at 17:59` to the open block, and `15 days before the session` and `the day before the session at 18:00` to the other.',
          ],
          tests: [
            { label: 'Every row passes against the café', body: g`must_run()` },
            { label: 'It catches a café that opens a day late', body: g`must_catch("opens-13", message="Every row passes against a café that opens 13 days ahead. Which moment does that café refuse that the real one accepts?")` },
            { label: 'It catches a café that opens a day early', body: g`must_catch("opens-15", message="Every row passes against a café that opens 15 days ahead. Add the last moment before booking opens.")` },
            { label: 'It catches a café that closes an hour early', body: g`must_catch("closes-17", message="Every row passes against a café that closes at 17:00. Add the last moment before booking closes.")` },
            { label: 'It catches a café that closes a minute late', body: g`must_catch("closes-1801", message="Every row passes against a café that closes at 18:01. Add the first moment when booking is closed.")` },
            { label: 'The rows are in the outline', body: g`for example in scenarios():
    assert example.examples, f"'{example.name}' is a plain example; put the new moments in the outline's Examples tables"` },
          ],
        },
        {
          id: 'two-blocks',
          title: 'Two blocks of rows',
          level: 'core',
          kind: 'fix',
          file: 'features/cancelling.feature',
          prompt: [
            'R4 lets a visitor cancel up to 2 hours before the slot. This outline\'s rows are a mix of cancellations the café accepts and cancellations it refuses, in no order. Split them into two `Examples` blocks: one named `In time` and tagged `@in-time`, holding the rows in which the cancellation goes through, and one named `Too late` and tagged `@too-late`, holding the rest. Keep every row.',
          ],
          starter: cancelOutline,
          solution: g`Feature: Changing a booking

  Rule: R4 · A booking can be cancelled or moved up to 2 hours before its slot

    Scenario Outline: Sam cancels at <time>
      Given Sam has booked the 12:00 slot for a lamp
      And it is <time> on the day of the session
      When Sam cancels the lamp booking
      Then Sam holds <held>

      @in-time
      Examples: In time
        | time  | held        |
        | 9:00  | no bookings |
        | 10:00 | no bookings |

      @too-late
      Examples: Too late
        | time  | held      |
        | 10:01 | 1 booking |
        | 11:30 | 1 booking |
`,
          hints: [
            'A cancellation that goes through leaves Sam holding no bookings. A refused one leaves the booking where it was.',
            'Each block starts with its own `Examples:` line and its own heading row. A tag goes on the line above `Examples:`.',
            'Put `@in-time` above `Examples: In time` with the 9:00 and 10:00 rows, and `@too-late` above `Examples: Too late` with the 10:01 and 11:30 rows.',
          ],
          tests: [
            { label: 'Every row passes against the café', body: g`must_run()` },
            { label: 'There are two blocks, In time and Too late', body: g`(outline,) = scenarios()
names = sorted(block["name"] for block in outline.examples)
assert names == ["In time", "Too late"], f"the outline's Examples blocks are named {names}"` },
            { label: 'Each row is in the right block', body: g`for name, tags, steps in test_cases():
    held = steps[-1][1]
    if held == "Sam holds no bookings":
        assert "@in-time" in tags and "@too-late" not in tags, f"'{name}' goes through, so it belongs in the block tagged @in-time; it has {list(tags)}"
    else:
        assert "@too-late" in tags and "@in-time" not in tags, f"'{name}' is refused, so it belongs in the block tagged @too-late; it has {list(tags)}"` },
            { label: 'Every row is still there', body: g`ORIGINAL = """${cancelOutline}"""
mine = sorted((name, steps) for name, tags, steps in test_cases())
theirs = sorted((name, steps) for name, tags, steps in test_cases(source=ORIGINAL))
assert mine == theirs, "keep all four rows, with their times and outcomes unchanged"` },
          ],
        },
        {
          id: 'prune-the-table',
          title: 'Prune the table',
          level: 'core',
          kind: 'fix',
          file: 'features/window.feature',
          prompt: [
            'Someone wanted to be thorough and gave R3 twelve rows. Most of them repeat what another row already shows. Cut the table to at most five rows that still catch every café whose window is one step out: opening 13 or 15 days before the session, or closing at 17:00, 18:01 or 19:00 the day before.',
          ],
          starter: g`Feature: Booking a repair

  ${r3}

    Scenario Outline: Booking <moment>
      Given it is <moment>
      When Sam books a slot for a lamp
      Then Sam holds <held>

      Examples:
        | moment                              | held        |
        | 30 days before the session          | no bookings |
        | 20 days before the session          | no bookings |
        | 15 days before the session          | no bookings |
        | 14 days before the session          | 1 booking   |
        | 13 days before the session          | 1 booking   |
        | 10 days before the session          | 1 booking   |
        | 7 days before the session           | 1 booking   |
        | 2 days before the session           | 1 booking   |
        | the day before the session at 9:00  | 1 booking   |
        | the day before the session at 17:59 | 1 booking   |
        | the day before the session at 18:00 | no bookings |
        | 9:00 on the day of the session      | no bookings |
`,
          solution: g`Feature: Booking a repair

  ${r3}

    Scenario Outline: Booking <moment>
      Given it is <moment>
      When Sam books a slot for a lamp
      Then Sam holds <held>

      Examples:
        | moment                              | held        |
        | 15 days before the session          | no bookings |
        | 14 days before the session          | 1 booking   |
        | the day before the session at 17:59 | 1 booking   |
        | the day before the session at 18:00 | no bookings |
`,
          hints: [
            'Sort the rows into classes: too early, open, too late. Within a class, only the rows next to another class can catch an off-by-one.',
            'The opening edge is between 15 and 14 days; the closing edge is between 17:59 and 18:00 the day before.',
            'Keep `15 days before the session`, `14 days before the session`, `the day before the session at 17:59` and `the day before the session at 18:00`, and delete the rest.',
          ],
          tests: [
            { label: 'Every row passes against the café', body: g`must_run()` },
            { label: 'At most five rows', body: g`count = len(test_cases())
assert count <= 5, f"the table has {count} rows; keep at most five"` },
            { label: 'It still catches a window that opens a day late or a day early', body: g`must_catch("opens-13")
must_catch("opens-15")` },
            { label: 'It still catches a window that closes an hour early, a minute late or an hour late', body: g`must_catch("closes-17")
must_catch("closes-1801")
must_catch("closes-19")` },
          ],
        },
        {
          id: 'not-an-outline',
          title: 'Not an outline',
          level: 'stretch',
          kind: 'fix',
          file: 'features/changing.feature',
          prompt: [
            'This outline\'s columns hold a verb and a whole outcome. Its two rows are two behaviours, cancelling and moving, and the steps alone say nothing about either. Rewrite it as two plain examples, each named for what it shows, with exactly the steps the rows produce now.',
          ],
          starter: changeOutline,
          solution: g`Feature: Changing a booking

  Rule: R4 · A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling 2 hours before the slot
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then Sam holds no bookings

    Example: Moving 2 hours before the slot
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then Sam's lamp booking is at 12:30
`,
          hints: [
            'Write out each row by hand: copy the outline\'s steps and put the row\'s values in place of `<change>` and `<outcome>`.',
            'Use `Example:` for each, with a name that says what it shows and no placeholders.',
            'Name them something like "Cancelling 2 hours before the slot" and "Moving 2 hours before the slot", and delete the outline and its table.',
          ],
          tests: [
            { label: 'Both examples pass against the café', body: g`must_run()` },
            { label: 'No outline is left', body: g`for example in scenarios():
    assert not example.examples, f"'{example.name}' still has an Examples table; write plain examples"
assert not any("<" in text for text in step_texts()), "a step still holds a placeholder"` },
            { label: 'The steps are the ones the rows produced', body: g`ORIGINAL = """${changeOutline}"""
must_have_same_pickles(ORIGINAL, names=False)` },
            { label: 'Each example is named for what it shows', body: g`names = [example.name for example in scenarios()]
assert not any("<" in name for name in names), "take the placeholders out of the names"
assert any("cancel" in name.lower() for name in names), "name one example for the cancellation"
assert any("mov" in name.lower() for name in names), "name one example for the move"` },
          ],
        },
      ],
    },
  );
})();
