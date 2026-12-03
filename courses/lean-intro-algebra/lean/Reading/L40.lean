module

public import Mathlib

/-! # Lesson 40 · Completing the square -/

public section

namespace L40

/-- info: [1, -2, -3, -2, 1] -/
#guard_msgs in
#eval [(0 : ℚ)^2 - 4 * 0 + 1, (1 : ℚ)^2 - 4 * 1 + 1, (2 : ℚ)^2 - 4 * 2 + 1,
  (3 : ℚ)^2 - 4 * 3 + 1, (4 : ℚ)^2 - 4 * 4 + 1]

/-- info: [25, 10, 10, 4, 9] -/
#guard_msgs in
#eval [(5 : ℚ)^2, 5 * 2, 5 * 2, (2 : ℚ)^2, (5 - 2 : ℚ)^2]

theorem corner (x : ℝ) : x^2 - 4 * x + 4 = (x - 2)^2 := by
  ring

theorem course_square (x : ℝ) : x^2 - 4 * x + 3 = (x - 2)^2 - 1 := by
  ring

theorem monic_square (b c x : ℝ) : x^2 + b * x + c = (x + b / 2)^2 + (c - (b / 2)^2) := by
  ring

theorem leading_square (a b c x : ℝ) (ha : a ≠ 0) :
    a * x^2 + b * x + c = a * (x + b / (2 * a))^2 + c - b^2 / (4 * a) := by
  field_simp
  ring

theorem irrational_roots (x : ℝ) : x^2 - 4 * x + 1 = 0 ↔ x = 2 + √3 ∨ x = 2 - √3 := by
  have hs : (√(3 : ℝ))^2 = 3 := Real.sq_sqrt (by norm_num)
  constructor
  · intro h
    have he : (x - 2)^2 = (√(3 : ℝ))^2 := by linarith
    rw [sq_eq_sq_iff_eq_or_eq_neg] at he
    rcases he with hp | hm
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with hp | hm
    · rw [hp]
      linarith
    · rw [hm]
      linarith

end L40
