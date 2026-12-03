module

public import Mathlib

/-!
# Lab 34 · Lines

Open this file in your maths_workbook project. From that folder run `lake lean Lab34.lean`.
Finish the core work when Lean reports no errors or unfinished required proofs and your notebook
contains the requested predictions and explanations. A stretch exercise is optional.
-/

public section

namespace Lab34

def straight (m c x : ℝ) : ℝ := m * x + c

/-! ## Again · from lesson 33

### 1. Read one point (warm-up)

Check that (3/2, 2) lies on the line y = 2x − 1. -/

example : straight 2 (-1) (3 / 2) = 2 := by
  --! begin solution
  norm_num [straight]
  --! end solution

/-! ## Compute

### 2. A rising table (warm-up)

Inputs 0, 1, 2 give outputs −2, 1, 4. Find m and c, enter the rule on the line
below, and run the table including input 3. -/

--! begin solution
def rising (x : ℚ) : ℚ := 3 * x - 2

#eval [rising 0, rising 1, rising 2, rising 3]
--! starter
--! | -- Your rational rule and four-row table go here.
--! end solution

/-! ### 3. A descending table (warm-up)

Inputs 0, 2, 4 give outputs 5, 4, 3. Find the change for one unit of input.
Write a rule and test at input 6. -/

--! begin solution
def descending (x : ℚ) : ℚ := 5 - x / 2

#eval [descending 0, descending 2, descending 4, descending 6]
--! starter
--! | -- Your second rule and four-row table go here.
--! end solution

/-! ## Prove

### 4. Fit two points (core)

Find the line through (1, 1) and (3, 7). Put your values of m and c into
both locations, then prove both checks. -/

--! begin solution
example : straight 3 (-2) 1 = 1 ∧ straight 3 (-2) 3 = 7 := by
  constructor
  · norm_num [straight]
  · norm_num [straight]
--! starter
--! | example : straight sorry sorry 1 = 1 ∧ straight sorry sorry 3 = 7 := by
--! |   sorry
--! end solution

/-! ### 5. Fit a falling line (core)

Find the line through (−2, 5) and (2, −1). Work in exact fractions. -/

--! begin solution
example : straight (-3 / 2) 2 (-2) = 5 ∧ straight (-3 / 2) 2 2 = -1 := by
  constructor
  · norm_num [straight]
  · norm_num [straight]
--! starter
--! | example : straight sorry sorry (-2) = 5 ∧ straight sorry sorry 2 = -1 := by
--! |   sorry
--! end solution

/-! ### 6. Test (5, 13) on the first line (core)

Use your rule from exercise 4 and check its value at 5. -/

--! begin solution
example : straight 3 (-2) 5 = 13 := by
  norm_num [straight]
--! starter
--! | example : straight sorry sorry 5 = 13 := by
--! |   sorry
--! end solution

/-! ### 7. Test (4, −3) on the second line (core)

Use your rule from exercise 5. Correct the relation if the point misses. -/

--! begin solution
example : straight (-3 / 2) 2 4 ≠ -3 := by
  norm_num [straight]
--! starter
--! | example : straight sorry sorry 4 = -3 := by
--! |   sorry
--! end solution

end Lab34
