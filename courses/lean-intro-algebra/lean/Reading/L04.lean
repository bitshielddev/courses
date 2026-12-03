module

public import Mathlib

/-!
# Lesson 4 · From a result to a claim

Every piece of Lean that lesson 4 quotes, with the output it shows, in reading order.
-/

public section

namespace L04

/-! ## 1. A result and a claim -/

/-- info: 1 / 2 -/
#guard_msgs in
#eval (1 / 3 + 1 / 6 : ℚ)

example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  norm_num

/-! ## 2. One symbol at a time -/

example : (1 : ℚ) / 3 + 1 / 6 = 1 / 2 := by
  norm_num

/-- info: [0, 0] -/
#guard_msgs in
#eval [1 / 3 + 1 / 6, 1 / 2]

example : 1 / 3 + 1 / 6 = 1 / 2 := by
  norm_num

/-! ## 3. Silence means yes -/

/-- trace: ⊢ 1 / 3 + 1 / 6 = 1 / 2 -/
#guard_msgs in
example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  trace_state
  norm_num

/-! ## 4. A hole, with a warning -/

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example : (1 / 2 + 1 / 4 : ℚ) = 3 / 4 := by
  sorry

example : (1 / 2 + 1 / 4 : ℚ) = 3 / 4 := by
  norm_num

/-! ## 5. What `norm_num` can prove -/

/-- info: 1 / 30 -/
#guard_msgs in
#eval (7 / 10 - 2 / 3 : ℚ)

example : (2 : ℚ) / 3 < 7 / 10 := by
  norm_num

example : (2 / 4 : ℚ) ≤ 1 / 2 := by
  norm_num

example : (1 / 3 : ℚ) ≠ 3 / 10 := by
  norm_num

example : (7 : ℕ) / 2 = 3 := by
  norm_num

example : (-7 : ℤ) / 2 = -4 := by
  norm_num

example : (3 : ℕ) - 5 = 0 := by
  norm_num

end L04
