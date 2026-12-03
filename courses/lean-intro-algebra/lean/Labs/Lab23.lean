module

public import Mathlib

/-!
# Lab 23 · An inequality from a square

Open the lab in your maths_workbook project. From the project folder, run

    lake lean Lab23.lean

Finish the core and warm-up exercises and record the requested evidence in the notebook.
The finished file has no errors. Any remaining hole warnings must be in the optional Stretch.
-/

public section

namespace Lab23

/-! ## Again · from lesson 22 -/

/-!
### 1. A positive start (warm-up)

Give a sign proof for a square with a strictly positive offset.
-/

theorem positive_start (x : ℝ) : 0 < (x + 2)^2 + 3 := by
  --! begin solution
  positivity
  --! end solution

/-! ## Prove -/

/-!
### 2. Compare a product with a sum (core)

The square has been chosen for you. Use sq_nonneg on its whole base, then use the new fact to
finish.
-/

theorem twice_product (a b : ℝ) : 2 * a * b ≤ a^2 + b^2 := by
  have h : 0 ≤ (a - b)^2 := by
    --! begin solution
    exact sq_nonneg (a - b)
    --! end solution
  --! begin solution
  linarith
  --! end solution

/-!
### 3. The square centred at three (core)

The difference between the expression and 4 is (x - 3)². Write the missing line that makes
this square available to the last step.
-/

theorem at_least_four (x : ℝ) : 4 ≤ x^2 - 6 * x + 13 := by
  --! begin solution
  have hs : 0 ≤ (x - 3)^2 := sq_nonneg (x - 3)
  --! starter
  --! | have hs : 0 ≤ (x - 3)^2 := by sorry
  --! end solution
  linarith

/-!
### 4. The square centred at minus one (core)

The square to use is (x + 1)². Work out the best possible lower bound for x² + 2x - 4, write
it in the statement and prove it.
-/

--! begin solution
theorem near_minus_one (x : ℝ) : -5 ≤ x^2 + 2 * x - 4 := by
  have hs : 0 ≤ (x + 1)^2 := sq_nonneg (x + 1)
  linarith
--! starter
--! | theorem near_minus_one (x : ℝ) : (sorry : ℝ) ≤ x^2 + 2 * x - 4 := by
--! |   sorry
--! end solution

/-!
### 5. Find your own square (core)

Choose a square whose expansion has middle term -8x and leading term x². Work out the least
value of x² - 8x + 19. Supply the bound and its proof.
-/

--! begin solution
theorem hidden_square (x : ℝ) : 3 ≤ x^2 - 8 * x + 19 := by
  have hs : 0 ≤ (x - 4)^2 := sq_nonneg (x - 4)
  linarith
--! starter
--! | theorem hidden_square (x : ℝ) : (sorry : ℝ) ≤ x^2 - 8 * x + 19 := by
--! |   sorry
--! end solution

/-!
### 6. Convince a reader (core)

Keep Lean closed for this exercise. In three or four sentences explain your answer to exercise
5, identify a value that attains it, and explain why a greater lower bound would fail. Compare
with the rubric on the page.
-/

--! begin solution
-- Expanding (x − 4)² gives x² − 8x + 16. The expression is this square plus 3, so every value
-- is at least 3. At x = 4 the square is zero and the expression is exactly 3. Any proposed
-- larger lower bound fails at 4.
--! starter
--! end solution

/-! ## Stretch -/

/-!
### 7. Two squares carry the bound (stretch)

Find a square for the terms involving a and a second for those involving b. Add both
nonnegativity facts to the proof before calling linarith.
-/

theorem two_square_bound (a b : ℝ) : 2 * a + 2 * b - 2 ≤ a^2 + b^2 := by
  --! begin solution
  have ha : 0 ≤ (a - 1)^2 := sq_nonneg (a - 1)
  have hb : 0 ≤ (b - 1)^2 := sq_nonneg (b - 1)
  linarith
  --! end solution

end Lab23
