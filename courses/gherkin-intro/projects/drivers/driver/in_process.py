"""The café driver that calls the café's Python objects directly."""

from datetime import datetime, time, timedelta

from cafe import SESSION_DATE, Cafe, Clock


class CafeDriver:
    def __init__(self):
        self.cafe = Cafe(clock=Clock())

    # Time
    def set_days_before(self, days, at=time(12, 0)):
        self.cafe.clock.set(datetime.combine(SESSION_DATE - timedelta(days=days), at))

    def set_session_time(self, at):
        self.cafe.clock.set(datetime.combine(SESSION_DATE, at))

    def wait(self, hours=0, minutes=0):
        self.cafe.clock.advance(hours=hours, minutes=minutes)

    # Bookings
    def book(self, visitor, item, slot=None):
        booking = self.cafe.book(visitor, item, slot)
        return booking.slot

    def cancel(self, visitor, item):
        self.cafe.cancel(visitor, item)

    def move(self, visitor, item, slot):
        self.cafe.move(visitor, item, slot)

    def bookings(self, visitor):
        """[(item, slot)] for the visitor's bookings."""
        return [(booking.item, booking.slot) for booking in self.cafe.bookings_for(visitor)]

    def free_slots(self, bench):
        return self.cafe.free_slots(bench)

    # The waiting list
    def join_waiting_list(self, visitor, bench):
        self.cafe.join_waiting_list(visitor, bench)

    def waiting_list(self, bench):
        return self.cafe.waiting_list(bench)

    def offered_slot(self, visitor):
        offer = self.cafe.offer_for(visitor)
        return offer.slot if offer else None

    def accept_offer(self, visitor, item):
        return self.cafe.accept_offer(visitor, item).slot

    # The day
    def check_in(self, visitor):
        self.cafe.check_in(visitor)

    def arrive(self, visitor, item):
        self.cafe.arrive(visitor, item)

    def seen_order(self, bench):
        return self.cafe.seen_order(bench)

    def door_list(self):
        """[{"slot", "visitor", "item", "status"}] in the café's order."""
        return [dict(zip(("slot", "visitor", "item", "status"), row)) for row in self.cafe.door_list()]

    def messages(self, visitor):
        return self.cafe.messages_for(visitor)

    def pass_safety_test(self, visitor, item):
        self.cafe.pass_safety_test(visitor, item)

    def record_result(self, visitor, item, result):
        self.cafe.record_result(visitor, item, result)

    def result(self, visitor, item):
        return self.cafe.booking(visitor, item).result
