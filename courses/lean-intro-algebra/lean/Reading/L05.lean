module

public import Mathlib

/-!
# Lesson 5 · When the claim is false

Every piece of Lean that lesson 5 quotes, with the output it shows, in reading order.
-/

public section

namespace L05

/-! ## 1. A claim Lean will not accept -/

/-- info: 4 -/
#guard_msgs in
#eval (2 + 2 : ℚ)

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : (2 : ℚ) + 2 = 5 := by
  norm_num

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : (1 / 2 + 1 / 3 : ℚ) = 2 / 5 := by
  norm_num

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : (2 : ℚ) / 3 < 3 / 5 := by
  norm_num

/-! ## 2. No command proves a false claim -/

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example : (2 : ℚ) + 2 = 5 := by
  sorry

/-! ## 3. True in one type and false in another -/

/-- info: 5 -/
#guard_msgs in
#eval (3 : ℕ) - 5 + 5

/-- info: 3 -/
#guard_msgs in
#eval (3 : ℤ) - 5 + 5

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : (3 : ℕ) - 5 + 5 = 3 := by
  norm_num

example : (3 : ℤ) - 5 + 5 = 3 := by
  norm_num

/-- info: 6 -/
#guard_msgs in
#eval (7 : ℕ) / 2 * 2

/-- info: 6 -/
#guard_msgs in
#eval (7 : ℤ) / 2 * 2

/-- info: 7 -/
#guard_msgs in
#eval (7 : ℚ) / 2 * 2

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : (7 : ℕ) / 2 * 2 = 7 := by
  norm_num

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : (7 : ℤ) / 2 * 2 = 7 := by
  norm_num

example : (7 : ℚ) / 2 * 2 = 7 := by
  norm_num

/-! ## 4. Repairing a statement -/

example : (2 : ℚ) + 2 = 4 := by
  norm_num

example : (3 : ℕ) - 5 + 5 = 5 := by
  norm_num

example : (7 : ℕ) / 2 * 2 = 6 := by
  norm_num

/-- info: 5 / 6 -/
#guard_msgs in
#eval (1 / 2 + 1 / 3 : ℚ)

example : (1 / 2 + 1 / 3 : ℚ) = 5 / 6 := by
  norm_num

end L05
