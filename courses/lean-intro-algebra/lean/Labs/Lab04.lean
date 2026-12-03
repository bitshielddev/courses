module

public import Mathlib

/-!
# Lab 04 · From a result to a claim

Three sections: Again, Prove and Stretch. Check the file from the `maths_workbook` folder with

    lake lean Lab04.lean

You are done when it prints the results of the seven `#eval` lines and no errors, and any warning
about `sorry` is in the Stretch section, which you may leave for later.
-/

public section

namespace Lab04

/-! ## Again · from lesson 3

### 1. One division, three types (warm-up)

The same expression, `15 / 6`, in ℕ, ℤ and ℚ. Predict the three results and write them in the
notebook. Then check the file and compare. -/

#eval (15 / 6 : ℕ)
#eval (15 / 6 : ℤ)
#eval (15 / 6 : ℚ)

/-!
### 2. Below zero, three types (warm-up)

`(2 - 9) / 3` is a subtraction that goes below zero, followed by a division. Work from the inside
out: the bracket first, in the type the line names, then the division. Predict the three results,
then compare. -/

#eval ((2 - 9) / 3 : ℕ)
#eval ((2 - 9) / 3 : ℤ)
#eval ((2 - 9) / 3 : ℚ)

/-! ## Prove

Each `sorry` is a hole for you to fill. Lean accepts it, and warns that the declaration uses
`sorry` until you replace it with a proof.

### 3. A sum of fractions (warm-up)

Replace `sorry` with the proof command for facts about particular numbers. -/

example : (1 / 2 + 1 / 3 : ℚ) = 5 / 6 := by
  --! begin solution
  norm_num
  --! end solution

/-!
### 4. A difference (warm-up)

The same again. Over a common denominator this is 9/12 − 2/12. -/

example : (3 / 4 - 1 / 6 : ℚ) = 7 / 12 := by
  --! begin solution
  norm_num
  --! end solution

/-!
### 5. From a result to a claim (core)

The `#eval` line prints a result. Turn it into a claim: replace the `sorry` in the statement with
the value Lean printed, and then replace the second `sorry` with the proof. -/

#eval (2 / 3 * (9 / 4) : ℚ)

--! begin solution
example : (2 / 3 * (9 / 4) : ℚ) = 3 / 2 := by
  norm_num
--! starter
--! | example : (2 / 3 * (9 / 4) : ℚ) = sorry := by
--! |   sorry
--! end solution

/-!
### 6. A claim about integers (core)

There is no `#eval` line this time. Use lesson 3's rule for division in ℤ to predict the value of
the left side, write it in place of the first `sorry`, and prove the claim. If Lean does not
accept the proof, add an `#eval` line of your own for the left side and compare. -/

--! begin solution
example : (-9 : ℤ) / 4 = -3 := by
  norm_num
--! starter
--! | example : (-9 : ℤ) / 4 = sorry := by
--! |   sorry
--! end solution

/-! ## Stretch

### 7. Which is smaller?

One of the fractions 5/8 and 7/11 is smaller than the other. Replace the two `sorry`s in the
statement, so that it puts the smaller one on the left of the `<`, and prove it. An `#eval` of
the difference between them will tell you which way round they go. -/

--! begin solution
example : (5 : ℚ) / 8 < 7 / 11 := by
  norm_num
--! starter
--! | example : (sorry : ℚ) < sorry := by
--! |   sorry
--! end solution

end Lab04
