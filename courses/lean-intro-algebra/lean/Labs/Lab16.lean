module

public import Mathlib

/-!
# Lab 16 · Checking the answer is half the proof

Three sections: Again, Prove and Stretch. Check the file from the `maths_workbook` folder with

    lake lean Lab16.lean

You are done when it prints nothing at all: no errors, and no warning about `sorry`. The Stretch
section has nothing for Lean to check: its answer goes in the notebook, and you may leave it for
later.
-/

public section

namespace Lab16

/-! ## Again · from lesson 15

### 1. Any solution is 6 (warm-up)

The solving direction, as lesson 15 proved it: the hypothesis is the equation, the goal is the
answer, and one command covers the linear steps between them. -/

theorem only_six (x : ℝ) (h : 5 * x - 4 = 26) : x = 6 := by
  --! begin solution
  linarith
  --! end solution

/-! ## Prove

Exercises 2 to 4 check an answer. The hypothesis says what x is, and the goal is the equation.
Substitute with `rw [h]`, then let `norm_num` do the arithmetic.

### 2. 6 is a solution (warm-up)

The other direction of exercise 1. The substitution is written. Finish the proof. -/

theorem six_works (x : ℝ) (h : x = 6) : 5 * x - 4 = 26 := by
  rw [h]
  --! begin solution
  norm_num
  --! end solution

/-!
### 3. A negative answer (warm-up)

Work out 3 · (−2) + 10 in your head first. Then write both lines of the proof. -/

theorem minus_two_works (x : ℝ) (h : x = -2) : 3 * x + 10 = 4 := by
  --! begin solution
  rw [h]
  norm_num
  --! end solution

/-!
### 4. A fraction, with x on both sides (warm-up)

`rw [h]` replaces every x in the goal, on both sides of the equals sign. -/

theorem a_half_works (x : ℝ) (h : x = 1 / 2) : 6 * x - 1 = 2 * x + 1 := by
  --! begin solution
  rw [h]
  norm_num
  --! end solution

/-!
### 5. An equation with no solution (core)

On paper, expand the bracket and take 2x from both sides. Write the line you are left with in the
notebook. Then prove that no real number satisfies the equation. -/

theorem nothing_works (x : ℝ) (h : 2 * (x + 3) = 2 * x + 5) : False := by
  --! begin solution
  linarith
  --! end solution

/-!
### 6. An equation every number solves (core)

On paper, expand the bracket and collect like terms on the left. Write the line you are left with
in the notebook. This statement has no hypothesis, because it claims the equation for every real
number. Choose the command that proves a claim of that kind. -/

theorem everything_works (x : ℝ) : 5 * (x - 1) + 5 = 5 * x := by
  --! begin solution
  ring
  --! end solution

/-! ## Stretch

### 7. The equation ax = a (stretch)

Nothing to prove here. Your answer goes in the notebook.

For each number a there is an equation ax = a, in which x is the unknown. Putting 1 for x gives
a = a, so 1 is a solution whatever a is. The question is when it is the only one.

Write the equation out for a = 2, for a = −3 and for a = 0. For each, say which of the lesson's
three outcomes it has: one answer, none, or every number. Then answer the question: for which
values of a is x = 1 the only solution, and what happens for the value that is left over? -/
--! begin solution

-- For a = 2 the equation is 2x = 2, and for a = −3 it is −3x = −3. Each has one answer, 1:

example (x : ℝ) (h : 2 * x = 2) : x = 1 := by
  linarith

example (x : ℝ) (h : -3 * x = -3) : x = 1 := by
  linarith

-- For a = 0 the equation is 0 · x = 0, and every number solves it. It is an identity:

example (x : ℝ) : 0 * x = 0 := by
  ring

-- So x = 1 is the only solution exactly when a is not 0. When a is 0, x has dropped out of the
-- equation, and what is left, 0 = 0, is true of every number.
--! starter
--! end solution

end Lab16
