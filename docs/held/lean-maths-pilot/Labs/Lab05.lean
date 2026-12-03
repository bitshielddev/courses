module

public import Mathlib

/-!
# Lab 05 · The slope of x²

Part A computes, Part B proves, Part C is a stretch. Check the file from the `maths_workbook`
folder with

    lake lean Lab05.lean

You are done when it prints the results of the `#eval` lines and no errors, and any warning
about `sorry` is in Part C, the stretch, which you may leave for later.
-/

public section

namespace Lab05

/-! ## Part A · Compute

Before you run each `#eval` line, write in the notebook the number you expect its values to close
in on. Then run it and copy what Lean prints. -/

def averageSlope (x h : ℚ) : ℚ :=
  ((x + h)^2 - x^2) / h

-- 1. The average slope of x² between 3 and 3 + h, with h shrinking from above and from below.
#eval [1, 1 / 10, 1 / 100, 1 / 1000].map (averageSlope 3)
#eval [-1, -1 / 10, -1 / 100, -1 / 1000].map (averageSlope 3)

-- 2. The same at x = 5.
#eval [1, 1 / 10, 1 / 100, 1 / 1000].map (averageSlope 5)

/-! ## Part B · Prove

### 3. The identity, one step at a time (warm-up)

The chain is written for you. Justify its first step. -/

theorem identity (x h : ℝ) : (x + h)^2 - x^2 = h * (2 * x + h) := by
  calc (x + h)^2 - x^2 = x^2 + 2 * x * h + h^2 - x^2 := by
        --! begin solution
        ring
        --! end solution
    _ = 2 * x * h + h^2 := by ring
    _ = h * (2 * x + h) := by ring

/-! ### 4. Divide, using the identity

Rewrite the numerator with `identity`, then cancel `h`. The hypothesis `hh` is what allows the
cancelling. -/

theorem divide (x h : ℝ) (hh : h ≠ 0) : ((x + h)^2 - x^2) / h = 2 * x + h := by
  --! begin solution
  rw [identity]
  field_simp
  --! end solution

/-! ### 5. Repair a false statement

This claim is false for one value of `h`. The `#eval` line shows which. Add the hypothesis that
rules that value out, then prove the repaired claim. -/

#eval (averageSlope 3 0, 6 + (0 : ℚ))

--! begin solution
theorem slope_near_three (h : ℝ) (hh : h ≠ 0) : ((3 + h)^2 - 3^2) / h = 6 + h := by
  field_simp
  ring
--! starter
--! | theorem slope_near_three (h : ℝ) : ((3 + h)^2 - 3^2) / h = 6 + h := by
--! |   sorry
--! end solution

/-! ### 6. The same thing as a function on ℝ

`realSlope x h` is the average slope over real numbers. It is `noncomputable` because real division
cannot be run, as lesson 4 showed. Unfold it, then prove it as before. -/

noncomputable def realSlope (x h : ℝ) : ℝ :=
  ((x + h)^2 - x^2) / h

theorem realSlope_eq (x h : ℝ) (hh : h ≠ 0) : realSlope x h = 2 * x + h := by
  --! begin solution
  unfold realSlope
  field_simp
  ring
  --! end solution

/-! ### 7. Ask Mathlib about x = 5

Part A suggested a slope at 5. State it with `HasDerivAt` and prove it the way the lesson proved
the slope at 3: borrow `hasDerivAt_pow`, simplify it with `norm_num at h`, and finish with
`exact h`. -/

theorem slope_at_five : HasDerivAt (fun x : ℝ => x^2) 10 5 := by
  --! begin solution
  have h := hasDerivAt_pow 2 (5 : ℝ)
  norm_num at h
  exact h
  --! end solution

/-! ### 8. Explain it

This one goes in the notebook, not in this file: three sentences on why `h` may not be 0 in
exercises 4 to 6, and why that does not stop us finding the slope at a point. -/

/-! ## Part C · Stretch

### 9. The slope of x² + x

Find the average slope of x² + x between `x` and `x + h` on paper first. Then prove it. -/

theorem slope_of_square_plus (x h : ℝ) (hh : h ≠ 0) :
    ((x + h)^2 + (x + h) - (x^2 + x)) / h = 2 * x + 1 + h := by
  --! begin solution
  field_simp
  ring
  --! end solution

end Lab05
