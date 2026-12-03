module

public import Mathlib

/-!
# Lab 19 · Less than, on the number line

Open the lab in your maths_workbook project. From the project folder, run

    lake lean Lab19.lean

Finish the core and warm-up exercises and record the requested evidence in the notebook.
The finished file has no errors. The finished file has no warnings.
-/

public section

namespace Lab19

/-! ## Again · from lesson 18 -/

/-!
### 1. The bill (core)

A one-off booking fee of 8 and a charge of 3 per hour give a total of 29. Let t count the
hours. Write the total and the number of hours in place of the two holes in the statement.
Prove both directions and check your answer against the bill.
-/

--! begin solution
theorem booking (t : ℝ) : 8 + 3 * t = 29 ↔ t = 7 := by
  constructor
  · intro h
    linarith
  · intro h
    linarith
--! starter
--! | theorem booking (t : ℝ) : (sorry : ℝ) = 29 ↔ t = sorry := by
--! |   sorry
--! end solution

/-! ## Prove -/

/-!
### 2. A common denominator (warm-up)

Write both fractions in fourteenths on paper and check the comparison.
-/

theorem compare_halves : (3 / 7 : ℝ) < 1 / 2 := by
  --! begin solution
  norm_num
  --! end solution

/-!
### 3. The negative side (warm-up)

Three quarters below zero and two thirds below zero: put them in increasing order on paper,
then check the strict inequality.
-/

theorem below_zero : (-3 / 4 : ℝ) < -2 / 3 := by
  --! begin solution
  norm_num
  --! end solution

/-!
### 4. Move the line (warm-up)

Shift both readings down by seven. Use the given comparison to justify the result.
-/

theorem shift_down (a b : ℝ) (h : a ≤ b) : a - 7 ≤ b - 7 := by
  --! begin solution
  linarith
  --! end solution

/-!
### 5. An alarm threshold (core)

An alarm sounds above a reading of 19. The displayed reading is 3t + 4. Find the strict lower
threshold for t, edit the statement and justify it.
-/

--! begin solution
theorem alarm (t : ℝ) (h : 19 < 3 * t + 4) : 5 < t := by
  linarith
--! starter
--! | theorem alarm (t : ℝ) (h : 19 < 3 * t + 4) : (sorry : ℝ) < t := by
--! |   sorry
--! end solution

/-!
### 6. Two instruments (core)

Instrument a reads at most b, and b reads strictly less than c. Decide whether the strict
conclusion holds when a = b. Record your reasoning and prove it.
-/

theorem two_instruments (a b c : ℝ) (hab : a ≤ b) (hbc : b < c) : a < c := by
  --! begin solution
  linarith
  --! end solution

/-!
### 7. Include the last value (core)

Solve the inequality on paper. Include or exclude the boundary according to its test value.
Replace the right-hand proposition and prove the equivalence.
-/

--! begin solution
theorem capacity (x : ℝ) : 4 * x + 3 ≤ 15 ↔ x ≤ 3 := by
  constructor
  · intro h
    linarith
  · intro h
    linarith
--! starter
--! | theorem capacity (x : ℝ) : 4 * x + 3 ≤ 15 ↔ sorry := by
--! |   sorry
--! end solution

end Lab19
