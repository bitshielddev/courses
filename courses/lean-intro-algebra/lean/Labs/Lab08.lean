module

public import Mathlib

/-!
# Lab 08 · True for every number

Three sections: Again, Prove and Stretch. Check the file from the `maths_workbook` folder with

    lake lean Lab08.lean

You are done when it prints the result of the `#eval` line and no errors, and any warning about
`sorry` is in the Stretch section, which you may leave for later.
-/

public section

namespace Lab08

/-! ## Again · from lesson 7

### 1. Tabulate a rule (warm-up)

A rule of the kind lesson 7 ran. Predict its five values and write them in the notebook. Then
check the file and compare. Keep the row in mind: exercise 4 is about this rule. -/

def trebled (x : ℚ) : ℚ := 3 * (x + 2)

#eval [trebled 0, trebled 1, trebled 2, trebled 3, trebled 4]

/-! ## Prove

Every statement in this section is about every real number, and one `ring` proves each of them.
The work is in reading the statement, and in exercises 4 to 6 in finishing it.

### 2. Either order (warm-up)

The commutative law of multiplication. Read the statement aloud, starting "for every real number
a and b". Then replace the `sorry` with the proof. -/

theorem either_order (a b : ℝ) : a * b = b * a := by
  --! begin solution
  ring
  --! end solution

/-!
### 3. A number added to itself (warm-up) -/

theorem added_to_itself (x : ℝ) : x + x = 2 * x := by
  --! begin solution
  ring
  --! end solution

/-! In exercises 4 to 6, part of the statement is a `sorry`. Work out what belongs there on paper,
and type it in place of the `sorry` in the statement. Then replace the last `sorry` with the
proof. If Lean reports `unsolved goals`, your statement is not true for every number: look at it
again, and correct the statement, not the proof.

### 4. The rule of exercise 1, without its bracket (core)

The row you printed in exercise 1 goes up in threes. Fill in the number, and the row becomes a
consequence of a theorem. -/

--! begin solution
theorem treble_bracket (x : ℝ) : 3 * (x + 2) = 3 * x + 6 := by
  ring
--! starter
--! | theorem treble_bracket (x : ℝ) : 3 * (x + 2) = 3 * x + sorry := by
--! |   sorry
--! end solution

/-!
### 5. Five lots and two lots (core)

Five lots of a number and two more lots of it. How many lots is that? -/

--! begin solution
theorem lots_of_x (x : ℝ) : 5 * x + 2 * x = 7 * x := by
  ring
--! starter
--! | theorem lots_of_x (x : ℝ) : 5 * x + 2 * x = sorry * x := by
--! |   sorry
--! end solution

/-!
### 6. A letter outside the bracket (core)

The distributive law does not mind what stands outside the bracket. Here it is x. Write the whole
right-hand side, with no bracket in it. In Lean, x times x is `x^2`. -/

--! begin solution
theorem letter_outside (x : ℝ) : x * (x + 1) = x^2 + x := by
  ring
--! starter
--! | theorem letter_outside (x : ℝ) : x * (x + 1) = sorry := by
--! |   sorry
--! end solution

/-! ## Stretch

### 7. Three letters

A claim about every three real numbers. Before you prove it, say on paper why it is true: use
the distributive law on each of the three brackets on the left, and count how many times each
product turns up. -/

theorem three_letters (a b c : ℝ) :
    a * (b + c) + b * (c + a) + c * (a + b) = 2 * (a * b + b * c + c * a) := by
  --! begin solution
  ring
  --! end solution

end Lab08
