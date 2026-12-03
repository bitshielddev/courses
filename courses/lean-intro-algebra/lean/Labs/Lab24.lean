module

public import Mathlib

/-!
# Lab 24 · The zero that hides

Check this file with `lake lean Lab24.lean` in your maths_workbook folder.
Finish the numbered exercises and record the requested observations in the workbook tab.
When you finish, Lean should report no errors or warnings about holes.
-/

public section

namespace Lab24

/-!
## Again · from lesson 23

### 1. Make the square visible (core)

Give a square whose nonnegativity supplies the missing lower bound. Replace the entire proof
with your two lines.
-/

theorem shifted_bound (x : ℝ) : -4 ≤ x^2 - 6 * x + 5 := by
  --! begin solution
  have h := sq_nonneg (x - 3)
  linarith
  --! end solution

/-!
## Prove

### 2. A scale factor divided by itself (warm-up)

You may use div_self h, which gives d / d = 1 from a proof h that d is nonzero.
-/

theorem scale_ratio (d : ℝ) (h : d ≠ 0) : d / d = 1 := by
  --! begin solution
  exact div_self h
  --! end solution

/-!
### 3. The whole denominator (warm-up)

Use div_self again. Identify which expression plays the role of the denominator.
-/

theorem offset_ratio (t : ℝ) (h : t + 2 ≠ 0) : (t + 2) / (t + 2) = 1 := by
  --! begin solution
  exact div_self h
  --! end solution

/-!
### 4. Repair a rescaling (core)

Try a = 7 and d = 0 on paper. Add the missing hypothesis to the statement, keeping its
conclusion. The theorem mul_div_cancel_right₀ a hd cancels a nonzero right factor.
-/

--! begin solution
theorem rescale (a d : ℝ) (hd : d ≠ 0) : a * d / d = a := by
  exact mul_div_cancel_right₀ a hd
--! starter
--! | theorem rescale (a d : ℝ) : a * d / d = a := by
--! |   sorry
--! end solution

/-!
### 5. Undo a division (core)

Add a hypothesis about the divisor. Use div_mul_cancel₀ a hd, which multiplies a / d by d to
recover a. In the notebook give an input where the original claim fails.
-/

--! begin solution
theorem restore (a d : ℝ) (hd : d ≠ 0) : a / d * d = a := by
  exact div_mul_cancel₀ a hd
--! starter
--! | theorem restore (a d : ℝ) : a / d * d = a := by
--! |   sorry
--! end solution

/-!
### 6. Find the hidden divisor (core)

Which value of x prevents this cancellation? State that the factor being cancelled is nonzero
and prove the repaired claim.
-/

--! begin solution
theorem shifted_scale (x : ℝ) (h : x - 1 ≠ 0) : 3 * (x - 1) / (x - 1) = 3 := by
  exact mul_div_cancel_right₀ 3 h
--! starter
--! | theorem shifted_scale (x : ℝ) : 3 * (x - 1) / (x - 1) = 3 := by
--! |   sorry
--! end solution

/-!
### 7. Audit the proof of 1 = 2 (core)

Let a = b = 1. Line 1: a² = ab. Line 2: a² − b² = ab − b². Line 3: (a − b)(a + b) = b(a − b).
Line 4: a + b = b. Mark the first unjustified line. Name the factor, evaluate it, and describe
the true equality on line 3 in your notebook.
-/

--! begin solution
-- Line 4 cancels a - b, which is zero since a = b. Line 3 just says 0 = 0.
-- At a = b = 1, the proposed next line says 2 = 1.
--! starter
--! | -- Record your diagnosis in the workbook.
--! end solution

end Lab24
