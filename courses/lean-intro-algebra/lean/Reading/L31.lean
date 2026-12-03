module

public import Mathlib

/-! # Lesson 31 · A number that is not a fraction -/

public section

namespace L31

-- Next estimate
def closer (q : ℚ) : ℚ := (q + 2 / q) / 2

-- The hunt
/-- info: [3 / 2, 17 / 12, 577 / 408] -/
#guard_msgs in
#eval [closer 1, closer (3 / 2), closer (17 / 12)]

-- Exact squares
/-- info: [1, 9 / 4, 289 / 144, 332929 / 166464] -/
#guard_msgs in
#eval [(1 : ℚ)^2, (3 / 2)^2, (17 / 12)^2, (577 / 408)^2]

-- Errors
/-- info: [1 / 4, 1 / 144, 1 / 166464] -/
#guard_msgs in
#eval [(3 / 2 : ℚ)^2 - 2, (17 / 12)^2 - 2, (577 / 408)^2 - 2]

-- Square of an odd number
theorem odd_square_shape (k : ℤ) : (2 * k + 1)^2 = 2 * (2 * k^2 + 2 * k) + 1 := by
  ring

-- The borrowed result
/-- info: irrational_sqrt_two : Irrational √2 -/
#guard_msgs in
#check irrational_sqrt_two

-- A real with square two
theorem real_root_two : (√(2 : ℝ))^2 = 2 := by
  exact Real.sq_sqrt (by norm_num)

end L31
