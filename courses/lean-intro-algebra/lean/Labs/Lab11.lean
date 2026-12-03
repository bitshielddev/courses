module

public import Mathlib

/-!
# Lab 11 · Tests are not proofs

Two sections: Again and Prove. Check the file from the `maths_workbook` folder with

    lake lean Lab11.lean

You are done when it prints nothing at all: no errors, and no warning about `sorry`. This lab has
no Stretch section.
-/

public section

namespace Lab11

/-! ## Again · from lesson 10

In exercises 1 and 2, find the factors on paper first. Then replace each `sorry` in the statement
with a number, and replace the last `sorry` with the proof.

### 1. A difference of two squares (warm-up)

49 is a square. Fill in the two numbers. -/

--! begin solution
theorem two_squares_again (x : ℝ) : x^2 - 49 = (x - 7) * (x + 7) := by
  ring
--! starter
--! | theorem two_squares_again (x : ℝ) : x^2 - 49 = (x - sorry) * (x + sorry) := by
--! |   sorry
--! end solution

/-!
### 2. A quadratic as a product (warm-up)

Two numbers with sum 9 and product 20. Both brackets subtract, because the product is positive
and the multiple of x is negative. -/

--! begin solution
theorem two_numbers (x : ℝ) : x^2 - 9 * x + 20 = (x - 4) * (x - 5) := by
  ring
--! starter
--! | theorem two_numbers (x : ℝ) : x^2 - 9 * x + 20 = (x - sorry) * (x - sorry) := by
--! |   sorry
--! end solution

/-! ## Prove

Exercises 3 to 5 are three claims, and you are not told which of them are true. Each is stated
over ℚ, so that `plausible` can test it. For each one:

1. Replace `sorry` with `plausible` and check the file.
2. If it reports a counterexample, the claim is false. Write the counterexample in the notebook,
   work out both sides at those values by hand, and correct the right-hand side of the claim.
3. Change ℚ to ℝ, because the claim is about every real number, and replace `plausible` with
   `ring`.

A report of `Unable to find a counter-example` is evidence and not a proof: step 3 is still to
do. `plausible` writes a fraction such as −1/2 as `(-1 : Rat)/2`.

### 3. A sum and a difference (core) -/

--! begin solution
theorem sum_and_difference (a b : ℝ) : (a + b)^2 - (a - b)^2 = 4 * a * b := by
  ring
--! starter
--! | theorem sum_and_difference (a b : ℚ) : (a + b)^2 - (a - b)^2 = 4 * a * b := by
--! |   sorry
--! end solution

/-!
### 4. The square of a double (core) -/

--! begin solution
theorem square_of_double (x : ℝ) : (2 * x)^2 = 4 * x^2 := by
  ring
--! starter
--! | theorem square_of_double (x : ℚ) : (2 * x)^2 = 2 * x^2 := by
--! |   sorry
--! end solution

/-!
### 5. A cube, plus one (core) -/

--! begin solution
theorem cube_plus_one (x : ℝ) : (x + 1) * (x^2 - x + 1) = x^3 + 1 := by
  ring
--! starter
--! | theorem cube_plus_one (x : ℚ) : (x + 1) * (x^2 - x + 1) = x^3 + 1 := by
--! |   sorry
--! end solution

/-! Exercises 6 and 7 are false as written, and this time you are told so. Refute each one with
`plausible` and write the counterexample in the notebook. Then change ℚ to ℝ and `plausible` to
`ring`, and read the goal that `ring` leaves: its left side is the true expansion, and its right
side is the claim. Add what the claim is missing, and prove the repaired claim.

### 6. Refute, repair, prove: the square of a difference (core) -/

--! begin solution
theorem square_of_difference (a b : ℝ) : (a - b)^2 = a^2 - 2 * a * b + b^2 := by
  ring
--! starter
--! | theorem square_of_difference (a b : ℚ) : (a - b)^2 = a^2 - b^2 := by
--! |   sorry
--! end solution

/-!
### 7. Refute, repair, prove: the square of three terms (core)

The slip of this lesson, with one more letter. -/

--! begin solution
theorem square_of_three (a b c : ℝ) :
    (a + b + c)^2 = a^2 + b^2 + c^2 + 2 * a * b + 2 * a * c + 2 * b * c := by
  ring
--! starter
--! | theorem square_of_three (a b c : ℚ) : (a + b + c)^2 = a^2 + b^2 + c^2 := by
--! |   sorry
--! end solution

end Lab11
