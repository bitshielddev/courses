module

public import Mathlib

/-!
# Lesson 17 · If and only if

Every piece of Lean that lesson 17 quotes, with the output it shows, in reading order.
-/

public section

namespace L17

/-! ## 1. Both directions in one statement -/

def cost (x : ℚ) : ℚ := 2 * x + 3

/-- info: [9, 10, 11, 12, 13] -/
#guard_msgs in
#eval [cost 3, cost (7 / 2), cost 4, cost (9 / 2), cost 5]

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  sorry

/-! ## 2. Two goals, and a name for what each assumes -/

/--
error: unsolved goals
case mp
x : ℝ
⊢ 2 * x + 3 = 11 → x = 4

case mpr
x : ℝ
⊢ x = 4 → 2 * x + 3 = 11
-/
#guard_msgs in
example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor

/--
error: unsolved goals
case mp
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4

case mpr
x : ℝ
⊢ x = 4 → 2 * x + 3 = 11
-/
#guard_msgs in
example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  intro h

/-! The same two states as the goal panel shows them, and the first goal alone once a bullet has
focused on it. -/

set_option linter.style.multiGoal false in
/--
trace: case mp
x : ℝ
⊢ 2 * x + 3 = 11 → x = 4

case mpr
x : ℝ
⊢ x = 4 → 2 * x + 3 = 11
---
trace: case mp
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4

case mpr
x : ℝ
⊢ x = 4 → 2 * x + 3 = 11
-/
#guard_msgs in
example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  trace_state
  intro h
  trace_state
  linarith
  intro h
  rw [h]
  norm_num

/-! ## 3. The whole proof -/

theorem solutions_exactly_four (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/--
trace: case mp
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4
---
trace: case mpr
x : ℝ
h : x = 4
⊢ 2 * x + 3 = 11
---
trace: case mpr
x : ℝ
h : x = 4
⊢ 2 * 4 + 3 = 11
-/
#guard_msgs in
example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  · intro h
    trace_state
    linarith
  · intro h
    trace_state
    rw [h]
    trace_state
    norm_num

/-! Without bullets the proof is accepted, with a warning for each command that leaves a goal
waiting. -/

/--
warning: The following tactic starts with 2 goals and ends with 2 goals, 1 of which is not operated on.
  intro h
Please focus on the current goal, for instance using `·` (typed as "\.").

Note: This linter can be disabled with `set_option linter.style.multiGoal false`
---
warning: The following tactic starts with 2 goals and ends with 1 goal, 1 of which is not operated on.
  linarith
Please focus on the current goal, for instance using `·` (typed as "\.").

Note: This linter can be disabled with `set_option linter.style.multiGoal false`
-/
#guard_msgs in
example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  intro h
  linarith
  intro h
  rw [h]
  norm_num

/-! Written the other way round, the first goal is the check. -/

set_option linter.style.multiGoal false in
/--
trace: case mp
x : ℝ
⊢ x = 4 → 2 * x + 3 = 11

case mpr
x : ℝ
⊢ 2 * x + 3 = 11 → x = 4
-/
#guard_msgs in
example (x : ℝ) : x = 4 ↔ 2 * x + 3 = 11 := by
  constructor
  trace_state
  · intro h
    rw [h]
    norm_num
  · intro h
    linarith

/-! ## 4. When only one direction is true -/

/-- info: [4, 4] -/
#guard_msgs in
#eval [(2 : ℚ)^2, (-2)^2]

theorem two_squared (x : ℝ) (h : x = 2) : x^2 = 4 := by
  rw [h]
  norm_num

/--
error: linarith failed to find a contradiction
case mp.h1
x : ℝ
h : x ^ 2 = 4
a✝ : x < 2
⊢ False
failed
-/
#guard_msgs in
example (x : ℝ) : x^2 = 4 ↔ x = 2 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/-! ## 5. The solutions are exactly: 4 -/

/-- info: [23, 23] -/
#guard_msgs in
#eval [(5 * 5 - 2 : ℚ), 3 * 5 + 8]

theorem solutions_exactly_five (x : ℝ) : 5 * x - 2 = 3 * x + 8 ↔ x = 5 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/-! ## Questions -/

/-! Question 1: the two goals of another `↔`. -/

set_option linter.style.multiGoal false in
/--
trace: case mp
x : ℝ
⊢ 3 * x = 12 → x = 4

case mpr
x : ℝ
⊢ x = 4 → 3 * x = 12
---
trace: case mp
x : ℝ
h : 3 * x = 12
⊢ x = 4
-/
#guard_msgs in
example (x : ℝ) : 3 * x = 12 ↔ x = 4 := by
  constructor
  trace_state
  · intro h
    trace_state
    linarith
  · intro h
    rw [h]
    norm_num

/-! Question 5: three true statements, and one whose first direction is false. -/

example (x : ℝ) : 3 * x = 12 ↔ x = 4 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

example (x : ℝ) : x + 5 = 5 ↔ x = 0 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

example (x : ℝ) : 2 * x - 1 = 9 ↔ x = 5 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/-- info: [25, 25] -/
#guard_msgs in
#eval [(5 : ℚ)^2, (-5)^2]

example (x : ℝ) (h : x = 5) : x^2 = 25 := by
  rw [h]
  norm_num

end L17
