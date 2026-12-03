module

public import Mathlib

/-!
# Lab 07 · Letters, and rules you can run

Three sections: Again, Compute and Stretch. Check the file from the `maths_workbook` folder with

    lake lean Lab07.lean

You are done when it prints the results of the four `#eval` lines of exercises 2 to 5 and no
errors, and any warning about `sorry` is in the Stretch section, which you may leave for later.
-/

public section

namespace Lab07

/-! ## Again · from lesson 6

### 1. A fact about real numbers (warm-up)

A fact about particular real numbers, of the kind lesson 6 proved. Work the left side out by hand
first: is the claim true? Then replace the `sorry` with the proof. -/

example : (3 / 4 - 1 / 6 : ℝ) = 7 / 12 := by
  --! begin solution
  norm_num
  --! end solution

/-! ## Compute

In exercises 3 and 4 a line that starts `-- #eval` is waiting for you. The two dashes make it a
comment, so Lean ignores it. It has to wait, because Lean will not run a rule that still has a
`sorry` in it. When the rule is finished, delete the dashes and the space after them, and the
line runs.

### 2. Tabulate a rule (warm-up)

A cinema ticket costs 5 pounds for each person, and the booking costs 2 pounds whatever the size
of the group. The rule is written for you. Predict its values at 0, 1, 2, 3 and 4, and write them
in the notebook. Then check the file and compare. -/

def tickets (x : ℚ) : ℚ := 5 * x + 2

#eval [tickets 0, tickets 1, tickets 2, tickets 3, tickets 4]

/-!
### 3. A rule from words (warm-up)

A plumber charges 40 pounds for coming out, and 30 pounds for each hour of work. Write the rule
for the cost of x hours: replace each `sorry` with a number. Then delete the dashes in front of
the `#eval` line. Its last value is the cost of half an hour. -/

--! begin solution
def plumber (x : ℚ) : ℚ := 30 * x + 40

#eval [plumber 0, plumber 1, plumber 2, plumber 3, plumber (1 / 2)]
--! starter
--! | def plumber (x : ℚ) : ℚ := sorry * x + sorry
--! |
--! | -- #eval [plumber 0, plumber 1, plumber 2, plumber 3, plumber (1 / 2)]
--! end solution

/-!
### 4. A rule that fits a table (core)

Here is a table with its rule missing.

    input    0   1   2   3   4
    output   7   5   3   1  -1

Find a rule that gives this table. Look at the output for 0, and at how much the output changes
each time the input goes up by 1. Replace the `sorry` with your rule, delete the dashes in front
of the `#eval` line, and check that Lean prints the second row of the table. -/

--! begin solution
def fits (x : ℚ) : ℚ := 7 - 2 * x

#eval [fits 0, fits 1, fits 2, fits 3, fits 4]
--! starter
--! | def fits (x : ℚ) : ℚ := sorry
--! |
--! | -- #eval [fits 0, fits 1, fits 2, fits 3, fits 4]
--! end solution

/-!
### 5. The table of the course's quadratic (core)

This is the expression the course returns to, x² − 4x + 3. Predict its seven values below, by
hand, and take care with the first: the square of −1 is 1, and −4 times −1 is 4. Then check the
file and compare. The middle five are the row the lesson printed.

Copy the inputs and the outputs into the notebook field called "The table of x² − 4x + 3". Later
lessons ask you to look this table up. -/

def quad (x : ℚ) : ℚ := x^2 - 4 * x + 3

#eval [quad (-1), quad 0, quad 1, quad 2, quad 3, quad 4, quad 5]

/-! ## Stretch

### 6. Two rules that agree three times

`cubed` gives 0, 1 and 8 at the inputs 0, 1 and 2. Find a second rule, with no cube in it, that
gives 0, 1 and 8 at those three inputs as well: replace each `sorry` in `rival` with a number.
One of the two numbers is negative: write it with its minus sign, or change the `+` to a `-`.
Then delete the dashes in front of the `#eval` line. Each inner list is one input, with the value
of `cubed` and then the value of `rival`.

The last pair is the input 3. What does it show about two rules that agree at three inputs? -/

def cubed (x : ℚ) : ℚ := x^3

--! begin solution
def rival (x : ℚ) : ℚ := 3 * x^2 - 2 * x

#eval [[cubed 0, rival 0], [cubed 1, rival 1], [cubed 2, rival 2], [cubed 3, rival 3]]
--! starter
--! | def rival (x : ℚ) : ℚ := sorry * x^2 + sorry * x
--! |
--! | -- #eval [[cubed 0, rival 0], [cubed 1, rival 1], [cubed 2, rival 2], [cubed 3, rival 3]]
--! end solution

end Lab07
