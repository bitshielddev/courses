"""The café's JSON interface: a request in, a response out, as text.

A second way in to the same system, for the course's second driver (lesson 19). It is called as
a function, with no network, so it runs anywhere the café does.

    handle(cafe, '{"action": "book", "visitor": "Sam", "item": "lamp"}')
    -> '{"ok": true, "booking": {"visitor": "Sam", "item": "lamp", "bench": "electrical", "slot": "10:00", "status": "booked"}}'

A refusal comes back as {"ok": false, "refused": "<the reason>"}.
"""

import json

from cafe.cafe import Refused


def _booking(booking):
    return {"visitor": booking.visitor, "item": booking.item, "bench": booking.bench, "slot": booking.slot, "status": booking.status}


def handle(cafe, request):
    data = json.loads(request)
    action = data.get("action")
    try:
        if action == "book":
            return _ok(booking=_booking(cafe.book(data["visitor"], data["item"], data.get("slot"))))
        if action == "cancel":
            cafe.cancel(data["visitor"], data["item"])
            return _ok()
        if action == "move":
            cafe.move(data["visitor"], data["item"], data["slot"])
            return _ok()
        if action == "bookings":
            return _ok(bookings=[_booking(booking) for booking in cafe.bookings_for(data["visitor"])])
        if action == "free-slots":
            return _ok(slots=cafe.free_slots(data["bench"]))
        if action == "join-waiting-list":
            cafe.join_waiting_list(data["visitor"], data["bench"])
            return _ok()
        if action == "waiting-list":
            return _ok(visitors=cafe.waiting_list(data["bench"]))
        if action == "accept-offer":
            return _ok(booking=_booking(cafe.accept_offer(data["visitor"], data["item"])))
        if action == "check-in":
            cafe.check_in(data["visitor"])
            return _ok()
        if action == "arrive":
            cafe.arrive(data["visitor"], data["item"])
            return _ok()
        if action == "seen-order":
            return _ok(visitors=cafe.seen_order(data["bench"]))
        if action == "door-list":
            return _ok(rows=[{"slot": slot, "visitor": visitor, "item": item, "status": status} for slot, visitor, item, status in cafe.door_list()])
        if action == "messages":
            return _ok(messages=cafe.messages_for(data["visitor"]))
        if action == "pass-safety-test":
            cafe.pass_safety_test(data["visitor"], data["item"])
            return _ok()
        if action == "record-result":
            cafe.record_result(data["visitor"], data["item"], data["result"])
            return _ok()
    except Refused as refusal:
        return json.dumps({"ok": False, "refused": str(refusal)})
    return json.dumps({"ok": False, "error": f"unknown action {action!r}"})


def _ok(**fields):
    return json.dumps({"ok": True, **fields})
