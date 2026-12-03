module

public import Mathlib

/-!
# Lesson 4 · Functions you can run and reason about

Every piece of Lean that lesson 4 quotes, with the output it shows, in reading order.
-/

public section

namespace L04

/-! ## 1. A function is a rule -/

def fq (x : ℚ) : ℚ := x^2 + 1

/-- info: [5, 2, 1, 2, 5] -/
#guard_msgs in
#eval [fq (-2), fq (-1), fq 0, fq 1, fq 2]

/-- info: [5 / 4, 13 / 4, 10] -/
#guard_msgs in
#eval [fq (1 / 2), fq (3 / 2), fq 3]

/--
error: Could not synthesize a `ToExpr`, `Repr`, or `ToString` instance for type
  ℚ → ℚ
-/
#guard_msgs in
#eval fq -2

/-- info: 1 -/
#guard_msgs in
#eval fq 1 / 2

/-! ## 2. Two copies -/

def f (x : ℝ) : ℝ := x^2 + 1

/-- info: Real.ofCauchy (sorry /- 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, ... -/) -/
#guard_msgs in
#eval f 2

/--
error: Application type mismatch: The argument
  √2
has type
  ℝ
but is expected to have type
  ℚ
in the application
  fq √2
-/
#guard_msgs in
#eval fq (Real.sqrt 2)

example : f (Real.sqrt 2) = 3 := by
  norm_num [f]

/-! ## 3. Proving one value -/

theorem f_two : f 2 = 5 := by
  norm_num [f]

/--
error: unsolved goals
⊢ f 2 = 5
-/
#guard_msgs in
example : f 2 = 5 := by
  norm_num

/-- trace: ⊢ 2 ^ 2 + 1 = 5 -/
#guard_msgs in
example : f 2 = 5 := by
  unfold f
  trace_state
  norm_num

example : f 2 = 5 := by
  unfold f
  norm_num

/--
error: Tactic `rfl` failed: The left-hand side
  f 2
is not definitionally equal to the right-hand side
  5

⊢ f 2 = 5
-/
#guard_msgs in
example : f 2 = 5 := by
  rfl

/--
error: Tactic `rfl` failed: The left-hand side
  fq 2
is not definitionally equal to the right-hand side
  5

⊢ fq 2 = 5
-/
#guard_msgs in
example : fq 2 = 5 := by
  rfl

/--
error: unsolved goals
⊢ 2 ^ 2 + 1 = 5
-/
#guard_msgs in
example : f 2 = 5 := by
  simp [f]

/-! ## 4. Every input at once -/

theorem f_even (x : ℝ) : f (-x) = f x := by
  unfold f
  ring

/--
trace: x : ℝ
⊢ (-x) ^ 2 + 1 = x ^ 2 + 1
-/
#guard_msgs in
example (x : ℝ) : f (-x) = f x := by
  unfold f
  trace_state
  ring

/--
error: linarith failed to find a contradiction
x : ℝ
a✝ : x ^ 2 + 1 < 1
⊢ False
failed
-/
#guard_msgs in
example (x : ℝ) : f x ≥ 1 := by
  unfold f
  linarith

/-- info: sq_nonneg 3 : 0 ≤ 3 ^ 2 -/
#guard_msgs in
#check sq_nonneg (3 : ℝ)

theorem f_ge_one (x : ℝ) : f x ≥ 1 := by
  unfold f
  have h : 0 ≤ x^2 := sq_nonneg x
  linarith

/--
trace: x : ℝ
h : 0 ≤ x ^ 2
⊢ x ^ 2 + 1 ≥ 1
-/
#guard_msgs in
example (x : ℝ) : f x ≥ 1 := by
  unfold f
  have h : 0 ≤ x^2 := sq_nonneg x
  trace_state
  linarith

example (x : ℝ) : 0 ≤ x^2 := by
  exact sq_nonneg x

/--
error: Type mismatch
  sq_nonneg x
has type
  0 ≤ x ^ 2
but is expected to have type
  1 ≤ x ^ 2 + 1

Note: The following definitions were not unfolded because their definition is not exposed:
  Real.instLE ↦ 4
-/
#guard_msgs in
example (x : ℝ) : 1 ≤ x^2 + 1 := by
  exact sq_nonneg x

/--
error:
===================
Found a counter-example!
x := 0
issue: 1 < 1 does not hold
(0 shrinks)
-------------------
-/
#guard_msgs in
example (x : ℚ) : fq x > 1 := by
  plausible (config := { randomSeed := some 42 })

/-! ## 5. Functions without names -/

/-- info: 7 -/
#guard_msgs in
#eval (fun x : ℚ => 2 * x + 1) 3

/-- info: [1, 3, 5, 7] -/
#guard_msgs in
#eval [0, 1, 2, 3].map (fun x : ℚ => 2 * x + 1)

/-- info: [5, 2, 1, 2, 5] -/
#guard_msgs in
#eval [-2, -1, 0, 1, 2].map fq

/-- info: fun x ↦ 2 * x + 1 : ℝ → ℝ -/
#guard_msgs in
#check fun x : ℝ => 2 * x + 1

example : (fun x : ℝ => 2 * x + 1) 3 = 7 := by
  norm_num

def gq (x : ℚ) : ℚ := 2 * x + 1

def g (x : ℝ) : ℝ := 2 * x + 1

theorem g_increasing (a b : ℝ) (h : a < b) : g a < g b := by
  unfold g
  linarith

/-- info: 2 -/
#guard_msgs in
#eval (fun x : ℚ => x^3 - 3 * x) 2

/-! ## 6. noncomputable -/

namespace Broken

/--
error: failed to compile definition, consider marking it as 'noncomputable' because it depends on 'Real.instDivInvMonoid', which is 'noncomputable'
-/
#guard_msgs in
def recip (x : ℝ) : ℝ := 1 / x

end Broken

noncomputable def recip (x : ℝ) : ℝ := 1 / x

/--
error: failed to compile definition, consider marking it as 'noncomputable' because it depends on 'recip', which is 'noncomputable'
-/
#guard_msgs in
#eval recip 2

example : recip 2 = 1 / 2 := by
  norm_num [recip]

example : recip 0 = 0 := by
  norm_num [recip]

def recipq (x : ℚ) : ℚ := 1 / x

/-- info: [1 / 4, 0] -/
#guard_msgs in
#eval [recipq 4, recipq 0]

/-! ## 7. Change over an interval -/

def averageRate (p : ℚ → ℚ) (a b : ℚ) : ℚ :=
  (p b - p a) / (b - a)

/-- info: [1, 3, 5] -/
#guard_msgs in
#eval [averageRate fq 0 1, averageRate fq 1 2, averageRate fq 2 3]

/-- info: [-2, 0, 4] -/
#guard_msgs in
#eval [averageRate fq (-2) 0, averageRate fq (-1) 1, averageRate fq 1 3]

/-- info: [2, 2, 2] -/
#guard_msgs in
#eval [averageRate gq 0 1, averageRate gq (-3) 2, averageRate gq 5 (21 / 4)]

/-- info: 0 -/
#guard_msgs in
#eval averageRate fq 1 1

noncomputable def realRate (p : ℝ → ℝ) (a b : ℝ) : ℝ :=
  (p b - p a) / (b - a)

theorem rate_one_two : realRate f 1 2 = 3 := by
  norm_num [realRate, f]

theorem rate_same_point (a : ℝ) : realRate f a a = 0 := by
  norm_num [realRate]

end L04
