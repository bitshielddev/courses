module

public import Mathlib

/-! # Lesson 34 · Lines -/

public section

namespace L34

-- Rational line
def lineQ (m c x : ℚ) : ℚ := m * x + c

-- Table with a fixed step
/-- info: [-1, 1, 3, 5, 7] -/
#guard_msgs in
#eval [lineQ 2 1 (-1), lineQ 2 1 0, lineQ 2 1 1, lineQ 2 1 2, lineQ 2 1 3]

-- Line rule
def lineR (m c x : ℝ) : ℝ := m * x + c

-- At zero
theorem line_intercept (m c : ℝ) : lineR m c 0 = c := by
  unfold lineR
  ring

-- The unit step
theorem line_step (m c x : ℝ) : lineR m c (x + 1) - lineR m c x = m := by
  unfold lineR
  ring

-- Two data points
/-- info: [2, 3] -/
#guard_msgs in
#eval [(11 - 5 : ℚ) / (4 - 1), 5 - 2 * 1]

-- Check the fit
theorem fits_both : lineR 2 3 1 = 5 ∧ lineR 2 3 4 = 11 := by
  constructor
  · norm_num [lineR]
  · norm_num [lineR]

-- Third point
example : lineR 2 3 3 ≠ 8 := by
  norm_num [lineR]

-- Parallel separation
theorem fixed_gap (m c d x : ℝ) : lineR m d x - lineR m c x = d - c := by
  unfold lineR
  ring

end L34
