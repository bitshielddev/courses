module

public import Mathlib

/-!
# Lab 06 · Your turn: the slope of x³

The brief: find the slope of x³ at 2, and at every x. Part A computes, Part B proves, Part C is a
stretch. Check the file from the `maths_workbook` folder with

    lake lean Lab06.lean

You are done when it prints the results of the `#eval` lines and no errors or other warnings,
except warnings about `sorry` in Part C, the stretch, which you may leave for later.

Every `sorry` is yours to replace, including the ones inside statements. There are fewer comments
than in lab 5, on purpose: when you are stuck, read what Lean says.
-/

public section

namespace Lab06

/-! ## Part A · Compute

### 1. A table, and a conjecture

Define the average slope of x³ between `x` and `x + h`. Until you do, the `#eval` lines report
that they depend on `sorry`. Then run them, and write your conjecture in the notebook. -/

def cubeSlope (x h : ℚ) : ℚ :=
  --! begin solution
  ((x + h)^3 - x^3) / h
  --! end solution

#eval [1, 1 / 10, 1 / 100, 1 / 1000].map (cubeSlope 2)
#eval [-1, -1 / 10, -1 / 100, -1 / 1000].map (cubeSlope 2)
#eval [1, 2, 3].map (fun x => cubeSlope x (1 / 1000))

/-! ## Part B · Prove

Where your answer belongs inside a statement, the statement has a `sorry`. A statement may also
need a hypothesis that is not there yet.

### 2. The identity -/

--! begin solution
theorem cube_identity (x h : ℝ) : (x + h)^3 - x^3 = h * (3 * x^2 + 3 * x * h + h^2) := by
  ring
--! starter
--! | theorem cube_identity (x h : ℝ) : (x + h)^3 - x^3 = h * sorry := by
--! |   sorry
--! end solution

/-! ### 3. The division step -/

--! begin solution
theorem cube_divide (x h : ℝ) (hh : h ≠ 0) :
    ((x + h)^3 - x^3) / h = 3 * x^2 + 3 * x * h + h^2 := by
  rw [cube_identity]
  field_simp
--! starter
--! | theorem cube_divide (x h : ℝ) : ((x + h)^3 - x^3) / h = sorry := by
--! |   sorry
--! end solution

/-! ### 4. The check against Mathlib, at 2 and at every x -/

--! begin solution
theorem cube_slope_at_two : HasDerivAt (fun x : ℝ => x^3) 12 2 := by
  have h := hasDerivAt_pow 3 (2 : ℝ)
  norm_num at h
  exact h
--! starter
--! | theorem cube_slope_at_two : HasDerivAt (fun x : ℝ => x^3) sorry 2 := by
--! |   sorry
--! end solution

--! begin solution
theorem cube_slope_everywhere (x : ℝ) : HasDerivAt (fun x : ℝ => x^3) (3 * x^2) x := by
  have h := hasDerivAt_pow 3 x
  norm_num at h
  exact h
--! starter
--! | theorem cube_slope_everywhere (x : ℝ) : HasDerivAt (fun x : ℝ => x^3) sorry x := by
--! |   sorry
--! end solution

/-! ### 5. A sum: x² + 3x

The average slope of x² + 3x, as a formula. Predict it before you prove it. -/

--! begin solution
theorem sum_divide (x h : ℝ) (hh : h ≠ 0) :
    ((x + h)^2 + 3 * (x + h) - (x^2 + 3 * x)) / h = 2 * x + h + 3 := by
  field_simp
  ring
--! starter
--! | theorem sum_divide (x h : ℝ) :
--! |     ((x + h)^2 + 3 * (x + h) - (x^2 + 3 * x)) / h = sorry := by
--! |   sorry
--! end solution

/-! ### 6. Explain it

This one goes in the notebook, not in this file. Write the explanation of the slope of x³, then
compare it with the rubric in section 4 of the lesson and with your note from lab 5. -/

/-! ## Part C · Stretch

### 7. A quotient: 1/x at the point 2

The first statement is false as it stands. Add the hypotheses it needs, then prove it. The second
checks the slope against Mathlib's `hasDerivAt_inv`, which needs a proof that the point is not 0. -/

--! begin solution
theorem inv_divide_at_two (h : ℝ) (hh : h ≠ 0) (h2h : 2 + h ≠ 0) :
    (1 / (2 + h) - 1 / 2) / h = -1 / (2 * (2 + h)) := by
  field_simp
  ring
--! starter
--! | theorem inv_divide_at_two (h : ℝ) :
--! |     (1 / (2 + h) - 1 / 2) / h = -1 / (2 * (2 + h)) := by
--! |   sorry
--! end solution

theorem inv_slope_at_two : HasDerivAt (fun x : ℝ => 1 / x) (-1 / 4) 2 := by
  --! begin solution
  have h2 : (2 : ℝ) ≠ 0 := by norm_num
  have h := hasDerivAt_inv h2
  norm_num at h ⊢
  exact h
  --! end solution

end Lab06
