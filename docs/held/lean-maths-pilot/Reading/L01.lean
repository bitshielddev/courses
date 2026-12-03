module

public import Mathlib

/-!
# Lesson 1 · Numbers you can trust

Every piece of Lean that lesson 1 quotes, with the output it shows, in reading order.
-/

public section

namespace L01

/-! ## 2. The first file in the workbook -/

/-- info: 1 / 2 -/
#guard_msgs in
#eval (1 / 3 + 1 / 6 : ℚ)

/-! ## 3. Fractions that stay exact -/

/-- info: 3 / 2 -/
#guard_msgs in
#eval (6 / 4 : ℚ)

/-- info: 2 -/
#guard_msgs in
#eval (4 / 2 : ℚ)

/-- info: -1 / 12 -/
#guard_msgs in
#eval (2 / 3 - 3 / 4 : ℚ)

/-- info: 0.300000 -/
#guard_msgs in
#eval 0.1 + 0.2

/-- info: false -/
#guard_msgs in
#eval 0.1 + 0.2 == 0.3

/-- info: 0.000000 -/
#guard_msgs in
#eval 0.1 + 0.2 - 0.3

/-- info: 3 / 10 -/
#guard_msgs in
#eval (0.1 + 0.2 : ℚ)

/-- info: true -/
#guard_msgs in
#eval (0.1 + 0.2 : ℚ) == 0.3

/-- info: 0.000000 -/
#guard_msgs in
#eval (1e16 + 1 - 1e16 : Float)

/-- info: 1 -/
#guard_msgs in
#eval (10^16 + 1 - 10^16 : ℚ)

/-! ## 4. A number has a type -/

/-- info: 7 : ℕ -/
#guard_msgs in
#check 7

/-- info: -7 : ℤ -/
#guard_msgs in
#check -7

/-- info: 0.5 : Float -/
#guard_msgs in
#check 0.5

/-- info: 7 : ℚ -/
#guard_msgs in
#check (7 : ℚ)

/-- info: 3 -/
#guard_msgs in
#eval 7 / 2

/-- info: 1 -/
#guard_msgs in
#eval 7 % 2

/-- info: 0 -/
#guard_msgs in
#eval 3 - 5

/-- info: 7 / 2 -/
#guard_msgs in
#eval (7 / 2 : ℚ)

/-- info: -4 -/
#guard_msgs in
#eval (-7 : ℤ) / 2

/-- info: 1 -/
#guard_msgs in
#eval (-7 : ℤ) % 2

/-- info: -3 -/
#guard_msgs in
#eval (7 : ℤ) / (-2)

/-- info: 3 -/
#guard_msgs in
#eval ((7 / 2 : ℕ) : ℚ)

/-- info: 7 / 2 -/
#guard_msgs in
#eval (7 : ℚ) / 2

/-! ## 5. The real numbers cannot be run -/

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

/-! ## 6. From a result to a claim -/

/-- info: 1 / 3 + 1 / 6 = 1 / 2 : Prop -/
#guard_msgs in
#check (1 / 3 + 1 / 6 : ℚ) = 1 / 2

/-- info: 2 + 2 = 5 : Prop -/
#guard_msgs in
#check 2 + 2 = 5

example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  norm_num

/-- trace: ⊢ 1 / 3 + 1 / 6 = 1 / 2 -/
#guard_msgs in
example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  trace_state
  norm_num

theorem sixths : (1 / 3 + 1 / 6 : ℝ) = 1 / 2 := by
  norm_num

example : (2 : ℚ) / 3 < 7 / 10 := by
  norm_num

example : (2 : ℝ)^10 = 1024 := by
  norm_num

example : (7 : ℕ) / 2 = 3 := by
  norm_num

/-! ## 7. A false claim -/

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : (2 : ℝ) + 2 = 5 := by
  norm_num

/--
error: unsolved goals
a b : ℝ
⊢ (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2
-/
#guard_msgs in
example (a b : ℝ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  norm_num

/--
error: Tactic `decide` failed to reduce
  @decide (1 / 3 + 1 / 6 = 1 / 2) (instDecidableEqRat (1 / 3 + 1 / 6) (1 / 2))
to `true` or `false`.

After unfolding the instances `instDecidableEqRat`, `Int.decEq`, `Int.instDecidableEq`, and `instDecidableEqRat.decEq`, reduction got stuck at
  match ((1 / 3).add (1 / 6)).num, (Rat.mul 1 (Rat.inv 2)).num with
  | Int.ofNat a, Int.ofNat b =>
    match decEq a b with
    | { decide := true, reflects_decide := h } => isTrue ⋯
    | { decide := false, reflects_decide := h } => isFalse ⋯
  | Int.ofNat a, Int.negSucc a_1 => isFalse ⋯
  | Int.negSucc a, Int.ofNat a_1 => isFalse ⋯
  | Int.negSucc a, Int.negSucc b =>
    match decEq a b with
    | { decide := true, reflects_decide := h } => isTrue ⋯
    | { decide := false, reflects_decide := h } => isFalse ⋯
-/
#guard_msgs in
example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  decide

/--
error: Tactic `rfl` failed: The left-hand side
  1 / 3 + 1 / 6
is not definitionally equal to the right-hand side
  1 / 2

⊢ 1 / 3 + 1 / 6 = 1 / 2
-/
#guard_msgs in
example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  rfl

/-! ## 8. One convention to remember -/

/-- info: 0 -/
#guard_msgs in
#eval (1 : ℚ) / 0

/-- info: 0 -/
#guard_msgs in
#eval 1 / 0

/-- info: inf -/
#guard_msgs in
#eval (1 : Float) / 0

/-- info: div_zero 1 : 1 / 0 = 0 -/
#guard_msgs in
#check div_zero (1 : ℚ)

example : (1 : ℝ) / 0 = 0 := by
  norm_num

/-- info: div_mul_cancel₀ 2 : 3 ≠ 0 → 2 / 3 * 3 = 2 -/
#guard_msgs in
#check div_mul_cancel₀ (2 : ℚ) (b := 3)

/-- info: div_mul_cancel₀ 1 : 0 ≠ 0 → 1 / 0 * 0 = 1 -/
#guard_msgs in
#check div_mul_cancel₀ (1 : ℚ) (b := 0)

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : (1 : ℚ) / 0 * 0 = 1 := by
  norm_num

/-! ## The lab: a hole marked `sorry` -/

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example : (1 / 2 + 1 / 4 + 1 / 8 + 1 / 16 : ℚ) = 15 / 16 := by
  sorry

end L01
