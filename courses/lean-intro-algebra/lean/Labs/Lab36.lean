module

public import Mathlib

/-!
# Lab 36 · Where two lines cross

Open this file in your maths_workbook project. From that folder run `lake lean Lab36.lean`.
Finish the core work when Lean reports no errors or unfinished required proofs and your notebook
contains the requested predictions and explanations. A stretch exercise is optional.
-/

public section

namespace Lab36

/-! ## Again · from lesson 35

### 1. Read a rate (warm-up)

A line goes through (2, 7) and (5, 1). Predict its signed rate and check. -/

#eval ((1 - 7 : ℚ) / (5 - 2))

/-! ## Prove

### 2. A horizontal line meets a rising one (warm-up)

Substitute the given y in the first equation to find x. Fill in both answers. -/

--! begin solution
example (x y : ℝ) (h : y = 3 * x - 2) (k : y = 7) : x = 3 ∧ y = 7 := by
  constructor
  · linarith
  · exact k
--! starter
--! | example (x y : ℝ) (h : y = 3 * x - 2) (k : y = 7) : x = sorry ∧ y = sorry := by
--! |   sorry
--! end solution

/-! ### 3. Two sums (core)

Add the equations to eliminate y. Supply the solution and check it in both
original equations in your notebook. -/

--! begin solution
example (x y : ℝ) (h : x + y = 8) (k : x - y = 2) : x = 5 ∧ y = 3 := by
  constructor
  · linarith
  · linarith
--! starter
--! | example (x y : ℝ) (h : x + y = 8) (k : x - y = 2) : x = sorry ∧ y = sorry := by
--! |   sorry
--! end solution

/-! ### 4. A non-integral meeting (core)

The lines y = 2x and y = 5 − x meet. Choose exact fractions for both coordinates. -/

--! begin solution
example (x y : ℝ) (h : y = 2 * x) (k : y = 5 - x) : x = 5 / 3 ∧ y = 10 / 3 := by
  constructor
  · linarith
  · linarith
--! starter
--! | example (x y : ℝ) (h : y = 2 * x) (k : y = 5 - x) : x = sorry ∧ y = sorry := by
--! |   sorry
--! end solution

/-! ### 5. Parallel (core)

Subtract one equation from the other on paper. The conclusion in Lean records
that they cannot hold together. -/

example (x y : ℝ) (h : y = 4 * x + 1) (k : y = 4 * x - 2) : False := by
  --! begin solution
  linarith
  --! end solution

/-! ### 6. Tickets at the door (core)

A workshop sold 16 tickets. Full tickets cost 9 pounds, reduced tickets 5 pounds,
and takings were 112 pounds. Name the unknown counts, write the equations and solve.
Check the counts, both equations and their units in the notebook. -/

--! begin solution
theorem ticket_counts (f r : ℝ) (h : f + r = 16) (k : 9 * f + 5 * r = 112) :
    f = 8 ∧ r = 8 := by
  constructor
  · linarith
  · linarith
--! starter
--! | -- Write theorem ticket_counts with both equations and prove both counts.
--! end solution

/-! ### 7. Explain the elimination (core)

A colleague knows the ticket prices and the totals. Explain the step that
isolates the full-price tickets and how you checked that your counts are admissible. -/

--! begin solution
-- Charging 5 pounds for all 16 tickets would give 80 pounds. The remaining 32 pounds
-- is 4 extra pounds for each full ticket, so there are 8 full and 8 reduced. Their counts
-- are whole and nonnegative; they sum to 16 and give 72 + 40 = 112 pounds.
--! starter
--! | -- Record your answer in the workbook notebook.
--! end solution

end Lab36
