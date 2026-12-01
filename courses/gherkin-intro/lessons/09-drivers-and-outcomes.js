// Part 5 · Automation that lasts: lessons 19 and 20.
// Every cell and challenge here uses the "drivers" project: the café, the driver package
// (driver/: CafeDriver, JsonDriver, make_driver() choosing by CAFE_DRIVER) and the test helpers,
// with no step definitions and no environment.py. Each bundle brings its own.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 5 · Automation that lasts';

  // The hook every driver cell and challenge uses: a fresh driver for each scenario.
  const envPy = g`from driver import make_driver


def before_scenario(context, scenario):
    context.driver = make_driver()
    context.refusal = None
`;

  // Thin step definitions over the driver, used by the cells in lesson 19.
  const thinSteps = g`from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.driver.book(visitor, item, slot)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.driver.bookings(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings: {held}"


@then("the door list shows:")
def step_impl(context):
    columns = context.table.headings
    actual = [[row[column] for column in columns] for row in context.driver.door_list()]
    expected = [row.cells for row in context.table]
    assert actual == expected, f"the door list is {actual}"
`;

  const limitAndDoorList = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list on the morning
      Given Lena has booked the 11:00 slot for a jacket
      And Sam has booked the 10:30 slot for a lamp
      Then the door list shows:
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |
`;

  // What the passing run of limitAndDoorList prints, through either driver.
  const limitAndDoorListOutput = `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed
      And Sam holds 2 bookings ... passed

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list on the morning
      Given Lena has booked the 11:00 slot for a jacket ... passed
      And Sam has booked the 10:30 slot for a lamp ... passed
      Then the door list shows: ... passed
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |

1 feature passed, 0 failed, 0 skipped
2 rules passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
8 steps passed, 0 failed, 0 skipped
`;

  const thirdBooking = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
`;

  // A café with no booking limit, for showing what a fat step hides.
  const noLimitEnv = g`from dataclasses import replace

import cafe.rules
from driver import make_driver


def before_all(context):
    # A café with a bug: no limit on bookings.
    cafe.rules.RULES = replace(cafe.rules.RULES, booking_limit=99)


def before_scenario(context, scenario):
    context.driver = make_driver()
    context.refusal = None
`;

  // The JSON driver with four methods taken out, for the second-driver challenge.
  const jsonDriverStart = g`"""The café driver that talks to the café's JSON interface (cafe.api), as a client would."""

import json
from datetime import datetime, time, timedelta

from cafe import SESSION_DATE, Cafe, Clock, Refused
from cafe.api import handle


class JsonDriver:
    def __init__(self):
        # The server's side: a café and its clock. A real client could only send requests.
        self._cafe = Cafe(clock=Clock())

    def _send(self, action, **fields):
        response = json.loads(handle(self._cafe, json.dumps({"action": action, **fields})))
        if response.get("refused"):
            raise Refused(response["refused"])
        if not response.get("ok"):
            raise RuntimeError(response.get("error", "the café did not understand the request"))
        return response

    # Time: the test controls the server's clock directly.
    def set_days_before(self, days, at=time(12, 0)):
        self._cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), at))

    def set_session_time(self, at):
        self._cafe.clock.set(datetime.combine(SESSION_DATE, at))

    def wait(self, hours=0, minutes=0):
        self._cafe.clock.advance(hours=hours, minutes=minutes)

    # Bookings: write book, cancel, bookings and door_list here.

    def free_slots(self, bench):
        return self._send("free-slots", bench=bench)["slots"]

    # The waiting list
    def join_waiting_list(self, visitor, bench):
        self._send("join-waiting-list", visitor=visitor, bench=bench)

    def waiting_list(self, bench):
        return self._send("waiting-list", bench=bench)["visitors"]

    # The day
    def check_in(self, visitor):
        self._send("check-in", visitor=visitor)

    def messages(self, visitor):
        return self._send("messages", visitor=visitor)["messages"]
`;

  const jsonDriverDone = jsonDriverStart.replace('    # Bookings: write book, cancel, bookings and door_list here.\n', g`    # Bookings
    def book(self, visitor, item, slot=None):
        return self._send("book", visitor=visitor, item=item, slot=slot)["booking"]["slot"]

    def cancel(self, visitor, item):
        self._send("cancel", visitor=visitor, item=item)

    def bookings(self, visitor):
        return [(booking["item"], booking["slot"]) for booking in self._send("bookings", visitor=visitor)["bookings"]]

    def door_list(self):
        return self._send("door-list")["rows"]
`);

  const secondDriverFeature = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
      And Sam holds 2 bookings

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list on the morning
      Given Lena has booked the 11:00 slot for a jacket
      And Sam has booked the 10:30 slot for a lamp
      Then the door list shows:
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |
`;

  const secondDriverSteps = thinSteps.replace('@when("{visitor} books a slot for a {item}")', g`@given("{visitor} has cancelled the {item} booking")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)
    context.driver.cancel(visitor, item)


@when("{visitor} books a slot for a {item}")`);

  // The builder module in lesson 19, with fill() still to write in the challenge.
  const buildersHead = g`"""Builders: make the state a Given describes, and fill in what the example leaves out."""

# An item each bench repairs. The electrical bench's is a radio: it is not mains-powered,
# so the safety test (R9) never gets in the way of an example about something else.
ITEM_FOR = {"electrical": "radio", "textiles": "jacket", "bikes": "bike"}


def a_booking(driver, visitor, item=None, slot=None, bench="electrical"):
    """Book for the visitor. The item defaults to one the bench repairs, the slot to its first free one."""
    return driver.book(visitor, item or ITEM_FOR[bench], slot)
`;

  // The driver package as the project has it, plus Refused, for the last challenge of lesson 19.
  const driverInitWithRefused = g`"""Drivers: the café's operations in the glossary's words, over one way in to the system.

Step definitions talk to a driver, never to the café itself. Two drivers do the same job:
CafeDriver calls the café's Python objects, JsonDriver sends requests to its JSON interface.
A refusal is raised as Refused by both, with the café's reason as the message. The package
hands Refused on, so step definitions need import nothing from the café.

make_driver() picks one from the environment variable CAFE_DRIVER ("python" or "json").
"""

import os

from cafe import Refused
from driver.in_process import CafeDriver
from driver.json_api import JsonDriver


def make_driver():
    name = os.environ.get("CAFE_DRIVER", "python")
    return {"python": CafeDriver, "json": JsonDriver}[name]()


__all__ = ["CafeDriver", "JsonDriver", "Refused", "make_driver"]
`;

  // ---------- Lesson 20 ----------

  // Cafés with one planted fault each, put in place by a hook, for showing what a Then misses.
  const faultyEnv = (comment, change) => g`from dataclasses import replace

import cafe.rules
from driver import make_driver


def before_all(context):
    # ${comment}
    cafe.rules.RULES = replace(cafe.rules.RULES, ${change})


def before_scenario(context, scenario):
    context.driver = make_driver()
    context.refusal = None
`;
  const limit3Env = faultyEnv('A café with a bug: it allows three bookings.', 'booking_limit=3');
  const offerToLastEnv = faultyEnv('A café with a bug: it offers a freed slot to the last visitor on the list.', 'offer_to_first=False');
  const unsortedEnv = faultyEnv('A café with a bug: the door list is in the order bookings were made.', 'door_list_in_slot_order=False');

  const holdsFeature = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings
`;

  const holdsStepsHead = g`from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)
`;

  const waitingFeature = g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: Only the first visitor is told
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And the waiting list for the electrical bench is Lena, then Tom
      When Sam cancels the radio booking
      Then Tom is not told about the free slot
`;

  const waitingStepsHead = g`from behave import given, when, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@given("the electrical bench is full")
def step_impl(context):
    for slot in context.driver.free_slots("electrical"):
        context.driver.book(f"Visitor {slot}", "radio", slot)


@given("{visitor} is on the waiting list for the {bench} bench")
def step_impl(context, visitor, bench):
    context.driver.join_waiting_list(visitor, bench)


@given("the waiting list for the {bench} bench is {names}")
def step_impl(context, bench, names):
    for visitor in names.split(", then "):
        context.driver.join_waiting_list(visitor, bench)


@when("{visitor} cancels the {item} booking")
def step_impl(context, visitor, item):
    context.driver.cancel(visitor, item)
`;

  // The read-only steps of the nobody-was-told challenge: everything but the messages.
  const offerSetupSteps = waitingStepsHead + g`

@when("{visitor} joins the waiting list for the {bench} bench")
def step_impl(context, visitor, bench):
    context.driver.join_waiting_list(visitor, bench)


@when("{visitor} accepts the offer for a {item}")
def step_impl(context, visitor, item):
    context.driver.accept_offer(visitor, item)
`;

  const nobodyFeature = g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Background:
      Given Sam has booked a slot for a radio
      And the electrical bench is full

    Example: Only the first visitor is told
      Given Lena is on the waiting list for the electrical bench
      And Tom is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is told about the free slot
      And Tom is not told about the free slot

    Example: Joining the list of a full bench is not an offer
      When Tom joins the waiting list for the electrical bench
      Then Tom is not told about the free slot
`;

  // The read-only steps of the tries-to challenge.
  const attemptSetupSteps = g`from behave import given, then


@given("the electrical bench is full")
def step_impl(context):
    for slot in context.driver.free_slots("electrical"):
        context.driver.book(f"Visitor {slot}", "radio", slot)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@given("it is {days:d} days before the session")
def step_impl(context, days):
    context.driver.set_days_before(days)


@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.driver.bookings(visitor)
    assert len(held) == count, f"expected {visitor} to hold {count} bookings, found {len(held)}: {held}"
`;

  const triesFeature = g`Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: A full bench refuses the booking
      Given the electrical bench is full
      When Sam tries to book a slot for a lamp
      Then Sam is refused because the electrical bench is full

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam tries to book a slot for a toaster
      Then Sam is refused because the booking limit is reached
      And Sam holds 2 bookings

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam tries to book a slot for a lamp
      Then Sam is refused because booking has not opened yet
`;

  const sayFeature = g`Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list on the morning
      Given Lena has booked the 11:00 slot for a jacket
      And Sam has booked the 10:30 slot for a lamp
      Then the door list shows:
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |
`;

  const sayStepsHead = holdsStepsHead + g`

@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.driver.book(visitor, item, slot)
`;

  // The café's rule book, as the project has it, for the three-suspects challenge.
  const rulesPy = g`"""The café's rule book, as numbers and switches the code reads.

The code reads RULES each time it needs a rule, so a test can put a different rule book in
place for one run. The course's faulty cafés work that way: each one changes one rule.
"""

from dataclasses import dataclass
from datetime import time


@dataclass(frozen=True)
class Rules:
    # R1: an item goes to the bench that repairs its category.
    match_bench_to_item: bool = True
    # R2: a visitor holds at most this many bookings in one session.
    booking_limit: int = 2
    limit_per_bench: bool = False
    cancelled_bookings_count: bool = False
    # R3: booking opens this many days before the session and closes at this time the day before.
    opens_days_before: int = 14
    closes_at: time = time(18, 0)
    # R4: a booking can be cancelled or moved up to this many hours before its slot.
    change_hours_before: int = 2
    # R5: a freed slot is offered to the first visitor on the waiting list, who has this long.
    offer_hours: int = 24
    offer_to_first: bool = True
    # R6: a booked visitor who has not checked in this many minutes after the slot starts is a no-show.
    no_show_minutes: int = 10
    release_no_show_slot: bool = True
    # R7: checked-in booked visitors go before walk-ins; walk-ins are seen in arrival order.
    booked_before_walk_ins: bool = True
    walk_ins_in_arrival_order: bool = True
    # R8: what the confirmation message gives.
    confirmation_lines: tuple = ("Time", "Room", "Item")
    # R9: a mains-powered item must pass a safety test before it is recorded as fixed.
    safety_test_required: bool = True
    # R10: the door list is in slot order.
    door_list_in_slot_order: bool = True
    # R11: no-shows at this many sessions in a row block the next booking.
    no_show_sessions: int = 2
    no_shows_in_a_row: bool = True


RULES = Rules()
`;

  const suspectsFeature = g`Feature: Cancelling a booking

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
`;

  const suspectsSteps = g`from datetime import time

from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.driver.book(visitor, item)


@given("it is {hour:d}:{minute:d} on the day of the session")
def step_impl(context, hour, minute):
    context.driver.set_session_time(time(hour, minute))


@when("{visitor} cancels the {item} booking")
def step_impl(context, visitor, item):
    try:
        context.driver.cancel(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor} holds no bookings")
def step_impl(context, visitor):
    held = context.driver.bookings(visitor)
    assert not held, f"{visitor} holds {held}; the cancellation was refused because {context.refusal}"


@then("the cancellation is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the cancellation was accepted"
    assert context.refusal == reason, f"the cancellation was refused because {context.refusal}"
`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'thin-steps-and-drivers',
      title: 'Thin steps, a driver underneath',
      category: part,
      minutes: 40,
      summary: 'Give each kind of knowledge one home: the rule in the feature, the wording in the step definitions, the way in to the system in a driver. Then prove it by running the same features through a second driver.',
      topics: ['Thin step definitions', 'Four layers', 'Drivers', 'Builders and defaults'],
      sections: [
        {
          title: 'What a step definition does',
          body: [
            'Until now, step definitions have called the café directly, as the catalogue\'s do: `context.cafe.book(visitor, item)`. That works for one feature. A suite of hundreds of scenarios lives for years, and the system behind it changes: a JSON interface arrives, a form is redesigned, a method is renamed. This lesson arranges the Python so that each of those changes touches one place.',
            'Start with the job of one step definition. It has three, and only three:',
            { steps: [
              '**Convert.** Turn the captured text into values: "Sam" stays a name, "2" becomes the number 2, "10:30" becomes a time. Lesson 16 put that in types.',
              '**Delegate.** Make one call to the layer below, in the words the step uses: `book`, `cancel`, `door_list`. A `When` that expects a refusal records it, as lesson 17 showed.',
              '**Assert**, in a `Then` only. Ask the layer below for one observation and compare it with the value in the example, with a message that says what was found.',
            ] },
            'Anything else in a step definition is knowledge that belongs somewhere else. Here is a `When` that knows too much:',
            { code: g`@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    # Visitors may hold two bookings, so refuse a third before asking the café.
    if len(context.driver.bookings(visitor)) >= 2:
        context.refusal = "the booking limit is reached"
        return
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)`, name: 'Smell: a step that decides the outcome' },
            'It looks careful. It checks the limit before asking the café. But the number 2 now lives in two places, the café\'s rule book and this step, and the step answers before the café is asked. Run the example against a café that has lost its limit: the `before_all` hook in `environment.py` switches it off.',
            { run: g`=== features/booking.feature (read-only) ===
${thirdBooking}=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    # Visitors may hold two bookings, so refuse a third before asking the café.
    if len(context.driver.bookings(visitor)) >= 2:
        context.refusal = "the booking limit is reached"
        return
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${noLimitEnv}`, project: 'drivers', expect: `Feature: Booking a repair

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
            'Every step passed, against a café that would let Sam book ten slots. The step did the café\'s job, so the example checked the step. Here is the same example with a thin `When`, against the same broken café:',
            { run: g`=== features/booking.feature (read-only) ===
${thirdBooking}=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${noLimitEnv}`, project: 'drivers', exits: 1 },
            'Now the example fails, as it should: the café accepted the toaster. A thin step lets the system answer.',
            { pitfall: 'Fat steps grow from good intentions: a check "to make the failure clearer", a default "because the café needs one", a loop "because three steps need it". Each one moves a piece of the system or of the driver into the step layer, where no example checks it and every step that needs it keeps its own copy.' },
          ],
        },
        {
          title: 'Four layers',
          body: [
            'Dave Farley\'s guide to acceptance test-driven development splits an acceptance test suite into four layers, each of which knows one thing. In a behave project they are these:',
            { table: { head: ['Layer', 'In the café', 'Knows', 'Changes when'], rows: [
              ['Test cases', '`features/*.feature`', 'the rules and their examples, in the café\'s words', 'the business changes a rule'],
              ['Domain-specific language', '`features/steps/`', 'which words mean which operation, and how to read the values in them', 'the wording of a step changes'],
              ['Protocol driver', '`driver/`', 'how to reach the system: Python calls, or JSON requests', 'the way in to the system changes'],
              ['System under test', '`cafe/`', 'how the rules are carried out', 'the implementation changes'],
            ] } },
            'Here is one step traced down through them, with each of the café\'s two drivers underneath:',
            { text: g`Test cases       When Sam books a slot for a lamp
                     matches "{visitor} books a slot for a {item}"
Step definition  context.driver.book("Sam", "lamp")

                 CAFE_DRIVER=python               CAFE_DRIVER=json
Driver           CafeDriver.book                  JsonDriver.book
                   cafe.book("Sam", "lamp")         handle(cafe, '{"action": "book",
                                                      "visitor": "Sam", "item": "lamp"}')
System           Cafe.book: the lamp goes to the electrical bench, the limit and the
                 booking window are checked, and Sam gets the first free slot, 10:00` },
            'Each layer hands the one below something smaller and more precise. A sentence becomes a call with two strings, the call becomes a method call or a request, and the request becomes a booking. And each layer can be replaced without the layer above noticing. That is the test of whether the knowledge is in the right place.',
            { compare: 'In pytest you might hide the system behind a client fixture, so that tests call `client.book("Sam", "lamp")` and never build requests themselves. The driver is that client, and `before_scenario` plays the fixture. A fixture parametrized over two clients, `@pytest.fixture(params=["python", "json"])`, runs every test through both. In behave you run the suite once per driver.' },
          ],
        },
        {
          title: 'The café driver',
          body: [
            'This lesson\'s project has a package called `driver` beside the café. A driver offers the café\'s operations in the glossary\'s words and returns plain values: a slot as a string, a visitor\'s bookings as `(item, slot)` pairs, the door list as rows of dictionaries. It never hands back the café\'s own objects, so the steps cannot come to depend on them.',
            { table: { head: ['Method', 'Gives back'], rows: [
              ['`book(visitor, item, slot=None)`', 'the slot booked'],
              ['`cancel(visitor, item)`, `move(visitor, item, slot)`', 'nothing'],
              ['`bookings(visitor)`', 'the visitor\'s bookings as `[(item, slot), …]`'],
              ['`free_slots(bench)`', 'the bench\'s free slots, in order'],
              ['`door_list()`', 'rows with the keys `slot`, `visitor`, `item` and `status`, in the café\'s order'],
              ['`messages(visitor)`', 'every message the visitor has been sent, oldest first'],
              ['`join_waiting_list`, `waiting_list`, `offered_slot`, `accept_offer`', 'the waiting list (R5)'],
              ['`check_in`, `arrive`, `seen_order`, `record_result`', 'the day of the session (R6, R7, R9)'],
              ['`set_days_before(days, at)`, `set_session_time(at)`, `wait(hours, minutes)`', 'nothing: these set the café\'s clock, which only a test may do'],
            ] } },
            'A refusal is raised as `Refused`, the café\'s own exception, with the café\'s reason as its message. That is part of the driver\'s contract: whichever driver is underneath, a step catches the same exception and reads the same words.',
            { code: g`class CafeDriver:
    def __init__(self):
        self.cafe = Cafe(clock=Clock())

    def book(self, visitor, item, slot=None):
        booking = self.cafe.book(visitor, item, slot)
        return booking.slot

    def bookings(self, visitor):
        """[(item, slot)] for the visitor's bookings."""
        return [(booking.item, booking.slot) for booking in self.cafe.bookings_for(visitor)]

    def door_list(self):
        """[{"slot", "visitor", "item", "status"}] in the café's order."""
        return [dict(zip(("slot", "visitor", "item", "status"), row)) for row in self.cafe.door_list()]`, name: 'driver/in_process.py (part)' },
            'Each method is a line or two. The driver\'s value is not in its code but in its position: it is the one place that knows how the café is reached.',
            'The step definitions now talk only to `context.driver`. `make_driver()` builds one, chosen by the environment variable `CAFE_DRIVER` (`python` unless it says otherwise), and `before_scenario` puts a fresh one on the context for every example:',
            { run: g`=== features/booking.feature ===
${limitAndDoorList}=== features/steps/booking_steps.py ===
${thinSteps}=== features/environment.py ===
${envPy}`, project: 'drivers', expect: limitAndDoorListOutput },
            { tip: 'Strictly, these steps still import one thing from the system: `Refused`. A stricter team has the driver package hand the exception on, so that step definitions import nothing but `behave` and `driver`. The last challenge does that.' },
          ],
        },
        {
          title: 'A second driver',
          body: [
            'The café has a second way in: a JSON interface, `cafe/api.py`. It is a function that takes a request and returns a response, both as text: the kind of interface a phone app or another service would use. Here it is on its own, as a plain Python program:',
            { run: g`=== main.py ===
import json

from cafe import Cafe
from cafe.api import handle

cafe = Cafe()
for item in ["lamp", "kettle", "toaster"]:
    request = json.dumps({"action": "book", "visitor": "Sam", "item": item})
    print(handle(cafe, request))
`, project: 'drivers', command: 'python', expect: `{"ok": true, "booking": {"visitor": "Sam", "item": "lamp", "bench": "electrical", "slot": "10:00", "status": "booked"}}
{"ok": true, "booking": {"visitor": "Sam", "item": "kettle", "bench": "electrical", "slot": "10:30", "status": "booked"}}
{"ok": false, "refused": "the booking limit is reached"}
` },
            'The second driver, `JsonDriver`, offers the same methods as `CafeDriver`, but each one builds a request, sends it and reads the response. A refusal comes back as a `"refused"` field, and the driver raises it as the same `Refused` exception:',
            { code: g`class JsonDriver:
    def _send(self, action, **fields):
        response = json.loads(handle(self._cafe, json.dumps({"action": action, **fields})))
        if response.get("refused"):
            raise Refused(response["refused"])
        if not response.get("ok"):
            raise RuntimeError(response.get("error", "the café did not understand the request"))
        return response

    def book(self, visitor, item, slot=None):
        return self._send("book", visitor=visitor, item=item, slot=slot)["booking"]["slot"]

    def door_list(self):
        return self._send("door-list")["rows"]`, name: 'driver/json_api.py (part)' },
            'Now run the same feature and the same steps through it. Only `environment.py` differs: it builds a `JsonDriver` where the last cell called `make_driver()`. The feature and the steps are read-only here, to make the point.',
            { run: g`=== features/booking.feature (read-only) ===
${limitAndDoorList}=== features/steps/booking_steps.py (read-only) ===
${thinSteps}=== features/environment.py ===
from driver import JsonDriver


def before_scenario(context, scenario):
    context.driver = JsonDriver()
    context.refusal = None
`, project: 'drivers', expect: limitAndDoorListOutput },
            'Same examples, same steps, same result, through a different interface. That is the proof that the layers are separate: the step definitions hold no knowledge of how the café is reached, because a second way of reaching it needed no change to them.',
            'A second driver also tests the interface. Look at what `JsonDriver` has to do. The JSON interface has no request for a visitor\'s offer, so the driver reads the offer from the visitor\'s messages, and still asks the server\'s café whether it is open, a shortcut no real client has. And a repair\'s result is in no response at all, so the driver reads that from the server\'s café too. Each is a question for whoever owns the interface: either a client needs it, and the interface should offer it, or no client does, and the scenario may be checking something nobody can see.',
            { native: 'On your machine, choose the driver for a whole run with the environment variable: `CAFE_DRIVER=json uv run behave`. In this page the challenges\' tests run your files both ways.' },
          ],
        },
        {
          title: 'Which level to run at',
          body: [
            'If every scenario can run through either driver, which should each one use? Every layer a scenario passes through makes it slower and gives it more ways to fail for reasons that have nothing to do with the rule. So:',
            { list: [
              '**Most examples run against the lowest layer that holds the rule.** The booking limit is decided in `Cafe`. Going through JSON adds nothing to an example about the limit except time and more places to fail.',
              '**A few run through everything.** One or two examples per capability go through the outermost interface, to prove the parts are connected: that a booking made through it appears on the door list, that a refusal reaches the client with its reason.',
              '**What only an outer layer does is tested there.** Turning a refusal into a response is `cafe/api.py`\'s job, so an example about how a refusal is reported belongs at that level.',
            ] },
            'A hook can choose the driver for each scenario. Here, examples tagged `@json` go through the JSON interface and the rest go to the café\'s objects:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    @json
    Example: The limit holds through the JSON interface
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached
=== features/steps/booking_steps.py (read-only) ===
${thinSteps}=== features/environment.py ===
from driver import CafeDriver, JsonDriver


def before_scenario(context, scenario):
    # Most examples run against the café's objects; @json ones go through its JSON interface.
    context.driver = JsonDriver() if "json" in scenario.effective_tags else CafeDriver()
    context.refusal = None
`, project: 'drivers', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then the booking is refused because the booking limit is reached ... passed

    Example: The limit holds through the JSON interface
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a jacket ... passed
      When Sam books a slot for a bike ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
2 scenarios passed, 0 failed, 0 skipped
8 steps passed, 0 failed, 0 skipped
` },
            'Another common arrangement runs the whole suite against the lowest layer on every commit, and again through the outer interface less often, by setting `CAFE_DRIVER` in the build. Lesson 23 is about choosing which suite runs when.',
            { aside: 'The café has no screens, so here "everything" ends at JSON. In a system with a browser front end, a third driver would work the pages through a browser, and the advice applies with more force: runs through a browser are slow and fail for reasons unrelated to the rule, so keep them few.' },
            { link: 'https://cucumber.io/blog/bdd/eviscerating-the-test-automation-pyramid/', label: 'Seb Rose, "Eviscerating the Test Automation Pyramid" (2020)' },
          ],
        },
        {
          title: 'Givens by the cheapest route',
          body: [
            'A `Given` describes a state: Sam has booked a lamp. How that state came about is not part of the example. So a `Given` step should make the state by the cheapest route the driver allows, not by replaying what a visitor would have done.',
            'Replaying is tempting because the steps for it already exist. This `Given` books by running the `When` step:',
            { code: g`@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    # Book it the way a visitor would.
    context.execute_steps(f"When {visitor} books a slot for a {item}")`, name: 'Smell: a Given that replays a When' },
            'In a system with a web front end, the same idea fills in the booking form for every `Given`, and each example pays for trips through the slowest layer before it reaches the event it is about. The café hides that cost, because both its drivers are fast. But the replay has a worse problem. The `When` step records a refusal for a `Then` to check, and the `Given` borrowed that behaviour, so a `Given` that could not happen now passes. This example has a mistake in it: 15 days before the session, booking has not opened.',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Cancelling a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Cancelling well ahead
      Given it is 15 days before the session
      And Sam has booked a slot for a lamp
      When Sam cancels the lamp booking
      Then the cancellation is accepted
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


def attempt(context, action):
    try:
        action()
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@given("it is {days:d} days before the session")
def step_impl(context, days):
    context.driver.set_days_before(days)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    # Book it the way a visitor would.
    context.execute_steps(f"When {visitor} books a slot for a {item}")


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.book(visitor, item))


@when("{visitor} cancels the {item} booking")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.cancel(visitor, item))


@then("the {action} is accepted")
def step_impl(context, action):
    assert context.refusal is None, f"the {action} was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${envPy}`, project: 'drivers', exits: 1 },
            'The `Given` passed. The run fails at the `Then`, two steps later, with a reason about a missing booking that sends you looking at cancellations. Here is the same example with a `Given` that calls the driver:',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Cancelling a booking

  Rule: A visitor can cancel or move a booking up to 2 hours before its slot

    Example: Cancelling well ahead
      Given it is 15 days before the session
      And Sam has booked a slot for a lamp
      When Sam cancels the lamp booking
      Then the cancellation is accepted
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


def attempt(context, action):
    try:
        action()
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@given("it is {days:d} days before the session")
def step_impl(context, days):
    context.driver.set_days_before(days)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.book(visitor, item))


@when("{visitor} cancels the {item} booking")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.cancel(visitor, item))


@then("the {action} is accepted")
def step_impl(context, action):
    assert context.refusal is None, f"the {action} was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${envPy}`, project: 'drivers', exits: 1 },
            'It still fails, as it must, because the example cannot happen. But now it stops at the `Given`, with the café\'s own reason at the bottom of the traceback: booking has not opened yet. A `Given` that cannot make its state must stop the example, and a direct call to the driver, which raises `Refused`, does that for free. Three rules follow:',
            { list: [
              'A `Given` calls the driver, or a builder over it (next section). It never runs other steps.',
              'A `Given` does not catch `Refused`. If the café refuses, either the example or the café is wrong, and either way the example should stop there.',
              'A `Given` takes the shortest route the driver offers. Where the driver has no direct route to a state, such as a slot that has been offered to Lena, a builder may take several calls: fill the bench, put Lena on the waiting list, free a slot.',
            ] },
          ],
        },
        {
          title: 'Builders and defaults',
          body: [
            '"Sam has booked a slot for a lamp" leaves a lot unsaid. Which session? There is only one. Which bench? The one that repairs lamps. Which slot? The first free one. Booked when? At a moment when booking was open: each scenario\'s clock starts at noon, seven days before the session. The example names the visitor and the item because those are what it is about, and everything else is filled in below it.',
            'Filling in is the job of a **builder**: a helper that makes the state a `Given` describes, and gives everything the example leaves out a sensible default. A default is sensible when it does not matter to the example and does not trip a rule the example is not about.',
            { code: buildersHead, name: 'features/steps/builders.py' },
            'Now an example can say only what it is about. This one is about benches, so it names benches and no items:',
            { run: g`=== features/booking.feature ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: The limit covers every bench
      Given Sam has a booking at the electrical bench
      And Sam has a booking at the textiles bench
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached
=== features/steps/builders.py (read-only) ===
${buildersHead}=== features/steps/booking_steps.py ===
from behave import given, when, then

from builders import a_booking
from cafe import Refused


@given("{visitor} has a booking at the {bench} bench")
def step_impl(context, visitor, bench):
    a_booking(context.driver, visitor, bench=bench)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${envPy}`, project: 'drivers', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: The limit covers every bench
      Given Sam has a booking at the electrical bench ... passed
      And Sam has a booking at the textiles bench ... passed
      When Sam books a slot for a bike ... passed
      Then the booking is refused because the booking limit is reached ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'behave loads every file in `features/steps/` while that folder is on Python\'s import path, so a steps file can import a helper module that sits beside it, as `booking_steps.py` imports `builders` here.',
            'Defaults also cover people nobody names. "The electrical bench is full" needs six bookings by six visitors who are not in the example. They need names, and the names must not collide: one made-up visitor with six bookings would be refused at the third by the booking limit, which has nothing to do with the example. The fourth challenge asks you to write that builder.',
            { pitfall: 'A default that matters is a hidden `Given`. If an example only passes because the builder happens to choose a radio, the radio belongs in the example, where a reader can see it.' },
          ],
        },
        {
          title: 'Where this leads',
          body: [
            'A driver with a couple of dozen methods is enough for the café. Larger systems outgrow one driver class, and one well-known next step is the **Screenplay pattern**. In it, **actors** (Sam, Noor) have **abilities** (to use the JSON interface), perform **tasks** (book a repair) built from smaller **interactions**, and ask **questions** (what does the door list show?). It splits the driver by who does what. The rule from this lesson still holds: the steps say what happens, and everything about how it happens is a layer below.',
            { link: 'https://serenity-js.org/handbook/design/screenplay-pattern/', label: 'The Screenplay pattern, in the Serenity/JS handbook' },
          ],
        },
      ],
      takeaways: [
        'A step definition converts the captured text, makes one call to the layer below and, in a `Then`, asserts. Anything else is knowledge in the wrong layer.',
        'Four layers: examples, step definitions, a driver, the system. Each knows one thing and can be replaced without the layer above noticing.',
        'A second driver proves the separation: the same features and steps run through the JSON interface with only the hook changed.',
        'Run most examples against the lowest layer that holds the rule, and a few through everything to prove the parts connect.',
        'A `Given` makes its state through the driver by the shortest route, never by replaying other steps, and it fails when the café refuses.',
        'Builders fill in what an example leaves out, with defaults that do not matter and do not trip other rules.',
      ],
      quiz: [
        {
          q: 'Which layer does this line belong in?',
          code: g`response = handle(self._cafe, json.dumps({"action": "cancel", "visitor": visitor, "item": item}))`,
          options: [
            { t: 'The driver', ok: true, why: 'It knows how the café is reached: a JSON request with an action name. That is the driver\'s knowledge, and nothing above it should have it.' },
            { t: 'A step definition', why: 'A step definition says which operation a sentence means: `context.driver.cancel(visitor, item)`. If steps built requests, every one of them would change when the interface did.' },
            { t: 'The system', why: 'The system receives the request and answers it. Building the request is the client\'s side.' },
            { t: 'The feature file', why: 'A feature file holds examples in the café\'s words. There is no Python in it.' },
          ],
        },
        {
          q: 'Which layer does this code belong in?',
          code: g`if len(counted) >= rules.RULES.booking_limit:
    raise Refused("the booking limit is reached")`,
          options: [
            { t: 'The system', ok: true, why: 'It carries out a rule, so it belongs in the café. A copy anywhere above would let the examples pass when the café is wrong.' },
            { t: 'A step definition', why: 'A step that checks the limit answers for the café, like the fat `When` in section 1, which passed against a café with no limit at all.' },
            { t: 'The driver', why: 'A driver translates and decides nothing. A driver that refused a third booking itself would hide a café that did not.' },
          ],
        },
        {
          q: 'Which layer does this function belong in?',
          code: g`@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.driver.bookings(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings: {held}"`,
          options: [
            { t: 'The step definitions', ok: true, why: 'It reads a value from the sentence, asks the driver for one observation and asserts. That is all a `Then` step should do.' },
            { t: 'The driver', why: 'The driver offers `bookings(visitor)` and reports what it finds. It does not know what any example expects.' },
            { t: 'The feature file', why: 'The feature holds the sentence "Sam holds 2 bookings". This is the Python bound to it.' },
          ],
        },
        {
          q: 'The JSON interface renames its `"free-slots"` request to `"slots"`. With the layers as this lesson arranges them, what has to change?',
          options: [
            { t: 'One line in `JsonDriver`', ok: true, why: 'Only the JSON driver knows request names. The features, the steps and `CafeDriver` are untouched.' },
            { t: 'Every step definition that asks about free slots', why: 'Steps call `context.driver.free_slots(bench)`. They have never seen a request name, which is the point of having a driver.' },
            { t: 'Every feature that mentions free slots', why: 'Features talk about free slots in the café\'s words. A request name is not a word Noor uses.' },
            { t: 'Both drivers', why: '`CafeDriver` calls the café\'s objects and sends no requests, so a request name means nothing to it.' },
          ],
        },
        {
          q: 'Which of these examples is worth running through the JSON interface, not only against the café\'s objects?',
          options: [
            { t: 'A refusal reaches the client with the café\'s reason', ok: true, why: 'Turning a refusal into a response is the job of `cafe/api.py`, so only a run through it can check it.' },
            { t: 'A third booking is refused', why: 'The limit is decided in `Cafe`. Through JSON the example gives the same answer more slowly, with more places to fail.' },
            { t: 'At 18:00 the day before, booking has closed', why: 'Another rule decided in `Cafe`. Run it against the lowest layer that holds it.' },
          ],
        },
        {
          q: 'A step reads `Given the textiles bench is full`. What should its builder fill in?',
          options: [
            { t: 'Six made-up visitors with one booking each, for items the textiles bench repairs', ok: true, why: 'Everything the example leaves out, chosen so that it does not matter and trips no other rule.' },
            { t: 'One made-up visitor with six bookings', why: 'The booking limit would refuse the third. A default must not trip a rule the example is not about.' },
            { t: 'Bookings for Sam, Lena and Tom, two each', why: 'They are the example\'s people. Bookings under their names could change what the example means, for instance by using up Sam\'s limit.' },
            { t: 'Nothing: the example should list all six bookings', why: 'Six rows that nobody reads would bury the one fact that matters, that the bench is full.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these are signs that a step definition is too fat?',
          options: [
            { t: 'It has an `if` that decides the outcome', ok: true, why: 'Deciding outcomes is the system\'s job. A step that decides can pass when the system is wrong.' },
            { t: 'It contains a number from the rule book', ok: true, why: 'The rule now lives in two places, and the copy in the step is the one no example checks.' },
            { t: 'It builds a JSON request', ok: true, why: 'That is the driver\'s knowledge. Every step that builds requests changes when the interface does.' },
            { t: 'It converts "10:30" into a time', why: 'Converting the captured text is one of a step\'s three jobs, and better still done once in a custom type.' },
            { t: 'It makes one call to `context.driver`', why: 'That is exactly what a step should do.' },
            { t: 'It asserts, with a message, in a `Then`', why: 'Asserting is a `Then` step\'s job, and the message is good practice.' },
          ],
          hint: 'There are three.',
        },
      ],
      challenges: [
        {
          id: 'thin-it',
          title: 'Thin it',
          level: 'warm-up',
          kind: 'fix',
          project: 'drivers',
          prompt: [
            'Both examples pass, and they would pass against a café that books lamps at any bench, or allows three bookings: the `When` step decides the outcome itself before the café is asked. Make it thin, so that the café answers. Leave the other steps as they are.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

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
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused

BENCH_FOR = {"lamp": "electrical", "kettle": "electrical", "toaster": "electrical", "jacket": "textiles", "bike": "bikes"}


@given("the electrical bench is full")
def step_impl(context):
    for number, slot in enumerate(context.driver.free_slots("electrical"), 1):
        context.driver.book(f"Visitor {number}", "radio", slot)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    bench = BENCH_FOR[item]
    if not context.driver.free_slots(bench):
        context.refusal = f"the {bench} bench is full"
    elif len(context.driver.bookings(visitor)) >= 2:
        context.refusal = "the booking limit is reached"
    else:
        try:
            context.driver.book(visitor, item)
            context.refusal = None
        except Refused as refusal:
            context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A booking takes a free slot on the bench that repairs the item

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
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


@given("the electrical bench is full")
def step_impl(context):
    for number, slot in enumerate(context.driver.free_slots("electrical"), 1):
        context.driver.book(f"Visitor {number}", "radio", slot)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${envPy}`,
          hints: [
            'Which lines of the `When` step make a decision the café should make?',
            'The bench lookup and both checks are copies of the café\'s rules. The café already refuses with exactly those reasons.',
            'Keep only the `try` block: call `context.driver.book(visitor, item)` and record the refusal. `BENCH_FOR` can go too.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'They fail against a café that books any bench', body: g`must_catch("any-bench", message="Against a café that books a lamp at any free bench, the full-bench example still passes, so your When still decides which bench is full. Let the café decide.")` },
            { label: 'They fail against a café that allows three bookings', body: g`must_catch("limit-3", message="Against a café that allows three bookings, the third-booking example still passes, so your When still checks the limit itself. Let the café decide.")` },
          ],
        },
        {
          id: 'second-driver',
          title: 'Finish the second driver',
          level: 'core',
          project: 'drivers',
          prompt: [
            'This copy of `driver/json_api.py` has lost four methods. Write them, so that the unchanged feature and steps pass through the JSON interface. The tests run your files with `CAFE_DRIVER=json`, and once more with the café\'s objects.',
            'Each method sends one request with `self._send(action, **fields)`, which returns the response as a dictionary, or raises `Refused` if the café refused. These are the requests and their responses:',
            { table: { head: ['Method', 'Request', 'Response holds'], rows: [
              ['`book(visitor, item, slot=None)`, returns the slot', '`book` with `visitor`, `item`, `slot`', '`"booking"`: a dictionary with `visitor`, `item`, `bench`, `slot`, `status`'],
              ['`cancel(visitor, item)`', '`cancel` with `visitor`, `item`', 'nothing you need'],
              ['`bookings(visitor)`, returns `[(item, slot), …]`', '`bookings` with `visitor`', '`"bookings"`: a list of booking dictionaries'],
              ['`door_list()`, returns the rows', '`door-list`', '`"rows"`: a list of dictionaries with `slot`, `visitor`, `item`, `status`'],
            ] } },
          ],
          starter: g`=== driver/json_api.py ===
${jsonDriverStart}=== features/booking.feature (read-only) ===
${secondDriverFeature}=== features/steps/booking_steps.py (read-only) ===
${secondDriverSteps}=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== driver/json_api.py ===
${jsonDriverDone}=== features/booking.feature (read-only) ===
${secondDriverFeature}=== features/steps/booking_steps.py (read-only) ===
${secondDriverSteps}=== features/environment.py (read-only) ===
${envPy}`,
          hints: [
            '`free_slots` and `waiting_list` show the shape: send one request and pick a field out of the response.',
            '`book` sends `self._send("book", visitor=visitor, item=item, slot=slot)` and returns `["booking"]["slot"]` from what comes back.',
            '`bookings` turns each dictionary into a pair: `[(b["item"], b["slot"]) for b in self._send("bookings", visitor=visitor)["bookings"]]`. `door_list` returns `self._send("door-list")["rows"]` as it is.',
          ],
          tests: [
            { label: 'The feature passes through the JSON interface', body: g`must_run(env={"CAFE_DRIVER": "json"})` },
            { label: 'It still passes against the café\'s objects', body: g`must_run()` },
            { label: 'Each method sends a request', body: g`import ast
tree = ast.parse(read("driver/json_api.py"))
driver = next(node for node in tree.body if isinstance(node, ast.ClassDef) and node.name == "JsonDriver")
methods = {node.name: ast.get_source_segment(read("driver/json_api.py"), node) for node in driver.body if isinstance(node, ast.FunctionDef)}
for name in ("book", "cancel", "bookings", "door_list"):
    assert name in methods, f"JsonDriver has no method {name}"
    assert "self._send(" in methods[name], f"{name} should send a request with self._send"
    assert "self._cafe" not in methods[name], f"{name} reaches into the server's café; a client could only send requests"` },
            { label: 'Through JSON it still catches a faulty café', body: g`must_catch("limit-3", env={"CAFE_DRIVER": "json"})
must_catch("door-list-unsorted", env={"CAFE_DRIVER": "json"}, message="Through your driver, a café whose door list is in booking order passes. Return the rows in the order the café sends them: a driver translates, it does not correct.")` },
          ],
        },
        {
          id: 'given-by-the-back-door',
          title: 'Givens by the back door',
          level: 'core',
          kind: 'fix',
          project: 'drivers',
          prompt: [
            'These `Given` steps make their state by replaying the `When` steps, so a `Given` the café refuses carries on as if it had worked. Rewrite them to call the driver directly. A `Given` that cannot make its state must stop the example.',
          ],
          starter: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then the booking is accepted
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


def attempt(context, action):
    try:
        action()
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.execute_steps(f"When {visitor} books a slot for a {item}")


@given("{visitor} has cancelled the {item} booking")
def step_impl(context, visitor, item):
    context.execute_steps(f"""
        When {visitor} books a slot for a {item}
        And {visitor} cancels the {item} booking
    """)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.book(visitor, item))


@when("{visitor} cancels the {item} booking")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.cancel(visitor, item))


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"


@then("the booking is accepted")
def step_impl(context):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then the booking is accepted
=== features/steps/booking_steps.py ===
from behave import given, when, then

from cafe import Refused


def attempt(context, action):
    try:
        action()
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@given("{visitor} has cancelled the {item} booking")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)
    context.driver.cancel(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.book(visitor, item))


@when("{visitor} cancels the {item} booking")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.cancel(visitor, item))


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal is not None, "the booking was accepted"
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"


@then("the booking is accepted")
def step_impl(context):
    assert context.refusal is None, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${envPy}`,
          hints: [
            'Each `When` step catches `Refused` and keeps it for a `Then`. A `Given` that runs the `When` inherits that, so a refusal no longer stops it.',
            'Replace each `context.execute_steps(...)` with the driver calls it stands for, and do not catch anything.',
            'The first `Given` is `context.driver.book(visitor, item)`. The second books the item and then calls `context.driver.cancel(visitor, item)`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'A Given the café refuses stops the example', body: g`import pathlib
probe_steps = pathlib.Path("features/steps/probe_steps.py")
probe_feature = pathlib.Path("features/probe.feature")
probe_steps.write_text('from behave import given\n\n\n@given("booking has not opened yet")\ndef step_impl(context):\n    context.driver.set_days_before(15)\n')
probe_feature.write_text("Feature: Probe\n  Scenario: A booking before booking opens\n    Given booking has not opened yet\n    And Sam has booked a slot for a lamp\n")
try:
    result = run()
finally:
    probe_steps.unlink()
    probe_feature.unlink()
probe = result.scenario("A booking before booking opens")
assert probe.steps[1].status in ("failed", "error"), "15 days before the session, the café refuses Sam's booking, and your Given carried on as if it had been made. A Given that cannot make its state must fail."` },
            { label: 'No Given runs other steps', body: g`assert "execute_steps" not in read("features/steps/booking_steps.py"), "call the driver from each Given instead of running the When steps"` },
            { label: 'It fails against a café where cancelled bookings count', body: g`must_catch("cancelled-count")` },
          ],
        },
        {
          id: 'sensible-defaults',
          title: 'Sensible defaults',
          level: 'core',
          project: 'drivers',
          prompt: [
            'The examples say only that a bench is full, or has one free slot. Write `fill(driver, bench, leave=0)` in `builders.py`: it books the bench\'s earliest free slots for made-up visitors, until `leave` slots are free.',
            'The made-up visitors must never trip a rule the example is not about. The tests fill all three benches in one café, through both drivers.',
          ],
          starter: g`=== features/steps/builders.py ===
${buildersHead}

def fill(driver, bench, leave=0):
    """Book the bench's earliest free slots for made-up visitors, until leave slots are free."""
    # Write this.
=== features/waiting.feature (read-only) ===
Feature: Waiting for a slot

  Rule: A visitor can join the waiting list of a full bench

    Example: Joining the list of a full bench
      Given the electrical bench is full
      When Sam joins the waiting list for the electrical bench
      Then Sam is first on the waiting list for the electrical bench

    Example: A bench with a free slot has no waiting list
      Given the textiles bench has 1 free slot
      When Lena joins the waiting list for the textiles bench
      Then the waiting list for the textiles bench is empty

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: The last free slot
      Given the electrical bench has 1 free slot
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 12:30
=== features/steps/waiting_steps.py (read-only) ===
from behave import given, when, then

from builders import fill
from cafe import Refused


def attempt(context, action):
    try:
        action()
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@given("the {bench} bench is full")
def step_impl(context, bench):
    fill(context.driver, bench)


@given("the {bench} bench has 1 free slot")
def step_impl(context, bench):
    fill(context.driver, bench, leave=1)


@when("{visitor} joins the waiting list for the {bench} bench")
def step_impl(context, visitor, bench):
    attempt(context, lambda: context.driver.join_waiting_list(visitor, bench))


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.book(visitor, item))


@then("{visitor} is first on the waiting list for the {bench} bench")
def step_impl(context, visitor, bench):
    waiting = context.driver.waiting_list(bench)
    assert waiting[:1] == [visitor], f"the waiting list is {waiting}"


@then("the waiting list for the {bench} bench is empty")
def step_impl(context, bench):
    waiting = context.driver.waiting_list(bench)
    assert not waiting, f"the waiting list is {waiting}"


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    held = dict(context.driver.bookings(visitor))
    assert item in held, f"{visitor} has no {item} booking: {context.refusal}"
    assert held[item] == slot, f"the {item} booking is at {held[item]}"
=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== features/steps/builders.py ===
${buildersHead}

def fill(driver, bench, leave=0):
    """Book the bench's earliest free slots for made-up visitors, until leave slots are free."""
    free = driver.free_slots(bench)
    for slot in free[:max(0, len(free) - leave)]:
        # One booking each, under a name no other made-up visitor has.
        a_booking(driver, f"Visitor {bench} {slot}", slot=slot, bench=bench)
=== features/waiting.feature (read-only) ===
Feature: Waiting for a slot

  Rule: A visitor can join the waiting list of a full bench

    Example: Joining the list of a full bench
      Given the electrical bench is full
      When Sam joins the waiting list for the electrical bench
      Then Sam is first on the waiting list for the electrical bench

    Example: A bench with a free slot has no waiting list
      Given the textiles bench has 1 free slot
      When Lena joins the waiting list for the textiles bench
      Then the waiting list for the textiles bench is empty

  Rule: A booking takes a free slot on the bench that repairs the item

    Example: The last free slot
      Given the electrical bench has 1 free slot
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 12:30
=== features/steps/waiting_steps.py (read-only) ===
from behave import given, when, then

from builders import fill
from cafe import Refused


def attempt(context, action):
    try:
        action()
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@given("the {bench} bench is full")
def step_impl(context, bench):
    fill(context.driver, bench)


@given("the {bench} bench has 1 free slot")
def step_impl(context, bench):
    fill(context.driver, bench, leave=1)


@when("{visitor} joins the waiting list for the {bench} bench")
def step_impl(context, visitor, bench):
    attempt(context, lambda: context.driver.join_waiting_list(visitor, bench))


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    attempt(context, lambda: context.driver.book(visitor, item))


@then("{visitor} is first on the waiting list for the {bench} bench")
def step_impl(context, visitor, bench):
    waiting = context.driver.waiting_list(bench)
    assert waiting[:1] == [visitor], f"the waiting list is {waiting}"


@then("the waiting list for the {bench} bench is empty")
def step_impl(context, bench):
    waiting = context.driver.waiting_list(bench)
    assert not waiting, f"the waiting list is {waiting}"


@then("{visitor}'s {item} booking is at {slot}")
def step_impl(context, visitor, item, slot):
    held = dict(context.driver.bookings(visitor))
    assert item in held, f"{visitor} has no {item} booking: {context.refusal}"
    assert held[item] == slot, f"the {item} booking is at {held[item]}"
=== features/environment.py (read-only) ===
${envPy}`,
          hints: [
            'Ask the driver for the bench\'s free slots, and book all but the last `leave` of them, each with `a_booking(driver, name, slot=slot, bench=bench)`.',
            'Each made-up visitor should hold one booking. If the names repeat from one call to the next, the third bench you fill gives some visitor a third booking, and the limit refuses it.',
            'Build the name from the bench and the slot, such as `f"Visitor {bench} {slot}"`: no two bookings share both, so no two made-up visitors share a name.',
          ],
          tests: [
            { label: 'The examples pass', body: g`must_run()` },
            { label: 'fill books every free slot, through either driver', body: g`import sys
fm.reset()
sys.path.insert(0, "features/steps")
from builders import fill
from driver import CafeDriver, JsonDriver
for make in (CafeDriver, JsonDriver):
    driver = make()
    fill(driver, "electrical")
    assert driver.free_slots("electrical") == [], f"after fill with {make.__name__}, the electrical bench still has {driver.free_slots('electrical')} free"` },
            { label: 'fill leaves the latest slots free', body: g`import sys
fm.reset()
sys.path.insert(0, "features/steps")
from builders import fill
from driver import CafeDriver
driver = CafeDriver()
fill(driver, "textiles", leave=2)
assert driver.free_slots("textiles") == ["12:00", "12:30"], f"fill(driver, 'textiles', leave=2) left {driver.free_slots('textiles')} free; book the earliest slots and leave the last two"` },
            { label: 'Made-up visitors never reach the booking limit', body: g`import sys
fm.reset()
sys.path.insert(0, "features/steps")
from builders import fill
from driver import CafeDriver
driver = CafeDriver()
try:
    for bench in ("electrical", "textiles", "bikes"):
        fill(driver, bench)
except Exception as error:
    raise AssertionError(f"filling all three benches in one café failed at the {bench} bench: {error}. Give each made-up visitor one booking, under a name no other made-up visitor has.")
names = [row["visitor"] for row in driver.door_list()]
assert len(names) == 18, f"filling all three benches made {len(names)} bookings; it should make 18, six at each bench"
assert len(set(names)) == 18, f"the 18 bookings belong to {len(set(names))} made-up visitors; give each made-up visitor one booking"` },
          ],
        },
        {
          id: 'no-system-in-steps',
          title: 'No system in the steps',
          level: 'stretch',
          kind: 'fix',
          project: 'drivers',
          prompt: [
            'These steps pass against the café\'s objects and crash through the JSON interface, because they reach past the driver into the café. Make them talk only to `context.driver`, so that they pass through both drivers.',
            'The steps file may not import anything from `cafe`. The driver package in this bundle hands on the one thing steps need from below: `from driver import Refused`.',
          ],
          starter: g`=== features/steps/booking_steps.py ===
from datetime import datetime, time, timedelta

from behave import given, when, then

from cafe import SESSION_DATE, Refused


@given("it is {days:d} days before the session")
def step_impl(context, days):
    context.driver.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), time(12, 0)))


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.driver.book(visitor, item, slot)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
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
    held = context.driver.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings: {[booking.item for booking in held]}"


@then("the door list shows:")
def step_impl(context):
    columns = context.table.headings
    rows = [dict(zip(("slot", "visitor", "item", "status"), row)) for row in context.driver.cafe.door_list()]
    actual = [[row[column] for column in columns] for row in rows]
    expected = [row.cells for row in context.table]
    assert actual == expected, f"the door list is {actual}"
=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then the booking is accepted

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list on the morning
      Given Lena has booked the 11:00 slot for a jacket
      And Sam has booked the 10:30 slot for a lamp
      Then the door list shows:
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |
=== driver/__init__.py (read-only) ===
${driverInitWithRefused}=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== features/steps/booking_steps.py ===
from behave import given, when, then

from driver import Refused


@given("it is {days:d} days before the session")
def step_impl(context, days):
    context.driver.set_days_before(days)


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.driver.book(visitor, item, slot)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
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
    held = context.driver.bookings(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)} bookings: {held}"


@then("the door list shows:")
def step_impl(context):
    columns = context.table.headings
    actual = [[row[column] for column in columns] for row in context.driver.door_list()]
    expected = [row.cells for row in context.table]
    assert actual == expected, f"the door list is {actual}"
=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then the booking is accepted

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list on the morning
      Given Lena has booked the 11:00 slot for a jacket
      And Sam has booked the 10:30 slot for a lamp
      Then the door list shows:
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |
=== driver/__init__.py (read-only) ===
${driverInitWithRefused}=== features/environment.py (read-only) ===
${envPy}`,
          hints: [
            'Look for every `context.driver.cafe`: each one reaches past the driver. The JSON driver has no `cafe` attribute, which is why the run through it crashes.',
            'The driver has a method for each: `set_days_before(days)` sets the clock, `bookings(visitor)` gives `(item, slot)` pairs and `door_list()` gives rows as dictionaries already.',
            'Then replace the `cafe` import with `from driver import Refused`, and drop the `datetime` import, which nothing needs any more.',
          ],
          tests: [
            { label: 'The examples pass against the café\'s objects', body: g`must_run()` },
            { label: 'They pass through the JSON interface', body: g`must_run(env={"CAFE_DRIVER": "json"})` },
            { label: 'The steps import nothing from the café', body: g`import re
source = read("features/steps/booking_steps.py")
found = re.findall(r"^\s*(?:import cafe\b|from cafe\b).*$", source, re.M)
assert not found, f"the steps still import from the café: {found[0].strip()}. Take Refused from the driver package."` },
            { label: 'The steps use only the driver\'s methods', body: g`import re
source = read("features/steps/booking_steps.py")
found = re.search(r"\.(_?cafe)\b", source)
assert not found, f"the steps reach past the driver with .{found.group(1)}; ask the driver instead, through methods such as bookings() and door_list()" if found else ""` },
            { label: 'Through JSON they still catch a faulty café', body: g`must_catch("opens-15", env={"CAFE_DRIVER": "json"})
must_catch("door-list-unsorted", env={"CAFE_DRIVER": "json"})` },
          ],
        },
      ],
    },
    {
      id: 'outcomes-and-refusals',
      title: 'Outcomes, refusals and failures',
      category: part,
      minutes: 30,
      summary: 'A Then that cannot fail checks nothing. Prove that each one can by breaking the system on purpose, record the refusals an example expects, observe absences completely, and make every failure say what went wrong.',
      topics: ['Mutation testing', 'Expected refusals', 'Asserting an absence', 'Failure messages', 'Three suspects'],
      sections: [
        {
          title: 'A Then must be able to fail',
          body: [
            'The `Then` steps are the only part of an example that checks anything. `Given` and `When` steps set things up and make them happen. If every `Then` passes whatever the café does, the example is a demonstration, not a test. So the first question about a `Then` is not whether it passes but whether it can fail.',
            'A passing run cannot tell you. You find out by breaking the system on purpose and running the example again. Here is a `Then` that looks reasonable, run against a café that allows three bookings:',
            { run: g`=== features/booking.feature (read-only) ===
${holdsFeature}=== features/steps/booking_steps.py ===
${holdsStepsHead}

@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.driver.bookings(visitor)
    assert held, f"{visitor} holds no bookings"
=== features/environment.py (read-only) ===
${limit3Env}`, project: 'drivers', expect: `Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp ... passed
      And Sam has booked a slot for a kettle ... passed
      When Sam books a slot for a toaster ... passed
      Then Sam holds 2 bookings ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
4 steps passed, 0 failed, 0 skipped
` },
            'It passed against a café that gave Sam a third booking. The step checks that Sam holds some bookings, not that Sam holds 2. With the comparison the step\'s words promise, the same broken café fails it:',
            { run: g`=== features/booking.feature (read-only) ===
${holdsFeature}=== features/steps/booking_steps.py ===
${holdsStepsHead}

@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.driver.bookings(visitor)
    assert len(held) == count, f"expected {visitor} to hold {count} bookings, found {len(held)}: {held}"
=== features/environment.py (read-only) ===
${limit3Env}`, project: 'drivers', exits: 1 },
            'This is **mutation testing**. Make one small, deliberate change to the system, called a **mutant**, and run the tests. If a test fails, the mutant is **killed**: the tests notice that kind of mistake. If every test passes, the mutant **survived**, and you have found a behaviour that nothing pins down.',
            'The course has been doing this to you since lesson 1. A challenge test such as "It fails against a café that allows three bookings" ran your files against a mutant café. The mutants are one-line changes to the café\'s rule book, and the course\'s test helpers list them:',
            { code: g`FAULTS = {
    "limit-3": ("a visitor can hold 3 bookings", {"booking_limit": 3}),
    "cancelled-count": ("cancelled bookings still count towards the limit", {"cancelled_bookings_count": True}),
    "closes-1801": ("booking closes at 18:01 the day before", {"closes_at": time(18, 1)}),
    # … one or more for every rule in the rule book
}


def must_catch(fault_name, *args, env=None, message=None):
    """Assert that the features fail against a café with one planted fault."""
    what = FAULTS[fault_name][0]
    assert catches(fault_name, *args, env=env), message or f"Every example still passes against a café where {what}. Add an example that would fail there."`, name: 'checks.py (part)' },
            '`must_catch("limit-3")` puts that rule book in place, runs behave on your files and passes if some example fails. Each planted fault is a way the rule could plausibly be misread or mistyped: a limit of 3, a deadline a minute late, a cancelled booking that still counts. A set of examples that kills all of a rule\'s mutants pins that rule down. When you wrote examples, the mutants graded your choice of examples; when you wrote steps, they graded whether your `Then` could fail.',
            { tip: 'You can do the same on your own project without any tool: change one number or condition in the code, run the scenarios, and put it back. If nothing fails, no scenario checks that line. A few hand-made mutants per rule, like the café\'s, go a long way.' },
          ],
        },
        {
          title: 'Expected refusals',
          body: [
            'Some examples are about the café saying no. There the refusal is the outcome, and an outcome belongs in a `Then`. But the refusal happens during the `When`. So the `When` catches it and records it, and the `Then` asserts on what was recorded:',
            { code: g`@when("{visitor} tries to book a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor} is refused because {reason}")
def step_impl(context, visitor, reason):
    assert context.refusal is not None, f"{visitor}'s booking was accepted"
    assert context.refusal == reason, f"{visitor} was refused because {context.refusal}"`, name: 'features/steps/booking_steps.py' },
            'Some teams word these steps "Sam tries to book a slot for a toaster", so that the `When` itself warns the reader that the attempt may fail. Others keep "Sam books" and let the `Then` say "the booking is refused". Either works if the vocabulary is consistent. The catalogue uses the second, and this lesson\'s second challenge uses the first.',
            'If the `When` does not catch the refusal, the example never reaches its `Then`:',
            { run: g`=== features/booking.feature (read-only) ===
${thirdBooking}=== features/steps/booking_steps.py ===
from behave import given, when, then


@given("{visitor} has booked a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.driver.book(visitor, item)


@then("the booking is refused because {reason}")
def step_impl(context, reason):
    assert context.refusal == reason, f"the booking was refused because {context.refusal}"
=== features/environment.py (read-only) ===
${envPy}`, project: 'drivers', exits: 1 },
            'behave marks the step, and the example, **error**, not failed: the step raised an exception that was not a failed assertion. The `Then` that would have checked the refusal is skipped. Nothing was compared. The binding simply did not expect what happened.',
            'A `When` that records refusals follows four rules:',
            { list: [
              'It catches `Refused` and nothing else. Any other exception, such as a `KeyError` or an `AttributeError`, is a bug in the binding or the system, and should stop the example as an error.',
              'It records the reason as text, in the café\'s words, so that a `Then` can compare it with the example\'s.',
              'It records success too, as `None`, so that a `Then` expecting a refusal can say "the booking was accepted".',
              'Only a `When` catches. A `Given` the café refuses should stop the example, as lesson 19 showed.',
            ] },
            { pitfall: 'A recorded refusal that no `Then` looks at is silent. In an example where the event should succeed, say so with a step such as "Then the booking is accepted", or with an outcome that could not be true if it had been refused.' },
          ],
        },
        {
          title: 'Asserting that something did not happen',
          body: [
            'Some outcomes are absences: Tom is not told about the free slot, Sam is not a no-show. An absence is easy to assert and easy to assert wrongly, because a check that looks in the wrong place finds nothing there either. Here is R5\'s outcome for the second visitor on the waiting list, run against a mutant café that offers a freed slot to the last visitor instead of the first:',
            { run: g`=== features/waiting.feature (read-only) ===
${waitingFeature}=== features/steps/waiting_steps.py ===
${waitingStepsHead}

@then("{visitor} is not told about the free slot")
def step_impl(context, visitor):
    messages = context.driver.messages(visitor)
    assert not any("free slot" in text for text in messages), f"{visitor} was told: {messages}"
=== features/environment.py (read-only) ===
${offerToLastEnv}`, project: 'drivers', expect: `Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: Only the first visitor is told
      Given Sam has booked a slot for a radio ... passed
      And the electrical bench is full ... passed
      And the waiting list for the electrical bench is Lena, then Tom ... passed
      When Sam cancels the radio booking ... passed
      Then Tom is not told about the free slot ... passed

1 feature passed, 0 failed, 0 skipped
1 rule passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
5 steps passed, 0 failed, 0 skipped
` },
            'It passed against a café that told Tom. The step searches Tom\'s messages for "free slot", and the café\'s message says "A 10:00 slot at the electrical bench is free." The words differ, so the search finds nothing in any café, and "not told" is always true.',
            'An absence needs a **complete observation**: one in which you would see the thing if it were there. Three habits give you one:',
            { list: [
              '**Look everywhere it could be.** All of Tom\'s messages, not the latest one: a later message can hide the one you are looking for.',
              '**Recognize it the same way as the presence check does.** Write one function that recognizes an offer, and use it for "is told" and "is not told", so that the two cannot drift apart.',
              '**Pair it with a presence.** "Lena is told, and Tom is not" in one example. If the observation were blind, the first half would fail.',
            ] },
            'Here is the same example with one function that recognizes an offer, against the same mutant café:',
            { run: g`=== features/waiting.feature (read-only) ===
${waitingFeature}=== features/steps/waiting_steps.py ===
${waitingStepsHead}

def offers(messages):
    """The messages that offer a freed slot."""
    return [text for text in messages if " slot at the " in text and " is free." in text]


@then("{visitor} is not told about the free slot")
def step_impl(context, visitor):
    told = offers(context.driver.messages(visitor))
    assert not told, f"{visitor} was told: {told[0]}"
=== features/environment.py (read-only) ===
${offerToLastEnv}`, project: 'drivers', exits: 1 },
            'Looking too early is a fourth way to miss something. The café sends its messages before `cancel` returns, so they are there when the `Then` looks. Lesson 21 deals with outcomes that arrive later.',
          ],
        },
        {
          title: 'Assert on what the driver can observe',
          body: [
            'Every `Then` in these two lessons reads through the driver: the door list, a visitor\'s messages and bookings, a bench\'s free slots. Those are things a person can observe. The door volunteer holds the list; Tom reads his messages. A `Then` that reads the café\'s internals, such as its list of offers or its outbox, checks something nobody sees, and breaks the day the internals change.',
            'The two drivers make the boundary concrete. `CafeDriver` could read anything in the café\'s memory, but `JsonDriver` can only send requests, and both have to answer the same questions. When an example needs to observe something the outer interface does not show, that is a finding about the interface, not a reason to reach past it. The JSON interface has no request for offers, and this is how the JSON driver makes do:',
            { code: g`def offered_slot(self, visitor):
    for text in self.messages(visitor)[::-1]:
        if text.startswith("A ") and " slot at the " in text:
            slot = text.split()[1]
            still = self._cafe.offer_for(visitor)
            return slot if still else None
    return None`, name: 'driver/json_api.py (part)' },
            'It reads the offer from the visitor\'s messages, which any client could do. Then it asks the server\'s café whether the offer is still open, which no client could. That line is a debt. The honest repairs are an `offers` request in the interface, or an example that observes the offer only through what Lena can see.',
          ],
        },
        {
          title: 'Failure messages',
          body: [
            'When a `Then` fails, its message is all the next person sees. A good one carries three things: what was expected, what was found, and enough context to start looking. Here is a `Then` with no message at all, against the café that allows three bookings:',
            { run: g`=== features/booking.feature (read-only) ===
${holdsFeature}=== features/steps/booking_steps.py ===
${holdsStepsHead}

@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    assert len(context.driver.bookings(visitor)) == count
=== features/environment.py (read-only) ===
${limit3Env}`, project: 'drivers', exits: 1 },
            'behave reports `ASSERT FAILED:` and nothing more. You know the step failed, and not why. Compare the message in section 1: "expected Sam to hold 2 bookings, found 3", followed by the three bookings. The last one, the toaster at 11:00, tells you where to look.',
            { compare: 'pytest rewrites `assert` statements, so a failed `assert len(held) == count` shows both sides. behave runs your steps as ordinary Python, so a bare `assert` reports only that it failed. Give every assertion in a step a message.' },
            'Tables need more care. When the door list differs, printing both tables in full leaves the reader to spot the difference. Python\'s `difflib` shows only what changed:',
            { run: g`=== features/door.feature (read-only) ===
Feature: The door list

  Rule: The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list on the morning
      Given Lena has booked the 11:00 slot for a jacket
      And Sam has booked the 10:30 slot for a lamp
      Then the door list shows:
        | slot  | visitor | item   | status |
        | 10:30 | Sam     | lamp   | booked |
        | 11:00 | Lena    | jacket | booked |
=== features/steps/door_steps.py ===
import difflib

from behave import given, then


@given("{visitor} has booked the {slot} slot for a {item}")
def step_impl(context, visitor, slot, item):
    context.driver.book(visitor, item, slot)


def lines(rows):
    return [" | ".join(row) for row in rows]


@then("the door list shows:")
def step_impl(context):
    columns = context.table.headings
    actual = [[row[column] for column in columns] for row in context.driver.door_list()]
    expected = [row.cells for row in context.table]
    difference = difflib.unified_diff(lines(expected), lines(actual), "expected", "actual", lineterm="")
    assert actual == expected, "the door list differs:\n" + "\n".join(difference)
=== features/environment.py (read-only) ===
${unsortedEnv}`, project: 'drivers', exits: 1 },
            'Lines starting with `-` come from the example, lines starting with `+` from the café\'s list, and lines starting with a space are the same in both. Lena\'s row has moved to the top: the café has stopped sorting by slot.',
          ],
        },
        {
          title: 'Failed or error',
          body: [
            'behave sorts a red step into one of two statuses, and they point at different places:',
            { table: { head: ['Status', 'Raised by', 'It means', 'Suspect first'], rows: [
              ['failed', 'an `AssertionError`, from an `assert` in the step or anything it calls', 'the step observed the system and the observation disagreed with the example', 'the example or the system'],
              ['error', 'any other exception: an unexpected `Refused`, a `KeyError`, an `AttributeError`', 'the binding met something it did not expect, and nothing was compared', 'the binding'],
            ] } },
            'Keep the two apart in your own code. A `When` that catches every exception and records it as a refusal turns a typing mistake in the step into "the booking was refused because" followed by Python\'s own error message, which reads like a café that said no. Catch `Refused` only, and let everything else be an error.',
            'For the same reason, keep `assert` for `Then` steps. behave treats an `AssertionError` raised anywhere during a step as a failure, so an `assert` inside a driver or a `Given` turns a broken set-up into something that looks like a disagreement with the café. Raise an ordinary exception there instead.',
          ],
        },
        {
          title: 'Three suspects',
          body: [
            'A red example has three suspects, and the failure message rarely names the right one:',
            { table: { head: ['Suspect', 'Wrong how', 'Clues'], rows: [
              ['The example', 'It says something nobody agreed, or something that cannot happen', 'its expected value disagrees with the rule book; a `Given` is refused; it was written recently by one person'],
              ['The binding', 'A step does not do what its words say', 'an error rather than a failure; it passes through one driver and fails through the other; the message mentions a value the example never named'],
              ['The system', 'The café does not follow the rule', 'the example and the binding are both cleared; a unit test of the rule fails too'],
            ] } },
            'You have met all three in these two lessons. "Cancelling well ahead" in lesson 19 was the example\'s fault: booking had not opened 15 days before. The `Then` that asserted only that Sam held some bookings was the binding\'s. The café that allowed three bookings was the system\'s.',
            'Clear them in that order, cheapest first:',
            { steps: [
              '**The example.** Read it against the rule. Can it happen, and does it say what was agreed? If not, that is a conversation, not a fix.',
              '**The binding.** Read each step definition against its words. Does the `Given` really make the state it describes? Run the example through the other driver. Read the message for values the example never mentioned.',
              '**The system.** Only now. Reproduce the failure with a unit test of the rule, without Gherkin, and fix the code there.',
            ] },
            { pitfall: 'Changing the system on a hunch is the expensive mistake. If the binding was at fault, the "fix" breaks the café for every visitor, and the example now passes for the wrong reason.' },
          ],
        },
      ],
      takeaways: [
        'A `Then` that has never failed may not be able to. Break the system on purpose, one small change at a time, and check that some example notices: that is mutation testing, and it has been grading your work since lesson 1.',
        'An expected refusal is caught in the `When`, catching `Refused` only, and asserted in the `Then`. An uncaught refusal makes the example an error before its `Then` runs.',
        'An absence needs a complete observation: look everywhere, recognize the thing the same way the presence check does, and pair the absence with a presence.',
        'Assert only on what the driver can observe. Needing to see past it is a finding about the interface.',
        'A failure message carries what was expected, what was found and the context to start looking. Show tables as a difference.',
        'Failed means the system was observed and disagreed. Error means the binding met something it did not expect. Suspect the example, then the binding, then the system.',
      ],
      quiz: [
        {
          q: 'Which of these `Then` steps can never fail?',
          options: [
            { t: '`assert context.driver.messages(visitor) is not None`', ok: true, why: '`messages` always returns a list, empty or not, so the assertion is always true. It checks that the driver answered, not what it said.' },
            { t: '`assert context.refusal == reason, ...`', why: 'It fails whenever the booking was accepted or refused for another reason.' },
            { t: '`assert len(held) == count, ...`', why: 'It fails whenever the visitor holds a different number of bookings, as against the café that allows three.' },
            { t: '`assert visitor not in context.driver.waiting_list(bench), ...`', why: 'It fails when the visitor is on the list. The waiting list is a complete observation of who is waiting.' },
          ],
        },
        {
          q: 'An example expects the café to refuse a booking. Where should the refusal be caught?',
          options: [
            { t: 'In the `When` step, catching `Refused` only, and recorded for the `Then`', ok: true, why: 'The refusal happens during the event, so the `When` catches it. The `Then` asserts on the record.' },
            { t: 'In the `Then` step', why: 'By the time the `Then` runs, an uncaught refusal has already stopped the example at the `When` as an error.' },
            { t: 'In the driver, which returns `None` instead of raising', why: 'Then every step has to guess what `None` means, and the café\'s reason is lost.' },
            { t: 'Nowhere: let behave report it', why: 'behave reports it as an error, and the `Then` that would check it is skipped. The example cannot pass.' },
          ],
        },
        {
          q: 'What does "Then Tom is not told about the free slot" need, to be worth anything?',
          options: [
            { t: 'All of Tom\'s messages, read after the event, searched the same way the presence check searches', ok: true, why: 'That is a complete observation: if the café had told Tom, the step would see it.' },
            { t: 'Tom\'s latest message', why: 'A later message, such as a confirmation, can hide the offer. The absence would then pass when it should fail.' },
            { t: 'Tom\'s messages before the `When`', why: 'The offer is sent during the event. Looking before it is looking too early.' },
            { t: 'Nothing special: an absence is always easy to check', why: 'An absence is easy to check wrongly. A step that looks in the wrong place, or for the wrong words, passes in every café.' },
          ],
        },
        {
          q: 'Which failure message is the most useful?',
          options: [
            { t: 'expected Sam to hold 2 bookings, found 3: lamp at 10:00, kettle at 10:30, toaster at 11:00', ok: true, why: 'Expected, found and context. The toaster is where to start looking.' },
            { t: '`ASSERT FAILED:`', why: 'That is what a bare `assert` gives you in behave: the step failed, and nothing about why.' },
            { t: 'wrong number of bookings', why: 'It says that something is wrong but not what was expected or found.' },
            { t: '3 != 2', why: 'Expected and found, but no context: 3 of what, for whom?' },
          ],
        },
        {
          q: 'A step stops with `KeyError: \'slot\'`. What status does behave give the example, and what does it suggest?',
          options: [
            { t: 'Error: the binding met something it did not expect', ok: true, why: 'Only an `AssertionError` makes a step fail. Anything else is an error, and a `KeyError` usually means a step or driver read data that was not shaped as it assumed.' },
            { t: 'Failed: the café disagreed with the example', why: 'Failed needs an `AssertionError`. Nothing was compared here.' },
            { t: 'Undefined: no step matched', why: 'Undefined means no definition matched the text. This one matched and raised.' },
          ],
        },
        {
          q: 'An example passes with `CAFE_DRIVER=python` and fails with `CAFE_DRIVER=json`. Which suspect comes first?',
          options: [
            { t: 'The binding: most likely the JSON driver', ok: true, why: 'The example and the café are the same in both runs. Only the driver changed.' },
            { t: 'The system', why: 'The same café passes the example through the other driver. Suspect it only once the JSON driver is cleared, for instance if `cafe/api.py` itself is wrong.' },
            { t: 'The example', why: 'The same example passes through the other driver, so it can happen and the café agrees with it.' },
          ],
        },
        {
          q: 'An example says that Sam\'s 12:00 booking can be cancelled at 10:30. It fails: "the cancellation was refused because it is too late to cancel". Which suspect comes first?',
          options: [
            { t: 'The example', ok: true, why: 'R4 allows changes up to 2 hours before the slot, and 10:30 is an hour and a half before 12:00. The example contradicts the rule, so it goes back to whoever wrote it.' },
            { t: 'The system', why: 'The café refused, as R4 says it should. Changing it would break the rule for every visitor.' },
            { t: 'The binding', why: 'The refusal and its reason are exactly what the café gives at 10:30. Nothing points at the steps.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'a-then-that-can-fail',
          title: 'A Then that can fail',
          level: 'warm-up',
          kind: 'fix',
          project: 'drivers',
          prompt: [
            'All three outcome steps pass, and they would pass against a café whose confirmation leaves out the time, the room or the item: the step captures the part and never looks for it. Fix it so that it checks that the confirmation gives that part.',
            'Lena\'s confirmation, the last of her messages, reads like this. Each part is a line that starts with its name and a colon.',
            { text: 'Hello Lena,\n\nYour booking at the repair café is confirmed.\n\nTime: 10:00\nRoom: Main hall\nItem: jacket' },
          ],
          starter: g`=== features/steps/confirmation_steps.py ===
from behave import when, then

from cafe import Refused


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor}'s confirmation gives the {part}")
def step_impl(context, visitor, part):
    messages = context.driver.messages(visitor)
    assert messages, f"{visitor} received no confirmation"
=== features/confirmation.feature (read-only) ===
Feature: Confirming a booking

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Lena's confirmation
      When Lena books a slot for a jacket
      Then Lena's confirmation gives the time
      And Lena's confirmation gives the room
      And Lena's confirmation gives the item
=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== features/steps/confirmation_steps.py ===
from behave import when, then

from cafe import Refused


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor}'s confirmation gives the {part}")
def step_impl(context, visitor, part):
    messages = context.driver.messages(visitor)
    assert messages, f"{visitor} received no confirmation"
    label = part.capitalize() + ": "
    lines = messages[-1].splitlines()
    assert any(line.startswith(label) for line in lines), f"{visitor}'s confirmation has no {part}:\n{messages[-1]}"
=== features/confirmation.feature (read-only) ===
Feature: Confirming a booking

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Lena's confirmation
      When Lena books a slot for a jacket
      Then Lena's confirmation gives the time
      And Lena's confirmation gives the room
      And Lena's confirmation gives the item
=== features/environment.py (read-only) ===
${envPy}`,
          hints: [
            'The step receives `part` ("time", "room" or "item") and never uses it. That is why it passes against any confirmation at all.',
            'The confirmation is `messages[-1]`. Each part is a line starting with the part\'s name, capitalized, and a colon: `Room: `.',
            'Build `label = part.capitalize() + ": "` and assert that some line of `messages[-1].splitlines()` starts with it, with a message that shows the confirmation.',
          ],
          tests: [
            { label: 'The example passes', body: g`must_run()` },
            { label: 'It fails against a café whose confirmation has no time', body: g`must_catch("no-time", message="Against a café whose confirmation leaves out the time, every step still passes. The step must look for the part it was given.")` },
            { label: 'It fails against a café whose confirmation has no room', body: g`must_catch("no-room", message="Against a café whose confirmation leaves out the room, every step still passes. Check for the line that starts with the part's name.")` },
            { label: 'It fails against a café whose confirmation has no item', body: g`must_catch("no-item", message="Against a café whose confirmation leaves out the item, every step still passes. Check for the line that starts with the part's name.")` },
          ],
        },
        {
          id: 'tries-to',
          title: 'Sam tries to book',
          level: 'core',
          project: 'drivers',
          prompt: [
            'Write the two steps this feature is missing, in `attempt_steps.py`: `When {visitor} tries to book a slot for a {item}`, which records a refusal instead of letting it stop the example, and `Then {visitor} is refused because {reason}`, which asserts on what was recorded.',
            'When the attempt was accepted, the `Then` should fail with a message that says so. Catch the café\'s `Refused` and nothing else.',
          ],
          starter: g`=== features/steps/attempt_steps.py ===
from behave import when, then

from cafe import Refused
=== features/booking.feature (read-only) ===
${triesFeature}=== features/steps/setup_steps.py (read-only) ===
${attemptSetupSteps}=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== features/steps/attempt_steps.py ===
from behave import when, then

from cafe import Refused


@when("{visitor} tries to book a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.driver.book(visitor, item)
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor} is refused because {reason}")
def step_impl(context, visitor, reason):
    assert context.refusal is not None, f"{visitor}'s booking was accepted"
    assert context.refusal == reason, f"{visitor} was refused because {context.refusal}"
=== features/booking.feature (read-only) ===
${triesFeature}=== features/steps/setup_steps.py (read-only) ===
${attemptSetupSteps}=== features/environment.py (read-only) ===
${envPy}`,
          hints: [
            'Run the tests: behave prints a snippet for each undefined step. Start from those.',
            'The `When` calls `context.driver.book(visitor, item)` inside `try`, sets `context.refusal = None` after it, and in `except Refused as refusal` stores `str(refusal)`.',
            'The `Then` asserts twice: first `context.refusal is not None`, with a message saying the booking was accepted, then `context.refusal == reason`, with a message giving the actual reason.',
          ],
          tests: [
            { label: 'The examples pass', body: g`must_run()` },
            { label: 'They fail against cafés that get each refusal wrong', body: g`must_catch("any-bench")
must_catch("limit-3")
must_catch("opens-15")` },
            { label: 'A refused attempt does not stop the example', body: g`import pathlib
pathlib.Path("features/probe.feature").write_text("Feature: Probe\n  Scenario: An attempt and nothing else\n    Given the electrical bench is full\n    When Sam tries to book a slot for a lamp\n")
probe = run().scenario("An attempt and nothing else")
assert probe.status == "passed", f"the café refused Sam's attempt and the example ended as {probe.status}. The When should catch Refused and record it, so that only a Then can fail."` },
            { label: 'An accepted attempt fails the refusal check, saying so', body: g`import pathlib
pathlib.Path("features/probe.feature").write_text("Feature: Probe\n  Scenario: An accepted attempt\n    When Sam tries to book a slot for a lamp\n    Then Sam is refused because the booking limit is reached\n")
probe = run().scenario("An accepted attempt")
assert probe.status == "failed", f"Sam's booking was accepted, and the example ended as {probe.status}; the Then should fail with an assertion"
error = probe.steps[-1].error
assert "accepted" in error, f"the Then failed with {error!r}; say that the booking was accepted"` },
            { label: 'Only refusals are caught', body: g`import re
source = read("features/steps/attempt_steps.py")
assert not re.search(r"except\s*(:|Exception\b|BaseException\b)", source), "catch Refused only: any other exception is a bug, and should stop the example as an error"` },
          ],
        },
        {
          id: 'nobody-was-told',
          title: 'Nobody else was told',
          level: 'core',
          project: 'drivers',
          prompt: [
            'Write the two outcome steps for R5 in `message_steps.py`: `Then {visitor} is told about the free slot` and `Then {visitor} is not told about the free slot`. The driver\'s `messages(visitor)` gives every message the visitor has been sent, oldest first. An offer reads like this:',
            { text: 'A 10:00 slot at the electrical bench is free. Accept it within 24 hours.' },
            'The tests also run your steps in examples you have not seen, including one where Tom is told and then receives another message.',
          ],
          starter: g`=== features/steps/message_steps.py ===
from behave import then
=== features/waiting.feature (read-only) ===
${nobodyFeature}=== features/steps/waiting_steps.py (read-only) ===
${offerSetupSteps}=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== features/steps/message_steps.py ===
from behave import then


def offers(messages):
    """The messages that offer a freed slot."""
    return [text for text in messages if " slot at the " in text and " is free." in text]


@then("{visitor} is told about the free slot")
def step_impl(context, visitor):
    messages = context.driver.messages(visitor)
    assert offers(messages), f"{visitor} was not told about a free slot; {visitor}'s messages: {messages}"


@then("{visitor} is not told about the free slot")
def step_impl(context, visitor):
    told = offers(context.driver.messages(visitor))
    assert not told, f"{visitor} was told: {told[0]}"
=== features/waiting.feature (read-only) ===
${nobodyFeature}=== features/steps/waiting_steps.py (read-only) ===
${offerSetupSteps}=== features/environment.py (read-only) ===
${envPy}`,
          hints: [
            'Write one function that picks the offers out of a list of messages, and use it in both steps, so that "told" and "not told" look for the same thing.',
            'Search all of the visitor\'s messages, not only the last: after an offer, a visitor who accepts it receives a confirmation.',
            'For example `[text for text in messages if " is free." in text]`. The presence step asserts the list is not empty; the absence step asserts it is empty, and its message quotes the offer it found.',
          ],
          tests: [
            { label: 'The examples pass', body: g`must_run()` },
            { label: 'They fail against a café that offers the slot to the last visitor', body: g`must_catch("offer-to-last")` },
            { label: '"Is told" fails when nobody was told', body: g`import pathlib
pathlib.Path("features/probe.feature").write_text("Feature: Probe\n  Scenario: Nobody cancels\n    Given the electrical bench is full\n    And Lena is on the waiting list for the electrical bench\n    Then Lena is told about the free slot\n")
probe = run().scenario("Nobody cancels")
assert probe.status == "failed", f"nobody cancelled, so Lena was told nothing, and the step ended as {probe.status}. It must fail."` },
            { label: '"Is not told" fails when the visitor was told', body: g`import pathlib
pathlib.Path("features/probe.feature").write_text("Feature: Probe\n  Scenario: Tom is first\n    Given Sam has booked a slot for a radio\n    And the electrical bench is full\n    And Tom is on the waiting list for the electrical bench\n    When Sam cancels the radio booking\n    Then Tom is not told about the free slot\n")
probe = run().scenario("Tom is first")
assert probe.status == "failed", f"Tom was first on the list and was told, and \"Tom is not told\" ended as {probe.status}. Look for the offer the way the café words it."` },
            { label: '"Is not told" looks at every message', body: g`import pathlib
pathlib.Path("features/probe.feature").write_text("Feature: Probe\n  Scenario: Told, then booked\n    Given Sam has booked a slot for a radio\n    And the electrical bench is full\n    And Tom is on the waiting list for the electrical bench\n    When Sam cancels the radio booking\n    And Tom accepts the offer for a kettle\n    Then Tom is not told about the free slot\n")
probe = run().scenario("Told, then booked")
assert probe.status == "failed", f"Tom was told about the slot and then received a confirmation, and \"Tom is not told\" ended as {probe.status}. Search all of the visitor's messages, not only the last."` },
          ],
        },
        {
          id: 'say-what-went-wrong',
          title: 'Say what went wrong',
          level: 'core',
          kind: 'fix',
          project: 'drivers',
          prompt: [
            'Both examples pass, but when they fail nobody will know why: one assertion has no message and the other says only that the door list is wrong. Give each a message that carries what was expected, what was found and the context. The tests break the café and read your messages.',
            'For the count, name the expected number, the number found and the bookings. For the door list, show the list the example expects and the one the café gave, or a difference between them.',
          ],
          starter: g`=== features/steps/booking_steps.py ===
${sayStepsHead}

@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    assert len(context.driver.bookings(visitor)) == count


@then("the door list shows:")
def step_impl(context):
    columns = context.table.headings
    actual = [[row[column] for column in columns] for row in context.driver.door_list()]
    expected = [row.cells for row in context.table]
    assert actual == expected, "the door list is wrong"
=== features/booking.feature (read-only) ===
${sayFeature}=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== features/steps/booking_steps.py ===
import difflib

${sayStepsHead}

@then("{visitor} holds {count:d} bookings")
def step_impl(context, visitor, count):
    held = context.driver.bookings(visitor)
    assert len(held) == count, f"expected {visitor} to hold {count} bookings, found {len(held)}: {held}"


def lines(rows):
    return [" | ".join(row) for row in rows]


@then("the door list shows:")
def step_impl(context):
    columns = context.table.headings
    actual = [[row[column] for column in columns] for row in context.driver.door_list()]
    expected = [row.cells for row in context.table]
    difference = difflib.unified_diff(lines(expected), lines(actual), "expected", "actual", lineterm="")
    assert actual == expected, "the door list differs:\n" + "\n".join(difference)
=== features/booking.feature (read-only) ===
${sayFeature}=== features/environment.py (read-only) ===
${envPy}`,
          hints: [
            'An assertion\'s message is the expression after the comma: `assert condition, message`. An f-string can put the values in it.',
            'Keep the bookings in a variable, `held = context.driver.bookings(visitor)`, so the message can show `count`, `len(held)` and `held` itself.',
            'For the door list, the simplest honest message prints both: `f"expected {expected}, found {actual}"`. A `difflib.unified_diff` of the rows as lines is easier to read.',
          ],
          tests: [
            { label: 'The examples pass', body: g`must_run()` },
            { label: 'The count\'s message has expected, found and the bookings', body: g`result = run(fault_name="limit-3")
step = next(step for step in result.scenario("A third booking is refused").steps if step.status == "failed")
message = step.error.replace("ASSERT FAILED:", "").strip()
assert message, "against a café that allows three bookings, the step fails with no message at all"
assert "2" in message and "3" in message, f"the message is {message!r}; give the number expected (2) and the number found (3)"
assert "toaster" in message, f"the message is {message!r}; show the bookings, so the reader can see which one is extra"` },
            { label: 'The door list\'s message shows expected and actual', body: g`import re
result = run(fault_name="door-list-unsorted")
step = next(step for step in result.scenario("The door list on the morning").steps if step.status == "failed")
message = step.error
assert re.search("Sam.*Lena", message, re.S) and re.search("Lena.*Sam", message, re.S), f"against a café that lists bookings in the order they were made, the message is {message!r}. Show the list the example expects and the one the café gave, or a difference between them."` },
          ],
        },
        {
          id: 'three-suspects',
          title: 'Three suspects',
          level: 'stretch',
          kind: 'fix',
          project: 'drivers',
          prompt: [
            'Sam can cancel a 12:00 booking at 10:00, exactly two hours before, and Noor confirms the rule: two hours. Yet the first example fails, and the message blames the café. Work through the suspects and fix the guilty one.',
            'This bundle lets you edit two of them: the step definitions, and the café\'s rule book. The tests check that the café keeps the rule Noor agreed.',
          ],
          starter: g`=== features/steps/booking_steps.py ===
${suspectsSteps}=== cafe/rules.py ===
${rulesPy}=== features/booking.feature (read-only) ===
${suspectsFeature}=== features/environment.py (read-only) ===
${envPy}`,
          solution: g`=== features/steps/booking_steps.py ===
${suspectsSteps.replace('    context.driver.book(visitor, item)\n', '    context.driver.book(visitor, item, slot)\n')}=== cafe/rules.py ===
${rulesPy}=== features/booking.feature (read-only) ===
${suspectsFeature}=== features/environment.py (read-only) ===
${envPy}`,
          solutionNote: 'The example is right and so is the rule book. The `Given` captures the slot and never passes it on, so Sam got the first free slot, 10:00, and at 10:00 it is too late to cancel a 10:00 booking. The message gave it away: Sam holds a lamp at 10:00.',
          hints: [
            'The example matches R4, so it is not the example. Read the failure message closely: which slot does Sam\'s lamp booking have?',
            'Changing `change_hours_before` would make both examples pass, and break the rule for every visitor. The café booked the slot it was asked for.',
            'Look at what the `Given` passes to the driver. It captures `slot` and never uses it: `context.driver.book(visitor, item, slot)`.',
          ],
          tests: [
            { label: 'Both examples pass', body: g`must_run()` },
            { label: 'The rule book is unchanged', body: g`from dataclasses import asdict
from datetime import time
fm.reset()
import cafe.rules
agreed = dict(match_bench_to_item=True, booking_limit=2, limit_per_bench=False, cancelled_bookings_count=False, opens_days_before=14, closes_at=time(18, 0), change_hours_before=2, offer_hours=24, offer_to_first=True, no_show_minutes=10, release_no_show_slot=True, booked_before_walk_ins=True, walk_ins_in_arrival_order=True, confirmation_lines=("Time", "Room", "Item"), safety_test_required=True, door_list_in_slot_order=True, no_show_sessions=2, no_shows_in_a_row=True)
changed = {name: value for name, value in asdict(cafe.rules.RULES).items() if agreed.get(name) != value}
assert not changed, f"the rule book has changed: {changed}. Noor confirms the rule; the café is right, so the fault is elsewhere."` },
            { label: 'The Given books the slot it names', body: g`import pathlib
pathlib.Path("features/probe.feature").write_text("Feature: Probe\n  Scenario: Two hours before 11:30\n    Given Sam has booked the 11:30 slot for a lamp\n    And it is 9:30 on the day of the session\n    When Sam cancels the lamp booking\n    Then Sam holds no bookings\n\n  Scenario: Too late for 11:30\n    Given Sam has booked the 11:30 slot for a lamp\n    And it is 9:31 on the day of the session\n    When Sam cancels the lamp booking\n    Then the cancellation is refused because it is too late to cancel\n")
result = run("features/probe.feature")
assert result.ok, "a booking for the 11:30 slot does not behave like one: " + result.why()` },
            { label: 'They fail against cafés with the wrong deadline', body: g`must_catch("change-1h")
must_catch("change-3h")` },
          ],
        },
      ],
    },

  );
})();
