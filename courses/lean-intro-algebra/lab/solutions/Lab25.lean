module

public import Mathlib

/-!
# Lab 25 · Showing a number is not zero

Check this file with `lake lean Lab25.lean` in your maths_workbook folder.
Finish the numbered exercises and record the requested observations in the workbook tab.
Only the optional Stretch section may still have a warning about `sorry`.
-/

public section

namespace Lab25

/-!
## Again · from lesson 24

### 1. Repair the quotient (core)

Add a condition on the divisor so this statement holds for every permitted t. Use div_self.
-/

theorem repair_ratio (t : ℝ) (h : t - 4 ≠ 0) : (t - 4) / (t - 4) = 1 := by
  exact div_self h

/-!
## Prove

### 2. A known fraction (warm-up)

Which tactic can check this numerical fact directly?
-/

example : (-7 / 4 : ℝ) ≠ 0 := by
  norm_num

/-!
### 3. Read the sign (warm-up)

Show that a positive duration cannot be zero. Use ne_of_gt, which accepts a strict positive
lower bound.
-/

theorem duration (d : ℝ) (h : 0 < d) : d ≠ 0 := by
  exact ne_of_gt h

/-!
### 4. A square and a constant (core)

What is the smallest value the denominator could take? Write why in the notebook, then prove
the nonzero fact.
-/

theorem square_plus_two (x : ℝ) : x^2 + 2 ≠ 0 := by
  -- The square is nonnegative. The minimum is 2, attained when x = 0.
  positivity

/-!
### 5. A shifted denominator (core)

Convert the unequal inputs to a nonzero difference with sub_ne_zero.mpr.
-/

theorem separated (p q : ℝ) (h : p ≠ q) : p - q ≠ 0 := by
  exact sub_ne_zero.mpr h

/-!
### 6. Both factors count (core)

Supply the two facts mul_ne_zero needs. One is already named. For the other, use the argument
from the previous exercise.
-/

theorem combined (a b c : ℝ) (ha : a ≠ 0) (hbc : b ≠ c) : a * (b - c) ≠ 0 := by
  exact mul_ne_zero ha (sub_ne_zero.mpr hbc)

/-!
## Stretch

### 7. Repair a claim about addition (stretch)

The starter asserts a sum of two nonzero numbers is nonzero. Give a counterexample in the
notebook. Then repair the assertion by asking for two positive summands and prove it.
-/

theorem repaired_sum (a b : ℝ) (ha : 0 < a) (hb : 0 < b) : a + b ≠ 0 := by
  positivity
-- Both 3 and -3 are nonzero, but they sum to zero.

end Lab25
