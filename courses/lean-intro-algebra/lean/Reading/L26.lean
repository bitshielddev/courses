module

public import Mathlib

/-!
# Lesson 26 · Fractions with letters

Worked examples and recorded messages from the reading.
-/

public section

namespace L26

/-! ### An ordinary sum -/

/-- info: [5 / 12, 5 / 12] -/
#guard_msgs in
#eval [(1 / 6 + 1 / 4 : ℚ), (4 + 6) / (6 * 4)]

/-! ### Test the exclusions -/

/-- info: [[7 / 10, 7 / 10], [1 / 5, 0]] -/
#guard_msgs in
#eval [[(1 / 2 + 1 / 5 : ℚ), (2 + 5) / (2 * 5)], [1 / 0 + 1 / 5, (0 + 5) / (0 * 5)]]

/-! ### Add reciprocals -/

theorem add_reciprocals (a b : ℝ) (ha : a ≠ 0) (hb : b ≠ 0) :
    1 / a + 1 / b = (a + b) / (a * b) := by
  field_simp
  ring

/-! ### After clearing -/

/--
trace: a b : ℝ
ha : a ≠ 0
hb : b ≠ 0
⊢ b + a = a + b
-/
#guard_msgs in
example (a b : ℝ) (ha : a ≠ 0) (hb : b ≠ 0) :
    1 / a + 1 / b = (a + b) / (a * b) := by
  field_simp
  trace_state
  ring

/-! ### Cancel a letter -/

theorem cancel_letter (x : ℝ) (hx : x ≠ 0) : (x^2 + x) / x = x + 1 := by
  field_simp

/-! ### The missing input -/

/-- info: [[4, 4], [0, 1]] -/
#guard_msgs in
#eval [[((3^2 + 3) / 3 : ℚ), 3 + 1], [((0^2 + 0) / 0), 0 + 1]]

/-! ### Without the fact -/

/--
error: unsolved goals
x : ℝ
⊢ x * (x + 1) / x = x + 1
-/
#guard_msgs in
example (x : ℝ) : (x^2 + x) / x = x + 1 := by
  field_simp

end L26
