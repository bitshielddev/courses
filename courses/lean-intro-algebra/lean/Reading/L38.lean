module

public import Mathlib

/-! # Lesson 38 · Solving by factoring -/

public section

namespace L38

/-- info: [3, 0, -1, 0, 3] -/
#guard_msgs in
#eval [(0 : ℚ)^2 - 4 * 0 + 3, (1 : ℚ)^2 - 4 * 1 + 3, (2 : ℚ)^2 - 4 * 2 + 3,
  (3 : ℚ)^2 - 4 * 3 + 3, (4 : ℚ)^2 - 4 * 4 + 3]

theorem course_factors (x : ℝ) : x^2 - 4 * x + 3 = (x - 1) * (x - 3) := by
  ring

theorem choose_three (x : ℝ) (h : x - 3 = 0) : x = 1 ∨ x = 3 := by
  right
  linarith

theorem course_roots (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ x = 1 ∨ x = 3 := by
  constructor
  · intro h
    have hp : (x - 1) * (x - 3) = 0 := by
      calc
        (x - 1) * (x - 3) = x^2 - 4 * x + 3 := by ring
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

end L38
