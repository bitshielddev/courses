module

public import Mathlib

/-!
# Lesson 15 · Linear steps, all at once

Every piece of Lean that lesson 15 quotes, with the output it shows, in reading order.
-/

public section

namespace L15

/-! ## 1. `linarith` -/

example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  linarith

theorem both_sides (x : ℝ) (h : 3 * x - 7 = 2 * x + 5) : x = 12 := by
  linarith

theorem a_quarter (x : ℝ) (h : x / 4 + 1 = 3) : x = 8 := by
  linarith

theorem two_facts (a b : ℝ) (h1 : 2 * a + b = 7) (h2 : b = 1) : a = 3 := by
  linarith

/-! ## 2. What "linear" means -/

theorem with_a_bracket (x : ℝ) (h : 3 * (x - 2) = x + 4) : x = 5 := by
  linarith

theorem carried_along (x : ℝ) (h : x ^ 2 = 4) : x^2 + 1 = 5 := by
  linarith

/--
error: linarith failed to find a contradiction
case h1
x y : ℝ
h1 : x = 2
h2 : y = 3
a✝ : x * y < 6
⊢ False
failed
-/
#guard_msgs in
example (x y : ℝ) (h1 : x = 2) (h2 : y = 3) : x * y = 6 := by
  linarith

theorem a_product (x y : ℝ) (h1 : x = 2) (h2 : y = 3) : x * y = 6 := by
  rw [h1]
  rw [h2]
  norm_num

/--
trace: x y : ℝ
h1 : x = 2
h2 : y = 3
⊢ 2 * 3 = 6
-/
#guard_msgs in
example (x y : ℝ) (h1 : x = 2) (h2 : y = 3) : x * y = 6 := by
  rw [h1]
  rw [h2]
  trace_state
  norm_num

/-! ## 3. `calc` or `linarith` -/

theorem school_order (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = (2 * x) / 2 := by ring
    _ = 8 / 2 := by linarith
    _ = 4 := by norm_num

/--
trace: x : ℝ
h : 2 * x + 3 = 11
⊢ 2 * x / 2 = 8 / 2
-/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = (2 * x) / 2 := by ring
    _ = 8 / 2 := by
      trace_state
      linarith
    _ = 4 := by norm_num

/-! ## 4. When it rightly fails -/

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

/-- info: [4, 4] -/
#guard_msgs in
#eval [(-2 : ℚ)^2, 2^2]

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

/-! ## Questions -/

example (x y : ℝ) (h : x * y = 6) : 2 * (x * y) + 1 = 13 := by
  linarith

/-! ## Lab

Exercise 8's claim as it stands. -/

/--
error: linarith failed to find a contradiction
case h2
x : ℝ
h : 4 * (x - 1) = 2 * x + 6
a✝ : 7 / 2 < x
⊢ False
failed
-/
#guard_msgs in
example (x : ℝ) (h : 4 * (x - 1) = 2 * x + 6) : x = 7 / 2 := by
  linarith

end L15
