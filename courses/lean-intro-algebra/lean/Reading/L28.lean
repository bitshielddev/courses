module

public import Mathlib

/-! # Lesson 28 · Powers and their laws -/

public section

namespace L28

-- Factor count
/-- info: [9, 27, 243, 243] -/
#guard_msgs in
#eval [(3 : ℚ)^2, 3^3, 3^2 * 3^3, 3^5]

-- Parentheses
/-- info: [16, -16, -8] -/
#guard_msgs in
#eval [(-2 : ℚ)^4, -(2^4), (-2)^3]

-- Joining fixed powers
example (x : ℝ) : x^2 * x^3 = x^5 := by
  ring

-- Joining two strings
theorem join_powers (x : ℝ) (m n : ℕ) : x^m * x^n = x^(m + n) := by
  rw [pow_add]

-- Nested powers
theorem power_of_power (x : ℝ) (m n : ℕ) : (x^m)^n = x^(m * n) := by
  rw [pow_mul]

-- Power of a product
theorem power_of_product (a b : ℝ) (n : ℕ) : (a * b)^n = a^n * b^n := by
  exact mul_pow a b n

-- A sum in brackets
/--
error:
===================
Found a counter-example!
a := 1
b := -1
issue: 0 = 2 does not hold
(0 shrinks)
-------------------
-/
#guard_msgs in
example (a b : ℚ) : (a + b)^2 = a^2 + b^2 := by
  plausible (config := { randomSeed := some 42 })

-- A sum of powers
/--
error:
===================
Found a counter-example!
x := 2
issue: 12 = 32 does not hold
(0 shrinks)
-------------------
-/
#guard_msgs in
example (x : ℚ) : x^2 + x^3 = x^5 := by
  plausible (config := { randomSeed := some 42 })

-- Check both by hand
/-- info: [[25, 13], [12, 32]] -/
#guard_msgs in
#eval [[(2 + 3 : ℚ)^2, 2^2 + 3^2], [(2 : ℚ)^2 + 2^3, 2^5]]

-- The exponent zero
/-- info: [1, 7, 49] -/
#guard_msgs in
#eval [(7 : ℚ)^0, 7^1, 7^2]

end L28
