module

public import Mathlib

/-!
# Lab 32 · Functions you can reason about

Open this file in your maths_workbook project. From that folder run `lake lean Lab32.lean`.
Finish the core work when Lean reports no errors or unfinished required proofs and your notebook
contains the requested predictions and explanations. A stretch exercise is optional.
-/

public section

namespace Lab32

def bowl (x : ℝ) : ℝ := x^2 + 4

def shiftedBowl (x : ℝ) : ℝ := (x - 2)^2 + 1

/-! ## Again · from lesson 31

### 1. Another step in the hunt (warm-up)

Use the average of 3/2 and 2 divided by 3/2. Predict the next estimate and check it. -/

#eval ((3 / 2 + 2 / (3 / 2)) / 2 : ℚ)

/-! ## Prove

### 2. At a negative input (warm-up)

Fill in the output of bowl and name its definition when using norm_num. -/

--! begin solution
example : bowl (-3) = 13 := by
  norm_num [bowl]
--! starter
--! | example : bowl (-3) = sorry := by
--! |   sorry
--! end solution

/-! ### 3. At a fraction (warm-up)

State the value of shiftedBowl at 3/2 as an exact fraction. -/

--! begin solution
example : shiftedBowl (3 / 2) = 5 / 4 := by
  norm_num [shiftedBowl]
--! starter
--! | example : shiftedBowl (3 / 2) = sorry := by
--! |   sorry
--! end solution

/-! ### 4. Reflect across zero (core)

Unfold bowl on both sides. Which earlier tool proves the resulting identity? -/

theorem bowl_even (x : ℝ) : bowl (-x) = bowl x := by
  --! begin solution
  unfold bowl
  ring
  --! end solution

/-! ### 5. Reflect across two (core)

Two inputs are equally far from 2. Start with 2 + d and find its partner. Complete
the expression in the statement, then prove the equality by unfolding. -/

--! begin solution
theorem shifted_even (d : ℝ) : shiftedBowl (2 + d) = shiftedBowl (2 - d) := by
  unfold shiftedBowl
  ring
--! starter
--! | theorem shifted_even (d : ℝ) : shiftedBowl (2 + d) = shiftedBowl (2 - sorry) := by
--! |   sorry
--! end solution

/-! ### 6. The floor of the bowl (core)

Choose the square to feed to sq_nonneg after opening the rule. Check where equality
holds by evaluating the formula on paper. -/

theorem shifted_lower (x : ℝ) : 1 ≤ shiftedBowl x := by
  --! begin solution
  unfold shiftedBowl
  have h := sq_nonneg (x - 2)
  linarith
  --! end solution

/-! ## Stretch

### 7. One step along the bowl (stretch)

Expand both values on paper before guessing their difference. -/

--! begin solution
theorem bowl_increment (x : ℝ) : bowl (x + 1) - bowl x = 2 * x + 1 := by
  unfold bowl
  ring
--! starter
--! | theorem bowl_increment (x : ℝ) : bowl (x + 1) - bowl x = sorry := by
--! |   sorry
--! end solution

end Lab32
