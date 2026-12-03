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

/-!
## Prove

### 2. Two square roots of nine (core)

Include both values and use the difference of squares to rule out all others.
-/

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

/-!
### 3. An impossible square (core)

Give Lean the sign of a square, then finish the contradiction.
-/

theorem no_negative_square (x : ℝ) : x^2 ≠ -1 := by
  have h := sq_nonneg x
  linarith

/-!
### 4. Repair the squaring argument (core)

The proposed implication x² = 4 implies x = 2 loses a sign. Give a counterexample in the
notebook, then repair the implication by keeping the true direction.
-/

example (x : ℝ) (h : x = 2) : x^2 = 4 := by
  rw [h]
  norm_num

/-!
### 5. A shifted square (core)

Locate the two numbers one unit from two. Fill the statement and prove it.
-/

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

/-!
## Stretch

### 6. A number equal to its square (stretch)

Move everything to one side and take out x. State both answers and prove the equivalence.
-/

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

end Lab39
