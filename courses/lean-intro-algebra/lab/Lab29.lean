module

public import Mathlib

/-!
# Lab 29 · Zero and negative exponents

Open this file in your maths_workbook project. From that folder run `lake lean Lab29.lean`.
Finish the core work when Lean reports no errors or unfinished required proofs and your notebook
contains the requested predictions and explanations. A stretch exercise is optional.
-/

public section

namespace Lab29

/-! ## Again · from lesson 28

### 1. Count the factors (warm-up)

Write the exponent in the statement and finish the proof. -/

example (x : ℝ) : (x^2)^3 * x = x^(sorry : ℕ) := by
  sorry

/-! ## Compute

### 2. One step below zero (warm-up)

Predict the value of the power of 5 and then run the file. Record the fraction. -/

#eval (5 : ℚ)^(-1 : ℤ)

/-! ### 3. Two steps below zero (warm-up)

Work out the power of 2/3 with exponent −2. Add its evaluation on the line below. -/

-- Write your #eval here.

/-! ## Prove

### 4. Replace a negative exponent (core)

The name zpow_neg_one rewrites an integer power of −1 as an inverse. one_div rewrites
1 / x to the same expression. -/

theorem write_reciprocal (x : ℝ) : x^(-1 : ℤ) = 1 / x := by
  sorry

/-! ### 5. Check the sign and denominator (core)

State and prove the exact value. Remember the minus sign in the base. -/

example : (-2 / 3 : ℝ)^(-3 : ℤ) = sorry := by
  sorry

/-! ### 6. Ledger of conventions (core)

Predict both outputs. Enter the types of the base and exponent in the ledger, and
explain why the two results fit the conventions from lessons 3 and 24. -/

#eval [(7 : ℚ) ^ (1 / 2), (0 : ℚ)^(-1 : ℤ)]

-- Record your answer in the workbook notebook.

/-! ## Stretch

### 7. Repair the missing condition (stretch)

Test x = 0. Repair the statement and use mul_inv_cancel₀, the nonzero inverse law. -/

example (x : ℝ) : x * x^(-1 : ℤ) = 1 := by
  sorry

end Lab29
