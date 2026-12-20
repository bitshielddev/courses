/-!
# Lab 01 · First contact

Press Check. Move the cursor between `#eval` and `#check` to compare a value and a type.
The exercises below start with holes. A test that needs an unfinished function will
report an error until you replace its `sorry` and check again.
-/

def double (n : Nat) : Nat :=
  n * 2

#eval double 21
#check double

/-! Choose Show goals. Compare the goal before `unfold double` with the goal
before `omega`. What changed? -/

example (n : Nat) : double n = n + n := by
  unfold double
  omega

/-! ## 1. Write a function

`#guard` is a test: it reports an error unless its expression evaluates to `true`. -/

def triple (n : Nat) : Nat :=
  n * 3

#guard triple 7 == 21
#guard triple 0 == 0

/-! ## 2. A fact about one input

There are no variables here, so Lean can decide the claim by evaluating both sides. -/

theorem triple_7 : triple 7 = 21 := by
  decide

/-! ## 3. A fact about every input

Unfold the definition first. Inspect the goal before and after that step as in
the example above, then finish the arithmetic. -/

theorem triple_eq (n : Nat) : triple n = n + n + n := by
  unfold triple
  omega

/-! ## 4. Two calls

`unfold double` rewrites every use of `double` in the goal. -/

theorem double_double (n : Nat) : double (double n) = 4 * n := by
  unfold double
  omega

/-! ## 5. Use a hypothesis

`h` is a fact you may assume. `omega` reads the hypotheses as well as the goal. -/

theorem double_lt (a b : Nat) (h : a < b) : double a < double b := by
  unfold double
  omega

/-! ## 6. Fix a false claim

This statement is false, so no proof exists. Find an input that breaks it with `#eval`,
correct the right-hand side, then prove the corrected statement. -/

theorem double_succ (n : Nat) : double (n + 1) = double n + 2 := by
  unfold double
  omega

/-! ## 7. Stretch: two definitions at once

`unfold` takes several names. -/

theorem triple_double (n : Nat) : triple (double n) = double (triple n) := by
  unfold triple double
  omega
