module

public import Mathlib

/-!
# Lesson 18 · From words to an equation

Every piece of Lean that lesson 18 quotes, with the output it shows, in reading order.
-/

public section

namespace L18

/-! ## 1. From the story to a claim -/

def bill (t : ℚ) : ℚ := 20 + 3 * t

/-- info: [50, 80, 110] -/
#guard_msgs in
#eval [bill 10, bill 20, bill 30]

/-- warning: declaration uses `sorry` -/
#guard_msgs in
example (t : ℝ) : 20 + 3 * t = 95 ↔ t = 25 := by
  sorry

/-! ## 2. Solve it, and prove both directions -/

theorem build_hours (t : ℝ) : 20 + 3 * t = 95 ↔ t = 25 := by
  constructor
  · intro h
    calc t = ((20 + 3 * t) - 20) / 3 := by ring
      _ = (95 - 20) / 3 := by rw [h]
      _ = 25 := by norm_num
  · intro h
    rw [h]
    norm_num

/-! One `linarith` does the work of the three lines of the chain. -/

example (t : ℝ) : 20 + 3 * t = 95 ↔ t = 25 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/-- info: 95 -/
#guard_msgs in
#eval bill 25

/-! Lean proves a true theorem about the wrong equation as readily: the fixed charge and the
hourly rate have changed places. -/

example (t : ℝ) : 20 * t + 3 = 95 ↔ t = 23 / 5 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/-- info: 169 / 5 -/
#guard_msgs in
#eval bill (23 / 5)

/-! ## 3. Does the answer make sense? -/

/-- info: 7 / 2 -/
#guard_msgs in
#eval (175 / 50 : ℚ)

theorem full_buses (b : ℝ) : 50 * b = 175 ↔ b = 7 / 2 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/-- info: [150, 200] -/
#guard_msgs in
#eval [(50 * 3 : ℚ), 50 * 4]

/-- info: 3 -/
#guard_msgs in
#eval 175 / 50

/-! ## 4. Your turn -/

/-- info: [[40, 30], [50, 50], [60, 70]] -/
#guard_msgs in
#eval [[(30 + 2 * 5 : ℚ), 10 + 4 * 5], [30 + 2 * 10, 10 + 4 * 10], [30 + 2 * 15, 10 + 4 * 15]]

theorem same_cost (g : ℝ) : 30 + 2 * g = 10 + 4 * g ↔ g = 10 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/-! ## Questions

Question 1: a fixed 8 and 5 for each kilometre, 43 in all. Question 3: 12 people to a table and
150 guests. -/

example (d : ℝ) : 8 + 5 * d = 43 ↔ d = 7 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

example (n : ℝ) : 12 * n = 150 ↔ n = 25 / 2 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

/-- info: [144, 156] -/
#guard_msgs in
#eval [(12 * 12 : ℚ), 12 * 13]

end L18
