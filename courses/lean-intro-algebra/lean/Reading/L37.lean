module

public import Mathlib

/-! # Lesson 37 · When a product is zero -/

public section

namespace L37

/-- info: [0, 0, 0, -28] -/
#guard_msgs in
#eval [(0 * 7 : ℚ), (-4) * 0, 0 * 0, (-4) * 7]

theorem zero_factors (a b : ℝ) : a * b = 0 ↔ a = 0 ∨ b = 0 := by
  exact mul_eq_zero

theorem one_small (a b : ℝ) (h : a = 0 ∨ b = 0) (e : a = b) : a + b = 0 := by
  rcases h with ha | hb
  · linarith
  · linarith

theorem positive_root (x : ℝ) (h : (x - 1) * (x - 3) = 0) : 0 < x := by
  rw [mul_eq_zero] at h
  rcases h with h₁ | h₃
  · linarith
  · linarith

/-- info: [6, 6, 6] -/
#guard_msgs in
#eval [(2 * 3 : ℚ), (-1) * (-6), (1 / 2) * 12]

end L37
