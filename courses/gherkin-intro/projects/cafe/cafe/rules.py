"""The café's rule book, as numbers and switches the code reads.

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
