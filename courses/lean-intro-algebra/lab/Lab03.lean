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

/-! ## Compute

### 2. One division, three types (warm-up)

The same expression in ℕ, in ℤ and in ℚ. Predict all three results before you run any of them. -/

#eval (9 / 4 : ℕ)

#eval (9 / 4 : ℤ)

#eval (9 / 4 : ℚ)

/-!
### 3. A subtraction and then a division, three types (warm-up)

Work from the inside out: the bracket first, in the type the line names, then the division. -/

#eval ((4 - 9) / 2 : ℕ)

#eval ((4 - 9) / 2 : ℤ)

#eval ((4 - 9) / 2 : ℚ)

/-!
### 4. Choose the type: a balance (core)

An account holds 20 pounds. 50 pounds are spent and then 40 are paid in, so the account ends 10
pounds in credit. As written, the line does not print 10. Change its annotation to the smallest of
ℕ, ℤ and ℚ in which it does. -/

#eval (20 - 50 + 40 : ℕ)

/-!
### 5. Choose the type: a rope (core)

A rope 10 metres long is cut into 4 equal pieces. Laid end to end, the 4 pieces are 10 metres long
again. As written, the line does not print 10. Change its annotation to the smallest of ℕ, ℤ and ℚ
in which it does. -/

#eval (10 / 4 * 4 : ℕ)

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

#eval (7 / (-2) : ℤ)

end Lab03
