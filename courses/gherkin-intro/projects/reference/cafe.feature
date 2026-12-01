# Reference examples for the whole rule book except R11. Not published: lesson writers copy from
# here, and tools check that every catalogue step and every faulty café is exercised.
Feature: Booking a repair at the café

  Rule: R1 · A booking takes a free slot on the bench that repairs the item

    Example: A lamp goes to the electrical bench
      When Sam books a slot for a lamp
      Then Sam's lamp booking is at 10:00
      And the electrical bench has 5 free slots

    Example: A full bench refuses the booking
      Given the electrical bench is full
      When Sam books a slot for a lamp
      Then the booking is refused because the electrical bench is full

    Example: A chosen slot that is taken
      Given Lena has booked the 10:30 slot for a kettle
      When Sam books the 10:30 slot for a lamp
      Then the booking is refused because the 10:30 slot is taken

  Rule: R2 · A visitor holds at most 2 bookings in one session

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
      And Sam holds 2 bookings

    Example: The limit covers every bench
      Given Sam has booked a slot for a lamp
      And Sam has booked a slot for a jacket
      When Sam books a slot for a bike
      Then the booking is refused because the booking limit is reached

    Example: A cancelled booking does not count
      Given Sam has booked a slot for a lamp
      And Sam has cancelled the kettle booking
      When Sam books a slot for a toaster
      Then Sam holds 2 bookings

  Rule: R3 · Booking opens 14 days before the session and closes at 18:00 the day before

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

  Rule: R4 · A booking can be cancelled or moved up to 2 hours before its slot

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

    Example: Cancelling well ahead
      Given Sam has booked the 12:00 slot for a lamp
      And it is 9:00 on the day of the session
      When Sam cancels the lamp booking
      Then the cancellation is accepted

    Example: Moving to a free slot
      Given Sam has booked the 10:00 slot for a lamp
      When Sam moves the lamp booking to 11:30
      Then Sam's lamp booking is at 11:30
      And the 10:00 slot at the electrical bench is free

  Rule: R5 · A freed slot is offered to the first visitor on the waiting list, who has 24 hours

    Example: The first visitor on the list is offered the slot
      Given Sam has booked a slot for a radio
      And the electrical bench is full
      And Lena is on the waiting list for the electrical bench
      And Tom is on the waiting list for the electrical bench
      When Sam cancels the radio booking
      Then Lena is offered a slot
      And Tom is not offered a slot
      And Tom is first on the waiting list for the electrical bench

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
      And the waiting list for the electrical bench is empty

  Rule: R6 · A booked visitor who has not checked in 10 minutes after the slot starts is a no-show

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

  Rule: R7 · Checked-in booked visitors go before walk-ins, and walk-ins are seen in arrival order

    Example: A booked visitor goes before a walk-in who came earlier
      Given Sam has booked the 10:30 slot for a lamp
      And it is 10:00 on the day of the session
      And Tom has arrived without a booking with a kettle
      When Sam checks in
      Then Sam is seen before Tom

    Example: Walk-ins in arrival order
      Given it is 10:00 on the day of the session
      And Tom has arrived without a booking with a kettle
      And Lena has arrived without a booking with a toaster
      Then the electrical bench sees Tom, then Lena

  Rule: R8 · Every booking is confirmed with a message giving the time, the room and the item

    Example: Sam's confirmation
      When Sam books a slot for a lamp
      Then Sam receives this confirmation:
        """
        Hello Sam,

        Your booking at the repair café is confirmed.

        Time: 10:00
        Room: Back room
        Item: lamp
        """

    Example: The confirmation names the room
      When Lena books a slot for a jacket
      Then Lena's confirmation gives the room
      And Lena's confirmation gives the time
      And Lena's confirmation gives the item

  Rule: R9 · A mains-powered item must pass a safety test before it is recorded as fixed

    Example: Fixed after the safety test
      Given Sam has booked a slot for a lamp
      And Sam's lamp has passed the safety test
      When Ade records Sam's lamp as fixed
      Then Sam's lamp is recorded as fixed

    Example: Not fixed without the safety test
      Given Sam has booked a slot for a lamp
      When Ade records Sam's lamp as fixed
      Then the result is refused because the lamp has not passed the safety test
      And Sam's lamp has no result

  Rule: R10 · The door list shows the day's bookings in slot order with each visitor's status

    Example: The door list on the morning
      Given these bookings:
        | visitor | item   | slot  |
        | Lena    | jacket | 11:00 |
        | Sam     | lamp   | 10:30 |
      And Sam has checked in
      Then the door list shows:
        | slot  | visitor | item   | status     |
        | 10:30 | Sam     | lamp   | checked in |
        | 11:00 | Lena    | jacket | booked     |
