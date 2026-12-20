/-!
# Lab 16 · From proof to running code

The sort is proved. Can a mistake around it still spoil the result? Fill in
`parseNumbers` and `render` first so that Lean can run the tests. Press Check and
inspect each `#eval` line in turn. Then finish the two proofs and try the experiment.
-/

/-! ## The verified part

Insertion sort and its specification, from lesson 8. The proofs are complete: this part of
the program is correct for every input. -/

def insertSorted (x : Nat) : List Nat → List Nat
  | [] => [x]
  | y :: rest => if x ≤ y then x :: y :: rest else y :: insertSorted x rest

def insertionSort : List Nat → List Nat
  | [] => []
  | x :: rest => insertSorted x (insertionSort rest)

def Sorted : List Nat → Prop
  | [] => True
  | x :: rest => (∀ y ∈ rest, x ≤ y) ∧ Sorted rest

theorem mem_insertSorted (x y : Nat) (xs : List Nat) : y ∈ insertSorted x xs ↔ y = x ∨ y ∈ xs := by
  induction xs with
  | nil => simp [insertSorted]
  | cons z rest ih => grind [insertSorted]

theorem insertSorted_sorted (x : Nat) (xs : List Nat) (h : Sorted xs) : Sorted (insertSorted x xs) := by
  induction xs with
  | nil => simp [insertSorted, Sorted]
  | cons y rest ih => grind [insertSorted, Sorted, mem_insertSorted]

theorem insertionSort_sorted (xs : List Nat) : Sorted (insertionSort xs) := by
  induction xs with
  | nil => simp [insertionSort, Sorted]
  | cons x rest ih =>
    simp [insertionSort]
    exact insertSorted_sorted x (insertionSort rest) ih

theorem count_insertSorted (v x : Nat) (xs : List Nat) : (insertSorted x xs).count v = (x :: xs).count v := by
  induction xs with
  | nil => simp [insertSorted]
  | cons y rest ih => grind [insertSorted]

theorem count_insertionSort (v : Nat) (xs : List Nat) : (insertionSort xs).count v = xs.count v := by
  induction xs with
  | nil => rfl
  | cons x rest ih => simp [insertionSort, count_insertSorted, List.count_cons, ih]

/-! ## 1. Text in

Turn the input strings into numbers. `String.toNat?` is `some n` for a string of
digits and `none` for anything else. Return `none` if any argument is not a number.
`List.mapM` applies a function that may fail to each element, and stops at the first failure. -/

def parseNumbers (args : List String) : Option (List Nat) :=
  --! begin solution
  args.mapM String.toNat?
  --! end solution

#guard parseNumbers ["3", "10", "2"] == some [3, 10, 2]
#guard parseNumbers [] == some []
#guard parseNumbers ["3", "x"] == none
#guard parseNumbers ["-1"] == none

/-! ## 2. Text out

The numbers separated by single spaces, with no space at either end. `toString` turns a
number into text, and `" ".intercalate` joins a list of strings with spaces. -/

def render (xs : List Nat) : String :=
  --! begin solution
  " ".intercalate (xs.map toString)
  --! end solution

#guard render [2, 3, 10] == "2 3 10"
#guard render [7] == "7"
#guard render [] == ""

/-! ## 3. The program

`sortText` puts the pieces together. `main` prints the result and returns a status.
Try your own inputs on the `#eval` lines. Which ones give status 1? -/

def sortText (args : List String) : Option String :=
  (parseNumbers args).map fun xs => render (insertionSort xs)

def main (args : List String) : IO UInt32 := do
  match sortText args with
  | none =>
    IO.println "Expected natural numbers"
    return 1
  | some line =>
    IO.println line
    return 0

#eval main ["30", "4", "17"]
#eval main ["30", "x", "17"]

/-! ## 4. One more guarantee

Prove directly that sorting preserves the length of the list. Where in the program
could a number still go missing? -/

theorem length_insertSorted (x : Nat) (xs : List Nat) : (insertSorted x xs).length = xs.length + 1 := by
  --! begin solution
  induction xs with
  | nil => simp [insertSorted]
  | cons y rest ih => grind [insertSorted]
  --! end solution

theorem length_insertionSort (xs : List Nat) : (insertionSort xs).length = xs.length := by
  --! begin solution
  induction xs with
  | nil => rfl
  | cons x rest ih => simp [insertionSort, length_insertSorted, ih]
  --! end solution

/-! ## 5. Try to fool the tests

Compare our result with the library sort on all lists of up to four entries drawn
from 0, 2 and 10. The second `#eval` reports the first input that fails, if any.
In `render`, temporarily use `xs.eraseDups` in place of `xs`. Check again. Which
tests catch the mistake? Record the first failing input, then restore `render`. -/

def samples : Nat → List (List Nat)
  | 0 => [[]]
  | n + 1 =>
    [] :: (samples n).flatMap fun xs => [0, 2, 10].map fun x => x :: xs

def agrees (xs : List Nat) : Bool :=
  sortText (xs.map toString) == some (" ".intercalate (xs.mergeSort.map toString))

#eval (samples 4).length
#eval (samples 4).find? fun xs => !agrees xs
#guard (samples 4).all agrees
