module

public import Mathlib

/-!
# Lab 05 · When the claim is false

Three sections: Again, Prove and Stretch. Check the file from the `maths_workbook` folder with

    lake lean Lab05.lean

You are done when it reports no errors, and any warning about `sorry` is in the Stretch section,
which you may leave for later. The file has no `#eval` lines of its own. The ones you add while
you work will print their results, and you may leave them in.
-/

public section

namespace Lab05

/-! ## Again · from lesson 4

### 1. A sum of fractions (warm-up)

A true claim about particular numbers. Replace `sorry` with the proof. -/

example : (2 / 3 + 1 / 4 : ℚ) = 11 / 12 := by
  --! begin solution
  norm_num
  --! end solution

/-!
### 2. A comparison (warm-up)

Over a common denominator these are 9/15 and 10/15. -/

example : (3 : ℚ) / 5 < 2 / 3 := by
  --! begin solution
  norm_num
  --! end solution

/-! ## Prove

Three claims to judge. At least one is true as it is written, and at least one is false. For each
one, replace `sorry` with `norm_num`.

* If Lean says nothing, the claim is true, and you have proved it.
* If Lean reports `unsolved goals` and `⊢ False`, the claim is false as written. Add an `#eval`
  line for its left side to see what it really is. Then repair the statement, so that it says
  what the exercise's sentence means, and prove the repaired claim.

### 3. A quarter and three fifths (core)

Someone has added a quarter and three fifths, and says the result is four ninths. -/

--! begin solution
example : (1 / 4 + 3 / 5 : ℚ) = 17 / 20 := by
  norm_num
--! starter
--! | example : (1 / 4 + 3 / 5 : ℚ) = 4 / 9 := by
--! |   sorry
--! end solution

/-!
### 4. Bags of four (core)

Nine apples are packed into bags of four, and only full bags count. The full bags are then
emptied out again. The claim is about natural numbers, and says how many apples come out. -/

example : (9 : ℕ) / 4 * 4 = 8 := by
  --! begin solution
  norm_num
  --! end solution

/-!
### 5. Two halves (core)

Two halves make a whole. -/

--! begin solution
example : (1 : ℚ) / 2 + 1 / 2 = 1 := by
  norm_num
--! starter
--! | example : (1 : ℕ) / 2 + 1 / 2 = 1 := by
--! |   sorry
--! end solution

/-! ## Stretch

### 6. A temperature

It is 2 degrees. The temperature falls by 3 degrees and then rises by 1, and now it is 0 degrees.
That is true of temperatures, and false as this claim is written. Repair it twice, as two
separate claims. First change the type, so that the claim says what the sentence means, and prove
it. Then add a second `example` that keeps the type ℕ and says what the left side really is
there, and prove that too. -/

--! begin solution
example : (2 : ℤ) - 3 + 1 = 0 := by
  norm_num

example : (2 : ℕ) - 3 + 1 = 1 := by
  norm_num
--! starter
--! | example : (2 : ℕ) - 3 + 1 = 0 := by
--! |   sorry
--! end solution

end Lab05
