module

public import Mathlib

/-!
# Lesson 2 · A calculator that never rounds

Every piece of Lean that lesson 2 quotes, with the output it shows, in reading order.
-/

public section

namespace L02

/-! ## 1. A sum of two fractions -/

/-- info: 1 / 2 -/
#guard_msgs in
#eval (1 / 3 + 1 / 6 : ℚ)

/-- info: 3 / 2 -/
#guard_msgs in
#eval (6 / 4 : ℚ)

/-- info: 2 -/
#guard_msgs in
#eval (4 / 2 : ℚ)

/-! ## 2. The same sum in floating point -/

/-- info: 3 / 10 -/
#guard_msgs in
#eval (1 / 10 + 2 / 10 : ℚ)

/-- info: 0.300000 -/
#guard_msgs in
#eval 0.1 + 0.2

/-- info: 0.000000 -/
#guard_msgs in
#eval 0.1 + 0.2 - 0.3

/-- info: 0.555112 -/
#guard_msgs in
#eval (0.1 + 0.2 - 0.3) * 1e16

/-- info: 3 / 10 -/
#guard_msgs in
#eval (0.1 + 0.2 : ℚ)

/-- info: 0 -/
#guard_msgs in
#eval ((0.1 + 0.2 - 0.3) * 1e16 : ℚ)

/-- info: 0.000000 -/
#guard_msgs in
#eval 1e16 + 1 - 1e16

/-- info: 1 -/
#guard_msgs in
#eval (1e16 + 1 - 1e16 : ℚ)

/-! ## 3. Brackets, negative numbers and the order of operations -/

/-- info: 7 -/
#guard_msgs in
#eval (1 + 2 * 3 : ℚ)

/-- info: 9 -/
#guard_msgs in
#eval ((1 + 2) * 3 : ℚ)

/-- info: 5 / 6 -/
#guard_msgs in
#eval (1 / 2 + 1 / 3 : ℚ)

/-- info: 1 / 6 -/
#guard_msgs in
#eval (1 / 2 / 3 : ℚ)

/-- info: 3 / 2 -/
#guard_msgs in
#eval (1 / 2 * 3 : ℚ)

/-- info: 1 / 6 -/
#guard_msgs in
#eval (1 / (2 * 3) : ℚ)

/-- info: 3 / 7 -/
#guard_msgs in
#eval ((1 + 2) / (3 + 4) : ℚ)

/-- info: 17 / 3 -/
#guard_msgs in
#eval (1 + 2 / 3 + 4 : ℚ)

/-- info: -1 / 12 -/
#guard_msgs in
#eval (1 / 4 - 1 / 3 : ℚ)

/-- info: -1 / 6 -/
#guard_msgs in
#eval (-1 / 2 + 1 / 3 : ℚ)

/-- info: 5 / 6 -/
#guard_msgs in
#eval (1 / 2 - (-1 / 3) : ℚ)

/-- info: -9 -/
#guard_msgs in
#eval (-3^2 : ℚ)

/-- info: 9 -/
#guard_msgs in
#eval ((-3)^2 : ℚ)

/-! ## 4. Predict, then run -/

/-- info: 2 -/
#guard_msgs in
#eval (1 / 2 + 1 / 2 * 3 : ℚ)

/-- info: 3 -/
#guard_msgs in
#eval ((1 / 2 + 1 / 2) * 3 : ℚ)

/-- info: 2 / 3 -/
#guard_msgs in
#eval (1 / 2 + 1 / (2 * 3) : ℚ)

/-! ## The questions

Values that the questions and their feedback state. -/

/-- info: 1 / 2 -/
#guard_msgs in
#eval (1 / 4 + 1 / 4 : ℚ)

/-- info: 5 -/
#guard_msgs in
#eval ((1 + 2) / 3 + 4 : ℚ)

/-- info: 9 / 7 -/
#guard_msgs in
#eval (1 + 2 / (3 + 4) : ℚ)

/-! ## The lab

The lab's lines, with the results its solutions file gives in comments. -/

/-- info: 86400 -/
#guard_msgs in
#eval 60 * 60 * 24

/-- info: 1 -/
#guard_msgs in
#eval (1 / 2 + 1 / 3 + 1 / 6 : ℚ)

/-- info: -7 / 12 -/
#guard_msgs in
#eval (1 / 4 - 5 / 6 : ℚ)

/-- info: 7 / 2 -/
#guard_msgs in
#eval (2 + 3 / 4 * 2 : ℚ)

/-- info: 5 / 8 -/
#guard_msgs in
#eval ((2 + 3) / (4 * 2) : ℚ)

/-- info: -1.110223 -/
#guard_msgs in
#eval (0.7 + 0.1 - 0.8) * 1e16

/-- info: 0 -/
#guard_msgs in
#eval ((0.7 + 0.1 - 0.8) * 1e16 : ℚ)

end L02
