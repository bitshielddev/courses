module

public import Mathlib

/-!
# Lesson 10 · Factoring: expanding in reverse

Every piece of Lean that lesson 10 quotes, with the output it shows, in reading order.
-/

public section

namespace L10

/-! ## 1. Expanding, read backwards -/

/-- info: [700, 700, 700] -/
#guard_msgs in
#eval [(7 * 13 + 7 * 87 : ℚ), 7 * (13 + 87), 7 * 100]

theorem take_out (a b c : ℝ) : a * b + a * c = a * (b + c) := by
  ring

/-! ## 2. A common factor -/

/-- info: [[15, 15], [33, 33], [-6, -6]] -/
#guard_msgs in
#eval [[(6 * 1 + 9 : ℚ), 3 * (2 * 1 + 3)], [(6 * 4 + 9 : ℚ), 3 * (2 * 4 + 3)],
  [(6 * (-5 / 2) + 9 : ℚ), 3 * (2 * (-5 / 2) + 3)]]

theorem common_factor (x : ℝ) : 6 * x + 9 = 3 * (2 * x + 3) := by
  ring

theorem common_letter (x : ℝ) : x^2 + 5 * x = x * (x + 5) := by
  ring

theorem half_factored (x : ℝ) : 12 * x + 18 = 2 * (6 * x + 9) := by
  ring

theorem fully_factored (x : ℝ) : 12 * x + 18 = 6 * (2 * x + 3) := by
  ring

/-- info: [15, 15, 12] -/
#guard_msgs in
#eval [(3 * 4 + 3 : ℚ), 3 * (4 + 1), 3 * 4]

/-! ## 3. A difference of two squares -/

/-- info: [[16, 16], [99, 99], [12, 12]] -/
#guard_msgs in
#eval [[(5^2 - 3^2 : ℚ), (5 - 3) * (5 + 3)], [(10^2 - 1^2 : ℚ), (10 - 1) * (10 + 1)],
  [((7 / 2)^2 - (1 / 2)^2 : ℚ), (7 / 2 - 1 / 2) * (7 / 2 + 1 / 2)]]

theorem difference_of_two_squares (a b : ℝ) : a^2 - b^2 = (a - b) * (a + b) := by
  ring

theorem x_squared_minus_nine (x : ℝ) : x^2 - 9 = (x - 3) * (x + 3) := by
  ring

theorem four_x_squared_minus_25 (x : ℝ) : 4 * x^2 - 25 = (2 * x - 5) * (2 * x + 5) := by
  ring

/-- info: [9999, 9999] -/
#guard_msgs in
#eval [(99 * 101 : ℚ), 100^2 - 1^2]

/-- info: [200, 200] -/
#guard_msgs in
#eval [(51^2 - 49^2 : ℚ), (51 - 49) * (51 + 49)]

/-- info: [10, 16] -/
#guard_msgs in
#eval [(1^2 + 9 : ℚ), (1 + 3) * (1 + 3)]

/-! ## 4. A quadratic as a product -/

example (x : ℝ) : (x + 1) * (x + 6) = x^2 + 7 * x + 6 := by
  ring

example (x : ℝ) : (x + 2) * (x + 3) = x^2 + 5 * x + 6 := by
  ring

example (x : ℝ) : (x - 1) * (x - 6) = x^2 - 7 * x + 6 := by
  ring

example (x : ℝ) : (x - 2) * (x - 3) = x^2 - 5 * x + 6 := by
  ring

theorem sum_and_product (x p q : ℝ) : (x + p) * (x + q) = x^2 + (p + q) * x + p * q := by
  ring

def quad (x : ℚ) : ℚ := x^2 - 4 * x + 3

def factored (x : ℚ) : ℚ := (x - 1) * (x - 3)

/-- info: [3, 0, -1, 0, 3] -/
#guard_msgs in
#eval [quad 0, quad 1, quad 2, quad 3, quad 4]

/-- info: [3, 0, -1, 0, 3] -/
#guard_msgs in
#eval [factored 0, factored 1, factored 2, factored 3, factored 4]

/-- info: [[15, 15], [-3 / 4, -3 / 4], [63, 63]] -/
#guard_msgs in
#eval [[quad (-2), factored (-2)], [quad (5 / 2), factored (5 / 2)], [quad 10, factored 10]]

theorem quad_factored (x : ℝ) : x^2 - 4 * x + 3 = (x - 1) * (x - 3) := by
  ring

theorem mixed_signs (x : ℝ) : x^2 + 2 * x - 15 = (x - 3) * (x + 5) := by
  ring

/-! ## 5. Lean checks, you find -/

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x : ℝ
⊢ 3 - x * 4 + x ^ 2 = 3 + x * 4 + x ^ 2
-/
#guard_msgs in
example (x : ℝ) : x^2 - 4 * x + 3 = (x + 1) * (x + 3) := by
  ring

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x : ℝ
⊢ 3 - x * 4 + x ^ 2 = -3 + x * 2 + x ^ 2
-/
#guard_msgs in
example (x : ℝ) : x^2 - 4 * x + 3 = (x - 1) * (x + 3) := by
  ring

/-! ## Questions -/

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x : ℝ
⊢ 6 + x * 5 + x ^ 2 = 6 + x * 7 + x ^ 2
-/
#guard_msgs in
example (x : ℝ) : x^2 + 5 * x + 6 = (x + 1) * (x + 6) := by
  ring

end L10
