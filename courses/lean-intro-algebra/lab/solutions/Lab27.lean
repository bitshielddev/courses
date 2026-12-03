module

public import Mathlib

/-!
# Lab 27 · Equations with fractions

Check this file with `lake lean Lab27.lean` in your maths_workbook folder.
Finish the numbered exercises and record the requested observations in the workbook tab.
Only the optional Stretch section may still have a warning about `sorry`.
-/

public section

namespace Lab27

/-!
## Again · from lesson 26

### 1. Subtract fractions (core)

Find the numerator over the common denominator, then prove the equality. Keep each nonzero
condition visible.
-/

theorem difference (a b : ℝ) (ha : a ≠ 0) (hb : b ≠ 0) :
    1 / a - 1 / b = (b - a) / (a * b) := by
  field_simp

/-!
## Prove

### 2. Find the input (core)

Solve 15/x = 5 on paper. Replace the candidate in the statement. In the forward direction
clear x in the given equation. In the reverse direction substitute your value.
-/

theorem first_input (x : ℝ) (hx : x ≠ 0) : 15 / x = 5 ↔ x = 3 := by
  constructor
  · intro h
    field_simp at h
    linarith
  · intro h
    rw [h]
    norm_num

/-!
### 3. Shift the denominator (core)

Which input is excluded? Which input gives 4? Fill in the candidate and prove both directions.
Check the original denominator in your notebook.
-/

theorem shifted_input (x : ℝ) (hx : x - 1 ≠ 0) : 8 / (x - 1) = 4 ↔ x = 3 := by
  constructor
  · intro h
    field_simp at h
    linarith
  · intro h
    rw [h]
    norm_num

/-!
### 4. Reject the only candidate (core)

Solve the equation obtained by multiplying by x − 2. Use the answer to contradict hx. The
theorem concludes that the original equality cannot hold at any allowed input.
-/

theorem excluded (x : ℝ) (hx : x ≠ 2) : (2 * x - 4) / (x - 2) ≠ 3 := by
  intro h
  have hd : x - 2 ≠ 0 := sub_ne_zero.mpr hx
  field_simp at h
  exact hx (by linarith)

/-!
### 5. Track the extra answer (core)

In your notebook write the domain, the cleared equation and its candidate from exercise 4.
Substitute it in the original equation using Lean’s convention and explain the two answers.
-/

-- x must differ from 2. Clearing gives 2x - 4 = 3x - 6, hence x = 2.
-- This candidate makes the denominator zero. Lean evaluates its left side as 0; the right is 3.
-- The cleared equation was obtained only on the domain x ≠ 2.

/-!
## Stretch

### 6. Two fraction terms (stretch)

Solve the equation. Supply the candidate and prove the two directions. Before trying the
proof, write down how many distinct denominators occur.
-/

theorem two_terms (x : ℝ) (hx : x ≠ 0) : 9 / x - 3 / x = 2 ↔ x = 3 := by
  constructor
  · intro h
    field_simp at h
    linarith
  · intro h
    rw [h]
    norm_num

end Lab27
