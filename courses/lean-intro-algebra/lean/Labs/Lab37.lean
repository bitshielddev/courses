module

public import Mathlib

/-!
# Lab 37 · When a product is zero

Run `lake lean Lab37.lean` in your `maths_workbook` folder. Finish the numbered exercises,
record the requested observations in your notebook and check the file again. Each core proof
should be accepted without errors or warnings. You may leave a Stretch exercise for later.
-/

public section

namespace Lab37

/-!
## Again · from lesson 36

### 1. Two lines, one crossing (core)

Eliminate one variable, then find the other. Fill the two coordinates in the statement and
prove both.
-/

--! begin solution
theorem crossing (x y : ℝ) (h : y = 3 * x - 2) (k : y = x + 6) : x = 4 ∧ y = 10 := by
  constructor
  · linarith
  · linarith
--! starter
--! | theorem crossing (x y : ℝ) (h : y = 3 * x - 2) (k : y = x + 6) : x = sorry ∧ y = sorry := by
--! |   sorry
--! end solution

/-!
## Compute

### 2. A zero on the left (warm-up)

Predict both entries before checking. Record them and identify which factor vanished.
-/

#eval [(2 - 2 : ℚ) * 9, (2 - 1 : ℚ) * 9]

/-!
### 3. A zero on the right (warm-up)

Predict both entries before checking. Record them and identify which factor vanished.
-/

#eval [(5 : ℚ) * (1 / 3 - 1 / 3), (5 : ℚ) * (1 / 3 + 1 / 3)]

/-!
## Prove

### 4. Both roots are positive (warm-up)

Use mul_eq_zero on the given equation. Write the possible values beside the two branches before
proving the common bound.
-/

--! begin solution
theorem bound1 (x : ℝ) (h : (x - 2) * (x - 5) = 0) : 0 < x := by
  rw [mul_eq_zero] at h
  rcases h with h₁ | h₂
  · linarith
  · linarith
--! starter
--! | theorem bound1 (x : ℝ) (h : (x - 2) * (x - 5) = 0) : 0 < x := by
--! |   sorry
--! end solution

/-!
### 5. Both roots lie to the left (core)

Use mul_eq_zero on the given equation. Write the possible values beside the two branches before
proving the common bound.
-/

--! begin solution
theorem bound2 (x : ℝ) (h : (x + 4) * (x + 1) = 0) : x < 0 := by
  rw [mul_eq_zero] at h
  rcases h with h₁ | h₂
  · linarith
  · linarith
--! starter
--! | theorem bound2 (x : ℝ) (h : (x + 4) * (x + 1) = 0) : x < 0 := by
--! |   sorry
--! end solution

/-!
### 6. A bound shared by both roots (core)

Use mul_eq_zero on the given equation. Write the possible values beside the two branches before
proving the common bound.
-/

--! begin solution
theorem bound3 (x : ℝ) (h : (x - 3) * (x - 7) = 0) : 2 < x := by
  rw [mul_eq_zero] at h
  rcases h with h₁ | h₂
  · linarith
  · linarith
--! starter
--! | theorem bound3 (x : ℝ) (h : (x - 3) * (x - 7) = 0) : 2 < x := by
--! |   sorry
--! end solution

/-!
### 7. The product six (core)

Repair the assertion that every product of six has a factor equal to six. Choose two specific
other factors and prove their product and both inequalities. Record the counterexample.
-/

--! begin solution
def firstFactor : ℚ := 2
def secondFactor : ℚ := 3

example : firstFactor * secondFactor = 6 ∧ firstFactor ≠ 6 ∧ secondFactor ≠ 6 := by
  norm_num [firstFactor, secondFactor]
--! starter
--! | def firstFactor : ℚ := sorry
--! | def secondFactor : ℚ := sorry
--! |
--! | example : firstFactor * secondFactor = 6 ∧ firstFactor ≠ 6 ∧ secondFactor ≠ 6 := by
--! |   sorry
--! end solution

end Lab37
