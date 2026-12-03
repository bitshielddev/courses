module

public import Mathlib

/-!
# Lab 03 · Solving is proving

Part A computes, Part B proves, Part C is a stretch. Check the file from the `maths_workbook`
folder with

    lake lean Lab03.lean

You are done when it prints the results of the `#eval` lines and no errors, and any warning
about `sorry` is in Part C, the stretch, which you may leave for later.
-/

public section

namespace Lab03

/-! ## Part A · Compute

### 1. Find the answers first

Each line computes the left side of one equation from Part B at three candidates. Before you run a
line, write in the notebook which candidate you expect to give the right side. Then run it. -/

-- 3x + 5 = 20, at x = 4, 5, 6
#eval ([3 * 4 + 5, 3 * 5 + 5, 3 * 6 + 5] : List ℚ)

-- 7 - 2x = 1, at x = 2, 3, 4
#eval ([7 - 2 * 2, 7 - 2 * 3, 7 - 2 * 4] : List ℚ)

-- x/4 + 1 = 3, at x = 6, 8, 10
#eval ([6 / 4 + 1, 8 / 4 + 1, 10 / 4 + 1] : List ℚ)

/-! ## Part B · Prove

### 2. One justification missing (warm-up)

The chain is written for you. Justify its middle step. Then prove the same claim with `linarith`. -/

theorem eq_one_calc (x : ℝ) (h : 3 * x + 5 = 20) : x = 5 := by
  calc x = ((3 * x + 5) - 5) / 3 := by ring
    _ = (20 - 5) / 3 := by
        --! begin solution
        rw [h]
        --! end solution
    _ = 5 := by norm_num

theorem eq_one (x : ℝ) (h : 3 * x + 5 = 20) : x = 5 := by
  --! begin solution
  linarith
  --! end solution

/-! ### 3. Every justification missing

The steps are written for you. Each one is algebra that holds for every `x` (`ring`), a use of the
hypothesis (`rw [h]`) or arithmetic on numbers (`norm_num`). Decide which, step by step. -/

theorem eq_two_calc (x : ℝ) (h : 7 - 2 * x = 1) : x = 3 := by
  calc x = (7 - (7 - 2 * x)) / 2 := by
        --! begin solution
        ring
        --! end solution
    _ = (7 - 1) / 2 := by
        --! begin solution
        rw [h]
        --! end solution
    _ = 3 := by
        --! begin solution
        norm_num
        --! end solution

theorem eq_two (x : ℝ) (h : 7 - 2 * x = 1) : x = 3 := by
  --! begin solution
  linarith
  --! end solution

/-! ### 4. Write the chain yourself

Write `x` as an expression built from the left side `x / 4 + 1`, by undoing what was done to `x`.
Then replace the left side with 3, and finish with arithmetic. Then prove it again with `linarith`.
-/

theorem eq_three_calc (x : ℝ) (h : x / 4 + 1 = 3) : x = 8 := by
  --! begin solution
  calc x = ((x / 4 + 1) - 1) * 4 := by ring
    _ = (3 - 1) * 4 := by rw [h]
    _ = 8 := by norm_num
  --! end solution

theorem eq_three (x : ℝ) (h : x / 4 + 1 = 3) : x = 8 := by
  --! begin solution
  linarith
  --! end solution

/-! ### 5. Both directions

The solution of 3x + 5 = 20 is 5 and nothing else. `constructor` splits the `↔` into two goals and
`intro h` names each assumption. Finish each direction. -/

theorem eq_one_iff (x : ℝ) : 3 * x + 5 = 20 ↔ x = 5 := by
  constructor
  · intro h
    --! begin solution
    linarith
    --! end solution
  · intro h
    --! begin solution
    rw [h]
    norm_num
    --! end solution

/-! ### 6. A system

The line below puts x = 3 and y = 2 into the left sides of both equations. Then prove that this is
the only pair that satisfies both. -/

#eval (3 + 2 * 2, 3 * 3 - 2)

theorem pair (x y : ℝ) (h1 : x + 2 * y = 7) (h2 : 3 * x - y = 7) : x = 3 ∧ y = 2 := by
  --! begin solution
  constructor
  · linarith
  · linarith
  --! end solution

/-! ### 7. A word problem

A taxi charges a fixed 3 plus 2 for every kilometre. A ride cost 17. How far was it?

Let `d` be the distance in kilometres. Replace the `sorry` on the left of `↔` with the fare for `d`
kilometres, and the one on the right with the distance. Then prove the statement both ways. In the
notebook, say which direction is "7 km really does cost 17" and which is "no other distance does".
-/

--! begin solution
theorem taxi (d : ℝ) : 3 + 2 * d = 17 ↔ d = 7 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num
--! starter
--! | theorem taxi (d : ℝ) : (sorry : ℝ) = 17 ↔ d = sorry := by
--! |   sorry
--! end solution

/-! ### 8. Repair a wrong solution

A student solved 4(x - 1) = 2x + 6 on paper like this:

    4(x - 1) = 2x + 6
    4x - 1   = 2x + 6
    2x       = 7
    x        = 7/2

The line below puts their answer back into both sides. Run it, find the faulty step, and record
it in the notebook. Then correct the statement and prove it. -/

#eval ((4 * (7 / 2 - 1) : ℚ), (2 * (7 / 2) + 6 : ℚ))

--! begin solution
theorem repaired (x : ℝ) (h : 4 * (x - 1) = 2 * x + 6) : x = 5 := by
  linarith
--! starter
--! | theorem repaired (x : ℝ) (h : 4 * (x - 1) = 2 * x + 6) : x = 7 / 2 := by
--! |   sorry
--! end solution

/-! ## Part C · Stretch

### 9. An equation with a parameter

For a number `a`, the equation a·x + 3 = 11 looks as if it has the solution x = 8 / a. The first
line evaluates that formula for four values of `a`; the second puts `x = 8 / a` back into the left
side. One value of `a` breaks it. Prove what happens there, and prove the solution for a = 4. Then
write a note: which `a` breaks it, why, and what Lean's `8 / 0` gives. -/

#eval ([8 / 1, 8 / 2, 8 / 4, 8 / 0] : List ℚ)
#eval ([1 * (8 / 1) + 3, 2 * (8 / 2) + 3, 4 * (8 / 4) + 3, 0 * (8 / 0) + 3] : List ℚ)

theorem no_solution (x : ℝ) (h : 0 * x + 3 = 11) : False := by
  --! begin solution
  linarith
  --! end solution

theorem a_is_four (x : ℝ) : 4 * x + 3 = 11 ↔ x = 2 := by
  --! begin solution
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num
  --! end solution

end Lab03
