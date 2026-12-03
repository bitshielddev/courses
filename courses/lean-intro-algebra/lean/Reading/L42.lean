module

public import Mathlib

/-! # Lesson 42 · The quadratic formula -/

public section

namespace L42

/-- info: [4, 25] -/
#guard_msgs in
#eval [(-4 : ℚ)^2 - 4 * 1 * 3, (1 : ℚ)^2 - 4 * 2 * (-3)]

theorem discriminant_identity (a b c x : ℝ) :
    (2 * a * x + b)^2 = 4 * a * (a * x^2 + b * x + c) + (b^2 - 4 * a * c) := by
  ring

theorem formula_with_witness (a b c s x : ℝ) (ha : a ≠ 0) (hs : discrim a b c = s * s) :
    a * (x * x) + b * x + c = 0 ↔ x = (-b + s) / (2 * a) ∨ x = (-b - s) / (2 * a) := by
  exact quadratic_eq_zero_iff ha hs x

theorem course_formula (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ x = 3 ∨ x = 1 := by
  have ha : (1 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (1 : ℝ) (-4) 3 = 2 * 2 := by norm_num [discrim]
  have form : x^2 - 4 * x + 3 = 1 * (x * x) + (-4) * x + 3 := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num

theorem second_formula (x : ℝ) : 2 * x^2 + x - 3 = 0 ↔ x = 1 ∨ x = -3 / 2 := by
  have ha : (2 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (2 : ℝ) 1 (-3) = 5 * 5 := by norm_num [discrim]
  have form : 2 * x^2 + x - 3 = 2 * (x * x) + 1 * x + (-3) := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num

end L42
