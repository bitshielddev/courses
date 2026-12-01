// Part 4 · Binding steps in Python: lessons 17 and 18, state between steps and hooks.
// Every cell and challenge here uses the "bare" project (the café and the test helpers, with no
// step definitions and no environment.py), so each bundle carries the steps, the hooks and the
// world object it needs. behave puts features/ on sys.path while it runs, so environment.py and
// the steps can both import features/world.py as `world`.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 4 · Binding steps in Python';

  // ---------- Files shared by several cells and challenges ----------

  // The world object from lesson 17, section 4 on: the café and what the When did.
  const worldWithOutcome = g`from dataclasses import dataclass, field

from cafe import Booking, Cafe


@dataclass(frozen=True)
class Outcome:
    """What a When step did: the booking it made, or the reason the café refused."""

    booking: Booking | None = None
    refusal: str | None = None


@dataclass(slots=True)
class World:
    """Everything the steps of one scenario share. environment.py makes a new one for each."""

    cafe: Cafe = field(default_factory=Cafe)
    outcome: Outcome | None = None
`;

  const freshWorld = g`from world import World


def before_scenario(context, scenario):
    context.world = World()
`;

  // R2's two sides, used by several cells.
  const limitFeature = g`Feature: Booking a repair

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
`;

  // Steps that record an Outcome on the world, with a helper that fails helpfully.
  const outcomeSteps = g`from behave import given, when, then

from cafe import Refused
from world import Outcome


def outcome(context):
    """What the scenario's When did. Fails, saying why, if no When has run."""
    found = context.world.outcome
    assert found is not None, "no When step has run, so there is nothing to check: the example needs a When before this Then"
    return found


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        booking = context.world.cafe.book(visitor, item)
    except Refused as refusal:
        context.world.outcome = Outcome(refusal=str(refusal))
    else:
        context.world.outcome = Outcome(booking=booking)


@then("the booking is accepted")
def step_impl(context):
    refusal = outcome(context).refusal
    assert refusal is None, f"the booking was refused because {refusal}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    found = outcome(context)
    assert found.refusal is not None, f"the booking was accepted, for the {found.booking.slot} slot"
    assert found.refusal == reason, f"the booking was refused because {found.refusal}"
`;

  // ---------- Lesson 18 ----------

  // A stand-in for a database server. Its log lets the tests see when it started, was emptied
  // and stopped.
  const databaseStandIn = g`"""A stand-in for a database server.

A real one takes seconds to start, keeps what is stored in it until it is emptied, and has to
be stopped. This one keeps the café's bookings in a list. It prints each start, emptying and
stop, and writes the same lines to database.log.
"""


def _note(line):
    print(f"database: {line}")
    with open("database.log", "a", encoding="utf-8") as log:
        log.write(line + "\n")


class Database:
    def __init__(self):
        self.bookings = []
        _note("started")

    def empty(self):
        _note(f"emptied ({len(self.bookings)} removed)")
        self.bookings.clear()

    def stop(self):
        _note(f"stopped ({len(self.bookings)} left)")
`;

  // Steps for lesson 18's examples, on the world from lesson 17.
  const bookingSteps = g`from behave import given, when, then

from cafe import Refused
from world import Outcome


def attempt(context, visitor, item, slot=None):
    """Try a booking and record what happened, as every booking When does."""
    try:
        booking = context.world.cafe.book(visitor, item, slot)
    except Refused as refusal:
        context.world.outcome = Outcome(refusal=str(refusal))
    else:
        context.world.outcome = Outcome(booking=booking)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.book(visitor, item)


@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.world.cafe.book(visitor, item, slot)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    attempt(context, visitor, item)


@when("{visitor} books the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    attempt(context, visitor, item, slot)


@then("the booking is accepted")
def step_impl(context):
    refusal = context.world.outcome.refusal
    assert refusal is None, f"the booking was refused because {refusal}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    found = context.world.outcome
    assert found.refusal is not None, f"the booking was accepted, for the {found.booking.slot} slot"
    assert found.refusal == reason, f"the booking was refused because {found.refusal}"


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.world.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    booking = context.world.cafe.booking(visitor, item)
    assert booking.slot == slot, f"{visitor}'s {item} booking is at {booking.slot}"
`;

  // Three examples over two rules; the last needs an empty electrical bench.
  const threeExamples = g`Feature: Booking a repair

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

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: A lamp goes to the first free slot
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00
`;

  // R1 with one example tagged for the database: in the real system a database constraint
  // stops a slot being taken twice, so the team runs that example against the database.
  const taggedFeature = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: A lamp goes to the first free slot
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    @fixture.database
    Example: A taken slot cannot be booked again
      Given Sam has booked the 10:00 slot for a lamp
      When Lena books the 10:00 slot for a kettle
      Then the booking is refused because the 10:00 slot is taken
`;

  // The fixtures from lesson 18, section 3: one database for the run, a new world for each
  // scenario, and the database emptied when each scenario ends.
  const fixturesEnvironment = g`from behave import fixture, use_fixture

from cafe import Cafe
from database import Database
from world import World


@fixture
def database(context):
    context.database = Database()
    yield context.database
    context.database.stop()


@fixture
def world(context):
    context.world = World(cafe=Cafe(bookings=context.database.bookings))
    yield context.world
    context.database.empty()


def before_all(context):
    use_fixture(database, context)


def before_scenario(context, scenario):
    use_fixture(world, context)
`;

  // The same, with the reset forgotten.
  const leakyEnvironment = g`from behave import fixture, use_fixture

from cafe import Cafe
from database import Database
from world import World


@fixture
def database(context):
    context.database = Database()
    yield context.database
    context.database.stop()


@fixture
def world(context):
    context.world = World(cafe=Cafe(bookings=context.database.bookings))
    yield context.world
    # Smell: nothing empties the database.


def before_all(context):
    use_fixture(database, context)


def before_scenario(context, scenario):
    use_fixture(world, context)
`;

  // Two examples about slots. The second forgot a Given and is wrong, which a leak can hide.
  const slotsFeature = g`Feature: Free slots

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: Sam's lamp goes to the first free slot
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00

    Example: Lena's kettle takes the next free slot
      When Lena books a slot for a kettle
      Then Lena's kettle booking is at 10:30
`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'state-between-steps',
      title: 'State between steps',
      category: part,
      minutes: 30,
      summary: 'Each step is a separate function, so what a Given sets up and what a When does has to reach the Then somehow. Where that state lives, how long it lasts, and how to keep steps from depending on each other in ways nobody can see.',
      topics: ['context and its layers', 'A world object', 'Recording outcomes', 'Hidden coupling', 'execute_steps', 'Names as keys'],
      sections: [
        {
          title: 'Steps are separate functions',
          body: [
            'In a pytest test, arrange, act and assert are one function, and a local variable carries the café from the first line to the last. A scenario is not one function. Each step is a function of its own, and behave calls them one after another in the order the feature file gives. A local variable in the `Given` is gone before the `When` starts.',
            'So whatever the steps share has to be kept somewhere that outlives one call. Take the counter-example from lesson 1 and ask what each step needs and what it leaves behind:',
            { table: { head: ['Step', 'Needs', 'Leaves behind'], rows: [
              ['`Given Sam has booked a slot for a lamp`', 'the café', 'a booking, in the café'],
              ['`And Sam has booked a slot for a kettle`', 'the café', 'a second booking, in the café'],
              ['`When Sam books a slot for a toaster`', 'the café', 'what happened: here, a refusal and its reason'],
              ['`Then the booking is refused because the booking limit is reached`', 'what happened', 'nothing'],
            ] } },
            'Two things travel: the café, which every step uses, and the outcome of the `When`, which only the `Then` reads. The obvious place to keep them is a variable at the top of the steps file. Here is what that does:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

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
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Cafe, Refused

# Smell: one café, and one refusal, for every scenario in the run.
cafe = Cafe()
refusal = None


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    global refusal
    try:
        cafe.book(visitor, item)
        refusal = None
    except Refused as error:
        refusal = str(error)


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert refusal == reason, f"the booking was refused because {refusal}"
`, project: 'bare', title: 'Smell: state in module-level variables', exits: 1 },
            'The first example passes. The second stops with an error on its first line, because the café refuses Sam\'s lamp. behave loads a steps file once for the whole run, so `cafe` is still the café the first example used, and Sam already holds a lamp and a kettle in it. Delete the first example and run again: the second passes on its own.',
            'A result that depends on which examples ran before is the worst kind of failure, because it comes and goes as the suite grows and as people run parts of it. behave passes one object to every step of a scenario to avoid it: `context`. Lesson 3 used it without saying much. The rest of this lesson is about what lives on it, how long it lives, and how to keep steps from depending on each other in ways nobody can see.',
          ],
        },
        {
          title: 'context and its layers',
          body: [
            'The context is not a plain object. It is a stack of **layers**. When the run starts there is one layer, for the **test run**. behave adds a **feature** layer when a feature starts, a **rule** layer when a rule starts and a **scenario** layer when a scenario starts, and takes each one away when that part of the file is finished.',
            'Reading and writing go in different directions. Reading `context.cafe` looks through the layers from the newest down and returns the first value it finds. Writing `context.cafe = …` always writes to the newest layer: the one for whatever is running at that moment. So the place where a value is assigned decides how long it lives.',
            { table: { head: ['Assigned in', 'Lives in the layer for', 'Gone after'], rows: [
              ['`before_all`', 'the test run', 'the end of the run'],
              ['`before_feature`', 'the feature', '`after_feature`'],
              ['`before_rule`', 'the rule', '`after_rule`'],
              ['`before_scenario`, or any step', 'the scenario', '`after_scenario`'],
            ] } },
            'Those names are **hooks**: functions in `features/environment.py` that behave calls at the start and the end of each part of the run. Lesson 18 is about them. Here each one only sets a value or prints which of five names it can find on the context. The steps are the ones from lesson 3.',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: A first booking is accepted
      When Sam books a slot for a lamp
      Then the booking is accepted

  Rule: Booking opens 14 days before the session

    Example: Fourteen days before, booking is open
      When Sam books a slot for a lamp
      Then the booking is accepted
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
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"


@then("the booking is accepted")
def step_impl(context):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"
=== features/environment.py ===
from cafe import Cafe

NAMES = ["session_date", "feature_title", "rule_title", "cafe", "refusal"]


def show(where, context):
    print(f"{where}: {', '.join(name for name in NAMES if name in context)}")


def before_all(context):
    context.session_date = "13 June"


def before_feature(context, feature):
    context.feature_title = feature.name


def before_rule(context, rule):
    context.rule_title = rule.name


def before_scenario(context, scenario):
    show(f"before {scenario.name!r}", context)
    context.cafe = Cafe()


def after_scenario(context, scenario):
    show(f"after {scenario.name!r}", context)


def after_rule(context, rule):
    show("after the rule", context)


def after_feature(context, feature):
    show("after the feature", context)


def after_all(context):
    show("after the run", context)
`, project: 'bare', format: 'null', args: ['--no-capture', '--no-summary'], expect: `before 'A third booking is refused': session_date, feature_title, rule_title
after 'A third booking is refused': session_date, feature_title, rule_title, cafe, refusal
before 'A first booking is accepted': session_date, feature_title, rule_title
after 'A first booking is accepted': session_date, feature_title, rule_title, cafe, refusal
after the rule: session_date, feature_title, rule_title
before 'Fourteen days before, booking is open': session_date, feature_title, rule_title
after 'Fourteen days before, booking is open': session_date, feature_title, rule_title, cafe, refusal
after the rule: session_date, feature_title, rule_title
after the feature: session_date, feature_title
after the run: session_date
` },
            'This cell runs behave with `--no-capture`, so that what the hooks print is shown (behave normally holds printed output back; lesson 18 shows when it lets it through), and with the `null` formatter and `--no-summary`, so that nothing else is.',
            'Read it from the top. `cafe` and `refusal` exist from `before_scenario` to the end of their scenario, and the next scenario starts without them: the refusal from "A third booking is refused" is not there when "A first booking is accepted" begins. `rule_title` is still there in `after_rule` and gone once the feature ends; `feature_title` is gone once the run ends. Only `session_date`, set in `before_all`, lasts the whole run.',
            'A layer protects a name, not the object the name points to. Assigning to a name the run\'s layer already holds puts a new value in the scenario\'s layer, which hides the old one until the scenario ends. Changing the object the old name points to, such as appending to a list, changes the one object every scenario sees. This step does both, to show the difference:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: Sam books a lamp
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Lena books a jacket
      When Lena books a slot for a jacket
      Then Lena holds 1 booking
=== features/steps/booking_steps.py ===
from behave import when, then


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)
    context.session_date = "20 June"     # assigns: writes to this scenario's layer
    context.visitors.append(visitor)     # changes the list in the run's layer


@then("{visitor} holds 1 booking")
def step_impl(context, visitor):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == 1, f"{visitor} holds {len(held)} bookings"
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_all(context):
    context.session_date = "13 June"
    context.visitors = []


def before_scenario(context, scenario):
    context.cafe = Cafe()
    print(f"before {scenario.name!r}: {context.session_date}, {context.visitors}")


def after_scenario(context, scenario):
    print(f"after {scenario.name!r}: {context.session_date}, {context.visitors}")
`, project: 'bare', format: 'null', args: ['--no-capture', '--no-summary'], expect: `before 'Sam books a lamp': 13 June, []
after 'Sam books a lamp': 20 June, ['Sam']
before 'Lena books a jacket': 13 June, ['Sam']
after 'Lena books a jacket': 20 June, ['Sam', 'Lena']
` },
            'Each scenario starts with the run\'s date again: the step\'s "20 June" lived in the scenario\'s layer and went with it. The list did not reset. Lena\'s scenario starts with Sam already in it, because there is only one list, and it lives in the run\'s layer. The same goes for a café made in `before_all` or `before_feature`: every scenario gets the same café, with every earlier scenario\'s bookings in it.',
            { compare: 'The layers are pytest\'s fixture scopes under other names. A value set in `before_all` is like a session-scoped fixture, one set in `before_feature` like a module-scoped one, and one set in `before_scenario` like a function-scoped fixture: a fresh value for each test. pytest has the same trap: a session-scoped list that tests append to carries one test\'s data into the next. The difference is that a pytest test names the fixtures it uses, while every step can see everything on the context.' },
            { aside: 'behave keeps names of its own on the context, in the same layers: `context.feature`, `context.rule` and `context.scenario` for what is running, `context.table` and `context.text` for the current step\'s table and doc string, and `context.config` for the run\'s settings. Keep your own values under other names.', title: 'In behave' },
          ],
        },
        {
          title: 'One world object per scenario',
          body: [
            'Loose attributes on the context have two problems, and both grow with the number of steps. Nothing lists them: to learn what the steps share, you read every step. And the context accepts any name, so an assignment with a typo in it creates a new attribute instead of failing.',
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
    except Refused as refusal:
        context.refused = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
from cafe import Cafe


def before_scenario(context, scenario):
    context.cafe = Cafe()
    context.refusal = None
`, project: 'bare', title: 'Smell: loose attributes on the context', exits: 1 },
            'The café refused the toaster, and the step reports that the booking was accepted. The `When` stored the reason as `context.refused`; the `Then` read `context.refusal`, which `before_scenario` had set to `None`; nothing complained. A failure that gives the wrong cause sends whoever reads it to the wrong place: here, to the café\'s code, which is correct.',
            'The repair is to give the scenario\'s state one home: a small class, called a **world object**, made new in `before_scenario` and kept on the context under one name. Here it is, with the same typo in the `When`:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/world.py ===
from dataclasses import dataclass, field

from cafe import Cafe


@dataclass(slots=True)
class World:
    """Everything the steps of one scenario share."""

    cafe: Cafe = field(default_factory=Cafe)
    refusal: str | None = None
=== features/environment.py ===
from world import World


def before_scenario(context, scenario):
    context.world = World()
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.world.cafe.book(visitor, item)
    except Refused as refusal:
        context.world.refused = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    refusal = context.world.refusal
    assert refusal is not None, "the booking was accepted"
    assert refusal == reason, f"the booking was refused because {refusal}"
`, project: 'bare', exits: 1 },
            'Same typo, different result. A dataclass with `slots=True` has a fixed set of attributes, so the assignment fails on the line with the typo, and Python suggests the right name. (The traceback starts with the café\'s refusal, which the step was handling when the second error happened. The last line is the one that matters.) Correct `refused` to `refusal` and run it again.',
            'Everything the steps share now has one home, and that pays off in several ways:',
            { list: [
              'One place lists the state, with its types and its starting values. A new developer reads `world.py`, not every step.',
              'A misspelt name fails where it is written, not three steps later with the wrong message.',
              'Starting values live in the class, so no step has to check whether an attribute exists yet.',
              'Work that several steps need, such as finding a booking by name, can be a method on the world instead of a copy in each step.',
              'The scenario layer still does the cleaning up: the context holds one attribute, `world`, and `before_scenario` replaces it for every scenario.',
            ] },
            'The file lives at `features/world.py`. behave puts `features/` on Python\'s import path while it runs, so `environment.py` and the steps can both write `from world import World`.',
            { compare: 'The nearest thing in pytest is a function-scoped fixture that returns a fresh object for each test. The world object is that object, and `before_scenario` is the fixture function. The difference is who asks for it: a pytest test names its fixtures as parameters, and behave hands every step the same context.' },
            { aside: 'Cucumber-JS and Cucumber-Ruby build this in. Each scenario gets a new object called the World, and the steps run with it as `this` or `self`. behave has no World class, so you write one, and you can give it exactly the fields your steps need.' },
          ],
        },
        {
          title: 'A When records what happened',
          body: [
            'With one world in place, the flow between steps can be designed. A `When` does one thing to the café and records what happened. A `Then` reads the record and compares it with what the example says.',
            'The `When` never asserts. Whether the booking should have gone through is the `Then`\'s question. An example such as "a third booking is refused" needs its `When` to finish normally when the café says no, so that the `Then` can check the reason.',
            'Record the result, not a verdict. A booking that went through has a slot; a booking that was refused has a reason. Keep whichever happened, in a small value that says which it was. The world gains an `Outcome`, which is `None` until a `When` runs:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: Booking opens 14 days before the session

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then the booking is accepted
      And the booking is for the 10:00 slot

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet
=== features/world.py ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py ===
from datetime import datetime, time, timedelta

from behave import given, when, then

from cafe import SESSION_DATE, Refused
from world import Outcome


@given("it is {days:d} days before the session")
def step_impl(context, days):
    noon = datetime.combine(SESSION_DATE - timedelta(days=days), time(12, 0))
    context.world.cafe.clock.set(noon)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        booking = context.world.cafe.book(visitor, item)
    except Refused as refusal:
        context.world.outcome = Outcome(refusal=str(refusal))
    else:
        context.world.outcome = Outcome(booking=booking)


@then("the booking is accepted")
def step_impl(context):
    refusal = context.world.outcome.refusal
    assert refusal is None, f"the booking was refused because {refusal}"


@then("the booking is for the {slot} slot")
def step_impl(context, slot):
    booking = context.world.outcome.booking
    assert booking.slot == slot, f"the booking is for the {booking.slot} slot"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    found = context.world.outcome
    assert found.refusal is not None, f"the booking was accepted, for the {found.booking.slot} slot"
    assert found.refusal == reason, f"the booking was refused because {found.refusal}"
`, project: 'bare', expect: `Feature: Booking a repair

  Rule: Booking opens 14 days before the session

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session ... passed
      When Sam books a slot for a lamp ... passed
      Then the booking is accepted ... passed
      And the booking is for the 10:00 slot ... passed

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session ... passed
      When Sam books a slot for a lamp ... passed
      Then the booking is refused because booking has not opened yet ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
7 steps passed, 0 failed, 0 skipped
` },
            { table: { head: ['A When records', 'Because'], rows: [
              ['the booking it made', 'a `Then` can check the slot, the bench or the item without asking the café again'],
              ['the refusal\'s reason, in the café\'s words', 'the example names the reason, so the `Then` compares words, and its failure message can quote them'],
              ['not `True` or `False`', 'a flag says that something went wrong but not what, so a failure would have nothing to report'],
              ['not an assertion', 'an example about a refusal needs the `When` to finish when the café says no'],
            ] } },
            'Notice that the refused `Then` also checks for the opposite case. If the booking went through, it says so, and names the slot. A `Then` that reports what happened instead of what it expected saves the reader a trip into the code. Lesson 20 comes back to refusals and to failure messages.',
          ],
        },
        {
          title: 'Hidden coupling',
          body: [
            'Every `Then` depends on something an earlier step did. `Then the booking is refused because …` needs a `When` that tried to book. That coupling is the shape of an example, and it is fine as long as it shows: when the step a `Then` needs is missing, the `Then` should say so.',
            'Here someone has written an example with its event in a `Given` by mistake, so no `When` runs. Without help, the `Then` would read `context.world.outcome.refusal` while `outcome` is still `None`, and Python would report an `AttributeError` about `None`: a message about Python, not about the example. A helper that every `Then` calls turns it into a sentence:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A first booking is accepted
      Given Sam has booked a slot for a lamp
      Then the booking is accepted
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py ===
${outcomeSteps}`, project: 'bare', exits: 1 },
            'Change the `Given` to `When Sam books a slot for a lamp` and the example passes.',
            'A second kind of coupling is harder to see: a `Then` that works after one particular `When` and not after another that does the same job in the café.',
            { code: g`@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.last_booking = context.world.cafe.book(visitor, item)


@when("{visitor} accepts the offer for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.accept_offer(visitor, item)


@then("{visitor}'s booking is at {slot}")
def step_impl(context, visitor, slot):
    assert context.world.last_booking.slot == slot`, name: 'Smell: a Then that only works after one When' },
            '`Then Sam\'s booking is at 10:00` works after `When Sam books a slot for a lamp`. After `When Sam accepts the offer for a lamp`, which also gives Sam a booking, the `Then` finds no `last_booking`, because only the first `When` records one. Nothing in the feature file shows that the `Then` cares which `When` came before it. Two repairs work: every `When` that makes a booking records it the same way, or the `Then` asks the café for Sam\'s booking by name.',
            { code: g`@when("{visitor} accepts the offer for a {item}")
def step_impl(context, visitor, item):
    booking = context.world.cafe.accept_offer(visitor, item)
    context.world.outcome = Outcome(booking=booking)


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    booking = context.world.cafe.booking(visitor, item)
    assert booking.slot == slot, f"{visitor}'s {item} booking is at {booking.slot}"`, name: 'Repaired: every booking is recorded, and the Then asks by name' },
          ],
        },
        {
          title: 'execute_steps or a helper function',
          body: [
            'Sooner or later one step wants to do what other steps already do. behave lets a step definition run steps by their text, with `context.execute_steps`:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam holds 2 bookings
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused
from world import Outcome


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.book(visitor, item)


@given("{visitor} holds 2 bookings")
def step_impl(context, visitor):
    context.execute_steps(f"""
        Given {visitor} has booked a slot for a lamp
        And {visitor} has a booking for a kettle
    """)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        booking = context.world.cafe.book(visitor, item)
    except Refused as refusal:
        context.world.outcome = Outcome(refusal=str(refusal))
    else:
        context.world.outcome = Outcome(booking=booking)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    found = context.world.outcome
    assert found.refusal == reason, f"the booking was refused because {found.refusal}"
`, project: 'bare', exits: 1 },
            'It looks like reuse, and it works until someone rewords a step. When the team settled its vocabulary (lesson 13), "has a booking for a" became "has booked a slot for a", and one of the texts inside `execute_steps` was missed. Nothing noticed until the example ran. Then behave reported that `Given Sam holds 2 bookings` **failed**, as if the café had disagreed, with the real cause inside the message. It even printed a snippet offering to define the old wording again, which would bring back the step the team had retired.',
            'A dry run, which lesson 15 uses to find undefined steps, cannot see the problem at all. It matches each line of the feature file without running any step definition, so it never reads the text inside one:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam holds 2 bookings
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py (read-only) ===
from behave import given, when, then

from cafe import Refused
from world import Outcome


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.book(visitor, item)


@given("{visitor} holds 2 bookings")
def step_impl(context, visitor):
    context.execute_steps(f"""
        Given {visitor} has booked a slot for a lamp
        And {visitor} has a booking for a kettle
    """)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        booking = context.world.cafe.book(visitor, item)
    except Refused as refusal:
        context.world.outcome = Outcome(refusal=str(refusal))
    else:
        context.world.outcome = Outcome(booking=booking)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    found = context.world.outcome
    assert found.refusal == reason, f"the booking was refused because {found.refusal}"
`, project: 'bare', args: ['--dry-run'], expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam holds 2 bookings ... untested
      When Sam books a slot for a toaster ... untested
      Then the booking is refused because the booking limit is reached ... untested

0 features passed, 0 failed, 0 skipped, 1 untested
0 rules passed, 0 failed, 0 skipped, 1 untested
0 scenarios passed, 0 failed, 0 skipped, 1 untested
0 steps passed, 0 failed, 0 skipped, 3 untested
` },
            'Every step is "untested" and none is undefined, so the run exits successfully. The broken sub-step stays hidden until the example runs for real.',
            'What the two `Given` steps share is a piece of Python, so share it as Python: a plain function that both call.',
            { code: g`def book(world, visitor, item):
    """Book a slot, as every step that needs a booking made does."""
    return world.cafe.book(visitor, item)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    book(context.world, visitor, item)


@given("{visitor} holds 2 bookings")
def step_impl(context, visitor):
    for item in ("lamp", "kettle"):
        book(context.world, visitor, item)`, name: 'Repaired: a helper both steps call' },
            { table: { head: ['', 'execute_steps', 'A helper function'], rows: [
              ['Found by', 'matching text against patterns, when the step runs', 'its name, which your editor and linter can follow before anything runs'],
              ['When a step is reworded', 'the outer step fails at run time, and a dry run sees nothing', 'nothing changes: the helper has no wording'],
              ['Arguments', 'formatted into text and parsed back out', 'passed as Python values'],
              ['A failure', 'reported inside the outer step as a failed sub-step', 'a traceback that runs through the helper'],
            ] } },
            { tip: 'Wanting `execute_steps` is often a sign that two steps say the same thing in different words. Before writing the helper, ask whether one of the steps should go.' },
          ],
        },
        {
          title: 'Names are keys',
          body: [
            'In an example, a name means the same thing in every step. "Sam" in the `Given` is Sam in the `Then`, and "the lamp booking" is the booking Sam made for the lamp, wherever it appears. Step definitions should resolve a name the same way every time.',
            'The tempting shortcut is "the last one": the `Given` remembers the booking it made, and every later step that says "the booking" uses that. It works until an example has two.',
            { run: g`=== features/moving.feature (read-only) ===
Feature: Moving a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Moving one booking leaves the other where it was
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam moves the booking to 12:30
      Then Sam's lamp booking is at 12:30
=== features/world.py (read-only) ===
from dataclasses import dataclass, field

from cafe import Booking, Cafe


@dataclass(slots=True)
class World:
    cafe: Cafe = field(default_factory=Cafe)
    last_booking: Booking | None = None
=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/moving_steps.py ===
from behave import given, when, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.last_booking = context.world.cafe.book(visitor, item)


@when("{visitor} moves the booking to {slot}")
def step_impl(context, visitor, slot):
    booking = context.world.last_booking
    context.world.cafe.move(visitor, booking.item, slot)


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    booking = context.world.cafe.booking(visitor, item)
    assert booking.slot == slot, f"{visitor}'s {item} booking is at {booking.slot}"
`, project: 'bare', title: 'Smell: "the booking" means the last one made', exits: 1 },
            'The kettle moved, because it was booked last. The example does not say which booking moves, so the step guessed. The repair starts in the feature file: the step names the booking, and the step definition looks it up by that name.',
            { run: g`=== features/moving.feature (read-only) ===
Feature: Moving a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Moving one booking leaves the other where it was
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam moves the lamp booking to 12:30
      Then Sam's lamp booking is at 12:30
      And Sam's kettle booking is at 10:30
=== features/world.py (read-only) ===
from dataclasses import dataclass, field

from cafe import Cafe


@dataclass(slots=True)
class World:
    cafe: Cafe = field(default_factory=Cafe)
=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/moving_steps.py ===
from behave import given, when, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.book(visitor, item)


@when("{visitor} moves the {item} booking to {slot}")
def step_impl(context, visitor, item, slot):
    context.world.cafe.move(visitor, item, slot)


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    booking = context.world.cafe.booking(visitor, item)
    assert booking.slot == slot, f"{visitor}'s {item} booking is at {booking.slot}"
`, project: 'bare', expect: `Feature: Moving a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Moving one booking leaves the other where it was
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam moves the lamp booking to 12:30 ... passed
      Then Sam's lamp booking is at 12:30 ... passed
      And Sam's kettle booking is at 10:30 ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
5 steps passed, 0 failed, 0 skipped
` },
            'Here the café can find a booking from the names the example uses, Sam and the lamp, so the steps ask it every time and keep nothing. When the system identifies things by something the example never mentions, such as a booking reference or a database key, keep a dictionary on the world from the example\'s name to the system\'s thing, and look every name up through one method that fails clearly:',
            { code: g`@dataclass(slots=True)
class World:
    cafe: Cafe = field(default_factory=Cafe)
    bookings: dict[str, Booking] = field(default_factory=dict)  # "lamp": the lamp booking

    def booking(self, name):
        """The booking the example calls "the <name> booking"."""
        assert name in self.bookings, f"this example has no {name} booking; it has: {', '.join(self.bookings) or 'none'}"
        return self.bookings[name]`, name: 'features/world.py' },
            'Either way, a name the example never introduced fails with a message that says so and lists the names it does have, instead of a `KeyError` or, worse, a guess.',
          ],
        },
      ],
      takeaways: [
        'Each step is a separate function. State that steps share lives on the context, never in module-level variables, which last the whole run.',
        'The context is a stack of layers: test run, feature, rule, scenario. An assignment goes to the newest layer and disappears with it. Changing an object from an older layer changes it for everyone.',
        'Keep a scenario\'s state in one world object with a fixed set of fields, made new in `before_scenario`. A misspelt name then fails where it is written.',
        'A `When` records what happened, the booking or the refusal\'s reason, and never asserts. A `Then` reads the record and fails with a message that says what happened instead.',
        'Share code between steps with plain functions, not `context.execute_steps`, which breaks at run time when a step is reworded.',
        'A name in an example means the same thing in every step. Resolve it by name, not as "the last one".',
      ],
      quiz: [
        {
          q: 'A hook assigns a value in `before_feature`. Which layer holds the value, and when does it disappear?',
          options: [
            { t: 'The feature layer; it disappears after `after_feature`', ok: true, why: 'When `before_feature` runs, the feature\'s layer is the newest one, and an assignment always goes to the newest layer.' },
            { t: 'The test run layer; it lasts until the end of the run', why: 'The test run layer is the oldest one. An assignment goes to the newest, which at that moment is the feature\'s.' },
            { t: 'The first scenario\'s layer; it disappears when that scenario ends', why: 'No scenario has started when `before_feature` runs, so there is no scenario layer yet.' },
            { t: 'No particular layer: context attributes are global', why: 'That is what a module-level variable would be. The context is a stack, and each layer is removed when its part of the run ends.' },
          ],
        },
        {
          kind: 'predict',
          q: 'behave runs these files with `--no-capture`, so the hook\'s prints are shown, and the `null` formatter and `--no-summary`, so nothing else is. What does it print?',
          code: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: Sam books a lamp
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Lena books a jacket
      When Lena books a slot for a jacket
      Then Lena holds 1 booking
=== features/steps/booking_steps.py ===
from behave import when, then


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)
    context.visitor = visitor
    context.arrivals.append(visitor)


@then("{visitor} holds 1 booking")
def step_impl(context, visitor):
    assert len(context.cafe.bookings_for(visitor)) == 1
=== features/environment.py ===
from cafe import Cafe


def before_all(context):
    context.arrivals = []


def before_scenario(context, scenario):
    context.cafe = Cafe()
    print(scenario.name, context.arrivals, "visitor" in context)
`,
          project: 'bare',
          format: 'null',
          args: ['--no-capture', '--no-summary'],
          answer: 'Sam books a lamp [] False\nLena books a jacket [\'Sam\'] False',
          explain: '`context.visitor` was assigned in a step, so it lived in Sam\'s scenario layer and was gone when Lena\'s began. `context.arrivals` is one list in the run\'s layer: the step appended to it, and Lena\'s scenario still sees Sam in it.',
          hint: 'An assignment in a step goes to the scenario\'s layer. Appending changes the list itself, wherever it lives.',
        },
        {
          q: 'A `When` books a slot for Sam. What should it record on the world for the `Then` steps?',
          options: [
            { t: 'The booking it got, or the reason the café refused it', ok: true, why: 'That is what happened, in enough detail for any `Then` to check it and to say what happened instead when it fails.' },
            { t: '`True` if the booking went through, `False` if not', why: 'A flag loses the reason. A `Then` about the reason could not check it, and a failure message could not quote it.' },
            { t: 'Nothing; each `Then` should try the booking again and look at the result', why: 'Then the example has more than one event, and the second try changes the café: Sam would hold an extra booking.' },
            { t: 'Nothing; it should assert that the booking went through', why: 'A `When` does not assert. An example about a refusal needs the `When` to finish normally when the café says no.' },
          ],
        },
        {
          q: 'Which of these step definitions depends on one particular earlier step, without the feature file showing it?',
          code: g`@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.book(visitor, item)


@when("{visitor} cancels the {item} booking")
def step_impl(context, visitor, item):
    booking = context.world.cafe.booking(visitor, item)
    context.world.cafe.cancel(visitor, item)
    context.world.freed_slot = booking.slot


@when("{visitor} moves the {item} booking to {slot}")
def step_impl(context, visitor, item, slot):
    context.world.cafe.move(visitor, item, slot)


@then("the freed slot is free")
def step_impl(context):
    assert context.world.freed_slot in context.world.cafe.free_slots("electrical")


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    assert len(context.world.cafe.bookings_for(visitor)) == count`,
          lang: 'python',
          options: [
            { t: '`Then the freed slot is free`', ok: true, why: 'It reads `freed_slot`, which only the cancel step records. After "moves the lamp booking", which also frees a slot, it finds nothing.' },
            { t: '`When … cancels the … booking`', why: 'It writes `freed_slot` and reads only the café. It works after any `Given` that made the booking.' },
            { t: '`Then … holds … bookings`', why: 'It asks the café, so it gives the right answer after any step.' },
            { t: '`Given … has booked a slot for a …`', why: 'It needs only the café, which every scenario has.' },
          ],
        },
        {
          q: 'Two step definitions both need to fill a bench before putting a visitor on its waiting list. What should they share?',
          options: [
            { t: 'A plain Python function that both call', ok: true, why: 'It has a name your tools can follow, takes real arguments, and does not depend on any step\'s wording.' },
            { t: 'A call to `context.execute_steps` with the text of a step that fills the bench', why: 'The text becomes an interface that nothing checks. When the step is reworded, the call fails at run time, and a dry run cannot see it.' },
            { t: 'A call to the other step\'s function, `step_impl`, by name', why: 'Every definition is called `step_impl`, so the name means whichever was defined last in the file. behave finds steps by pattern, not by function name.' },
            { t: 'Nothing: copy the code into both', why: 'Then a change to how a bench is filled has to be made twice, and one copy will be missed.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these belong on a scenario\'s world object?',
          options: [
            { t: 'The café the scenario runs against', ok: true, why: 'Every step uses it, and each scenario needs its own.' },
            { t: 'What the scenario\'s `When` did: the booking or the refusal', ok: true, why: 'The `Then` steps read it, and it means nothing after the scenario.' },
            { t: 'The bookings the example has named, under those names', ok: true, why: 'They let every step resolve "the lamp booking" the same way.' },
            { t: 'A database connection that every scenario in the run shares', why: 'It lives for the whole run, so it belongs in the test run\'s layer. On a world that is made new for each scenario it would be opened again every time. Lesson 18 shows where it goes.' },
            { t: 'The slot a `Then` expects, such as "10:00"', why: 'That comes from the step\'s own text, as an argument. Storing it would hide where it came from.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'Which pytest feature is closest to behave\'s `context` with its scenario layer?',
          options: [
            { t: 'A function-scoped fixture that returns a fresh object for each test', ok: true, why: 'Each test gets its own, and it is thrown away afterwards, as the scenario layer is.' },
            { t: 'A module-level variable in `conftest.py`', why: 'That lives for the whole session, like a module-level variable in a steps file: the leak at the start of this lesson.' },
            { t: '`pytest.mark.parametrize`', why: 'That runs one test with several sets of inputs, which is closer to a scenario outline.' },
            { t: 'pytest\'s rewriting of `assert` statements', why: 'That is how pytest reports failures. It has nothing to do with sharing state between steps.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'a-world-object',
          title: 'Move the state onto a world object',
          level: 'warm-up',
          kind: 'fix',
          project: 'bare',
          prompt: [
            'These steps keep their state in loose attributes on the context. `environment.py` has already moved on: it makes a new `World` before every scenario and keeps it as `context.world`. Finish the move.',
            { list: [
              'Give `World` a `refusal` field, a string or `None`, that starts as `None`.',
              'Make every step keep its state on `context.world` and nothing else on the context.',
            ] },
            'The steps also hide a mistake, which the world object will find for you once they use it.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
${limitFeature}=== features/world.py ===
from dataclasses import dataclass, field

from cafe import Cafe


@dataclass(slots=True)
class World:
    """Everything the steps of one scenario share."""

    cafe: Cafe = field(default_factory=Cafe)
=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.refusal = None
    try:
        context.cafe.book(visitor, item)
    except Refused as refusal:
        context.refused = str(refusal)


@then("the booking is accepted")
def step_impl(context):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
`,
          solution: g`=== features/booking.feature (read-only) ===
${limitFeature}=== features/world.py ===
from dataclasses import dataclass, field

from cafe import Cafe


@dataclass(slots=True)
class World:
    """Everything the steps of one scenario share."""

    cafe: Cafe = field(default_factory=Cafe)
    refusal: str | None = None
=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.world.cafe.book(visitor, item)
    except Refused as refusal:
        context.world.refusal = str(refusal)


@then("the booking is accepted")
def step_impl(context):
    refusal = context.world.refusal
    assert refusal is None, f"the booking was refused because {refusal}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    refusal = context.world.refusal
    assert refusal is not None, "the booking was accepted"
    assert refusal == reason, f"the booking was refused because {refusal}"
`,
          hints: [
            'In `world.py`, add a line for the refusal under the line for `cafe`, with a type and a starting value.',
            'In the steps, `context.cafe` becomes `context.world.cafe` and `context.refusal` becomes `context.world.refusal`. The `When` no longer needs to reset the refusal, because every new world starts with `None`.',
            'The field is `refusal: str | None = None`. Run the tests after changing the steps: one assignment fails with an `AttributeError` that suggests the right name.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'The steps keep everything on the world', body: g`import re
names = set(re.findall(r"context\.(\w+)", read("features/steps/booking_steps.py")))
others = sorted(names - {"world"})
assert not others, "the steps still use " + ", ".join("context." + name for name in others) + "; keep that state on context.world"` },
            { label: 'World declares the refusal', body: g`import runpy
World = runpy.run_path("features/world.py")["World"]
world = World()
assert getattr(world, "refusal", "missing") is None, "give World a refusal field that starts as None"
assert not hasattr(world, "__dict__"), "keep slots=True on the dataclass, so that a misspelt name fails where it is written"` },
            { label: 'The refused example checks the refusal', body: g`must_catch("no-limit", message="Against a café with no limit the toaster is accepted, and the refused example still passes. Its Then must read the refusal the When recorded.")` },
          ],
        },
        {
          id: 'leaky-context',
          title: 'A refusal that outlives its example',
          level: 'core',
          kind: 'fix',
          project: 'bare',
          prompt: [
            '`environment.py` makes one list, `context.refusals`, for the whole run, and the `When` appends each refusal to it. Both examples pass in the order the file gives them. Run them the other way round and "A second booking is accepted" fails, because it finds the refusal that "A third booking is refused" left in the list.',
            'Fix the steps so that each example records its own outcome in the scenario\'s layer and passes whatever ran before it. `environment.py` is read-only. You may go on adding refusals to the run\'s list for a report, but no step may decide anything from it.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
${limitFeature}=== features/environment.py (read-only) ===
from cafe import Cafe


def before_all(context):
    # Every refusal in the run, for a report at the end.
    context.refusals = []


def before_scenario(context, scenario):
    context.cafe = Cafe()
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
    except Refused as refusal:
        context.refusals.append(str(refusal))


@then("the booking is accepted")
def step_impl(context):
    assert not context.refusals, f"the booking was refused because {context.refusals[-1]}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusals, "the booking was accepted"
    assert context.refusals[-1] == reason, f"the booking was refused because {context.refusals[-1]}"
`,
          solution: g`=== features/booking.feature (read-only) ===
${limitFeature}=== features/environment.py (read-only) ===
from cafe import Cafe


def before_all(context):
    # Every refusal in the run, for a report at the end.
    context.refusals = []


def before_scenario(context, scenario):
    context.cafe = Cafe()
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
        context.refusals.append(context.refusal)


@then("the booking is accepted")
def step_impl(context):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
`,
          hints: [
            'The list lives in the test run\'s layer, so every example appends to the same list. What belongs to one example has to live in that example\'s layer.',
            'An assignment in a step, such as `context.refusal = …`, writes to the scenario\'s layer, which behave removes when the scenario ends.',
            'In the `When`, set `context.refusal = None` after a booking that goes through and `context.refusal = str(refusal)` in the `except`. Make both `Then` steps read `context.refusal`.',
          ],
          tests: [
            { label: 'Both examples pass in file order', body: g`must_run()` },
            { label: 'Each example passes on its own', body: g`for example in scenarios():
    line = example.node["location"]["line"]
    alone = run(f"features/booking.feature:{line}")
    assert alone.ok, f"“{example.name}” fails when it runs alone: {alone.why()}"` },
            { label: 'They pass the other way round', body: g`import pathlib
head, *examples = read("features/booking.feature").split("\n\n    Example:")
reverse = pathlib.Path("features/reversed.feature")
reverse.write_text(head + "".join("\n\n    Example:" + example.rstrip("\n") for example in reversed(examples)) + "\n")
try:
    result = run("features/reversed.feature")
finally:
    reverse.unlink()
assert result.ok, "with the examples the other way round, " + result.why() + ". Something one example recorded is still there when the next one starts."` },
            { label: 'The run\'s list is only added to', body: g`import re
uses = re.findall(r"context\.refusals(\.\w+)?", read("features/steps/booking_steps.py"))
assert all(use == ".append" for use in uses), "a step may add to context.refusals for the report, and do nothing else with it: keep this example's refusal in the scenario's layer"` },
            { label: 'The refused example still checks the refusal', body: g`must_catch("limit-3", message="Against a café that allows three bookings the toaster is accepted, and the refused example still passes.")` },
          ],
        },
        {
          id: 'remember-the-refusal',
          title: 'Remember the refusal',
          level: 'core',
          project: 'bare',
          prompt: [
            'The feature gives three examples of the booking window. The `Given` steps and the world are written; the `When` and the two `Then` steps are not. Write them in `booking_steps.py`:',
            { list: [
              '`When {visitor} books a slot for a {item}` records an `Outcome` on `context.world.outcome`: the booking if the café accepted it, the reason as a string if it raised `Refused`. It never asserts.',
              '`Then the booking is accepted` and `Then the booking is refused because {reason}` read that outcome. When it is not what they expect, they fail with a message that says what happened instead, using the café\'s reason where there is one.',
              'When no `When` has run, a `Then` fails with an assertion whose message says that the example needs a `When`. A helper function that both `Then` steps call is a good place for that check.',
            ] },
          ],
          starter: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: At 18:00 the day before, booking has closed
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py ===
from datetime import datetime, time, timedelta

from behave import given, when, then

from cafe import SESSION_DATE, Refused
from world import Outcome


@given("it is {days:d} days before the session")
def step_impl(context, days):
    noon = datetime.combine(SESSION_DATE - timedelta(days=days), time(12, 0))
    context.world.cafe.clock.set(noon)


@given("it is the day before the session at {hour:d}:{minute:d}")
def step_impl(context, hour, minute):
    evening = datetime.combine(SESSION_DATE - timedelta(days=1), time(hour, minute))
    context.world.cafe.clock.set(evening)


# Write the When and the two Then steps here.
`,
          solution: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then the booking is accepted

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: At 18:00 the day before, booking has closed
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py ===
from datetime import datetime, time, timedelta

from behave import given, when, then

from cafe import SESSION_DATE, Refused
from world import Outcome


@given("it is {days:d} days before the session")
def step_impl(context, days):
    noon = datetime.combine(SESSION_DATE - timedelta(days=days), time(12, 0))
    context.world.cafe.clock.set(noon)


@given("it is the day before the session at {hour:d}:{minute:d}")
def step_impl(context, hour, minute):
    evening = datetime.combine(SESSION_DATE - timedelta(days=1), time(hour, minute))
    context.world.cafe.clock.set(evening)


def outcome(context):
    """What the scenario's When did. Fails, saying why, if no When has run."""
    found = context.world.outcome
    assert found is not None, "no When step has run, so there is nothing to check: the example needs a When before this Then"
    return found


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        booking = context.world.cafe.book(visitor, item)
    except Refused as refusal:
        context.world.outcome = Outcome(refusal=str(refusal))
    else:
        context.world.outcome = Outcome(booking=booking)


@then("the booking is accepted")
def step_impl(context):
    refusal = outcome(context).refusal
    assert refusal is None, f"the booking was refused because {refusal}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    found = outcome(context)
    assert found.refusal is not None, f"the booking was accepted, for the {found.booking.slot} slot"
    assert found.refusal == reason, f"the booking was refused because {found.refusal}"
`,
          hints: [
            'In the `When`, call `context.world.cafe.book(visitor, item)` inside `try`. Record `Outcome(refusal=str(refusal))` in `except Refused as refusal:` and `Outcome(booking=booking)` in `else:`.',
            'Write `def outcome(context):`. It asserts that `context.world.outcome is not None`, with a message that says a `When` is needed, and returns it.',
            'The accepted `Then` asserts `outcome(context).refusal is None`, with the reason in the message. The refused `Then` asserts first that there was a refusal, naming the slot if there was not, and then that the refusal equals `reason`.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'An accepted booking is checked', body: g`must_catch("opens-13", message="Against a café that opens 13 days before, the 14-day booking is refused, and the accepted example still passes. Its Then must fail when the outcome holds a refusal.")` },
            { label: 'A refusal is checked, reason and all', body: g`must_catch("opens-15")
must_catch("closes-19")` },
            { label: 'A wrong outcome fails with the café\'s words', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("Feature: Probe\n\n  Rule: Probe\n\n    Example: The example expects the wrong outcome\n      Given it is 15 days before the session\n      When Sam books a slot for a lamp\n      Then the booking is accepted\n")
try:
    result = run("features/probe.feature")
finally:
    probe.unlink()
(case,) = result.scenarios
assert case.status == "failed", f"15 days ahead the booking is refused, so 'Then the booking is accepted' should fail with an assertion; the example ended as {case.status}: {result.why()}"
assert "booking has not opened yet" in result.why(), "the failure should give the café's reason, so the reader knows what happened instead; it said: " + result.why()` },
            { label: 'A Then with no When says so', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("Feature: Probe\n\n  Rule: Probe\n\n    Example: Nothing is tried\n      Given it is 14 days before the session\n      Then the booking is accepted\n")
try:
    result = run("features/probe.feature")
finally:
    probe.unlink()
(case,) = result.scenarios
assert case.status == "failed", f"with no When, the Then should fail with an assertion, not end as {case.status}: {result.why()}"
assert "when" in result.why().lower(), "the failure should say that a When is missing; it said: " + result.why()` },
          ],
        },
        {
          id: 'helpers-not-steps',
          title: 'Helpers, not steps',
          level: 'core',
          kind: 'fix',
          project: 'bare',
          prompt: [
            '`Given Sam holds 2 bookings` runs two other steps by their text with `context.execute_steps`, and one of the texts still uses the wording the team retired. Replace the call with a plain function that both `Given` steps call, so that no step depends on another step\'s wording.',
            'Keep the same two items, a lamp and a kettle: the third example relies on both being at the electrical bench.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A third booking is refused
      Given Sam holds 2 bookings
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: The limit counts bookings at every bench
      Given Sam holds 2 bookings
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused
from world import Outcome


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.cafe.book(visitor, item)


@given("{visitor} holds 2 bookings")
def step_impl(context, visitor):
    context.execute_steps(f"""
        Given {visitor} has booked a slot for a lamp
        And {visitor} has a booking for a kettle
    """)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        booking = context.world.cafe.book(visitor, item)
    except Refused as refusal:
        context.world.outcome = Outcome(refusal=str(refusal))
    else:
        context.world.outcome = Outcome(booking=booking)


@then("the booking is accepted")
def step_impl(context):
    refusal = context.world.outcome.refusal
    assert refusal is None, f"the booking was refused because {refusal}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    found = context.world.outcome
    assert found.refusal is not None, f"the booking was accepted, for the {found.booking.slot} slot"
    assert found.refusal == reason, f"the booking was refused because {found.refusal}"
`,
          solution: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted

    Example: A third booking is refused
      Given Sam holds 2 bookings
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: The limit counts bookings at every bench
      Given Sam holds 2 bookings
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused
from world import Outcome


def book(world, visitor, item):
    """Book a slot for the visitor, as every step that needs a booking made does."""
    return world.cafe.book(visitor, item)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    book(context.world, visitor, item)


@given("{visitor} holds 2 bookings")
def step_impl(context, visitor):
    for item in ("lamp", "kettle"):
        book(context.world, visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        booking = book(context.world, visitor, item)
    except Refused as refusal:
        context.world.outcome = Outcome(refusal=str(refusal))
    else:
        context.world.outcome = Outcome(booking=booking)


@then("the booking is accepted")
def step_impl(context):
    refusal = context.world.outcome.refusal
    assert refusal is None, f"the booking was refused because {refusal}"


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    found = context.world.outcome
    assert found.refusal is not None, f"the booking was accepted, for the {found.booking.slot} slot"
    assert found.refusal == reason, f"the booking was refused because {found.refusal}"
`,
          hints: [
            'Run the tests: the failure names the sub-step that no longer matches. Correcting its wording would fix today\'s failure and leave the trap for the next rename.',
            'Write a module-level function, such as `def book(world, visitor, item):`, that makes one booking on `world.cafe` and returns it.',
            'Call `book(context.world, visitor, item)` in the `has booked a slot for a` step, and call it for a lamp and then a kettle in the `holds 2 bookings` step.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'No step runs other steps by their text', body: g`import re
code = re.sub(r"#[^\n]*", "", read("features/steps/booking_steps.py"))
assert not re.search(r"\bexecute_steps\s*\(", code), "replace context.execute_steps with a call to a function"` },
            { label: 'Both Given steps share one function', body: g`import re
source = read("features/steps/booking_steps.py")
helpers = [name for name in re.findall(r"^def (\w+)\(", source, re.M) if name != "step_impl"]
assert helpers, "write a module-level function, such as def book(world, visitor, item):, for the steps to share"
shared = [name for name in helpers if len(re.findall(rf"\b{name}\(", source)) >= 3]
assert shared, f"call {helpers[0]}() from both Given steps"` },
            { label: 'The examples still pin the limit', body: g`must_catch("limit-3")
must_catch("limit-per-bench", message="Against a café that counts the limit per bench, the bike is accepted. Keep the lamp and the kettle in the holds 2 bookings step.")` },
          ],
        },
        {
          id: 'the-lamp-booking',
          title: 'The lamp booking',
          level: 'stretch',
          project: 'bare',
          prompt: [
            'These examples talk about "the lamp booking" and "the kettle booking". Write the steps so that a name means the same booking in every step, whatever order the bookings were made in.',
            { list: [
              '`World` has a dictionary, `bookings`, from the name an example uses (`"lamp"`) to the booking. Write `World.booking(name)`, which returns the booking with that name. For a name the example never introduced, it fails with an assertion whose message names the missing booking and the ones the example has.',
              '`Given {visitor} has booked a slot for a {item}` books the slot and records the booking under the item\'s name.',
              '`When {visitor} moves the {name} booking to {slot}` looks the booking up by name, tries the move, and records an `Outcome`, as the lesson\'s `When` does for a booking.',
              '`Then the {name} booking is at {slot}` looks the booking up by name and checks its slot.',
            ] },
          ],
          starter: g`=== features/moving.feature (read-only) ===
Feature: Moving a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Moving one booking leaves the other where it was
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam moves the lamp booking to 12:30
      Then the lamp booking is at 12:30
      And the kettle booking is at 10:30

    Example: An hour before the slot, the booking cannot move
      Given Sam has booked a slot for a lamp
      And it is 09:00 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then the move is refused because it is too late to move it
      And the lamp booking is at 10:00
=== features/world.py ===
from dataclasses import dataclass, field

from cafe import Booking, Cafe


@dataclass(frozen=True)
class Outcome:
    """What a When step did: the booking it made, or the reason the café refused."""

    booking: Booking | None = None
    refusal: str | None = None


@dataclass(slots=True)
class World:
    """Everything the steps of one scenario share. environment.py makes a new one for each."""

    cafe: Cafe = field(default_factory=Cafe)
    outcome: Outcome | None = None
    bookings: dict[str, Booking] = field(default_factory=dict)  # "lamp": the lamp booking

    def booking(self, name):
        """The booking the example calls "the <name> booking"."""
        raise NotImplementedError("write World.booking")
=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/moving_steps.py ===
from datetime import datetime, time

from behave import given, when, then

from cafe import SESSION_DATE, Refused
from world import Outcome


@given("it is {hour:d}:{minute:d} on the day of the session")
def step_impl(context, hour, minute):
    context.world.cafe.clock.set(datetime.combine(SESSION_DATE, time(hour, minute)))


@then("the move is refused because {reason}")
def step_impl(context, reason):
    found = context.world.outcome
    assert found is not None, "no When step has run, so there is nothing to check"
    assert found.refusal is not None, "the move was accepted"
    assert found.refusal == reason, f"the move was refused because {found.refusal}"


# Write the booking Given, the moving When and the "is at" Then here.
`,
          solution: g`=== features/moving.feature (read-only) ===
Feature: Moving a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Moving one booking leaves the other where it was
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam moves the lamp booking to 12:30
      Then the lamp booking is at 12:30
      And the kettle booking is at 10:30

    Example: An hour before the slot, the booking cannot move
      Given Sam has booked a slot for a lamp
      And it is 09:00 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then the move is refused because it is too late to move it
      And the lamp booking is at 10:00
=== features/world.py ===
from dataclasses import dataclass, field

from cafe import Booking, Cafe


@dataclass(frozen=True)
class Outcome:
    """What a When step did: the booking it made, or the reason the café refused."""

    booking: Booking | None = None
    refusal: str | None = None


@dataclass(slots=True)
class World:
    """Everything the steps of one scenario share. environment.py makes a new one for each."""

    cafe: Cafe = field(default_factory=Cafe)
    outcome: Outcome | None = None
    bookings: dict[str, Booking] = field(default_factory=dict)  # "lamp": the lamp booking

    def booking(self, name):
        """The booking the example calls "the <name> booking"."""
        assert name in self.bookings, f"this example has no {name} booking; it has: {', '.join(self.bookings) or 'none'}"
        return self.bookings[name]
=== features/environment.py (read-only) ===
${freshWorld}=== features/steps/moving_steps.py ===
from datetime import datetime, time

from behave import given, when, then

from cafe import SESSION_DATE, Refused
from world import Outcome


@given("it is {hour:d}:{minute:d} on the day of the session")
def step_impl(context, hour, minute):
    context.world.cafe.clock.set(datetime.combine(SESSION_DATE, time(hour, minute)))


@then("the move is refused because {reason}")
def step_impl(context, reason):
    found = context.world.outcome
    assert found is not None, "no When step has run, so there is nothing to check"
    assert found.refusal is not None, "the move was accepted"
    assert found.refusal == reason, f"the move was refused because {found.refusal}"


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.world.bookings[item] = context.world.cafe.book(visitor, item)


@when("{visitor} moves the {name} booking to {slot}")
def step_impl(context, visitor, name, slot):
    booking = context.world.booking(name)
    try:
        context.world.cafe.move(visitor, booking.item, slot)
    except Refused as refusal:
        context.world.outcome = Outcome(refusal=str(refusal))
    else:
        context.world.outcome = Outcome(booking=booking)


@then("the {name} booking is at {slot}")
def step_impl(context, name, slot):
    booking = context.world.booking(name)
    assert booking.slot == slot, f"the {name} booking is at {booking.slot}"
`,
          hints: [
            '`World.booking` needs two lines: an `assert name in self.bookings` with a message built from `", ".join(self.bookings)`, then `return self.bookings[name]`.',
            'The `Given` keeps what `cafe.book` returns: `context.world.bookings[item] = context.world.cafe.book(visitor, item)`. The café moves a booking by changing that same object, so the dictionary always holds its current slot.',
            'The `When` gets `booking = context.world.booking(name)` and calls `context.world.cafe.move(visitor, booking.item, slot)` inside `try`, recording `Outcome(refusal=…)` or `Outcome(booking=booking)`. The `Then` compares `context.world.booking(name).slot` with `slot`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'World.booking finds names and refuses strangers', body: g`import runpy
World = runpy.run_path("features/world.py")["World"]
world = World()
world.bookings["lamp"] = "the lamp booking"
assert world.booking("lamp") == "the lamp booking", "World.booking(name) should return self.bookings[name]"
try:
    world.booking("radio")
except AssertionError as error:
    assert "radio" in str(error) and "lamp" in str(error), f"the message should name the missing booking and the ones there are; it was: {error}"
else:
    raise AssertionError("World.booking('radio') returned instead of failing")` },
            { label: 'Names, not order, decide which booking moves', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("Feature: Probe\n\n  Rule: Probe\n\n    Example: The second booking moves\n      Given Sam has booked a slot for a lamp\n      And Sam has booked a slot for a kettle\n      When Sam moves the kettle booking to 12:30\n      Then the kettle booking is at 12:30\n      And the lamp booking is at 10:00\n")
try:
    result = run("features/probe.feature")
finally:
    probe.unlink()
assert result.ok, "moving the kettle, the second booking made: " + result.why()` },
            { label: 'A name the example never used fails clearly', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("Feature: Probe\n\n  Rule: Probe\n\n    Example: A booking nobody made\n      Given Sam has booked a slot for a lamp\n      Then the radio booking is at 10:00\n")
try:
    result = run("features/probe.feature")
finally:
    probe.unlink()
(case,) = result.scenarios
assert case.status == "failed", f"'Then the radio booking is at 10:00' should fail with an assertion, not end as {case.status}: {result.why()}"
assert "radio" in result.why() and "lamp" in result.why(), "the failure should name the missing booking and the ones the example has; it said: " + result.why()` },
            { label: 'The refused move is checked', body: g`must_catch("change-1h", message="Against a café that allows moves up to 1 hour before, the 09:00 move goes through, and every example still passes. The When must record the outcome, and the Then must read it.")` },
          ],
        },
      ],
    },

    {
      id: 'hooks-and-isolation',
      title: 'Hooks, fixtures and isolation',
      category: part,
      minutes: 30,
      summary: 'Hooks in environment.py run around every feature, rule, scenario and step. Use them to give each scenario a clean world and to look after resources, keep them out of the story the feature tells, and check that no scenario depends on another.',
      topics: ['environment.py', 'The order of hooks', 'Fixtures and cleanup', 'Tags and fixtures', 'Isolation'],
      sections: [
        {
          title: 'environment.py and the order of hooks',
          body: [
            'Lesson 17 used hooks to set values and print them. This lesson is about the hooks themselves. behave reads `features/environment.py` before it runs anything, and calls each of these functions, if the file defines it, at the matching point of the run:',
            { table: { head: ['Hook', 'Called', 'Arguments'], rows: [
              ['`before_all`, `after_all`', 'once, at the start and the end of the run', '`context`'],
              ['`before_feature`, `after_feature`', 'around each feature file', '`context`, the feature'],
              ['`before_rule`, `after_rule`', 'around each `Rule`', '`context`, the rule'],
              ['`before_scenario`, `after_scenario`', 'around each scenario', '`context`, the scenario'],
              ['`before_step`, `after_step`', 'around each step', '`context`, the step'],
              ['`before_tag`, `after_tag`', 'for each tag, around the feature, rule or scenario it is written on', '`context`, the tag\'s name without the `@`'],
            ] } },
            'Here is every hook printing its name, around a feature, a rule and a scenario that each carry a tag. The steps print too.',
            { run: g`=== features/booking.feature ===
@booking
Feature: Booking a repair

  @r2
  Rule: A visitor holds at most 2 bookings in one session

    @boundary
    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then Sam holds 2 bookings
=== features/steps/booking_steps.py ===
from behave import given, when, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    print(f"    step: {visitor} has booked a slot for a {item}")


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    print(f"    step: {visitor} books a slot for a {item}")


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    print(f"    step: {visitor} holds {count} bookings")
=== features/environment.py ===
def before_all(context): print("before_all")
def before_feature(context, feature): print("before_feature")
def before_rule(context, rule): print("before_rule")
def before_scenario(context, scenario): print("before_scenario")
def before_step(context, step): print("  before_step")
def after_step(context, step): print("  after_step")
def after_scenario(context, scenario): print("after_scenario")
def after_rule(context, rule): print("after_rule")
def after_feature(context, feature): print("after_feature")
def after_all(context): print("after_all")
def before_tag(context, tag): print(f"before_tag {tag}")
def after_tag(context, tag): print(f"after_tag {tag}")
`, project: 'bare', format: 'null', args: ['--no-capture', '--no-summary'], expect: `before_all
before_tag booking
before_feature
before_tag r2
before_rule
before_tag boundary
before_scenario
  before_step
    step: Sam has booked a slot for a lamp
  after_step
  before_step
    step: Sam books a slot for a kettle
  after_step
  before_step
    step: Sam holds 2 bookings
  after_step
after_scenario
after_tag boundary
after_rule
after_tag r2
after_feature
after_tag booking
after_all
` },
            'Read it as brackets. Every `before_` hook has an `after_` partner, and the pairs nest: the step\'s pair inside the scenario\'s, the scenario\'s inside the rule\'s, the rule\'s inside the feature\'s. A tag\'s hooks wrap the hooks of the thing the tag is written on, so `before_tag booking` comes before `before_feature` and `after_tag booking` after `after_feature`. Each `before_tag` call is for a tag written on that line: the scenario\'s turn sees `boundary`, not the `booking` and `r2` it inherits.',
            'As in lesson 17, this cell runs with `--no-capture`, the `null` formatter and `--no-summary`, so that the prints are all you see.',
            { compare: '`environment.py` plays the part of `conftest.py`: a file of setup that the runner finds by its name. The hooks are setup and teardown at four scopes, and the fixtures in section 3 are the same idea as pytest\'s `yield` fixtures.' },
          ],
        },
        {
          title: 'A fresh world in before_scenario',
          body: [
            'Of all the hooks, one does most of the work in most projects: `before_scenario` makes a new world, so that each scenario starts from nothing. Here is what happens when the world is made one layer too high:',
            { run: g`=== features/booking.feature (read-only) ===
${limitFeature}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from world import World


# Smell: one world for the whole feature.
def before_feature(context, feature):
    context.world = World()
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`, project: 'bare', title: 'Smell: one world for the whole feature', exits: 1 },
            'The first scenario passes and leaves Sam holding two bookings. The second gets the same café, so its first step is refused. Change `before_feature` to `before_scenario` and run it again: both pass.',
            'The rule behind it: anything a scenario can change is either made new for each scenario or put back after it. The world is the easy part. Look also for these:',
            { list: [
              'module-level variables in steps files and helper modules, which last the whole run (lesson 17)',
              'objects made in `before_all` or `before_feature` that steps change, such as a list, a café or a database',
              'settings that one scenario changes: an environment variable, the rule book in `cafe.rules`, a clock',
              'files written to disk, and rows written to a real database',
            ] },
          ],
        },
        {
          title: 'Fixtures',
          body: [
            'Some things a hook sets up have to be taken down again: a server stopped, a folder deleted, a setting put back. Writing the two halves in separate hooks works, but they drift apart, and the teardown has to cope with a setup that never happened. behave\'s **fixtures** keep both halves in one generator function: the code before `yield` sets up, the code after it cleans up.',
            { code: g`from behave import fixture, use_fixture


@fixture
def database(context):
    context.database = Database()     # set up
    yield context.database
    context.database.stop()           # clean up


def before_all(context):
    use_fixture(database, context)`, name: 'features/environment.py' },
            '`use_fixture(database, context)` runs the code up to `yield` at once. It registers the rest as a **cleanup** on the context layer that is newest at that moment, and when behave removes that layer it runs the layer\'s cleanups, the most recent first. So the hook you call `use_fixture` from decides how long the fixture lasts:',
            { table: { head: ['use_fixture called from', 'Cleanup runs'], rows: [
              ['`before_all`', 'after `after_all`, at the end of the run'],
              ['`before_feature`', 'after `after_feature`'],
              ['`before_rule`', 'after `after_rule`'],
              ['`before_scenario`, a scenario\'s `before_tag`, or a step', 'after `after_scenario` (and the scenario\'s `after_tag`)'],
            ] } },
            'This café keeps its bookings in a plain list, but a real booking system keeps them in a database, which is slow to start and has to be stopped. `features/database.py` below is a stand-in for one. It keeps the bookings in a list, and prints when it starts, is emptied and stops. A `Cafe` can be given that list to keep its bookings in: `Cafe(bookings=database.bookings)`.',
            'Two fixtures: `database` for the run, and `world` for each scenario, whose cleanup empties the database. `after_scenario` prints each scenario\'s status, so that you can see where the cleanups fall.',
            { run: g`=== features/booking.feature ===
${limitFeature}=== features/database.py (read-only) ===
${databaseStandIn}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from behave import fixture, use_fixture

from cafe import Cafe
from database import Database
from world import World


@fixture
def database(context):
    context.database = Database()
    yield context.database
    context.database.stop()


@fixture
def world(context):
    context.world = World(cafe=Cafe(bookings=context.database.bookings))
    yield context.world
    context.database.empty()


def before_all(context):
    use_fixture(database, context)


def before_scenario(context, scenario):
    print(scenario.name)
    use_fixture(world, context)


def after_scenario(context, scenario):
    print(f"after_scenario: {scenario.status.name}")
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`, project: 'bare', format: 'null', args: ['--no-capture', '--no-summary'], expect: `database: started
A second booking is accepted
after_scenario: passed
database: emptied (2 removed)
A third booking is refused
after_scenario: passed
database: emptied (2 removed)
database: stopped (0 left)
` },
            'The database starts once, before any scenario. Each scenario\'s cleanup runs after `after_scenario` and empties it, so the next scenario finds it empty. The run\'s cleanup runs last and stops it. Cleanups run in the reverse of the order their setups ran, and that order is what makes them safe: the world, which uses the database, is put away before the database it uses is stopped.',
            'A cleanup runs whether the scenario passed or failed. That is the point of registering it: a failing assertion in a step cannot skip it. To see it, change the first example\'s last line to `Then the booking is refused because the booking limit is reached` and run the cell again. That scenario now ends as failed, and the database is emptied after it all the same.',
            { aside: 'A step or hook can also register a one-off cleanup without writing a fixture: `context.add_cleanup(function, *arguments)` adds it to the newest layer, as `use_fixture` does with the code after `yield`.', title: 'In behave' },
            { compare: 'A behave fixture is a pytest `yield` fixture. The difference is how the scope is chosen. In pytest it is an argument, `scope="session"`; in behave it is the layer that is newest when `use_fixture` runs.' },
          ],
        },
        {
          title: 'From a tag to a fixture',
          body: [
            'Some resources only a few scenarios need. Starting them for every scenario wastes time, and starting them in a `Given` puts plumbing into the story. A tag sits in between: the scenario says that it needs the resource, and a `before_tag` hook provides it.',
            'The café team has such a case. In the real system, the database is what stops two visitors holding the same slot, so the team runs the example about a taken slot against the database as well, and the rest against the café in memory. behave has a helper for this shape. Name the tags `fixture.` followed by a name, keep a dictionary from tag to fixture, and pass each tag to `use_fixture_by_tag`:',
            { run: g`=== features/booking.feature (read-only) ===
${taggedFeature}=== features/database.py (read-only) ===
${databaseStandIn}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from behave import fixture
from behave.fixture import use_fixture_by_tag

from cafe import Cafe
from database import Database
from world import World


@fixture
def database(context):
    context.database = Database()
    yield context.database
    context.database.stop()


FIXTURES = {"fixture.database": database}


def before_tag(context, tag):
    if tag.startswith("fixture."):
        use_fixture_by_tag(tag, context, FIXTURES)


def before_scenario(context, scenario):
    print(scenario.name)
    store = context.database.bookings if "database" in context else []
    context.world = World(cafe=Cafe(bookings=store))
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`, project: 'bare', format: 'null', args: ['--no-capture', '--no-summary'], expect: `A second booking is accepted
A lamp goes to the first free slot
database: started
A taken slot cannot be booked again
database: stopped (1 left)
` },
            'Only the tagged scenario starts a database, and it stops when that scenario ends, because a scenario\'s `before_tag` runs in the scenario\'s layer. The database starts before the scenario\'s name is printed: tag hooks come before `before_scenario`, as section 1 showed. `before_scenario` then finds `database` on the context and builds the café on it. Sam\'s booking is the one left in it when it stops.',
            'The dictionary also catches mistakes. A tag that starts with `fixture.` but is not in it is an error, not a tag that quietly does nothing:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A booking takes one free slot on the bench that repairs the item

    @fixture.databse
    Example: A taken slot cannot be booked again
      Given Sam has booked the 10:00 slot for a lamp
      When Lena books the 10:00 slot for a kettle
      Then the booking is refused because the 10:00 slot is taken
=== features/database.py (read-only) ===
${databaseStandIn}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
from behave import fixture
from behave.fixture import use_fixture_by_tag

from cafe import Cafe
from database import Database
from world import World


@fixture
def database(context):
    context.database = Database()
    yield context.database
    context.database.stop()


FIXTURES = {"fixture.database": database}


def before_tag(context, tag):
    if tag.startswith("fixture."):
        use_fixture_by_tag(tag, context, FIXTURES)


def before_scenario(context, scenario):
    store = context.database.bookings if "database" in context else []
    context.world = World(cafe=Cafe(bookings=store))
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`, project: 'bare', exits: 1 },
            'behave reports a hook error, and the scenario\'s steps are not run. Without the dictionary, an `if tag == "fixture.database"` in `before_tag` would skip the misspelt tag, and the example would quietly run without the database it asked for.',
          ],
        },
        {
          title: 'What a hook must not do',
          body: [
            'Hooks are invisible to whoever reads the feature. That is what makes them right for plumbing and wrong for anything else. A useful test: if the hook were deleted, would a reader of the feature be surprised by what the examples claim? A new café, a database, a diagnostic print: no. Sam already holding a booking: yes.',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then the booking is accepted
      And Sam holds 2 bookings
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from world import World


def before_scenario(context, scenario):
    context.world = World()
    # Smell: most examples need Sam to hold a booking already, so every scenario starts with one.
    context.world.cafe.book("Sam", "lamp")
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`, project: 'bare', title: 'Smell: business context hidden in a hook', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      When Sam books a slot for a kettle ... passed
      Then the booking is accepted ... passed
      And Sam holds 2 bookings ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
3 steps passed, 0 failed, 0 skipped
` },
            'It passes, and it reads wrong: "a second booking" with no first one, and two bookings held after one is made. Noor, reading the file, would think the café counts wrong. The next developer to write an example would not know that Sam starts every scenario with a lamp, and an example about which slot a booking gets would pass or fail for reasons the feature does not show.',
            'Everything an example depends on to be true belongs in a `Given`, where the reader can see it. Move the booking out of the hook and into the example:',
            { code: g`Example: A second booking is accepted
  Given Sam has booked a slot for a lamp
  When Sam books a slot for a kettle
  Then the booking is accepted
  And Sam holds 2 bookings`, lang: 'gherkin', name: 'Repaired: features/booking.feature' },
            { table: { head: ['Belongs in a hook', 'Belongs in a Given'], rows: [
              ['a new, empty café for each scenario', 'bookings that visitors already hold'],
              ['starting, emptying and stopping a database', 'a full bench'],
              ['putting a changed setting back', '"it is 15 days before the session"'],
              ['diagnostics and reports', 'anything a `Then` depends on'],
            ] } },
            { pitfall: 'A tag does not fix hidden context. A tag such as `@sam_has_a_lamp` that a hook turns into a booking still keeps the booking out of the example\'s steps: the reader sees a label, not the fact. Tags suit plumbing, such as which database a scenario runs against.' },
          ],
        },
        {
          title: 'Expensive resources: build once, reset for each scenario',
          body: [
            'A real database takes seconds to start. Starting one for every scenario multiplies that by the size of the suite. The usual compromise is the one section 3\'s cell made: start it once for the run, and make each scenario start with it empty. That is `use_fixture(database, …)` in `before_all` and a `world` fixture whose cleanup empties the database.',
            'The compromise has a price. The database now lives in the test run\'s layer, so anything a scenario leaves in it, the next scenario finds. Forget the reset and section 2\'s failure comes back:',
            { run: g`=== features/booking.feature (read-only) ===
${limitFeature}=== features/database.py (read-only) ===
${databaseStandIn}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
${leakyEnvironment}=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`, project: 'bare', title: 'Smell: built once, never reset', exits: 1 },
            'The database\'s last line says it stopped with two bookings still in it. Add `context.database.empty()` after the `yield` in `world` and the example passes.',
            'Where to reset is a choice. Emptying in the cleanup leaves the database tidy after each scenario. Emptying at the start of each scenario as well also copes with a database that an earlier, interrupted run left full, which a real database, unlike this stand-in, outlives. Whichever you choose, the reset has to cover everything a scenario can change: every table, every queue, every folder.',
          ],
        },
        {
          title: 'Diagnostics when a step fails',
          body: [
            'When a `Then` fails, its message says what it expected and what it found. Often you also want the state around the failure: the door list, the messages the café sent, what the `When` recorded. An `after_step` hook can print that whenever a step has failed.',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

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
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from world import World


def before_scenario(context, scenario):
    context.world = World()
    print(f"A new world for {scenario.name!r}")


def after_step(context, step):
    if step.status == "failed":
        world = context.world
        print("The door list:")
        for slot, visitor, item, status in world.cafe.door_list():
            print(f"  {slot}  {visitor}  {item}  {status}")
        print(f"What the When recorded: {world.outcome}")
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`, project: 'bare', exits: 1 },
            'The second example claims a third booking that the café refused, so its `Then` fails, and the hook\'s report appears under it: two bookings on the door list, and the refusal the `When` recorded. This cell runs with behave\'s usual capture, which is why nothing else is shown. behave holds back what is printed while a scenario runs, by its steps and by the hooks around it, and shows it under the scenario only if the scenario fails. "A new world for \'A second booking is accepted\'" was printed too, and kept back, because that scenario passed.',
            'Two kinds of output are never held back: what `before_all` prints, and what the cleanups at the very end of the run print. That is why the stand-in database\'s first and last lines appear in sections 6 and 8 even without `--no-capture`.',
            'Print what a person could observe and what the steps recorded, in the café\'s terms. The failure\'s traceback is behave\'s job, and a dump of every attribute on the context buries the line that matters.',
          ],
        },
        {
          title: 'Proving isolation',
          body: [
            'Isolation is a claim, and like every claim in this course it can be checked. Leaks are worst when they make a wrong example pass. In this feature the second example forgot a `Given`: Lena\'s kettle only takes the 10:30 slot if someone already holds 10:00. The environment is section 6\'s, the database that is never emptied.',
            { run: g`=== features/slots.feature (read-only) ===
${slotsFeature}=== features/database.py (read-only) ===
${databaseStandIn}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${leakyEnvironment}=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`, project: 'bare', expect: `database: started
Feature: Free slots

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: Sam's lamp goes to the first free slot
      When Sam books a slot for a lamp ... passed
      Then Sam's lamp booking is at 10:00 ... passed

    Example: Lena's kettle takes the next free slot
      When Lena books a slot for a kettle ... passed
      Then Lena's kettle booking is at 10:30 ... passed

database: stopped (2 left)
1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'Both pass, because Sam\'s lamp from the first example is still in the database when the second runs. The only clue is the database\'s last line: it stopped with two bookings in it. The first check that finds the problem is to **run each scenario on its own**. behave runs only the scenario that starts on a given line when you add the line number to the file name: `behave features/slots.feature:9`.',
            { run: g`=== features/slots.feature (read-only) ===
${slotsFeature}=== features/database.py (read-only) ===
${databaseStandIn}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py (read-only) ===
${leakyEnvironment}=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`, project: 'bare', args: ['features/slots.feature:9'], exits: 1 },
            'Alone, Lena\'s kettle gets 10:00, and the example fails. Two things were wrong, and the leak hid both: the environment never emptied the database, and the example depended on a booking it never made.',
            'The second check is to **run the suite in another order**. behave 1.3 has no option to shuffle scenarios, but it runs feature files in the order you name them (`behave features/b.feature features/a.feature`), and you can reverse the examples in a copy of a file. A suite whose scenarios pass alone and in either order has no leak those checks can find.',
            { native: 'On your machine, a short loop runs every scenario of a file on its own: `for line in $(grep -n "Example:" features/slots.feature | cut -d: -f1); do uv run behave "features/slots.feature:$line"; done`. Add it to a pull request\'s checks when a suite starts to flicker.' },
            'Lesson 23 comes back to this when it splits a suite into parallel runs, which only work if every scenario is isolated.',
          ],
        },
      ],
      takeaways: [
        'behave calls hooks from `features/environment.py` around the run, each feature, rule, scenario and step, and each tag. The `before_` and `after_` pairs nest like brackets.',
        'Make a new world in `before_scenario`. Anything a scenario can change is made new for it or put back after it.',
        'A fixture is a generator: setup before `yield`, cleanup after. `use_fixture` ties the cleanup to the newest layer, and cleanups run in reverse order, even after a failure.',
        'A `fixture.` tag, a dictionary and `use_fixture_by_tag` give a resource only to the scenarios that ask for it, and turn a misspelt tag into an error.',
        'Hooks do plumbing. Anything an example depends on to be true goes in a `Given`.',
        'Build expensive resources once and reset them for every scenario. Check isolation by running each scenario alone and the suite in another order.',
      ],
      quiz: [
        {
          kind: 'predict',
          q: 'behave runs these files with `--no-capture`, the `null` formatter and `--no-summary`, so only the prints are shown. The steps print nothing, and the `Then` fails. What does it print?',
          code: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    @boundary
    Example: A second booking is accepted
      Given Sam has booked a slot for a lamp
      When Sam books a slot for a kettle
      Then the booking is accepted
=== features/steps/booking_steps.py ===
from behave import given, when, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    pass


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    pass


@then("the booking is accepted")
def step_impl(context):
    assert False, "the booking was refused because the booking limit is reached"
=== features/environment.py ===
from behave import fixture, use_fixture


@fixture
def database(context):
    print("database started")
    yield
    print("database stopped")


def before_rule(context, rule):
    print("before_rule")


def before_tag(context, tag):
    print(f"before_tag {tag}")


def before_scenario(context, scenario):
    print("before_scenario")
    use_fixture(database, context)


def after_scenario(context, scenario):
    print(f"after_scenario: {scenario.status.name}")


def after_tag(context, tag):
    print(f"after_tag {tag}")


def after_rule(context, rule):
    print("after_rule")
`,
          project: 'bare',
          format: 'null',
          args: ['--no-capture', '--no-summary'],
          exits: 1,
          answer: 'before_rule\nbefore_tag boundary\nbefore_scenario\ndatabase started\nafter_scenario: failed\nafter_tag boundary\ndatabase stopped\nafter_rule',
          explain: 'The tag\'s hooks wrap the scenario\'s. The fixture was used in `before_scenario`, so its cleanup belongs to the scenario\'s layer, which behave removes after `after_scenario` and `after_tag`, and before `after_rule`. The failed `Then` changes nothing about that: the cleanup runs anyway.',
          hint: 'A cleanup runs when its layer is removed, after every `after_` hook of that layer, whether the scenario passed or not.',
        },
        {
          q: '`use_fixture` is called in `before_feature`. When does the fixture\'s cleanup run?',
          options: [
            { t: 'After `after_feature`, when the feature\'s layer is removed', ok: true, why: 'The cleanup is registered on the newest layer when `use_fixture` runs, which in `before_feature` is the feature\'s.' },
            { t: 'After each scenario in the feature', why: 'That would need the cleanup on each scenario\'s layer. Scenario layers do not exist yet when `before_feature` runs.' },
            { t: 'At the end of the run', why: 'Only a fixture used in `before_all` lasts that long.' },
            { t: 'As soon as `before_feature` returns', why: 'Then the resource would be gone before any scenario could use it. The code after `yield` waits for the layer to end.' },
          ],
        },
        {
          q: 'Every example in the waiting-list feature needs the electrical bench to be full. Where should that go?',
          options: [
            { t: 'In the examples, as a `Given` (or a `Background` they share)', ok: true, why: 'The examples depend on it to be true, so the reader must be able to see it.' },
            { t: 'In `before_scenario`, so the examples stay short', why: 'Then the examples claim things about a waiting list for a bench that, as far as the reader can see, has free slots.' },
            { t: 'In a `before_tag` hook, triggered by a `@full_bench` tag', why: 'A tag is a label, not a step. The fact the examples depend on is still hidden in Python.' },
            { t: 'In `before_all`, so the bench is filled only once', why: 'That hides the fact and shares one café between scenarios, which leaks.' },
          ],
        },
        {
          q: 'Every scenario needs a new, empty café. Where should it be made?',
          options: [
            { t: 'In `before_scenario`, as part of a new world', ok: true, why: 'It is plumbing: no example depends on anything about it except that it starts empty, which every reader assumes.' },
            { t: 'In a `Given the café is empty` step at the top of every example', why: 'It tells the reader nothing they did not assume, and every example pays for it in length.' },
            { t: 'In `before_all`, to save time', why: 'Then every scenario shares one café, and each inherits the bookings of the ones before it.' },
            { t: 'In the first step that needs it, if it does not exist yet', why: 'Then which step creates it depends on the example, and a café from an earlier scenario on an older layer would be found and reused.' },
          ],
        },
        {
          q: 'A stand-in mail server takes three seconds to start, and holds nothing once its inbox is emptied. Where should its fixture be used?',
          options: [
            { t: 'In `before_all`, with the inbox emptied for each scenario', ok: true, why: 'Build the expensive part once and reset the cheap part for every scenario: section 6\'s compromise.' },
            { t: 'In `before_scenario`', why: 'Three seconds for every scenario. With two hundred scenarios that is ten minutes of starting servers.' },
            { t: 'In a module-level variable in `environment.py`', why: 'Nothing would stop it at the end of the run, and nothing would empty it between scenarios.' },
            { t: 'In a `Given the mail server is running` step', why: 'That is plumbing in the story. Noor does not need to know there is a mail server in the tests.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these are signs that scenarios share state?',
          options: [
            { t: 'A scenario passes in the full run and fails when run alone', ok: true, why: 'Something an earlier scenario left behind is doing part of its work.' },
            { t: 'The suite passes with the feature files in one order and fails in another', ok: true, why: 'One file\'s scenarios depend on what another file\'s left behind.' },
            { t: 'A scenario fails only when one particular other scenario ran before it', ok: true, why: 'That scenario leaves something behind, or this one depends on something it should set up itself.' },
            { t: 'A scenario fails the same way every time, alone or in the suite', why: 'A failure that does not depend on order is about the example, the binding or the system, not about shared state.' },
            { t: 'An example fails against a café with a planted fault', why: 'That is the example doing its job: it catches the fault.' },
          ],
          hint: 'There are three.',
        },
        {
          q: 'An `after_step` hook runs when a step has failed. What is most useful for it to print?',
          options: [
            { t: 'What a person could observe at that moment, such as the door list, and what the `When` recorded', ok: true, why: 'That is the state that explains the failure, in the café\'s terms.' },
            { t: 'Every attribute on the context', why: 'The line that matters is buried among behave\'s own attributes and the steps\' internals.' },
            { t: 'The failure\'s traceback', why: 'behave prints that already, under the failing step.' },
            { t: 'Nothing: the assertion message is enough', why: 'The message says what the `Then` checked. The state around it often says why, and costs nothing when everything passes, because behave shows a hook\'s output only for a failing scenario.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'fresh-world',
          title: 'A fresh world for every scenario',
          level: 'warm-up',
          project: 'bare',
          prompt: [
            'The steps keep everything on `context.world`, but nothing makes a world yet. Write the hook in `environment.py` that gives every scenario a new `World`, so that each example passes in any order and on its own.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
${limitFeature}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from world import World


# Give every scenario a new World, kept as context.world.
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`,
          solution: g`=== features/booking.feature (read-only) ===
${limitFeature}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from world import World


def before_scenario(context, scenario):
    context.world = World()
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`,
          hints: [
            'Which hook does behave call at the start of every scenario?',
            'It takes two arguments, `context` and `scenario`, and assigns to `context.world`.',
            '`def before_scenario(context, scenario):` with one line in it: `context.world = World()`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'Each example passes on its own', body: g`for example in scenarios():
    line = example.node["location"]["line"]
    alone = run(f"features/booking.feature:{line}")
    assert alone.ok, f"“{example.name}” fails when it runs alone: {alone.why()}"` },
            { label: 'They pass the other way round', body: g`import pathlib
head, *examples = read("features/booking.feature").split("\n\n    Example:")
reverse = pathlib.Path("features/reversed.feature")
reverse.write_text(head + "".join("\n\n    Example:" + example.rstrip("\n") for example in reversed(examples)) + "\n")
try:
    result = run("features/reversed.feature")
finally:
    reverse.unlink()
assert result.ok, "with the examples the other way round, " + result.why()` },
            { label: 'The world is made in before_scenario', body: g`import re
assert re.search(r"^def before_scenario\(", read("features/environment.py"), re.M), "make the world in before_scenario, which behave calls at the start of every scenario"` },
          ],
        },
        {
          id: 'fixture-with-cleanup',
          title: 'A fixture that cleans up',
          level: 'core',
          project: 'bare',
          prompt: [
            'Run these examples against the stand-in database in `database.py`. Write two fixtures in `environment.py` and use them:',
            { list: [
              '`database` starts one `Database` for the whole run, keeps it as `context.database`, and stops it when the run ends.',
              '`world` makes a new `World` for each scenario, whose café keeps its bookings in the database: `Cafe(bookings=context.database.bookings)`. When the scenario is over, it empties the database.',
            ] },
            'Each fixture is a generator with `@fixture`: setup, `yield`, cleanup. Use each one with `use_fixture` from the hook whose layer it should last for. The tests read `database.log` to see when the database started, was emptied and stopped, including after a scenario that fails.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
${threeExamples}=== features/database.py (read-only) ===
${databaseStandIn}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from behave import fixture, use_fixture

from cafe import Cafe
from database import Database
from world import World


# Write the database and world fixtures, and use them.
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`,
          solution: g`=== features/booking.feature (read-only) ===
${threeExamples}=== features/database.py (read-only) ===
${databaseStandIn}=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
${fixturesEnvironment}=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`,
          hints: [
            'A fixture looks like `@fixture` over `def database(context):`, with `yield` between the setup and the cleanup.',
            'The database lasts the run, so use it from `before_all`. The world lasts a scenario, so use it from `before_scenario`. Cleanups run when those layers end.',
            'In `world`: `context.world = World(cafe=Cafe(bookings=context.database.bookings))`, then `yield context.world`, then `context.database.empty()`. In `database`: make the `Database`, `yield` it, then call `stop()`.',
          ],
          tests: [
            { label: 'Every example passes, using fixtures', body: g`must_run()
source = read("features/environment.py")
assert "@fixture" in source and "use_fixture(" in source and "yield" in source, "write the setup and cleanup as fixtures: functions under @fixture with a yield, used with use_fixture"` },
            { label: 'One database for the whole run, stopped at the end', body: g`import pathlib
log = pathlib.Path("database.log")
log.unlink(missing_ok=True)
result = run()
assert result.ok, result.why()
lines = log.read_text().splitlines() if log.exists() else []
assert lines, "no database was started: make one in the database fixture and use it from before_all"
starts = lines.count("started")
assert starts == 1, f"the database was started {starts} times; start it once, by using the fixture from before_all"
assert lines[-1].startswith("stopped") and sum(line.startswith("stopped") for line in lines) == 1, "stop the database once, after every scenario: in the database fixture, after its yield"` },
            { label: 'Emptied as each scenario ends', body: g`import pathlib
log = pathlib.Path("database.log")
log.unlink(missing_ok=True)
run()
lines = log.read_text().splitlines() if log.exists() else []
emptied = [line for line in lines if line.startswith("emptied")]
assert len(emptied) == 3, f"the database was emptied {len(emptied)} times for 3 scenarios; empty it in the world fixture, after its yield"
assert lines and lines[-1] == "stopped (0 left)", f"when the run ended the database still held bookings ({lines[-1] if lines else 'no log'}): empty it as each scenario ends, not as the next begins"` },
            { label: 'A failing scenario is cleaned up too', body: g`import pathlib
probe = pathlib.Path("features/a_probe.feature")
probe.write_text("Feature: Probe\n\n  Rule: Probe\n\n    Example: An example that fails\n      Given Sam has booked a slot for a lamp\n      When Sam books a slot for a kettle\n      Then the booking is refused because the booking limit is reached\n")
log = pathlib.Path("database.log")
log.unlink(missing_ok=True)
try:
    result = run()
finally:
    probe.unlink()
assert result.failed == ["An example that fails"], f"only the probe's example should fail, which runs first: {result.why()}"
lines = log.read_text().splitlines() if log.exists() else []
emptied = [line for line in lines if line.startswith("emptied")]
assert len(emptied) == 4, f"the database was emptied {len(emptied)} times for 4 scenarios, one of which failed: a cleanup after yield runs even when a step fails"` },
            { label: 'Each example passes on its own', body: g`for example in scenarios():
    line = example.node["location"]["line"]
    alone = run(f"features/booking.feature:{line}")
    assert alone.ok, f"“{example.name}” fails when it runs alone: {alone.why()}"` },
          ],
        },
        {
          id: 'tag-to-fixture',
          title: 'From a tag to a fixture',
          level: 'core',
          project: 'bare',
          prompt: [
            'One example is tagged `@fixture.database`: the team runs it against the database, because in the real system the database is what stops a slot being taken twice. The other examples run against a café in memory.',
            'Change `environment.py` so that:',
            { list: [
              'a `before_tag` hook passes every tag that starts with `fixture.` to `use_fixture_by_tag`, with a dictionary from `"fixture.database"` to the `database` fixture in `fixtures.py`;',
              '`before_scenario` builds the café on `context.database.bookings` when the scenario has a database, and an ordinary café when it does not.',
            ] },
            'The fixture starts a database for one scenario and stops it when the scenario ends. The tests read `database.log`.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
${taggedFeature}=== features/database.py (read-only) ===
${databaseStandIn}=== features/fixtures.py (read-only) ===
from behave import fixture

from database import Database


@fixture
def database(context):
    """A database for the scenario, layer or run that uses it, stopped when that ends."""
    context.database = Database()
    yield context.database
    context.database.stop()
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from behave.fixture import use_fixture_by_tag

from cafe import Cafe
from fixtures import database
from world import World


def before_scenario(context, scenario):
    context.world = World()
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`,
          solution: g`=== features/booking.feature (read-only) ===
${taggedFeature}=== features/database.py (read-only) ===
${databaseStandIn}=== features/fixtures.py (read-only) ===
from behave import fixture

from database import Database


@fixture
def database(context):
    """A database for the scenario, layer or run that uses it, stopped when that ends."""
    context.database = Database()
    yield context.database
    context.database.stop()
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from behave.fixture import use_fixture_by_tag

from cafe import Cafe
from fixtures import database
from world import World

FIXTURES = {"fixture.database": database}


def before_tag(context, tag):
    if tag.startswith("fixture."):
        use_fixture_by_tag(tag, context, FIXTURES)


def before_scenario(context, scenario):
    store = context.database.bookings if "database" in context else []
    context.world = World(cafe=Cafe(bookings=store))
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`,
          hints: [
            'A scenario\'s `before_tag` runs before its `before_scenario`, in the same layer, so a database the tag starts is already on the context when the world is made.',
            'The dictionary is `FIXTURES = {"fixture.database": database}`, and `before_tag(context, tag)` calls `use_fixture_by_tag(tag, context, FIXTURES)` when `tag.startswith("fixture.")`.',
            'In `before_scenario`, `"database" in context` tells you whether a tag started one. Build `World(cafe=Cafe(bookings=context.database.bookings))` if so, and `World()` if not.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'Only the tagged example starts a database', body: g`import pathlib
log = pathlib.Path("database.log")
log.unlink(missing_ok=True)
result = run()
assert result.ok, result.why()
lines = log.read_text().splitlines() if log.exists() else []
starts = lines.count("started")
assert starts == 1, f"a database was started {starts} times; only the example tagged @fixture.database should start one, from before_tag"
assert sum(line.startswith("stopped") for line in lines) == 1, "the tagged example's database should be stopped when it ends"` },
            { label: 'The tagged example keeps its bookings in the database', body: g`import pathlib
log = pathlib.Path("database.log")
log.unlink(missing_ok=True)
run()
lines = log.read_text().splitlines() if log.exists() else []
stops = [line for line in lines if line.startswith("stopped")]
assert stops == ["stopped (1 left)"], f"Sam's 10:00 booking should be in the database when it stops, but the log says {stops or 'nothing'}: build the tagged example's café on context.database.bookings"` },
            { label: 'A misspelt fixture tag is an error', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("Feature: Probe\n\n  Rule: Probe\n\n    @fixture.databse\n    Example: A misspelt tag\n      Given Sam has booked the 10:00 slot for a lamp\n      When Lena books the 10:00 slot for a kettle\n      Then the booking is refused because the 10:00 slot is taken\n")
try:
    result = run("features/probe.feature")
finally:
    probe.unlink()
assert not result.ok, "an example tagged @fixture.databse passed without a database: pass fixture tags to use_fixture_by_tag, which rejects a tag it does not know"` },
          ],
        },
        {
          id: 'no-magic-data',
          title: 'No magic data',
          level: 'core',
          kind: 'fix',
          project: 'bare',
          prompt: [
            '`before_scenario` books Sam a lamp before every scenario, because most examples needed one. Every example passes, and some of them claim things their steps do not explain. Move the booking out of the hook and into the examples that depend on it, as `Given Sam has booked a slot for a lamp`.',
            'Change no example\'s name, `When` or `Then`. Only add `Given` steps, and only where an example needs them to be true. Run the tests after changing the hook: the examples that fail are the ones that depended on it.',
          ],
          starter: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A second booking is accepted
      When Sam books a slot for a kettle
      Then the booking is accepted
      And Sam holds 2 bookings

    Example: A third booking is refused
      Given Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: Lena's kettle takes the next free slot
      When Lena books a slot for a kettle
      Then Lena's kettle booking is at 10:30

    Example: Lena's jacket goes to the textiles bench
      When Lena books a slot for a jacket
      Then Lena's jacket booking is at 10:00
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from world import World


def before_scenario(context, scenario):
    context.world = World()
    # Most examples need Sam to hold a booking already, so every scenario starts with one.
    context.world.cafe.book("Sam", "lamp")
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`,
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

  Rule: A booking takes one free slot on the bench that repairs the item

    Example: Lena's kettle takes the next free slot
      Given Sam has booked a slot for a lamp
      When Lena books a slot for a kettle
      Then Lena's kettle booking is at 10:30

    Example: Lena's jacket goes to the textiles bench
      When Lena books a slot for a jacket
      Then Lena's jacket booking is at 10:00
=== features/world.py (read-only) ===
${worldWithOutcome}=== features/environment.py ===
from world import World


def before_scenario(context, scenario):
    context.world = World()
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}`,
          hints: [
            'Delete the booking from `before_scenario` first, and run the tests to see which examples fail without it.',
            'Three examples fail: both about the limit, and the one where Lena\'s kettle takes the next free slot. Each needs Sam\'s lamp in a `Given`. The jacket example does not.',
            'Put `Given Sam has booked a slot for a lamp` first in each of those three. In the third-booking example the kettle\'s line then becomes `And Sam has booked a slot for a kettle`.',
          ],
          tests: [
            { label: 'Every example passes', body: g`must_run()` },
            { label: 'The hook books nothing', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("Feature: Probe\n\n  Rule: Probe\n\n    Example: Nobody has booked yet\n      Then Sam holds 0 bookings\n")
try:
    result = run("features/probe.feature")
finally:
    probe.unlink()
assert result.ok, "a scenario with no Given still starts with bookings in it: take the booking out of before_scenario"` },
            { label: 'The examples kept their names, events and outcomes', body: g`expected = {
    "A second booking is accepted": (["Sam books a slot for a kettle"], ["the booking is accepted", "Sam holds 2 bookings"]),
    "A third booking is refused": (["Sam books a slot for a toaster"], ["the booking is refused because the booking limit is reached"]),
    "Lena's kettle takes the next free slot": (["Lena books a slot for a kettle"], ["Lena's kettle booking is at 10:30"]),
    "Lena's jacket goes to the textiles bench": (["Lena books a slot for a jacket"], ["Lena's jacket booking is at 10:00"]),
}
for name, (actions, outcomes) in expected.items():
    example = scenario(name)
    assert [step.text for step in example.actions()] == actions, f"keep the When of “{name}” as it was"
    assert [step.text for step in example.outcomes()] == outcomes, f"keep the Then steps of “{name}” as they were"` },
            { label: 'Each example shows what it depends on', body: g`for name in ["A second booking is accepted", "A third booking is refused", "Lena's kettle takes the next free slot"]:
    givens = [step.text for step in scenario(name).contexts()]
    assert "Sam has booked a slot for a lamp" in givens, f"“{name}” depends on Sam's lamp booking: give it the Given"
jacket = [step.text for step in scenario("Lena's jacket goes to the textiles bench").contexts()]
assert not jacket, "the jacket example does not depend on Sam's lamp; leave it without a Given"` },
            { label: 'The limit is still pinned down', body: g`must_catch("limit-1")
must_catch("limit-3")` },
          ],
        },
      ],
    },
  );
})();
