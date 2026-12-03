module

public import Mathlib

/-!
# Lesson 44 · One quadratic, the whole way

Worked examples and recorded messages from the reading.
-/

public section

namespace L44

/-! ### First observations -/

def finalTable (x : ℚ) : ℚ := x^2 - 2 * x - 8

/-! ### Sample rows -/

/-- info: [7, 0, -8, -9, -8, 0, 7] -/
#guard_msgs in
#eval [finalTable (-3), finalTable (-2), finalTable 0, finalTable 1, finalTable 2,
  finalTable 4, finalTable 5]

/-! ### Return to the first table -/

def oldQuad (x : ℚ) : ℚ := x^2 - 4 * x + 3

/-! ### Two average rates -/

/-- info: [0, 1] -/
#guard_msgs in
#eval [((oldQuad 3 - oldQuad 1) / (3 - 1)), ((oldQuad 4 - oldQuad 1) / (4 - 1))]

/-! ### Change in the numerator -/

theorem quadratic_change (a b : ℝ) :
    (b^2 - 4 * b + 3) - (a^2 - 4 * a + 3) = (b - a) * (a + b - 4) := by
  ring

/-! ### The average rate -/

theorem quadratic_rate (a b : ℝ) (hab : a ≠ b) :
    ((b^2 - 4 * b + 3) - (a^2 - 4 * a + 3)) / (b - a) = a + b - 4 := by
  have hd : b - a ≠ 0 := sub_ne_zero.mpr (Ne.symm hab)
  field_simp
  ring

end L44
