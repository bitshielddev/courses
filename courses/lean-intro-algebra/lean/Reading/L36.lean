module

public import Mathlib

/-! # Lesson 36 · Where two lines cross -/

public section

namespace L36

-- Two rules
def routeA (x : ℚ) : ℚ := 2 * x + 1
def routeB (x : ℚ) : ℚ := -x + 7

-- Comparing table entries
/-- info: [[3, 6], [5, 5], [7, 4]] -/
#guard_msgs in
#eval [[routeA 1, routeB 1], [routeA 2, routeB 2], [routeA 3, routeB 3]]

-- The candidate works
example : (5 : ℝ) = 2 * 2 + 1 ∧ (5 : ℝ) = -2 + 7 := by
  constructor
  · norm_num
  · norm_num

-- Substitution
theorem crossing_by_substitution (x y : ℝ) (ha : y = 2 * x + 1) (hb : y = -x + 7) :
    x = 2 ∧ y = 5 := by
  rw [ha] at hb
  have hx : x = 2 := by linarith
  constructor
  · exact hx
  · rw [ha, hx]
    norm_num

-- Elimination
theorem crossing_by_elimination (x y : ℝ) (ha : y = 2 * x + 1) (hb : y = -x + 7) :
    x = 2 ∧ y = 5 := by
  constructor
  · linarith
  · linarith

-- Parallel lines
example (x y : ℝ) (ha : y = 2 * x + 1) (hb : y = 2 * x + 4) : False := by
  linarith

-- Coincident lines
example (x y : ℝ) (h : y = 2 * x + 1) : 2 * y = 4 * x + 2 := by
  linarith

end L36
