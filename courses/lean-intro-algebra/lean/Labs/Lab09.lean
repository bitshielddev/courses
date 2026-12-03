module

public import Mathlib

/-!
# Lab 09 · Expanding brackets

Four sections: Again, Compute, Prove and Stretch. Check the file from the `maths_workbook` folder
with

    lake lean Lab09.lean

You are done when it prints the result of the `#eval` line and no errors, and any warning about
`sorry` is in the Stretch section, which you may leave for later.
-/

public section

namespace Lab09

/-! ## Again · from lesson 8

### 1. Three of a kind (warm-up)

An identity from the last lesson's kind: true for every real number, and one `ring` proves it. -/

theorem three_of_a_kind (x : ℝ) : x + x + x = 3 * x := by
  --! begin solution
  ring
  --! end solution

/-! ## Compute

### 2. A table for a sum times a difference (warm-up)

Each inner list holds the two sides of (a + b)(a − b) = a² − b² for one pair of numbers. Predict
the four lists and write them in the notebook. Then check the file and compare. -/

#eval [[(5 + 3 : ℚ) * (5 - 3), 5^2 - 3^2],
  [(10 + 1 : ℚ) * (10 - 1), 10^2 - 1^2],
  [(1 / 2 + 1 / 3 : ℚ) * (1 / 2 - 1 / 3), (1 / 2)^2 - (1 / 3)^2],
  [(2 + 7 : ℚ) * (2 - 7), 2^2 - 7^2]]

/-! ## Prove

In exercises 3 to 6, expand the product on paper first. Then replace each `sorry` in the
statement with what you found, and replace the last `sorry` with the proof. If Lean reports
`unsolved goals`, your expansion is not equal to the product: compare the two sides of the goal
it shows, and correct the statement, not the proof.

### 3. Two brackets (warm-up)

Four products, and two of them are like terms. Fill in the two numbers. -/

--! begin solution
theorem two_brackets_again (x : ℝ) : (x + 1) * (x + 4) = x^2 + 5 * x + 4 := by
  ring
--! starter
--! | theorem two_brackets_again (x : ℝ) : (x + 1) * (x + 4) = x^2 + sorry * x + sorry := by
--! |   sorry
--! end solution

/-! ### 4. A square (warm-up)

Use the square of a sum, with 5 in place of b. -/

--! begin solution
theorem a_square (x : ℝ) : (x + 5)^2 = x^2 + 10 * x + 25 := by
  ring
--! starter
--! | theorem a_square (x : ℝ) : (x + 5)^2 = x^2 + sorry * x + sorry := by
--! |   sorry
--! end solution

/-! ### 5. A coefficient and a minus sign (core)

Write the whole right-hand side: a multiple of x², a multiple of x and a number. Keep the paper
working, because exercise 7 asks for it. -/

--! begin solution
theorem with_a_minus (x : ℝ) : (2 * x + 3) * (x - 4) = 2 * x^2 - 5 * x - 12 := by
  ring
--! starter
--! | theorem with_a_minus (x : ℝ) : (2 * x + 3) * (x - 4) = sorry := by
--! |   sorry
--! end solution

/-! ### 6. The square of a difference (core)

Use the square of a difference, with 3x in place of a and 2 in place of b. -/

--! begin solution
theorem square_with_a_minus (x : ℝ) : (3 * x - 2)^2 = 9 * x^2 - 12 * x + 4 := by
  ring
--! starter
--! | theorem square_with_a_minus (x : ℝ) : (3 * x - 2)^2 = sorry := by
--! |   sorry
--! end solution

/-! ### 7. Say why (core)

Nothing to prove here. In the notebook, write out your paper expansion of exercise 5, one step a
line, with the reason for each step: which law you used, or which like terms you collected. Then
open the rubric on the lab page and compare. -/

/-! ## Stretch

### 8. The cube of a sum

(a + b)³ is (a + b) times (a + b)². Expand the square first, then multiply by a + b: six products,
which collect into four terms. Write them in place of the `sorry` in the statement, and prove
it. -/

--! begin solution
theorem cube_of_sum (a b : ℝ) : (a + b)^3 = a^3 + 3 * a^2 * b + 3 * a * b^2 + b^3 := by
  ring
--! starter
--! | theorem cube_of_sum (a b : ℝ) : (a + b)^3 = sorry := by
--! |   sorry
--! end solution

end Lab09
