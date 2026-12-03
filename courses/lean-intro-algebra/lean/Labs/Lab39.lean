module

public import Mathlib

/-!
# Lab 39 · When does x² = a have two answers?

Run `lake lean Lab39.lean` in your `maths_workbook` folder. Finish the numbered exercises,
record the requested observations in your notebook and check the file again. Each core proof
should be accepted without errors or warnings. You may leave a Stretch exercise for later.
-/

public section

namespace Lab39

/-!
## Again · from lesson 38

### 1. Recover two factors (core)

Write the two roots in your statement and prove both directions.
-/

--! begin solution
theorem factor_again (x : ℝ) : x^2 - 7 * x + 10 = 0 ↔ x = 2 ∨ x = 5 := by
  constructor
  · intro h
    have hp : (x - 2) * (x - 5) = 0 := by
      calc
        (x - 2) * (x - 5) = x^2 - 7 * x + 10 := by ring
        _ = 0 := h
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with h₁ | h₂
    · rw [h₁]
      norm_num
    · rw [h₂]
      norm_num
--! starter
--! | theorem factor_again (x : ℝ) : x^2 - 7 * x + 10 = 0 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
## Prove

### 2. Two square roots of nine (core)

Include both values and use the difference of squares to rule out all others.
-/

--! begin solution
theorem square_nine (x : ℝ) : x^2 = 9 ↔ x = 3 ∨ x = -3 := by
  constructor
  · intro h
    have hp : (x - 3) * (x + 3) = 0 := by
      calc
        (x - 3) * (x + 3) = x^2 - 9 := by ring
        _ = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with h₁ | h₂
    · rw [h₁]
      norm_num
    · rw [h₂]
      norm_num
--! starter
--! | theorem square_nine (x : ℝ) : x^2 = 9 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
### 3. An impossible square (core)

Give Lean the sign of a square, then finish the contradiction.
-/

--! begin solution
theorem no_negative_square (x : ℝ) : x^2 ≠ -1 := by
  have h := sq_nonneg x
  linarith
--! starter
--! | theorem no_negative_square (x : ℝ) : x^2 ≠ -1 := by
--! |   sorry
--! end solution

/-!
### 4. Repair the squaring argument (core)

The proposed implication x² = 4 implies x = 2 loses a sign. Give a counterexample in the
notebook, then repair the implication by keeping the true direction.
-/

--! begin solution
example (x : ℝ) (h : x = 2) : x^2 = 4 := by
  rw [h]
  norm_num
--! starter
--! | example (x : ℝ) (h : x ^ 2 = 4) : x = 2 := by
--! |   sorry
--! end solution

/-!
### 5. A shifted square (core)

Locate the two numbers one unit from two. Fill the statement and prove it.
-/

--! begin solution
theorem shifted_square (x : ℝ) : (x - 2)^2 = 1 ↔ x = 3 ∨ x = 1 := by
  constructor
  · intro h
    have hp : (x - 3) * (x - 1) = 0 := by
      calc
        (x - 3) * (x - 1) = (x - 2)^2 - 1 := by ring
        _ = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with h₁ | h₂
    · rw [h₁]
      norm_num
    · rw [h₂]
      norm_num
--! starter
--! | theorem shifted_square (x : ℝ) : (x - 2)^2 = 1 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
## Stretch

### 6. A number equal to its square (stretch)

Move everything to one side and take out x. State both answers and prove the equivalence.
-/

--! begin solution
theorem own_square (x : ℝ) : x^2 = x ↔ x = 0 ∨ x = 1 := by
  constructor
  · intro h
    have hp : x * (x - 1) = 0 := by
      calc
        x * (x - 1) = x^2 - x := by ring
        _ = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with h₁ | h₂
    · rw [h₁]
      norm_num
    · rw [h₂]
      norm_num
--! starter
--! | theorem own_square (x : ℝ) : x^2 = x ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

end Lab39
