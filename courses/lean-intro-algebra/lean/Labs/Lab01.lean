module

public import Mathlib

/-!
# Lab 01 · One order, two prices

The cinema charges £3 per ticket and £2 once per order.
Press Check, then move the cursor between the lines starting with `#eval`.
-/

public section

namespace Lab01

/-! ### 1. A first result

Predict the value, then look at the message for this line. -/

#eval 2 + 2
--! begin solution
-- The result is 4.
--! starter
--! end solution

/-! ### 2. Four tickets

Which line pays the booking fee once? What does the other line charge for? -/

#eval 2 + 3 * 4
#eval (2 + 3) * 4
--! begin solution
-- £14 buys four tickets with one booking fee.
-- £20 buys four tickets with four fees. Three extra fees cost £6.
--! starter
--! end solution

/-! ### 3. An order that hides the difference

Change the number of tickets in both lines below from four to one.
Press Check again. Why do the two totals agree? -/

--! begin solution
#eval 2 + 3 * 1
#eval (2 + 3) * 1
-- Both give £5. There is one order and it contains exactly one ticket.
--! starter
--! | #eval 2 + 3 * 4
--! | #eval (2 + 3) * 4
--! end solution

/-! ### 4. An order that exposes it

Choose a number of tickets greater than one and different from four.
Add both calculations below this comment. Check your totals and use the notebook
to explain the difference by counting extra fees. -/

--! begin solution
#eval 2 + 3 * 5
#eval (2 + 3) * 5
-- Five tickets cost £17 with one fee and £25 with five fees.
-- The second bill has four extra fees, adding £8.
--! starter
--! end solution

end Lab01
