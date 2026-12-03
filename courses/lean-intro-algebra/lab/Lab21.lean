module

public import Mathlib

/-!
# Lab 21 · Two conditions at once

Open the lab in your maths_workbook project. From the project folder, run

    lake lean Lab21.lean

Where you see `(sorry : Prop)`, replace the whole parenthesized hole with a comparison or pair
of comparisons.

Finish the core and warm-up exercises and record the requested evidence in the notebook.
The finished file has no errors. Any remaining hole warnings must be in the optional Stretch.
-/

public section

namespace Lab21

/-! ## Again · from lesson 20 -/

/-!
### 1. A negative scale (core)

Use the sign assumption and mul_lt_mul_of_neg_left to justify the order of the products.
-/

theorem negative_units (a b m : ℝ) (h : a < b) (hm : m < 0) : m * b < m * a := by
  sorry

/-! ## Prove -/

/-!
### 2. Inside the endpoints (warm-up)

Prove both comparisons, in the order that constructor gives them to you.
-/

theorem middle_point : (-1 : ℝ) < 0 ∧ (0 : ℝ) < 2 := by
  sorry

/-!
### 3. An included endpoint (warm-up)

The interval includes its right endpoint. Check separately what the left and the right
comparison demand of 5.
-/

theorem endpoint : (2 : ℝ) < 5 ∧ (5 : ℝ) ≤ 5 := by
  sorry

/-!
### 4. Use the lower half (core)

Give the two parts of h separate names. Use the one that gives a lower bound to show x - 4 is
positive.
-/

theorem lower_margin (x : ℝ) (h : 4 < x ∧ x < 9) : 0 < x - 4 := by
  sorry

/-!
### 5. Use the upper half (core)

The right endpoint is included this time. What can you conclude about the remaining space
below 9? Supply the statement and justify it.
-/

theorem upper_margin (x : ℝ) (h : 4 < x ∧ x ≤ 9) : (sorry : Prop) := by
  sorry

/-!
### 6. Change the scale and origin (core)

Write the two endpoints of the transformed interval for 3x + 1. Pay attention to which
comparison allows equality. Prove each half.
-/

theorem rescaled (x : ℝ) (h : 0 ≤ x ∧ x < 2) : (sorry : Prop) := by
  sorry

/-! ## Stretch -/

/-!
### 7. Reflect the interval (stretch)

Start with a sketch. A value at the left end moves to the right end under negation. Describe
the interval for -x, including the correct endpoint, then prove it.
-/

theorem reflected (x : ℝ) (h : 1 < x ∧ x ≤ 4) : (sorry : Prop) := by
  sorry

end Lab21
