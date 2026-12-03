module

public import Mathlib

/-!
# Lesson 22 · Squares are never negative

Examples and outputs for the reading, in lesson order.
-/

public section

namespace L22

/-! ## Square three inputs -/

/-- info: [9, 0, 9] -/
#guard_msgs in
#eval [(-3 : ℚ)^2, (0 : ℚ)^2, (3 : ℚ)^2]

/-! ## Keep the sign inside -/

/-- info: [4, -4, 1 / 4] -/
#guard_msgs in
#eval [(-2 : ℚ)^2, -(2 : ℚ)^2, (-1 / 2 : ℚ)^2]

/-! ## Use the library fact -/

theorem square_lower (x : ℝ) : 0 ≤ x^2 := by
  exact sq_nonneg x

/-! ## Let Lean find the sign -/

theorem square_plus_one (x : ℝ) : 0 < x^2 + 1 := by
  positivity

/-! ## A shifted base -/

theorem shifted_square (x : ℝ) : 0 ≤ (x - 2)^2 := by
  positivity

/-! ## Find the obstruction -/

/-- error: failed to prove positivity/nonnegativity/nonzeroness -/
#guard_msgs in
example (x : ℝ) : 0 < x^2 - 4 * x + 5 := by
  positivity

/-! ## Look near two -/

/-- info: [2, 1, 2] -/
#guard_msgs in
#eval [(1 : ℚ)^2 - 4 * 1 + 5, 2^2 - 4 * 2 + 5, 3^2 - 4 * 3 + 5]

end L22
