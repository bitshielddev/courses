module

public import Mathlib

/-!
# Lesson 6 · The numbers the maths is about

Every piece of Lean that lesson 6 quotes, with the output it shows, in reading order.
-/

public section

namespace L06

/-! ## 1. Points that are not fractions -/

/-- info: 5 / 12 -/
#guard_msgs in
#eval ((1 / 3 + 1 / 2) / 2 : ℚ)

/-! ## 2. Why real division will not run -/

/-- info: 1 / 3 : ℝ -/
#guard_msgs in
#check (1 / 3 : ℝ)

/--
error: failed to compile definition, consider marking it as 'noncomputable' because it depends on 'Real.instDivInvMonoid', which is 'noncomputable'
-/
#guard_msgs in
#eval (1 / 3 : ℝ)

/-- info: Real.ofCauchy (sorry /- 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, ... -/) -/
#guard_msgs in
#eval (2 : ℝ) + 2

/-! ## 3. Facts about real numbers can still be proved -/

example : (1 / 3 + 1 / 6 : ℝ) = 1 / 2 := by
  norm_num

example : (2 : ℝ) / 3 < 7 / 10 := by
  norm_num

example : (1 / 3 : ℝ) ≠ 3 / 10 := by
  norm_num

example : (7 : ℝ) / 2 * 2 = 7 := by
  norm_num

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : (2 : ℝ) + 2 = 5 := by
  norm_num

/-! ## 4. Run on ℚ, prove on ℝ -/

/-- info: 41 / 42 -/
#guard_msgs in
#eval (1 / 2 + 1 / 3 + 1 / 7 : ℚ)

example : (1 / 2 + 1 / 3 + 1 / 7 : ℝ) = 41 / 42 := by
  norm_num

/-- info: 0.976190 -/
#guard_msgs in
#eval (1 / 2 + 1 / 3 + 1 / 7 : Float)

end L06
