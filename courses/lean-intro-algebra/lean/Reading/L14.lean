module

public import Mathlib

/-!
# Lesson 14 · An equation, one step at a time

Every piece of Lean that lesson 14 quotes, with the output it shows, in reading order.
-/

public section

namespace L14

/-! ## 1. What "solve" claims -/

def cost (x : ℚ) : ℚ := 2 * x + 3

/-- info: [9, 10, 11, 12, 13] -/
#guard_msgs in
#eval [cost 3, cost (7 / 2), cost 4, cost (9 / 2), cost 5]

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  sorry

/--
trace: x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4
---
warning: declaration uses `sorry`
-/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  trace_state
  sorry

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

/-! ## 2. On paper -/

/-- info: [5, 7 / 2, -1] -/
#guard_msgs in
#eval [((2 * 5 + 3) - 3 : ℚ) / 2, ((2 * (7 / 2) + 3) - 3) / 2, ((2 * (-1) + 3) - 3) / 2]

/-! ## 3. `calc` -/

theorem only_four (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by rw [h]
    _ = 4 := by norm_num

theorem only_three (x : ℝ) (h : 5 * x - 4 = 11) : x = 3 := by
  calc x = ((5 * x - 4) + 4) / 5 := by ring
    _ = (11 + 4) / 5 := by rw [h]
    _ = 3 := by norm_num

/-! ## 4. Stepping through the proof -/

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

/-! ## 5. When a step is wrong -/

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

-- The same chain with positions: the error is on the second line of the chain.
/--
@ +3:27...31
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
@ +3:24...31
error: unsolved goals
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4
-/
#guard_msgs (positions := true) in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by ring
    _ = 4 := by norm_num

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x : ℝ
h : 2 * x + 3 = 11
⊢ x = -3 / 2 + x
-/
#guard_msgs in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 5 / 2 := by
  calc x = (2 * x + 3) / 2 - 3 := by ring
    _ = 11 / 2 - 3 := by rw [h]
    _ = 5 / 2 := by norm_num

-- With positions: the error is on the first line of the chain, and nowhere else.
/--
@ +2:37...41
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
@ +2:34...41
error: unsolved goals
x : ℝ
h : 2 * x + 3 = 11
⊢ x = -3 / 2 + x
-/
#guard_msgs (positions := true) in
example (x : ℝ) (h : 2 * x + 3 = 11) : x = 5 / 2 := by
  calc x = (2 * x + 3) / 2 - 3 := by ring
    _ = 11 / 2 - 3 := by rw [h]
    _ = 5 / 2 := by norm_num

/-- info: [7 / 2, -1 / 2, -3 / 2] -/
#guard_msgs in
#eval [((2 * 5 + 3) / 2 - 3 : ℚ), (2 * 1 + 3) / 2 - 3, (2 * 0 + 3) / 2 - 3]

/-! ## Questions -/

/--
error: unsolved goals
x : ℝ
h : 3 * x + 1 = 13
⊢ False
-/
#guard_msgs in
example (x : ℝ) (h : 3 * x + 1 = 13) : x = 11 / 3 := by
  calc x = ((3 * x + 1) - 1) / 3 := by ring
    _ = (13 - 1) / 3 := by rw [h]
    _ = 11 / 3 := by norm_num

-- With positions: the error is on the third line of the chain.
/--
@ +4:18...29
error: unsolved goals
x : ℝ
h : 3 * x + 1 = 13
⊢ False
-/
#guard_msgs (positions := true) in
example (x : ℝ) (h : 3 * x + 1 = 13) : x = 11 / 3 := by
  calc x = ((3 * x + 1) - 1) / 3 := by ring
    _ = (13 - 1) / 3 := by rw [h]
    _ = 11 / 3 := by norm_num

/-! ## Lab

Exercise 6's chain as the learner first completes it: Lean refuses the first step only. -/

/--
@ +2:39...43
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
@ +2:36...43
error: unsolved goals
x : ℝ
h : 4 * x - 6 = 10
⊢ x = -3 + x
-/
#guard_msgs (positions := true) in
example (x : ℝ) (h : 4 * x - 6 = 10) : x = 1 := by
  calc x = ((4 * x - 6) - 6) / 4 := by ring
    _ = (10 - 6) / 4 := by rw [h]
    _ = 1 := by norm_num

end L14
