module

public import Mathlib

/-!
# Lab 40 · Completing the square

Run `lake lean Lab40.lean` in your `maths_workbook` folder. Finish the numbered exercises,
record the requested observations in your notebook and check the file again. Each core proof
should be accepted without errors or warnings. You may leave a Stretch exercise for later.
-/

public section

namespace Lab40

/-!
## Again · from lesson 39

### 1. Undo a square (core)

Find both values before proving that they give every solution.
-/

--! begin solution
theorem square_nine (x : ℝ) : x^2 = 9 ↔ x = 3 ∨ x = -3 := by
  constructor
  · intro h
    have hp : (x - 3) * (x + 3) = 0 := by
      calc
        (x - 3) * (x + 3) = x^2 - 9 := by ring
        _ = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with h₁ | h₂
    · rw [h₁]
      norm_num
    · rw [h₂]
      norm_num
--! starter
--! | theorem square_nine (x : ℝ) : x^2 = 9 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
## Prove

### 2. Complete a positive middle term (warm-up)

Halve the coefficient of x, expand that square on paper and correct its constant. Replace the
right side with your completed form.
-/

--! begin solution
theorem complete_1 (x : ℝ) : x^2 + 6 * x + 2 = (x + 3)^2 - 7 := by
  ring
--! starter
--! | theorem complete_1 (x : ℝ) : x^2 + 6 * x + 2 = sorry := by
--! |   sorry
--! end solution

/-!
### 3. Complete a negative middle term (warm-up)

Halve the coefficient of x, expand that square on paper and correct its constant. Replace the
right side with your completed form.
-/

--! begin solution
theorem complete_2 (x : ℝ) : x^2 - 8 * x + 7 = (x - 4)^2 - 9 := by
  ring
--! starter
--! | theorem complete_2 (x : ℝ) : x^2 - 8 * x + 7 = sorry := by
--! |   sorry
--! end solution

/-!
### 4. Complete a square with halves (core)

Halve the coefficient of x, expand that square on paper and correct its constant. Replace the
right side with your completed form.
-/

--! begin solution
theorem complete_3 (x : ℝ) : x^2 + 5 * x + 8 = (x + 5 / 2)^2 + 7 / 4 := by
  ring
--! starter
--! | theorem complete_3 (x : ℝ) : x^2 + 5 * x + 8 = sorry := by
--! |   sorry
--! end solution

/-!
### 5. Complete a square with a negative half (core)

Halve the coefficient of x, expand that square on paper and correct its constant. Replace the
right side with your completed form.
-/

--! begin solution
theorem complete_4 (x : ℝ) : x^2 - 3 * x - 1 = (x - 3 / 2)^2 - 13 / 4 := by
  ring
--! starter
--! | theorem complete_4 (x : ℝ) : x^2 - 3 * x - 1 = sorry := by
--! |   sorry
--! end solution

/-!
### 6. Solve through your square (core)

Use complete_2 to turn the polynomial into a square equal to nine. Find the two numbers three
units from the centre and prove the equivalence.
-/

--! begin solution
theorem through_square (x : ℝ) : x^2 - 8 * x + 7 = 0 ↔ x = 7 ∨ x = 1 := by
  rw [complete_2]
  constructor
  · intro h
    have he : (x - 4)^2 = (3 : ℝ)^2 := by linarith
    rw [sq_eq_sq_iff_eq_or_eq_neg] at he
    rcases he with hp | hm
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with hp | hm
    · rw [hp]
      norm_num
    · rw [hm]
      norm_num
--! starter
--! | theorem through_square (x : ℝ) : x^2 - 8 * x + 7 = 0 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

/-!
## Stretch

### 7. A leading two (stretch)

Factor out 2 from the quadratic and linear terms before completing. Keep track of what the
outside 2 does to the correction.
-/

--! begin solution
theorem leading_two (x : ℝ) : 2 * x^2 - 12 * x + 11 = 2 * (x - 3)^2 - 7 := by
  ring
--! starter
--! | theorem leading_two (x : ℝ) : 2 * x^2 - 12 * x + 11 = 2 * (x - sorry)^2 + sorry := by
--! |   sorry
--! end solution

end Lab40
