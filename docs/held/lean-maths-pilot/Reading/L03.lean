module

public import Mathlib

/-!
# Lesson 3 · Solving is proving

Every piece of Lean that lesson 3 quotes, with the output it shows, in reading order.
-/

public section

namespace L03

/-! ## 1. What "solve" claims -/

/-- info: [9, 10, 11, 12, 13] -/
#guard_msgs in
#eval ([2 * 3 + 3, 2 * (7 / 2) + 3, 2 * 4 + 3, 2 * (9 / 2) + 3, 2 * 5 + 3] : List ℚ)

example : (2 * 4 + 3 : ℝ) = 11 := by
  norm_num

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  sorry

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example (x : ℝ) (h : x = 4) : 2 * x + 3 = 11 := by
  sorry

/-! ## 2. Hypotheses and the goal panel -/

/--
trace: x : ℝ
h : x = 4
⊢ 2 * x + 3 = 11
---
trace: x : ℝ
h : x = 4
⊢ 2 * 4 + 3 = 11
-/
#guard_msgs in
example (x : ℝ) (h : x = 4) : 2 * x + 3 = 11 := by
  trace_state
  rw [h]
  trace_state
  norm_num

theorem four_works (x : ℝ) (h : x = 4) : 2 * x + 3 = 11 := by
  rw [h]
  norm_num

/--
error: Tactic `rewrite` failed: Did not find an occurrence of the pattern
  2 * x + 3
in the target expression
  x = 4

x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4
-/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  rw [h]

/-! ## 3. One step per line -/

theorem only_four_calc (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by rw [h]
    _ = 4 := by norm_num

/--
trace: x : ℝ
h : 2 * x + 3 = 11
⊢ x = (2 * x + 3 - 3) / 2
---
trace: x : ℝ
h : 2 * x + 3 = 11
⊢ (2 * x + 3 - 3) / 2 = (11 - 3) / 2
---
trace: x : ℝ
h : 2 * x + 3 = 11
⊢ (11 - 3) / 2 = 4
-/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by
        trace_state
        ring
    _ = (11 - 3) / 2 := by
        trace_state
        rw [h]
    _ = 4 := by
        trace_state
        norm_num

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4
-/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by ring
    _ = 4 := by norm_num

/--
error: unsolved goals
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4
-/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by norm_num
    _ = 4 := by norm_num

example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by linarith
    _ = 4 := by norm_num

/-! ## 4. linarith -/

theorem only_four (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  linarith

example (x : ℝ) (h : 3 * x - 7 = 2 * x + 5) : x = 12 := by
  linarith

example (x : ℝ) (h : x / 4 + 1 = 3) : x = 8 := by
  linarith

example (x : ℝ) (h : 2 * x + 3 = 11) : x < 5 := by
  linarith

example (x y : ℝ) (h1 : x ≤ 3) (h2 : y ≤ 2) : x + y ≤ 5 := by
  linarith

example (x : ℝ) (h : x ^ 2 = 4) : x ^ 2 + 1 = 5 := by
  linarith

/--
error: linarith failed to find a contradiction
case h1
x y : ℝ
h1 : x * y = 6
h2 : x = 2
a✝ : y < 3
⊢ False
failed
-/
#guard_msgs in
example (x y : ℝ) (h1 : x * y = 6) (h2 : x = 2) : y = 3 := by
  linarith

/-! ## 5. If and only if -/

theorem solution_set (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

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
-/
#guard_msgs in
example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  trace_state
  · intro h
    trace_state
    linarith
  · intro h
    rw [h]
    norm_num

example (x : ℝ) (h : x + 1 = x + 2) : x = 4 := by
  linarith

example (x : ℝ) (h : x + 1 = x + 2) : x = 5 := by
  linarith

/--
error: unsolved goals
case mpr
x : ℝ
h : x = 4
⊢ False
-/
#guard_msgs in
example (x : ℝ) : x + 1 = x + 2 ↔ x = 4 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/-! ## 6. Two equations, two unknowns -/

/-- info: (10, 2) -/
#guard_msgs in
#eval (6 + 4, 6 - 4)

theorem system (x y : ℝ) (h1 : x + y = 10) (h2 : x - y = 2) : x = 6 ∧ y = 4 := by
  constructor
  · linarith
  · linarith

set_option linter.style.multiGoal false in
/--
trace: case left
x y : ℝ
h1 : x + y = 10
h2 : x - y = 2
⊢ x = 6

case right
x y : ℝ
h1 : x + y = 10
h2 : x - y = 2
⊢ y = 4
-/
#guard_msgs in
example (x y : ℝ) (h1 : x + y = 10) (h2 : x - y = 2) : x = 6 ∧ y = 4 := by
  constructor
  trace_state
  · linarith
  · linarith

theorem eliminate (x y : ℝ) (h1 : x + y = 10) (h2 : x - y = 2) : x = 6 := by
  calc x = ((x + y) + (x - y)) / 2 := by ring
    _ = (10 + 2) / 2 := by rw [h1, h2]
    _ = 6 := by norm_num

/-! ## 7. When it rightly fails -/

/--
error: linarith failed to find a contradiction
case h1
x : ℝ
h : 2 * x + 3 = 11
a✝ : x < 5
⊢ False
failed
-/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 5 := by
  linarith

/--
error: linarith failed to find a contradiction
case h1
x : ℝ
h : x ^ 2 = 4
a✝ : x < 2
⊢ False
failed
-/
#guard_msgs in
example (x : ℝ) (h : x ^ 2 = 4) : x = 2 := by
  linarith

/--
error:
===================
Found a counter-example!
x := -2
guard: 4 = 4
issue: -2 = 2 does not hold
(0 shrinks)
-------------------
-/
#guard_msgs in
example (x : ℚ) (h : x ^ 2 = 4) : x = 2 := by
  plausible (config := { randomSeed := some 42 })

/-- info: (4, 4) -/
#guard_msgs in
#eval ((-2 : ℚ) ^ 2, (2 : ℚ) ^ 2)

/--
error: linarith failed to find a contradiction
case h1
x : ℝ
h : x ^ 2 = 4
hx : x > 0
a✝ : x < 2
⊢ False
failed
-/
#guard_msgs in
example (x : ℝ) (h : x ^ 2 = 4) (hx : x > 0) : x = 2 := by
  linarith

/--
warning: missing space in the source

This part of the code
  'x^2 = 4)'
should be written as
  'x ^ 2'


Note: This linter can be disabled with `set_option linter.style.whitespace false`
-/
#guard_msgs in
example (x : ℝ) (h : x^2 = 4) : x^2 + 1 = 5 := by
  linarith

end L03
