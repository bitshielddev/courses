module

public import Mathlib

/-!
# Lab 14 · An equation, one step at a time

Two sections: Again and Prove. Check the file from the `maths_workbook` folder with

    lake lean Lab14.lean

You are done when it prints nothing at all: no errors, and no warning about `sorry`.
-/

public section

namespace Lab14

/-! ## Again · from lesson 13

### 1. A given value (warm-up)

Use the given fact, then finish with arithmetic. -/

theorem given_six (x : ℝ) (h : x = 6) : x / 2 + 1 = 4 := by
  --! begin solution
  rw [h]
  norm_num
  --! end solution

/-!
### 2. A given fact with letters (warm-up)

After `rw [h]` a letter is left, so the command that finishes is the one for identities. -/

theorem three_apart (a b : ℝ) (h : a = b + 3) : 2 * a - 2 * b = 6 := by
  --! begin solution
  rw [h]
  ring
  --! end solution

/-! ## Prove

Each exercise proves that any solution of an equation is one particular number, as a `calc`
chain. Every reason in a chain is one of three: `ring` for algebra that holds for every x,
`rw [h]` for the step that uses the equation, and `norm_num` for arithmetic on numbers.

### 3. One reason missing (warm-up)

Any solution of 3x + 5 = 20 is 5. The chain is written. Its middle step has no reason yet: put
the cursor on that line, read the goal, and replace the `sorry`. -/

theorem only_five (x : ℝ) (h : 3 * x + 5 = 20) : x = 5 := by
  calc x = ((3 * x + 5) - 5) / 3 := by ring
    --! begin solution
    _ = (20 - 5) / 3 := by rw [h]
    --! starter
    --! | _ = (20 - 5) / 3 := by sorry
    --! end solution
    _ = 5 := by norm_num

/-!
### 4. One step missing (core)

Any solution of 7 − 2x = 1 is 3. The first step writes x with the left side of the equation
inside it. Write the middle expression in place of the first `sorry`: what does the line above
become when the equation is used? Then give the last two steps their reasons. -/

theorem only_three (x : ℝ) (h : 7 - 2 * x = 1) : x = 3 := by
  calc x = (7 - (7 - 2 * x)) / 2 := by ring
    --! begin solution
    _ = (7 - 1) / 2 := by rw [h]
    _ = 3 := by norm_num
    --! starter
    --! | _ = sorry := by sorry
    --! | _ = 3 := by sorry
    --! end solution

/-!
### 5. The whole chain (core)

Any solution of x/4 + 1 = 3 is 8. Write the chain yourself. The equation divides x by 4 and then
adds 1. Start by writing x with `x / 4 + 1` inside it, undoing those two operations in reverse
order. -/

theorem only_eight (x : ℝ) (h : x / 4 + 1 = 3) : x = 8 := by
  --! begin solution
  calc x = ((x / 4 + 1) - 1) * 4 := by ring
    _ = (3 - 1) * 4 := by rw [h]
    _ = 8 := by norm_num
  --! end solution

/-!
### 6. A wrong chain to repair (core)

Someone solved 4x − 6 = 10 and got 1. Their chain is below, with no reasons yet. Give each step
its reason. Two of the steps Lean accepts. One it refuses, whatever reason you try: that is the
wrong step. Read the goal that Lean leaves there, correct that line, and then correct the lines
after it and the answer in the statement, until the whole chain is accepted. -/

--! begin solution
theorem repaired (x : ℝ) (h : 4 * x - 6 = 10) : x = 4 := by
  calc x = ((4 * x - 6) + 6) / 4 := by ring
    _ = (10 + 6) / 4 := by rw [h]
    _ = 4 := by norm_num
--! starter
--! | theorem repaired (x : ℝ) (h : 4 * x - 6 = 10) : x = 1 := by
--! |   calc x = ((4 * x - 6) - 6) / 4 := by sorry
--! |     _ = (10 - 6) / 4 := by sorry
--! |     _ = 1 := by sorry
--! end solution

end Lab14
