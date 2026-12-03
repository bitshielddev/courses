module

public import Mathlib

/-!
# Lab 20 · When the sign turns round

Open the lab in your maths_workbook project. From the project folder, run

    lake lean Lab20.lean

Where you see `(sorry : Prop)`, replace the whole parenthesized hole with a comparison or pair
of comparisons.

Finish the core and warm-up exercises and record the requested evidence in the notebook.
The finished file has no errors. Any remaining hole warnings must be in the optional Stretch.
-/

public section

namespace Lab20

/-! ## Again · from lesson 19 -/

/-!
### 1. A strict threshold (warm-up)

Solve the inequality for x and prove the claimed upper bound.
-/

theorem small_input (x : ℝ) (h : 3 * x + 2 < 14) : x < 4 := by
  --! begin solution
  linarith
  --! end solution

/-!
### 2. Keep the boundary (warm-up)

The target allows equality. Check what happens when x is 2.
-/

theorem lower_limit (x : ℝ) (h : 5 ≤ 2 * x + 1) : 2 ≤ x := by
  --! begin solution
  linarith
  --! end solution

/-! ## Prove -/

/-!
### 3. A positive multiplier (warm-up)

Use exact with mul_lt_mul_of_pos_left. Its first argument compares the two inputs. Its second
gives the sign of the left multiplier.
-/

theorem positive_factor (a b c : ℝ) (hab : a < b) (hc : 0 < c) : c * a < c * b := by
  --! begin solution
  exact mul_lt_mul_of_pos_left hab hc
  --! end solution

/-!
### 4. An amount below zero (core)

Use exact and choose between mul_lt_mul_of_neg_left and mul_lt_mul_of_pos_left by reading the
sign of debt. Supply the two facts in the order the theorem expects.
-/

theorem negative_factor (p q debt : ℝ) (hpq : p < q) (hd : debt < 0) : debt * q < debt * p := by
  --! begin solution
  exact mul_lt_mul_of_neg_left hpq hd
  --! end solution

/-!
### 5. The multiplier is a sum (core)

Read the multiplier as one number. Its sign is given even though neither summand has a named
sign. Fill the missing proposition, then use the theorem that matches it.
-/

--! begin solution
theorem sum_factor (a b u v : ℝ) (h : a < b) (hs : 0 < u + v) : (u + v) * a < (u + v) * b := by
  exact mul_lt_mul_of_pos_left h hs
--! starter
--! | theorem sum_factor (a b u v : ℝ) (h : a < b) (hs : 0 < u + v) : (sorry : Prop) := by
--! |   sorry
--! end solution

/-!
### 6. Repair the solution set (core)

Someone divided both sides of -4x ≤ 8 by -4 and kept the sign pointing the same way. Try their
claim on x = 0. Edit the comparison and prove both directions. Record the counterexample and
repair.
-/

--! begin solution
theorem debt_limit (x : ℝ) : -4 * x ≤ 8 ↔ -2 ≤ x := by
  constructor
  · intro h
    linarith
  · intro h
    linarith
--! starter
--! | theorem debt_limit (x : ℝ) : -4 * x ≤ 8 ↔ x ≤ -2 := by
--! |   sorry
--! end solution

/-! ## Stretch -/

/-!
### 7. Divide by a negative number (stretch)

The library fact div_lt_div_of_neg_of_lt takes the negative-divisor fact first and the
original comparison second. Predict the order of the quotients and supply the proof.
-/

theorem negative_divisor (a b c : ℝ) (h : a < b) (hc : c < 0) : b / c < a / c := by
  --! begin solution
  exact div_lt_div_of_neg_of_lt hc h
  --! end solution

end Lab20
