module

public import Mathlib

/-!
# Lab 02 · A calculator that never rounds

Two sections: Again and Compute. There is nothing to prove yet. Check the file from the
`maths_workbook` folder with

    lake lean Lab02.lean

You are done when it prints the results of the seven `#eval` lines, and no errors or warnings.
-/

public section

namespace Lab02

/-! ## Again · from lesson 1

### 1. Run one line (warm-up)

Put the cursor on the `#eval` line and read its result in the goal panel. After you have made
your predictions for exercises 2 to 5, check the whole file from the terminal. Compare its first
result with the one you saw here. -/

#eval 60 * 60 * 24

/-! ## Compute

In exercises 2 to 5, predict before you run. Write what you expect each line to print in the
notebook, and only then put the cursor on the line, or check the file. Where your prediction and
Lean's answer differ, work out why before you go on.

### 2. Three fractions (warm-up)

Find a common denominator. -/

#eval (1 / 2 + 1 / 3 + 1 / 6 : ℚ)

/-!
### 3. Below zero (warm-up)

The second fraction is the bigger one. Predict the sign first, then the size. -/

#eval (1 / 4 - 5 / 6 : ℚ)

/-!
### 4. The same numbers, bracketed two ways (warm-up)

The two lines use the numbers 2, 3, 4 and 2 in the same order, and print different results.
Predict both. -/

#eval (2 + 3 / 4 * 2 : ℚ)

#eval ((2 + 3) / (4 * 2) : ℚ)

/-!
### 5. One expression, two kinds of number (warm-up)

Seven tenths and one tenth, less eight tenths, and the result multiplied by 10¹⁶. The first line
computes it in floating point and the second in ℚ. Predict the second exactly. For the first,
predict only this: will it print zero? -/

#eval (0.7 + 0.1 - 0.8) * 1e16

#eval ((0.7 + 0.1 - 0.8) * 1e16 : ℚ)

/-!
### 6. Say why (core)

Nothing to run here. In the notebook, write one sentence on why this course computes in ℚ and not
in `Float`. Point to one line, from this file or from the lesson, as your evidence. -/

end Lab02
