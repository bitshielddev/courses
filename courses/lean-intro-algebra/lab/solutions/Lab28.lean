module

public import Mathlib

/-!
# Lab 28 · Powers and their laws

Open this file in your maths_workbook project. From that folder run `lake lean Lab28.lean`.
Finish the core work when Lean reports no errors or unfinished required proofs and your notebook
contains the requested predictions and explanations. A stretch exercise is optional.
-/

public section

namespace Lab28

/-! ## Again · from lesson 27

### 1. An equation with a fraction (core)

Clear the denominator in the hypothesis. Which assumption allows it? -/

theorem undo_fraction (x : ℝ) (hx : x ≠ 0) (h : 15 / x = 3) : x = 5 := by
  field_simp at h
  linarith

/-! ## Compute

### 2. Powers of a fraction (warm-up)

Predict the five entries in your notebook before running. Record what changes at each step.
Add the next power to the list yourself. -/

#eval [(2 / 3 : ℚ)^0, (2 / 3)^1, (2 / 3)^2, (2 / 3)^3, (2 / 3)^4, (2 / 3)^5]

/-! ## Prove

### 3. Two strings of equal factors (warm-up)

Choose the exponent on the right. Check the result with ring. -/

theorem join_fixed (x : ℝ) : x^3 * x^4 = x^7 := by
  ring

/-! ### 4. Groups of factors (warm-up)

Write the missing exponent. How many groups are there? How many in each? -/

theorem nest_fixed (x : ℝ) : (x^2)^4 = x^8 := by
  ring

/-! ### 5. The power of a product (core)

Use mul_pow, which sends a natural power through a product. -/

theorem split_product (p q : ℝ) (k : ℕ) : (p * q)^k = p^k * q^k := by
  exact mul_pow p q k

/-! ### 6. One factor list after another (core)

The exponent k need not be known. Rewrite with pow_add on the side that has the sum. -/

theorem append_two (x : ℝ) (k : ℕ) : x^k * x^2 = x^(k + 2) := by
  rw [pow_add]

/-! ### 7. A sum inside brackets (core)

The proposed equality below fails. Replace it with a numerical counterexample using ≠.
Choose your own pair of rational inputs. Give both sides in the notebook. -/

example : (1 + 2 : ℚ)^2 ≠ 1^2 + 2^2 := by
  norm_num

/-! ### 8. Adding two powers (core)

Refute the claim in the same way, this time with one rational base. Which operation
would make the claimed right side correct? -/

example : (3 : ℚ)^2 + 3^3 ≠ 3^5 := by
  norm_num

end Lab28
