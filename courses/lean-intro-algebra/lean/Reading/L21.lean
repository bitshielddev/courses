module

public import Mathlib

/-!
# Lesson 21 · Two conditions at once

Examples and outputs for the reading, in lesson order.
-/

public section

namespace L21

/-! ## Test the lower end -/

/-- info: false -/
#guard_msgs in
#eval (1 : ℚ) < 1

/-! ## Test an interior point -/

/-- info: true -/
#guard_msgs in
#eval (1 : ℚ) < 2 ∧ (2 : ℚ) < 3

/-! ## Test the upper end -/

/-- info: false -/
#guard_msgs in
#eval (1 : ℚ) < 3 ∧ (3 : ℚ) < 3

/-! ## Build an interval -/

theorem two_inside : (1 : ℝ) < 2 ∧ (2 : ℝ) < 3 := by
  constructor
  · norm_num
  · norm_num

/-! ## Use an interval -/

theorem upper_room (x : ℝ) (h : 1 < x ∧ x < 3) : 0 < 3 - x := by
  obtain ⟨hlo, hhi⟩ := h
  linarith

/-! ## Use the upper comparison -/

theorem below_four (x : ℝ) (h : 1 < x ∧ x < 3) : x < 4 := by
  obtain ⟨hlo, hhi⟩ := h
  linarith

/-! ## The two facts -/

/--
trace: x : ℝ
hlo : 1 < x
hhi : x < 3
⊢ x < 4
-/
#guard_msgs in
example (x : ℝ) (h : 1 < x ∧ x < 3) : x < 4 := by
  obtain ⟨hlo, hhi⟩ := h
  trace_state
  linarith

/-! ## Map the interval -/

theorem double_interval (x : ℝ) (h : 1 < x ∧ x < 3) : 2 < 2 * x ∧ 2 * x < 6 := by
  obtain ⟨hlo, hhi⟩ := h
  constructor
  · linarith
  · linarith

end L21
