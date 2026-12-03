module

public import Mathlib

/-!
# Lesson 3 · A number has a type

Every piece of Lean that lesson 3 quotes, with the output it shows, in reading order.
-/

public section

namespace L03

/-! ## 2. A number with no annotation is a natural number -/

/-- info: 3 -/
#guard_msgs in
#eval 7 / 2

/-- info: 0 -/
#guard_msgs in
#eval 3 - 5

/-- info: 0 -/
#guard_msgs in
#eval 1 / 3 + 1 / 6

/-! ## 3. The integers -/

/-- info: -2 -/
#guard_msgs in
#eval (3 - 5 : ℤ)

/-- info: 3 -/
#guard_msgs in
#eval (7 / 2 : ℤ)

/-- info: -4 -/
#guard_msgs in
#eval (-7 / 2 : ℤ)

/-! The rest of the section's table: the same expressions in ℕ and in ℚ. -/

/-- info: 3 -/
#guard_msgs in
#eval (7 / 2 : ℕ)

/-- info: 0 -/
#guard_msgs in
#eval (3 - 5 : ℕ)

/-- info: 7 / 2 -/
#guard_msgs in
#eval (7 / 2 : ℚ)

/-- info: -2 -/
#guard_msgs in
#eval (3 - 5 : ℚ)

/-- info: -7 / 2 -/
#guard_msgs in
#eval (-7 / 2 : ℚ)

/-! ## 4. `#check` -/

/-- info: 7 : ℕ -/
#guard_msgs in
#check 7

/-- info: 7 : ℚ -/
#guard_msgs in
#check (7 : ℚ)

/-- info: -7 : ℤ -/
#guard_msgs in
#check -7

/-- info: 0.5 : Float -/
#guard_msgs in
#check 0.5

/-- info: 7 / 2 : ℕ -/
#guard_msgs in
#check 7 / 2

/-- info: 7 / 2 : ℚ -/
#guard_msgs in
#check (7 / 2 : ℚ)

/-- info: 7 / 2 : ℚ -/
#guard_msgs in
#check (7 : ℚ) / 2

/-- info: 7 / 2 -/
#guard_msgs in
#eval (7 : ℚ) / 2

/-! ## 5. Every operation gives an answer -/

/-- info: 0 -/
#guard_msgs in
#eval (1 / 0 : ℚ)

/-- info: 0 -/
#guard_msgs in
#eval 1 / 0

/-- info: 0 -/
#guard_msgs in
#eval (1 / 0 : ℤ)

/-- info: 6 -/
#guard_msgs in
#eval (6 / 3 * 3 : ℚ)

/-- info: 0 -/
#guard_msgs in
#eval (1 / 0 * 0 : ℚ)

/-! ## The questions

A value that question 3 states. -/

/-- info: 12 : ℕ -/
#guard_msgs in
#check 12

/-! ## The lab

The lab's lines, with the results its solutions file gives in comments. -/

/-- info: 13 / 12 -/
#guard_msgs in
#eval (1 / 2 + 1 / 3 + 1 / 4 : ℚ)

/-- info: 2 -/
#guard_msgs in
#eval (9 / 4 : ℕ)

/-- info: 2 -/
#guard_msgs in
#eval (9 / 4 : ℤ)

/-- info: 9 / 4 -/
#guard_msgs in
#eval (9 / 4 : ℚ)

/-- info: 0 -/
#guard_msgs in
#eval ((4 - 9) / 2 : ℕ)

/-- info: -3 -/
#guard_msgs in
#eval ((4 - 9) / 2 : ℤ)

/-- info: -5 / 2 -/
#guard_msgs in
#eval ((4 - 9) / 2 : ℚ)

/-- info: 40 -/
#guard_msgs in
#eval (20 - 50 + 40 : ℕ)

/-- info: 10 -/
#guard_msgs in
#eval (20 - 50 + 40 : ℤ)

/-- info: 8 -/
#guard_msgs in
#eval (10 / 4 * 4 : ℕ)

/-- info: 8 -/
#guard_msgs in
#eval (10 / 4 * 4 : ℤ)

/-- info: 10 -/
#guard_msgs in
#eval (10 / 4 * 4 : ℚ)

/-- info: -3 -/
#guard_msgs in
#eval (7 / (-2) : ℤ)

end L03
