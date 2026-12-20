module

public import Mathlib

/-!
# Lab 40 · Completing the square

Complete each square on paper. Check the identities and use any leftover terms to locate a
missing correction.
Finish with no errors. Only the optional Stretch section may still use `sorry`.
-/

public section

namespace Lab40

/-!
## Again · from lesson 39

### 1. Undo a square (core)

Find both values before proving that they give every solution.
-/

theorem square_nine (x : ℝ) : x^2 = 9 ↔ x = sorry ∨ x = sorry := by
  sorry

/-!
## Prove

### 2. Complete a positive middle term (warm-up)

Halve the coefficient of x, expand that square on paper and correct its constant. Replace the
right side with your completed form.
-/

theorem complete_1 (x : ℝ) : x^2 + 6 * x + 2 = sorry := by
  sorry

/-!
### 3. Complete a negative middle term (warm-up)

Halve the coefficient of x, expand that square on paper and correct its constant. Replace the
right side with your completed form.
-/

theorem complete_2 (x : ℝ) : x^2 - 8 * x + 7 = sorry := by
  sorry

/-!
### 4. Complete a square with halves (core)

Halve the coefficient of x, expand that square on paper and correct its constant. Replace the
right side with your completed form.
-/

theorem complete_3 (x : ℝ) : x^2 + 5 * x + 8 = sorry := by
  sorry

/-!
### 5. Complete a square with a negative half (core)

Halve the coefficient of x, expand that square on paper and correct its constant. Replace the
right side with your completed form.
-/

theorem complete_4 (x : ℝ) : x^2 - 3 * x - 1 = sorry := by
  sorry

/-!
### 6. Solve through your square (core)

Use complete_2 to turn the polynomial into a square equal to nine. Find the two numbers three
units from the centre and prove the equivalence.
-/

theorem through_square (x : ℝ) : x^2 - 8 * x + 7 = 0 ↔ x = sorry ∨ x = sorry := by
  sorry

/-!
## Stretch

### 7. A leading two (stretch)

Factor out 2 from the quadratic and linear terms before completing. Keep track of what the
outside 2 does to the correction.
-/

theorem leading_two (x : ℝ) : 2 * x^2 - 12 * x + 11 = 2 * (x - sorry)^2 + sorry := by
  sorry

end Lab40
