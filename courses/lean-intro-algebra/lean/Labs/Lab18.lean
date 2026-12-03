module

public import Mathlib

/-!
# Lab 18 · From words to an equation

Two sections: Again and Prove. Check the file from the `maths_workbook` folder with

    lake lean Lab18.lean

You are done when the file holds a theorem of your own for each of exercises 2, 3 and 4, and the
command prints no errors and no warning about `sorry`. Exercises 5 and 6 are written in the
notebook.
-/

public section

namespace Lab18

/-! ## Again · from lesson 17

### 1. The solutions are exactly: 3 (core)

The statement is given and the proof is yours: `constructor`, then one bullet for each
direction. -/

theorem exactly_three (x : ℝ) : 7 * x - 4 = 3 * x + 8 ↔ x = 3 := by
  --! begin solution
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num
  --! end solution

/-! ## Prove

Exercises 2 to 4 are stories, and nothing is written for you. For each one:

1. choose a letter for the unknown, and say in the notebook what it stands for, with its unit;
2. write the equation the story gives;
3. solve it on paper;
4. state the result as an `↔` about a real number, and prove both directions;
5. answer the story's question in a sentence, and check that sentence against the story.

Give each theorem the name its exercise asks for, so that you can compare with the solutions.

### 2. Seats (core)

A team plan for a code editor costs 40 a month, plus 12 for each seat. This month's invoice is
160. How many seats does the team have?

Name your theorem `seats`. -/

--! begin solution
-- Let s be the number of seats. The invoice is the fixed 40 and 12 for each seat.
theorem seats (s : ℝ) : 40 + 12 * s = 160 ↔ s = 10 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

-- The team has 10 seats. Against the story: 40 + 12 · 10 = 160, and 10 is a whole number.
--! starter
--! | -- Your statement and proof for exercise 2 go here.
--! end solution

/-!
### 3. Catching up (core)

A backup job has already copied 120 GB, and copies 15 GB an hour. A second job starts now from
nothing, and copies 25 GB an hour. After how many hours have the two jobs copied the same amount?

Name your theorem `catching_up`. -/

--! begin solution
-- Let t be the time from now, in hours. After t hours the first job has copied 120 + 15t GB and
-- the second 25t GB. The unknown is on both sides.
theorem catching_up (t : ℝ) : 120 + 15 * t = 25 * t ↔ t = 12 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

-- After 12 hours. Against the story: 120 + 15 · 12 = 300 and 25 · 12 = 300.
--! starter
--! | -- Your statement and proof for exercise 3 go here.
--! end solution

/-!
### 4. Three tasks (core)

A release needs three tasks. The second takes twice as long as the first. The third takes 4 hours
longer than the first. Together the three take 24 hours. How long does the first task take?

Name your theorem `first_task`. -/

--! begin solution
-- Let a be the length of the first task, in hours. The second takes 2a hours and the third a + 4.
theorem first_task (a : ℝ) : a + 2 * a + (a + 4) = 24 ↔ a = 5 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

-- The first task takes 5 hours. Against the story: the others take 10 and 9, and 5 + 10 + 9 = 24.
--! starter
--! | -- Your statement and proof for exercise 4 go here.
--! end solution

/-!
### 5. An answer the story cannot accept (core)

Nothing to prove here. Your answer goes in the notebook.

A print shop charges 15 to set up a job, and 4 for each poster. You have exactly 100 to spend. How
many posters use up the whole 100?

Write the equation and solve it on paper. Then judge the answer. Say why the story cannot accept
it, work out the cost of the whole number of posters on each side of it, and write what you would
tell the person who asked. -/
--! begin solution

-- Let p be the number of posters. The equation is 15 + 4p = 100, and its solutions are exactly:
-- 85/4, which is 21 and a quarter.
example (p : ℝ) : 15 + 4 * p = 100 ↔ p = 85 / 4 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num

-- A number of posters is a whole number, so the story cannot accept 85/4. 21 posters cost
-- 15 + 4 · 21 = 99, and 22 cost 15 + 4 · 22 = 103. No order uses up exactly 100. The most you can
-- buy is 21 posters, with 1 left over.
--! starter
--! end solution

/-!
### 6. Say why (core)

Nothing to prove here. In the notebook, explain your solution of exercise 3 to someone who has not
seen it, in five or six sentences. Then open the rubric on the lab page and compare. -/
--! begin solution
-- Let t be the number of hours after the second backup starts. The jobs have copied the same
-- amount when 120 + 15t = 25t, since the first already had 120 GB and the second copies 25 GB
-- per hour from an empty start. Subtracting 15t from each side leaves 120 = 10t, so any meeting
-- time must be 12 hours. At 12 hours the jobs have copied 120 + 180 GB and 300 GB respectively,
-- so this time does work. They draw level after 12 hours, with 300 GB copied by each job.
--! starter
--! end solution

end Lab18
