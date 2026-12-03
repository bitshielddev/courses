module

public import Mathlib

/-! # Lesson 32 · Functions you can reason about -/

public section

namespace L32

-- Runnable rule
def sampleQ (x : ℚ) : ℚ := x^2 + 1

-- Square table
/-- info: [5, 2, 1, 2, 5] -/
#guard_msgs in
#eval [sampleQ (-2), sampleQ (-1), sampleQ 0, sampleQ 1, sampleQ 2]

-- Real rule
def sampleR (x : ℝ) : ℝ := x^2 + 1

-- One output
theorem sample_at_half : sampleR (1 / 2) = 5 / 4 := by
  norm_num [sampleR]

-- Both sides of zero
theorem sample_even (x : ℝ) : sampleR (-x) = sampleR x := by
  unfold sampleR
  ring

-- Every output
theorem sample_lower (x : ℝ) : 1 ≤ sampleR x := by
  unfold sampleR
  have h : 0 ≤ x^2 := sq_nonneg x
  linarith

-- The bound is reached
example : sampleR 0 = 1 := by
  norm_num [sampleR]

-- A real reciprocal
noncomputable def realReciprocal (x : ℝ) : ℝ := 1 / x

end L32
