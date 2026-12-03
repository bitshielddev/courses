module

public import Mathlib

/-!
# Lab 03 · A number has a type

Three sections: Again, Compute and Stretch. There is nothing to prove yet. Check the file from the
`maths_workbook` folder with

    lake lean Lab03.lean

You are done when it prints the results of the `#eval` lines and no errors or warnings, and
exercises 4 and 5 print the answers their stories ask for. The Stretch section is optional.
-/

public section

namespace Lab03

/-! ## Again · from lesson 2

### 1. A sum of fractions (warm-up)

Predict what this prints, and write your prediction in the notebook. Then run it. -/

#eval (1 / 2 + 1 / 3 + 1 / 4 : ℚ)
--! begin solution
-- Lean prints 13 / 12. Over the denominator 12 the sum is 6/12 + 4/12 + 3/12.
--! starter
--! end solution

/-! ## Compute

### 2. One division, three types (warm-up)

The same expression in ℕ, in ℤ and in ℚ. Predict all three results before you run any of them. -/

#eval (9 / 4 : ℕ)
--! begin solution
-- Lean prints 2. In ℕ, division rounds down: 9 ÷ 4 is 2 remainder 1.
--! starter
--! end solution

#eval (9 / 4 : ℤ)
--! begin solution
-- Lean prints 2. With the positive divisor 4, division in ℤ also rounds down.
--! starter
--! end solution

#eval (9 / 4 : ℚ)
--! begin solution
-- Lean prints 9 / 4. In ℚ, division is exact.
--! starter
--! end solution

/-!
### 3. A subtraction and then a division, three types (warm-up)

Work from the inside out: the bracket first, in the type the line names, then the division. -/

#eval ((4 - 9) / 2 : ℕ)
--! begin solution
-- Lean prints 0. In ℕ, 4 - 9 stops at 0, and 0 / 2 is 0.
--! starter
--! end solution

#eval ((4 - 9) / 2 : ℤ)
--! begin solution
-- Lean prints -3. In ℤ, 4 - 9 is -5, and -5 / 2 rounds down from -2.5 to -3.
--! starter
--! end solution

#eval ((4 - 9) / 2 : ℚ)
--! begin solution
-- Lean prints -5 / 2.
--! starter
--! end solution

/-!
### 4. Choose the type: a balance (core)

An account holds 20 pounds. 50 pounds are spent and then 40 are paid in, so the account ends 10
pounds in credit. As written, the line does not print 10. Change its annotation to the smallest of
ℕ, ℤ and ℚ in which it does. -/

--! begin solution
#eval (20 - 50 + 40 : ℤ)
-- Lean prints 10. In ℕ the line printed 40, because 20 - 50 stopped at 0. ℤ is the smallest type
-- with the -30 that the middle of the calculation needs. ℚ prints 10 as well, and is bigger.
--! starter
--! | #eval (20 - 50 + 40 : ℕ)
--! end solution

/-!
### 5. Choose the type: a rope (core)

A rope 10 metres long is cut into 4 equal pieces. Laid end to end, the 4 pieces are 10 metres long
again. As written, the line does not print 10. Change its annotation to the smallest of ℕ, ℤ and ℚ
in which it does. -/

--! begin solution
#eval (10 / 4 * 4 : ℚ)
-- Lean prints 10. In ℕ, and in ℤ, the line prints 8: 10 / 4 rounds down to 2, and the half metre
-- from each piece is lost. Only ℚ has the 5/2 that each piece is.
--! starter
--! | #eval (10 / 4 * 4 : ℕ)
--! end solution

/-!
### 6. Start the ledger (core)

Nothing to run here. In the notebook field called "Ledger of conventions", write the first three
entries: subtraction in ℕ, division in ℕ, and division by zero. For each one give an expression,
what Lean prints for it, what the answer is on paper, and what to do about it. You will add to
this ledger in later lessons. -/

/-! ## Stretch

### 7. Lean and Python divide a negative number

Lean's `/` in ℤ and Python's `//` both give a whole number. Run the two lines below, then run the
same two divisions in Python, with the command on the lab page. On one of them the two languages
disagree. Which one, and how does each language round? -/

#eval (-7 / 2 : ℤ)
--! begin solution
-- Lean prints -4, and Python's -7 // 2 is -4 as well. Both round -3.5 down.
--! starter
--! end solution

#eval (7 / (-2) : ℤ)
--! begin solution
-- Lean prints -3, and Python's 7 // -2 is -4. Python always rounds down. Lean's ℤ division
-- rounds so that the remainder is never negative: 7 is (-2) × (-3) + 1, with remainder 1, where
-- Python has 7 = (-2) × (-4) - 1, with remainder -1.
--! starter
--! end solution

end Lab03
