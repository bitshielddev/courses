module

public import Mathlib

/-!
# Lab 02 · Expressions that are always equal

Part A computes, Part B proves, Part C is a stretch. Check the file from the `maths_workbook`
folder with

    lake lean Lab02.lean

You are done when it prints the results of the `#eval` lines and no errors, and any warning
about `sorry` is in Part C, the stretch, which you may leave for later.
-/

public section

namespace Lab02

/-! ## Part A · Compute

### 1. A table, and a pattern (warm-up)

Each number below is a product of four whole numbers in a row, plus 1. Run the line and copy the
results into the notebook. Then look at them hard: what kind of number is each one? Write each as
something squared, and guess a rule for the thing being squared. Exercise 6 proves your rule. -/

#eval [1 * 2 * 3 * 4 + 1, 2 * 3 * 4 * 5 + 1, 3 * 4 * 5 * 6 + 1, 4 * 5 * 6 * 7 + 1,
  5 * 6 * 7 * 8 + 1]

/-! ## Part B · Prove

### 2. Near a square (warm-up)

49 × 51 is one less than 50², which makes it easy to work out in your head. The `#eval` line
checks one case. Prove the identity behind it for every real number. -/

#eval (49 * 51, 50^2 - 1)

theorem near_square (n : ℝ) : (n - 1) * (n + 1) = n^2 - 1 := by
  --! begin solution
  ring
  --! end solution

/-! ### 3. A sum and a difference (warm-up) -/

theorem sum_and_difference (a b : ℝ) : (a + b)^2 - (a - b)^2 = 4 * a * b := by
  --! begin solution
  ring
  --! end solution

/-! ### 4. Three terms (core)

The square of a sum of three terms has six terms. Three are written for you; replace the `sorry`
in the statement with the rest, then prove it. Cut a square of side a + b + c into nine pieces,
or let `ring`'s leftover goal tell you what is missing. -/

--! begin solution
theorem square_of_three (a b c : ℝ) :
    (a + b + c)^2 = a^2 + b^2 + c^2 + 2 * a * b + 2 * b * c + 2 * a * c := by
  ring
--! starter
--! | theorem square_of_three (a b c : ℝ) :
--! |     (a + b + c)^2 = a^2 + b^2 + c^2 + sorry := by
--! |   sorry
--! end solution

/-! ### 5. Sums of two squares (core)

5 = 1² + 2² and 13 = 2² + 3², and their product 65 is again a sum of two squares, 4² + 7². This
identity says why: a product of two sums of two squares is always a sum of two squares. The first
square on the right is given. Find the second, using the case below as a clue. -/

#eval ((1^2 + 2^2) * (2^2 + 3^2), 4^2 + 7^2)

--! begin solution
theorem two_squares (a b c d : ℝ) :
    (a^2 + b^2) * (c^2 + d^2) = (a * c - b * d)^2 + (a * d + b * c)^2 := by
  ring
--! starter
--! | theorem two_squares (a b c d : ℝ) :
--! |     (a^2 + b^2) * (c^2 + d^2) = (a * c - b * d)^2 + (sorry)^2 := by
--! |   sorry
--! end solution

/-! ### 6. Four in a row (core)

Back to the table in Part A. Replace the `sorry` in the statement with your rule, an expression
in `n`, and prove that it works for every real number, not just the five you computed. -/

--! begin solution
theorem four_in_a_row (n : ℝ) :
    n * (n + 1) * (n + 2) * (n + 3) + 1 = (n^2 + 3 * n + 1)^2 := by
  ring
--! starter
--! | theorem four_in_a_row (n : ℝ) :
--! |     n * (n + 1) * (n + 2) * (n + 3) + 1 = (sorry)^2 := by
--! |   sorry
--! end solution

/-! ### 7. Refute, repair, prove: the cube of a sum (core)

A claim people make: (a + b)³ = a³ + b³. It is stated over ℚ, so that `plausible` can test it.
Replace `sorry` with `plausible`, check the file, and record the counterexample in the notebook.
Then repair the claim: correct the right-hand side, change ℚ to ℝ, because the claim is about
every real number, and prove it. -/

--! begin solution
theorem cube_of_sum (a b : ℝ) : (a + b)^3 = a^3 + 3 * a^2 * b + 3 * a * b^2 + b^3 := by
  ring
--! starter
--! | theorem cube_of_sum (a b : ℚ) : (a + b)^3 = a^3 + b^3 := by
--! |   sorry
--! end solution

/-! ### 8. Refute, repair, prove: the square of a difference (core)

The same three steps for (a − b)² = a² − b². -/

--! begin solution
theorem square_of_difference (a b : ℝ) : (a - b)^2 = a^2 - 2 * a * b + b^2 := by
  ring
--! starter
--! | theorem square_of_difference (a b : ℚ) : (a - b)^2 = a^2 - b^2 := by
--! |   sorry
--! end solution

/-! ### 9. When the proof needs a fact (core)

If a + b = 5 and ab = 3, then a² + b² = 19, and you never need to find a or b. `sum_of_squares`
writes a² + b² in terms of a + b and ab, and the first line of the proof rewrites with it. Put the
cursor after that line and read the goal. Then rewrite with the two hypotheses, and finish the
arithmetic. -/

theorem sum_of_squares (a b : ℝ) : a^2 + b^2 = (a + b)^2 - 2 * (a * b) := by
  ring

theorem nineteen (a b : ℝ) (hs : a + b = 5) (hp : a * b = 3) : a^2 + b^2 = 19 := by
  rw [sum_of_squares]
  --! begin solution
  rw [hs, hp]
  norm_num
  --! end solution

/-! ## Part C · Stretch

### 10. Factor x⁴ + 4

x⁴ + 4 is a product of two quadratics. At x = 3 it is 85 = 17 × 5, and at x = 5 it is
629 = 37 × 17, as the `#eval` line shows. Find the two quadratics and prove it. -/

#eval [(3^4 + 4, 17 * 5), (5^4 + 4, 37 * 17)]

--! begin solution
theorem fourth_power_plus_four (x : ℝ) :
    x^4 + 4 = (x^2 + 2 * x + 2) * (x^2 - 2 * x + 2) := by
  ring
--! starter
--! | theorem fourth_power_plus_four (x : ℝ) :
--! |     x^4 + 4 = (sorry) * (sorry) := by
--! |   sorry
--! end solution

end Lab02
