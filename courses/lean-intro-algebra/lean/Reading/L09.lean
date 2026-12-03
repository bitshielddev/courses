module

public import Mathlib

/-!
# Lesson 9 · Expanding brackets

Every piece of Lean that lesson 9 quotes, with the output it shows, in reading order.
-/

public section

namespace L09

/-! ## 1. One bracket -/

/-- info: [27, 27] -/
#guard_msgs in
#eval [(3 * (4 + 5) : ℚ), 3 * 4 + 3 * 5]

/-- info: [721, 721] -/
#guard_msgs in
#eval [(7 * 103 : ℚ), 7 * 100 + 7 * 3]

theorem one_bracket (a b c : ℝ) : a * (b + c) = a * b + a * c := by
  ring

theorem minus_a_bracket (x : ℝ) : 10 - (x - 3) = 10 - x + 3 := by
  ring

/-- info: [9, 9, 3] -/
#guard_msgs in
#eval [(10 - (4 - 3) : ℚ), 10 - 4 + 3, 10 - 4 - 3]

/-! ## 2. Two brackets -/

/-- info: [322, 322] -/
#guard_msgs in
#eval [(23 * 14 : ℚ), 20 * 10 + 20 * 4 + 3 * 10 + 3 * 4]

/-- info: [[12, 4, 6, 2], [24]] -/
#guard_msgs in
#eval [[(4 : ℚ) * 3, 4 * 1, 2 * 3, 2 * 1], [(4 + 2) * (3 + 1)]]

/-- info: [[10, 10, 6, 6], [32]] -/
#guard_msgs in
#eval [[(5 : ℚ) * 2, 5 * 2, 3 * 2, 3 * 2], [(5 + 3) * (2 + 2)]]

/-- info: [[21 / 2, 21 / 4, 15 / 2, 15 / 4], [27]] -/
#guard_msgs in
#eval [[(7 / 2 : ℚ) * 3, 7 / 2 * (3 / 2), 5 / 2 * 3, 5 / 2 * (3 / 2)],
  [(7 / 2 + 5 / 2) * (3 + 3 / 2)]]

theorem two_brackets (a b c d : ℝ) : (a + b) * (c + d) = a * c + a * d + b * c + b * d := by
  ring

theorem expand_product (x : ℝ) : (x + 2) * (x + 3) = x^2 + 5 * x + 6 := by
  ring

/-! ## 3. The square of a sum -/

/-- info: [[25, 25], [25, 25], [16, 16], [4, 4]] -/
#guard_msgs in
#eval [[(3 + 2 : ℚ)^2, 3^2 + 2 * 3 * 2 + 2^2],
  [(4 + 1 : ℚ)^2, 4^2 + 2 * 4 * 1 + 1^2],
  [(5 / 2 + 3 / 2 : ℚ)^2, (5 / 2)^2 + 2 * (5 / 2) * (3 / 2) + (3 / 2)^2],
  [(-3 + 5 : ℚ)^2, (-3)^2 + 2 * (-3) * 5 + 5^2]]

/-- info: [[9, 6, 6, 4], [16, 4, 4, 1], [25 / 4, 15 / 4, 15 / 4, 9 / 4]] -/
#guard_msgs in
#eval [[(3 : ℚ)^2, 3 * 2, 2 * 3, 2^2],
  [(4 : ℚ)^2, 4 * 1, 1 * 4, 1^2],
  [(5 / 2 : ℚ)^2, 5 / 2 * (3 / 2), 3 / 2 * (5 / 2), (3 / 2)^2]]

theorem square_of_sum (a b : ℝ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  ring

/-! ## 4. Two more to know -/

/-- info: [9, 9, 21] -/
#guard_msgs in
#eval [(5 - 2 : ℚ)^2, 5^2 - 2 * 5 * 2 + 2^2, 5^2 - 2^2]

theorem square_of_difference (a b : ℝ) : (a - b)^2 = a^2 - 2 * a * b + b^2 := by
  ring

theorem difference_of_squares (a b : ℝ) : (a + b) * (a - b) = a^2 - b^2 := by
  ring

/-- info: [391, 391] -/
#guard_msgs in
#eval [(23 * 17 : ℚ), 20^2 - 3^2]

/-! ## 5. Paper beside Lean -/

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x : ℝ
⊢ 6 + x * 5 + x ^ 2 = 6 + x * 6 + x ^ 2
-/
#guard_msgs in
example (x : ℝ) : (x + 2) * (x + 3) = x^2 + 6 * x + 6 := by
  ring

end L09
