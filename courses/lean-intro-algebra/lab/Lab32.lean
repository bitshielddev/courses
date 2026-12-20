module

public import Mathlib

/-!
# Lab 32 · Functions you can reason about

Inspect the rational calculation after Check. Use Show goals to see what remains when a proof
unfolds the real function.
Finish with no errors. Only the optional Stretch section may still use `sorry`.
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

example : bowl (-3) = sorry := by
  sorry

/-! ### 3. At a fraction (warm-up)

State the value of shiftedBowl at 3/2 as an exact fraction. -/

example : shiftedBowl (3 / 2) = sorry := by
  sorry

/-! ### 4. Reflect across zero (core)

Unfold bowl on both sides. Which earlier tool proves the resulting identity? -/

theorem bowl_even (x : ℝ) : bowl (-x) = bowl x := by
  sorry

/-! ### 5. Reflect across two (core)

Two inputs are equally far from 2. Start with 2 + d and find its partner. Complete
the expression in the statement, then prove the equality by unfolding. -/

theorem shifted_even (d : ℝ) : shiftedBowl (2 + d) = shiftedBowl (2 - sorry) := by
  sorry

/-! ### 6. The floor of the bowl (core)

Choose the square to feed to sq_nonneg after opening the rule. Check where equality
holds by evaluating the formula on paper. -/

theorem shifted_lower (x : ℝ) : 1 ≤ shiftedBowl x := by
  sorry

/-! ## Stretch

### 7. One step along the bowl (stretch)

Expand both values on paper before guessing their difference. -/

theorem bowl_increment (x : ℝ) : bowl (x + 1) - bowl x = sorry := by
  sorry

end Lab32
