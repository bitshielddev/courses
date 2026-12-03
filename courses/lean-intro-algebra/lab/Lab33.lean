module

public import Mathlib

/-!
# Lab 33 · A graph is a table with every row

Open this file in your maths_workbook project. From that folder run `lake lean Lab33.lean`.
Finish the core work when Lean reports no errors or unfinished required proofs and your notebook
contains the requested predictions and explanations. A stretch exercise is optional.
-/

public section

namespace Lab33

def graphValue (x : ℝ) : ℝ := x^2 - 4 * x + 3

/-! ## Again · from lesson 32

### 1. Evaluate a function (warm-up)

Find graphValue at 4. Tell norm_num which definition to open. -/

example : graphValue 4 = sorry := by
  sorry

/-! ## Prove

### 2. The point (−1, 8) (core)

For each of the next four points, decide on paper whether it belongs. If the
statement is false, change = to ≠. Prove your decision and record the actual height. -/

example : graphValue (-1) = 8 := by
  sorry

/-! ### 3. The point (1/2, 1) (core)

Test the vertical coordinate with exact arithmetic before choosing the relation. -/

example : graphValue (1 / 2) = 1 := by
  sorry

/-! ### 4. The point (5/2, −3/4) (core)

Remember to square the whole fraction. -/

example : graphValue (5 / 2) = -3 / 4 := by
  sorry

/-! ### 5. The point (3, 1) (core)

Decide which relation belongs between the two sides. -/

example : graphValue 3 = 1 := by
  sorry

/-! ### 6. Read the picture with algebra (core)

Compare the current graph with your lesson 7 table. Choose the form of the
quadratic that explains the zeros and the form that explains its least height. Write a paragraph. -/

-- Record your answer in the workbook notebook.

end Lab33
