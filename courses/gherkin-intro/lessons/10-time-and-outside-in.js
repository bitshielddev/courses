// Lessons 21 and 22: time and waiting (the end of Part 5), and outside-in development (the start
// of Part 6). Most cells run in the "bare" project (the café and checks.py, no step definitions)
// with their own steps and hooks; lesson 22 also uses the "default" project's step catalogue.
// Files that several cells or challenges share are defined once, below, and interpolated.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written

  // ---------- Files shared by several cells and challenges ----------

  // The café's mailer: delivers what the café puts in its outbox, a little later.
  const mailerPy = g`"""The café's mailer: it sends the messages that the café puts in its outbox.

Sending is slow, so the café does not wait for it: it puts a message in its outbox and carries
on. In production a worker would call send_pending() every couple of seconds. Here, reading an
inbox also sends every message that has waited for the mailer's delay, as the worker would have
done by then.
"""

import time


class Outbox(list):
    """The café's outbox, noting when each message was put in it."""

    def __init__(self):
        super().__init__()
        self.times = []

    def append(self, message):
        super().append(message)
        self.times.append(time.monotonic())


class Mailer:
    def __init__(self, outbox, delay=2.0):
        self.outbox = outbox
        self.delay = delay  # seconds a message waits before it is sent
        self.sent = 0
        self.inboxes = {}

    def send_pending(self):
        """Send everything waiting in the outbox, now."""
        self._send_up_to(len(self.outbox))

    def inbox(self, visitor):
        """The messages that have reached the visitor so far."""
        now = time.monotonic()
        waited = sum(1 for queued in self.outbox.times if now - queued >= self.delay)
        self._send_up_to(waited)
        return list(self.inboxes.get(visitor, []))

    def _send_up_to(self, count):
        for visitor, text in self.outbox[self.sent:count]:
            self.inboxes.setdefault(visitor, []).append(text)
        self.sent = max(self.sent, count)
`;

  const mailerEnvironment = g`from cafe import Cafe, Clock
from mailer import Mailer, Outbox


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock(), outbox=Outbox())
    context.mailer = Mailer(context.cafe.outbox)
    context.refusal = None
`;

  // Offering a slot from the waiting list takes a few calls; this helper keeps the steps short.
  const offersPy = g`"""A helper for the waiting-list steps."""

from cafe import ITEMS


def offer_slot(cafe, visitor, slot, bench):
    """Fill the bench, put the visitor on its waiting list, then free the slot, so that the
    café offers it to the visitor."""
    item = next(name for name, (where, _) in ITEMS.items() if where == bench)
    for number, free in enumerate(cafe.free_slots(bench), 1):
        cafe.book(f"Visitor {number}", item, free)
    cafe.join_waiting_list(visitor, bench)
    owner = next(b for b in cafe.bookings if b.bench == bench and b.slot == slot)
    cafe.cancel(owner.visitor, owner.item)
`;

  const waitingSteps = g`from behave import given, then

from offers import offer_slot


@given("{visitor} has been offered the {slot} slot at the {bench} bench")
def step_impl(context, visitor, slot, bench):
    offer_slot(context.cafe, visitor, slot, bench)


@given("{visitor} is on the waiting list for the {bench} bench")
def step_impl(context, visitor, bench):
    context.cafe.join_waiting_list(visitor, bench)


@then("{visitor} is offered the {slot} slot")
def step_impl(context, visitor, slot):
    offer = context.cafe.offer_for(visitor)
    assert offer is not None, f"{visitor} has not been offered a slot"
    assert offer.slot == slot, f"{visitor} was offered the {offer.slot} slot"


@then("{visitor} is not offered a slot")
def step_impl(context, visitor):
    offer = context.cafe.offer_for(visitor)
    assert offer is None, f"{visitor} was offered the {offer.slot} slot"
`;

  const bookingSteps = g`from behave import given, then, when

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
`;

  const plainEnvironment = g`from cafe import Cafe, Clock


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock())
    context.refusal = None
`;

  // ---------- inject-the-clock ----------

  const clockFeature = g`Feature: Booking and the waiting list

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      Then Lena is offered the 10:00 slot

    Example: After 24 hours the offer moves on
      Given Lena has been offered the 10:00 slot at the electrical bench
      And Tom is on the waiting list for the electrical bench
      When 24 hours pass
      Then Tom is offered the 10:00 slot
      And Lena is not offered a slot
`;

  const clockFixed = g`=== features/booking.feature (read-only) ===
${clockFeature}=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}=== features/steps/waiting_steps.py (read-only) ===
${waitingSteps}=== offers.py (read-only) ===
${offersPy}`;

  // ---------- twenty-four-hours-pass ----------

  const offerFeature = g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: The offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      Then Lena is offered the 10:00 slot

    Example: The time left counts down
      Given Lena was offered the 10:00 slot at the electrical bench 20 hours ago
      When 2 hours pass
      Then Lena has 2 hours left to accept

    Example: After 24 hours the offer moves on
      Given Lena was offered the 10:00 slot at the electrical bench 20 hours ago
      And Tom is on the waiting list for the electrical bench
      When 4 hours pass
      Then Tom is offered the 10:00 slot
      And Lena is not offered a slot
`;

  const offerFixed = g`=== features/waiting_list.feature (read-only) ===
${offerFeature}=== features/steps/waiting_steps.py (read-only) ===
${waitingSteps}=== features/environment.py (read-only) ===
${plainEnvironment}=== offers.py (read-only) ===
${offersPy}`;

  // ---------- no-sleep ----------

  const confirmationFeature = g`Feature: Confirmations

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Sam's confirmation arrives
      When Sam books a slot for a lamp
      Then Sam receives a confirmation for the 10:00 slot in the Back room

    Example: A refused booking sends nothing
      Given the electrical bench is full
      When Sam books a slot for a lamp
      Then Sam receives no messages
`;

  const sleepFixed = g`=== features/confirmation.feature (read-only) ===
${confirmationFeature}=== features/environment.py (read-only) ===
${mailerEnvironment}=== mailer.py (read-only) ===
${mailerPy}`;

  // ---------- any-order ----------

  const noShowFeature = g`Feature: No-shows

  Rule: A booked visitor who has not checked in 10 minutes after the slot starts is a no-show

    Example: Two visitors miss the first slot
      Given these bookings:
        | visitor | item   | slot  |
        | Sam     | lamp   | 10:00 |
        | Lena    | jacket | 10:00 |
        | Tom     | bike   | 11:00 |
      When the clock reaches 10:15
      Then the no-shows are:
        | visitor | item   |
        | Sam     | lamp   |
        | Lena    | jacket |

    Example: A visitor who checked in is not a no-show
      Given these bookings:
        | visitor | item   | slot  |
        | Sam     | lamp   | 10:00 |
        | Lena    | jacket | 10:00 |
        | Tom     | bike   | 10:00 |
      And it is 9:55 on the day of the session
      And Lena has checked in
      When the clock reaches 10:15
      Then the no-shows are:
        | visitor | item |
        | Tom     | bike |
        | Sam     | lamp |
`;

  const reportPy = g`"""Reports for the volunteers.

The rule book says who is a no-show, not in what order to list them, so this report makes no
promise about order: it collects the no-shows in a set.
"""


def no_shows(cafe):
    """The day's no-shows, as (visitor, item) pairs, in no particular order."""
    return list({(visitor, item) for slot, visitor, item, status in cafe.door_list() if status == "no-show"})
`;

  const dayStepsPy = g`from datetime import datetime, time

from behave import given, when

from cafe import SESSION_DATE


def _on_the_day(text):
    hour, minute = map(int, text.split(":"))
    return datetime.combine(SESSION_DATE, time(hour, minute))


@given("these bookings:")
def step_impl(context):
    for row in context.table:
        context.cafe.book(row["visitor"], row["item"], row["slot"])


@given("it is {clock} on the day of the session")
def step_impl(context, clock):
    context.cafe.clock.set(_on_the_day(clock))


@given("{visitor} has checked in")
def step_impl(context, visitor):
    context.cafe.check_in(visitor)


@when("the clock reaches {clock}")
def step_impl(context, clock):
    context.cafe.clock.set(_on_the_day(clock))
`;

  const orderFixed = g`=== features/no_shows.feature (read-only) ===
${noShowFeature}=== features/steps/day_steps.py (read-only) ===
${dayStepsPy}=== features/environment.py (read-only) ===
${plainEnvironment}=== report.py (read-only) ===
${reportPy}`;

  // ---------- Lesson 22: the café before and after R4 ----------

  // -D cafe=today runs against the café as it is before R4 is built.
  const todayEnvironment = g`"""Hooks: a fresh café for each scenario.

Run with -D cafe=today for the café as it is today, before R4 is built: it lets a visitor
cancel or move a booking at any time. Without it, the run uses the finished café.
"""

from cafe import Cafe, Clock


class TodaysCafe(Cafe):
    def _can_change(self, booking):
        return True


def before_scenario(context, scenario):
    today = context.config.userdata.get("cafe") == "today"
    context.cafe = TodaysCafe(clock=Clock()) if today else Cafe(clock=Clock())
    context.refusal = None
    context.form = None
`;

  // The worked slice: the café asks deadline.can_change whether a booking can still change.
  const deadlineEnvironment = g`"""Hooks: a fresh café for each scenario. Whether a booking can still be changed is decided
by can_change in deadline.py, the function this slice builds."""

from cafe import Cafe, Clock, rules
import deadline


class CafeWithDeadline(Cafe):
    def _can_change(self, booking):
        return deadline.can_change(booking.starts, self.clock.now, rules.RULES.change_hours_before)


def before_scenario(context, scenario):
    context.cafe = CafeWithDeadline(clock=Clock())
    context.refusal = None
    context.form = None
`;

  const deadlineStub = g`def can_change(starts, now, hours):
    """True if a booking whose slot starts at starts can still be changed at now, when
    changes close hours before the slot."""
    return True  # today's café: no deadline yet
`;

  const deadlineDone = g`from datetime import timedelta


def can_change(starts, now, hours):
    """True if a booking whose slot starts at starts can still be changed at now, when
    changes close hours before the slot."""
    return now <= starts - timedelta(hours=hours)
`;

  const deadlineTests = g`"""Unit tests for R4's deadline: the decision alone, with no café and no Gherkin."""

from datetime import datetime

import pytest

from deadline import can_change

SLOT = datetime(2026, 6, 13, 12, 0)


@pytest.mark.parametrize("now, allowed", [
    (datetime(2026, 6, 13, 10, 0), True),    # exactly 2 hours before
    (datetime(2026, 6, 13, 10, 1), False),   # a minute later
    (datetime(2026, 6, 12, 20, 0), True),    # the evening before
    (datetime(2026, 6, 13, 12, 15), False),  # after the slot has started
])
def test_changes_close_2_hours_before(now, allowed):
    assert can_change(SLOT, now, 2) == allowed
`;

  const sliceFeature = g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
`;

  const wipFeature = g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling well ahead
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    @wip
    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel

    @wip
    Example: Moving a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then the move is refused because it is too late to move it
`;

  // The catalogue's steps for R4, shown in the prompts of lesson 22's challenges.
  const changeSteps = g`Given {visitor} has booked the {slot} slot for a {item}
Given it is {time} on the day of the session
Given it is the day before the session at {time}
When {visitor} cancels the {item} booking
When {visitor} moves the {item} booking to {slot}
Then the cancellation is accepted
Then the move is accepted
Then the cancellation is refused because {reason}
Then the move is refused because {reason}
Then {visitor}'s {item} booking is at {slot}
Then {visitor} holds no bookings`;

  // ---------- red-for-the-right-reason ----------

  const redStarterFeature = g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling well ahead
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted
`;

  // ---------- the-inner-loop ----------

  const windowTests = g`"""Unit tests for the booking window (R3): the decision alone, with no café and no Gherkin."""

from datetime import date, datetime, time

import pytest

from window import refusal

SESSION = date(2026, 6, 13)
NOT_OPEN = "booking has not opened yet"
CLOSED = "booking has closed"


@pytest.mark.parametrize("now, expected", [
    (datetime(2026, 5, 29, 23, 59), NOT_OPEN),  # a minute before it opens
    (datetime(2026, 5, 30, 0, 0), None),        # 14 days before, at midnight
    (datetime(2026, 6, 6, 12, 0), None),        # a week before
    (datetime(2026, 6, 12, 17, 59), None),      # the day before, just before the close
    (datetime(2026, 6, 12, 18, 0), CLOSED),     # at the close
    (datetime(2026, 6, 13, 9, 0), CLOSED),      # the morning of the session
])
def test_the_window(now, expected):
    assert refusal(now, SESSION, 14, time(18, 0)) == expected


def test_another_rule_book():
    # Opens 7 days before the session and closes at noon the day before.
    assert refusal(datetime(2026, 6, 5, 23, 0), SESSION, 7, time(12, 0)) == NOT_OPEN
    assert refusal(datetime(2026, 6, 12, 11, 59), SESSION, 7, time(12, 0)) is None
    assert refusal(datetime(2026, 6, 12, 12, 0), SESSION, 7, time(12, 0)) == CLOSED
`;

  const windowFeature = g`Feature: Booking a repair

  Rule: Booking opens 14 days before the session and closes at 18:00 the day before

    Example: Fifteen days before, booking has not opened
      Given it is 15 days before the session
      When Sam books a slot for a lamp
      Then the booking is refused because booking has not opened yet

    Example: Fourteen days before, booking is open
      Given it is 14 days before the session
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: Just before the close
      Given it is the day before the session at 17:59
      When Sam books a slot for a lamp
      Then Sam holds 1 booking

    Example: At the close
      Given it is the day before the session at 18:00
      When Sam books a slot for a lamp
      Then the booking is refused because booking has closed
`;

  const windowEnvironment = g`"""Hooks: a fresh café for each scenario. This café asks refusal() in window.py whether
booking is open, so the scenarios run against your function."""

from cafe import SESSION_DATE, Cafe, Clock, Refused, rules
import window


class CafeWithWindow(Cafe):
    def _check_window(self):
        reason = window.refusal(self.clock.now, SESSION_DATE, rules.RULES.opens_days_before, rules.RULES.closes_at)
        if reason:
            raise Refused(reason)


def before_scenario(context, scenario):
    context.cafe = CafeWithWindow(clock=Clock())
    context.refusal = None
    context.form = None
`;

  const windowFixed = g`=== test_window.py (read-only) ===
${windowTests}=== features/booking_window.feature (read-only) ===
${windowFeature}=== features/environment.py (read-only) ===
${windowEnvironment}`;

  // ---------- which-level ----------

  const eightFeature = g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling three hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel

    Example: Cancelling an hour before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 11:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel

    Example: Cancelling after the slot has started
      Given Sam has booked the 12:00 slot for a lamp
      And it is 12:15 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel

    Example: Cancelling the evening before
      Given Sam has booked the 10:00 slot for a lamp
      And it is the day before the session at 20:00
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    Example: Moving exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then Sam's lamp booking is at 12:30

    Example: Moving a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then the move is refused because it is too late to move it
`;

  const threeFeature = g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel

    Example: Moving a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then the move is refused because it is too late to move it
`;

  const unitTestHead = g`"""Unit tests for R4, against the café's Python objects: no Gherkin, no step definitions."""

from datetime import datetime, time, timedelta

import pytest

from cafe import SESSION_DATE, Cafe, Refused


def on_the_day(hour, minute):
    return datetime.combine(SESSION_DATE, time(hour, minute))


def the_day_before(hour, minute):
    return datetime.combine(SESSION_DATE - timedelta(days=1), time(hour, minute))


def change(action, slot, now):
    """Book Sam's lamp in the slot, set the clock, then cancel the booking or move it to
    12:30. True if the café allowed it."""
    cafe = Cafe()
    cafe.book("Sam", "lamp", slot)
    cafe.clock.set(now)
    try:
        if action == "cancel":
            cafe.cancel("Sam", "lamp")
        else:
            cafe.move("Sam", "lamp", "12:30")
    except Refused:
        return False
    return True

`;

  // ---------- work-in-progress ----------

  const wipStarter = g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling well ahead
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    @wip
    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    @wip
    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel

    @wip
    Example: Moving to a free slot
      Given Sam has booked the 10:00 slot for a lamp
      When Sam moves the lamp booking to 11:30
      Then Sam's lamp booking is at 11:30

    Example: Moving a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then the move is refused because it is too late to move it
`;

  const wipSolution = g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling well ahead
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    Example: Cancelling exactly 2 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    @wip
    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel

    Example: Moving to a free slot
      Given Sam has booked the 10:00 slot for a lamp
      When Sam moves the lamp booking to 11:30
      Then Sam's lamp booking is at 11:30

    @wip
    Example: Moving a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then the move is refused because it is too late to move it
`;

  (window.C_LESSONS ||= []).push(
    {
      id: 'time-and-waiting',
      title: 'Time, waiting and determinism',
      category: 'Part 5 · Automation that lasts',
      minutes: 35,
      summary: 'Rules about time need a clock the tests control, and outcomes that arrive later need waiting that never guesses. How to specify both so that a run gives the same answer every time.',
      topics: ['A controlled clock', 'Relative time', 'Never sleep', 'Draining and polling', 'async def steps', 'Flaky scenarios'],
      sections: [
        {
          title: 'Rules about time need a clock you control',
          body: [
            'Four of the café\'s rules are about time. Booking opens 14 days before the session and closes at 18:00 the day before (R3). A booking can be cancelled or moved up to 2 hours before its slot (R4). A freed slot is held for the first visitor on the waiting list for 24 hours (R5). A booked visitor who has not checked in 10 minutes after the slot starts is a no-show (R6). Every example of these rules needs a particular moment, and some need time to pass.',
            'If the system read the real time, an example could only say "now", and "now" is different on every run. "Fifteen days before the session, booking has not opened" would be true on one day of the year. "After 24 hours the offer moves on" would take 24 hours to run. So the café never reads the real time. It takes a `Clock`, an object that holds the time as the café sees it, and the tests set it and move it on.',
            { code: g`class Clock:
    """The time as the café sees it. Tests set it and move it on; nothing reads the real time."""

    def __init__(self, now=None):
        self.now = now or datetime.combine(SESSION_DATE - timedelta(days=7), time(12, 0))

    def set(self, now):
        self.now = now

    def advance(self, days=0, hours=0, minutes=0):
        self.now += timedelta(days=days, hours=hours, minutes=minutes)`, name: 'cafe/cafe.py' },
            'A new clock reads 12:00 seven days before the session, so every scenario starts at the same moment, a fixed "today" on which booking is open. A `Given` puts the clock where the example needs it, and a `When` moves it on. These are some of the step catalogue\'s time steps:',
            { code: g`@given("it is {days:d} days before the session")
def step_days_before(context, days):
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), time(12, 0)))


@given("it is the day before the session at {clock:ClockTime}")
def step_day_before_at(context, clock):
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=1), clock))


@when("{hours:d} hours pass")
def step_hours_pass(context, hours):
    context.cafe.clock.advance(hours=hours)


@when("the clock reaches {clock:ClockTime}")
def step_clock_reaches(context, clock):
    context.cafe.clock.set(_session_day(clock))`, name: 'features/steps/cafe_steps.py' },
            'The café runs no timer of its own. Whenever it is asked anything, it first catches up with its clock: an offer whose 24 hours are over goes to the next visitor on the list, and a booked visitor who is 10 minutes late becomes a no-show.',
            { code: g`def _catch_up(self):
    now = self.clock.now
    for offer in [offer for offer in self.offers if offer.expires <= now]:
        self.offers.remove(offer)
        self._offer_freed_slot(offer.bench, offer.slot)
    for booking in self.bookings:
        late = booking.starts + timedelta(minutes=rules.RULES.no_show_minutes)
        if booking.status == "booked" and now >= late:
            booking.status = "no-show"`, name: 'cafe/cafe.py' },
            'So "24 hours pass" only moves the clock, and the next question anyone asks the café sees the result. Here are the two examples either side of R5\'s 24 hours. Each scenario lives through most of a day, and the run takes a few milliseconds.',
            { run: g`Feature: The waiting list

  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept

    Example: An offer is still open after 23 hours
      Given Lena has been offered the 10:00 slot at the electrical bench
      When 23 hours pass
      Then Lena is offered the 10:00 slot

    Example: After 24 hours the offer moves on
      Given Lena has been offered the 10:00 slot at the electrical bench
      And Tom is on the waiting list for the electrical bench
      When 24 hours pass
      Then Tom is offered the 10:00 slot
      And Lena is not offered a slot
`, name: 'features/waiting_list.feature', expect: 'Feature: The waiting list\n\n  Rule: A freed slot is offered to the first visitor on the waiting list, who has 24 hours to accept\n\n    Example: An offer is still open after 23 hours\n      Given Lena has been offered the 10:00 slot at the electrical bench ... passed\n      When 23 hours pass ... passed\n      Then Lena is offered the 10:00 slot ... passed\n\n    Example: After 24 hours the offer moves on\n      Given Lena has been offered the 10:00 slot at the electrical bench ... passed\n      And Tom is on the waiting list for the electrical bench ... passed\n      When 24 hours pass ... passed\n      Then Tom is offered the 10:00 slot ... passed\n      And Lena is not offered a slot ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n2 scenarios passed, 0 failed, 0 skipped\n8 steps passed, 0 failed, 0 skipped\n' },
            { compare: 'In pytest you may have frozen time with a library that patches `datetime.now`, such as freezegun. That works, but it hides the dependency: nothing in the code under test says that it reads the time. A clock passed in, as the café takes one, needs no patching and makes the dependency part of the design. In production the café would be given a clock that reads the real time; in tests, one that the steps control.' },
            { pitfall: 'A `When` that moves time must not also do the system\'s work, such as removing an expired offer itself. Then the example passes whether or not the café enforces R5. Move the clock, and let the system react.' },
          ],
        },
        {
          title: 'No calendar dates in features',
          body: [
            'A feature that names a calendar date is about that date.',
            { code: g`Example: Booking has not opened
  Given today is 29 May 2026
  When Sam books a slot for a lamp
  Then the booking is refused because booking has not opened yet`, lang: 'gherkin', name: 'Smell: a calendar date' },
            'It does not say why 29 May matters. The rule is about the gap between today and the session, and the reader has to work out that 29 May 2026 is 15 days before Saturday 13 June. When the café moves the session to the next Saturday, every date in the file is wrong, and nothing says which of them were boundaries.',
            { code: g`Example: Fifteen days before, booking has not opened
  Given it is 15 days before the session
  When Sam books a slot for a lamp
  Then the booking is refused because booking has not opened yet`, lang: 'gherkin', name: 'Repair: relative to what the rule depends on' },
            'Relative expressions say what the rule depends on: "15 days before the session", "the day before the session at 17:59", "24 hours pass". The step definition turns each into a moment on the café\'s clock, counted from a session date that is fixed in one place. Lesson 16 turned phrases like these into typed values; what matters here is that the moment comes from the café\'s clock and never from the calendar on the wall.',
            'Examples that do not care about time say nothing about it, and get the fixed "today". The examples of R2 in lesson 1 never mention the clock, and they pass on any day of any year, because the café\'s clock starts at the same moment in every scenario.',
            'That holds only if "today" really is fixed. Here is an R2 example with a hook that starts each café\'s clock from the real time, as a developer might write it so that the café "behaves like production":',
            { run: g`=== features/booking.feature (read-only) ===
Feature: Booking a repair

  Rule: A visitor holds at most 2 bookings in one session

    Example: A third booking is refused
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a kettle
      When Sam books a slot for a toaster
      Then the booking is refused because the booking limit is reached
=== features/steps/booking_steps.py (read-only) ===
${bookingSteps}=== features/environment.py ===
from datetime import datetime

from cafe import Cafe, Clock


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock(datetime.now()))
    context.refusal = None
`, project: 'bare', exits: 1 },
            'The example is about the booking limit and says nothing about dates, and it fails because of a date. The real date is later than the café\'s session, so booking has closed and the first `Given` cannot book anything. Written a week before the session, it would have passed; it has failed on every day since booking closed. Change `Clock(datetime.now())` in the hook to `Clock()` and it passes again, on any day.',
            { pitfall: 'The same leak hides in step definitions: "Given Sam booked last week" written with `datetime.now() - timedelta(days=7)`, or "Given it is a Saturday" checked with `date.today()`. Search the binding for `now()`, `today()` and `time.time()`. Each one is a scenario whose result depends on when it runs.' },
          ],
        },
        {
          title: 'Never sleep',
          body: [
            'A sleep in a step is the usual first answer to two different problems, and it is the wrong answer to both:',
            { list: [
              '**Waiting for time to pass.** "24 hours pass" cannot be a sleep, and even "10 minutes pass" would make one example take ten minutes. Move the clock, as the first section did.',
              '**Waiting for something to happen.** A message sent a moment after the booking, a report built in the background. A sleep guesses how long that takes.',
            ] },
            { code: g`@then("{visitor} receives a confirmation")
def step_impl(context, visitor):
    time.sleep(2)  # the mailer sends every couple of seconds
    assert context.mailer.inbox(visitor), f"{visitor} has received nothing"`, name: 'Smell: a step that sleeps' },
            'The guess is wrong in both directions. Too short, and the example fails when the machine is busy: on a loaded CI server the message takes 2.1 seconds and the sleep was 2. Too long, and every run pays for it: 200 examples that each sleep for 2 seconds add more than six minutes to every run, on every commit, for as long as the suite lives. Teams usually meet the first problem, raise the number, and live with the second.',
            'And a sleep cannot make an absence true. "Then Sam receives no messages" after a sleep says only that nothing arrived in those 2 seconds.',
            'The next section replaces the sleep in two ways: make the waiting unnecessary, or wait for the outcome itself, with a deadline.',
          ],
        },
        {
          title: 'Outcomes that arrive later',
          body: [
            'The café puts every message it sends in its outbox: confirmations for R8, offers for R5. So far the steps have read the outbox directly. A real café would hand the outbox to a mailer that sends the messages a few seconds later, so that a booking never waits for an email server.',
            'The cells below have such a mailer, in `mailer.py` (open its tab). It moves messages from the café\'s outbox to each visitor\'s inbox. In production a worker would call `send_pending()` every couple of seconds. Here, reading an inbox also delivers any message that has waited 2 seconds, as the worker would have by then. The `Then` reads Sam\'s inbox straight after the booking:',
            { run: g`=== features/confirmation.feature ===
Feature: Confirmations

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Sam's confirmation arrives
      When Sam books a slot for a lamp
      Then Sam receives a confirmation for the 10:00 slot in the Back room
=== features/steps/confirmation_steps.py ===
from behave import then, when


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} receives a confirmation for the {slot} slot in the {room}")
def step_impl(context, visitor, slot, room):
    messages = context.mailer.inbox(visitor)
    assert messages, f"{visitor} has received nothing"
    assert f"Time: {slot}" in messages[-1] and f"Room: {room}" in messages[-1], messages[-1]
=== features/environment.py (read-only) ===
${mailerEnvironment}=== mailer.py (read-only) ===
${mailerPy}`, project: 'bare', exits: 1 },
            'The example fails because the message has not been sent yet, not because the café forgot it. It is a race between the example and the mailer. Here the step always looks too soon, because delivery takes 2 seconds; in a real system the delay changes from run to run, and the example would pass on some runs and fail on others.',
            'There are two ways to remove the race:',
            { table: { head: ['Way', 'When it fits', 'What the step does'], rows: [
              ['**Drain the queue**', 'The test can reach the queue: it runs in the same process, or the system has a way to say "send everything now"', 'Calls `send_pending()` before it looks. Delivery is synchronous in tests, and the example runs at full speed'],
              ['**Poll with a deadline**', 'The outcome happens where the test cannot reach in: another process, a real mail server in an end-to-end run', 'Looks again every few milliseconds until the outcome appears or a deadline passes, then fails with what it saw'],
            ] } },
            'Draining first. Both outcome steps send whatever is waiting, then look:',
            { run: g`=== features/confirmation.feature ===
Feature: Confirmations

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Sam's confirmation arrives
      When Sam books a slot for a lamp
      Then Sam receives a confirmation for the 10:00 slot in the Back room

    Example: A refused booking sends nothing
      Given the electrical bench is full
      When Sam books a slot for a lamp
      Then Sam receives no messages
=== features/steps/confirmation_steps.py ===
from behave import given, then, when

from cafe import Refused


@given("the electrical bench is full")
def step_impl(context):
    for number, slot in enumerate(context.cafe.free_slots("electrical"), 1):
        context.cafe.book(f"Visitor {number}", "radio", slot)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor} receives a confirmation for the {slot} slot in the {room}")
def step_impl(context, visitor, slot, room):
    context.mailer.send_pending()
    messages = context.mailer.inbox(visitor)
    assert messages, f"{visitor} has received nothing"
    assert f"Time: {slot}" in messages[-1] and f"Room: {room}" in messages[-1], messages[-1]


@then("{visitor} receives no messages")
def step_impl(context, visitor):
    context.mailer.send_pending()
    messages = context.mailer.inbox(visitor)
    assert not messages, f"{visitor} received {messages}"
=== features/environment.py (read-only) ===
${mailerEnvironment}=== mailer.py (read-only) ===
${mailerPy}`, project: 'bare', expect: 'Feature: Confirmations\n\n  Rule: Every booking is confirmed with a message giving the time, the room and the item\n\n    Example: Sam\'s confirmation arrives\n      When Sam books a slot for a lamp ... passed\n      Then Sam receives a confirmation for the 10:00 slot in the Back room ... passed\n\n    Example: A refused booking sends nothing\n      Given the electrical bench is full ... passed\n      When Sam books a slot for a lamp ... passed\n      Then Sam receives no messages ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n2 scenarios passed, 0 failed, 0 skipped\n5 steps passed, 0 failed, 0 skipped\n' },
            'The `send_pending()` in "Sam receives no messages" matters most. Without it, an empty inbox means only "nothing yet". Here is that step without it, under an example whose booking is accepted, so a confirmation is certainly on its way:',
            { run: g`=== features/confirmation.feature ===
Feature: Confirmations

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: A step that looks too early
      When Sam books a slot for a lamp
      Then Sam receives no messages
=== features/steps/confirmation_steps.py ===
from behave import then, when


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} receives no messages")
def step_impl(context, visitor):
    messages = context.mailer.inbox(visitor)
    assert not messages, f"{visitor} received {messages}"
=== features/environment.py (read-only) ===
${mailerEnvironment}=== mailer.py (read-only) ===
${mailerPy}`, project: 'bare', expect: 'Feature: Confirmations\n\n  Rule: Every booking is confirmed with a message giving the time, the room and the item\n\n    Example: A step that looks too early\n      When Sam books a slot for a lamp ... passed\n      Then Sam receives no messages ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n2 steps passed, 0 failed, 0 skipped\n' },
            'It passes, and it is wrong: Sam\'s confirmation is sitting in the queue. After `send_pending()` the queue is empty, so an empty inbox is a complete observation, which is what lesson 20 asked of every assertion that something did not happen.',
            'When the queue is out of reach, poll. In the next cell the mailer waits 5 milliseconds rather than 2 seconds, standing in for a slow service without slowing the page. The `Then` looks every millisecond until the message is there, and gives up after half a second:',
            { run: g`=== features/confirmation.feature ===
Feature: Confirmations

  Rule: Every booking is confirmed with a message giving the time, the room and the item

    Example: Sam's confirmation arrives
      When Sam books a slot for a lamp
      Then Sam receives a confirmation for the 10:00 slot in the Back room
=== features/steps/confirmation_steps.py ===
import time

from behave import then, when


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    context.cafe.book(visitor, item)


@then("{visitor} receives a confirmation for the {slot} slot in the {room}")
def step_impl(context, visitor, slot, room):
    deadline = time.monotonic() + 0.5
    messages = context.mailer.inbox(visitor)
    while not messages and time.monotonic() < deadline:
        time.sleep(0.001)
        messages = context.mailer.inbox(visitor)
    assert messages, f"{visitor} had received nothing after 0.5 seconds"
    assert f"Time: {slot}" in messages[-1] and f"Room: {room}" in messages[-1], messages[-1]
=== features/environment.py (read-only) ===
from cafe import Cafe, Clock
from mailer import Mailer, Outbox


def before_scenario(context, scenario):
    context.cafe = Cafe(clock=Clock(), outbox=Outbox())
    context.mailer = Mailer(context.cafe.outbox, delay=0.005)
=== mailer.py (read-only) ===
${mailerPy}`, project: 'bare', expect: 'Feature: Confirmations\n\n  Rule: Every booking is confirmed with a message giving the time, the room and the item\n\n    Example: Sam\'s confirmation arrives\n      When Sam books a slot for a lamp ... passed\n      Then Sam receives a confirmation for the 10:00 slot in the Back room ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n2 steps passed, 0 failed, 0 skipped\n' },
            'Polling waits only as long as the outcome takes, and the deadline turns "never arrived" into a failure instead of a hang, with a message that says how long the step waited. It still costs real time, and the deadline is still a number someone chose, so prefer draining wherever the queue is within reach. The challenge `eventually` turns this loop into a helper for any step.',
            { tip: 'Make a queue synchronous in tests when it belongs to your own system and the example is not about the queue: most examples are about what was sent, not about how. Keep it asynchronous, and poll, in the few end-to-end examples whose point is that the pieces work together. Many frameworks have a switch for the first case, a test mode that runs background jobs at once instead of queueing them.' },
          ],
        },
        {
          title: 'async def steps and their timeout',
          body: [
            'Some Python is asynchronous: a client for a web service written with `asyncio`, for example. behave 1.3 can run a step written as `async def`. It runs the coroutine to completion in an event loop before it moves on to the next step, so the steps still run one after another.',
            { run: g`=== features/reply.feature ===
Feature: Asking another service

  Scenario: The reply arrives
    When Sam asks the parts service about a lamp switch
    Then the reply says it is in stock
=== features/steps/reply_steps.py ===
import asyncio

from behave import then, when


async def ask_parts_service(part):
    await asyncio.sleep(0.002)  # stands in for a call over the network
    return f"{part}: in stock"


@when("Sam asks the parts service about a {part}")
async def step_impl(context, part):
    context.reply = await ask_parts_service(part)


@then("the reply says it is in stock")
def step_impl(context):
    assert context.reply.endswith("in stock"), context.reply
=== features/environment.py (read-only) ===
${plainEnvironment}`, project: 'bare', expect: 'Feature: Asking another service\n\n  Scenario: The reply arrives\n    When Sam asks the parts service about a lamp switch ... passed\n    Then the reply says it is in stock ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n2 steps passed, 0 failed, 0 skipped\n' },
            'An awaited call can hang, and a hung step hangs the whole run. Give every awaited call a timeout. `asyncio.timeout()`, from the standard library, cancels the work when time runs out. Turn the `TimeoutError` it raises into a failed assertion, so that the report says in words what did not happen:',
            { run: g`=== features/reply.feature ===
Feature: Asking another service

  Scenario: The reply is too slow
    When Sam asks the parts service about a lamp switch
    Then the reply says it is in stock
=== features/steps/reply_steps.py ===
import asyncio

from behave import then, when


async def ask_parts_service(part):
    await asyncio.sleep(0.05)  # this time, the service is slow
    return f"{part}: in stock"


@when("Sam asks the parts service about a {part}")
async def step_impl(context, part):
    try:
        async with asyncio.timeout(0.01):
            context.reply = await ask_parts_service(part)
    except TimeoutError:
        raise AssertionError(f"the parts service did not answer about the {part} within 0.01 seconds") from None


@then("the reply says it is in stock")
def step_impl(context):
    assert context.reply.endswith("in stock"), context.reply
=== features/environment.py (read-only) ===
${plainEnvironment}`, project: 'bare', exits: 1 },
            'Under the failed step, behave also shows what was written to stderr while the step ran, here a traceback. The `ASSERT FAILED` line above it is the one to read.',
            { aside: ['behave also has a decorator for this, `@async_run_until_complete(timeout=…)` in `behave.api.async_step`, from before `async def` steps were supported directly. behave 1.4, not yet released, removes it, so prefer a plain `async def` step and `asyncio.timeout()`.'], title: 'In behave' },
            { pitfall: 'Running an `async def` step inside a web page needs WebAssembly stack switching, which Chrome has. In a browser without it, the two cells above stop with an error saying that Python cannot stack switch, which is why no challenge in this course depends on an async step. On your own machine, under ordinary Python, they work everywhere.' },
          ],
        },
        {
          title: 'Other sources of chance',
          body: [
            'A scenario that passes and fails on the same code is **flaky**. Time and waiting are the usual causes. Three more:',
            '**Unordered collections.** A set has no order, and neither has anything built from one. Python hashes strings differently in each process, so the order in which a set of names comes out changes from one run of `behave` to the next. Every run in this page shares one Python, so here the order stays put until you reload the page. Run this, reload the page, and run it again:',
            { run: g`names = {"Sam", "Lena", "Tom", "Noor", "Ade", "Jo"}
print("as the set gives them:", list(names))
print("sorted:              ", sorted(names))
`, name: 'main.py', command: 'python', project: 'bare', varies: true },
            'A step that compares such a list with a table, row by row, passes only on the runs where the order happens to match. When the rule defines no order, compare without one: sort both sides, or count them. Not with `set()`, which would also forget that a row appears twice. When the rule does define an order, as R10 does for the door list, compare in order, because then the order is part of the behaviour.',
            '**Generated values.** Ids, reference numbers, random choices. An example that asserts "booking 4512" breaks when ids are made differently. Refer to things by the names the example gave them, as lesson 17 did with "the lamp booking". If the system makes a random choice, give it a seeded random generator in tests, as the café is given a clock.',
            '**Shared state.** A café, a file or a database shared between scenarios lets one scenario see another\'s leftovers, and what it sees depends on the order they ran in. Lesson 18 gave every scenario a fresh world for this reason. Parallel runs, in lesson 23, make it worse: two scenarios touch the same thing at the same moment.',
          ],
        },
        {
          title: 'Triage for a flaky scenario',
          body: [
            'A flaky scenario does more harm than a failing one. A failing scenario tells you something. A flaky one teaches the team to run the suite again until it is green, and then to stop believing red. Treat the first flaky run as a bug.',
            { steps: [
              '**Reproduce it.** Run the scenario alone, then many times in a row, then the whole suite in another order. A failure that comes only in company is shared state. One that comes alone, now and then, is time, waiting or order.',
              '**Read several failures, not one.** Different values each time point at order or generated data. "Nothing yet" points at waiting. A date points at the clock.',
              '**Look in the binding first.** Search the steps and hooks for `now()`, `today()`, `time.time()`, `sleep`, `random` and sets before suspecting the system.',
              '**Fix the cause.** Control the clock, drain or poll, compare without order, give each scenario its own world.',
              '**If it cannot be fixed today, quarantine it honestly,** as lesson 23 shows, rather than letting it fail and pass in the main run.',
            ] },
            { table: { head: ['Symptom', 'Likely source', 'Fix'], rows: [
              ['Fails since a certain date, or on some days only', 'The real clock', 'Pass in a clock; a fixed "today"; relative steps'],
              ['Fails on a busy machine, passes alone', 'A sleep, or no waiting at all', 'Drain the queue, or poll with a deadline'],
              ['The same rows in a different order', 'An unordered collection', 'Compare without order, unless the rule defines one'],
              ['Fails only after another scenario', 'Shared state', 'A fresh world for every scenario'],
              ['A different value each time', 'Generated ids or random data', 'Refer by name; seed the generator'],
            ] } },
            { pitfall: 'Rerunning failed scenarios automatically until they pass hides flakiness instead of fixing it. A scenario that needs three tries on CI is telling you about a race that visitors may also meet, or about a test that cannot be trusted. Either is worth knowing.' },
          ],
        },
      ],
      takeaways: [
        'Rules about time need a clock the tests control. The café takes a `Clock`; steps set it and move it, and the café catches up whenever it is asked anything.',
        'Features give times relative to what the rule depends on, such as "15 days before the session" or "24 hours pass", and every scenario starts from the same fixed "today".',
        'Never sleep. Move the clock for time passing; drain the queue, or poll with a deadline, for outcomes that arrive later.',
        'An absence can be checked only once nothing more can arrive: drain the queue first.',
        'When the rule defines no order, compare without one, keeping duplicates. Treat the first flaky run as a bug.',
      ],
      quiz: [
        {
          q: 'Which of these step definitions makes the features that use it depend on the date they are run?',
          code: g`@given("it is {days:d} days before the session")
def step_impl(context, days):
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), time(12, 0)))


@given("Sam booked last week")
def step_impl(context):
    context.cafe.clock.set(datetime.now() - timedelta(days=7))
    context.cafe.book("Sam", "lamp")


@when("{hours:d} hours pass")
def step_impl(context, hours):
    context.cafe.clock.advance(hours=hours)`,
          options: [
            { t: '"Sam booked last week"', ok: true, why: 'It sets the café\'s clock from `datetime.now()`, so its result depends on the real date. A week before today is long past the close of booking, so the booking fails, and so does every example that uses the step.' },
            { t: '"it is … days before the session"', why: 'It counts back from the session date, which is fixed in one place. It gives the same moment on every run.' },
            { t: '"… hours pass"', why: 'It moves the café\'s clock on from wherever the scenario put it: the same hours on every run.' },
          ],
        },
        {
          q: 'How should `When 24 hours pass` be implemented?',
          options: [
            { t: '`context.cafe.clock.advance(hours=24)`', ok: true, why: 'It moves the café\'s clock, and the café catches up the next time it is asked anything. The run takes no real time.' },
            { t: '`time.sleep(24 * 60 * 60)`', why: 'That waits a real day, and the café would not notice anyway: it reads its own clock, not the real time.' },
            { t: '`context.cafe.clock.set(datetime.now() + timedelta(hours=24))`', why: 'That reads the real time. The café jumps from the scenario\'s moment to a day after today\'s real date, months away from the session.' },
            { t: 'Remove every offer older than 24 hours from `context.cafe.offers`', why: 'That does the café\'s work inside the step. The example would pass whether or not the café enforces R5.' },
          ],
        },
        {
          q: 'In an end-to-end run, confirmations are sent by a separate mail service that the test cannot reach into. How should the `Then` wait for Sam\'s confirmation?',
          options: [
            { t: 'Look in the inbox repeatedly until the message is there or a deadline passes, then fail with what it saw', ok: true, why: 'Polling waits only as long as delivery takes, and the deadline turns "never" into a readable failure.' },
            { t: 'Sleep for 5 seconds, then look once', why: 'A guess: too short on a busy day, and too long on every other day, for every run.' },
            { t: 'Look once, straight away', why: 'That races the mail service, and the result depends on which one wins.' },
            { t: 'Call the mailer\'s `send_pending()`, then look', why: 'Draining needs a queue the test can reach. Here the queue belongs to another service.' },
          ],
        },
        {
          q: 'A `Then` compares the day\'s no-shows with a table, row by row. On CI it fails about once in ten runs, always with the right names in a different order. Why?',
          options: [
            { t: 'The system builds the list from a set, and the order a set of strings comes out in changes from one Python process to the next', ok: true, why: 'Each CI run is a new process with a new hash seed. When the rule defines no order, the step should not compare one.' },
            { t: 'behave runs a scenario\'s steps in a random order', why: 'Steps always run in the order they are written.' },
            { t: 'The cells of the table are trimmed differently on CI', why: 'Cells are trimmed the same way everywhere, and trimming changes text, not the order of rows.' },
            { t: 'The CI machine is slower, so some no-shows have not happened yet', why: 'Then names would be missing, not reordered. The café\'s clock does not depend on the speed of the machine.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these make a scenario flaky?',
          options: [
            { t: 'A hook that starts the café\'s clock from `datetime.now()`', ok: true, why: 'The result depends on the date of the run.' },
            { t: 'A `Then` that sleeps for 2 seconds before reading an inbox', ok: true, why: 'It passes when delivery takes less than 2 seconds and fails when it takes more.' },
            { t: 'Comparing a list built from a set with a table, in order', ok: true, why: 'The order changes from process to process.' },
            { t: 'Two scenarios that share one café object', ok: true, why: 'What each one sees depends on which ran first.' },
            { t: 'Starting every scenario\'s clock at 12:00 seven days before the session', why: 'That is a fixed "today": every run starts from the same moment.' },
            { t: 'A `When` that advances the café\'s clock by 24 hours', why: 'The same 24 hours on every run, taking no real time.' },
          ],
          hint: 'There are four.',
        },
        {
          q: 'A polling assertion gives up when its deadline passes. What should its failure say?',
          options: [
            { t: 'How long it waited, and the failure message of its last attempt', ok: true, why: 'The last attempt is the latest state of the system, and the wait tells a reader whether to suspect "slow" or "never".' },
            { t: 'Only that it timed out', why: 'Then the reader has to run it again with prints to find out what the system was doing.' },
            { t: 'The failure message of its first attempt', why: 'The first attempt is the oldest view of the system. Things may have changed many times since.' },
            { t: 'Nothing: it should return `False` and let the step decide', why: 'Then every step has to remember to check, and a forgotten check passes silently.' },
          ],
        },
        {
          q: 'When should a queue be made synchronous in tests, so that a step can send everything waiting at once?',
          options: [
            { t: 'When the queue belongs to your own system and the example is not about the queue itself', ok: true, why: 'Most examples are about what was sent. Draining makes them fast and exact, and it makes absences checkable.' },
            { t: 'Always, and in production too, so that tests and production match', why: 'The queue is there so that a booking never waits for the mail server. Removing it changes the system.' },
            { t: 'Never: tests must see the real timing', why: 'Real timing is what makes runs flaky. The few examples about timing can poll instead.' },
            { t: 'Only for scenarios tagged `@slow`', why: 'Tags select scenarios to run. They do not decide how a part of the system behaves in tests.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'inject-the-clock',
          title: 'Inject the clock',
          level: 'warm-up',
          kind: 'fix',
          project: 'bare',
          prompt: [
            'Every example in this feature fails, and none of them is wrong. Real time has leaked into the binding in two places: the hook gives each café a clock set to the real time, and the step for "hours pass" counts from the real time instead of from the café\'s clock.',
            'Fix `environment.py` so that every scenario starts at the same fixed moment (a new `Clock()` reads 12:00 seven days before the session), and fix `time_steps.py` so that time passes on the café\'s clock. Nothing may read the real time.',
          ],
          starter: g`${clockFixed}=== features/steps/time_steps.py ===
from datetime import datetime, timedelta

from behave import when


@when("{hours:d} hours pass")
def step_impl(context, hours):
    context.cafe.clock.set(datetime.now() + timedelta(hours=hours))
=== features/environment.py ===
from datetime import datetime

from cafe import Cafe, Clock


def before_scenario(context, scenario):
    # The café keeps the real time, as it will in production.
    context.cafe = Cafe(clock=Clock(datetime.now()))
    context.refusal = None
`,
          solution: g`${clockFixed}=== features/steps/time_steps.py ===
from behave import when


@when("{hours:d} hours pass")
def step_impl(context, hours):
    context.cafe.clock.advance(hours=hours)
=== features/environment.py ===
from cafe import Cafe, Clock


def before_scenario(context, scenario):
    # Every scenario starts at the same moment: 12:00, seven days before the session.
    context.cafe = Cafe(clock=Clock())
    context.refusal = None
`,
          hints: [
            'Run the tests and read the first failure: "booking has closed". What date does the café think it is?',
            'In the hook, `Clock()` with no argument gives the fixed "today". In the step, the café\'s clock has a method that moves it on.',
            'Use `Cafe(clock=Clock())` in `before_scenario`, and `context.cafe.clock.advance(hours=hours)` in the step.',
          ],
          tests: [
            { label: 'The examples pass, whatever the date today', body: g`must_run()` },
            { label: 'Nothing reads the real time', body: g`import re
for path in ("features/environment.py", "features/steps/time_steps.py"):
    found = re.findall(r"\b(?:now|today|utcnow)\(\)|\btime\.time\(\)", read(path))
    assert not found, f"{path} still reads the real time ({found[0]}). Use the café's clock instead."` },
            { label: 'An offer still runs out after exactly 24 hours', body: g`must_catch("offer-12h", message="Against a café that holds offers for 12 hours, every example still passes. Do 23 hours pass on the café's clock?")
must_catch("offer-48h", message="Against a café that holds offers for 48 hours, every example still passes. Do 24 hours pass on the café's clock?")` },
          ],
        },
        {
          id: 'twenty-four-hours-pass',
          title: 'Twenty-four hours pass',
          level: 'core',
          project: 'bare',
          prompt: [
            'Three steps of this R5 feature have no definitions yet. Write them in `time_steps.py`:',
            { list: [
              '`When {hours} hours pass` moves the café\'s clock on.',
              '`Given {visitor} was offered the {slot} slot at the {bench} bench {hours} hours ago` makes the offer, then lets that much time pass, so that it is now that many hours later. `offer_slot(cafe, visitor, slot, bench)` in `offers.py` makes an offer.',
              '`Then {visitor} has {hours} hours left to accept` compares the time left on the visitor\'s offer with the number. The café\'s `offer_for(visitor)` returns the offer or `None`, and an offer\'s `expires` is the moment it runs out.',
            ] },
            'Move the café\'s clock and read the café. Do not change an offer yourself.',
          ],
          starter: g`${offerFixed}=== features/steps/time_steps.py ===
from datetime import timedelta

from behave import given, then, when

from offers import offer_slot

# Three steps are missing. Run the tests: behave prints a snippet for each.
`,
          solution: g`${offerFixed}=== features/steps/time_steps.py ===
from datetime import timedelta

from behave import given, then, when

from offers import offer_slot


@given("{visitor} was offered the {slot} slot at the {bench} bench {hours:d} hours ago")
def step_impl(context, visitor, slot, bench, hours):
    offer_slot(context.cafe, visitor, slot, bench)
    context.cafe.clock.advance(hours=hours)


@when("{hours:d} hours pass")
def step_impl(context, hours):
    context.cafe.clock.advance(hours=hours)


@then("{visitor} has {hours:d} hours left to accept")
def step_impl(context, visitor, hours):
    offer = context.cafe.offer_for(visitor)
    assert offer is not None, f"{visitor} has no offer to accept"
    left = offer.expires - context.cafe.clock.now
    assert left == timedelta(hours=hours), f"{visitor} has {left} left to accept"
`,
          hints: [
            'Capture each number with `{hours:d}`, so that it arrives as an `int`.',
            '"20 hours ago" means: make the offer now, then move the clock on 20 hours. From then on it is 20 hours after the offer.',
            'The time left is `offer.expires - context.cafe.clock.now`, a `timedelta`. Compare it with `timedelta(hours=hours)`.',
          ],
          tests: [
            { label: 'The examples pass', body: g`must_run()` },
            { label: 'They fail against a café that holds an offer for 12 hours', body: g`must_catch("offer-12h")` },
            { label: 'They fail against a café that holds an offer for 48 hours', body: g`must_catch("offer-48h")` },
            { label: 'The time left is read from the café', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("""Feature: Probe

  Scenario: Five hours on
    Given Lena has been offered the 10:00 slot at the electrical bench
    When 5 hours pass
    Then Lena has 19 hours left to accept

  Scenario: A wrong claim
    Given Lena has been offered the 10:00 slot at the electrical bench
    When 5 hours pass
    Then Lena has 20 hours left to accept
""")
try:
    r = run("features/probe.feature")
finally:
    probe.unlink()
assert r.status("Five hours on") == "passed", "an offer made 5 hours ago should have 19 hours left: " + r.why()
assert r.status("A wrong claim") == "failed", "a step claiming 20 hours left, 5 hours after the offer, passed. Does it compare the time left with the number?"` },
            { label: 'An offer made long ago has run out', body: g`import pathlib, re
assert not re.search(r"\.expires\s*=[^=]|clock\.now\s*=[^=]", read("features/steps/time_steps.py")), "move the café's clock with its own methods, and leave the offer alone"
probe = pathlib.Path("features/probe.feature")
probe.write_text("""Feature: Probe

  Scenario: Thirty hours ago
    Given Lena was offered the 10:00 slot at the electrical bench 30 hours ago
    Then Lena is not offered a slot
""")
try:
    r = run("features/probe.feature")
finally:
    probe.unlink()
assert r.ok, "an offer made 30 hours ago should have run out, but: " + r.why()` },
          ],
        },
        {
          id: 'no-sleep',
          title: 'No sleeping',
          level: 'core',
          kind: 'fix',
          project: 'bare',
          forbid: ['sleep'],
          broken: 'compile',
          prompt: [
            'These steps wait for the café\'s mailer by sleeping, which this challenge does not allow: press Run tests and the page says so. Replace the sleeps so that the examples pass at once, with no real waiting at all.',
            'The mailer (in `mailer.py`) sends what is waiting when you call `context.mailer.send_pending()`. Remember the absence: "Sam receives no messages" must fail while a message is still waiting to be sent.',
          ],
          starter: g`${sleepFixed}=== features/steps/confirmation_steps.py ===
import time

from behave import given, then, when

from cafe import Refused


@given("the electrical bench is full")
def step_impl(context):
    for number, slot in enumerate(context.cafe.free_slots("electrical"), 1):
        context.cafe.book(f"Visitor {number}", "radio", slot)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor} receives a confirmation for the {slot} slot in the {room}")
def step_impl(context, visitor, slot, room):
    time.sleep(3)  # the mailer sends every couple of seconds
    messages = context.mailer.inbox(visitor)
    assert messages, f"{visitor} has received nothing"
    assert f"Time: {slot}" in messages[-1] and f"Room: {room}" in messages[-1], messages[-1]


@then("{visitor} receives no messages")
def step_impl(context, visitor):
    time.sleep(3)  # give any message time to arrive
    messages = context.mailer.inbox(visitor)
    assert not messages, f"{visitor} received {messages}"
`,
          solution: g`${sleepFixed}=== features/steps/confirmation_steps.py ===
from behave import given, then, when

from cafe import Refused


@given("the electrical bench is full")
def step_impl(context):
    for number, slot in enumerate(context.cafe.free_slots("electrical"), 1):
        context.cafe.book(f"Visitor {number}", "radio", slot)


@when("{visitor} books a slot for a {item}")
def step_impl(context, visitor, item):
    try:
        context.cafe.book(visitor, item)
    except Refused as refusal:
        context.refusal = str(refusal)


@then("{visitor} receives a confirmation for the {slot} slot in the {room}")
def step_impl(context, visitor, slot, room):
    context.mailer.send_pending()
    messages = context.mailer.inbox(visitor)
    assert messages, f"{visitor} has received nothing"
    assert f"Time: {slot}" in messages[-1] and f"Room: {room}" in messages[-1], messages[-1]


@then("{visitor} receives no messages")
def step_impl(context, visitor):
    context.mailer.send_pending()
    messages = context.mailer.inbox(visitor)
    assert not messages, f"{visitor} received {messages}"
`,
          hints: [
            'The mailer runs in this process, so the steps can reach its queue: drain it instead of waiting for it.',
            'Call `context.mailer.send_pending()` before reading an inbox, and delete `import time`.',
            'Replace each `time.sleep(3)` with `context.mailer.send_pending()`. The "no messages" step needs it as much as the other: without it, it passes while a message is still waiting.',
          ],
          tests: [
            { label: 'The examples pass', body: g`must_run()` },
            { label: 'They take no real time', body: g`import time
started = time.monotonic()
must_run()
took = time.monotonic() - started
assert took < 1.0, f"the run took {took:.1f} seconds. Send what is waiting instead of waiting for it."` },
            { label: '"No messages" fails while a message is waiting', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("""Feature: Probe

  Scenario: A confirmation is on its way
    When Sam books a slot for a lamp
    Then Sam receives no messages
""")
try:
    r = run("features/probe.feature")
finally:
    probe.unlink()
assert r.failed == ["A confirmation is on its way"], "Sam's confirmation was still waiting to be sent, and \"Sam receives no messages\" passed. Send what is waiting before checking that nothing came."` },
            { label: 'The confirmation step still reads the message', body: g`must_catch("no-room", message="The examples pass against a café whose confirmation leaves out the room. Keep the check on the message's time and room.")` },
          ],
        },
        {
          id: 'eventually',
          title: 'Eventually',
          level: 'core',
          project: 'bare',
          file: 'waiting.py',
          command: 'none',
          prompt: [
            'Write the polling loop from this lesson as a helper that any step can use: `eventually(check, timeout=1.0, interval=0.01)`. A step would call it as `eventually(lambda: check_inbox(context, "Sam"))`, where `check_inbox` asserts what it expects.',
            { list: [
              'Call `check()`. If it returns, return what it returned, at once.',
              'If it raises `AssertionError`, wait `interval` seconds and call it again.',
              'Any other exception is a bug, not a delay: let it through at once, without trying again.',
              'When `timeout` seconds have passed since the first call, stop, and raise an `AssertionError` that says how long it waited and what the last attempt said, for example `gave up after 0.05 seconds: Sam has received nothing`.',
            ] },
            'The tests use timeouts of a few hundredths of a second, so they finish quickly.',
          ],
          starter: g`import time


def eventually(check, timeout=1.0, interval=0.01):
    """Call check() until it stops raising AssertionError, and return what it returns.

    Wait interval seconds between attempts. After timeout seconds, raise an AssertionError
    that says how long it waited and what the last attempt said.
    """
    return check()
`,
          solution: g`import time


def eventually(check, timeout=1.0, interval=0.01):
    """Call check() until it stops raising AssertionError, and return what it returns.

    Wait interval seconds between attempts. After timeout seconds, raise an AssertionError
    that says how long it waited and what the last attempt said.
    """
    deadline = time.monotonic() + timeout
    while True:
        try:
            return check()
        except AssertionError as failure:
            if time.monotonic() >= deadline:
                raise AssertionError(f"gave up after {timeout} seconds: {failure}") from None
        time.sleep(interval)
`,
          hints: [
            'Work out the deadline once, before the first call: `time.monotonic() + timeout`. `time.monotonic()` never jumps when someone changes the computer\'s clock.',
            'Loop: `try: return check()`, and catch only `AssertionError`. After a failure, give up if the deadline has passed; otherwise `time.sleep(interval)` and go round again.',
            'To give up, `raise AssertionError(f"gave up after {timeout} seconds: {failure}")`, where `failure` is the exception you caught.',
          ],
          tests: [
            { label: 'Returns at once when the check passes', body: g`import time
reset()
from waiting import eventually
calls = []
def check():
    calls.append(1)
    return "here"
started = time.monotonic()
result = eventually(check, timeout=1.0, interval=0.2)
took = time.monotonic() - started
assert result == "here", f"eventually returned {result!r}; return what the check returns"
assert len(calls) == 1, f"the check passed, but it was called {len(calls)} times"
assert took < 0.1, f"it took {took:.2f} seconds to return a check that passed at once; do not wait before the first call"` },
            { label: 'Tries again until the check passes', body: g`reset()
from waiting import eventually
calls = []
def check():
    calls.append(1)
    assert len(calls) >= 4, f"attempt {len(calls)}: Sam has received nothing"
    return len(calls)
try:
    result = eventually(check, timeout=1.0, interval=0.002)
except AssertionError as failure:
    raise AssertionError(f"the check passes on its 4th call, but eventually stopped after call {len(calls)} with: {failure}") from None
assert result == 4, f"the check passes on its 4th call, but eventually returned {result!r}"` },
            { label: 'Gives up at the deadline, waiting between attempts', body: g`import time
reset()
from waiting import eventually
calls = []
def check():
    calls.append(1)
    assert False, f"attempt {len(calls)}: Sam has received nothing"
started = time.monotonic()
try:
    eventually(check, timeout=0.05, interval=0.005)
except AssertionError:
    pass
else:
    raise AssertionError("a check that never passes should end in an AssertionError")
took = time.monotonic() - started
assert took >= 0.05, f"it gave up after {took:.3f} seconds, before the timeout of 0.05"
assert took < 0.5, f"it took {took:.2f} seconds to give up; the timeout was 0.05"
assert len(calls) <= 15, f"it called the check {len(calls)} times in 0.05 seconds; sleep for the interval between attempts"` },
            { label: 'Says how long it waited and what it last saw', body: g`reset()
from waiting import eventually
calls = []
def check():
    calls.append(1)
    assert False, f"attempt {len(calls)}: Sam has received nothing"
try:
    eventually(check, timeout=0.03, interval=0.005)
except AssertionError as failure:
    message = str(failure)
else:
    raise AssertionError("a check that never passes should end in an AssertionError")
assert f"attempt {len(calls)}:" in message, f"the message should carry what the last attempt said (attempt {len(calls)}); it was: {message!r}"
assert "0.03" in message, f"the message should say how long it waited (the timeout, 0.03); it was: {message!r}"` },
            { label: 'Lets other errors through at once', body: g`reset()
from waiting import eventually
calls = []
def check():
    calls.append(1)
    return {}["inbox"]
try:
    eventually(check, timeout=0.05, interval=0.005)
except KeyError:
    pass
except AssertionError:
    raise AssertionError(f"the check raised KeyError, and eventually tried {len(calls)} times before giving up. A KeyError is a bug in the check, not a delay: let it through at once.") from None
else:
    raise AssertionError("a KeyError is a bug in the check, not a delay; let it through")
assert len(calls) == 1, f"the check raised KeyError and was called {len(calls)} times; only AssertionError means try again"` },
          ],
        },
        {
          id: 'any-order',
          title: 'In any order',
          level: 'stretch',
          kind: 'fix',
          project: 'bare',
          prompt: [
            'The no-shows report in `report.py` collects names in a set, so the order of its rows changes from one process to the next, and the rule book defines no order. The `Then` compares row by row, so on CI it fails now and then with the right names in a different order.',
            'Change the step so that the order does not matter, and everything else still does: a missing row, an extra row and a row listed twice must all still fail. Keep a failure message that shows both lists.',
          ],
          starter: g`${orderFixed}=== features/steps/report_steps.py ===
from behave import then

import report


@then("the no-shows are:")
def step_impl(context):
    expected = [(row["visitor"], row["item"]) for row in context.table]
    actual = report.no_shows(context.cafe)
    assert actual == expected, f"the no-shows are {actual}, not {expected}"
`,
          solution: g`${orderFixed}=== features/steps/report_steps.py ===
from behave import then

import report


@then("the no-shows are:")
def step_impl(context):
    expected = sorted((row["visitor"], row["item"]) for row in context.table)
    actual = sorted(report.no_shows(context.cafe))
    assert actual == expected, f"the no-shows are {actual}, not {expected}"
`,
          hints: [
            'Two lists hold the same rows in some order exactly when they are equal after sorting.',
            'A `set` would ignore order, but it would also count a row listed twice as once. `sorted()` or `collections.Counter` keeps every row.',
            'Sort both sides: `expected = sorted(...)` and `actual = sorted(report.no_shows(context.cafe))`.',
          ],
          tests: [
            { label: 'The examples pass', body: g`must_run()` },
            { label: 'They pass whatever order the report gives', body: g`def ordered(reverse):
    def setup():
        import report
        original = report.no_shows
        report.no_shows = lambda cafe: sorted(original(cafe), reverse=reverse)
    return setup
for reverse in (False, True):
    r = behave(setup=ordered(reverse))
    order = "reverse alphabetical" if reverse else "alphabetical"
    assert r.ok, f"with the report in {order} order: " + r.why()` },
            { label: 'A missing row still fails', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("""Feature: Probe

  Scenario: Tom is not a no-show yet
    Given these bookings:
      | visitor | item | slot  |
      | Sam     | lamp | 10:00 |
      | Tom     | bike | 11:00 |
    When the clock reaches 10:15
    Then the no-shows are:
      | visitor | item |
      | Sam     | lamp |
      | Tom     | bike |
""")
try:
    r = run("features/probe.feature")
finally:
    probe.unlink()
assert r.failed == ["Tom is not a no-show yet"], "a table naming Tom, who is not a no-show, passed: the comparison has stopped noticing missing and extra rows"` },
            { label: 'A row listed twice still fails', body: g`import pathlib
probe = pathlib.Path("features/probe.feature")
probe.write_text("""Feature: Probe

  Scenario: Sam twice
    Given these bookings:
      | visitor | item | slot  |
      | Sam     | lamp | 10:00 |
    When the clock reaches 10:15
    Then the no-shows are:
      | visitor | item |
      | Sam     | lamp |
      | Sam     | lamp |
""")
try:
    r = run("features/probe.feature")
finally:
    probe.unlink()
assert r.failed == ["Sam twice"], "a table listing Sam's lamp twice passed, but the report has it once. A set forgets duplicates; sort or count instead."` },
          ],
        },
      ],
    },
    {
      id: 'outside-in',
      title: 'Outside-in: the double loop',
      category: 'Part 6 · BDD in the workflow',
      minutes: 30,
      summary: 'Use a scenario to drive a change: it goes red first, unit tests go red and green inside it, and it goes green last. Which examples stay in Gherkin, how unfinished work lives on the main branch, and what happens when a rule changes.',
      topics: ['The double loop', 'Scenario or unit test', '@wip and --wip', 'A worked slice', 'Changing a rule'],
      sections: [
        {
          title: 'The outer loop and the inner loop',
          body: [
            'Lesson 3 took one example from text to a passing run and stopped at "change the system". This lesson is about what happens inside that step, and how the examples drive it.',
            'Working **outside-in** means starting from the outside of the system, the behaviour someone asked for, and working inwards to the code that provides it. Two loops nest, one inside the other:',
            { text: 'Outer loop: scenarios, minutes to days per turn\n  1. Write one scenario from an agreed example.\n  2. Run it: red, for the right reason.\n     Inner loop: unit tests, seconds to minutes per turn\n       a. Write a failing unit test for the next small piece.\n       b. Make it pass with the simplest code that works.\n       c. Tidy the code, with every test green.\n       Repeat until the scenario can pass.\n  3. Run the scenario: green.\n  4. Take the next example.' },
            'The scenario says what "done" means for this slice of work, and it stays red while you work, a fixed point you come back to. The unit tests drive the design of each piece, one small decision at a time, and they go red and green many times. The scenario goes green last, when the pieces add up to the behaviour.',
            '**Red for the right reason**, as lesson 3 put it, means every step is defined, the context and the event ran, and an outcome step failed with a message about the behaviour. A scenario that is red because of a typing mistake in a step, or because a `Given` could not set up its world, has told you nothing about the system yet.',
            { compare: 'If you practise test-driven development with pytest, the inner loop is that practice unchanged. The outer loop adds a test written from the business\'s example rather than from your design, which you do not expect to pass for a while, and which tells you when to stop.' },
          ],
        },
        {
          title: 'What goes where',
          body: [
            'Not every example belongs in Gherkin. A feature file is read by people outside the team, it runs through a layer of step definitions, and it is slower than a unit test. Spend it on what earns that cost.',
            { table: { head: ['In a scenario', 'In a unit test'], rows: [
              ['The examples a reader needs to understand the rule: usually each side of a boundary, and a counter-example', 'More cases of the same rule that check the arithmetic: the evening before, across midnight, after the slot has started'],
              ['Examples the business would argue about', 'Combinations: every bench with every slot, every result with every item'],
              ['Behaviour a person can observe', 'Edge cases of a function: no bookings at all, the last slot of the day, a time at midnight'],
            ] } },
            'The test is the reader. Noor needs "exactly 2 hours before, Sam can cancel" and "a minute later, the cancellation is refused" to know what R4 means. She does not need five more examples that each check the subtraction again, and she will stop reading a feature that has them. The subtraction still needs testing, in a parametrized unit test, where twenty rows cost nothing.',
            'Lesson 8 made the same point about an outline with twenty rows. A unit test with a table of parameters is where such rows go.',
            { pitfall: 'Moving examples to unit tests must not lose what they caught. Before you delete a scenario, check that something still fails when the rule is broken: the scenarios that remain, the unit tests, or both. The challenge `which-level` grades exactly that.' },
          ],
        },
        {
          title: 'Work in progress on the main branch',
          body: [
            'A scenario written first is red until its slice is done, which may take days. On a team that works on one main branch and runs the suite on every commit, a red scenario breaks the build for everyone. The convention in behave is a tag: `@wip`, for work in progress.',
            'The cells in this section run against the café as it is today, before R4 is built: today\'s café lets a visitor cancel or move a booking at any time. The read-only `environment.py` gives you that café when the run is started with `-D cafe=today`, which sets a value that the hooks can read, and the finished café without it. The main build leaves out the unfinished examples with a tag expression, and stays green:',
            { run: g`=== features/cancel.feature ===
${wipFeature}=== features/environment.py (read-only) ===
${todayEnvironment}`, args: ['-D', 'cafe=today', '--tags', 'not @wip'], expect: 'Feature: Changing a booking\n\n  Rule: A booking can be cancelled or moved up to 2 hours before its slot\n\n    Example: Cancelling well ahead\n      Given Sam has booked the 12:00 slot for a lamp ... passed\n      And it is 9:00 on the day of the session ... passed\n      When Sam cancels the lamp booking ... passed\n      Then the cancellation is accepted ... passed\n\n    Example: Cancelling a minute too late\n\n    Example: Moving a minute too late\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 2 skipped\n4 steps passed, 0 failed, 8 skipped\n' },
            'The two `@wip` examples are listed by name with no steps: they were not run. The developer working on the slice runs only those, with `--wip`:',
            { run: g`=== features/cancel.feature ===
${wipFeature}=== features/environment.py (read-only) ===
${todayEnvironment}`, args: ['-D', 'cafe=today', '--wip'], exits: 1 },
            '`--wip` runs only the scenarios tagged `@wip`, and it stops at the first failure: the untagged example is skipped, and the second `@wip` example, which comes after the failure, is untested. That suits the middle of a slice, where the first failure is the next thing to work on. When the slice is finished, the tags come off in the same commit, and the examples join the main build.',
            'A step can be unfinished too. A step definition that raises `StepNotImplementedError`, from `behave.api.pending_step`, is **pending**: it exists, and someone has started it. behave\'s own snippets for undefined steps raise it, as lesson 3 showed. Here the café is finished, but the slice is not, because its last step is still pending:',
            { run: g`=== features/cancel.feature ===
Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
      And Sam still holds the 12:00 slot
=== features/steps/slot_steps.py ===
from behave import then
from behave.api.pending_step import StepNotImplementedError


@then("{visitor} still holds the {slot} slot")
def step_impl(context, visitor, slot):
    raise StepNotImplementedError(f"Then {visitor} still holds the {slot} slot")
=== features/environment.py (read-only) ===
${todayEnvironment}`, exits: 1 },
            'behave reports the step as pending and the scenario as an error: it was not checked, so the run fails. Pending steps belong in `@wip` examples, out of the main build.',
            { aside: [
              'behave is gentler with a pending step in a scenario tagged `@wip`. The same files, with the tag added and nothing else changed:',
              { run: g`=== features/cancel.feature ===
Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    @wip
    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
      And Sam still holds the 12:00 slot
=== features/steps/slot_steps.py ===
from behave import then
from behave.api.pending_step import StepNotImplementedError


@then("{visitor} still holds the {slot} slot")
def step_impl(context, visitor, slot):
    raise StepNotImplementedError(f"Then {visitor} still holds the {slot} slot")
=== features/environment.py (read-only) ===
${todayEnvironment}`, expect: 'Feature: Changing a booking\n\n  Rule: A booking can be cancelled or moved up to 2 hours before its slot\n\n    Example: Cancelling a minute too late\n      Given Sam has booked the 12:00 slot for a lamp ... passed\n      And it is 10:01 on the day of the session ... passed\n      When Sam cancels the lamp booking ... passed\n      Then the cancellation is refused because it is too late to cancel ... passed\n      And Sam still holds the 12:00 slot ... pending_warn\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n4 steps passed, 0 failed, 0 skipped, 1 pending_warn\n' },
              'The step is `pending_warn`, and the scenario passes. That suits the middle of a slice, where unwritten steps are expected, but it means a green run of the `@wip` examples does not show that the slice is finished. Read the step statuses before you take the tag off.',
            ], title: 'In behave' },
            { pitfall: '`@wip` is for days, not months. An example tagged `@wip` for a long time is not work in progress: it is a broken or abandoned example that nobody reads, and lesson 9 named hiding a broken scenario for good as a poor use of tags.' },
            { tip: 'Typing `--tags "not @wip"` on every run gets old. Lesson 23 puts it in the project\'s configuration, so that a plain `behave` leaves unfinished examples out.' },
          ],
        },
        {
          title: 'A worked slice: R4\'s deadline',
          body: [
            'Here is one slice, all the way round both loops. Today\'s café lets a visitor cancel or move a booking at any time, even after the slot has started. The rule agreed with Noor is R4: up to 2 hours before the slot.',
            'In this slice the decision gets a function of its own, `can_change` in `deadline.py`. The café\'s `_can_change` method asks it; the read-only hook below puts that in place, so that the cells change only `deadline.py`. Today the function allows everything.',
            '**Outer loop, red.** The examples come from the conversation: one on each side of the 2 hours.',
            { run: g`=== features/cancel.feature ===
${sliceFeature}=== deadline.py ===
${deadlineStub}=== features/environment.py (read-only) ===
${deadlineEnvironment}`, exits: 1 },
            'Red for the right reason: every step is defined, the context and the event ran, and the outcome step failed because the cancellation was accepted. The example at exactly 2 hours passes, because today\'s café accepts everything. It will matter as soon as the code changes, by failing if the new code is too strict.',
            '**Inner loop, red.** The scenario says what; the unit tests say how, one decision at a time. The decision is a comparison of two moments, so the unit tests can call the function with any moments they like, with no café and no Gherkin at all:',
            { run: g`=== test_deadline.py ===
${deadlineTests}=== deadline.py ===
${deadlineStub}`, command: 'pytest', project: 'bare', exits: 1 },
            '**Inner loop, green.** The simplest code that passes is one comparison. A booking can still change while `now` is no later than 2 hours before the slot starts:',
            { run: g`=== test_deadline.py ===
${deadlineTests}=== deadline.py ===
${deadlineDone}`, command: 'pytest', project: 'bare', expect: '....                                                                     [100%]\n4 passed\n' },
            'Two of those four cases will never appear in the feature: the evening before, and after the slot has started. They check the arithmetic across midnight and past the start, which Noor would not think to ask about and would not miss.',
            '**Outer loop, green.** The same feature, with the finished function:',
            { run: g`=== features/cancel.feature ===
${sliceFeature}=== deadline.py ===
${deadlineDone}=== features/environment.py (read-only) ===
${deadlineEnvironment}`, expect: 'Feature: Changing a booking\n\n  Rule: A booking can be cancelled or moved up to 2 hours before its slot\n\n    Example: Cancelling exactly 2 hours before\n      Given Sam has booked the 12:00 slot for a lamp ... passed\n      And it is 10:00 on the day of the session ... passed\n      When Sam cancels the lamp booking ... passed\n      Then the cancellation is accepted ... passed\n\n    Example: Cancelling a minute too late\n      Given Sam has booked the 12:00 slot for a lamp ... passed\n      And it is 10:01 on the day of the session ... passed\n      When Sam cancels the lamp booking ... passed\n      Then the cancellation is refused because it is too late to cancel ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n2 scenarios passed, 0 failed, 0 skipped\n8 steps passed, 0 failed, 0 skipped\n' },
            'The scenario went green last, and nothing in the feature changed on the way. That is the shape of every slice: the feature is finished first, and the code catches up with it.',
          ],
        },
        {
          title: 'A scenario that passes the first time is a warning',
          body: [
            'In the outer loop you expect red. A new scenario that is green on its first run means one of three things: the system already does this, and you need to find out why nobody knew; the scenario does not check what its name says; or it ran against something other than you think. Do not move on until you know which.',
            'This example was written for R4 and run against today\'s café, which has no deadline at all. It passed:',
            { run: g`=== features/move.feature ===
Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Moving a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam moves the lamp booking to 12:15
      Then the move is refused
=== features/environment.py (read-only) ===
${todayEnvironment}`, args: ['-D', 'cafe=today'], expect: 'Feature: Changing a booking\n\n  Rule: A booking can be cancelled or moved up to 2 hours before its slot\n\n    Example: Moving a minute too late\n      Given Sam has booked the 12:00 slot for a lamp ... passed\n      And it is 10:01 on the day of the session ... passed\n      When Sam moves the lamp booking to 12:15 ... passed\n      Then the move is refused ... passed\n\n1 feature passed, 0 failed, 0 skipped\n1 rule passed, 0 failed, 0 skipped\n1 scenario passed, 0 failed, 0 skipped\n4 steps passed, 0 failed, 0 skipped\n' },
            'Its outcome step says only that the move was refused, not why. Say why, in the café\'s words:',
            { run: g`=== features/move.feature ===
Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Moving a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam moves the lamp booking to 12:15
      Then the move is refused because it is too late to move it
=== features/environment.py (read-only) ===
${todayEnvironment}`, args: ['-D', 'cafe=today'], exits: 1 },
            'There is no 12:15 slot: the slots are on the half hour. The move was refused for a reason nobody intended, and the generic step was happy with any refusal. With the slot corrected to 12:30, the example fails for the right reason:',
            { run: g`=== features/move.feature ===
Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 2 hours before its slot

    Example: Moving a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam moves the lamp booking to 12:30
      Then the move is refused because it is too late to move it
=== features/environment.py (read-only) ===
${todayEnvironment}`, args: ['-D', 'cafe=today'], exits: 1 },
            'Now it can drive the slice. An outcome step that checks the reason in the café\'s own words is much harder to fool than one that checks only that something was refused.',
          ],
        },
        {
          title: 'Changing a rule: the example changes first',
          body: [
            'Rules change. Suppose that a year after R4, Noor asks for 3 hours instead of 2, so that Ade has time to offer a freed slot to the waiting list before the session. The change starts where the rule was agreed, in the examples, and the code follows through the same two loops:',
            { steps: [
              '**Agree the new examples.** "Exactly 3 hours before, Sam can cancel." "At 9:01 for a 12:00 slot, too late." The old example at exactly 2 hours is not true any more: delete it, or turn it into a counter-example, and say which in the review.',
              '**Change the feature, rule line included, and run it against today\'s code.** The changed examples must go red for the right reason. One that stays green does not pin the new number.',
              '**Tag them `@wip`** if the change will take more than one commit.',
              '**Work the inner loop.** The unit tests change their numbers, go red, and the code changes until they are green.',
              '**Remove the tag.** Everything is green, and the feature says 3 hours.',
            ] },
            'Here is the second step, against the café as it is, which still allows changes up to 2 hours before:',
            { run: g`Feature: Changing a booking

  Rule: A booking can be cancelled or moved up to 3 hours before its slot

    Example: Cancelling exactly 3 hours before
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
`, name: 'features/cancel.feature', exits: 1 },
            'The example at 9:01 is red because the cancellation was accepted: exactly the difference between the old rule and the new one. The example at exactly 3 hours passes today, as the one at exactly 2 hours did in the worked slice; it will fail if the new code is too strict.',
            'The `Rule:` line changed with the examples. It is part of what Noor reads, and a rule that says 2 hours above examples that say 3 is a contradiction that a reader will find before the runner does.',
            { pitfall: 'The wrong order is common: change the code, watch scenarios go red, and edit them until they pass. The examples then record what the code does, and nobody agreed the new rule with Noor. The feature file is where a change is agreed, so it changes first.' },
            { link: 'https://cucumber.io/docs/bdd/', label: 'Cucumber documentation: Behaviour-Driven Development' },
          ],
        },
      ],
      takeaways: [
        'Two loops: a scenario that stays red for the right reason, and unit tests inside it that go red and green many times. The scenario goes green last.',
        'One scenario per example that a reader needs to understand the rule. Combinations and arithmetic go in parametrized unit tests, as long as something still catches a broken rule.',
        'Unfinished examples are tagged `@wip`, left out of the main build with `--tags "not @wip"`, and run with `--wip`. The tag comes off when the slice is done.',
        'A new scenario that passes at once is a warning: the behaviour exists already, or the scenario does not check what its name says.',
        'When a rule changes, the examples change first, and they go red against today\'s code.',
      ],
      quiz: [
        {
          q: 'In outside-in development, in what order do things happen for one slice of work?',
          options: [
            { t: 'A scenario goes red; unit tests go red and green several times; the scenario goes green', ok: true, why: 'The scenario fixes what "done" means and stays red while the inner loop builds the pieces. It goes green last.' },
            { t: 'Unit tests are written and pass; then a scenario is written to check the result', why: 'That is testing afterwards. The scenario never failed, so it never showed that it could notice the behaviour missing.' },
            { t: 'The scenario and the first unit test are written together and go green together', why: 'The scenario stays red across many turns of the inner loop. If it goes green with the first unit test, either the slice was tiny or the scenario checks very little.' },
            { t: 'The code is written first, then the unit tests, then the scenario', why: 'Then neither kind of test drove anything. Both only describe what was already built.' },
          ],
        },
        {
          q: 'Scenario or unit test? "Exactly 2 hours before the slot, Sam can still cancel."',
          options: [
            { t: 'A scenario', ok: true, why: 'It sits on R4\'s boundary. Noor needs it, with the example a minute later, to know what "up to 2 hours" means.' },
            { t: 'A unit test', why: 'It may also appear in a unit test, but it is one of the examples that defines the rule for a reader, so it belongs in the feature.' },
            { t: 'Neither: it is a question for Noor', why: 'It is not open: the rule says "up to 2 hours", and this example is how the team agreed what that includes.' },
          ],
        },
        {
          q: 'Scenario or unit test? "A booking for 10:00 can be cancelled at 20:00 the evening before."',
          options: [
            { t: 'A unit test', ok: true, why: 'It checks that the arithmetic works across midnight. It adds nothing to a reader\'s understanding of R4 that the boundary examples have not given.' },
            { t: 'A scenario', why: 'Nobody would argue about it, and Noor would not miss it. In the feature it is one more example to read that checks the subtraction again.' },
            { t: 'Neither: it needs no test', why: 'It does need one: date arithmetic across midnight is a classic place for a bug. It just does not need Gherkin.' },
          ],
        },
        {
          q: 'Scenario or unit test? "Each of the café\'s nine items goes to the right bench."',
          options: [
            { t: 'A unit test, with a row for each item', ok: true, why: 'It is a table of nine cases of the same check. One or two scenarios illustrate R1 for a reader; the full table is a parametrized test.' },
            { t: 'Nine scenarios, one for each item', why: 'Nine near-identical examples bury the rule. A reader needs one or two to understand it.' },
            { t: 'One scenario outline with nine rows', why: 'An outline is still nine test cases in the feature, and lesson 8 warned against tables that belong in a unit test.' },
          ],
        },
        {
          q: 'You write a scenario for R4 before touching the code, and it passes on its first run. What does that tell you?',
          options: [
            { t: 'Either the café already enforces R4, or the scenario does not check what its name says; find out which before going on', ok: true, why: 'A first-time pass is information, not progress. The example earlier in this lesson passed because 12:15 is not a slot.' },
            { t: 'The slice is finished and you can take the next example', why: 'Nothing has been built. If the behaviour really exists, someone should know why; if it does not, the scenario cannot detect its absence.' },
            { t: 'behave reused the result of an earlier run', why: 'Every run starts afresh. The result is about this scenario and this system.' },
          ],
        },
        {
          q: 'Noor changes R4 from 2 hours to 3. What changes first?',
          options: [
            { t: 'The examples in the feature file, agreed with Noor', ok: true, why: 'The feature is where the rule is agreed. The changed examples go red against today\'s code and drive the change.' },
            { t: 'The café\'s code, then the examples to match', why: 'Then the examples record what the code does, and the new rule was never checked with the person who asked for it.' },
            { t: 'The unit tests', why: 'They change inside the inner loop, after the examples have said what the new behaviour is.' },
            { t: 'The step definitions', why: 'The wording of the steps need not change at all. The numbers live in the examples.' },
          ],
        },
      ],
      challenges: [
        {
          id: 'red-for-the-right-reason',
          title: 'Red for the right reason',
          level: 'warm-up',
          project: 'default',
          args: ['-D', 'cafe=today'],
          prompt: [
            'The team is about to build R4. This feature has one example so far, and it passes against today\'s café, which lets visitors cancel at any time, so it cannot drive any change. Add an example under the same rule that fails against today\'s café, for the right reason, and passes against the finished one.',
            'The console runs your file against today\'s café (`-D cafe=today`); the tests also run it against the finished café. These are the step catalogue\'s steps for changing a booking. The refusal reasons are `it is too late to cancel` and `it is too late to move it`.',
            { text: changeSteps },
          ],
          starter: g`=== features/cancel.feature ===
${redStarterFeature}=== features/environment.py (read-only) ===
${todayEnvironment}`,
          solution: g`=== features/cancel.feature ===
${redStarterFeature}
    Example: Cancelling a minute too late
      Given Sam has booked the 12:00 slot for a lamp
      And it is 10:01 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is refused because it is too late to cancel
=== features/environment.py (read-only) ===
${todayEnvironment}`,
          hints: [
            'Which cancellation does R4 refuse that today\'s café accepts? Pick a time less than 2 hours before the slot.',
            'Book first, then set the time: booking closes the day before the session, so `Given Sam has booked the 12:00 slot for a lamp` has to come before `And it is 10:01 on the day of the session`.',
            'Copy the first example, change the time to `10:01`, and end with `Then the cancellation is refused because it is too late to cancel`.',
          ],
          tests: [
            { label: 'It passes against the finished café', body: g`must_run()` },
            { label: 'It fails against today\'s café', body: g`today = run("-D", "cafe=today")
assert not today.ok, "every example passes against today's café, which has no deadline, so the feature cannot drive the change. Add one that today's café gets wrong."` },
            { label: 'It fails for the right reason', body: g`today = run("-D", "cafe=today")
assert not today.undefined, f"these steps are undefined, so the example fails for the wrong reason: {today.undefined}"
assert not today.errored, "an example stops with an error before it reaches an outcome: " + today.why()
for scenario in today.scenarios:
    if scenario.status == "failed":
        step = next(step for step in scenario.steps if step.status == "failed")
        assert step.step_type == "then", f"“{scenario.name}” fails at “{step.text}”, which is not an outcome step"` },
            { label: 'Both examples sit under the rule', body: g`owned = rules().get("A booking can be cancelled or moved up to 2 hours before its slot", [])
assert "Cancelling well ahead" in owned, "keep the first example under the rule"
assert len(owned) >= 2, "put the new example under the same Rule"` },
          ],
        },
        {
          id: 'the-inner-loop',
          title: 'The inner loop',
          level: 'core',
          project: 'default',
          command: 'pytest',
          args: ['test_window.py'],
          prompt: [
            'Another slice, for R3: booking opens 14 days before the session and closes at 18:00 the day before. The scenarios are written and red, and the unit tests in `test_window.py` are written and red. Make both green by writing one function in `window.py`.',
            '`refusal(now, session_day, opens_days_before, closes_at)` returns `None` when booking is open at `now`, `"booking has not opened yet"` before it opens, and `"booking has closed"` from the close onwards. Booking opens at midnight at the start of the day `opens_days_before` days before `session_day`, and closes at `closes_at` on the day before it.',
            'The café in this challenge asks your function, with the numbers from its rule book, so the scenarios run against it too. The console shows the unit tests: the inner loop.',
          ],
          starter: g`=== window.py ===
from datetime import datetime, timedelta


def refusal(now, session_day, opens_days_before, closes_at):
    """Why booking is not open at now, in the café's words, or None if it is open."""
    return None  # today's café: booking is always open
${windowFixed}`,
          solution: g`=== window.py ===
from datetime import datetime, timedelta


def refusal(now, session_day, opens_days_before, closes_at):
    """Why booking is not open at now, in the café's words, or None if it is open."""
    opens = datetime.combine(session_day - timedelta(days=opens_days_before), datetime.min.time())
    closes = datetime.combine(session_day - timedelta(days=1), closes_at)
    if now < opens:
        return "booking has not opened yet"
    if now >= closes:
        return "booking has closed"
    return None
${windowFixed}`,
          hints: [
            'Work out two moments, then compare `now` with them: when booking opens and when it closes.',
            '`datetime.combine(day, time)` makes a moment from a date and a time of day. Midnight is `datetime.min.time()` (or `time(0, 0)`), and the day before is `session_day - timedelta(days=1)`.',
            'Opening is `datetime.combine(session_day - timedelta(days=opens_days_before), datetime.min.time())`; closing is `datetime.combine(session_day - timedelta(days=1), closes_at)`. Before the opening it has not opened; at or after the close it has closed.',
          ],
          tests: [
            { label: 'The unit tests pass', body: g`code, output = pytest("test_window.py")
lines = [line for line in output.splitlines() if line.startswith(("FAILED", "ERROR", "E   "))]
assert code == 0, "the unit tests fail:\n" + "\n".join(lines[:8])` },
            { label: 'The scenarios pass', body: g`must_run()` },
            { label: 'It opens when the rule book says', body: g`must_catch("opens-13", message="Against a café whose rule book opens booking 13 days before, every scenario still passes. Use opens_days_before.")
must_catch("opens-15", message="Against a café whose rule book opens booking 15 days before, every scenario still passes. Use opens_days_before.")` },
            { label: 'It closes when the rule book says', body: g`must_catch("closes-17", message="Against a café whose rule book closes booking at 17:00, every scenario still passes. Use closes_at.")
must_catch("closes-1801", message="Against a café whose rule book closes booking at 18:01, every scenario still passes. Use closes_at, and refuse from the closing moment onwards.")` },
            { label: 'It reads no clock of its own', body: g`import re
found = re.findall(r"\b(?:now|today|utcnow)\(\)|\btime\.time\(\)", read("window.py"))
assert not found, f"window.py reads the real time ({found[0]}). Use the now it is given."` },
          ],
        },
        {
          id: 'which-level',
          title: 'Which level?',
          level: 'core',
          kind: 'fix',
          project: 'default',
          command: 'pytest',
          args: ['test_cancel.py'],
          prompt: [
            'This feature has eight examples of R4, and Noor has stopped reading it. Keep the three that a reader needs to understand the rule as scenarios, and move the other five into the parametrized test in `test_cancel.py`, one row each. Its first row, the evening before, is already there: delete that example from the feature too.',
            'Nothing may be lost. The three scenarios on their own must still fail against a café whose deadline is 1 hour or 3 hours, and so must the unit tests on their own. The console shows the unit tests.',
          ],
          starter: g`=== features/cancel.feature ===
${eightFeature}=== test_cancel.py ===
${unitTestHead}
@pytest.mark.parametrize("action, slot, now, allowed", [
    ("cancel", "10:00", the_day_before(20, 0), True),   # the evening before
])
def test_changes_close_2_hours_before_the_slot(action, slot, now, allowed):
    assert change(action, slot, now) == allowed
`,
          solution: g`=== features/cancel.feature ===
${threeFeature}=== test_cancel.py ===
${unitTestHead}
@pytest.mark.parametrize("action, slot, now, allowed", [
    ("cancel", "10:00", the_day_before(20, 0), True),   # the evening before
    ("cancel", "12:00", on_the_day(9, 0), True),        # three hours before
    ("cancel", "12:00", on_the_day(11, 0), False),      # an hour before
    ("cancel", "12:00", on_the_day(12, 15), False),     # after the slot has started
    ("move", "12:00", on_the_day(10, 0), True),         # moving exactly 2 hours before
])
def test_changes_close_2_hours_before_the_slot(action, slot, now, allowed):
    assert change(action, slot, now) == allowed
`,
          hints: [
            'Keep the examples that sit on the boundary, on both sides, and one that shows moving follows the same rule. The others check the arithmetic.',
            'Keep "Cancelling exactly 2 hours before", "Cancelling a minute too late" and "Moving a minute too late". Each other example becomes a row like `("cancel", "12:00", on_the_day(9, 0), True)`.',
            'The five rows: the evening before (there already), three hours before, an hour before, after the slot has started, and `("move", "12:00", on_the_day(10, 0), True)` for moving exactly 2 hours before.',
          ],
          tests: [
            { label: 'Three scenarios remain, and they pass', body: g`must_run()
names = [s.name for s in scenarios()]
assert len(names) == 3, f"the feature has {len(names)} examples; keep three"` },
            { label: 'The scenarios still pin the 2 hours', body: g`must_catch("change-1h", message="Your scenarios pass against a café that allows changes up to 1 hour before. Keep the example just after the deadline.")
must_catch("change-3h", message="Your scenarios pass against a café that closes changes 3 hours before. Keep the example at exactly 2 hours.")` },
            { label: 'The unit tests pass, with at least five rows', body: g`import re
code, output = pytest("test_cancel.py")
lines = [line for line in output.splitlines() if line.startswith(("FAILED", "ERROR", "E   "))]
assert code == 0, "the unit tests fail:\n" + "\n".join(lines[:8])
passed = re.search(r"(\d+) passed", output)
count = int(passed.group(1)) if passed else 0
assert count >= 5, f"the unit tests have {count} case{'' if count == 1 else 's'}; move five examples into the parameter table"
assert "parametrize" in read("test_cancel.py"), "put the cases in the table of the parametrized test"` },
            { label: 'The unit tests catch a broken deadline too', body: g`import pathlib
conftest = pathlib.Path("conftest.py")
for fault_name in ("change-1h", "change-3h"):
    conftest.write_text("from dataclasses import replace\nimport cafe.rules\ncafe.rules.RULES = replace(cafe.rules.Rules(), **" + repr(FAULTS[fault_name][1]) + ")\n")
    try:
        code, output = pytest("test_cancel.py")
    finally:
        conftest.unlink()
    assert code != 0, f"the unit tests pass against a café where {FAULTS[fault_name][0]}. Move a row that sits near the deadline into the table."` },
          ],
        },
        {
          id: 'work-in-progress',
          title: 'Work in progress',
          level: 'stretch',
          kind: 'fix',
          project: 'default',
          args: ['-D', 'cafe=today', '--tags', 'not @wip'],
          prompt: [
            'R4 is half built, on the main branch. The main build runs `behave -D cafe=today --tags "not @wip"`, against today\'s café, which lets visitors change bookings at any time, and the console shows it. It is red, and the `@wip` tags in the file are a mess: some unfinished work is untagged, and some examples that pass today are hidden from the build.',
            'Move the tags so that exactly the examples that cannot pass until R4 is finished are tagged `@wip`. Every example that passes today belongs in the main build, where it guards the café while the work goes on. Change nothing but tags.',
          ],
          starter: g`=== features/cancel.feature ===
${wipStarter}=== features/environment.py (read-only) ===
${todayEnvironment}`,
          solution: g`=== features/cancel.feature ===
${wipSolution}=== features/environment.py (read-only) ===
${todayEnvironment}`,
          hints: [
            'Run the whole file against today\'s café in your head, or remove every tag and read the console: which examples fail today?',
            'Today\'s café accepts every change, so an example passes today if it expects a change to be accepted. Only the examples that expect a refusal need R4.',
            'Tag "Cancelling a minute too late" and "Moving a minute too late" with `@wip`, and remove the tag from the other two.',
          ],
          tests: [
            { label: 'The main build is green', body: g`r = run("-D", "cafe=today", "--tags", "not @wip")
assert r.ok, "the main build is red: " + r.why()` },
            { label: 'Examples that pass today are in the main build', body: g`today = run("-D", "cafe=today")
tags = {name: set(found) for name, found, _ in test_cases()}
hidden = [s.name for s in today.scenarios if s.status == "passed" and "@wip" in tags.get(s.name, set())]
assert not hidden, f"these pass against today's café, so they belong in the main build: {hidden}"` },
            { label: '--wip runs the unfinished examples, and they pass when R4 is done', body: g`today = run("-D", "cafe=today")
unfinished = sorted(s.name for s in today.scenarios if s.status != "passed")
done = run("--wip")
assert sorted(done.passed) == unfinished, f"--wip against the finished café passed {sorted(done.passed)}; it should run exactly {unfinished}"` },
            { label: 'Only the tags changed', body: g`original = """${wipStarter}"""
mine = [(name, steps) for name, _, steps in test_cases()]
theirs = [(name, steps) for name, _, steps in test_cases(source=original)]
assert mine == theirs, "change only the tags: every example keeps its name, its steps and its place"` },
          ],
        },
      ],
    },
  );
})();
