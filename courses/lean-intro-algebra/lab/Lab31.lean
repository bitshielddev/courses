module

public import Mathlib

/-!
# Lab 31 · A number that is not a fraction

Open this file in your maths_workbook project. From that folder run `lake lean Lab31.lean`.
Finish the core work when Lean reports no errors or unfinished required proofs and your notebook
contains the requested predictions and explanations. A stretch exercise is optional.
-/

public section

namespace Lab31

def refineTwo (q : ℚ) : ℚ := (q + 2 / q) / 2

/-! ## Again · from lesson 30

### 1. Recover a nonnegative input (warm-up)

Use the theorem that squares a principal root. Supply the sign proof. -/

example : (√(7 : ℝ))^2 = 7 := by
  sorry

/-! ## Compute

### 2. Four guesses and their squares (core)

Start at 1 and repeat refineTwo three times. Make a table of each fraction, its square
and the signed error after subtracting 2. Write the last two evaluation lines yourself. -/

#eval [1, refineTwo 1, refineTwo (3 / 2), refineTwo (17 / 12)]

-- Your squares and signed errors go here.

/-! ### 3. Read the borrowed theorem (core)

Run the command and write its statement in ordinary words in the notebook.
What type contains the square root? Which numbers cannot represent it? -/

#check irrational_sqrt_two

-- Record your answer in the workbook notebook.

/-! ### 4. Where lowest terms matters (core)

Tell the paper proof in your own words. Start with a supposed fraction p/q in lowest
terms. Explain how the same equation forces each of p and q to be even. -/

-- Record your answer in the workbook notebook.

/-! ## Stretch

### 5. Hunt for the square root of 3 (stretch)

Adapt the rule to target 3 and start from 2. Record three rational guesses and their
squares. What does your experiment establish about those fractions? -/

-- Write your rational rule and table here.

end Lab31
