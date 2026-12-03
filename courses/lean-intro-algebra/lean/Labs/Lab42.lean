module

public import Mathlib

/-!
# Lab 42 · The quadratic formula

Run `lake lean Lab42.lean` in your `maths_workbook` folder. Finish the numbered exercises,
record the requested observations in your notebook and check the file again. Each core proof
should be accepted without errors or warnings. You may leave a Stretch exercise for later.
-/

public section

namespace Lab42

/-!
## Again · from lesson 41

### 1. A least value (core)

Determine the least value of this completed form and a point where it is attained. Record the
input and output.
-/

--! begin solution
theorem previous_minimum (x : ℝ) : -3 ≤ (x + 1)^2 - 3 := by
  have h := sq_nonneg (x + 1)
  linarith

-- The bound is attained at x = -1.
example : ((-1 : ℝ) + 1)^2 - 3 = -3 := by norm_num
--! starter
--! | theorem previous_minimum (x : ℝ) : sorry ≤ (x + 1)^2 - 3 := by
--! |   sorry
--! |
--! | -- Check the value at your chosen input.
--! | example : ((sorry : ℝ) + 1)^2 - 3 = sorry := by
--! |   sorry
--! end solution

/-!
## Compute

### 2. Three discriminants (warm-up)

For coefficient triples (1, −4, 3), (2, 1, −3), (1, 6, 9), write one list of b² − 4ac values.
Predict them on paper first.
-/

--! begin solution
#eval [(-4 : ℚ)^2 - 4 * 1 * 3, (1 : ℚ)^2 - 4 * 2 * (-3), (6 : ℚ)^2 - 4 * 1 * 9]
--! starter
--! | -- Write the three calculations as one #eval list.
--! end solution

/-!
## Prove

### 3. Revisit the course quadratic (core)

Identify a, b, c and a witness s. State the two exact roots, then invoke quadratic_eq_zero_iff
with both conditions proved.
-/

--! begin solution
theorem by_formula_1 (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ x = 3 ∨ x = 1 := by
  have ha : (1 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (1 : ℝ) (-4) 3 = 2 * 2 := by norm_num [discrim]
  have form : x^2 - 4 * x + 3 = 1 * (x * x) + (-4) * x + 3 := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num
--! starter
--! | theorem by_formula_1 (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
### 4. Keep the leading coefficient (core)

Identify a, b, c and a witness s. State the two exact roots, then invoke quadratic_eq_zero_iff
with both conditions proved.
-/

--! begin solution
theorem by_formula_2 (x : ℝ) : 3 * x^2 + x - 2 = 0 ↔ x = 2 / 3 ∨ x = -1 := by
  have ha : (3 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (3 : ℝ) 1 (-2) = 5 * 5 := by norm_num [discrim]
  have form : 3 * x^2 + x - 2 = 3 * (x * x) + 1 * x + (-2) := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num
--! starter
--! | theorem by_formula_2 (x : ℝ) : 3 * x^2 + x - 2 = 0 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
### 5. Match the two solution sets (core)

Compare exercise 3 with lesson 38. Explain how each proof rules out any other root, and account
for the order of the pair.
-/

--! begin solution
-- Factoring and the formula give 1 and 3. Swapping their order preserves the alternatives.
--! starter
--! end solution

/-!
## Stretch

### 6. Rebuild the derivation (stretch)

Prove the expansion and the regrouping that introduce the discriminant. Supply the last bracket
of the second identity.
-/

--! begin solution
theorem expansion (a b x : ℝ) : (2 * a * x + b)^2 = 4 * a^2 * x^2 + 4 * a * b * x + b^2 := by
  ring

theorem discriminant_identity (a b c x : ℝ) :
    (2 * a * x + b)^2 = 4 * a * (a * x^2 + b * x + c) + (b^2 - 4 * a * c) := by
  ring
--! starter
--! | theorem expansion (a b x : ℝ) : (2 * a * x + b)^2 = 4 * a^2 * x^2 + 4 * a * b * x + b^2 := by
--! |   sorry
--! |
--! | theorem discriminant_identity (a b c x : ℝ) :
--! |     (2 * a * x + b)^2 = 4 * a * (a * x^2 + b * x + c) + sorry := by
--! |   sorry
--! end solution

end Lab42
