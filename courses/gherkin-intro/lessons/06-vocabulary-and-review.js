// Part 3 · Writing Gherkin well: lessons 13 and 14.
// Lesson 13 treats the words in steps as a designed interface: the glossary, the step catalogue,
// named people, essential data and the choice between a parameter and a new step. Lesson 14
// reviews a feature file in order, lists the smells, and automates what a machine can check.
// Every feature runs against the café in projects/ (the "default" project) unless a cell says
// otherwise; the steps-catalogue cell uses the "bare" project with a small steps file.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 3 · Writing Gherkin well';

  // ---------- Steps a challenge may use, shown in its prompt ----------

  const bookingSteps = g`Given the {bench} bench is full
Given {visitor} has booked a slot for a {item}
When {visitor} books a slot for a {item}
Then {visitor}'s {item} booking is at {slot}
Then the booking is refused because {reason}`;

  const walkInSteps = g`Given {visitor} has booked the {slot} slot for a {item}
Given the {bench} bench is full
Given it is {time} on the day of the session
Given {visitor} has arrived without a booking with a {item}
When {visitor} arrives without a booking with a {item}
When {visitor} checks in
When the clock reaches {time}
Then {visitor} is seen before {other}
Then the {bench} bench sees {order}        (as "Tom" or "Tom, then Lena")`;

  const cancelSteps = g`Given {visitor} has booked the {slot} slot for a {item}
Given it is {time} on the day of the session
When {visitor} cancels the {item} booking
Then {visitor} holds no bookings
Then {visitor} holds 1 booking
Then the cancellation is refused because {reason}`;

  const offerSteps = g`Given {visitor} has booked a slot for a {item}
Given the {bench} bench is full
Given {visitor} is on the waiting list for the {bench} bench
Given {visitor} has been offered the {slot} slot at the {bench} bench
When {visitor} cancels the {item} booking
When {hours} hours pass
When {visitor} accepts the offer for a {item}
Then {visitor} is offered a slot
Then {visitor} is offered the {slot} slot
Then {visitor} is not offered a slot
Then {visitor} is told about the free slot
Then {visitor}'s {item} booking is at {slot}`;

  const noShowSteps = g`Given {visitor} has booked the {slot} slot for a {item}
Given it is {time} on the day of the session
When the clock reaches {time}
When {minutes} minutes pass
Then {visitor} is a no-show
Then {visitor} is not a no-show
Then the {slot} slot at the {bench} bench is free`;

  const windowSteps = g`Given it is {days} days before the session
Given it is the day before the session at {time}
When {visitor} books a slot for a {item}
Then {visitor} holds 1 booking
Then the booking is refused because {reason}`;

  // ---------- Shared sources ----------

  const genericStepsFile = g`"""Generic steps: one pattern for any thing, any action, any field."""

from datetime import datetime, time

from behave import given, then, when

from cafe import SESSION_DATE, Refused


@given('the following "{kind}" exist:')
def step_following_exist(context, kind):
    if kind == "bookings":
        for row in context.table:
            context.cafe.book(row["visitor"], row["item"], row["slot"])
    else:
        raise NotImplementedError(kind)


@given('the "{setting}" is set to "{value}"')
def step_setting(context, setting, value):
    if setting == "clock":
        hour, minute = map(int, value.split(":"))
        context.cafe.clock.set(datetime.combine(SESSION_DATE, time(hour, minute)))
    else:
        raise NotImplementedError(setting)


@when('"{actor}" performs "{action}" on "{thing}"')
def step_performs(context, actor, action, thing):
    try:
        getattr(context.cafe, action)(actor, thing)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then('the "{field}" of "{owner}"\'s "{thing}" booking is "{value}"')
def step_field_is(context, field, owner, thing, value):
    booking = next(b for b in context.cafe.bookings if b.visitor == owner and b.item == thing)
    actual = getattr(booking, field)
    assert actual == value, f"the {field} is {actual!r}"
`;

  const genericFeature = g`Feature: Cancelling a booking

  Rule: A booking can be cancelled up to 2 hours before its slot

    Example: Cancelling exactly 2 hours before
      Given the following "bookings" exist:
        | visitor | item | slot  |
        | Sam     | lamp | 12:00 |
      And the "clock" is set to "10:00"
      When "Sam" performs "cancel" on "lamp"
      Then the "status" of "Sam"'s "lamp" booking is "cancelled"

    Example: Cancelling too late
      Given the following "bookings" exist:
        | visitor | item | slot  |
        | Sam     | lamp | 12:00 |
      And the "clock" is set to "10:01"
      When "Sam" performs "cancel" on "lamp"
      Then the "status" of "Sam"'s "lamp" booking is "booked"
`;

  const cancelFeature = g`Feature: Cancelling a booking

  Rule: A booking can be cancelled up to 2 hours before its slot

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
`;

  const lintStarter = g`"""A linter for the café's feature files: two rules a machine can check."""

import re

from gherkin.parser import Parser

# Words that leak the interface or the storage, or break the house style.
BANNED = ["click", "clicks", "page", "button", "field", "row", "rows", "table", "user", "customer", "appointment", "should"]
MAX_STEPS = 5


def parts(feature):
    """Yield (kind, node) for each background and scenario, including those inside rules,
    in file order. kind is "background" or "scenario"."""
    for child in feature.get("children", []):
        if "rule" in child:
            yield from parts(child["rule"])
        elif "background" in child:
            yield "background", child["background"]
        else:
            yield "scenario", child["scenario"]


def lint(text):
    """Check a feature file's text. Return a list of (line, message) pairs, in file order."""
    feature = Parser().parse(text).get("feature") or {}
    findings = []
    for kind, node in parts(feature):
        # node["location"]["line"] is the line of the Background: or Example: keyword.
        # node["steps"] is a list; each step has "text" and step["location"]["line"].
        pass
    return findings
`;

  const lintSolution = g`"""A linter for the café's feature files: two rules a machine can check."""

import re

from gherkin.parser import Parser

# Words that leak the interface or the storage, or break the house style.
BANNED = ["click", "clicks", "page", "button", "field", "row", "rows", "table", "user", "customer", "appointment", "should"]
MAX_STEPS = 5


def parts(feature):
    """Yield (kind, node) for each background and scenario, including those inside rules,
    in file order. kind is "background" or "scenario"."""
    for child in feature.get("children", []):
        if "rule" in child:
            yield from parts(child["rule"])
        elif "background" in child:
            yield "background", child["background"]
        else:
            yield "scenario", child["scenario"]


def lint(text):
    """Check a feature file's text. Return a list of (line, message) pairs, in file order."""
    feature = Parser().parse(text).get("feature") or {}
    findings = []
    for kind, node in parts(feature):
        steps = node.get("steps", [])
        if kind == "scenario" and len(steps) > MAX_STEPS:
            findings.append((node["location"]["line"], f"has {len(steps)} steps"))
        for step in steps:
            for word in BANNED:
                if re.search(rf"\b{re.escape(word)}\b", step["text"], re.IGNORECASE):
                    findings.append((step["location"]["line"], f'uses "{word}"'))
    return findings
`;

  // Every lint test starts by importing the learner's module afresh.
  const loadLint = g`import importlib
fm.reset()
lint = importlib.import_module("lint")
`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'a-shared-vocabulary',
      title: 'A vocabulary, not a pile of steps',
      category: part,
      minutes: 35,
      summary: 'The words in your steps are an interface the whole team shares. One word for each idea, a step catalogue you read before you write, named people, data that matters, and when a parameter beats a new step.',
      topics: ['The glossary', 'Synonyms', 'The step catalogue', 'Actors', 'Essential data', 'Parameters'],
      sections: [
        {
          title: 'One word per idea',
          body: [
            'Every lesson so far has used the same handful of words: visitor, booking, slot, bench, session. That was deliberate. They are the café\'s **glossary**, the words Noor, Ade and Jo use when they talk about Saturdays, and the words the step catalogue understands.',
            { table: { head: ['Term', 'Meaning'], rows: [
              ['Session', 'One opening of the café: a Saturday, 10:00 to 13:00'],
              ['Bench', 'A repair station for one category of item: electrical, textiles or bikes'],
              ['Slot', 'A 30-minute appointment at a bench. A bench has six slots in a session'],
              ['Booking', 'A visitor\'s claim on one slot for one item'],
              ['Door list', 'The day\'s bookings in slot order, held by the door volunteer'],
              ['Walk-in', 'A visitor who arrives without a booking'],
              ['Waiting list', 'Visitors waiting for a slot at a full bench, in the order they joined'],
              ['No-show', 'A booked visitor who did not check in on time'],
              ['Result', 'What the repairer records: fixed, not fixed, or needs a part'],
            ] } },
            'A glossary is an agreement, and like the examples it is reached in conversation. When the developer says "customer" and Noor says "visitor", somebody asks whether they mean the same person, and the answer goes in the glossary. "User" is worse: it could mean a visitor, Noor at her laptop, or Jo with the door list.',
            'The distinctions matter more than the words. A **slot** is a period at a bench, and it exists whether or not anyone books it. A **booking** is a visitor\'s claim on one slot. "Sam cancels the booking" frees the 10:30 slot for somebody else; "Sam cancels the slot" would mean the bench is not open at 10:30. "Appointment" blurs the two. The glossary uses it once, in its everyday sense, to say what a slot is; the café\'s features never use it as a term.',
            { code: g`Example: A third appointment is declined
  Given the customer has an appointment for a lamp
  And the customer has an appointment for a kettle
  When the customer requests an appointment for a toaster
  Then the reservation is declined`, lang: 'gherkin', name: 'Smell: several words for one idea' },
            'The booking is "an appointment" in the `Given` steps, booking it is "requests an appointment" in the `When`, and by the `Then` it has become "the reservation", which is "declined". A reader has to decide whether requesting and having are the same act at different times, whether a reservation is something other than an appointment, and whether declined means refused. The visitor is "the customer", a word the café never uses. Here it is in the glossary\'s words:',
            { code: g`Example: A third booking is refused
  Given Sam has booked a slot for a lamp
  And Sam has booked a slot for a kettle
  When Sam books a slot for a toaster
  Then the booking is refused because the booking limit is reached`, lang: 'gherkin', name: 'After: the glossary\'s words' },
            'In Gherkin a word is not only for readers. Every step is matched against the patterns of the step definitions, so the glossary is also part of the code\'s interface. The catalogue says "books a slot for a", and a step that says "reserves a slot for a" matches nothing.',
            { tip: 'When a feature introduces a term, its description (lesson 4) is a good place for a one-line definition, so that the glossary travels with the examples that use it.' },
          ],
        },
        {
          title: 'Synonyms multiply step definitions',
          body: [
            'Here are three examples of one rule, written on three different days by three people. Each is reasonable English. Run it.',
            { run: g`Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    Example: A kettle goes to the electrical bench
      When Lena reserves a slot for a kettle
      Then Lena's kettle booking is at 10:00

    Example: A jacket goes to the textiles bench
      When Tom makes an appointment for a jacket
      Then Tom's jacket booking is at 10:00
`, name: 'features/booking.feature', exits: 1 },
            'Only the first example ran. The other two stop at their first step, which no definition matches, and behave prints a snippet for each. To make the file pass as written, somebody has to write two more step definitions, each doing exactly what `books a slot for a` already does.',
            'That is the cost, and it grows. Each synonym is another function to keep in step with the first: when booking starts to record its refusals differently, three definitions need the change, and the one somebody forgets is the one that passes when it should fail. Each synonym is also a question for every reader: does "reserves" mean something "books" does not? A reader who knows the glossary will assume it must, or why would it be there?',
            { pitfall: 'The tempting fix is one pattern that accepts every phrasing, such as a regular expression with `(?:books|reserves)`. The file passes and keeps both words, so the vocabulary keeps growing and the reader\'s question stays. Lesson 15 covers the matchers; whichever you use, fix the words in the feature, not the pattern.' },
            'The reverse problem is one word for two ideas. To the café, a **session** is a Saturday opening, 10:00 to 13:00. To a web developer, a session is a signed-in browser. "Given Sam has a session" means nothing to Noor, and it means two different things to the people who build the system. The glossary protects the café\'s meaning; the developers\' meaning belongs in step definitions and below, where the café\'s words do not reach.',
            { compare: 'Two pytest fixtures called `customer` and `visitor` that build the same object will drift apart, and every new test has to pick one. The cure is the same in both places: one name for one idea, used everywhere.' },
          ],
        },
        {
          title: 'The step catalogue is an interface',
          body: [
            'Every feature in Parts 1 to 3 has used the same file of step definitions, the café\'s **step catalogue**. You have not needed to read its Python, because each challenge listed the steps you could use. On a real project nobody hands you that list. You read the catalogue yourself, before writing, the way you read a module\'s functions before calling them.',
            'behave can print it. `--steps-catalog` lists every step definition it has loaded, with the file and line where it is defined and its docstring, and runs nothing. Here is a small catalogue: the café\'s steps for the day of the session, copied from the real one.',
            { run: g`=== features/walk_ins.feature ===
Feature: Walk-ins

  Rule: Checked-in booked visitors go before walk-ins

    Example: A booked visitor goes before a walk-in who came earlier
      Given Sam has booked the 10:30 slot for a lamp
      And Tom has arrived without a booking with a kettle
      When Sam checks in
      Then Sam is seen before Tom
=== features/steps/day_steps.py ===
"""The day of the session: part of the café's step catalogue."""

from behave import given, then, when

from cafe import BENCHES, Refused


def _refusal(context, action):
    """Run an action; remember the refusal (or None) for a Then to check."""
    try:
        action()
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@given("{visitor} has booked the {slot} slot for a {item}")
def step_has_booked_slot(context, visitor, slot, item):
    context.cafe.book(visitor, item, slot)


@given("{visitor} has checked in")
def step_has_checked_in(context, visitor):
    context.cafe.check_in(visitor)


@given("{visitor} has arrived without a booking with a {item}")
def step_has_walked_in(context, visitor, item):
    context.cafe.arrive(visitor, item)


@when("{visitor} checks in")
def step_checks_in(context, visitor):
    _refusal(context, lambda: context.cafe.check_in(visitor))


@when("{visitor} arrives without a booking with a {item}")
def step_walks_in(context, visitor, item):
    _refusal(context, lambda: context.cafe.arrive(visitor, item))


@then("{visitor} is a no-show")
def step_is_no_show(context, visitor):
    statuses = context.cafe.statuses(visitor)
    assert "no-show" in statuses, f"{visitor}'s bookings are {statuses}"


@then("the {bench} bench sees {order}")
def step_bench_sees(context, bench, order):
    """The visitors in the order they are seen, as "Sam, then Lena, then Tom"."""
    expected = [name.strip() for name in order.split(", then ")]
    seen = context.cafe.seen_order(bench)
    assert seen == expected, f"the {bench} bench sees {', then '.join(seen) or 'nobody'}"


@then("{visitor} is seen before {other}")
def step_seen_before(context, visitor, other):
    bench_orders = [context.cafe.seen_order(bench) for bench in BENCHES]
    order = next((names for names in bench_orders if visitor in names and other in names), None)
    assert order is not None, f"{visitor} and {other} are not both seen at one bench"
    assert order.index(visitor) < order.index(other), f"{other} is seen before {visitor}"
`, project: 'bare', args: ['--steps-catalog'], expect: `Given {visitor} has booked the {slot} slot for a {item}
  Location: features/steps/day_steps.py:17

Given {visitor} has checked in
  Location: features/steps/day_steps.py:22

Given {visitor} has arrived without a booking with a {item}
  Location: features/steps/day_steps.py:27

When {visitor} checks in
  Location: features/steps/day_steps.py:32

When {visitor} arrives without a booking with a {item}
  Location: features/steps/day_steps.py:37

Then {visitor} is a no-show
  Location: features/steps/day_steps.py:42

Then the {bench} bench sees {order}
  Location: features/steps/day_steps.py:48
    The visitors in the order they are seen, as "Sam, then Lena, then Tom".

Then {visitor} is seen before {other}
  Location: features/steps/day_steps.py:56


` },
            'The list is grouped by keyword, `Given` first, and a docstring is shown under its step. That is the reason to give every step definition a one-line docstring when the pattern alone cannot say what the step expects, as with the order "Sam, then Lena, then Tom".',
            'Read the patterns as a language, because that is what they are. A good catalogue has three properties:',
            { list: [
              '**Small.** The café\'s catalogue covers the whole rule book from R1 to R10 in fifty-nine steps. Each one says one thing, so it can be used in many examples.',
              '**Composable.** A `Given` sets up a state that any `When` can act on. "Sam has booked the 10:30 slot for a lamp" works before a check-in, a cancellation, a move or a no-show, because it states a fact and assumes nothing about what comes next.',
              '**One grammar.** The visitor comes first, by name. Benches are "the electrical bench". Items take "a": "a slot for a lamp". Context is in the perfect tense ("has booked", "has arrived", "has checked in") and the event in the present ("books", "arrives", "checks in"). Learn the pattern once and you can guess a step before you look it up.',
            ] },
            { table: { head: ['Context (`Given`)', 'Event (`When`)'], rows: [
              ['`{visitor} has booked a slot for a {item}`', '`{visitor} books a slot for a {item}`'],
              ['`{visitor} has cancelled the {item} booking`', '`{visitor} cancels the {item} booking`'],
              ['`{visitor} has checked in`', '`{visitor} checks in`'],
              ['`{visitor} has arrived without a booking with a {item}`', '`{visitor} arrives without a booking with a {item}`'],
              ['`{visitor} is on the waiting list for the {bench} bench`', '`{visitor} joins the waiting list for the {bench} bench`'],
            ] } },
            'The pairs are not duplication. In the cell above, the `Given` calls the café and lets a refusal fail the step, because the world an example starts from must exist. The `When` records a refusal for a `Then` to check, because a refusal may be the outcome under test. Lesson 5 explains why behave treats them as different steps even when the words are close.',
            'When the catalogue lacks a step, the first question is whether an existing step already says it in other words. Only when none does is a new step needed, and then it is a change to the vocabulary: something to agree with the people who read the features, not something to slip in with the next pull request.',
            { compare: '`pytest --fixtures` lists the fixtures a test can ask for, with their docstrings. `behave --steps-catalog` is the same idea for steps.' },
            { native: 'On your own project, `uv run behave --steps-catalog` prints the same list for every step definition in `features/steps/`. Run it before writing a new feature, and search it for the verb you are about to use.' },
          ],
        },
        {
          title: 'Actors: named people',
          body: [
            'Look at who appears in the café\'s features: Sam, Lena, Tom, Noor, Ade, Jo. Never "the user". Each name stands for a person with a role, and the role comes with defaults the reader fills in without being told.',
            { table: { head: ['Name', 'Role', 'In this course'], rows: [
              ['Sam', 'Visitor', 'Usually brings a broken lamp and books ahead'],
              ['Lena', 'Visitor', 'A second visitor, for examples where two people want the same slot or place'],
              ['Tom', 'Visitor', 'A third visitor, often a walk-in'],
              ['Noor', 'Coordinator', 'Owns the rule book and answers the questions'],
              ['Ade', 'Repairer', 'Runs the electrical bench and records its results'],
              ['Jo', 'Door volunteer', 'Holds the door list on the day'],
            ] } },
            'Names do two jobs. They tell people apart: an example about who is seen first needs two visitors, and "Sam is seen before Tom" cannot be misread. And they carry a role: "Ade records Sam\'s lamp as fixed" tells you that the repairer at the electrical bench recorded the result, where "the user records the lamp as fixed" leaves you wondering whether Sam marked their own repair.',
            'Unnamed actors cause a quieter problem too. The catalogue\'s `{visitor}` field matches any text, so it accepts "a visitor" and "the visitor" as names. To the café they are two different people. Run this:',
            { run: g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given a visitor has booked a slot for a lamp
      And the visitor has booked a slot for a kettle
      When the visitor books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`, name: 'features/booking.feature', exits: 1 },
            '"A visitor" booked the lamp, and "the visitor" booked the kettle and then the toaster, so the café saw two people holding one booking and two, and refused nobody. The step definitions did exactly what the words said. Write "Sam" three times and the example passes.',
            { pitfall: '"The user", "a customer" and "someone" all match `{visitor}`, so the catalogue will not stop you. It runs them as visitors with odd names, and an example that mixes "a visitor" with "the visitor" checks something other than what you meant. Lesson 16 builds a `{visitor}` field that returns the same visitor each time a name is used; it still cannot tell that two names were meant to be one person.' },
            'A name is not the place for data the rule depends on. Sam brings a lamp in most of this course\'s examples, but every example still says "a lamp" where the lamp matters. A reader must not need to know Sam to read an example: the name is a convenience, and the data is in the steps.',
            'Sometimes a name is there only for the reader. The café checks nothing about who records a result, so the catalogue\'s step ignores the repairer\'s name:',
            { code: g`@when("{repairer} records {visitor}'s {item} as {result}")
def step_records(context, repairer, visitor, item, result):
    _refusal(context, lambda: context.cafe.record_result(visitor, item, result))`, name: 'features/steps/cafe_steps.py' },
            'The `{repairer}` field is still worth having. Noor reading "Ade records Sam\'s lamp as fixed" knows who did what, and if the café one day checks that only the bench\'s repairer may record its results, the step already has the name it needs.',
          ],
        },
        {
          title: 'Data that is real and essential',
          body: [
            'Lesson 12\'s BRIEF checklist asks for **real data** and only **essential** detail. For a vocabulary, that means every value in a step should be one the rule cares about, and one the café really has.',
            'Which item is in an example is often the whole point. A lamp goes to the electrical bench and the café counts it as mains-powered. A radio also goes to the electrical bench, but the café\'s list does not count it as mains-powered. R9 says that a mains-powered item must pass a safety test before it is recorded as fixed, so these two examples differ only in the item, and they have opposite outcomes:',
            { run: g`Feature: Recording a result

  Rule: A mains-powered item must pass a safety test before it is recorded as fixed

    Example: A lamp is not fixed without the safety test
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as fixed
      Then the result is refused because the lamp has not passed the safety test

    Example: A radio needs no safety test
      Given Sam has booked a slot for a radio
      When Ade records Sam's radio as fixed
      Then Sam's radio is recorded as fixed
`, name: 'features/results.feature', expect: `Feature: Recording a result

  Rule: A mains-powered item must pass a safety test before it is recorded as fixed

    Example: A lamp is not fixed without the safety test
      Given Sam has booked a slot for a lamp ... passed
      When Ade records Sam's lamp as fixed ... passed
      Then the result is refused because the lamp has not passed the safety test ... passed

    Example: A radio needs no safety test
      Given Sam has booked a slot for a radio ... passed
      When Ade records Sam's radio as fixed ... passed
      Then Sam's radio is recorded as fixed ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
6 steps passed, 0 failed, 0 skipped
` },
            'Swap "lamp" for "radio" in the first example and it stops illustrating the rule. That is what essential means: change the value and the example changes.',
            'Incidental data is the opposite: values the rule does not depend on, which the reader still has to read and wonder about. Every step in this example is in the catalogue, and every value is real:',
            { code: g`Example: A third booking is refused
  Given it is 9 days before the session at 14:15
  And Sam has booked the 10:30 slot for a lamp
  And Sam has booked the 11:00 slot for a kettle
  When Sam books the 12:30 slot for a toaster
  Then the booking is refused because the booking limit is reached`, lang: 'gherkin', name: 'Smell: incidental data' },
            'Only "two bookings, then a third" matters to R2. The date, the time of day and the three slots invite questions nobody needs to ask: does the limit depend on when Sam books? Would 12:00 have been different? The repair is to say less:',
            { code: g`Example: A third booking is refused
  Given Sam has booked a slot for a lamp
  And Sam has booked a slot for a kettle
  When Sam books a slot for a toaster
  Then the booking is refused because the booking limit is reached`, lang: 'gherkin', name: 'After: only what R2 depends on' },
            'The same value can be incidental in one example and essential in another. In an example about R4, which lets a visitor cancel up to 2 hours before the slot, "the 12:00 slot" and "it is 10:00 on the day of the session" are the boundary itself.',
            '**Real** means values the café actually has: lamps, kettles and jackets, slots at 10:00 and 10:30, visitors with names. "item1", "Visitor A" and "foo" are placeholders, and every reader has to translate them. The catalogue keeps incidental people out of sight instead: "the electrical bench is full" books every slot for visitors that no example names, because no example needs to.',
          ],
        },
        {
          title: 'Parameter or new step',
          body: [
            'Every pattern in the catalogue decides what may vary. `{visitor} holds {count:d} bookings` takes the count as a parameter: there is no separate step for two bookings and for three. One step with a number beats five steps with five numbers, because the number is data the rule cares about and the step does the same thing whatever it is.',
            'The catalogue also has `{visitor} holds 1 booking` and `{visitor} holds no bookings`, because "Sam holds 1 bookings" reads badly. Those are not synonyms in the sense of section 2. They say one thing in the only grammatical way, and each calls the same function underneath:',
            { code: g`@then("{visitor} holds {count:d} bookings")
def step_holds(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)}: {[b.item for b in held]}"


@then("{visitor} holds 1 booking")
def step_holds_one(context, visitor):
    step_holds(context, visitor, 1)


@then("{visitor} holds no bookings")
def step_holds_none(context, visitor):
    step_holds(context, visitor, 0)`, name: 'features/steps/cafe_steps.py' },
            'Push parameters too far and you reach the opposite problem: a **generic step** that can say anything, and so says nothing.',
            { code: genericFeature, lang: 'gherkin', name: 'Smell: generic steps' },
            'Every word that matters is in quotes, and the sentence around it is the same whatever the example is about. Noor has to decode `"Sam" performs "cancel" on "lamp"` into "Sam cancels the lamp booking" before she can say whether the example is right. Behind the steps, the definitions have become an interpreter:',
            { code: g`@given('the "{setting}" is set to "{value}"')
def step_setting(context, setting, value):
    if setting == "clock":
        hour, minute = map(int, value.split(":"))
        context.cafe.clock.set(datetime.combine(SESSION_DATE, time(hour, minute)))
    else:
        raise NotImplementedError(setting)


@when('"{actor}" performs "{action}" on "{thing}"')
def step_performs(context, actor, action, thing):
    try:
        getattr(context.cafe, action)(actor, thing)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)`, name: 'features/steps/generic_steps.py' },
            '`getattr(context.cafe, action)` lets a feature call any method of the café by name, including ones no rule mentions. The setting step is an `if` waiting for more branches. And the `Then` reads a stored field, `status`, which no visitor ever sees. In the café\'s words the same examples need no quotes at all:',
            { code: cancelFeature, lang: 'gherkin', name: 'After: the café\'s words' },
            'A test for any parameter: does the step definition do the same thing whatever value arrives? `the {action} is refused because {reason}` passes the test. Whether the action is a booking, a cancellation or a result, it checks the last refusal. A step whose definition needs an `if` on its parameter to decide what to do is several steps sharing one pattern, and each deserves its own words.',
            { table: { head: ['What varies', 'Use'], rows: [
              ['A count, an item, a visitor, a slot, a time', 'A parameter. The rule cares about the value, and the step does the same thing for each'],
              ['What happens: book, cancel, move, check in', 'A separate step for each. They are different events, with different rules and different arguments'],
              ['Which field, which setting, which kind of thing', 'Neither. A step about a field is about storage. Say what a person would see'],
            ] } },
          ],
        },
        {
          title: 'Words that leak the implementation',
          body: [
            'The last check is for words that come from the code rather than from the café. They creep in because the person formulating the examples is usually a developer who knows how the system is built. Each one ties the feature to a design that could change without any rule changing.',
            { table: { head: ['Leaks', 'Comes from', 'The café would say'], rows: [
              ['the bookings table has 2 rows', 'the database', 'Sam holds 2 bookings'],
              ['Sam clicks "Book" on the booking page', 'the form', 'Sam books a slot for a lamp'],
              ['the status field is "no_show"', 'a column and its values', 'Sam is a no-show'],
              ['an offer record is created for Lena', 'the data model', 'Lena is offered the 10:00 slot'],
              ['the response says "ok": false', 'the JSON interface', 'the booking is refused because the 10:30 slot is taken'],
              ['an email is queued for Sam', 'the messaging code', 'Sam receives this confirmation:'],
            ] } },
            'Two questions find them. Would Noor use this word? And would the wording change if the café went back to taking bookings by phone? Lesson 11 asked the second question about whole steps; here it applies word by word.',
            { pitfall: 'Some words belong to both worlds. "Record" is a database word, and also what Ade does with a result: "Ade records Sam\'s lamp as fixed" is the café speaking. "Status" is in R10, which says the door list shows each visitor\'s status; "the status field is no_show" is not, because it names a column and a stored value. The glossary decides: if the café uses the word, it stays, with the café\'s meaning.' },
            'A vocabulary built this way is small, and it grows slowly, by agreement. That is the point. New examples get cheaper as it matures, because most of them need no new steps at all. The second challenge asks for three examples of a rule you have not written before, from the catalogue alone.',
          ],
        },
      ],
      takeaways: [
        'One word for each idea, from the glossary. A synonym is a second word every reader must interpret and a second step definition to keep in step.',
        'The step catalogue is an interface: small, composable, with one grammar. Read it with `behave --steps-catalog` before you write.',
        'Name people from the cast. `{visitor}` accepts "a visitor" and "the visitor" as two different people.',
        'Every value in a step should be real and essential: change it and the example changes.',
        'A parameter is right when the step does the same thing whatever the value. A step that needs an `if` on its parameter is several steps.',
        'Words from the code, such as rows, fields, records and responses, tie a feature to a design that can change while the rules stay the same.',
      ],
      quiz: [
        {
          q: 'Sam has a claim on the 10:30 slot at the electrical bench, for a lamp. In the café\'s words, what is that claim?',
          options: [
            { t: 'A booking', ok: true, why: 'The glossary: a booking is a visitor\'s claim on one slot for one item.' },
            { t: 'A slot', why: 'The slot is the 30-minute period at the bench. It exists whether or not anyone books it; the booking is Sam\'s claim on it.' },
            { t: 'An appointment', why: 'The café\'s features never use it, because it blurs the slot and the booking. A step that says it matches nothing in the catalogue.' },
            { t: 'A reservation', why: 'A synonym. It would need its own step definitions, and a reader would wonder how it differs from a booking.' },
          ],
        },
        {
          q: 'Three examples say "Sam books a slot for a lamp", "Lena reserves a slot for a kettle" and "Tom makes an appointment for a jacket". With behave\'s default matcher, how many step definitions do those three steps need?',
          options: [
            { t: 'Three', ok: true, why: 'Each phrasing is different text, and behave matches text against patterns. Captured fields such as `{visitor}` vary the values, not the verbs.' },
            { t: 'One, because they mean the same thing', why: 'behave does not know what words mean. It matches the text against each pattern, and "reserves" is not "books".' },
            { t: 'One, if the visitor and the item are captured', why: 'Capturing `{visitor}` and `{item}` lets one definition serve every visitor and item. The verbs between them still have to match.' },
          ],
        },
        {
          q: 'Which of these steps is too generic?',
          options: [
            { t: '`When "Sam" performs "cancel" on "lamp"`', ok: true, why: 'The step could say anything, so it says nothing. The event is a quoted value, and its definition has to look up a method by name.' },
            { t: '`When Sam cancels the lamp booking`', why: 'The event is in the words, in the café\'s vocabulary. Sam and the lamp are values; cancelling is the step.' },
            { t: '`Then the cancellation is refused because it is too late to cancel`', why: 'It has parameters, but its definition does the same thing for each: it checks the last refusal and its reason.' },
            { t: '`Then the electrical bench has 4 free slots`', why: 'The bench and the count are values the rule cares about, and the step does the same thing for any of them.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these steps use words that leak the implementation?',
          options: [
            { t: '`Then the bookings table has a row for Sam`', ok: true, why: 'A table and its rows are storage. Sam holding a booking, or the door list, is what a person sees.' },
            { t: '`When Sam submits the booking form`', ok: true, why: 'The form is one interface. The café would say "Sam books a slot for a lamp", which survives a change of form.' },
            { t: '`Then the no_show flag is true for Sam`', ok: true, why: 'A flag and a stored value. The glossary\'s words are "Sam is a no-show".' },
            { t: '`When Ade records Sam\'s lamp as fixed`', why: 'Recording a result is what a repairer does. The word is the café\'s, with the café\'s meaning.' },
            { t: '`Given it is 10:00 on the day of the session`', why: 'A session is the glossary\'s word for a Saturday opening, not a login.' },
            { t: '`Then the door list shows each visitor\'s status`', why: 'R10 itself says the door list shows each visitor\'s status. Here "status" is the café\'s word.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'Which detail in this example is essential to it?',
          code: g`Example: The limit covers every bench
  Given Sam has booked the 10:30 slot for a lamp
  And Sam has booked the 11:00 slot for a jacket
  When Sam books a slot for a bike
  Then the booking is refused because the booking limit is reached`,
          lang: 'gherkin',
          options: [
            { t: 'The lamp, the jacket and the bike are at three different benches', ok: true, why: 'That is what the example\'s name claims: the limit counts bookings at every bench. Put all three items at one bench and it says something else.' },
            { t: 'The 10:30 and 11:00 slots', why: 'Incidental. The limit does not depend on when the bookings are; "a slot for a lamp" says as much.' },
            { t: 'That the visitor is called Sam', why: 'Any named visitor would do. The name keeps the example concrete and the three bookings together, but the rule does not depend on it.' },
          ],
        },
        {
          q: 'A feature needs "the electrical bench has 4 free slots" and "the textiles bench has 2 free slots". How should the catalogue express them?',
          options: [
            { t: 'One step: `the {bench} bench has {count:d} free slots`', ok: true, why: 'The bench and the count are data the rule cares about, and the step does the same thing for any of them.' },
            { t: 'Two steps, one for each bench, because a specific step reads more clearly', why: 'The two steps would read exactly as the one does, and there would be two definitions to keep in step.' },
            { t: 'One step, `the "{thing}" has "{value}"`, so that it serves any count', why: 'That is a generic step. Its definition has to work out what "thing" means, and the reader has to decode the quotes.' },
          ],
        },
        {
          q: 'Someone proposes replacing "Sam cancels the lamp booking" and "Sam moves the lamp booking to 11:30" with one step, `{visitor} {action} the {item} booking`, to shrink the catalogue. What do you say?',
          options: [
            { t: 'Keep two steps: they are different events, and one definition would need an `if` on the action to decide what to do', ok: true, why: 'A parameter should vary the data, not what the step does. Cancelling and moving have different rules and a move needs a slot.' },
            { t: 'Merge them: fewer patterns make a smaller catalogue', why: 'Small means few ideas, each clearly worded. One pattern hiding two events is still two ideas, and harder to read.' },
            { t: 'Merge them, and add the slot as an optional parameter', why: 'Optional parts make a pattern that matches more text than anyone meant, and a definition that branches on what it received.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'one-word-per-idea',
          title: 'One word per idea',
          level: 'warm-up',
          kind: 'fix',
          file: 'features/booking.feature',
          prompt: [
            'Four steps in this feature use words that are not in the café\'s glossary, and the catalogue, which speaks only the glossary\'s words, does not define them. Run the tests to see which. Replace each with the glossary\'s word so that every step matches a catalogue step. Keep the examples, their names and their rules.',
            'These are the catalogue steps the feature needs:',
            { text: bookingSteps },
          ],
          starter: g`Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam reserves a slot for a lamp
      Then Sam's lamp booking is at 10:00

    Example: A full bench refuses the booking
      Given the electrical bench is fully booked
      When Sam books a slot for a lamp
      Then the booking is refused because the electrical bench is full

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked an appointment for a kettle
      When Sam books a slot for a toaster
      Then the booking is declined because the booking limit is reached
`,
          solution: g`Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    Example: A full bench refuses the booking
      Given the electrical bench is full
      When Sam books a slot for a lamp
      Then the booking is refused because the electrical bench is full

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`,
          hints: [
            'The console marks each step that matches no definition as undefined. There are four, one in each place a synonym crept in.',
            'Compare each undefined step with the list: "reserves" is "books", "fully booked" is "full", "an appointment" is "a slot", "declined" is "refused".',
            'The four lines should read `When Sam books a slot for a lamp`, `Given the electrical bench is full`, `And Sam has booked a slot for a kettle` and `Then the booking is refused because the booking limit is reached`.',
          ],
          tests: [
            { label: 'Every example passes, every step defined', body: g`must_run()` },
            { label: 'Only the glossary\'s words', body: g`found = banned(["reserves", "reserve", "appointment", "declined", "fully booked"])
assert not found, f"these words are not the glossary's: {found}"` },
            { label: 'The examples and rules are unchanged', body: g`assert list(rules()) == ["A booking takes one free slot on the bench that repairs the item", "A visitor holds at most 2 bookings in one session"], f"keep both rules as they were; the file has {list(rules())}"
assert [s.name for s in scenarios()] == ["A lamp goes to the electrical bench", "A full bench refuses the booking", "A third booking is refused"], "keep the three examples and their names"` },
            { label: 'They still catch a café that ignores the bench and one that allows three bookings', body: g`must_catch("any-bench")
must_catch("limit-3")` },
          ],
        },
        {
          id: 'no-new-steps',
          title: 'Three examples, no new steps',
          level: 'core',
          file: 'features/walk_ins.feature',
          prompt: [
            'R7 is about the day itself: **walk-ins are seen in arrival order in free or released slots, and a checked-in booked visitor goes before any walk-in.** Nobody has written examples for it yet. Write three under the rule, using only steps the catalogue already has:',
            { list: [
              'A booked visitor who checks in goes before a walk-in who arrived earlier.',
              'Two walk-ins are seen in the order they arrived.',
              'A walk-in at a full bench is seen in the slot a no-show released.',
            ] },
            'Each example has exactly one `When`. These catalogue steps are enough:',
            { text: walkInSteps },
          ],
          starter: g`Feature: Walk-ins

  Rule: Walk-ins are seen in arrival order in free or released slots, after checked-in booked visitors
`,
          solution: g`Feature: Walk-ins

  Rule: Walk-ins are seen in arrival order in free or released slots, after checked-in booked visitors

    Example: A booked visitor goes before a walk-in who came earlier
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:00 on the day of the session
      And Tom has arrived without a booking with a kettle
      When Sam checks in
      Then Sam is seen before Tom

    Example: Walk-ins are seen in the order they arrive
      Given it is 10:00 on the day of the session
      And Tom has arrived without a booking with a kettle
      When Lena arrives without a booking with a toaster
      Then the electrical bench sees Tom, then Lena

    Example: A walk-in takes the slot a no-show released
      Given the electrical bench is full
      And it is 10:00 on the day of the session
      And Tom has arrived without a booking with a kettle
      When the clock reaches 10:10
      Then the electrical bench sees Tom
`,
          solutionNote: 'The third example relies on R6: ten minutes after 10:00, the visitor booked into the 10:00 slot is a no-show and the slot is released. Notice that the arrival order in the second example is not alphabetical. If Lena had arrived first, a café that sorted walk-ins by name would give the same order, and the example would not tell the two apart.',
          hints: [
            'Book before you move the clock: the catalogue\'s booking steps refuse once booking has closed, so put "has booked" steps before "it is 10:00 on the day of the session".',
            'In the first example, Tom arrives (a `Given`), then Sam checks in (the `When`). In the second, the first walk-in is a `Given` and the second arrives in the `When`. In the third, "the electrical bench is full", Tom arrives, and the `When` is the clock reaching 10:10.',
            'Choose the second example\'s walk-ins so that the one who arrives first comes later in the alphabet: "Tom, then Lena", not "Lena, then Tom".',
          ],
          tests: [
            { label: 'Every example passes, every step defined', body: g`must_run(message="no examples yet, or one fails: " + run().why())` },
            { label: 'Three or more examples under the rule, each with one When', body: g`examples = list(rules().values())
assert examples and len(examples[0]) >= 3, "write at least three examples under the Rule"
for item in scenarios():
    assert len(item.actions()) == 1, f"“{item.name}” has {len(item.actions())} When steps; give each example exactly one"` },
            { label: 'It catches a café that sees walk-ins before booked visitors', body: g`must_catch("walk-ins-first")` },
            { label: 'It catches a café that sees walk-ins in order of name', body: g`must_catch("walk-ins-by-name", message="Every example still passes when walk-ins are seen in order of name. Do your walk-ins arrive in alphabetical order? Make the first to arrive come later in the alphabet.")` },
            { label: 'It catches a café that keeps a no-show\'s slot', body: g`must_catch("no-show-keeps-slot", message="Every example still passes when a no-show's slot is kept. Show a walk-in at a full bench being seen once a booked visitor is ten minutes late.")` },
          ],
        },
        {
          id: 'name-the-actors',
          title: 'Name the actors',
          level: 'core',
          kind: 'fix',
          file: 'features/day.feature',
          prompt: [
            'Nobody in this feature has a name. Two of its examples fail, because `{visitor}` treats every wording as a different person: "a visitor" and "the visitor" are two people to the café, and so are "another visitor" and "the walk-in". The third passes, but you cannot tell who recorded the result. Give every person a name from the café\'s cast: Sam, Lena and Tom are visitors, and Ade runs the electrical bench.',
            'Change only the people. The steps, apart from the names in them, stay as they are.',
          ],
          starter: g`Feature: The day of the session

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given a visitor has booked a slot for a lamp
      And the visitor has booked a slot for a kettle
      When the visitor books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Rule: Checked-in booked visitors go before walk-ins

    Example: A booked visitor goes before a walk-in who came earlier
      Given a visitor has booked the 10:30 slot for a lamp
      And it is 10:00 on the day of the session
      And another visitor has arrived without a booking with a kettle
      When the booked visitor checks in
      Then the booked visitor is seen before the walk-in

  Rule: A mains-powered item must pass a safety test before it is recorded as fixed

    Example: Not fixed without the safety test
      Given the user has booked a slot for a lamp
      When the repairer records the user's lamp as fixed
      Then the result is refused because the lamp has not passed the safety test
`,
          solution: g`Feature: The day of the session

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Rule: Checked-in booked visitors go before walk-ins

    Example: A booked visitor goes before a walk-in who came earlier
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:00 on the day of the session
      And Tom has arrived without a booking with a kettle
      When Sam checks in
      Then Sam is seen before Tom

  Rule: A mains-powered item must pass a safety test before it is recorded as fixed

    Example: Not fixed without the safety test
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as fixed
      Then the result is refused because the lamp has not passed the safety test
`,
          hints: [
            'In each example, decide how many people there really are. The first has one visitor; the second has two; the third has a visitor and a repairer.',
            'Use one name for one person, every time they appear: "the visitor" and "the booked visitor" in the first two examples are both the person who booked.',
            'Sam books in the first example; Sam books and checks in, and Tom walks in, in the second; Sam books and Ade records in the third.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'Nobody is unnamed', body: g`import re
nameless = ["visitor", "user", "repairer", "walk-in", "someone", "customer"]
for step in steps():
    found = [word for word in nameless if re.search(rf"(?<![a-z-]){word}(?![a-z-])", step.text.lower())]
    assert not found, f"“{step.text}” still says {found[0]!r}: give the person a name"` },
            { label: 'The people are from the café\'s cast', body: g`cast = {"Sam", "Lena", "Tom", "Ade", "Noor", "Jo"}
for step in steps():
    first = step.text.split()[0]
    if first[0].isupper():
        name = first.removesuffix("'s")
        assert name in cast, f"“{step.text}” starts with {name!r}; use the café's people: Sam, Lena, Tom, Ade"
recorder = [step.text for step in steps() if " records " in step.text]
assert recorder and recorder[0].startswith("Ade "), "Ade runs the electrical bench, so Ade records the lamp's result"` },
            { label: 'The examples still catch a café that allows three bookings and one that sees walk-ins first', body: g`must_catch("limit-3")
must_catch("walk-ins-first")` },
          ],
        },
        {
          id: 'too-generic',
          title: 'Too generic to read',
          level: 'stretch',
          kind: 'fix',
          file: 'features/cancelling.feature',
          prompt: [
            'A previous developer wrote generic steps that can say anything, and this feature uses them. It passes, but Noor cannot read it. Rewrite both examples in the café\'s words, using catalogue steps, so that no step contains a quoted value. `generic_steps.py` stays in the project for older features, so you cannot change it.',
            'The `Then` steps read a stored field. Replace them with outcomes a person could see: whether Sam still holds the booking, or the reason the cancellation was refused.',
            { text: cancelSteps },
          ],
          starter: `=== features/cancelling.feature ===\n${genericFeature}=== features/steps/generic_steps.py (read-only) ===\n${genericStepsFile}`,
          solution: `=== features/cancelling.feature ===\n${cancelFeature}=== features/steps/generic_steps.py (read-only) ===\n${genericStepsFile}`,
          hints: [
            'Translate each generic step into the sentence Noor would say: a booking at 12:00, the clock at 10:00 on the day, Sam cancelling the lamp booking.',
            'The table of bookings becomes `Given Sam has booked the 12:00 slot for a lamp`, and the clock becomes `And it is 10:00 on the day of the session`.',
            'For the outcomes, use `Then Sam holds no bookings` in the first example and `Then the cancellation is refused because it is too late to cancel` in the second.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'No step uses a quoted value', body: g`for step in steps():
    assert '"' not in step.text, f"“{step.text}” still uses a generic step; say it in the café's words"
    assert step.table is None, f"“{step.text}” has a table; one booking reads better as a sentence"` },
            { label: 'Two examples, each with one When, under the rule', body: g`owned = list(rules().values())
assert len(owned) == 1 and len(owned[0]) == 2, "keep the two examples under the Rule"
for item in scenarios():
    assert len(item.actions()) == 1, f"“{item.name}” should have exactly one When"` },
            { label: 'They pin the deadline from both sides', body: g`must_catch("change-1h")
must_catch("change-3h")` },
          ],
        },
      ],
    },

    {
      id: 'reviewing-a-feature',
      title: 'Reviewing a feature file',
      category: part,
      minutes: 30,
      summary: 'Review a feature file in the right order: the rules, then the examples, then the wording, then the mechanics. The smells and their repairs, what to send back to the conversation instead of fixing, what a linter can take off your hands, and how to review Gherkin that an AI assistant wrote.',
      topics: ['Order of review', 'Smells and repairs', 'Missing examples', 'Linting', 'AI-written Gherkin'],
      sections: [
        {
          title: 'Review in order',
          body: [
            'A feature file is reviewed like code: in a pull request, by someone who did not write it. What makes the review useful is the order of the questions. Start with the ones only people can answer, and leave the ones a machine can answer for last.',
            { table: { head: ['Level', 'Questions', 'Who can answer', 'A typical finding'], rows: [
              ['1. Rules', 'Are these the rules that were agreed? Is each `Rule` one rule? Is one missing?', 'The people from the conversation: Noor, Ade, the developer', '"Nobody agreed that a visitor can wait at only one bench"'],
              ['2. Examples', 'Does each example illustrate its rule? Is there a counter-example, and both sides of each boundary? Does any example repeat another?', 'The author and the reviewer, with the rule book and the faulty cafés', '"Nothing shows an offer that is still open after 23 hours"'],
              ['3. Wording', 'The glossary\'s words, named people, one behaviour each, outcomes a person could see, nothing about the interface', 'Anyone who knows the house style', '"Queue is not in the glossary: waiting list"'],
              ['4. Mechanics', 'Does it parse? Is every step defined? Tags, layout, the number of steps', 'Mostly a machine', '"Six steps; the house limit is five"'],
            ] } },
            'The order saves work. Polishing the wording of an example that should not exist is wasted effort, and so is arguing about the name of a rule that turns out to be two rules. It also protects the review from its natural drift. Mechanics are easy to spot and easy to comment on, so a reviewer who starts there tends to finish there, having approved a file whose examples were never right.',
            'For levels 1 and 2 you need what the file came from: the rule book, the example map, or the people. A reviewer with only the feature file can check wording and mechanics and can ask about the rest, but cannot say whether the examples are the right ones.',
            { tip: 'Read the feature with the step definitions closed. If you cannot tell what an example means from the feature file alone, neither can Noor, and that is a finding.' },
          ],
        },
        {
          title: 'A catalogue of smells',
          body: [
            'Most findings at levels 2 to 4 are one of a small number of smells, each with a standard repair. Every one has come up earlier in the course. This table puts them in one place, with the lesson that covers each.',
            { table: { head: ['Smell', 'You see', 'Repair', 'Lesson'], rows: [
              ['An interface script', 'Clicks, pages, fields and buttons in the steps', 'Say what happens, in the café\'s words', '11'],
              ['Incidental detail', 'Data or steps the rule does not depend on', 'Delete them; the step definitions supply what the system needs', '11'],
              ['An outcome nobody could see', 'A `Then` about a table row or a stored field', 'Check what a person could observe: a booking, the door list, a message, a refusal', '5'],
              ['A `Given` that acts', 'Context built through the interface: "Sam opens the booking page"', 'State the fact: "Sam has booked a slot for a lamp"', '5'],
              ['Two behaviours', 'A second `When`, a `When` after a `Then`, "and" in the name', 'Split it, sharing context through `Given`, not by chaining', '12'],
              ['A conjunction step', '"Lena and Tom are on the waiting list"', 'One step for each fact', '12'],
              ['A name that says nothing', '"Scenario 1", "Waiting list test 2"', 'Name it for what is different about it', '6'],
              ['An example outside a rule', 'An `Example` directly under `Feature`', 'Put it under the `Rule` it illustrates', '6'],
              ['An overloaded background', 'Background steps that some examples do not need', 'Move them into the examples that need them', '6'],
              ['Examples that lean on each other', 'An example that passes only after another has run', 'Give each example its own `Given` steps', '6'],
              ['A missing counter-example or boundary', 'Only allowed cases, or only one side of a number', 'Add the other side if the rule settles it; otherwise ask (section 3)', '2 and 8'],
              ['A table used as a script', 'Rows of actions, or columns the rule does not use', 'One event, and only the columns that matter', '7'],
              ['A word outside the glossary', '"queue", "appointment", "customer"', 'The glossary\'s word', '13'],
              ['A nameless actor or a generic step', '"the user", "a visitor"; quoted placeholders for any action', 'A named person; a step in the café\'s words', '13'],
            ] } },
            'Two mechanical smells from lesson 4 belong on any checklist, because both pass silently: a colon after a step keyword turns the step into a description, and a `#` after a step becomes part of its text.',
            'Here is a file as a reviewer meets it, for R4: a visitor can cancel or move a booking up to 2 hours before its slot. Run it.',
            { run: g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Scenario 1
      Given Sam is logged in
      And Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then the bookings table has 0 rows

    Example: Moving and then cancelling
      Given Sam has booked the 10:00 slot for a lamp
      When Sam moves the lamp booking to 11:30
      Then Sam's lamp booking is at 11:30
      When Sam cancels the lamp booking
      Then Sam holds no bookings

    Example: Cancelling too late
      Given the user has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When the user cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
`, name: 'features/changing.feature', expect: `Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Scenario 1
      Given Sam is logged in ... passed
      And Sam has booked the 12:00 slot for a lamp ... passed
      And it is 10:00 on the day of the session ... passed
      When Sam cancels the lamp booking ... passed
      Then the bookings table has 0 rows ... passed

    Example: Moving and then cancelling
      Given Sam has booked the 10:00 slot for a lamp ... passed
      When Sam moves the lamp booking to 11:30 ... passed
      Then Sam's lamp booking is at 11:30 ... passed
      When Sam cancels the lamp booking ... passed
      Then Sam holds no bookings ... passed

    Example: Cancelling too late
      Given the user has booked the 12:00 slot for a lamp ... passed
      And it is 10:01 on the day of the session ... passed
      When the user cancels the lamp booking ... passed
      Then the cancellation is refused because it is too late to cancel ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
3 scenarios passed, 0 failed, 0 skipped
14 steps passed, 0 failed, 0 skipped
` },
            'Every example passes, and the file is full of findings. In review order:',
            { steps: [
              '**Rules.** One rule, and it is R4 as agreed. Nothing to say.',
              '**Examples.** The rule covers cancelling and moving, but only cancelling has an example on each side of the deadline. A move made too late has no example. R4 settles its outcome, so the author can add it. The cancellation in "Moving and then cancelling" repeats the first example, so it adds nothing.',
              '**Wording.** "Scenario 1" says nothing. "Sam is logged in" is the interface, and incidental. "The bookings table has 0 rows" is storage. "Moving and then cancelling" is two behaviours, and says so in its name. "The user" is nobody in particular.',
              '**Mechanics.** It parses, every step is defined, and no example has more than five steps.',
            ] },
            'With the findings repaired, every example illustrates one part of the rule, and the file says so in its names:',
            { run: g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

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
      Given Sam has booked the 10:00 slot for a lamp
      When Sam moves the lamp booking to 11:30
      Then Sam's lamp booking is at 11:30

    Example: Moving too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then the move is refused because it is too late to move it
`, name: 'features/changing.feature', expect: `Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp ... passed
      And it is 10:00 on the day of the session ... passed
      When Sam cancels the lamp booking ... passed
      Then Sam holds no bookings ... passed

    Example: Cancelling too late
      Given Sam has booked the 12:00 slot for a lamp ... passed
      And it is 10:01 on the day of the session ... passed
      When Sam cancels the lamp booking ... passed
      Then the cancellation is refused because it is too late to cancel ... passed

    Example: Moving to a free slot
      Given Sam has booked the 10:00 slot for a lamp ... passed
      When Sam moves the lamp booking to 11:30 ... passed
      Then Sam's lamp booking is at 11:30 ... passed

    Example: Moving too late
      Given Sam has booked the 12:00 slot for a lamp ... passed
      And it is 10:01 on the day of the session ... passed
      When Sam moves the lamp booking to 12:30 ... passed
      Then the move is refused because it is too late to move it ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
4 scenarios passed, 0 failed, 0 skipped
15 steps passed, 0 failed, 0 skipped
` },
            { pitfall: 'None of the findings above made the run fail. A green run says the examples are true; it says nothing about whether they are well chosen or well written. That is what review is for.' },
          ],
        },
        {
          title: 'A missing example is a question',
          body: [
            'At level 2 you will often find that an example is missing. The tempting response is to write it. Resist when the example needs a decision.',
            'Suppose a slot is freed when nobody is on the waiting list. Is it simply free again for anyone to book, or held back for walk-ins on the day? The café\'s code does something today, but whether that is right is Noor\'s decision. A reviewer who writes it down as an example turns a guess into a specification that looks agreed, and nobody will think to ask again. Lesson 2 said the same of red cards: a question is a result, and someone is named to answer it.',
            'So the finding goes back as a question, addressed to the people who can answer it:',
            { text: 'R5, the waiting list: no example covers a slot freed when nobody is waiting.\nIs it free for anyone to book straight away, or kept for walk-ins on the day?\nNoor to decide. I will add the example once we know.' },
            'Not every missing example needs a decision. When the rule already settles the outcome, the example is formulation, not discovery, and the author can add it: R5 gives the first visitor 24 hours, so "the offer is still open after 23 hours" records a decision already made. The test is simple. If you would have to guess the outcome, ask.',
            { pitfall: 'The opposite mistake is common too: a reviewer who rewrites the whole file in their own style. The author learns nothing, and the next review starts the same argument. Comment on each finding, suggest a repair, and let the author make it.' },
          ],
        },
        {
          title: 'Lint what a machine can check',
          body: [
            'Level 4 and parts of level 3 are mechanical. They are facts about the file that a program can establish, and a program should establish them before a person spends attention on the file. Lesson 10 showed the two views a program can read: the syntax tree, which keeps everything, line numbers included, and the pickles, which keep only what runs. A **linter** is a set of rules over those views.',
            'Here is a small one with two rules, one for each view. The feature it checks has a problem of each kind. Run it.',
            { run: g`=== review.py ===
"""Two review rules: one over the syntax tree, one over the pickles."""

import glob

from gherkin.parser import Parser
from gherkin.pickles.compiler import Compiler
from gherkin.stream.id_generator import IdGenerator


def check(path):
    with open(path, encoding="utf-8") as handle:
        document = Parser().parse(handle.read())
    document["uri"] = path
    feature = document.get("feature") or {}

    # The syntax tree keeps the structure: every example must sit under a Rule.
    for child in feature.get("children", []):
        if "scenario" in child:
            scenario = child["scenario"]
            line = scenario["location"]["line"]
            print(f"{path}:{line}: {scenario['name']!r} is not under a Rule")

    # The pickles keep what runs: every test case must check an outcome.
    for pickle in Compiler(IdGenerator()).compile(document):
        if not any(step.get("type") == "Outcome" for step in pickle["steps"]):
            print(f"{path}: {pickle['name']!r} checks no outcome")


for path in sorted(glob.glob("features/*.feature")):
    check(path)
=== features/offers.feature ===
Feature: Offers from the waiting list

  Example: Accepting an offer
    Given Lena has been offered the 10:00 slot at the electrical bench
    When Lena accepts the offer for a kettle
    Then Lena's kettle booking is at 10:00

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      And Lena is offered the 10:00 slot
`, command: 'python', project: false, expect: `features/offers.feature:3: 'Accepting an offer' is not under a Rule
features/offers.feature: 'An offer is still open after 23 hours' checks no outcome
` },
            'The first rule needs the structure, so it reads the syntax tree: an `Example` that is a direct child of the feature is not under a `Rule`. The second needs to know what each step does, so it reads the pickles. The last step of the second example was meant as an outcome, but it follows a `When` with `And`, so it compiles to an action, and the test case checks nothing. Reading the text, a reviewer could easily miss it. Here is the file with both findings repaired:',
            { code: g`Feature: Offers from the waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: Accepting an offer
      Given Lena has been offered the 10:00 slot at the electrical bench
      When Lena accepts the offer for a kettle
      Then Lena's kettle booking is at 10:00

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      Then Lena is offered the 10:00 slot`, lang: 'gherkin', name: 'After: both findings repaired' },
            { table: { head: ['A linter can check', 'Only people can judge'], rows: [
              ['Words from a banned list', 'Whether the rule is the one that was agreed'],
              ['The number of steps, and one `When` in each example', 'Whether the examples are the right ones'],
              ['An example outside a `Rule`, a test case with no outcome', 'Whether a name says what is different'],
              ['Names such as "Test 2", tags outside an agreed list', 'Whether a missing example needs a decision'],
            ] } },
            'Treat each finding as a question, not a verdict. A limit of five steps is a house rule, and some examples need six. The R5 example in which the first visitor on the list is offered the slot needs a booking to cancel, a full bench, two visitors on the list and the cancellation itself before anything can be checked. A linter that cannot be overruled teaches people to game it; one whose findings a reviewer can accept or dismiss keeps the judgement with people.',
            { compare: 'It is the same division of labour as in Python code: a linter catches style and simple mistakes, so that review can spend its time on design. The difference is that a feature file\'s design is a set of rules and examples, and the people who can judge it may not be developers.' },
          ],
        },
        {
          title: 'Gherkin written by an AI assistant',
          body: [
            'A feature file may now start as a draft from an AI assistant, given a story card or a rule and asked for scenarios. Such drafts are fluent: the grammar is right, the steps read well and the names are plausible. That fluency is the difficulty, because the signs a reviewer uses to spot a weak file are missing, and the weaknesses are elsewhere.',
            'Two kinds matter most. **Invented rules:** the draft fills the gaps in the card with rules that sound reasonable and that nobody agreed. **Omitted cases:** the draft covers the obvious path and leaves out the boundaries and counter-examples that discovery would have found.',
            'Here is a draft of that kind, written from the card "Join the waiting list for a full bench" with the café\'s step catalogue. Every step it uses is in the catalogue. Run it.',
            { run: g`Feature: The waiting list

  Rule: Visitors can join the waiting list for a full bench

    Example: Joining the waiting list
      Given the electrical bench is full
      When Lena joins the waiting list for the electrical bench
      Then Lena is first on the waiting list for the electrical bench

    Example: A visitor can wait at only one bench
      Given the electrical bench is full
      And the textiles bench is full
      And Lena is on the waiting list for the electrical bench
      When Lena joins the waiting list for the textiles bench
      Then the request is refused because Lena is already waiting

    Example: An offer lapses at midnight
      Given Lena has been offered the 10:00 slot at the electrical bench
      When the clock reaches 0:00
      Then Lena is not offered a slot
`, name: 'features/draft.feature', exits: 1 },
            'One example fails, and it would be easy to conclude that the café has a bug. It does not: nobody agreed that a visitor can wait at only one bench. The third example passes, and it is wrong as well. The catalogue\'s clock starts at 12:00 seven days before the session, and "the clock reaches 0:00" moves it to midnight on the day of the session, more than six days later. The offer lapsed because 24 hours had passed, not because of midnight. A run cannot tell you whether an example traces to a rule somebody agreed.',
            'So trace each example to the rule book by hand:',
            { table: { head: ['Example', 'Traces to', 'Finding'], rows: [
              ['Joining the waiting list', 'R5, first sentence', 'Keep it'],
              ['A visitor can wait at only one bench', 'Nothing', 'An invented rule. Ask Noor whether she wants it; until then, delete it'],
              ['An offer lapses at midnight', 'R5, wrongly', 'It contradicts the rule, which gives 24 hours. It passes by coincidence'],
              ['(none)', 'R5, second sentence', 'Omitted: who gets a freed slot, and both sides of the 24 hours'],
            ] } },
            'With the invented rule taken out as a question for Noor, and the omitted examples added from R5 as written, the file reads as the rule book does:',
            { run: g`Feature: The waiting list

  Rule: A visitor can join the waiting list of a full bench

    Example: Joining the waiting list of a full bench
      Given the electrical bench is full
      When Lena joins the waiting list for the electrical bench
      Then Lena is first on the waiting list for the electrical bench

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      And Tom is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot

    Example: An offer that is not accepted in time moves on
      Given Lena has been offered the 10:00 slot at the electrical bench
      And Tom is on the waiting list for the electrical bench
      When 24 hours pass
      Then Tom is offered the 10:00 slot

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      Then Lena is offered the 10:00 slot
`, name: 'features/waiting.feature', expect: `Feature: The waiting list

  Rule: A visitor can join the waiting list of a full bench

    Example: Joining the waiting list of a full bench
      Given the electrical bench is full ... passed
      When Lena joins the waiting list for the electrical bench ... passed
      Then Lena is first on the waiting list for the electrical bench ... passed

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio ... passed
      And the electrical bench is full ... passed
      And Lena is on the waiting list for the electrical bench ... passed
      And Tom is on the waiting list for the electrical bench ... passed
      When Sam cancels the radio booking ... passed
      Then Lena is offered a slot ... passed

    Example: An offer that is not accepted in time moves on
      Given Lena has been offered the 10:00 slot at the electrical bench ... passed
      And Tom is on the waiting list for the electrical bench ... passed
      When 24 hours pass ... passed
      Then Tom is offered the 10:00 slot ... passed

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench ... passed
      When 23 hours pass ... passed
      Then Lena is offered the 10:00 slot ... passed

1 feature passed, 0 failed, 0 skipped
2 rules passed, 0 failed, 0 skipped
4 scenarios passed, 0 failed, 0 skipped
16 steps passed, 0 failed, 0 skipped
` },
            'The review is the same review in the same order, done more strictly: every example must trace to a rule somebody agreed, and every rule must have the examples discovery would have produced. The faulty cafés help with the second half, because a draft that still passes against a café whose offers last 48 hours has not pinned the rule down.',
            'Volume makes it harder. Birgitta Böckeler tried three spec-driven development tools in 2025, in which an assistant writes requirements and acceptance criteria before the code. For one small bug, one tool produced four user stories with sixteen acceptance criteria, and she found the generated documents verbose and tedious to review. A reviewer facing sixteen fluent scenarios skims, and skimming is how an invented rule gets approved.',
            { link: 'https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html', label: 'Birgitta Böckeler, "Understanding Spec-Driven-Development" (2025)' },
            { tip: 'An assistant is more useful after discovery than instead of it. Give it the example map, with its rules, examples and questions, and ask it to formulate those examples and no others. Then review the result against the map, card by card. Lesson 24 returns to assistants and coding agents.' },
          ],
        },
        {
          title: 'What review cannot fix',
          body: [
            'Review improves a file. It cannot supply the conversation the file should have come from. A feature written by one developer after the code was finished, describing what the code does, can be reviewed into perfect house style and still record nothing anybody agreed. Every example passes because every example was copied from the system.',
            'Aslak Hellesøy, who wrote Cucumber, made the point in 2014 in a post called "The world\'s most misunderstood collaboration tool". Most of its users, he wrote, did not realize that it was a collaboration tool. They adopted it only to write automated tests, without input from the people who knew the business, and testers wrote the scenarios after the software instead of the other way round. Scenarios made that way, he observed, become imperative, lose their value as documentation, and grow slow and brittle.',
            { link: 'https://cucumber.io/blog/collaboration/the-worlds-most-misunderstood-collaboration-tool/', label: 'Aslak Hellesøy, "The world\'s most misunderstood collaboration tool" (2014)' },
            'The signs show in review: examples that match the code\'s quirks exactly, no questions anywhere, rules that nobody outside the team recognizes, and no example that has ever failed. When you see them, the finding is not a smell in the file. It is a missing practice, and the repair is a conversation with Noor about the rules, after which the file may need rewriting from the examples up.',
            'Lesson 25 does the whole thing once, from a conversation to a passing feature, and asks you to review your own file against this lesson\'s checklist.',
          ],
        },
      ],
      takeaways: [
        'Review in order: rules, examples, wording, mechanics. The first two need the rule book and the people from the conversation.',
        'Most findings are one of about fourteen smells, each with a standard repair. A green run says nothing about any of them.',
        'A missing example that needs a decision goes back as a question. One that the rule already settles is the author\'s to add.',
        'Lint what a machine can check, over the syntax tree and the pickles, and treat each finding as a question for a person.',
        'For Gherkin an AI assistant wrote, trace every example to an agreed rule and look for the boundaries it left out.',
        'Review cannot replace the conversation. Scenarios written after the code, by one person, record what the code does.',
      ],
      quiz: [
        {
          q: 'A colleague asks you to review a new feature file for R4. What do you check first?',
          options: [
            { t: 'That its rules are the ones that were agreed, and each `Rule` is one rule', ok: true, why: 'Everything else depends on it. Wording and mechanics fixed on the wrong rules are wasted.' },
            { t: 'That it parses and every step is defined', why: 'A machine can check that, and a file that parses perfectly can still describe rules nobody agreed.' },
            { t: 'That the wording follows the house style', why: 'Wording comes third. Polishing an example that should not exist is effort thrown away.' },
            { t: 'That the examples have good names', why: 'Names are wording. First find out whether the examples, and the rules above them, are the right ones.' },
          ],
        },
        {
          q: 'Which smell is this?',
          code: g`Example: A booking is accepted
  When Sam books a slot for a lamp
  Then the bookings table has a row for "Sam"`,
          lang: 'gherkin',
          options: [
            { t: 'An outcome nobody could see', ok: true, why: 'A row in a table is storage. A visitor sees a booking; the door volunteer sees the door list.' },
            { t: 'A conjunction step', why: 'Each step states one thing. The problem is what the `Then` looks at.' },
            { t: 'Two behaviours in one example', why: 'There is one `When`. The outcome is the trouble.' },
            { t: 'A nameless actor', why: 'Sam is named. The `Then` talks about storage instead of the café.' },
          ],
        },
        {
          q: 'Which smell is this?',
          code: g`Example: The first of two visitors waiting is offered the slot
  Given Sam has booked the 10:00 slot for a lamp
  And the electrical bench is full
  And Lena and Tom are on the waiting list for the electrical bench
  When Sam cancels the lamp booking
  Then Lena is offered the 10:00 slot`,
          lang: 'gherkin',
          options: [
            { t: 'A conjunction step', ok: true, why: '"Lena and Tom are on the waiting list" states two facts. One step for each keeps the catalogue small and the order clear.' },
            { t: 'Two behaviours in one example', why: 'There is one `When`. The second `Given` is the trouble: it joins two facts into one step.' },
            { t: 'A word outside the glossary', why: '"Waiting list" is the glossary\'s word.' },
            { t: 'An outcome nobody could see', why: 'Being offered a slot is something Lena sees: she is told about it.' },
          ],
        },
        {
          q: 'Which smell is this?',
          code: g`Example: Booking and cancelling
  When Sam books the 12:00 slot for a lamp
  Then Sam holds 1 booking
  When Sam cancels the lamp booking
  Then Sam holds no bookings`,
          lang: 'gherkin',
          options: [
            { t: 'Two behaviours in one example', ok: true, why: 'Two `When` steps, a `When` after a `Then`, and "and" in the name. Split it, and give the cancellation its booking as a `Given`.' },
            { t: 'Incidental detail', why: 'The details are few. The trouble is that it describes two events.' },
            { t: 'A `Given` that acts', why: 'There is no `Given` at all; both events are written as `When` steps.' },
            { t: 'A name that says nothing', why: 'The name does say something, and what it says ("and") is the clue to the real smell.' },
          ],
        },
        {
          q: 'Reviewing an R6 feature, you notice that nothing says whether a no-show who arrives at 10:50 can still be seen as a walk-in. What do you do?',
          options: [
            { t: 'Raise it as a question for Noor, and add an example once she has answered', ok: true, why: 'The outcome needs a decision nobody has made. A question with a name on it is the right result.' },
            { t: 'Add an example in which the late visitor is seen as a walk-in', why: 'That guesses the answer and writes the guess down so that it looks agreed.' },
            { t: 'Check what the café\'s code does and write an example that matches it', why: 'That records what the code happens to do, not what anyone decided it should do.' },
            { t: 'Leave it: the existing examples all pass', why: 'Passing examples say nothing about the cases they do not cover.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these can a linter check?',
          options: [
            { t: 'A step uses a word from a banned list', ok: true, why: 'A fact about the text.' },
            { t: 'An example has more than five steps', ok: true, why: 'A count over the syntax tree.' },
            { t: 'An example sits outside a `Rule`', ok: true, why: 'A fact about the structure of the syntax tree.' },
            { t: 'The examples are the ones that were agreed', why: 'Only the people from the conversation can say.' },
            { t: 'The rule is illustrated on both sides of its boundary', why: 'A linter does not know where the boundary is. The faulty cafés can show that an example is missing; deciding which belongs to people.' },
            { t: 'An example\'s name says what is different about it', why: 'A linter can ban "Test 2", but it cannot tell whether a name says something true about the example.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'An assistant drafts a feature for R5 from the story card. It parses, every step is in the catalogue, and every example passes. What does it most need checking for?',
          options: [
            { t: 'Examples that trace to no agreed rule, and boundaries or counter-examples it left out', ok: true, why: 'Invented rules and omitted cases are what a fluent draft hides, and a green run shows neither.' },
            { t: 'Grammar and spelling', why: 'Fluency is the one thing such drafts reliably have.' },
            { t: 'Undefined steps', why: 'The run already showed there are none.' },
            { t: 'Consistent indentation', why: 'Indentation means nothing to the parser, and it is the least of the risks.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'five-smells',
          title: 'Five smells',
          level: 'core',
          kind: 'fix',
          file: 'features/waiting.feature',
          prompt: [
            'This feature for R5 has five smells, one of each of these kinds: a conjunction step, a name that says nothing, an outcome nobody could see, two behaviours in one example, and a word that is not in the glossary. Two of them leave steps undefined. Find and repair all five. Each has a test of its own.',
            'Where an example turns out to hold two behaviours, keep the half that no other example covers. These catalogue steps are enough:',
            { text: offerSteps },
          ],
          starter: g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena and Tom are on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot

    Example: Waiting list test 2
      Given Lena has been offered the 10:00 slot at the electrical bench
      And Tom is on the waiting list for the electrical bench
      When 24 hours pass
      Then Tom is offered the 10:00 slot
      And Lena is not offered a slot

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      Then Lena is offered the 10:00 slot

    Example: Accepting an offer
      Given Lena has been offered the 10:00 slot at the electrical bench
      When Lena accepts the offer for a kettle
      Then the bookings table has 6 rows

    Example: Lena is told and accepts
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is in the queue for the electrical bench
      When Sam cancels the radio booking
      Then Lena is told about the free slot
      When Lena accepts the offer for a kettle
      Then Lena's kettle booking is at 10:00
`,
          solution: g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      And Tom is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot

    Example: An offer that is not accepted in time moves on
      Given Lena has been offered the 10:00 slot at the electrical bench
      And Tom is on the waiting list for the electrical bench
      When 24 hours pass
      Then Tom is offered the 10:00 slot
      And Lena is not offered a slot

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      Then Lena is offered the 10:00 slot

    Example: Accepting an offer
      Given Lena has been offered the 10:00 slot at the electrical bench
      When Lena accepts the offer for a kettle
      Then Lena's kettle booking is at 10:00

    Example: The visitor offered the slot is told
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is told about the free slot
`,
          solutionNote: 'The first example now has six steps, one over the house limit. Each is needed: a booking to cancel, a full bench, two visitors on the list so that "first" means something, and the cancellation. A reviewer would accept it.',
          hints: [
            'Run the tests and read their labels: each names one smell. The two undefined steps are the conjunction and the word that is not in the glossary.',
            '"Lena and Tom are on the waiting list" becomes two steps; "the queue" is "the waiting list"; "the bookings table has 6 rows" becomes what Lena sees, her kettle booking at 10:00.',
            'Rename "Waiting list test 2" for what happens after 24 hours. In the last example, "Accepting an offer" already covers accepting, so delete its second `When` and `Then`, and rename it for what it shows: Lena is told.',
          ],
          tests: [
            { label: 'Every example passes, every step defined', body: g`must_run()` },
            { label: 'Conjunction: one step for each fact', body: g`for step in steps():
    assert " and " not in f" {step.text} ", f"“{step.text}” states two facts in one step; write one step for each visitor"` },
            { label: 'A name that says nothing: every example is named for what is different', body: g`import re
for item in scenarios():
    assert not re.search(r"(?i)\btest\b|\d\s*$", item.name), f"“{item.name}” says nothing about the example; name it for what happens in it"` },
            { label: 'Outcomes a person could see', body: g`found = banned(["table", "row", "rows"])
assert not found, f"the feature still talks about storage ({found}); say what Lena sees instead, such as where her kettle booking is"` },
            { label: 'One behaviour in each example', body: g`for item in scenarios():
    assert len(item.actions()) == 1, f"“{item.name}” has {len(item.actions())} When steps; keep one event, and drop the half another example already covers"
    assert " and " not in item.name, f"“{item.name}” has \"and\" in its name, a sign of two behaviours"` },
            { label: 'The glossary\'s words', body: g`assert not banned(["queue"]), "the glossary says \"waiting list\", not \"queue\""` },
            { label: 'The examples still pin the rule', body: g`for name in ["offer-12h", "offer-48h", "offer-to-last"]:
    must_catch(name)` },
          ],
        },
        {
          id: 'the-example-nobody-wrote',
          title: 'The example nobody wrote',
          level: 'core',
          file: 'features/no_shows.feature',
          prompt: [
            'This feature for R6 has one example. Your review raised three questions, and they went to Noor. Here are her answers:',
            { list: [
              '"Is a visitor who is nine minutes late a no-show?" **No. Ten minutes is the line.**',
              '"When someone is a no-show, does their slot go back?" **Yes, straight away. That is the point of the rule.**',
              '"If Sam turns up at 10:45, can Sam still be seen?" **I will ask the volunteers on Saturday.**',
            ] },
            'Add what the first two answers settle, under the rule, and leave the third as a question: nobody has decided it. Keep the existing example; you may add an outcome to it, since outcomes of one event can share an example.',
            { text: noShowSteps },
          ],
          starter: g`Feature: No-shows

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show, and the slot is released

    Example: Ten minutes late
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:30 on the day of the session
      When the clock reaches 10:40
      Then Sam is a no-show
`,
          solution: g`Feature: No-shows

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show, and the slot is released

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
          solutionNote: 'The third answer stays out of the file. When the volunteers decide, it becomes an example like any other.',
          hints: [
            'The first answer is the other side of the boundary: an example one minute short of ten.',
            'The second answer is another outcome of the same event, so it can be an `And` under "Ten minutes late": the 10:30 slot at the electrical bench is free.',
            'For nine minutes: book the 10:30 slot, set the clock to 10:30 on the day, let 9 minutes pass, and say that Sam is not a no-show.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'The existing example is kept', body: g`first = scenario("Ten minutes late")
assert [s.text for s in first.steps][:4] == ["Sam has booked the 10:30 slot for a lamp", "it is 10:30 on the day of the session", "the clock reaches 10:40", "Sam is a no-show"], "keep the first four steps of \"Ten minutes late\" as they were"` },
            { label: 'Nine minutes is not a no-show', body: g`must_catch("no-show-5", message="Every example still passes against a café that makes a visitor a no-show after 5 minutes. Add the example on the other side of ten minutes.")` },
            { label: 'The slot goes back', body: g`must_catch("no-show-keeps-slot", message="Every example still passes against a café that keeps a no-show's slot. Say that the 10:30 slot is free again.")` },
            { label: 'Every example sits under the rule', body: g`assert all(item.rule for item in scenarios()), "put every example under the Rule"
assert len(rules()) == 1, "keep the one Rule"` },
          ],
        },
        {
          id: 'a-lint-rule',
          title: 'A lint rule of your own',
          level: 'core',
          file: 'lint.py',
          command: 'none',
          prompt: [
            'Finish `lint.py`, a linter with two of the café\'s house rules. `lint(text)` takes the text of a feature file and returns a list of findings, each a pair `(line, message)`, in the order of the file:',
            { list: [
              '**Banned words.** For each step that uses a word in `BANNED`, one finding per word, at the step\'s line: `(9, \'uses "click"\')`. Match whole words only, in any case: "borrowed" does not contain the word "row", and "User" is "user".',
              '**Too many steps.** For each scenario with more than `MAX_STEPS` steps of its own, one finding at the scenario\'s line: `(5, \'has 6 steps\')`. A background is not a scenario, and its steps do not count towards the scenarios below it.',
            ] },
            '`parts()` is written for you: it walks the syntax tree and yields every background and scenario, including those inside rules. The tests import your module and run `lint()` on feature files of their own, so nothing appears in the console.',
          ],
          starter: lintStarter,
          solution: lintSolution,
          hints: [
            'Loop over each node\'s `steps`. For a scenario, compare `len(steps)` with `MAX_STEPS` and append `(node["location"]["line"], f"has {len(steps)} steps")`.',
            'For each step and each word in `BANNED`, use `re.search` with `\\b` on both sides of the word and `re.IGNORECASE`, so that only whole words match in any case.',
            'The pattern is `rf"\\b{re.escape(word)}\\b"`; on a match, append `(step["location"]["line"], f\'uses "{word}"\')`.',
          ],
          tests: [
            { label: 'A feature in house style has no findings', body: loadLint + g`clean = """Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
"""
found = lint.lint(clean)
assert found == [], f"this feature breaks no rule, but lint() found {found}"` },
            { label: 'A banned word is reported at its step\'s line', body: loadLint + g`source = """Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      Given Sam opens the booking page
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00
"""
found = lint.lint(source)
assert found == [(6, 'uses "page"')], f"expected [(6, 'uses \"page\"')] for the step on line 6; got {found}"` },
            { label: 'Whole words only, in any case', body: loadLint + g`source = """Feature: Walk-ins

  Rule: Walk-ins are seen in arrival order

    Example: Walk-ins in arrival order
      Given Tom has arrived without a booking with a borrowed bike
      When the User arrives without a booking with a scooter
      Then the bikes bench sees Tom, then the User
"""
found = lint.lint(source)
lines = [line for line, _ in found]
assert 6 not in lines, f"line 6 says \"borrowed\", which contains \"row\" but is not the word; match whole words only. Got {found}"
assert found == [(7, 'uses "user"'), (8, 'uses "user"')], f"\"User\" is the word \"user\" in another case, on lines 7 and 8; got {found}"` },
            { label: 'Steps in backgrounds and inside rules are checked', body: loadLint + g`source = """Feature: The waiting list

  Background:
    Given Lena is logged in as a user

  Rule: A visitor can join the waiting list of a full bench

    Background:
      Given the electrical bench is full

    Example: Joining the waiting list
      When Lena clicks the waiting list button
      Then Lena is first on the waiting list for the electrical bench
"""
found = lint.lint(source)
assert (4, 'uses "user"') in found, f"the feature's background says \"user\" on line 4; got {found}"
assert (12, 'uses "clicks"') in found and (12, 'uses "button"') in found, f"line 12, inside the Rule, uses \"clicks\" and \"button\"; got {found}"` },
            { label: 'A scenario over the limit is reported at its line', body: loadLint + g`source = """Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list

    Example: Six steps
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      And Tom is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot

    Example: Five steps
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot
"""
found = lint.lint(source)
assert found == [(5, "has 6 steps")], f"expected [(5, 'has 6 steps')]: six steps are over the limit and five are not; got {found}"` },
            { label: 'Background steps do not count towards the limit', body: loadLint + g`source = """Feature: Offers

  Rule: A freed slot is offered to the first visitor on the waiting list

    Background:
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench

    Example: Offered after a cancellation
      Given Tom is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot
      And Tom is not offered a slot
"""
found = lint.lint(source)
assert found == [], f"the example has 4 steps of its own; the background's 3 do not count towards it. Got {found}"
long_background = """Feature: Offers

  Background:
    Given Sam has booked a slot for a radio
    And Lena has booked a slot for a jacket
    And Tom has booked a slot for a bike
    And the electrical bench is full
    And the textiles bench is full
    And the bikes bench is full

  Rule: A visitor can join the waiting list of a full bench

    Example: Joining the waiting list
      When Lena joins the waiting list for the electrical bench
      Then Lena is first on the waiting list for the electrical bench
"""
found = lint.lint(long_background)
assert found == [], f"a background is not a scenario, so the step limit does not apply to its 6 steps; got {found}"` },
          ],
        },
        {
          id: 'second-review',
          title: 'Review the examples, not only the words',
          level: 'stretch',
          kind: 'fix',
          file: 'features/window.feature',
          prompt: [
            'A first review of this feature for R3 commented only on wording. Give it the second review it needed, at level 2: are these the right examples? The rule is agreed and written in the file, so the numbers are settled: booking opens 14 days before the session and closes at 18:00 the day before.',
            'Make every example earn its place: each must fail against at least one café that gets R3 wrong (opening a day early or late, closing at 17:00, 18:01 or 19:00). Between them they must cover both sides of both boundaries. Then fix the names.',
            { text: windowSteps },
          ],
          starter: g`Feature: When booking is open

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Test 1
      Given it is 7 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Test 2
      Given it is 10 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Booking too early
      Given it is 20 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: Booking at the close
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
`,
          solution: g`Feature: When booking is open

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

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
          solutionNote: 'Seven and ten days before the session are the same case: comfortably inside the window. Twenty days is outside it, but so far outside that a café opening a day early still refuses. Each boundary needs the value just inside and the value just outside.',
          hints: [
            'For each example, ask which wrong café it would catch. "Test 1" and "Test 2" catch none, and "Booking too early" is too far from the boundary to notice a café that opens at 15 days.',
            'The opening boundary needs 14 days (open) and 15 days (not yet). The closing boundary needs 17:59 (open) and 18:00 (closed).',
            'Replace the first three examples with 14 days, 15 days and 17:59 the day before; keep "Booking at the close" as it is, or rename it "At the close".',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'It pins the day booking opens', body: g`must_catch("opens-13")
must_catch("opens-15")` },
            { label: 'It pins the time booking closes', body: g`must_catch("closes-17")
must_catch("closes-1801")` },
            { label: 'Every example earns its place', body: g`caught = set()
for name in ["opens-13", "opens-15", "closes-17", "closes-19", "closes-1801"]:
    caught.update(failing(name))
idle = [item.name for item in scenarios() if item.name not in caught]
assert not idle, f"these examples fail against none of the cafés that get R3 wrong, so they add nothing: {idle}"` },
            { label: 'Names say what is different', body: g`import re
for item in scenarios():
    assert not re.search(r"(?i)\btest\b|\d\s*$", item.name), f"“{item.name}” says nothing about the example; name it for its point in the window"
assert all(item.rule for item in scenarios()) and len(rules()) == 1, "keep every example under the one Rule"` },
          ],
        },
      ],
    },
  );
})();
