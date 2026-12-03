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
  sorry

/-! ## Prove -/

/-!
### 2. Compare a product with a sum (core)

The square has been chosen for you. Use sq_nonneg on its whole base, then use the new fact to
finish.
-/

theorem twice_product (a b : ℝ) : 2 * a * b ≤ a^2 + b^2 := by
  have h : 0 ≤ (a - b)^2 := by
    sorry
  sorry

/-!
### 3. The square centred at three (core)

The difference between the expression and 4 is (x - 3)². Write the missing line that makes
this square available to the last step.
-/

theorem at_least_four (x : ℝ) : 4 ≤ x^2 - 6 * x + 13 := by
  have hs : 0 ≤ (x - 3)^2 := by sorry
  linarith

/-!
### 4. The square centred at minus one (core)

The square to use is (x + 1)². Work out the best possible lower bound for x² + 2x - 4, write
it in the statement and prove it.
-/

theorem near_minus_one (x : ℝ) : (sorry : ℝ) ≤ x^2 + 2 * x - 4 := by
  sorry

/-!
### 5. Find your own square (core)

Choose a square whose expansion has middle term -8x and leading term x². Work out the least
value of x² - 8x + 19. Supply the bound and its proof.
-/

theorem hidden_square (x : ℝ) : (sorry : ℝ) ≤ x^2 - 8 * x + 19 := by
  sorry

/-!
### 6. Convince a reader (core)

Keep Lean closed for this exercise. In three or four sentences explain your answer to exercise
5, identify a value that attains it, and explain why a greater lower bound would fail. Compare
with the rubric on the page.
-/


/-! ## Stretch -/

/-!
### 7. Two squares carry the bound (stretch)

Find a square for the terms involving a and a second for those involving b. Add both
nonnegativity facts to the proof before calling linarith.
-/

theorem two_square_bound (a b : ℝ) : 2 * a + 2 * b - 2 ≤ a^2 + b^2 := by
  sorry

end Lab23
