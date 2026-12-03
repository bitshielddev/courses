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
  --! begin solution
  exact Real.sq_sqrt (by norm_num)
  --! end solution

/-! ## Compute

### 2. Four guesses and their squares (core)

Start at 1 and repeat refineTwo three times. Make a table of each fraction, its square
and the signed error after subtracting 2. Write the last two evaluation lines yourself. -/

#eval [1, refineTwo 1, refineTwo (3 / 2), refineTwo (17 / 12)]

--! begin solution
#eval [(1 : ℚ)^2, (3 / 2)^2, (17 / 12)^2, (577 / 408)^2]
#eval [(1 : ℚ)^2 - 2, (3 / 2)^2 - 2, (17 / 12)^2 - 2, (577 / 408)^2 - 2]
--! starter
--! | -- Your squares and signed errors go here.
--! end solution

/-! ### 3. Read the borrowed theorem (core)

Run the command and write its statement in ordinary words in the notebook.
What type contains the square root? Which numbers cannot represent it? -/

#check irrational_sqrt_two

--! begin solution
-- The real square root of 2 cannot be written as a quotient of integers with nonzero denominator.
--! starter
--! | -- Record your answer in the workbook notebook.
--! end solution

/-! ### 4. Where lowest terms matters (core)

Tell the paper proof in your own words. Start with a supposed fraction p/q in lowest
terms. Explain how the same equation forces each of p and q to be even. -/

--! begin solution
-- Squaring gives p² = 2q², so p is even. Writing p = 2k gives q² = 2k², so q is even.
-- A common factor 2 contradicts the assumption of lowest terms.
--! starter
--! | -- Record your answer in the workbook notebook.
--! end solution

/-! ## Stretch

### 5. Hunt for the square root of 3 (stretch)

Adapt the rule to target 3 and start from 2. Record three rational guesses and their
squares. What does your experiment establish about those fractions? -/

--! begin solution
def refineThree (q : ℚ) : ℚ := (q + 3 / q) / 2

#eval [(2 : ℚ)^2, (refineThree 2)^2, (refineThree (7 / 4))^2]
--! starter
--! | -- Write your rational rule and table here.
--! end solution

end Lab31
