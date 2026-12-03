module

public import Mathlib

/-!
# Lesson 8 · True for every number

Every piece of Lean that lesson 8 quotes, with the output it shows, in reading order.
-/

public section

namespace L08

/-! ## 1. A claim about every number -/

/-- info: [[8, 8], [5 / 6, 5 / 6], [3, 3]] -/
#guard_msgs in
#eval [[(3 + 5 : ℚ), 5 + 3], [(1 / 2 + 1 / 3 : ℚ), 1 / 3 + 1 / 2], [(-4 + 7 : ℚ), 7 + -4]]

example : (3 + 5 : ℝ) = 5 + 3 := by
  norm_num

example (a b : ℝ) : a + b = b + a := by
  ring

/-! ## 2. For every a and b -/

/-- info: [[14, 14], [2 / 3, 2 / 3]] -/
#guard_msgs in
#eval [[(7 + 7 : ℚ), 2 * 7], [(1 / 3 + 1 / 3 : ℚ), 2 * (1 / 3)]]

example (x : ℝ) : x + x = 2 * x := by
  ring

/-! ## 3. What `ring` does, and the laws by name -/

/-- info: [[5, 5], [6, 6]] -/
#guard_msgs in
#eval [[(2 + 3 : ℚ), 3 + 2], [(2 * 3 : ℚ), 3 * 2]]

/-- info: [[9, 9], [24, 24]] -/
#guard_msgs in
#eval [[(2 + 3 : ℚ) + 4, 2 + (3 + 4)], [(2 * 3 : ℚ) * 4, 2 * (3 * 4)]]

/-- info: [14, 14] -/
#guard_msgs in
#eval [(2 * (3 + 4) : ℚ), 2 * 3 + 2 * 4]

example (a b : ℝ) : a * b = b * a := by
  ring

example (a b c : ℝ) : (a + b) + c = a + (b + c) := by
  ring

example (a b c : ℝ) : (a * b) * c = a * (b * c) := by
  ring

example (a b c : ℝ) : a * (b + c) = a * b + a * c := by
  ring

/-- info: [[2, -2], [3, 9]] -/
#guard_msgs in
#eval [[(5 - 3 : ℚ), 3 - 5], [(10 - 4 : ℚ) - 3, 10 - (4 - 3)]]

/-- info: [13, 13] -/
#guard_msgs in
#eval [((5 + 3) + 5 : ℚ), 2 * 5 + 3]

example (x : ℝ) : (x + 3) + x = 2 * x + 3 := by
  ring

/-! ## 4. Lesson 7's evidence becomes a theorem -/

/-- info: [[26, 26], [9 / 2, 9 / 2]] -/
#guard_msgs in
#eval [[(2 * (10 + 3) : ℚ), 2 * 10 + 6], [(2 * (-3 / 4 + 3) : ℚ), 2 * (-3 / 4) + 6]]

example (x : ℝ) : 2 * (x + 3) = 2 * x + 6 := by
  ring

/-- info: [8, 8, 5] -/
#guard_msgs in
#eval [(2 * (1 + 3) : ℚ), 2 * 1 + 6, 2 * 1 + 3]

/-! ## 5. A name for a proved claim -/

theorem double_bracket (x : ℝ) : 2 * (x + 3) = 2 * x + 6 := by
  ring

theorem add_either_way (a b : ℝ) : a + b = b + a := by
  ring

/-- info: double_bracket 4 : 2 * (4 + 3) = 2 * 4 + 6 -/
#guard_msgs in
#check double_bracket 4

/-! ## Questions -/

theorem twice_a_sum (a b : ℝ) : 2 * (a + b) = 2 * a + 2 * b := by
  ring

end L08
