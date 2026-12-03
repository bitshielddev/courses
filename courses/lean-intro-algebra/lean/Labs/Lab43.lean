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

--! begin solution
theorem formula_again (x : ℝ) : x^2 + x - 12 = 0 ↔ x = 3 ∨ x = -4 := by
  have ha : (1 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (1 : ℝ) 1 (-12) = 7 * 7 := by norm_num [discrim]
  have form : x^2 + x - 12 = 1 * (x * x) + 1 * x + (-12) := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num
--! starter
--! | theorem formula_again (x : ℝ) : x^2 + x - 12 = 0 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
## Compute

### 2. Sort four equations (warm-up)

Use coefficient triples (1, 4, 4), (1, 4, 5), (1, 4, 3), (2, 0, 1). Write a list of their
discriminants, then classify each by number of distinct real roots.
-/

--! begin solution
#eval [(4 : ℚ)^2 - 4 * 1 * 4, (4 : ℚ)^2 - 4 * 1 * 5,
  (4 : ℚ)^2 - 4 * 1 * 3, (0 : ℚ)^2 - 4 * 2 * 1]
--! starter
--! | -- Write your #eval list here.
--! end solution

/-!
## Prove

### 3. Always above the axis (core)

Prove that zero is impossible. Supply the square whose sign leaves a positive constant to
spare.
-/

--! begin solution
theorem no_root_1 (x : ℝ) : x^2 - 6 * x + 11 ≠ 0 := by
  intro h
  have hs := sq_nonneg (x - 3)
  linarith
--! starter
--! | theorem no_root_1 (x : ℝ) : x^2 - 6 * x + 11 ≠ 0 := by
--! |   intro h
--! |   have hs := sq_nonneg (sorry : ℝ)
--! |   sorry
--! end solution

/-!
### 4. A different leading coefficient (core)

Prove that zero is impossible. Supply the square whose sign leaves a positive constant to
spare.
-/

--! begin solution
theorem no_root_2 (x : ℝ) : 2 * x^2 + 4 * x + 5 ≠ 0 := by
  intro h
  have hs := sq_nonneg (x + 1)
  linarith
--! starter
--! | theorem no_root_2 (x : ℝ) : 2 * x^2 + 4 * x + 5 ≠ 0 := by
--! |   intro h
--! |   have hs := sq_nonneg (sorry : ℝ)
--! |   sorry
--! end solution

/-!
### 5. Exactly one point (core)

Factor as a repeated factor and put the only possible value in the statement. Include the check
that it works.
-/

--! begin solution
theorem single_root (x : ℝ) : x^2 + 6 * x + 9 = 0 ↔ x = -3 := by
  constructor
  · intro h
    have hp : (x + 3) * (x + 3) = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · linarith
    · linarith
  · intro h
    rw [h]
    norm_num
--! starter
--! | theorem single_root (x : ℝ) : x^2 + 6 * x + 9 = 0 ↔ x = sorry := by
--! |   sorry
--! end solution

/-!
### 6. Explain the three cases (core)

Explain what changes in the numerator of the quadratic formula as the discriminant moves from
positive to zero to negative. State where the condition on a enters.
-/

--! begin solution
-- A positive discriminant gives two square roots, zero gives one, and a negative gives none.
--! starter
--! end solution

end Lab43
