"""The café driver that talks to the café's JSON interface (cafe.api), as a client would."""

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

    # Bookings
    def book(self, visitor, item, slot=None):
        return self._send("book", visitor=visitor, item=item, slot=slot)["booking"]["slot"]

    def cancel(self, visitor, item):
        self._send("cancel", visitor=visitor, item=item)

    def move(self, visitor, item, slot):
        self._send("move", visitor=visitor, item=item, slot=slot)

    def bookings(self, visitor):
        return [(booking["item"], booking["slot"]) for booking in self._send("bookings", visitor=visitor)["bookings"]]

    def free_slots(self, bench):
        return self._send("free-slots", bench=bench)["slots"]

    # The waiting list
    def join_waiting_list(self, visitor, bench):
        self._send("join-waiting-list", visitor=visitor, bench=bench)

    def waiting_list(self, bench):
        return self._send("waiting-list", bench=bench)["visitors"]

    def offered_slot(self, visitor):
        for text in self.messages(visitor)[::-1]:
            if text.startswith("A ") and " slot at the " in text:
                slot = text.split()[1]
                still = self._cafe.offer_for(visitor)
                return slot if still else None
        return None

    def accept_offer(self, visitor, item):
        return self._send("accept-offer", visitor=visitor, item=item)["booking"]["slot"]

    # The day
    def check_in(self, visitor):
        self._send("check-in", visitor=visitor)

    def arrive(self, visitor, item):
        self._send("arrive", visitor=visitor, item=item)

    def seen_order(self, bench):
        return self._send("seen-order", bench=bench)["visitors"]

    def door_list(self):
        return self._send("door-list")["rows"]

    def messages(self, visitor):
        return self._send("messages", visitor=visitor)["messages"]

    def pass_safety_test(self, visitor, item):
        self._send("pass-safety-test", visitor=visitor, item=item)

    def record_result(self, visitor, item, result):
        self._send("record-result", visitor=visitor, item=item, result=result)

    def result(self, visitor, item):
        return self._cafe.booking(visitor, item).result
