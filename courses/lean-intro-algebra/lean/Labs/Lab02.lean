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
--! begin solution
-- Lean prints 86400, the number of seconds in a day.
--! starter
--! end solution

/-! ## Compute

In exercises 2 to 5, predict before you run. Write what you expect each line to print in the
notebook, and only then put the cursor on the line, or check the file. Where your prediction and
Lean's answer differ, work out why before you go on.

### 2. Three fractions (warm-up)

Find a common denominator. -/

#eval (1 / 2 + 1 / 3 + 1 / 6 : ℚ)
--! begin solution
-- Lean prints 1. Over the denominator 6 the sum is 3/6 + 2/6 + 1/6, which is 6/6.
--! starter
--! end solution

/-!
### 3. Below zero (warm-up)

The second fraction is the bigger one. Predict the sign first, then the size. -/

#eval (1 / 4 - 5 / 6 : ℚ)
--! begin solution
-- Lean prints -7 / 12. Over the denominator 12 the difference is 3/12 - 10/12.
--! starter
--! end solution

/-!
### 4. The same numbers, bracketed two ways (warm-up)

The two lines use the numbers 2, 3, 4 and 2 in the same order, and print different results.
Predict both. -/

#eval (2 + 3 / 4 * 2 : ℚ)
--! begin solution
-- Lean prints 7 / 2. Dividing and multiplying come first, from left to right: 3/4, then times 2,
-- which is 3/2. Then 2 + 3/2 is 7/2.
--! starter
--! end solution

#eval ((2 + 3) / (4 * 2) : ℚ)
--! begin solution
-- Lean prints 5 / 8. The brackets are worked out first: 5 on top and 8 underneath.
--! starter
--! end solution

/-!
### 5. One expression, two kinds of number (warm-up)

Seven tenths and one tenth, less eight tenths, and the result multiplied by 10¹⁶. The first line
computes it in floating point and the second in ℚ. Predict the second exactly. For the first,
predict only this: will it print zero? -/

#eval (0.7 + 0.1 - 0.8) * 1e16
--! begin solution
-- Lean prints -1.110223. In floating point, 0.7 + 0.1 comes out a little less than 0.8, and
-- multiplying by 10¹⁶ makes the difference visible.
--! starter
--! end solution

#eval ((0.7 + 0.1 - 0.8) * 1e16 : ℚ)
--! begin solution
-- Lean prints 0. In ℚ, 7/10 + 1/10 is exactly 8/10, and 0 times anything is 0.
--! starter
--! end solution

/-!
### 6. Say why (core)

Nothing to run here. In the notebook, write one sentence on why this course computes in ℚ and not
in `Float`. Point to one line, from this file or from the lesson, as your evidence. -/

end Lab02
