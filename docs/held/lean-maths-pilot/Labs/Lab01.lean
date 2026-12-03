module

public import Mathlib

/-!
# Lab 01 · Numbers you can trust

Part A computes, Part B proves, Part C is a stretch. Check the file from the `maths_workbook`
folder with

    lake lean Lab01.lean

You are done when it prints the results of the `#eval` lines and no errors, and any warning
about `sorry` is in Part C, the stretch, which you may leave for later.
-/

public section

namespace Lab01

/-! ## Part A · Compute

### 1. Run one line (warm-up)

Put the cursor on the `#eval` line and read the answer in VS Code's goal panel. Then check the
whole file from the terminal, and find the same answer at the top of what it prints. -/

#eval (1 / 2 + 1 / 4 + 1 / 8 + 1 / 16 : ℚ)

/-! ### 2. Predict, then evaluate (warm-up)

Each line computes the same five expressions, `7 / 2`, `2 - 5`, `(2 - 9) / 2`, `1 / 3 * 3` and
`1 / 0`, in one type. The first number says which type, and the rest of the list follows it.
Before you look at Lean's answers, write your prediction for all twenty values in the notebook. -/

#eval [(7 : ℕ) / 2, 2 - 5, (2 - 9) / 2, 1 / 3 * 3, 1 / 0]
#eval [(7 : ℤ) / 2, 2 - 5, (2 - 9) / 2, 1 / 3 * 3, 1 / 0]
#eval [(7 : ℚ) / 2, 2 - 5, (2 - 9) / 2, 1 / 3 * 3, 1 / 0]
#eval [(7 : Float) / 2, 2 - 5, (2 - 9) / 2, 1 / 3 * 3, 1 / 0]

/-! ## Part B · Prove

### 3. Exercise 1's answer, as a claim (warm-up)

Replace `sorry` with the tactic that proves numeric facts. -/

example : (1 / 2 + 1 / 4 + 1 / 8 + 1 / 16 : ℚ) = 15 / 16 := by
  --! begin solution
  norm_num
  --! end solution

/-! ### 4. Integer division (warm-up)

Part A showed what `(2 - 9) / 2` is in ℤ. Prove it. -/

example : (-7 : ℤ) / 2 = -4 := by
  --! begin solution
  norm_num
  --! end solution

/-! ### 5. A comparison (warm-up)

`norm_num` proves `<` as well as `=`. -/

example : (5 : ℚ) / 8 < 2 / 3 := by
  --! begin solution
  norm_num
  --! end solution

/-! ### 6. A fact about real numbers (warm-up)

`#eval` cannot compute with real numbers, but `norm_num` can still prove this. -/

example : (1 / 2 + 1 / 3 : ℝ) = 5 / 6 := by
  --! begin solution
  norm_num
  --! end solution

/-! ### 7. Repair a claim: two halves

Two halves make a whole, but not as this claim is written. Replace `sorry` with `norm_num` and
read the goal it leaves. The `#eval` line shows what the left side really is. Then change the type
in the statement, so that the arithmetic is the arithmetic you meant, and prove it. -/

#eval (1 : ℕ) / 2 + 1 / 2

--! begin solution
example : (1 : ℚ) / 2 + 1 / 2 = 1 := by
  norm_num
--! starter
--! | example : (1 : ℕ) / 2 + 1 / 2 = 1 := by
--! |   sorry
--! end solution

/-! ### 8. Repair a claim: a temperature

It is 2 degrees. The temperature falls by 3 degrees, then rises by 1, and now it is 0 degrees. The
same three steps as exercise 7: see `⊢ False`, find the culprit, change the type. -/

#eval (2 : ℕ) - 3 + 1

--! begin solution
example : (2 : ℤ) - 3 + 1 = 0 := by
  norm_num
--! starter
--! | example : (2 : ℕ) - 3 + 1 = 0 := by
--! |   sorry
--! end solution

/-! ### 9. Explain it

This one goes in the notebook, not in this file: one or two sentences on why this course computes
with ℚ and not with `Float`. Point to a line from Part A or from the lesson as your evidence. -/

/-! ## Part C · Stretch

### 10. In ℕ, the order matters

One of these two claims is true in ℕ and the other is false. Prove the true one as it stands.
Repair the false one by changing its type, and prove that. Then add one more claim, which says
what the left side of the false one really is in ℕ, and prove it too. -/

example : (3 : ℕ) + 5 - 5 = 3 := by
  --! begin solution
  norm_num
  --! end solution

--! begin solution
example : (3 : ℤ) - 5 + 5 = 3 := by
  norm_num

example : (3 : ℕ) - 5 + 5 = 5 := by
  norm_num
--! starter
--! | example : (3 : ℕ) - 5 + 5 = 3 := by
--! |   sorry
--! end solution

end Lab01
