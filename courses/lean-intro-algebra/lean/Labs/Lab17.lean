module

public import Mathlib

/-!
# Lab 17 · If and only if

Two sections: Again and Prove. Check the file from the `maths_workbook` folder with

    lake lean Lab17.lean

You are done when it prints the result of the `#eval` line, no errors and no warning about
`sorry`.
-/

public section

namespace Lab17

/-! ## Again · from lesson 16

### 1. 3 is a solution (warm-up)

Check the answer: substitute, then do the arithmetic. -/

theorem three_works (x : ℝ) (h : x = 3) : 4 * x - 5 = 7 := by
  --! begin solution
  rw [h]
  norm_num
  --! end solution

/-!
### 2. Any solution is 3 (warm-up)

The other direction, for the same equation. -/

theorem only_three (x : ℝ) (h : 4 * x - 5 = 7) : x = 3 := by
  --! begin solution
  linarith
  --! end solution

/-! ## Prove

### 3. Both at once (warm-up)

Exercises 1 and 2 as one statement. The proof is written except for one line. The first bullet has
introduced its hypothesis, and needs the command that gets from it to the goal. -/

theorem exactly_three (x : ℝ) : 4 * x - 5 = 7 ↔ x = 3 := by
  constructor
  · intro h
    --! begin solution
    linarith
    --! end solution
  · intro h
    rw [h]
    norm_num

/-!
### 4. Two bullets to fill (core)

`constructor` has split the statement into its two directions. In each bullet, replace the `sorry`
with `intro h` and then the proof of that direction. Put the cursor at the end of each line as you
go, and read the goal panel. -/

theorem exactly_minus_two (x : ℝ) : 5 - 3 * x = 11 ↔ x = -2 := by
  constructor
  --! begin solution
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num
  --! starter
  --! | · sorry
  --! | · sorry
  --! end solution

/-!
### 5. Find the answer first (core)

Solve 3(x − 1) = x + 5 on paper. Replace the `sorry` in the statement with your answer, and then
write the whole proof. If the second direction fails, put your answer into both sides by hand.
If the numbers differ, correct your answer. If they agree, inspect the goal after the rewrite. -/

--! begin solution
theorem find_the_answer (x : ℝ) : 3 * (x - 1) = x + 5 ↔ x = 4 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num
--! starter
--! | theorem find_the_answer (x : ℝ) : 3 * (x - 1) = x + 5 ↔ x = sorry := by
--! |   sorry
--! end solution

/-!
### 6. A false statement to repair (core)

The statement below is false, because one of its two directions fails. Do not try to prove it as
it stands. The `#eval` line computes two squares. Run it, and write in the notebook the number
that shows which direction fails.

Then repair the statement: keep the direction that holds, as a claim with its hypothesis in
brackets before the colon, and prove it. -/

#eval [(3 : ℚ)^2, (-3)^2]

--! begin solution
theorem the_direction_that_holds (x : ℝ) (h : x = 3) : x^2 = 9 := by
  rw [h]
  norm_num
--! starter
--! | theorem the_direction_that_holds (x : ℝ) : x^2 = 9 ↔ x = 3 := by
--! |   sorry
--! end solution

end Lab17
