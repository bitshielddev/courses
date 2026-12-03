module

public import Mathlib

/-!
# Lab 10 · Factoring: expanding in reverse

Three sections: Again, Prove and Stretch. Check the file from the `maths_workbook` folder with

    lake lean Lab10.lean

You are done when it prints no errors, and any warning about `sorry` is in the Stretch section,
which you may leave for later. This lab has no `#eval` lines, so a finished file prints nothing
at all.
-/

public section

namespace Lab10

/-! ## Again · from lesson 9

Two products to expand, as in lab 9. Write the four products on paper, collect them, and replace
each `sorry` in the statement with a number. Then replace the last `sorry` with the proof.

### 1. Two plus signs (warm-up) -/

--! begin solution
theorem expand_plus (x : ℝ) : (x + 3) * (x + 5) = x^2 + 8 * x + 15 := by
  ring
--! starter
--! | theorem expand_plus (x : ℝ) : (x + 3) * (x + 5) = x^2 + sorry * x + sorry := by
--! |   sorry
--! end solution

/-!
### 2. Two minus signs (warm-up)

Look at what the two numbers you fill in have to do with 2 and 5. -/

--! begin solution
theorem expand_minus (x : ℝ) : (x - 2) * (x - 5) = x^2 - 7 * x + 10 := by
  ring
--! starter
--! | theorem expand_minus (x : ℝ) : (x - 2) * (x - 5) = x^2 - sorry * x + sorry := by
--! |   sorry
--! end solution

/-! ## Prove

In every exercise from here on, the factors are yours to find. Factor on paper first. Then
replace each `sorry` in the statement with what you found, and replace the last `sorry` with the
proof. If Lean reports `unsolved goals`, the goal it shows has the sum on the left and the true
expansion of your guess on the right. Compare them term by term, and correct the statement, not
the proof.

### 3. A common factor (warm-up)

Which number divides both 4 and 12? Take the largest. -/

--! begin solution
theorem common_number (x : ℝ) : 4 * x + 12 = 4 * (x + 3) := by
  ring
--! starter
--! | theorem common_number (x : ℝ) : 4 * x + 12 = sorry * (x + 3) := by
--! |   sorry
--! end solution

/-!
### 4. A letter as the common factor (warm-up)

Both terms have an x in them. Write what is left inside the bracket. -/

--! begin solution
theorem common_x (x : ℝ) : x^2 - 7 * x = x * (x - 7) := by
  ring
--! starter
--! | theorem common_x (x : ℝ) : x^2 - 7 * x = x * (sorry) := by
--! |   sorry
--! end solution

/-!
### 5. A difference of two squares (core)

Both terms are squares: say what each is the square of. Then write the right-hand side as a
product of two brackets. -/

--! begin solution
theorem two_squares (x : ℝ) : 9 * x^2 - 16 = (3 * x - 4) * (3 * x + 4) := by
  ring
--! starter
--! | theorem two_squares (x : ℝ) : 9 * x^2 - 16 = sorry := by
--! |   sorry
--! end solution

/-!
### 6. A quadratic, all plus signs (core)

Find two numbers with sum 7 and product 10. List the pairs of whole numbers whose product is 10
in the notebook, with the sum of each pair. Then write the right-hand side as a product of two
brackets. -/

--! begin solution
theorem quadratic_plus (x : ℝ) : x^2 + 7 * x + 10 = (x + 2) * (x + 5) := by
  ring
--! starter
--! | theorem quadratic_plus (x : ℝ) : x^2 + 7 * x + 10 = sorry := by
--! |   sorry
--! end solution

/-!
### 7. A quadratic with a negative product (core)

Now the sum is −2 and the product is −8. A negative product means the two numbers have opposite
signs. List the pairs in the notebook again, and write the right-hand side as a product of two
brackets. -/

--! begin solution
theorem quadratic_mixed (x : ℝ) : x^2 - 2 * x - 8 = (x + 2) * (x - 4) := by
  ring
--! starter
--! | theorem quadratic_mixed (x : ℝ) : x^2 - 2 * x - 8 = sorry := by
--! |   sorry
--! end solution

/-! ## Stretch

### 8. A fourth power

x⁴ is the square of x², so x⁴ − 1 is a difference of two squares. Factor it, and then look at the
two factors you get: one of them is a difference of two squares as well. Write the right-hand
side as a product of three brackets. -/

--! begin solution
theorem fourth_power (x : ℝ) : x^4 - 1 = (x - 1) * (x + 1) * (x^2 + 1) := by
  ring
--! starter
--! | theorem fourth_power (x : ℝ) : x^4 - 1 = sorry := by
--! |   sorry
--! end solution

end Lab10
