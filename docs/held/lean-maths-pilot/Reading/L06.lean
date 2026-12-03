module

public import Mathlib

/-!
# Lesson 6 · Your turn: the slope of x³

Every piece of Lean that lesson 6 quotes, with the output it shows, in reading order. The lesson
works x³ at the point 1, or stops one step short, so that the brief (x³ at 2) is left to the lab.
-/

public section

namespace L06

/-! ## 1. The brief, and computing at x = 1 -/

def cubeSlope (x h : ℚ) : ℚ :=
  ((x + h)^3 - x^3) / h

/-- info: [7, 331 / 100, 30301 / 10000, 3003001 / 1000000] -/
#guard_msgs in
#eval [1, 1 / 10, 1 / 100, 1 / 1000].map (cubeSlope 1)

/-- info: [1, 271 / 100, 29701 / 10000, 2997001 / 1000000] -/
#guard_msgs in
#eval [-1, -1 / 10, -1 / 100, -1 / 1000].map (cubeSlope 1)

-- The slopes the figure shows, one for each position of its slider.
/-- info: [7, 19 / 4, 331 / 100, 30301 / 10000] -/
#guard_msgs in
#eval [cubeSlope 1 1, cubeSlope 1 (1 / 2), cubeSlope 1 (1 / 10), cubeSlope 1 (1 / 100)]

/-! ## 2. Finding the identity -/

-- A guess by analogy with lesson 5, tested on rational numbers.
/--
error:
===================
Found a counter-example!
x := 1
h := -1
issue: -1 = -4 does not hold
(0 shrinks)
-------------------
-/
#guard_msgs in
example (x h : ℚ) : (x + h)^3 - x^3 = h * (3 * x^2 + h^2) := by
  plausible (config := { randomSeed := some 42 })

-- The counterexample, checked by hand: (left side, right side) at x = 1, h = -1.
/-- info: (-1, -4) -/
#guard_msgs in
#eval (((1 : ℚ) + -1)^3 - 1^3, (-1 : ℚ) * (3 * 1^2 + (-1)^2))

-- The same guess, given to `ring` over ℝ.
/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x h : ℝ
⊢ x * h ^ 2 * 3 + x ^ 2 * h * 3 + h ^ 3 = x ^ 2 * h * 3 + h ^ 3
-/
#guard_msgs in
example (x h : ℝ) : (x + h)^3 - x^3 = h * (3 * x^2 + h^2) := by
  ring

-- `plausible` on a true claim, lesson 5's identity: it gives up, and proves nothing.
/--
info: Unable to find a counter-example
---
warning: declaration uses `sorry`
-/
#guard_msgs in
example (x h : ℚ) : (x + h)^2 - x^2 = h * (2 * x + h) := by
  plausible (config := { randomSeed := some 42 })

/-! ## 3. Reading Lean's objections as directions -/

-- The average slope at 1 is not the slope at 1.
/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
h : ℝ
hh : h ≠ 0
⊢ h * 3 + h ^ 2 * 3 + h ^ 3 = h * 3
-/
#guard_msgs in
example (h : ℝ) (hh : h ≠ 0) : ((1 + h)^3 - 1^3) / h = 3 := by
  field_simp
  ring

-- An assumption the proof never uses.
/--
warning: Variable name `hx` is not explicitly referenced.

Hint: The binding can be removed (if unused) or named `_` (if used implicitly). Alternatively, prefix the name with `_` to silence this warning:
  [apply] _hx

Note: This linter can be disabled with `set_option linter.unusedVariables false`
-/
#guard_msgs in
example (x h : ℝ) (hh : h ≠ 0) (hx : x ≠ 0) :
    ((x + h)^2 - x^2) / h = 2 * x + h := by
  field_simp
  ring

-- A wrong number in a borrowed fact.
/--
error: Type mismatch
  h
has type
  HasDerivAt (fun x ↦ x ^ 3) 27 3
but is expected to have type
  HasDerivAt (fun x ↦ x ^ 3) 9 3
-/
#guard_msgs in
example : HasDerivAt (fun x : ℝ => x^3) 9 3 := by
  have h := hasDerivAt_pow 3 (3 : ℝ)
  norm_num at h
  exact h

-- What the lab's starter shows while its definition is still a hole.
namespace Hole

/-- warning: declaration uses `sorry` -/
#guard_msgs in
def cubeSlope (x h : ℚ) : ℚ :=
  sorry

/--
error: Aborting evaluation since the expression depends on the 'sorry' axiom, which can lead to runtime instability and crashes.

To attempt to evaluate anyway despite the risks, use the '#eval!' command.
-/
#guard_msgs in
#eval [1, 1 / 10, 1 / 100, 1 / 1000].map (cubeSlope 2)

end Hole

/-! ## 5. Two variations

### A sum: x² + 3x -/

theorem line_difference (x h : ℝ) : 3 * (x + h) - 3 * x = h * 3 := by
  ring

theorem sum_split (x h : ℝ) :
    (x + h)^2 + 3 * (x + h) - (x^2 + 3 * x) =
      ((x + h)^2 - x^2) + (3 * (x + h) - 3 * x) := by
  ring

/-! ### A quotient: 1/x -/

def invSlope (x h : ℚ) : ℚ :=
  (1 / (x + h) - 1 / x) / h

/-- info: [-1 / 6, -5 / 21, -50 / 201, -500 / 2001] -/
#guard_msgs in
#eval [1, 1 / 10, 1 / 100, 1 / 1000].map (invSlope 2)

/-- info: [-1 / 2, -5 / 19, -50 / 199, -500 / 1999] -/
#guard_msgs in
#eval [-1, -1 / 10, -1 / 100, -1 / 1000].map (invSlope 2)

theorem inv_average_slope (x h : ℝ) (hh : h ≠ 0) (hx : x ≠ 0) (hxh : x + h ≠ 0) :
    (1 / (x + h) - 1 / x) / h = -1 / (x * (x + h)) := by
  field_simp
  ring

/--
trace: x h : ℝ
hh : h ≠ 0
hx : x ≠ 0
hxh : x + h ≠ 0
⊢ x - (x + h) = -h
-/
#guard_msgs in
example (x h : ℝ) (hh : h ≠ 0) (hx : x ≠ 0) (hxh : x + h ≠ 0) :
    (1 / (x + h) - 1 / x) / h = -1 / (x * (x + h)) := by
  field_simp
  trace_state
  ring

-- Each assumption removed in turn: the denominator it covered stays in the goal.
/--
error: unsolved goals
x h : ℝ
hh : h ≠ 0
⊢ 1 / (x + h) - 1 / x = -(h / (x * (x + h)))
-/
#guard_msgs in
example (x h : ℝ) (hh : h ≠ 0) :
    (1 / (x + h) - 1 / x) / h = -1 / (x * (x + h)) := by
  field_simp

/--
error: unsolved goals
x h : ℝ
hh : h ≠ 0
hx : x ≠ 0
⊢ x / (x + h) - 1 = -(h / (x + h))
-/
#guard_msgs in
example (x h : ℝ) (hh : h ≠ 0) (hx : x ≠ 0) :
    (1 / (x + h) - 1 / x) / h = -1 / (x * (x + h)) := by
  field_simp

/--
error: unsolved goals
x h : ℝ
hh : h ≠ 0
hxh : x + h ≠ 0
⊢ 1 - (x + h) / x = -(h / x)
-/
#guard_msgs in
example (x h : ℝ) (hh : h ≠ 0) (hxh : x + h ≠ 0) :
    (1 / (x + h) - 1 / x) / h = -1 / (x * (x + h)) := by
  field_simp

/--
error: unsolved goals
x h : ℝ
hx : x ≠ 0
hxh : x + h ≠ 0
⊢ (x - (x + h)) / h = -1
-/
#guard_msgs in
example (x h : ℝ) (hx : x ≠ 0) (hxh : x + h ≠ 0) :
    (1 / (x + h) - 1 / x) / h = -1 / (x * (x + h)) := by
  field_simp

-- Each assumption is needed: (left side, right side) where one denominator is 0.
/-- info: [(0, -1 / 4), (1, 0), (1 / 4, 0)] -/
#guard_msgs in
#eval [(invSlope 2 0, -1 / (2 * (2 + 0) : ℚ)),
  (invSlope 0 1, -1 / (0 * (0 + 1) : ℚ)),
  (invSlope 2 (-2), -1 / (2 * (2 + -2) : ℚ))]

-- What Mathlib says about the slope of 1/x.
/--
info: hasDerivAt_inv.{u} {𝕜 : Type u} [NontriviallyNormedField 𝕜] {x : 𝕜} (x_ne_zero : x ≠ 0) :
  HasDerivAt (fun y ↦ y⁻¹) (-(x ^ 2)⁻¹) x
-/
#guard_msgs in
#check hasDerivAt_inv

/-! ## Questions -/

-- Question 1: the square's pattern copied onto the cube.
/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x h : ℝ
⊢ x * h ^ 2 * 3 + x ^ 2 * h * 3 + h ^ 3 = x * h ^ 2 * 6 + x ^ 2 * h * 9 + h ^ 3
-/
#guard_msgs in
example (x h : ℝ) : (x + h)^3 - x^3 = h * (3 * x + h)^2 := by
  ring

-- Question 3: a guess that is one term short.
/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x h : ℝ
⊢ x * h ^ 2 * 3 + x ^ 2 * h * 3 + h ^ 3 = x * h ^ 2 * 3 + x ^ 2 * h * 3
-/
#guard_msgs in
example (x h : ℝ) : (x + h)^3 - x^3 = h * (3 * x^2 + 3 * x * h) := by
  ring

end L06
