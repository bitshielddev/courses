module

public import Mathlib

example (x : ℝ) (h : 2 * x = 6) : x = 3 := by
  linarith
