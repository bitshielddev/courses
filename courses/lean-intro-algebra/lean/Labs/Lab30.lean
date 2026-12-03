module

public import Mathlib

/-!
# Lab 30 · Square roots

Open this file in your maths_workbook project. From that folder run `lake lean Lab30.lean`.
Finish the core work when Lean reports no errors or unfinished required proofs and your notebook
contains the requested predictions and explanations. A stretch exercise is optional.
-/

public section

namespace Lab30

/-! ## Again · from lesson 29

### 1. The next row (warm-up)

Predict the two exact powers and record the results. -/

#eval [(4 : ℚ)^(-1 : ℤ), (4 : ℚ)^(-2 : ℤ)]

/-! ## Prove

### 2. Principal root of 25 (warm-up)

Fill in the number on the right. It must be nonnegative. -/

--! begin solution
example : √(25 : ℝ) = 5 := by
  norm_num
--! starter
--! | example : √(25 : ℝ) = sorry := by
--! |   sorry
--! end solution

/-! ### 3. Principal root of a fraction (warm-up)

Find a nonnegative fraction that squares to 9/16 and check with norm_num. -/

--! begin solution
example : √(9 / 16 : ℝ) = 3 / 4 := by
  norm_num
--! starter
--! | example : √(9 / 16 : ℝ) = sorry := by
--! |   sorry
--! end solution

/-! ### 4. First root, then square (core)

Choose between Real.sq_sqrt and Real.sqrt_sq by reading the outer operation. -/

theorem square_last (t : ℝ) (ht : 0 ≤ t) : (√t)^2 = t := by
  --! begin solution
  exact Real.sq_sqrt ht
  --! end solution

/-! ### 5. First square, then root (core)

The input is x + 1. Derive its sign before you choose the library theorem. -/

theorem root_last (x : ℝ) (hx : -1 ≤ x) : √((x + 1)^2) = x + 1 := by
  --! begin solution
  have h : 0 ≤ x + 1 := by linarith
  exact Real.sqrt_sq h
  --! end solution

/-! ### 6. Repair an unrestricted claim (core)

Try x = −4 in the given statement. Add the hypothesis that makes the statement true,
then prove it. Record the failed value and what the square root actually returns. -/

--! begin solution
example (x : ℝ) (hx : 0 ≤ x) : √(x^2) = x := by
  exact Real.sqrt_sq hx
--! starter
--! | example (x : ℝ) : √(x^2) = x := by
--! |   sorry
--! end solution

/-! ### 7. Ledger of conventions (core)

Explain what Lean assigns to √(−4). What happens if you square the result?
Use the theorem Real.sqrt_eq_zero_of_nonpos below to check your entry. -/

example : √(-4 : ℝ) = 0 := by
  exact Real.sqrt_eq_zero_of_nonpos (by norm_num)

--! begin solution
-- The value is 0, and squaring gives 0. Real.sq_sqrt requires a nonnegative input.
--! starter
--! | -- Record your answer in the workbook notebook.
--! end solution

end Lab30
