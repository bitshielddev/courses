module

public import Mathlib

/-!
# Lesson 7 · Letters, and rules you can run

Every piece of Lean that lesson 7 quotes, with the output it shows, in reading order.
-/

public section

namespace L07

/-! ## 1. A letter stands for a number not yet chosen -/

/-- info: 11 -/
#guard_msgs in
#eval (2 * 4 + 3 : ℚ)

/-- info: [5, 8, 23] -/
#guard_msgs in
#eval [(2 * 1 + 3 : ℚ), 2 * (5 / 2) + 3, 2 * 10 + 3]

/-! ## 2. A rule you can run -/

def cost (x : ℚ) : ℚ := 2 * x + 3

/-- info: 11 -/
#guard_msgs in
#eval cost 4

/-- info: [5, 8, 23] -/
#guard_msgs in
#eval [cost 1, cost (5 / 2), cost 10]

/-- info: 13 / 2 -/
#guard_msgs in
#eval cost 5 / 2

/-! ## 3. A table of values -/

/-- info: [3, 5, 7, 9, 11] -/
#guard_msgs in
#eval [cost 0, cost 1, cost 2, cost 3, cost 4]

/-! ## 4. Two rules with the same table -/

def addThenDouble (x : ℚ) : ℚ := 2 * (x + 3)

def doubleThenAdd (x : ℚ) : ℚ := 2 * x + 6

/-- info: [6, 8, 10, 12, 14] -/
#guard_msgs in
#eval [addThenDouble 0, addThenDouble 1, addThenDouble 2, addThenDouble 3, addThenDouble 4]

/-- info: [6, 8, 10, 12, 14] -/
#guard_msgs in
#eval [doubleThenAdd 0, doubleThenAdd 1, doubleThenAdd 2, doubleThenAdd 3, doubleThenAdd 4]

/-- info: [[-4, -4], [13, 13], [2006, 2006]] -/
#guard_msgs in
#eval [[addThenDouble (-5), doubleThenAdd (-5)], [addThenDouble (7 / 2), doubleThenAdd (7 / 2)],
  [addThenDouble 1000, doubleThenAdd 1000]]

/-- info: [[0, 0], [4, 4], [9, 6]] -/
#guard_msgs in
#eval [[(0 : ℚ)^2, 2 * 0], [(2 : ℚ)^2, 2 * 2], [(3 : ℚ)^2, 2 * 3]]

/-! ## 5. The course's quadratic -/

def quad (x : ℚ) : ℚ := x^2 - 4 * x + 3

/-- info: [3, 0, -1, 0, 3] -/
#guard_msgs in
#eval [quad 0, quad 1, quad 2, quad 3, quad 4]

/-! ## Questions -/

/-- info: 15 -/
#guard_msgs in
#eval quad 6

end L07
