"""The repair café's booking system: the system the features describe.

Plain Python with no input or output. Every rule it enforces is in the rule book (rules.py),
read when it is needed. Time comes from a Clock that the caller controls, and the café brings
itself up to date with that clock whenever it is asked anything.
"""

from dataclasses import dataclass, field
from datetime import date, datetime, time, timedelta

from cafe import rules

SESSION_DATE = date(2026, 6, 13)  # a Saturday
SLOTS = ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30"]
BENCHES = {
    "electrical": "Back room",
    "textiles": "Main hall",
    "bikes": "Yard",
}
ITEMS = {
    # item: (bench, mains-powered)
    "lamp": ("electrical", True),
    "kettle": ("electrical", True),
    "toaster": ("electrical", True),
    "radio": ("electrical", False),
    "jacket": ("textiles", False),
    "coat": ("textiles", False),
    "jeans": ("textiles", False),
    "bike": ("bikes", False),
    "scooter": ("bikes", False),
}
RESULTS = ("fixed", "not fixed", "needs a part")


class Refused(Exception):
    """The café said no. The message is the reason, in the café's words."""


class Clock:
    """The time as the café sees it. Tests set it and move it on; nothing reads the real time."""

    def __init__(self, now=None):
        self.now = now or datetime.combine(SESSION_DATE - timedelta(days=7), time(12, 0))

    def set(self, now):
        self.now = now

    def advance(self, days=0, hours=0, minutes=0):
        self.now += timedelta(days=days, hours=hours, minutes=minutes)


@dataclass
class Booking:
    visitor: str
    item: str
    bench: str
    slot: str
    status: str = "booked"  # booked, checked in, no-show, cancelled
    result: str = ""
    safety_tested: bool = False

    @property
    def starts(self):
        hour, minute = map(int, self.slot.split(":"))
        return datetime.combine(SESSION_DATE, time(hour, minute))


@dataclass
class Offer:
    visitor: str
    bench: str
    slot: str
    expires: datetime


@dataclass
class Cafe:
    clock: Clock = field(default_factory=Clock)
    bookings: list = field(default_factory=list)
    waiting: dict = field(default_factory=lambda: {bench: [] for bench in BENCHES})
    offers: list = field(default_factory=list)
    walk_ins: dict = field(default_factory=lambda: {bench: [] for bench in BENCHES})
    outbox: list = field(default_factory=list)
    history: dict = field(default_factory=dict)  # visitor: outcomes of past sessions, oldest first

    # ---------- Booking (R1, R2, R3, R8, R11) ----------

    def book(self, visitor, item, slot=None):
        self._catch_up()
        bench = self._bench_for(item)
        self._check_window()
        self._check_history(visitor)
        self._check_limit(visitor, bench)
        if slot is None:
            free = self.free_slots(bench)
            if not free and not rules.RULES.match_bench_to_item:
                bench = next((other for other in BENCHES if self.free_slots(other)), bench)
                free = self.free_slots(bench)
            if not free:
                raise Refused(f"the {bench} bench is full")
            slot = free[0]
        elif slot not in SLOTS:
            raise Refused(f"there is no {slot} slot")
        elif slot not in self.free_slots(bench):
            raise Refused(f"the {slot} slot is taken")
        booking = Booking(visitor, item, bench, slot)
        self.bookings.append(booking)
        self._confirm(booking)
        return booking

    def _bench_for(self, item):
        if item not in ITEMS:
            raise Refused(f"the café does not repair a {item}")
        return ITEMS[item][0]

    def _check_window(self):
        now = self.clock.now
        opens = datetime.combine(SESSION_DATE - timedelta(days=rules.RULES.opens_days_before), time(0, 0))
        closes = datetime.combine(SESSION_DATE - timedelta(days=1), rules.RULES.closes_at)
        if now < opens:
            raise Refused("booking has not opened yet")
        if now >= closes:
            raise Refused("booking has closed")

    def _check_limit(self, visitor, bench):
        counted = [
            booking for booking in self.bookings
            if booking.visitor == visitor
            and (booking.status != "cancelled" or rules.RULES.cancelled_bookings_count)
            and (booking.bench == bench or not rules.RULES.limit_per_bench)
        ]
        if len(counted) >= rules.RULES.booking_limit:
            raise Refused("the booking limit is reached")

    def _check_history(self, visitor):
        past = self.history.get(visitor, [])
        needed = rules.RULES.no_show_sessions
        if rules.RULES.no_shows_in_a_row:
            blocked = len(past) >= needed and all(outcome == "no-show" for outcome in past[-needed:])
        else:
            blocked = past.count("no-show") >= needed
        if blocked:
            raise Refused(f"no-show at the last {needed} sessions")

    def _confirm(self, booking):
        lines = {"Time": booking.slot, "Room": BENCHES[booking.bench], "Item": booking.item}
        body = "\n".join(f"{name}: {lines[name]}" for name in rules.RULES.confirmation_lines)
        self._tell(booking.visitor, f"Hello {booking.visitor},\n\nYour booking at the repair café is confirmed.\n\n{body}")

    def free_slots(self, bench):
        self._catch_up()
        taken = {booking.slot for booking in self.bookings if booking.bench == bench and self._holds_slot(booking)}
        held = {offer.slot for offer in self.offers if offer.bench == bench}
        return [slot for slot in SLOTS if slot not in taken and slot not in held]

    def _holds_slot(self, booking):
        if booking.status == "cancelled":
            return False
        return not (booking.status == "no-show" and rules.RULES.release_no_show_slot)

    def bookings_for(self, visitor):
        self._catch_up()
        return [booking for booking in self.bookings if booking.visitor == visitor and booking.status != "cancelled"]

    def statuses(self, visitor):
        """The status of each of the visitor's bookings, cancelled ones included."""
        self._catch_up()
        return [booking.status for booking in self.bookings if booking.visitor == visitor]

    def booking(self, visitor, item):
        for booking in self.bookings_for(visitor):
            if booking.item == item:
                return booking
        raise Refused(f"{visitor} has no booking for a {item}")

    # ---------- Cancelling and moving (R4, R5) ----------

    def cancel(self, visitor, item):
        booking = self.booking(visitor, item)
        if not self._can_change(booking):
            raise Refused("it is too late to cancel")
        booking.status = "cancelled"
        self._offer_freed_slot(booking.bench, booking.slot)

    def move(self, visitor, item, slot):
        booking = self.booking(visitor, item)
        if not self._can_change(booking):
            raise Refused("it is too late to move it")
        if slot not in SLOTS:
            raise Refused(f"there is no {slot} slot")
        if slot not in self.free_slots(booking.bench):
            raise Refused(f"the {slot} slot is taken")
        freed = booking.slot
        booking.slot = slot
        self._offer_freed_slot(booking.bench, freed)

    def _can_change(self, booking):
        return self.clock.now <= booking.starts - timedelta(hours=rules.RULES.change_hours_before)

    # ---------- The waiting list (R5) ----------

    def join_waiting_list(self, visitor, bench):
        self._catch_up()
        if bench not in BENCHES:
            raise Refused(f"there is no {bench} bench")
        if self.free_slots(bench):
            raise Refused(f"the {bench} bench has free slots")
        if visitor not in self.waiting[bench]:
            self.waiting[bench].append(visitor)

    def waiting_list(self, bench):
        self._catch_up()
        return list(self.waiting[bench])

    def _offer_freed_slot(self, bench, slot):
        queue = self.waiting[bench]
        if not queue:
            return
        visitor = queue[0] if rules.RULES.offer_to_first else queue[-1]
        queue.remove(visitor)
        expires = self.clock.now + timedelta(hours=rules.RULES.offer_hours)
        self.offers.append(Offer(visitor, bench, slot, expires))
        self._tell(visitor, f"A {slot} slot at the {bench} bench is free. Accept it within {rules.RULES.offer_hours} hours.")

    def offer_for(self, visitor):
        self._catch_up()
        return next((offer for offer in self.offers if offer.visitor == visitor), None)

    def accept_offer(self, visitor, item):
        offer = self.offer_for(visitor)
        if offer is None:
            raise Refused(f"{visitor} has no offer to accept")
        self.offers.remove(offer)
        booking = Booking(visitor, item, offer.bench, offer.slot)
        self.bookings.append(booking)
        self._confirm(booking)
        return booking

    # ---------- The day itself (R6, R7, R9, R10) ----------

    def check_in(self, visitor):
        self._catch_up()
        found = [booking for booking in self.bookings_for(visitor) if booking.status == "booked"]
        if not found:
            raise Refused(f"{visitor} has no booking to check in")
        for booking in found:
            booking.status = "checked in"

    def arrive(self, visitor, item):
        """A visitor arrives at the door: checked in if booked, otherwise a walk-in."""
        self._catch_up()
        if any(booking.status == "booked" for booking in self.bookings_for(visitor)):
            self.check_in(visitor)
            return
        bench = self._bench_for(item)
        self.walk_ins[bench].append(visitor)

    def seen_order(self, bench):
        """Who the bench sees today, in order: booked visitors who checked in, then walk-ins
        in the free and released slots."""
        self._catch_up()
        booked = sorted((booking for booking in self.bookings if booking.bench == bench and booking.status == "checked in"), key=lambda b: b.slot)
        walk_ins = list(self.walk_ins[bench])
        if not rules.RULES.walk_ins_in_arrival_order:
            walk_ins.sort()
        room = len(self.free_slots(bench))
        names_booked = [booking.visitor for booking in booked]
        names_walk_ins = walk_ins[:room]
        return names_booked + names_walk_ins if rules.RULES.booked_before_walk_ins else names_walk_ins + names_booked

    def pass_safety_test(self, visitor, item):
        self.booking(visitor, item).safety_tested = True

    def record_result(self, visitor, item, result):
        booking = self.booking(visitor, item)
        if result not in RESULTS:
            raise Refused(f"{result} is not a result")
        mains = ITEMS[item][1]
        if result == "fixed" and mains and rules.RULES.safety_test_required and not booking.safety_tested:
            raise Refused(f"the {item} has not passed the safety test")
        booking.result = result

    def door_list(self):
        """The day's bookings for the door volunteer: (slot, visitor, item, status) rows."""
        self._catch_up()
        rows = [booking for booking in self.bookings if booking.status != "cancelled"]
        if rules.RULES.door_list_in_slot_order:
            rows = sorted(rows, key=lambda b: (b.slot, list(BENCHES).index(b.bench)))
        return [(booking.slot, booking.visitor, booking.item, booking.status) for booking in rows]

    # ---------- Messages and history ----------

    def _tell(self, visitor, text):
        self.outbox.append((visitor, text))

    def messages_for(self, visitor):
        self._catch_up()
        return [text for name, text in self.outbox if name == visitor]

    def remember_past_sessions(self, visitor, outcomes):
        """What happened at the visitor's past sessions, oldest first: "came" or "no-show"."""
        self.history[visitor] = list(outcomes)

    # ---------- Keeping up with the clock ----------

    def _catch_up(self):
        now = self.clock.now
        for offer in [offer for offer in self.offers if offer.expires <= now]:
            self.offers.remove(offer)
            self._offer_freed_slot(offer.bench, offer.slot)
        for booking in self.bookings:
            late = booking.starts + timedelta(minutes=rules.RULES.no_show_minutes)
            if booking.status == "booked" and now >= late:
                booking.status = "no-show"
