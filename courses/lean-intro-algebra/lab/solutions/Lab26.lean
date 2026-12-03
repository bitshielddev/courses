module

public import Mathlib

/-!
# Lab 26 · Fractions with letters

Check this file with `lake lean Lab26.lean` in your maths_workbook folder.
Finish the numbered exercises and record the requested observations in the workbook tab.
When you finish, Lean should report no errors or warnings about holes.
-/

public section

namespace Lab26

/-!
## Again · from lesson 25

### 1. Two different inputs (warm-up)

Turn the inequality of the inputs into the fact needed about the difference. Use
sub_ne_zero.mpr.
-/

example (x : ℝ) (h : x ≠ 2) : x - 2 ≠ 0 := by
  exact sub_ne_zero.mpr h

/-!
### 2. A denominator safe at every input (warm-up)

Explain why the smallest possible value of the denominator is positive, then prove the fact.
-/

example (x : ℝ) : x^2 + 5 ≠ 0 := by
  -- The square is nonnegative and vanishes at x = 0, where the denominator is 5.
  positivity

/-!
## Prove

### 3. One denominator (warm-up)

Find the numerator on paper. Replace the hole in the statement and clear the denominator.
-/

theorem same_den (x : ℝ) (hx : x ≠ 0) : 2 / x + 3 / x = 5 / x := by
  field_simp
  norm_num

/-!
### 4. Two denominators (core)

Supply the numerator that results from putting 2/a and 3/b over ab. Predict the equality after
both denominators are cleared; then use field_simp and inspect what remains.
-/

theorem different_den (a b : ℝ) (ha : a ≠ 0) (hb : b ≠ 0) :
    2 / a + 3 / b = (2 * b + 3 * a) / (a * b) := by
  field_simp

/-!
### 5. Factor a numerator (core)

Factor x² − 3x on paper. Supply the resulting expression, then prove it agrees on the stated
domain.
-/

theorem reduce_by_x (x : ℝ) (h : x ≠ 0) : (x^2 - 3 * x) / x = x - 3 := by
  field_simp

/-!
### 6. A difference of squares (core)

Factor x² − 4 and identify which factor survives. Use the given hypothesis and ring if a
polynomial equality remains.
-/

theorem reduce_difference (x : ℝ) (h : x - 2 ≠ 0) : (x^2 - 4) / (x - 2) = x + 2 := by
  field_simp
  ring

/-!
### 7. A missing hypothesis (core)

Choose an input where the two sides differ. Add a hypothesis about the denominator to exclude
it. Record the excluded input and both values in your notebook.
-/

-- At t = -1, Lean gives 0 for the quotient and -2 for t - 1.
theorem restore_domain (t : ℝ) (h : t + 1 ≠ 0) : (t^2 - 1) / (t + 1) = t - 1 := by
  field_simp
  ring

end Lab26
