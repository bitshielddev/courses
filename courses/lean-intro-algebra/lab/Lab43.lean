module

public import Mathlib

/-!
# Lab 43 · Two, one or none

Run `lake lean Lab43.lean` in your `maths_workbook` folder. Finish the numbered exercises,
record the requested observations in your notebook and check the file again. Each core proof
should be accepted without errors or warnings. You may leave a Stretch exercise for later.
-/

public section

namespace Lab43

/-!
## Again · from lesson 42

### 1. One more formula (core)

Find the discriminant and use a witness for its square root in the formula. Supply both roots.
-/

theorem formula_again (x : ℝ) : x^2 + x - 12 = 0 ↔ x = sorry ∨ x = sorry := by
  sorry

/-!
## Compute

### 2. Sort four equations (warm-up)

Use coefficient triples (1, 4, 4), (1, 4, 5), (1, 4, 3), (2, 0, 1). Write a list of their
discriminants, then classify each by number of distinct real roots.
-/

-- Write your #eval list here.

/-!
## Prove

### 3. Always above the axis (core)

Prove that zero is impossible. Supply the square whose sign leaves a positive constant to
spare.
-/

theorem no_root_1 (x : ℝ) : x^2 - 6 * x + 11 ≠ 0 := by
  intro h
  have hs := sq_nonneg (sorry : ℝ)
  sorry

/-!
### 4. A different leading coefficient (core)

Prove that zero is impossible. Supply the square whose sign leaves a positive constant to
spare.
-/

theorem no_root_2 (x : ℝ) : 2 * x^2 + 4 * x + 5 ≠ 0 := by
  intro h
  have hs := sq_nonneg (sorry : ℝ)
  sorry

/-!
### 5. Exactly one point (core)

Factor as a repeated factor and put the only possible value in the statement. Include the check
that it works.
-/

theorem single_root (x : ℝ) : x^2 + 6 * x + 9 = 0 ↔ x = sorry := by
  sorry

/-!
### 6. Explain the three cases (core)

Explain what changes in the numerator of the quadratic formula as the discriminant moves from
positive to zero to negative. State where the condition on a enters.
-/


end Lab43
