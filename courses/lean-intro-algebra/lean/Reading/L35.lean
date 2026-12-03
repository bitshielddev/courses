module

public import Mathlib

/-! # Lesson 35 · The slope of a line -/

public section

namespace L35

-- Measured volumes
def volumeQ (t : ℚ) : ℚ := 3 * t + 4

-- Measuring a rate
def volumeRate (a b : ℚ) : ℚ := (volumeQ b - volumeQ a) / (b - a)

-- Four intervals
/-- info: [3, 3, 3, 3] -/
#guard_msgs in
#eval [volumeRate 0 1, volumeRate 1 3, volumeRate (1 / 2) 2, volumeRate 3 1]

-- Two points coincide
/-- info: 0 -/
#guard_msgs in
#eval volumeRate 2 2

-- Volume readings
/-- info: [4, 7, 13, 11 / 2, 10] -/
#guard_msgs in
#eval [volumeQ 0, volumeQ 1, volumeQ 3, volumeQ (1 / 2), volumeQ 2]

-- Subtracting the readings
theorem line_rise (m c a b : ℝ) : (m * b + c) - (m * a + c) = m * (b - a) := by
  ring

-- Every interval
theorem line_rate (m c a b : ℝ) (h : a ≠ b) :
    ((m * b + c) - (m * a + c)) / (b - a) = m := by
  have hne : b - a ≠ 0 := sub_ne_zero.mpr (Ne.symm h)
  field_simp [hne]
  ring

-- At equal inputs
example (m c a : ℝ) : ((m * a + c) - (m * a + c)) / (a - a) = 0 := by
  rw [sub_self, zero_div]

end L35
