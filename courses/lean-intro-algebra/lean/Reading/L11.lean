module

public import Mathlib

/-!
# Lesson 11 · Tests are not proofs

Every piece of Lean that lesson 11 quotes, with the output it shows, in reading order.
-/

public section

namespace L11

/-! ## 1. A tempting claim -/

/-- info: [[14, 14], [144, 144]] -/
#guard_msgs in
#eval [[(2 * (3 + 4) : ℚ), 2 * 3 + 2 * 4], [((3 * 4)^2 : ℚ), 3^2 * 4^2]]

/-- info: [[49, 49], [1 / 4, 1 / 4], [25, 25]] -/
#guard_msgs in
#eval [[(0 + 7 : ℚ)^2, 0^2 + 7^2],
  [(0 + 1 / 2 : ℚ)^2, 0^2 + (1 / 2)^2],
  [(5 + 0 : ℚ)^2, 5^2 + 0^2]]

/-- info: [[25, 13], [25, 17], [16, 17 / 2]] -/
#guard_msgs in
#eval [[(3 + 2 : ℚ)^2, 3^2 + 2^2],
  [(4 + 1 : ℚ)^2, 4^2 + 1^2],
  [(5 / 2 + 3 / 2 : ℚ)^2, (5 / 2)^2 + (3 / 2)^2]]

/-! ## 2. `ring` fails, and shows what is missing -/

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
a b : ℝ
⊢ a * b * 2 + a ^ 2 + b ^ 2 = a ^ 2 + b ^ 2
-/
#guard_msgs in
example (a b : ℝ) : (a + b)^2 = a^2 + b^2 := by
  ring

/-- info: [[12, 12], [8, 8], [15 / 2, 15 / 2], [0, 0]] -/
#guard_msgs in
#eval [[(3 + 2 : ℚ)^2 - (3^2 + 2^2), 2 * 3 * 2],
  [(4 + 1 : ℚ)^2 - (4^2 + 1^2), 2 * 4 * 1],
  [(5 / 2 + 3 / 2 : ℚ)^2 - ((5 / 2)^2 + (3 / 2)^2), 2 * (5 / 2) * (3 / 2)],
  [(0 + 7 : ℚ)^2 - (0^2 + 7^2), 2 * 0 * 7]]

/-! ## 3. `plausible` searches for a counterexample -/

/--
error:
===================
Found a counter-example!
a := 1
b := -1
issue: 0 = 2 does not hold
(0 shrinks)
-------------------
-/
#guard_msgs in
example (a b : ℚ) : (a + b)^2 = a^2 + b^2 := by
  plausible (config := { randomSeed := some 42 })

/-- info: [0, 2] -/
#guard_msgs in
#eval [(1 + -1 : ℚ)^2, 1^2 + (-1)^2]

/--
error:
===================
Found a counter-example!
a := (-1 : Rat)/2
b := 2
issue: (9 : Rat)/4 = (17 : Rat)/4 does not hold
(0 shrinks)
-------------------
-/
#guard_msgs in
example (a b : ℚ) : (a + b)^2 = a^2 + b^2 := by
  plausible (config := { randomSeed := some 2 })

/-- info: [9 / 4, 17 / 4] -/
#guard_msgs in
#eval [(-1 / 2 + 2 : ℚ)^2, (-1 / 2)^2 + 2^2]

/--
error: Failed to create a `testable` instance for `∀ (a b : ℝ), (a + b) ^ 2 = a ^ 2 + b ^ 2`.
What to do:
1. make sure that the types you are using have `Plausible.SampleableExt` instances
 (you can use `#sample my_type` if you are unsure);
2. make sure that the relations and predicates that your proposition use are decidable;
3. if your hypothesis is big consider increasing `set_option synthInstance.maxSize` to a
    
  higher power of two
    
4. make sure that instances of `Plausible.Testable` exist that, when combined,
  apply to your decorated proposition:
```
Plausible.NamedBinder "a" (∀ (a : ℝ), Plausible.NamedBinder "b" (∀ (b : ℝ), (a + b) ^ 2 = a ^ 2 + b ^ 2))
```

Use `set_option trace.Meta.synthInstance true` to understand what instances are missing.

Try this:
set_option trace.Meta.synthInstance true
#synth Plausible.Testable (Plausible.NamedBinder "a"
  (∀ (a : ℝ), Plausible.NamedBinder "b" (∀ (b : ℝ), (a + b) ^ 2 = a ^ 2 + b ^ 2)))
-/
#guard_msgs in
example (a b : ℝ) : (a + b)^2 = a^2 + b^2 := by
  plausible (config := { randomSeed := some 42 })

/--
info: Unable to find a counter-example
---
warning: declaration uses `sorry`
-/
#guard_msgs in
example (a b : ℚ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  plausible (config := { randomSeed := some 42 })

/-! ## 4. One counterexample, or a thousand passing tests -/

def cubed (x : ℚ) : ℚ := x^3

def rival (x : ℚ) : ℚ := 3 * x^2 - 2 * x

/-- info: [[0, 0], [1, 1], [8, 8]] -/
#guard_msgs in
#eval [[cubed 0, rival 0], [cubed 1, rival 1], [cubed 2, rival 2]]

/-- info: [27, 21] -/
#guard_msgs in
#eval [cubed 3, rival 3]

/-- info: [[64, 40], [1 / 8, -1 / 4], [-1, 5]] -/
#guard_msgs in
#eval [[cubed 4, rival 4], [cubed (1 / 2), rival (1 / 2)], [cubed (-1), rival (-1)]]

theorem rival_gap (x : ℝ) : x^3 - (3 * x^2 - 2 * x) = x * (x - 1) * (x - 2) := by
  ring

/--
error:
===================
Found a counter-example!
x := -1
issue: -1 = 5 does not hold
(1 shrinks)
-------------------
-/
#guard_msgs in
example (x : ℚ) : x^3 = 3 * x^2 - 2 * x := by
  plausible (config := { randomSeed := some 42 })

/-! ## 5. Three words -/

theorem square_of_sum (a b : ℝ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  ring

/-! ## Questions -/

/--
info: Unable to find a counter-example
---
warning: declaration uses `sorry`
-/
#guard_msgs in
example (a b : ℚ) : (a - b)^2 = a^2 - 2 * a * b + b^2 := by
  plausible (config := { randomSeed := some 42 })

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
x : ℝ
⊢ 9 + x * 6 + x ^ 2 = 9 + x ^ 2
-/
#guard_msgs in
example (x : ℝ) : (x + 3)^2 = x^2 + 9 := by
  ring

end L11
