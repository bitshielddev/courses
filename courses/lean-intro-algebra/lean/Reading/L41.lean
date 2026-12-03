module

public import Mathlib

/-! # Lesson 41 · The least value of a quadratic -/

public section

namespace L41

/-- info: [3, 0, -1, 0, 3] -/
#guard_msgs in
#eval [(0 : ℚ)^2 - 4 * 0 + 3, (1 : ℚ)^2 - 4 * 1 + 3, (2 : ℚ)^2 - 4 * 2 + 3,
  (3 : ℚ)^2 - 4 * 3 + 3, (4 : ℚ)^2 - 4 * 4 + 3]

theorem lower_bound (x : ℝ) : -1 ≤ x^2 - 4 * x + 3 := by
  have hs := sq_nonneg (x - 2)
  linarith

theorem attained : ((2 : ℝ)^2 - 4 * 2 + 3) = -1 := by
  norm_num

theorem mirror (t : ℝ) : (2 + t)^2 - 4 * (2 + t) + 3 = (2 - t)^2 - 4 * (2 - t) + 3 := by
  ring

/-- info: [-3, -1, 1] -/
#guard_msgs in
#eval [(2 : ℚ)^2 - 4 * 2 + 1, (2 : ℚ)^2 - 4 * 2 + 3, (2 : ℚ)^2 - 4 * 2 + 5]

theorem upper_bound (x : ℝ) : -(x - 1)^2 + 5 ≤ 5 := by
  have hs := sq_nonneg (x - 1)
  linarith

end L41
