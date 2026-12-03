module

public import Mathlib

/-!
# Lab 12 · Your turn: find an identity

Four sections: Again, Compute, Prove and Stretch. Check the file from the `maths_workbook`
folder with

    lake lean Lab12.lean

You are done when it prints the results of your `#eval` lines and no errors, and any warning
about `sorry` is in the Stretch section, which you may leave for later.
-/

public section

namespace Lab12

/-! ## Again · from lesson 11

### 1. The table (core)

In lab 11, one pair of inputs was enough to refute a claim. If six rows fit your guess today,
what will you have: evidence, a counterexample or a proof? Record your answer with your table.

`squareGap n` is the change in the square when the input increases from n to n + 1.
Under it, write one `#eval` line that prints its values at 0, 1, 2, 3, 4 and 5 as a list. Before
you check the file, predict the six values and write them in the notebook. -/

def squareGap (n : ℚ) : ℚ := (n + 1)^2 - n^2

--! begin solution
#eval [squareGap 0, squareGap 1, squareGap 2, squareGap 3, squareGap 4, squareGap 5]
--! starter
--! | -- Your `#eval` line goes here.
--! end solution

/-! ## Compute

### 2. The conjecture, in words (core)

Read your table as the lesson read its own: the value at 0, then the step from row to row.
In the notebook, conjecture how the square changes when n increases by one. Write your
conjecture as a formula in n and predict the result at n = 10. Now check that prediction. -/

--! begin solution
#eval squareGap 10
--! starter
--! | -- Write a separate `#eval` here to check your prediction at 10.
--! end solution

/-! ## Prove

### 3. The proof (core)

Write your formula in place of the `sorry` in the statement. You may test it before you prove it:
change ℝ to ℚ and the proof to `plausible`, check the file, and change both back. Then prove it.
If Lean objects, read the objection as section 3 of the lesson does. -/

--! begin solution
theorem consecutive_squares (n : ℝ) : (n + 1)^2 - n^2 = 2 * n + 1 := by
  ring
--! starter
--! | theorem consecutive_squares (n : ℝ) : (n + 1)^2 - n^2 = sorry := by
--! |   sorry
--! end solution

/-!
### 4. The explanation (core)

Nothing to type in this file. Lean has told you that your formula is right. In the notebook, say
why, in four or five sentences, for a reader who knows some algebra and has not seen this file.
Write it without the lesson open. Then open the rubric on the lab page and compare. -/

/-!
### 5. The same for cubes (core)

The whole cycle again, for the difference between n³ and the next cube, (n + 1)³ − n³. Nothing is
set up for you this time.

Define a rule `cubeGap` on ℚ, as `squareGap` is defined above, and print its values at 0 to 5.
This table does not give up its formula as easily: look at the steps between its rows before you
decide what kind of formula to look for. Find the formula by expanding (n + 1)³ on paper, or by
making a guess and reading what Lean says about it. Then write it in place of the `sorry` in the
statement, and prove it. -/

--! begin solution
def cubeGap (n : ℚ) : ℚ := (n + 1)^3 - n^3

#eval [cubeGap 0, cubeGap 1, cubeGap 2, cubeGap 3, cubeGap 4, cubeGap 5]
--! starter
--! | -- Your definition of `cubeGap` and your `#eval` line go here.
--! end solution

--! begin solution
theorem consecutive_cubes (n : ℝ) : (n + 1)^3 - n^3 = 3 * n^2 + 3 * n + 1 := by
  ring
--! starter
--! | theorem consecutive_cubes (n : ℝ) : (n + 1)^3 - n^3 = sorry := by
--! |   sorry
--! end solution

/-! ## Stretch

### 6. Two odd neighbours, plus one

1 and 3 are neighbouring odd numbers, and so are 3 and 5, and 5 and 7. Multiply two neighbours
and add 1. The line below does it five times. What kind of number is each result?

For an integer n, the odd numbers on either side of 2n are 2n − 1 and 2n + 1. Write your
conjecture as an expression in n. The algebra holds for every real n, which includes all
integer choices. Fill in the statement below and prove it. -/

#eval [(1 * 3 + 1 : ℚ), 3 * 5 + 1, 5 * 7 + 1, 7 * 9 + 1, 9 * 11 + 1]

--! begin solution
theorem odd_neighbours (n : ℝ) : (2 * n - 1) * (2 * n + 1) + 1 = (2 * n)^2 := by
  ring
--! starter
--! | theorem odd_neighbours (n : ℝ) : (2 * n - 1) * (2 * n + 1) + 1 = sorry := by
--! |   sorry
--! end solution

end Lab12
