module

public import Mathlib

/-!
# Lesson 19 · Less than, on the number line

Examples and outputs for the reading, in lesson order.
-/

public section

namespace L19

/-! ## Compare the fractions -/

/-- info: true -/
#guard_msgs in
#eval (3 / 7 : ℚ) < 4 / 9

/-! ## Common units -/

/-- info: [27, 28] -/
#guard_msgs in
#eval [(3 * 9 : ℚ), 4 * 7]

/-! ## Prove the comparison -/

theorem compare_fractions : (3 / 7 : ℝ) < 4 / 9 := by
  norm_num

/-! ## Try the boundary -/

/-- info: false -/
#guard_msgs in
#eval (3 : ℚ) < 3

/-! ## Include the boundary -/

/-- info: true -/
#guard_msgs in
#eval (3 : ℚ) ≤ 3

/-! ## Shift both numbers -/

theorem shift_right (a b : ℝ) (h : a < b) : a + 5 < b + 5 := by
  linarith

/-! ## Test three inputs -/

/-- info: [5, 7, 9] -/
#guard_msgs in
#eval [2 * (2 : ℚ) + 1, 2 * 3 + 1, 2 * 4 + 1]

/-! ## Solve the inequality -/

theorem solve_below (x : ℝ) : 2 * x + 1 < 7 ↔ x < 3 := by
  constructor
  · intro h
    linarith
  · intro h
    linarith

/-! ## Link two comparisons -/

theorem strict_chain (a b c : ℝ) (hab : a < b) (hbc : b ≤ c) : a < c := by
  linarith

end L19
