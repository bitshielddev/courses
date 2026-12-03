module

public import Mathlib

/-! # Lesson 43 · Two, one or none -/

public section

namespace L43

/-- info: [-16, 0, 4] -/
#guard_msgs in
#eval [(2 : ℚ)^2 - 4 * 1 * 5, (-4 : ℚ)^2 - 4 * 1 * 4, (-4 : ℚ)^2 - 4 * 1 * 3]

/-- info: [4, 0, -1] -/
#guard_msgs in
#eval [((-1 : ℚ)^2 + 2 * (-1) + 5), (2 : ℚ)^2 - 4 * 2 + 4, (2 : ℚ)^2 - 4 * 2 + 3]

theorem no_crossing (x : ℝ) : x^2 + 2 * x + 5 ≠ 0 := by
  intro h
  have hs := sq_nonneg (x + 1)
  linarith

theorem one_crossing (x : ℝ) : x^2 - 4 * x + 4 = 0 ↔ x = 2 := by
  constructor
  · intro h
    have hp : (x - 2) * (x - 2) = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · linarith
    · linarith
  · intro h
    rw [h]
    norm_num

theorem two_crossings (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ x = 3 ∨ x = 1 := by
  have ha : (1 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (1 : ℝ) (-4) 3 = 2 * 2 := by norm_num [discrim]
  have form : x^2 - 4 * x + 3 = 1 * (x * x) + (-4) * x + 3 := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num

end L43
