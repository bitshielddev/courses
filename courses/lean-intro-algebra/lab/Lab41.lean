module

public import Mathlib

/-!
# Lab 41 · The least value of a quadratic

Run `lake lean Lab41.lean` in your `maths_workbook` folder. Finish the numbered exercises,
record the requested observations in your notebook and check the file again. Each core proof
should be accepted without errors or warnings. You may leave a Stretch exercise for later.
-/

public section

namespace Lab41

/-!
## Again · from lesson 40

### 1. Recover the square (warm-up)

Supply the shift and the constant for this expression.
-/

theorem recover (x : ℝ) : x^2 + 4 * x + 8 = (x + sorry)^2 + sorry := by
  sorry

/-!
## Prove

### 2. The least value and a witness (core)

Find a number below every output and an input attaining it. Use the same value in both halves
of your statement.
-/

noncomputable def bowl1 (x : ℝ) : ℝ := x^2 + 4 * x + 8

theorem minimum_1 (x : ℝ) : sorry ≤ bowl1 x ∧ bowl1 sorry = sorry := by
  sorry

/-!
### 3. A narrower bowl (core)

Find a number below every output and an input attaining it. Use the same value in both halves
of your statement.
-/

noncomputable def bowl2 (x : ℝ) : ℝ := 2 * x^2 - 12 * x + 11

theorem minimum_2 (x : ℝ) : sorry ≤ bowl2 x ∧ bowl2 sorry = sorry := by
  sorry

/-!
### 4. Reflect around the centre (core)

Fill the centre on each side. Expand to verify that inputs equally far to either side have the
same output.
-/

theorem symmetric (t : ℝ) : bowl1 (sorry + t) = bowl1 (sorry - t) := by
  sorry

/-!
### 5. A greatest value (core)

Complete the square, then reverse the bound because the coefficient of the square is negative.
-/

noncomputable def hill (x : ℝ) : ℝ := -x^2 + 6 * x + 1

theorem maximum (x : ℝ) : hill x ≤ sorry ∧ hill sorry = sorry := by
  sorry

/-!
### 6. Three views of the same bound (core)

Open your earlier observations. Explain how the bound from lesson 23, the graph from lesson 33
and the completed form from lesson 40 each locate the least value.
-/


end Lab41
