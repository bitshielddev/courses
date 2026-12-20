module

public import Mathlib

/-!
# Lab 39 · When does x² = a have two answers?

List the possible roots before writing proofs. Check each direction and record a
counterexample to the false claim.
Finish with no errors. Only the optional Stretch section may still use `sorry`.
-/

public section

namespace Lab39

/-!
## Again · from lesson 38

### 1. Recover two factors (core)

Write the two roots in your statement and prove both directions.
-/

theorem factor_again (x : ℝ) : x^2 - 7 * x + 10 = 0 ↔ x = sorry ∨ x = sorry := by
  sorry

/-!
## Prove

### 2. Two square roots of nine (core)

Include both values and use the difference of squares to rule out all others.
-/

theorem square_nine (x : ℝ) : x^2 = 9 ↔ x = sorry ∨ x = sorry := by
  sorry

/-!
### 3. An impossible square (core)

Give Lean the sign of a square, then finish the contradiction.
-/

theorem no_negative_square (x : ℝ) : x^2 ≠ -1 := by
  sorry

/-!
### 4. Repair the squaring argument (core)

The proposed implication x² = 4 implies x = 2 loses a sign. Give a counterexample in the
notebook, then repair the implication by keeping the true direction.
-/

example (x : ℝ) (h : x ^ 2 = 4) : x = 2 := by
  sorry

/-!
### 5. A shifted square (core)

Locate the two numbers one unit from two. Fill the statement and prove it.
-/

theorem shifted_square (x : ℝ) : (x - 2)^2 = 1 ↔ x = sorry ∨ x = sorry := by
  sorry

/-!
## Stretch

### 6. A number equal to its square (stretch)

Move everything to one side and take out x. State both answers and prove the equivalence.
-/

theorem own_square (x : ℝ) : x^2 = x ↔ x = sorry ∨ x = sorry := by
  sorry

end Lab39
