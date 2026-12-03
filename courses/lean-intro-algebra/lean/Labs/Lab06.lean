module

public import Mathlib

/-!
# Lab 06 · The numbers the maths is about

Three sections: Again, Prove and Stretch. Check the file from the `maths_workbook` folder with

    lake lean Lab06.lean

You are done when it prints the results of the three `#eval` lines and no errors, and any warning
about `sorry` is in the Stretch section, which you may leave for later.
-/

public section

namespace Lab06

/-! ## Again · from lesson 5

### 1. Divide, then multiply back (core)

Six divided by four, then multiplied by four, is six again. Judge the claim as lesson 5 did:
replace `sorry` with `norm_num`, read what Lean reports, and add an `#eval` line for the left
side. Then repair the statement so that it says what the sentence means, and prove it. -/

--! begin solution
example : (6 : ℚ) / 4 * 4 = 6 := by
  norm_num
--! starter
--! | example : (6 : ℤ) / 4 * 4 = 6 := by
--! |   sorry
--! end solution

/-! ## Prove

Run on ℚ, prove on ℝ. Each of exercises 2 to 4 has an `#eval` line, which computes in ℚ, and
under it the same fact as a claim about real numbers.

### 2. A sum (warm-up)

Check the file and read the result of the `#eval` line. It is the right-hand side of the claim.
Then prove the claim. -/

#eval (3 / 4 + 1 / 6 : ℚ)

example : (3 / 4 + 1 / 6 : ℝ) = 11 / 12 := by
  --! begin solution
  norm_num
  --! end solution

/-!
### 3. A product (warm-up)

The same again: the result in ℚ, then the proof in ℝ. -/

#eval (2 / 3 * (3 / 8) : ℚ)

example : (2 / 3 * (3 / 8) : ℝ) = 1 / 4 := by
  --! begin solution
  norm_num
  --! end solution

/-!
### 4. From a result to a claim about real numbers (core)

This time the claim has no right-hand side. Predict the result of the `#eval` line, then run it.
Write the value in place of the first `sorry`, and prove the claim. -/

#eval ((1 / 2 - 1 / 3) / (1 / 4) : ℚ)

--! begin solution
example : ((1 / 2 - 1 / 3) / (1 / 4) : ℝ) = 2 / 3 := by
  norm_num
--! starter
--! | example : ((1 / 2 - 1 / 3) / (1 / 4) : ℝ) = sorry := by
--! |   sorry
--! end solution

/-!
### 5. The rule, in your own words (core)

Nothing to prove here. In the notebook, write two or three sentences on the course's rule: what
you run, in which type, and why; what you prove, about which type, and why; and what a `Float` is
for. Then open the rubric on the lab page and compare. -/

/-! ## Stretch

### 6. True in ℝ, false in ℕ

A third of one, taken three times, is one. That is true of real numbers, and false as this claim
is written. Change the type so that the claim is about real numbers, and prove it. Then add a
second `example` that keeps the type ℕ and says what the left side really is there, and prove
that too. -/

--! begin solution
example : (1 : ℝ) / 3 * 3 = 1 := by
  norm_num

example : (1 : ℕ) / 3 * 3 = 0 := by
  norm_num
--! starter
--! | example : (1 : ℕ) / 3 * 3 = 1 := by
--! |   sorry
--! end solution

end Lab06
