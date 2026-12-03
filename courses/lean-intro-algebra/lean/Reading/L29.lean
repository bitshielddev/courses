module

public import Mathlib

/-! # Lesson 29 · Zero and negative exponents -/

public section

namespace L29

-- Stepping down
/-- info: [8, 4, 2, 1, 1 / 2, 1 / 4] -/
#guard_msgs in
#eval [(2 : ℚ)^3, 2^2, 2^1, 2^0, 2^(-1 : ℤ), 2^(-2 : ℤ)]

-- Zero factors
theorem no_factors (x : ℝ) : x^0 = 1 := by
  norm_num

-- Reciprocal power
theorem inverse_power (x : ℝ) : x^(-1 : ℤ) = 1 / x := by
  rw [zpow_neg_one, one_div]

-- An exponent with division
/-- info: 1 -/
#guard_msgs in
#eval (2 : ℚ) ^ (1 / 2)

-- Checking the exponent
/-- info: 0 -/
#guard_msgs in
#eval (1 / 2 : ℕ)

-- Negative powers of fractions
/-- info: [4 / 9, 1 / 9, -1 / 27] -/
#guard_msgs in
#eval [(3 / 2 : ℚ)^(-2 : ℤ), (-3 : ℚ)^(-2 : ℤ), (-3 : ℚ)^(-3 : ℤ)]

-- Testing zero
/-- info: [1, 0, 0] -/
#guard_msgs in
#eval [(0 : ℚ)^0, (0 : ℚ)^(-1 : ℤ), (0 : ℚ) * 0^(-1 : ℤ)]

-- Cancelling the reciprocal
theorem cancel_inverse_power (x : ℝ) (hx : x ≠ 0) : x * x^(-1 : ℤ) = 1 := by
  rw [zpow_neg_one]
  exact mul_inv_cancel₀ hx

end L29
