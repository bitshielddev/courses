module

public import Mathlib

/-!
# Lab 13 · Using what you are given

Three sections: Again, Prove and Stretch. Check the file from the `maths_workbook` folder with

    lake lean Lab13.lean

You are done when it prints no errors, and any warning about `sorry` is in the Stretch section,
which you may leave for later.
-/

public section

namespace Lab13

/-! ## Again · from lesson 12

### 1. Consecutive squares (core)

Lab 12's conjecture: the gap between one square and the next is 2n + 1. It is an identity, true
for every real number, so the statement has no hypothesis and one command proves it. -/

theorem consecutive_squares (n : ℝ) : (n + 1)^2 - n^2 = 2 * n + 1 := by
  --! begin solution
  ring
  --! end solution

/-! ## Prove

Every statement from here on has a hypothesis. Before you type, put the cursor at the start of
the proof and read the goal panel: what you have is above the line, and what you must show is
below it.

### 2. One line missing (warm-up)

`rw [h]` has already put 5 in place of x. Put the cursor after it, read the goal that is left,
and finish the proof. -/

theorem given_five (x : ℝ) (h : x = 5) : x + 2 = 7 := by
  rw [h]
  --! begin solution
  norm_num
  --! end solution

/-!
### 3. Both lines (warm-up)

Use the given fact, then finish. -/

theorem given_four (x : ℝ) (h : x = 4) : 3 * x - 2 = 10 := by
  --! begin solution
  rw [h]
  norm_num
  --! end solution

/-!
### 4. Work out the number first (core)

If x = −2, what is x² + 3x? Work it out on paper, replace the `sorry` in the statement with your
answer, and then replace the last `sorry` with the proof. -/

--! begin solution
theorem given_minus_two (x : ℝ) (h : x = -2) : x^2 + 3 * x = -2 := by
  rw [h]
  norm_num
--! starter
--! | theorem given_minus_two (x : ℝ) (h : x = -2) : x^2 + 3 * x = sorry := by
--! |   sorry
--! end solution

/-!
### 5. A given fraction (core)

If t = 1/2, what is 4t + t²? As in exercise 4: the number first, then the proof. -/

--! begin solution
theorem given_a_half (t : ℝ) (h : t = 1 / 2) : 4 * t + t^2 = 9 / 4 := by
  rw [h]
  norm_num
--! starter
--! | theorem given_a_half (t : ℝ) (h : t = 1 / 2) : 4 * t + t^2 = sorry := by
--! |   sorry
--! end solution

/-!
### 6. Letters are left (core)

The given fact is not a number this time: a is one more than b. After `rw [h]` the goal still has
a letter in it, so `norm_num` is the wrong command to finish with. Read the goal after `rw [h]`
and compare it with exercise 1. -/

theorem one_more (a b : ℝ) (h : a = b + 1) : a^2 - b^2 = 2 * b + 1 := by
  --! begin solution
  rw [h]
  ring
  --! end solution

/-! ## Stretch

### 7. Two given facts (stretch)

Two hypotheses, `h1` and `h2`, and each needs a `rw` of its own. The order matters: `rw [h1]`
looks for x in the goal, and `rw [h2]` looks for y. Watch the goal panel after each line. -/

theorem two_given (x y : ℝ) (h1 : x = 3) (h2 : y = 2 * x) : x + y = 9 := by
  --! begin solution
  rw [h2]
  rw [h1]
  norm_num
  --! end solution

end Lab13
