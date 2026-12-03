module

public import Mathlib

/-!
# Lesson 2 · Expressions that are always equal

Every piece of Lean that lesson 2 quotes, with the output it shows, in reading order.
-/

public section

namespace L02

/-! ## 1. Try numbers first -/

/-- info: [[25, 25], [25, 25], [16, 16], [4, 4], [1 / 36, 1 / 36]] -/
#guard_msgs in
#eval [[(3 + 2 : ℚ)^2, 3^2 + 2 * 3 * 2 + 2^2],
  [(4 + 1 : ℚ)^2, 4^2 + 2 * 4 * 1 + 1^2],
  [(5 / 2 + 3 / 2 : ℚ)^2, (5 / 2)^2 + 2 * (5 / 2) * (3 / 2) + (3 / 2)^2],
  [(-3 + 5 : ℚ)^2, (-3)^2 + 2 * (-3) * 5 + 5^2],
  [(1 / 2 + (-1 / 3) : ℚ)^2, (1 / 2)^2 + 2 * (1 / 2) * (-1 / 3) + (-1 / 3)^2]]

/-! ## 2. For every a and b -/

theorem square_of_sum (a b : ℝ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  ring

/-- info: square_of_sum 3 2 : (3 + 2) ^ 2 = 3 ^ 2 + 2 * 3 * 2 + 2 ^ 2 -/
#guard_msgs in
#check square_of_sum 3 2

/-- info: square_of_sum (√2) 1 : (√2 + 1) ^ 2 = √2 ^ 2 + 2 * √2 * 1 + 1 ^ 2 -/
#guard_msgs in
#check square_of_sum √2 1

/-- info: square_of_sum : ∀ (a b : ℝ), (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2 -/
#guard_msgs in
#check @square_of_sum

/-! ## 3. What `ring` does -/

theorem expand_product (x : ℝ) : (x + 2) * (x + 3) = x^2 + 5 * x + 6 := by
  ring

theorem difference_of_two_squares (a b : ℝ) : a^2 - b^2 = (a + b) * (a - b) := by
  ring

theorem cube_minus_one (x : ℝ) : (x - 1) * (x^2 + x + 1) = x^3 - 1 := by
  ring

theorem next_square (n : ℕ) : (n + 1)^2 = n^2 + 2 * n + 1 := by
  ring

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
a b : ℕ
⊢ a - b + b = a
-/
#guard_msgs in
example (a b : ℕ) : a - b + b = a := by
  ring

/-! ## 4. Why it is true on paper -/

/-- info: [[9, 6, 6, 4], [16, 4, 4, 1], [25 / 4, 15 / 4, 15 / 4, 9 / 4]] -/
#guard_msgs in
#eval [[(3 : ℚ)^2, 3 * 2, 2 * 3, 2^2],
  [(4 : ℚ)^2, 4 * 1, 1 * 4, 1^2],
  [(5 / 2 : ℚ)^2, 5 / 2 * (3 / 2), 3 / 2 * (5 / 2), (3 / 2)^2]]

/-! ## 5. A false identity -/

/-- info: [[25, 13], [25, 17], [16, 17 / 2], [49, 49]] -/
#guard_msgs in
#eval [[(3 + 2 : ℚ)^2, 3^2 + 2^2],
  [(4 + 1 : ℚ)^2, 4^2 + 1^2],
  [(5 / 2 + 3 / 2 : ℚ)^2, (5 / 2)^2 + (3 / 2)^2],
  [(0 + 7 : ℚ)^2, 0^2 + 7^2]]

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

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
a b : ℝ
⊢ -(a * b * 2) + a ^ 2 + b ^ 2 = a ^ 2 - b ^ 2
-/
#guard_msgs in
example (a b : ℝ) : (a - b)^2 = a^2 - b^2 := by
  ring

/-! ## 6. Search for a counterexample -/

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

/--
info: Unable to find a counter-example
---
warning: declaration uses `sorry`
-/
#guard_msgs in
example (a b : ℚ) : (a - b)^2 = a^2 - 2 * a * b + b^2 := by
  plausible (config := { randomSeed := some 42 })

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example (a b : ℝ) : (a + b)^3 = a^3 + b^3 := by
  sorry

theorem cube_of_difference (a b : ℝ) :
    (a - b)^3 = a^3 - 3 * a^2 * b + 3 * a * b^2 - b^3 := by
  ring

/-! ## 7. `ring` does not read hypotheses -/

/--
info: Try this:
  [apply] ring_nf
  
  The `ring` tactic failed to close the goal. Use `ring_nf` to obtain a normal form.
    
  Note that `ring` works primarily in *commutative* rings. If you have a noncommutative ring, abelian group or module, consider using `noncomm_ring`, `abel` or `module` instead.
---
error: unsolved goals
a b : ℝ
h : a = 2 * b
⊢ a ^ 2 = b ^ 2 * 4
-/
#guard_msgs in
example (a b : ℝ) (h : a = 2 * b) : a^2 = 4 * b^2 := by
  ring

theorem square_of_double (a b : ℝ) (h : a = 2 * b) : a^2 = 4 * b^2 := by
  rw [h]
  ring

/--
trace: a b : ℝ
h : a = 2 * b
⊢ (2 * b) ^ 2 = 4 * b ^ 2
-/
#guard_msgs in
example (a b : ℝ) (h : a = 2 * b) : a^2 = 4 * b^2 := by
  rw [h]
  trace_state
  ring

/--
error: Tactic `rewrite` failed: Did not find an occurrence of the pattern
  a
in the target expression
  (2 * b) ^ 2 = 4 * b ^ 2

a b : ℝ
h : a = 2 * b
⊢ (2 * b) ^ 2 = 4 * b ^ 2
-/
#guard_msgs in
example (a b : ℝ) (h : a = 2 * b) : (2 * b)^2 = 4 * b^2 := by
  rw [h]

example (a b : ℝ) (h : a = 2 * b) : (2 * b)^2 = a^2 := by
  rw [← h]

example (x : ℝ) : (x + 1)^2 - 2 * x = x^2 + 1 := by
  rw [square_of_sum]
  ring

/--
trace: x : ℝ
⊢ x ^ 2 + 2 * x * 1 + 1 ^ 2 - 2 * x = x ^ 2 + 1
-/
#guard_msgs in
example (x : ℝ) : (x + 1)^2 - 2 * x = x^2 + 1 := by
  rw [square_of_sum]
  trace_state
  ring

end L02
