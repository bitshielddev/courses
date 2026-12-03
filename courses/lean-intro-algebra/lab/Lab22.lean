module

public import Mathlib

/-!
# Lab 22 · Squares are never negative

Open the lab in your maths_workbook project. From the project folder, run

    lake lean Lab22.lean

Where you see `(sorry : Prop)`, replace the whole parenthesized hole with a comparison or pair
of comparisons.

Finish the core and warm-up exercises and record the requested evidence in the notebook.
The finished file has no errors. Any remaining hole warnings must be in the optional Stretch.
-/

public section

namespace Lab22

/-! ## Again · from lesson 21 -/

/-!
### 1. Shift an interval (core)

Read the two facts in h, then prove the two bounds for x + 2.
-/

theorem shifted_interval (x : ℝ) (h : 1 ≤ x ∧ x < 4) : 3 ≤ x + 2 ∧ x + 2 < 6 := by
  sorry

/-! ## Prove -/

/-!
### 2. A square (warm-up)

Check first that x = 0 is allowed by the sign. Ask positivity to close the goal.
-/

theorem base_square (x : ℝ) : 0 ≤ x^2 := by
  sorry

/-!
### 3. One extra unit (warm-up)

Explain aloud why 1 makes the comparison strict before running positivity.
-/

theorem positive_offset (y : ℝ) : 0 < y^2 + 1 := by
  sorry

/-!
### 4. A whole bracket (core)

Treat the entire bracket as the base of a square. Fill the proposition with a sign claim that
holds for every x, including x = 5, then prove it.
-/

theorem translated_square (x : ℝ) : (sorry : Prop) := by
  sorry

/-!
### 5. Keep a strict sign (core)

Use the given information about y to prove the strict goal. Try x = 0 on paper to see why the
sign of y matters.
-/

theorem square_and_positive (x y : ℝ) (hy : 0 < y) : 0 < x^2 + y := by
  sorry

/-!
### 6. Where the command stops (core)

In Scratch.lean try the claim and proof from the last section of the reading. Record the
diagnostic and which term has unknown sign. Test x = 0 and x = 2 on paper and keep the
question for lesson 23.
-/


/-! ## Stretch -/

/-!
### 7. Two squares together (stretch)

Can both squares vanish? Decide from that example which comparison holds and prove it.
-/

theorem pair_of_squares (x y : ℝ) : (sorry : Prop) := by
  sorry

end Lab22
