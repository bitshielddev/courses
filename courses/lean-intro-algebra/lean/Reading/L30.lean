module

public import Mathlib

/-! # Lesson 30 · Square roots -/

public section

namespace L30

-- Two squares
/-- info: [9, 9] -/
#guard_msgs in
#eval [(-3 : ℚ)^2, (3 : ℚ)^2]

-- The principal root
theorem root_nine : √(9 : ℝ) = 3 := by
  norm_num

-- A machine approximation
/-- info: 1.414214 -/
#guard_msgs in
#eval Float.sqrt 2

-- Exact root
example : √(4 : ℝ) = 2 := by
  norm_num

-- Square after root
theorem square_after_root (x : ℝ) (hx : 0 ≤ x) : (√x)^2 = x := by
  exact Real.sq_sqrt hx

-- Root after square
theorem root_after_square (x : ℝ) (hx : 0 ≤ x) : √(x^2) = x := by
  exact Real.sqrt_sq hx

-- Negative input squared
example : √((-3 : ℝ)^2) = 3 := by
  norm_num

-- Root at a negative
theorem root_at_negative : √(-1 : ℝ) = 0 := by
  exact Real.sqrt_eq_zero_of_nonpos (by norm_num)

end L30
