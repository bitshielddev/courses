module

public import Mathlib

/-!
# Lab 35 · The slope of a line

Open this file in your maths_workbook project. From that folder run `lake lean Lab35.lean`.
Finish the core work when Lean reports no errors or unfinished required proofs and your notebook
contains the requested predictions and explanations. A stretch exercise is optional.
-/

public section

namespace Lab35

def rateQ (a b : ℚ) : ℚ := ((2 * b + 5) - (2 * a + 5)) / (b - a)

/-! ## Again · from lesson 34

### 1. Fit the two points (core)

Take (1, 7) and (3, 11). Find m and c first and fill the two statements. -/

--! begin solution
example : (2 : ℝ) * 1 + 5 = 7 ∧ (2 : ℝ) * 3 + 5 = 11 := by
  constructor
  · norm_num
  · norm_num
--! starter
--! | example : (sorry : ℝ) * 1 + sorry = 7 ∧ (sorry : ℝ) * 3 + sorry = 11 := by
--! |   sorry
--! end solution

/-! ## Compute

### 2. Four intervals (warm-up)

For the line with the rule in rateQ, predict the four rates. Write the changes
in output and input separately. In the last interval both change sign. -/

#eval [rateQ 0 1, rateQ 1 4, rateQ (1 / 2) 3, rateQ 4 1]

/-! ## Prove

### 3. A rising line (core)

Use sub_ne_zero.mpr h to turn b ≠ a into b − a ≠ 0. Clear the denominator
and collect like terms. -/

theorem rising_rate (a b : ℝ) (h : b ≠ a) : ((2 * b + 5) - (2 * a + 5)) / (b - a) = 2 := by
  --! begin solution
  have hne := sub_ne_zero.mpr h
  field_simp [hne]
  ring
  --! end solution

/-! ### 4. A falling line (core)

Find the signed answer yourself and prove it for any distinct inputs. -/

--! begin solution
theorem falling_rate (a b : ℝ) (h : b ≠ a) :
    ((7 - 3 * b) - (7 - 3 * a)) / (b - a) = -3 := by
  have hne := sub_ne_zero.mpr h
  field_simp [hne]
  ring
--! starter
--! | theorem falling_rate (a b : ℝ) (h : b ≠ a) :
--! |     ((7 - 3 * b) - (7 - 3 * a)) / (b - a) = sorry := by
--! |   sorry
--! end solution

/-! ### 5. Find the failed interval (core)

This version omits the restriction. Replace it by one numerical counterexample
over ℚ. Record the numerator, denominator and what Lean returns. -/

--! begin solution
example : rateQ 3 3 ≠ 2 := by
  norm_num [rateQ]
--! starter
--! | example (a b : ℚ) : rateQ a b = 2 := by
--! |   sorry
--! end solution

/-! ### 6. Every line (core)

Choose the sign of the difference to pass to field_simp. You have a ≠ b and
need b ≠ a; Ne.symm reverses them. -/

theorem all_line_rates (m c a b : ℝ) (h : a ≠ b) :
    ((m * b + c) - (m * a + c)) / (b - a) = m := by
  --! begin solution
  have hne : b - a ≠ 0 := sub_ne_zero.mpr (Ne.symm h)
  field_simp [hne]
  ring
  --! end solution

/-! ### 7. Why the inputs must differ (core)

Explain in three sentences which algebraic step requires a nonzero number, how
the distinct inputs provide it, and what the zero result in exercise 5 means for a measurement. -/

--! begin solution
-- The output change factors as m(b − a). Cancelling b − a needs a ≠ b. For a repeated
-- input Lean assigns 0/0 the value 0, while there is no interval over which to measure change.
--! starter
--! | -- Record your answer in the workbook notebook.
--! end solution

end Lab35
