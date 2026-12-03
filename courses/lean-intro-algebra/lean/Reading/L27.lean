module

public import Mathlib

/-!
# Lesson 27 · Equations with fractions

Worked examples and recorded messages from the reading.
-/

public section

namespace L27

/-! ### Find a candidate -/

/-- info: [6, 3, 2, 0] -/
#guard_msgs in
#eval [(6 / 1 : ℚ), 6 / 2, 6 / 3, 6 / 0]

/-! ### A step inside the hypothesis -/

/--
trace: x : ℝ
hx : x ≠ 0
h : 6 = x * 3
⊢ x = 2
-/
#guard_msgs in
example (x : ℝ) (hx : x ≠ 0) (h : 6 / x = 3) : x = 2 := by
  field_simp at h
  trace_state
  linarith

/-! ### The complete solution -/

theorem six_over (x : ℝ) (hx : x ≠ 0) : 6 / x = 3 ↔ x = 2 := by
  constructor
  · intro h
    field_simp at h
    linarith
  · intro h
    rw [h]
    norm_num

/-! ### A false candidate -/

/-- info: [[0, 0], [4, 3]] -/
#guard_msgs in
#eval [[((1 + 2) / (1 - 1) : ℚ), 3 / (1 - 1)],
  [((2 + 2) / (2 - 1)), 3 / (2 - 1)]]

/-! ### Exclude the candidate -/

theorem no_admissible_input (x : ℝ) (hx : x ≠ 1) :
    (x + 2) / (x - 1) ≠ 3 / (x - 1) := by
  intro h
  have hd : x - 1 ≠ 0 := sub_ne_zero.mpr hx
  field_simp at h
  exact hx (by linarith)

/-! ### A denominator equal to zero -/

/-- info: [0, 0] -/
#guard_msgs in
#eval [((1 + 2) / (1 - 1) : ℚ), 1 - 1]

end L27
