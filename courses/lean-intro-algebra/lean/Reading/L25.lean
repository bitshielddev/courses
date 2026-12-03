module

public import Mathlib

/-!
# Lesson 25 · Showing a number is not zero

Worked examples and recorded messages from the reading.
-/

public section

namespace L25

/-! ### Four potential denominators -/

/-- info: [-4, 5, 0, -2] -/
#guard_msgs in
#eval [(-4 : ℚ), (-2)^2 + 1, 2 - 2, (-4) * (1 / 2)]

/-! ### A numerical certificate -/

example : (5 / 3 : ℝ) ≠ 0 := by
  norm_num

/-! ### A positive denominator -/

theorem positive_denominator (d : ℝ) (h : 0 < d) : d ≠ 0 := by
  exact ne_of_gt h

/-! ### One more than a square -/

theorem safe_denominator (x : ℝ) : x^2 + 1 ≠ 0 := by
  positivity

/-! ### Use the certificate -/

theorem safe_ratio (x : ℝ) : (x^2 + 1) / (x^2 + 1) = 1 := by
  exact div_self (safe_denominator x)

/-! ### A shifted input -/

theorem shifted_denominator (x : ℝ) (hx : x ≠ 3) : x - 3 ≠ 0 := by
  exact sub_ne_zero.mpr hx

/-! ### Two factors -/

theorem safe_product (x y : ℝ) (hx : x ≠ 3) (hy : y ≠ 0) : (x - 3) * y ≠ 0 := by
  exact mul_ne_zero (sub_ne_zero.mpr hx) hy

/-! ### Opposite summands -/

/-- info: [0, -9] -/
#guard_msgs in
#eval [(3 + (-3) : ℚ), 3 * (-3)]

end L25
