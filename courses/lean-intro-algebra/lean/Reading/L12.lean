module

public import Mathlib

/-!
# Lesson 12 · Your turn: find an identity

Every piece of Lean that lesson 12 quotes, with the output it shows, in reading order. The
lesson works a smaller example, (n + 1)² − (n − 1)², and leaves its brief, (n + 1)² − n², to
the lab.
-/

public section

namespace L12

/-! ## 2. From a table to a conjecture -/

def gap (n : ℚ) : ℚ := (n + 1)^2 - (n - 1)^2

/-- info: [0, 4, 8, 12, 16, 20] -/
#guard_msgs in
#eval [gap 0, gap 1, gap 2, gap 3, gap 4, gap 5]

/-- info: [2, -12, 400] -/
#guard_msgs in
#eval [gap (1 / 2), gap (-3), gap 100]

/--
info: Unable to find a counter-example
---
warning: declaration uses `sorry`
-/
#guard_msgs in
example (n : ℚ) : (n + 1)^2 - (n - 1)^2 = 4 * n := by
  plausible (config := { randomSeed := some 42 })

theorem neighbour_squares (n : ℝ) : (n + 1)^2 - (n - 1)^2 = 4 * n := by
  ring

/-! ## 3. Lean's objections as directions -/

/-- info: [[0, 0], [4, 4]] -/
#guard_msgs in
#eval [[gap 0, 4 * 0^2], [gap 1, 4 * 1^2]]

/--
error:
===================
Found a counter-example!
n := 2
issue: 8 = 16 does not hold
(0 shrinks)
-------------------
-/
#guard_msgs in
example (n : ℚ) : (n + 1)^2 - (n - 1)^2 = 4 * n^2 := by
  plausible (config := { randomSeed := some 42 })

/-- info: [8, 16] -/
#guard_msgs in
#eval [gap 2, 4 * 2^2]

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
n : ℝ
⊢ n * 4 = n ^ 2 * 4
-/
#guard_msgs in
example (n : ℝ) : (n + 1)^2 - (n - 1)^2 = 4 * n^2 := by
  ring

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
n : ℝ
⊢ n * 4 = 4 + n * 4
-/
#guard_msgs in
example (n : ℝ) : (n + 1)^2 - (n - 1)^2 = 4 * n + 4 := by
  ring

/-- warning: declaration uses `sorry` -/
#guard_msgs in
theorem neighbour_squares_unfinished (n : ℝ) : (n + 1)^2 - (n - 1)^2 = sorry := by
  sorry

/-! ## Questions -/

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
n : ℝ
⊢ n * 4 = n * 2
-/
#guard_msgs in
example (n : ℝ) : (n + 1)^2 - (n - 1)^2 = 2 * n := by
  ring

/-- info: [24, 28] -/
#guard_msgs in
#eval [gap 6, gap 7]

end L12
