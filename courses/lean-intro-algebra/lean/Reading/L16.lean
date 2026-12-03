module

public import Mathlib

/-!
# Lesson 16 · Checking the answer is half the proof

Every piece of Lean that lesson 16 quotes, with the output it shows, in reading order.
-/

public section

namespace L16

/-! ## 1. The other direction -/

example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  linarith

/-- info: 11 -/
#guard_msgs in
#eval (2 * 4 + 3 : ℚ)

theorem four_works (x : ℝ) (h : x = 4) : 2 * x + 3 = 11 := by
  rw [h]
  norm_num

/--
trace: x : ℝ
h : x = 4
⊢ 2 * 4 + 3 = 11
-/
#guard_msgs in
example (x : ℝ) (h : x = 4) : 2 * x + 3 = 11 := by
  rw [h]
  trace_state
  norm_num

/-! ## 3. An equation with no solution -/

/-- info: [[1, 3], [3, 5], [8, 10], [-9, -7]] -/
#guard_msgs in
#eval [[(2 * 0 + 1 : ℚ), 2 * 0 + 3], [2 * 1 + 1, 2 * 1 + 3],
  [2 * (7 / 2) + 1, 2 * (7 / 2) + 3], [2 * (-5) + 1, 2 * (-5) + 3]]

theorem no_solution (x : ℝ) (h : 2 * x + 1 = 2 * x + 3) : False := by
  linarith

/--
error: linarith failed to find a contradiction
x : ℝ
⊢ False
failed
-/
#guard_msgs in
example (x : ℝ) : False := by
  linarith

example (x : ℝ) (h : 2 * x + 1 = 2 * x + 3) : x = 4 := by
  linarith

example (x : ℝ) (h : 2 * x + 1 = 2 * x + 3) : x = 5 := by
  linarith

/-- info: [9, 11] -/
#guard_msgs in
#eval [(2 * 4 + 1 : ℚ), 2 * 4 + 3]

/-! ## 4. An equation every number solves -/

/-- info: [[6, 6], [9, 9], [33 / 2, 33 / 2], [-9, -9]] -/
#guard_msgs in
#eval [[(3 * 0 + 6 : ℚ), 3 * (0 + 2)], [3 * 1 + 6, 3 * (1 + 2)],
  [3 * (7 / 2) + 6, 3 * (7 / 2 + 2)], [3 * (-5) + 6, 3 * (-5 + 2)]]

theorem every_number (x : ℝ) : 3 * x + 6 = 3 * (x + 2) := by
  ring

/--
error: linarith failed to find a contradiction
case h1
x : ℝ
h : 3 * x + 6 = 3 * (x + 2)
a✝ : x < 4
⊢ False
failed
-/
#guard_msgs in
example (x : ℝ) (h : 3 * x + 6 = 3 * (x + 2)) : x = 4 := by
  linarith

/-! ## Questions -/

example (x : ℝ) (h : 4 * x + 7 = 4 * x - 2) : False := by
  linarith

example (x : ℝ) (h : x = 7) : 3 * x - 5 = 16 := by
  rw [h]
  norm_num

/-! The three equations of question 2: no solution, one answer, every number. -/

example (x : ℝ) (h : 3 * x + 2 = 3 * x + 5) : False := by
  linarith

example (x : ℝ) (h : 4 * x - 1 = 7) : x = 2 := by
  linarith

example (x : ℝ) (h : x = 2) : 4 * x - 1 = 7 := by
  rw [h]
  norm_num

example (x : ℝ) : 2 * (x + 3) = 2 * x + 6 := by
  ring

end L16
