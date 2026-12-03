module

public import Mathlib

/-!
# Lesson 24 · The zero that hides

Worked examples and recorded messages from the reading.
-/

public section

namespace L24

/-! ### Three quotients -/

/-- info: [1, 1, 0] -/
#guard_msgs in
#eval [(5 / 5 : ℚ), (-3) / (-3), 0 / 0]

/-! ### Ratios and zero -/

/-- info: [0, 0, 0] -/
#guard_msgs in
#eval [(7 / 0 : ℚ), 0 / 7, 0 / 0]

/-! ### A missing premise -/

/--
error: unsolved goals
x : ℝ
⊢ x ≠ 0
-/
#guard_msgs in
example (x : ℝ) : x / x = 1 := by
  rw [div_self]

/-! ### The self quotient -/

theorem self_quotient (x : ℝ) (hx : x ≠ 0) : x / x = 1 := by
  exact div_self hx

/-! ### Common factor -/

theorem erase_factor (a d : ℝ) (hd : d ≠ 0) : a * d / d = a := by
  exact mul_div_cancel_right₀ a hd

/-! ### Before cancellation -/

/-- info: [0, 0] -/
#guard_msgs in
#eval [(2 * (1 - 1) : ℚ), 1 * (1 - 1)]

/-! ### After division -/

/-- info: [0, 0] -/
#guard_msgs in
#eval [(2 * (1 - 1) / (1 - 1) : ℚ), 1 * (1 - 1) / (1 - 1)]

end L24
