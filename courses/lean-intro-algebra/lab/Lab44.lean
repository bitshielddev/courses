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

-- Write your rational rule and evaluations here.

/-!
## Prove

### 2. Find the factors (core)

Choose two real numbers to fill the brackets. Check their sum and product against the
coefficients and prove the identity for every x.
-/

theorem cap_factors (x : ℝ) : x^2 - 2 * x - 8 = (x + sorry) * (x + sorry) := by
  sorry

/-!
### 3. Give all the solutions (core)

State both roots and prove the equivalence. Forwards, use cap_factors and mul_eq_zero to get
two cases. Backwards, check each proposed root in the equation.
-/

theorem cap_roots (x : ℝ) : x^2 - 2 * x - 8 = 0 ↔ x = sorry ∨ x = sorry := by
  sorry

/-!
### 4. Complete the square (core)

Find the shift and the remaining constant. Expand your expression on paper first.
-/

theorem cap_square (x : ℝ) : x^2 - 2 * x - 8 = (x - sorry)^2 + sorry := by
  sorry

/-!
### 5. Locate the least value (core)

Write and prove both claims. Give a lower bound valid at every input and an input attaining
it. Use sq_nonneg on the square from exercise 4.
-/

theorem cap_lower (x : ℝ) : sorry ≤ x^2 - 2 * x - 8 := by
  sorry

-- Write an example showing that your lower bound is attained.

/-!
### 6. Check independently with the formula (core)

Use quadratic_eq_zero_iff, which takes a nonzero leading coefficient, a witness whose square
equals the discriminant, and the input x. Compute the witness; obtain the root pair by this
second route.
-/

theorem cap_formula (x : ℝ) : x^2 - 2 * x - 8 = 0 ↔ x = sorry ∨ x = sorry := by
  sorry

/-!
### 7. Compare two intervals (core)

For the capstone quadratic, subtract the outputs at a and b and factor the difference. Fill
the average rate into the theorem. Use sub_ne_zero.mpr (Ne.symm hab) for the denominator.
Choose two intervals and use your formula to calculate both rates. Which endpoints did you
keep or change? Compare the formula with the one for the course quadratic from the reading.
-/

theorem cap_rate (a b : ℝ) (hab : a ≠ b) :
    ((b^2 - 2 * b - 8) - (a^2 - 2 * a - 8)) / (b - a) = sorry := by
  sorry

/-!
### 8. Write the account (core)

Write a short account for someone who has only seen your table. Explain what you guessed, how
you obtained all the roots, where the lower bound comes from and why the interval matters.
Compare with the workbook rubric after writing.
-/

-- Write your account in the notebook, then compare with the rubric.

end Lab44
