module

public import Mathlib

/-!
# Lesson 13 · Using what you are given

Every piece of Lean that lesson 13 quotes, with the output it shows, in reading order.
-/

public section

namespace L13

/-! ## 1. A fact you are given -/

/-- info: [7, 1, 11] -/
#guard_msgs in
#eval [(2 * 3 + 1 : ℚ), 2 * 0 + 1, 2 * 5 + 1]

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  sorry

/-! ## 2. The goal panel -/

/--
trace: a b : ℝ
⊢ a + b = b + a
-/
#guard_msgs in
example (a b : ℝ) : a + b = b + a := by
  trace_state
  ring

/--
trace: x : ℝ
h : x = 3
⊢ 2 * x + 1 = 7
---
warning: declaration uses `sorry`
-/
#guard_msgs in
example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  trace_state
  sorry

/-! ## 3. `rw [h]` -/

/--
trace: x : ℝ
h : x = 3
⊢ 2 * 3 + 1 = 7
-/
#guard_msgs in
example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  rw [h]
  trace_state
  norm_num

theorem seven_at_three (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  rw [h]
  norm_num

/--
trace: x : ℝ
h : x = 3
⊢ 3 ^ 2 + 3 = 12
-/
#guard_msgs in
example (x : ℝ) (h : x = 3) : x^2 + x = 12 := by
  rw [h]
  trace_state
  norm_num

theorem twelve_at_three (x : ℝ) (h : x = 3) : x^2 + x = 12 := by
  rw [h]
  norm_num

/--
error: Tactic `rewrite` failed: Did not find an occurrence of the pattern
  x
in the target expression
  2 * 3 + 1 = 7

x : ℝ
h : x = 3
⊢ 2 * 3 + 1 = 7
-/
#guard_msgs in
example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  rw [h]
  rw [h]

/-! ## 4. `ring` does not read hypotheses -/

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x : ℝ
h : x = 3
⊢ 1 + x * 2 = 7
-/
#guard_msgs in
example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  ring

/--
error: unsolved goals
x : ℝ
h : x = 3
⊢ 2 * x + 1 = 7
-/
#guard_msgs in
example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  norm_num

/-- info: [[4, 4], [36, 36], [16, 16]] -/
#guard_msgs in
#eval [[(2 : ℚ)^2, 4 * 1^2], [(6 : ℚ)^2, 4 * 3^2], [(-4 : ℚ)^2, 4 * (-2)^2]]

/-- info: [1, 4] -/
#guard_msgs in
#eval [(1 : ℚ)^2, 4 * 1^2]

/--
trace: a b : ℝ
h : a = 2 * b
⊢ (2 * b) ^ 2 = 4 * b ^ 2
-/
#guard_msgs in
example (a b : ℝ) (h : a = 2 * b) : a^2 = 4 * b^2 := by
  rw [h]
  trace_state
  ring

theorem square_of_double (a b : ℝ) (h : a = 2 * b) : a^2 = 4 * b^2 := by
  rw [h]
  ring

/-! ## Questions -/

/--
trace: x : ℝ
h : x = 5
⊢ 3 * x - 1 = 14
---
trace: x : ℝ
h : x = 5
⊢ 3 * 5 - 1 = 14
-/
#guard_msgs in
example (x : ℝ) (h : x = 5) : 3 * x - 1 = 14 := by
  trace_state
  rw [h]
  trace_state
  norm_num

/--
trace: s t : ℝ
h : s = t + 1
⊢ 2 * s = 2 * t + 2
-/
#guard_msgs in
example (s t : ℝ) (h : s = t + 1) : 2 * s = 2 * t + 2 := by
  trace_state
  rw [h]
  ring

/-! ## Lab

Exercise 7 with the hypotheses used in the other order: x comes back after the second rewrite.
Then exercise 6: the goal after `rw [h]`, and `norm_num` failing to finish it. -/

/--
trace: x y : ℝ
h1 : x = 3
h2 : y = 2 * x
⊢ 3 + y = 9
---
trace: x y : ℝ
h1 : x = 3
h2 : y = 2 * x
⊢ 3 + 2 * x = 9
-/
#guard_msgs in
example (x y : ℝ) (h1 : x = 3) (h2 : y = 2 * x) : x + y = 9 := by
  rw [h1]
  trace_state
  rw [h2]
  trace_state
  rw [h1]
  norm_num

/--
trace: a b : ℝ
h : a = b + 1
⊢ (b + 1) ^ 2 - b ^ 2 = 2 * b + 1
-/
#guard_msgs in
example (a b : ℝ) (h : a = b + 1) : a^2 - b^2 = 2 * b + 1 := by
  rw [h]
  trace_state
  ring

/--
error: unsolved goals
a b : ℝ
h : a = b + 1
⊢ (b + 1) ^ 2 - b ^ 2 = 2 * b + 1
-/
#guard_msgs in
example (a b : ℝ) (h : a = b + 1) : a^2 - b^2 = 2 * b + 1 := by
  rw [h]
  norm_num

/-! Exercise 4 with a wrong number in the statement: `norm_num` leaves `False`. -/

/--
error: unsolved goals
x : ℝ
h : x = -2
⊢ False
-/
#guard_msgs in
example (x : ℝ) (h : x = -2) : x^2 + 3 * x = 2 := by
  rw [h]
  norm_num

end L13
