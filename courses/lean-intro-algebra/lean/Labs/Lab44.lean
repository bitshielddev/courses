module

public import Mathlib

/-!
# Lab 44 · One quadratic, the whole way

Check this file with `lake lean Lab44.lean` in your maths_workbook folder.
Finish the numbered exercises and record the requested observations in the workbook tab.
When you finish, Lean should report no errors or warnings about holes.
-/

public section

namespace Lab44

/-!
## Compute

### 1. Make the table and read the graph (core)

Recall how lesson 43 used axis crossings to predict the number of real roots. Define a
rational rule for x² − 2x − 8. Make a table spanning both crossings and the turning point.
Include at least one input either side of the turning point. Sketch the curve or compare with
the reading figure, and record what you predict.
-/

--! begin solution
def capTable (x : ℚ) : ℚ := x^2 - 2 * x - 8

#eval [capTable (-3), capTable (-2), capTable 0, capTable 1, capTable 2, capTable 4, capTable 5]
-- Outputs 7, 0, -8, -9, -8, 0, 7 suggest two crossings and a low point at (1, -9).
--! starter
--! | -- Write your rational rule and evaluations here.
--! end solution

/-!
## Prove

### 2. Find the factors (core)

Choose two real numbers to fill the brackets. Check their sum and product against the
coefficients and prove the identity for every x.
-/

--! begin solution
theorem cap_factors (x : ℝ) : x^2 - 2 * x - 8 = (x - 4) * (x + 2) := by
  ring
--! starter
--! | theorem cap_factors (x : ℝ) : x^2 - 2 * x - 8 = (x + sorry) * (x + sorry) := by
--! |   sorry
--! end solution

/-!
### 3. Give all the solutions (core)

State both roots and prove the equivalence. Forwards, use cap_factors and mul_eq_zero to get
two cases. Backwards, check each proposed root in the equation.
-/

--! begin solution
theorem cap_roots (x : ℝ) : x^2 - 2 * x - 8 = 0 ↔ x = 4 ∨ x = -2 := by
  constructor
  · intro h
    rw [cap_factors, mul_eq_zero] at h
    rcases h with h₁ | h₂
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with h₁ | h₂
    · rw [h₁]
      norm_num
    · rw [h₂]
      norm_num
--! starter
--! | theorem cap_roots (x : ℝ) : x^2 - 2 * x - 8 = 0 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
### 4. Complete the square (core)

Find the shift and the remaining constant. Expand your expression on paper first.
-/

--! begin solution
theorem cap_square (x : ℝ) : x^2 - 2 * x - 8 = (x - 1)^2 - 9 := by
  ring
--! starter
--! | theorem cap_square (x : ℝ) : x^2 - 2 * x - 8 = (x - sorry)^2 + sorry := by
--! |   sorry
--! end solution

/-!
### 5. Locate the least value (core)

Write and prove both claims. Give a lower bound valid at every input and an input attaining
it. Use sq_nonneg on the square from exercise 4.
-/

--! begin solution
theorem cap_lower (x : ℝ) : -9 ≤ x^2 - 2 * x - 8 := by
  have h := sq_nonneg (x - 1)
  linarith

example : (1 : ℝ)^2 - 2 * 1 - 8 = -9 := by
  norm_num
--! starter
--! | theorem cap_lower (x : ℝ) : sorry ≤ x^2 - 2 * x - 8 := by
--! |   sorry
--! |
--! | -- Write an example showing that your lower bound is attained.
--! end solution

/-!
### 6. Check independently with the formula (core)

Use quadratic_eq_zero_iff, which takes a nonzero leading coefficient, a witness whose square
equals the discriminant, and the input x. Compute the witness; obtain the root pair by this
second route.
-/

--! begin solution
theorem cap_formula (x : ℝ) : x^2 - 2 * x - 8 = 0 ↔ x = 4 ∨ x = -2 := by
  have ha : (1 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (1 : ℝ) (-2) (-8) = 6 * 6 := by norm_num [discrim]
  have form : x^2 - 2 * x - 8 = 1 * (x * x) + (-2) * x + (-8) := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num
--! starter
--! | theorem cap_formula (x : ℝ) : x^2 - 2 * x - 8 = 0 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
### 7. Compare two intervals (core)

For the capstone quadratic, subtract the outputs at a and b and factor the difference. Fill
the average rate into the theorem. Use sub_ne_zero.mpr (Ne.symm hab) for the denominator.
Choose two intervals and use your formula to calculate both rates. Which endpoints did you
keep or change? Compare the formula with the one for the course quadratic from the reading.
-/

--! begin solution
theorem cap_rate (a b : ℝ) (hab : a ≠ b) :
    ((b^2 - 2 * b - 8) - (a^2 - 2 * a - 8)) / (b - a) = a + b - 2 := by
  have hd : b - a ≠ 0 := sub_ne_zero.mpr (Ne.symm hab)
  field_simp
  ring

-- Keep the left endpoint at -2 and move the right endpoint from 4 to 5.
example : (((4 : ℝ)^2 - 2 * 4 - 8) - ((-2)^2 - 2 * (-2) - 8)) / (4 - (-2)) = 0 := by
  rw [cap_rate (-2) 4 (by norm_num)]
  norm_num

example : (((5 : ℝ)^2 - 2 * 5 - 8) - ((-2)^2 - 2 * (-2) - 8)) / (5 - (-2)) = 1 := by
  rw [cap_rate (-2) 5 (by norm_num)]
  norm_num
-- The course quadratic's rate was a + b - 4. This quadratic's rate is two units higher
-- on the same interval because its linear coefficient increased from -4 to -2.
--! starter
--! | theorem cap_rate (a b : ℝ) (hab : a ≠ b) :
--! |     ((b^2 - 2 * b - 8) - (a^2 - 2 * a - 8)) / (b - a) = sorry := by
--! |   sorry
--! end solution

/-!
### 8. Write the account (core)

Write a short account for someone who has only seen your table. Explain what you guessed, how
you obtained all the roots, where the lower bound comes from and why the interval matters.
Compare with the workbook rubric after writing.
-/

--! begin solution
-- The sampled zero outputs suggested roots -2 and 4. Factoring gives (x + 2)(x - 4).
-- A zero product has a zero factor, so these are the only candidates; both make the product zero.
-- Completing the square gives (x - 1)² - 9. The square is nonnegative and is zero at x = 1.
-- The discriminant 36 gives the same roots by the formula. Between distinct a and b the average
-- rate is a + b - 2. It is 0 from -2 to 4 and 1 from -2 to 5, so a single rate cannot fit all
-- intervals. The nonzero width is what allowed the cancellation.
--! starter
--! | -- Write your account in the notebook, then compare with the rubric.
--! end solution

end Lab44
