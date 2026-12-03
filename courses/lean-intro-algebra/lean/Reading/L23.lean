module

public import Mathlib

/-!
# Lesson 23 · An inequality from a square

Examples and outputs for the reading, in lesson order.
-/

public section

namespace L23

/-! ## Find the extra fact -/

/-- info: [[9, 9], [0, 0]] -/
#guard_msgs in
#eval [[(1 : ℚ)^2 + 4^2 - 2 * 1 * 4, (1 - 4)^2],
  [3^2 + 3^2 - 2 * 3 * 3, (3 - 3)^2]]

/-! ## Name a square -/

theorem with_a_fact (x : ℝ) : -1 ≤ x^2 := by
  have hs : 0 ≤ x^2 := sq_nonneg x
  linarith

/-! ## Compare two sides -/

theorem product_bound (a b : ℝ) : 2 * a * b ≤ a^2 + b^2 := by
  have hs : 0 ≤ (a - b)^2 := sq_nonneg (a - b)
  linarith

/-! ## Expose a square -/

theorem expose_square (x : ℝ) : x^2 - 4 * x + 5 = (x - 2)^2 + 1 := by
  ring

/-! ## A positive lower bound -/

theorem bound_by_one (x : ℝ) : 1 ≤ x^2 - 4 * x + 5 := by
  have hs : 0 ≤ (x - 2)^2 := sq_nonneg (x - 2)
  linarith

/-! ## Return to the quadratic -/

/-- info: [0, -1, 0] -/
#guard_msgs in
#eval [(1 : ℚ)^2 - 4 * 1 + 3, 2^2 - 4 * 2 + 3, 3^2 - 4 * 3 + 3]

/-! ## A lower bound for the quadratic -/

theorem quadratic_lower (x : ℝ) : -1 ≤ x^2 - 4 * x + 3 := by
  have hs : 0 ≤ (x - 2)^2 := sq_nonneg (x - 2)
  linarith

/-! ## Meet the bound -/

theorem quadratic_at_two : (2 : ℝ)^2 - 4 * 2 + 3 = -1 := by
  norm_num

/-! ## Change the centre -/

theorem shifted_bound (x : ℝ) : -4 ≤ x^2 + 6 * x + 5 := by
  have hs : 0 ≤ (x + 3)^2 := sq_nonneg (x + 3)
  linarith

end L23
