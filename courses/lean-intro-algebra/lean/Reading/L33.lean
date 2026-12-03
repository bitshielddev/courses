module

public import Mathlib

/-! # Lesson 33 · A graph is a table with every row -/

public section

namespace L33

-- Runnable quadratic
def quad (x : ℚ) : ℚ := x^2 - 4 * x + 3

-- Five plotted points
/-- info: [3, 0, -1, 0, 3] -/
#guard_msgs in
#eval [quad 0, quad 1, quad 2, quad 3, quad 4]

-- Real quadratic
def quadR (x : ℝ) : ℝ := x^2 - 4 * x + 3

-- Between whole numbers
example : quadR (3 / 2) = -3 / 4 := by
  norm_num [quadR]

-- Vertical crossing
example : quadR 0 = 3 := by
  norm_num [quadR]

-- Horizontal crossings
theorem marked_zeros : quadR 1 = 0 ∧ quadR 3 = 0 := by
  constructor
  · norm_num [quadR]
  · norm_num [quadR]

-- Factored form
theorem graph_factors (x : ℝ) : quadR x = (x - 1) * (x - 3) := by
  unfold quadR
  ring

-- Lowest point
theorem graph_floor (x : ℝ) : -1 ≤ quadR x := by
  unfold quadR
  have h := sq_nonneg (x - 2)
  linarith

-- The minimum occurs
example : quadR 2 = -1 := by
  norm_num [quadR]

end L33
