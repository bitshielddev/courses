module

public import Mathlib

/-!
# Lab 37 · When a product is zero

Predict both lists before pressing Check. Use Show goals to follow the two cases that come
from a zero product.
Finish with no errors and no holes left.
-/

public section

namespace Lab37

/-!
## Again · from lesson 36

### 1. Two lines, one crossing (core)

Eliminate one variable, then find the other. Fill the two coordinates in the statement and
prove both.
-/

theorem crossing (x y : ℝ) (h : y = 3 * x - 2) (k : y = x + 6) : x = sorry ∧ y = sorry := by
  sorry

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

theorem bound1 (x : ℝ) (h : (x - 2) * (x - 5) = 0) : 0 < x := by
  sorry

/-!
### 5. Both roots lie to the left (core)

Use mul_eq_zero on the given equation. Write the possible values beside the two branches before
proving the common bound.
-/

theorem bound2 (x : ℝ) (h : (x + 4) * (x + 1) = 0) : x < 0 := by
  sorry

/-!
### 6. A bound shared by both roots (core)

Use mul_eq_zero on the given equation. Write the possible values beside the two branches before
proving the common bound.
-/

theorem bound3 (x : ℝ) (h : (x - 3) * (x - 7) = 0) : 2 < x := by
  sorry

/-!
### 7. The product six (core)

Repair the assertion that every product of six has a factor equal to six. Choose two specific
other factors and prove their product and both inequalities. Record the counterexample.
-/

def firstFactor : ℚ := sorry
def secondFactor : ℚ := sorry

example : firstFactor * secondFactor = 6 ∧ firstFactor ≠ 6 ∧ secondFactor ≠ 6 := by
  sorry

end Lab37
