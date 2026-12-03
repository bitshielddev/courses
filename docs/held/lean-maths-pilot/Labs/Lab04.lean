module

public import Mathlib

/-!
# Lab 04 · Functions you can run and reason about

Part A computes, Part B proves, Part C is a stretch. Check the file from the `maths_workbook`
folder with

    lake lean Lab04.lean

You are done when it prints the results of the `#eval` lines and no errors, and any warning
about `sorry` is in Part C, the stretch, which you may leave for later.
-/

public section

namespace Lab04

/-! ## Part A · Compute

### 1. Three functions, two copies each

`fq` and `f` are x² + 1, on ℚ to run and on ℝ to reason about. Write the bodies of the other two
functions the same way: `gq` and `g` are 2x + 1, and `kq` and `k` are x³ - 3x. Until you do, the
`#eval` lines below report that they depend on `sorry`. Before you run the tables, predict them in
the notebook. -/

def fq (x : ℚ) : ℚ := x^2 + 1

def f (x : ℝ) : ℝ := x^2 + 1

def gq (x : ℚ) : ℚ :=
  --! begin solution
  2 * x + 1
  --! end solution

def g (x : ℝ) : ℝ :=
  --! begin solution
  2 * x + 1
  --! end solution

def kq (x : ℚ) : ℚ :=
  --! begin solution
  x^3 - 3 * x
  --! end solution

def k (x : ℝ) : ℝ :=
  --! begin solution
  x^3 - 3 * x
  --! end solution

#eval [-2, -1, 0, 1, 2].map fq
#eval [-2, -1, 0, 1, 2].map gq
#eval [-2, -1, 0, 1, 2].map kq

/-! ### 2. Average rates of change

`averageRate p a b` is the change in `p` from `a` to `b`, divided by the change in input. Predict
each list, run it, and record all three in the notebook: lesson 5 comes back to them. -/

def averageRate (p : ℚ → ℚ) (a b : ℚ) : ℚ :=
  (p b - p a) / (b - a)

-- x² + 1 over [0, 1], [1, 2] and [2, 3]
#eval [averageRate fq 0 1, averageRate fq 1 2, averageRate fq 2 3]

-- x² + 1 from 3 to 4, to 3.1 and to 3.01
#eval [averageRate fq 3 4, averageRate fq 3 (31 / 10), averageRate fq 3 (301 / 100)]

-- 2x + 1 over the same three intervals
#eval [averageRate gq 3 4, averageRate gq 3 (31 / 10), averageRate gq 3 (301 / 100)]

/-! ## Part B · Prove

### 3. A value of f (warm-up)

`unfold f` has replaced `f 3` with its definition. Finish the proof. -/

theorem f_three : f 3 = 10 := by
  unfold f
  --! begin solution
  norm_num
  --! end solution

/-! ### 4. A value of k

Prove it in one line: tell `norm_num` it may unfold `k`. -/

theorem k_two : k 2 = 2 := by
  --! begin solution
  norm_num [k]
  --! end solution

/-! ### 5. An average rate over ℝ

`realRate` is `averageRate` on ℝ. It divides real numbers, so it is `noncomputable`: you can prove
its values but not `#eval` them. Prove the first value you computed in exercise 2. -/

noncomputable def realRate (p : ℝ → ℝ) (a b : ℝ) : ℝ :=
  (p b - p a) / (b - a)

theorem rate_three_four : realRate f 3 4 = 7 := by
  --! begin solution
  norm_num [realRate, f]
  --! end solution

/-! ### 6. k is odd

Your table in exercise 1 suggests that k(-x) = -k(x) at every input. Prove it for all of them. -/

theorem k_odd (x : ℝ) : k (-x) = -k x := by
  --! begin solution
  unfold k
  ring
  --! end solution

/-! ### 7. Even times odd

The lesson proved that `f` is even. Multiply it by the odd function `k`, and the product is odd.
You can `rw` with `f_even` and `k_odd`, which turn `f (-x)` and `k (-x)` into expressions in
`f x` and `k x`, or you can unfold both functions. -/

theorem f_even (x : ℝ) : f (-x) = f x := by
  unfold f
  ring

theorem fk_odd (x : ℝ) : f (-x) * k (-x) = -(f x * k x) := by
  --! begin solution
  rw [f_even, k_odd]
  ring
  --! end solution

/-! ### 8. Above a line

The graph of f never dips below the line y = 2x. The `#eval` line shows f(x) - 2x at five inputs:
look for the pattern. Which square is it? State that the square is not negative with `have`, then
let `linarith` finish. -/

#eval [-1, 0, 1, 2, 3].map (fun x => fq x - 2 * x)

theorem f_above_line (x : ℝ) : f x ≥ 2 * x := by
  unfold f
  --! begin solution
  have h : 0 ≤ (x - 1)^2 := sq_nonneg (x - 1)
  linarith
  --! end solution

/-! ## Part C · Stretch

### 9. Why the odd numbers

In exercise 2, the rates of x² + 1 over [0, 1], [1, 2] and [2, 3] were 1, 3 and 5. Over [x, x + 1]
the rate is 2x + 1. Prove the change first, then the rate: after `unfold realRate`, the change is
the numerator, and the theorem you have just proved can rewrite it. -/

theorem f_step (x : ℝ) : f (x + 1) - f x = 2 * x + 1 := by
  --! begin solution
  unfold f
  ring
  --! end solution

theorem rate_unit (x : ℝ) : realRate f x (x + 1) = 2 * x + 1 := by
  --! begin solution
  unfold realRate
  rw [f_step]
  ring
  --! end solution

end Lab04
