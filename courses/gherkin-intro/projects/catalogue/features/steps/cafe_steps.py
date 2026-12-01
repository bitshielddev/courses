"""The café's step catalogue: every step a feature in Parts 1 to 3 can use.

Steps are written in the café's own words (the glossary) and call the café directly.
environment.py gives each scenario a fresh café whose clock reads 12:00, seven days before
the session, when booking is open.
"""

from datetime import datetime, time, timedelta

from behave import given, register_type, then, when
import parse

from cafe import BENCHES, ITEMS, SESSION_DATE, Refused


@parse.with_pattern(r"\d{1,2}:\d{2}")
def parse_clock_time(text):
    hour, minute = map(int, text.split(":"))
    return time(hour, minute)


register_type(ClockTime=parse_clock_time)


def _refusal(context, action):
    """Run an action; remember the refusal (or None) for a Then to check."""
    try:
        action()
        context.refusal = None
    except Refused as refusal:
        context.refusal = str(refusal)


def _fill(context, bench, leave_free):
    """Book the bench's earliest slots for other visitors until leave_free slots are left."""
    free = context.cafe.free_slots(bench)
    item = next(name for name, (where, _) in ITEMS.items() if where == bench)
    for number, slot in enumerate(free[: max(0, len(free) - leave_free)], 1):
        context.cafe.book(f"Visitor {bench[0].upper()}{number}", item, slot)


def _session_day(clock_time):
    return datetime.combine(SESSION_DATE, clock_time)


# ---------- Time ----------

@given("it is {days:d} days before the session")
def step_days_before(context, days):
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), time(12, 0)))


@given("it is {days:d} days before the session at {clock:ClockTime}")
def step_days_before_at(context, days, clock):
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), clock))


@given("it is the day before the session at {clock:ClockTime}")
def step_day_before_at(context, clock):
    context.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=1), clock))


@given("it is {clock:ClockTime} on the day of the session")
def step_session_day_at(context, clock):
    context.cafe.clock.set(_session_day(clock))


@when("{hours:d} hours pass")
def step_hours_pass(context, hours):
    context.cafe.clock.advance(hours=hours)


@when("{minutes:d} minutes pass")
def step_minutes_pass(context, minutes):
    context.cafe.clock.advance(minutes=minutes)


@when("the clock reaches {clock:ClockTime}")
def step_clock_reaches(context, clock):
    context.cafe.clock.set(_session_day(clock))


# ---------- Benches and bookings ----------

@given("the {bench} bench has {count:d} free slots")
def step_bench_has_free(context, bench, count):
    _fill(context, bench, count)


@given("the {bench} bench has 1 free slot")
def step_bench_has_one_free(context, bench):
    _fill(context, bench, 1)


@given("the {bench} bench is full")
def step_bench_full(context, bench):
    _fill(context, bench, 0)


@given("{visitor} has booked a slot for a {item}")
def step_has_booked(context, visitor, item):
    context.cafe.book(visitor, item)


@given("{visitor} has booked the {slot} slot for a {item}")
def step_has_booked_slot(context, visitor, slot, item):
    context.cafe.book(visitor, item, slot)


@given("{visitor} has cancelled the {item} booking")
def step_has_cancelled(context, visitor, item):
    context.cafe.book(visitor, item)
    context.cafe.cancel(visitor, item)


@given("these bookings:")
def step_these_bookings(context):
    """A table with the columns visitor, item and slot."""
    for row in context.table:
        context.cafe.book(row["visitor"], row["item"], row["slot"])


@when("{visitor} books a slot for a {item}")
def step_books(context, visitor, item):
    _refusal(context, lambda: context.cafe.book(visitor, item))


@when("{visitor} books the {slot} slot for a {item}")
def step_books_slot(context, visitor, slot, item):
    _refusal(context, lambda: context.cafe.book(visitor, item, slot))


@when("{visitor} cancels the {item} booking")
def step_cancels(context, visitor, item):
    _refusal(context, lambda: context.cafe.cancel(visitor, item))


@when("{visitor} moves the {item} booking to {slot}")
def step_moves(context, visitor, item, slot):
    _refusal(context, lambda: context.cafe.move(visitor, item, slot))


@then("{visitor} holds {count:d} bookings")
def step_holds(context, visitor, count):
    held = context.cafe.bookings_for(visitor)
    assert len(held) == count, f"{visitor} holds {len(held)}: {[b.item for b in held]}"


@then("{visitor} holds 1 booking")
def step_holds_one(context, visitor):
    step_holds(context, visitor, 1)


@then("{visitor} holds no bookings")
def step_holds_none(context, visitor):
    step_holds(context, visitor, 0)


@then("{visitor}'s {item} booking is at {slot}")
def step_booking_at(context, visitor, item, slot):
    booking = context.cafe.booking(visitor, item)
    assert booking.slot == slot, f"the {item} booking is at {booking.slot}"


@then("the {bench} bench has {count:d} free slots")
def step_free_slots(context, bench, count):
    free = context.cafe.free_slots(bench)
    assert len(free) == count, f"the {bench} bench has {len(free)} free: {free}"


@then("the {bench} bench has 1 free slot")
def step_one_free_slot(context, bench):
    step_free_slots(context, bench, 1)


@then("the {bench} bench has no free slots")
def step_no_free_slots(context, bench):
    step_free_slots(context, bench, 0)


@then("the {slot} slot at the {bench} bench is free")
def step_slot_free(context, slot, bench):
    assert slot in context.cafe.free_slots(bench), f"the {slot} slot at the {bench} bench is not free"


@then("the {action} is refused because {reason}")
def step_refused_because(context, action, reason):
    assert context.refusal is not None, f"the {action} was accepted"
    assert context.refusal == reason, f"the {action} was refused because {context.refusal}"


@then("the {action} is refused")
def step_refused(context, action):
    assert context.refusal is not None, f"the {action} was accepted"


@then("the {action} is accepted")
def step_accepted(context, action):
    assert context.refusal is None, f"the {action} was refused because {context.refusal}"


# ---------- The waiting list ----------

@given("{visitor} is on the waiting list for the {bench} bench")
def step_on_waiting_list(context, visitor, bench):
    context.cafe.join_waiting_list(visitor, bench)


@given("{visitor} has been offered the {slot} slot at the {bench} bench")
def step_has_been_offered(context, visitor, slot, bench):
    """Fills the bench, puts the visitor on the waiting list and frees the slot."""
    _fill(context, bench, 0)
    context.cafe.join_waiting_list(visitor, bench)
    owner = next(b for b in context.cafe.bookings if b.bench == bench and b.slot == slot and b.status == "booked")
    context.cafe.cancel(owner.visitor, owner.item)


@when("{visitor} joins the waiting list for the {bench} bench")
def step_joins_waiting_list(context, visitor, bench):
    _refusal(context, lambda: context.cafe.join_waiting_list(visitor, bench))


@when("{visitor} accepts the offer for a {item}")
def step_accepts_offer(context, visitor, item):
    _refusal(context, lambda: context.cafe.accept_offer(visitor, item))


@then("{visitor} is offered the {slot} slot")
def step_is_offered(context, visitor, slot):
    offer = context.cafe.offer_for(visitor)
    assert offer is not None, f"{visitor} has not been offered a slot"
    assert offer.slot == slot, f"{visitor} was offered the {offer.slot} slot"


@then("{visitor} is offered a slot")
def step_is_offered_any(context, visitor):
    assert context.cafe.offer_for(visitor) is not None, f"{visitor} has not been offered a slot"


@then("{visitor} is not offered a slot")
def step_not_offered(context, visitor):
    offer = context.cafe.offer_for(visitor)
    assert offer is None, f"{visitor} was offered the {offer.slot} slot"


@then("{visitor} is first on the waiting list for the {bench} bench")
def step_first_on_list(context, visitor, bench):
    waiting = context.cafe.waiting_list(bench)
    assert waiting and waiting[0] == visitor, f"the waiting list is {waiting}"


@then("the waiting list for the {bench} bench is empty")
def step_list_empty(context, bench):
    waiting = context.cafe.waiting_list(bench)
    assert not waiting, f"the waiting list is {waiting}"


@then("the waiting list for the {bench} bench is:")
def step_list_is(context, bench):
    """A table with one column, visitor, in order."""
    expected = [row["visitor"] for row in context.table]
    waiting = context.cafe.waiting_list(bench)
    assert waiting == expected, f"the waiting list is {waiting}"


# ---------- The day of the session ----------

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


@then("{visitor} is not a no-show")
def step_is_not_no_show(context, visitor):
    statuses = context.cafe.statuses(visitor)
    assert "no-show" not in statuses, f"{visitor} is a no-show"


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


@then("the door list shows:")
def step_door_list(context):
    """A table with the columns slot, visitor, item and status, in order. Only these columns
    are compared, so a table may leave some out."""
    columns = context.table.headings
    rows = [dict(zip(("slot", "visitor", "item", "status"), row)) for row in context.cafe.door_list()]
    actual = [[row[column] for column in columns] for row in rows]
    expected = [list(row.cells) for row in context.table]
    assert actual == expected, "the door list is\n" + "\n".join(" | ".join(row) for row in actual)


# ---------- Messages ----------

@then("{visitor} receives this confirmation:")
def step_confirmation(context, visitor):
    """The message, word for word, as a doc string."""
    messages = context.cafe.messages_for(visitor)
    assert messages, f"{visitor} received no messages"
    assert messages[-1] == context.text, f"{visitor} received:\n{messages[-1]}"


@then("{visitor}'s confirmation gives the {part}")
def step_confirmation_gives(context, visitor, part):
    messages = context.cafe.messages_for(visitor)
    assert messages, f"{visitor} received no messages"
    label = part.capitalize()
    assert any(line.startswith(f"{label}: ") for line in messages[-1].splitlines()), f"the confirmation has no {part}:\n{messages[-1]}"


@then("{visitor} receives {count:d} messages")
def step_message_count(context, visitor, count):
    messages = context.cafe.messages_for(visitor)
    assert len(messages) == count, f"{visitor} received {len(messages)} messages"


@then("{visitor} receives no messages")
def step_no_messages(context, visitor):
    step_message_count(context, visitor, 0)


@then("{visitor} is told about the free slot")
def step_told_free_slot(context, visitor):
    assert any("is free" in text for text in context.cafe.messages_for(visitor)), f"{visitor} was not told"


@then("{visitor} is not told about the free slot")
def step_not_told_free_slot(context, visitor):
    assert not any("is free" in text for text in context.cafe.messages_for(visitor)), f"{visitor} was told"


# ---------- Results ----------

@given("{visitor}'s {item} has passed the safety test")
def step_has_passed_safety(context, visitor, item):
    context.cafe.pass_safety_test(visitor, item)


@when("{visitor}'s {item} passes the safety test")
def step_passes_safety(context, visitor, item):
    context.cafe.pass_safety_test(visitor, item)


@when("{repairer} records {visitor}'s {item} as {result}")
def step_records(context, repairer, visitor, item, result):
    _refusal(context, lambda: context.cafe.record_result(visitor, item, result))


@then("{visitor}'s {item} is recorded as {result}")
def step_recorded_as(context, visitor, item, result):
    booking = context.cafe.booking(visitor, item)
    assert booking.result == result, f"the {item} is recorded as {booking.result or 'nothing yet'}"


@then("{visitor}'s {item} has no result")
def step_no_result(context, visitor, item):
    booking = context.cafe.booking(visitor, item)
    assert not booking.result, f"the {item} is recorded as {booking.result}"
