module

public import Mathlib

/-!
# Lab 15 · Linear steps, all at once

Two sections: Again and Prove. Check the file from the `maths_workbook` folder with

    lake lean Lab15.lean

You are done when it prints nothing at all: no errors, and no warning about `sorry`.
-/

public section

namespace Lab15

/-! ## Again · from lesson 14

### 1. Three reasons (warm-up)

Any solution of 2x − 7 = 5 is 6. The chain is written and its reasons are not. Each is `ring`,
`rw [h]` or `norm_num`. Do not use `linarith` in this section: these two exercises are practice
at the chain. -/

theorem only_six (x : ℝ) (h : 2 * x - 7 = 5) : x = 6 := by
  --! begin solution
  calc x = ((2 * x - 7) + 7) / 2 := by ring
    _ = (5 + 7) / 2 := by rw [h]
    _ = 6 := by norm_num
  --! starter
  --! | calc x = ((2 * x - 7) + 7) / 2 := by sorry
  --! |   _ = (5 + 7) / 2 := by sorry
  --! |   _ = 6 := by sorry
  --! end solution

/-!
### 2. The whole chain (core)

Any solution of x/3 + 2 = 6 is 12. Write the chain: x with `x / 3 + 2` inside it, then the
equation, then arithmetic. -/

theorem only_twelve (x : ℝ) (h : x / 3 + 2 = 6) : x = 12 := by
  --! begin solution
  calc x = ((x / 3 + 2) - 2) * 3 := by ring
    _ = (6 - 2) * 3 := by rw [h]
    _ = 12 := by norm_num
  --! end solution

/-! ## Prove

### 3. One line (warm-up)

Any solution of 5x + 2 = 17 is 3. Every step from the equation to the answer is linear. -/

theorem only_three (x : ℝ) (h : 5 * x + 2 = 17) : x = 3 := by
  --! begin solution
  linarith
  --! end solution

/-!
### 4. A minus sign (warm-up)

Any solution of 10 − 3x = 4 is 2. -/

theorem only_two (x : ℝ) (h : 10 - 3 * x = 4) : x = 2 := by
  --! begin solution
  linarith
  --! end solution

/-! In exercises 5 to 7 the answer is yours to find. Solve the equation on paper, replace the
`sorry` in the statement with your answer, and then replace the last `sorry` with the proof. If
`linarith` fails, every step here is linear, so suspect your answer before you suspect the
command.

### 5. The unknown on both sides (core)

5x − 3 = 2x + 9. -/

--! begin solution
theorem on_both_sides (x : ℝ) (h : 5 * x - 3 = 2 * x + 9) : x = 4 := by
  linarith
--! starter
--! | theorem on_both_sides (x : ℝ) (h : 5 * x - 3 = 2 * x + 9) : x = sorry := by
--! |   sorry
--! end solution

/-!
### 6. A bracket (core)

2(x + 5) = 5x − 11. -/

--! begin solution
theorem with_a_bracket (x : ℝ) (h : 2 * (x + 5) = 5 * x - 11) : x = 7 := by
  linarith
--! starter
--! | theorem with_a_bracket (x : ℝ) (h : 2 * (x + 5) = 5 * x - 11) : x = sorry := by
--! |   sorry
--! end solution

/-!
### 7. Two fractions (core)

x/2 + x/3 = 10. -/

--! begin solution
theorem two_fractions (x : ℝ) (h : x / 2 + x / 3 = 10) : x = 12 := by
  linarith
--! starter
--! | theorem two_fractions (x : ℝ) (h : x / 2 + x / 3 = 10) : x = sorry := by
--! |   sorry
--! end solution

/-!
### 8. A false claim to diagnose and repair (core)

Someone solved 4(x − 1) = 2x + 6 on paper like this:

    4(x − 1) = 2x + 6
    4x − 1   = 2x + 6
    2x       = 7
    x        = 7/2

The statement below claims their answer. First replace the `sorry` with `linarith` and read what
Lean says. Then decide which kind of failure it is: is a step not linear, or is the claim false?
Find the line of the working that does not follow from the line above it, solve the equation
again, correct the answer in the statement, and prove it. -/

--! begin solution
theorem repaired (x : ℝ) (h : 4 * (x - 1) = 2 * x + 6) : x = 5 := by
  linarith
--! starter
--! | theorem repaired (x : ℝ) (h : 4 * (x - 1) = 2 * x + 6) : x = 7 / 2 := by
--! |   sorry
--! end solution

end Lab15
