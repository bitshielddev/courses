module

public import Mathlib

/-!
# Lesson 5 · The slope of x²

Every piece of Lean that lesson 5 quotes, with the output it shows, in reading order.
-/

public section

namespace L05

/-! ## 1. Computing first -/

def averageSlope (x h : ℚ) : ℚ :=
  ((x + h)^2 - x^2) / h

/-- info: [7, 61 / 10, 601 / 100] -/
#guard_msgs in
#eval [averageSlope 3 1, averageSlope 3 (1 / 10), averageSlope 3 (1 / 100)]

/-- info: [8, 13 / 2] -/
#guard_msgs in
#eval [averageSlope 3 2, averageSlope 3 (1 / 2)]

/-- info: 6001 / 1000 -/
#guard_msgs in
#eval averageSlope 3 (1 / 1000)

/-- info: [5, 59 / 10, 599 / 100] -/
#guard_msgs in
#eval [averageSlope 3 (-1), averageSlope 3 (-1 / 10), averageSlope 3 (-1 / 100)]

/-- info: [11, 101 / 10, 1001 / 100] -/
#guard_msgs in
#eval [averageSlope 5 1, averageSlope 5 (1 / 10), averageSlope 5 (1 / 100)]

/-! ## 2. The identity behind the pattern -/

theorem difference_of_squares (x h : ℝ) :
    (x + h)^2 - x^2 = h * (2 * x + h) := by
  ring

/-! ## 3. Dividing needs an assumption -/

theorem slope_of_square (x h : ℝ) (hh : h ≠ 0) :
    ((x + h)^2 - x^2) / h = 2 * x + h := by
  field_simp
  ring

/--
trace: x h : ℝ
hh : h ≠ 0
⊢ (x + h) ^ 2 - x ^ 2 = h * (x * 2 + h)
-/
#guard_msgs in
example (x h : ℝ) (hh : h ≠ 0) :
    ((x + h)^2 - x^2) / h = 2 * x + h := by
  field_simp
  trace_state
  ring

/--
error: unsolved goals
x h : ℝ
⊢ ((x + h) ^ 2 - x ^ 2) / h = x * 2 + h
-/
#guard_msgs in
example (x h : ℝ) :
    ((x + h)^2 - x^2) / h = 2 * x + h := by
  field_simp

/-- info: 0 -/
#guard_msgs in
#eval averageSlope 3 0

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : ((3 + 0 : ℚ)^2 - 3^2) / 0 = 2 * 3 + 0 := by
  norm_num

/-! ## 5. What Mathlib says -/

/-- info: hasDerivAt_pow 2 3 : HasDerivAt (fun x ↦ x ^ 2) (↑2 * 3 ^ (2 - 1)) 3 -/
#guard_msgs in
#check hasDerivAt_pow 2 (3 : ℝ)

/--
trace: h : HasDerivAt (fun x ↦ x ^ 2) (↑2 * 3 ^ (2 - 1)) 3
⊢ HasDerivAt (fun x ↦ x ^ 2) 6 3
---
trace: h : HasDerivAt (fun x ↦ x ^ 2) 6 3
⊢ HasDerivAt (fun x ↦ x ^ 2) 6 3
-/
#guard_msgs in
example : HasDerivAt (fun x : ℝ => x^2) 6 3 := by
  have h := hasDerivAt_pow 2 (3 : ℝ)
  trace_state
  norm_num at h
  trace_state
  exact h

theorem slope_at_three : HasDerivAt (fun x : ℝ => x^2) 6 3 := by
  have h := hasDerivAt_pow 2 (3 : ℝ)
  norm_num at h
  exact h

/--
error: Type mismatch
  h
has type
  HasDerivAt (fun x ↦ x ^ 2) 6 3
but is expected to have type
  HasDerivAt (fun x ↦ x ^ 2) 7 3
-/
#guard_msgs in
example : HasDerivAt (fun x : ℝ => x^2) 7 3 := by
  have h := hasDerivAt_pow 2 (3 : ℝ)
  norm_num at h
  exact h

/-! ## 6. Every point at once -/

theorem slope_everywhere (x : ℝ) : HasDerivAt (fun x : ℝ => x^2) (2 * x) x := by
  have h := hasDerivAt_pow 2 x
  norm_num at h
  exact h

end L05
