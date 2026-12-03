module

public import Mathlib

/-!
# Lab 38 · Solving by factoring

Run `lake lean Lab38.lean` in your `maths_workbook` folder. Finish the numbered exercises,
record the requested observations in your notebook and check the file again. Each core proof
should be accepted without errors or warnings. You may leave a Stretch exercise for later.
-/

public section

namespace Lab38

/-!
## Again · from lesson 37

### 1. A bound from two cases (core)

Use each possible factor to decide the sign of x.
-/

--! begin solution
theorem below_zero (x : ℝ) (h : (x + 1) * (x + 3) = 0) : x < 0 := by
  rw [mul_eq_zero] at h
  rcases h with h₁ | h₂
  · linarith
  · linarith
--! starter
--! | theorem below_zero (x : ℝ) (h : (x + 1) * (x + 3) = 0) : x < 0 := by
--! |   sorry
--! end solution

/-!
## Prove

### 2. Choose the negative root (warm-up)

Choose the branch justified by the hypothesis, then solve its linear equation.
-/

--! begin solution
theorem pick1 (x : ℝ) (h : x + 2 = 0) : x = -2 ∨ x = 5 := by
  left
  linarith
--! starter
--! | theorem pick1 (x : ℝ) (h : x + 2 = 0) : x = -2 ∨ x = 5 := by
--! |   sorry
--! end solution

/-!
### 3. Choose the positive root (warm-up)

Choose the branch justified by the hypothesis, then solve its linear equation.
-/

--! begin solution
theorem pick2 (x : ℝ) (h : x - 5 = 0) : x = -2 ∨ x = 5 := by
  right
  linarith
--! starter
--! | theorem pick2 (x : ℝ) (h : x - 5 = 0) : x = -2 ∨ x = 5 := by
--! |   sorry
--! end solution

/-!
### 4. Rule out every other root (core)

From a zero value derive a zero product. Use the product to find both possible roots.
-/

--! begin solution
theorem course_forwards (x : ℝ) (h : x ^ 2 - 4 * x + 3 = 0) : x = 1 ∨ x = 3 := by
  have hp : (x - 1) * (x - 3) = 0 := by
    calc
      (x - 1) * (x - 3) = x^2 - 4 * x + 3 := by ring
      _ = 0 := h
  rw [mul_eq_zero] at hp
  rcases hp with h₁ | h₂
  · left
    linarith
  · right
    linarith
--! starter
--! | theorem course_forwards (x : ℝ) (h : x ^ 2 - 4 * x + 3 = 0) : x = 1 ∨ x = 3 := by
--! |   sorry
--! end solution

/-!
### 5. Check both roots (core)

Start with either proposed number. Split the given alternatives and substitute in the
polynomial.
-/

--! begin solution
theorem course_backwards (x : ℝ) (h : x = 1 ∨ x = 3) : x^2 - 4 * x + 3 = 0 := by
  rcases h with h₁ | h₂
  · rw [h₁]
    norm_num
  · rw [h₂]
    norm_num
--! starter
--! | theorem course_backwards (x : ℝ) (h : x = 1 ∨ x = 3) : x^2 - 4 * x + 3 = 0 := by
--! |   sorry
--! end solution

/-!
### 6. Join the directions (core)

Use your two named theorems from the preceding exercises. Supply the common statement on the
right of ↔.
-/

--! begin solution
theorem all_course_roots (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ x = 1 ∨ x = 3 := by
  constructor
  · exact course_forwards x
  · exact course_backwards x
--! starter
--! | theorem all_course_roots (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ sorry := by
--! |   sorry
--! end solution

/-!
### 7. Change both factors (core)

Factor on paper. Fill in the two correct roots and prove that your list is complete.
-/

--! begin solution
theorem new_roots (x : ℝ) : x^2 + x - 6 = 0 ↔ x = -3 ∨ x = 2 := by
  constructor
  · intro h
    have hp : (x + 3) * (x - 2) = 0 := by
      calc
        (x + 3) * (x - 2) = x^2 + x - 6 := by ring
        _ = 0 := h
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
--! | theorem new_roots (x : ℝ) : x^2 + x - 6 = 0 ↔ x = sorry ∨ x = sorry := by
--! |   sorry
--! end solution

end Lab38
