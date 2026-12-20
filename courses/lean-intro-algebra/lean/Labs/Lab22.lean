module

public import Mathlib

/-!
# Lab 22 · Squares are never negative

Test the sign at zero first. Replace each `(sorry : Prop)` with a comparison. Inspect the
failed experiment in exercise 6, then comment it out and check again.
Finish with no errors. Only the optional Stretch section may still use `sorry`.
-/

public section

namespace Lab22

/-! ## Again · from lesson 21 -/

/-!
### 1. Shift an interval (core)

Read the two facts in h, then prove the two bounds for x + 2.
-/

theorem shifted_interval (x : ℝ) (h : 1 ≤ x ∧ x < 4) : 3 ≤ x + 2 ∧ x + 2 < 6 := by
  --! begin solution
  obtain ⟨hlo, hhi⟩ := h
  constructor
  · linarith
  · linarith
  --! end solution

/-! ## Prove -/

/-!
### 2. A square (warm-up)

Check first that x = 0 is allowed by the sign. Ask positivity to close the goal.
-/

theorem base_square (x : ℝ) : 0 ≤ x^2 := by
  --! begin solution
  positivity
  --! end solution

/-!
### 3. One extra unit (warm-up)

Explain aloud why 1 makes the comparison strict before running positivity.
-/

theorem positive_offset (y : ℝ) : 0 < y^2 + 1 := by
  --! begin solution
  positivity
  --! end solution

/-!
### 4. A whole bracket (core)

Treat the entire bracket as the base of a square. Fill the proposition with a sign claim that
holds for every x, including x = 5, then prove it.
-/

--! begin solution
theorem translated_square (x : ℝ) : 0 ≤ (x - 5)^2 := by
  positivity
--! starter
--! | theorem translated_square (x : ℝ) : (sorry : Prop) := by
--! |   sorry
--! end solution

/-!
### 5. Keep a strict sign (core)

Use the given information about y to prove the strict goal. Try x = 0 on paper to see why the
sign of y matters.
-/

theorem square_and_positive (x y : ℝ) (hy : 0 < y) : 0 < x^2 + y := by
  --! begin solution
  positivity
  --! end solution

/-!
### 6. Where the command stops (core)

Remove the leading `-- ` from the two lines below and press Check. Record the message for
`positivity` and identify the term of unknown sign. Put the comment marks back and check
again. Test x = 0 and x = 2 on paper and keep the question for lesson 23.
-/

-- example (x : ℝ) : 0 < x^2 - 4 * x + 5 := by
--   positivity

--! begin solution
-- The command cannot prove strict positivity for the expanded x² − 4x + 5. The term −4x changes
-- sign with x. The expression gives 5 at 0 and 1 at 2. These are two data points. Neither the
-- tactic failure nor these tests settle the universal claim.
--! starter
--! end solution

/-! ## Stretch -/

/-!
### 7. Two squares together (stretch)

Can both squares vanish? Decide from that example which comparison holds and prove it.
-/

--! begin solution
theorem pair_of_squares (x y : ℝ) : 0 ≤ x^2 + y^2 := by
  positivity
--! starter
--! | theorem pair_of_squares (x y : ℝ) : (sorry : Prop) := by
--! |   sorry
--! end solution

end Lab22
