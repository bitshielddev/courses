module

public import Mathlib

/-!
# Lesson 1 · One order, two prices

The checkout examples and a second order for the lab.
-/

public section

namespace L01

/-- info: 4 -/
#guard_msgs in
#eval 2 + 2

/-- info: 14 -/
#guard_msgs in
#eval 2 + 3 * 4

/-- info: 20 -/
#guard_msgs in
#eval (2 + 3) * 4

/-- info: 5 -/
#guard_msgs in
#eval 2 + 3 * 1

/-- info: 5 -/
#guard_msgs in
#eval (2 + 3) * 1

/-- info: 17 -/
#guard_msgs in
#eval 2 + 3 * 5

/-- info: 25 -/
#guard_msgs in
#eval (2 + 3) * 5

end L01
