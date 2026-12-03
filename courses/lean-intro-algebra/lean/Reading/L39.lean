module

public import Mathlib

/-! # Lesson 39 · When does x² = a have two answers? -/

public section

namespace L39

/-- info: [4, 0, 4] -/
#guard_msgs in
#eval [(-2 : ℚ)^2, (0 : ℚ)^2, (2 : ℚ)^2]

theorem square_four (x : ℝ) : x^2 = 4 ↔ x = 2 ∨ x = -2 := by
  constructor
  · intro h
    have hp : (x - 2) * (x + 2) = 0 := by
      calc
        (x - 2) * (x + 2) = x^2 - 4 := by ring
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

theorem square_zero (x : ℝ) : x^2 = 0 ↔ x = 0 := by
  constructor
  · intro h
    have hp : x * x = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · exact h₁
    · exact h₂
  · intro h
    rw [h]
    norm_num

theorem no_negative_square (x : ℝ) : x^2 ≠ -1 := by
  have h := sq_nonneg x
  linarith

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

end L39
