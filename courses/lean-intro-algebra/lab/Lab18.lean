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
  sorry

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

-- Your statement and proof for exercise 2 go here.

/-!
### 3. Catching up (core)

A backup job has already copied 120 GB, and copies 15 GB an hour. A second job starts now from
nothing, and copies 25 GB an hour. After how many hours have the two jobs copied the same amount?

Name your theorem `catching_up`. -/

-- Your statement and proof for exercise 3 go here.

/-!
### 4. Three tasks (core)

A release needs three tasks. The second takes twice as long as the first. The third takes 4 hours
longer than the first. Together the three take 24 hours. How long does the first task take?

Name your theorem `first_task`. -/

-- Your statement and proof for exercise 4 go here.

/-!
### 5. An answer the story cannot accept (core)

Nothing to prove here. Your answer goes in the notebook.

A print shop charges 15 to set up a job, and 4 for each poster. You have exactly 100 to spend. How
many posters use up the whole 100?

Write the equation and solve it on paper. Then judge the answer. Say why the story cannot accept
it, work out the cost of the whole number of posters on each side of it, and write what you would
tell the person who asked. -/

/-!
### 6. Say why (core)

Nothing to prove here. In the notebook, explain your solution of exercise 3 to someone who has not
seen it, in five or six sentences. Then open the rubric on the lab page and compare. -/

end Lab18
