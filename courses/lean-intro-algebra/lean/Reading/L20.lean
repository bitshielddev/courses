module

public import Mathlib

/-!
# Lesson 20 · When the sign turns round

Examples and outputs for the reading, in lesson order.
-/

public section

namespace L20

/-! ## Three multipliers -/

/-- info: [[6, 15], [-6, -15], [0, 0]] -/
#guard_msgs in
#eval [[3 * (2 : ℚ), 3 * 5], [(-3) * 2, (-3) * 5], [0 * 2, 0 * 5]]

/-! ## Reflect a pair -/

/-- info: [-2, -5, -5] -/
#guard_msgs in
#eval [-(2 : ℚ), -5, -(2 + 3)]

/-! ## Multiply on the left -/

theorem positive_scale (a b c : ℝ) (h : a < b) (hc : 0 < c) : c * a < c * b := by
  exact mul_lt_mul_of_pos_left h hc

/-! ## Multiply by a negative -/

theorem negative_scale (a b c : ℝ) (h : a < b) (hc : c < 0) : c * b < c * a := by
  exact mul_lt_mul_of_neg_left h hc

/-! ## Test the threshold -/

/-- info: [9, 6, 0] -/
#guard_msgs in
#eval [(-3) * (-3 : ℚ), (-3) * (-2), (-3) * 0]

/-! ## Solve with a negative coefficient -/

theorem negative_threshold (x : ℝ) : -3 * x ≤ 6 ↔ -2 ≤ x := by
  constructor
  · intro h
    linarith
  · intro h
    linarith

/-! ## Swap the sign assumption -/

/--
error: Application type mismatch: The argument
  hc
has type
  c < 0
but is expected to have type
  0 < c
in the application
  mul_lt_mul_of_pos_left h hc

Note: The following definitions were not unfolded because their definition is not exposed:
  Real.instLT ↦ 4
-/
#guard_msgs in
example (a b c : ℝ) (h : a < b) (hc : c < 0) : c * a < c * b := by
  exact mul_lt_mul_of_pos_left h hc

end L20
