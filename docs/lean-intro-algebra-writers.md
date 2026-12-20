# Writing lessons for `lean-intro-algebra`

This is the brief for everyone writing lessons of `courses/lean-intro-algebra`. Read it in full, then the files it points to, before writing anything. The plan is [lean-intro-algebra-plan.md](lean-intro-algebra-plan.md); this brief tells you how to turn your part of it into files that pass the checks.

## Why the course is cut this way

A first version of this course was written as six long lessons and reviewed. The format was liked. The pace was not: each lesson carried several ideas, and the course moved on before any of them had settled. This version answers that, and the answer is the point of your work. **A lesson that covers more than the plan gives it is wrong, however good the extra material is.**

- One mathematical idea a lesson. The title names it.
- At most one new proof command a lesson, and none in most. The checks enforce the order.
- The mathematics and the Lean are never new together.
- Short: 20 or 25 minutes of reading (30 for lesson 44), four or five sections, exactly 5 questions, a lab of 4 to 8 exercises.
- Open each lab with one or two "Again" exercises on the previous lesson. Lesson 1 starts with two prices for one cinema order. The final independent investigation begins with the learner’s own table.
- Nothing is borrowed from a later lesson or a later course. If your lesson plan does not list it, the learner has not met it.

## Read first

1. **The plan**: section 4 (teaching approach, the pace, principles, the table of Lean by lesson, how the work is evidenced, house rules, what each lesson may assume), section 5 (running threads), and section 7 for **your lessons and the lessons on either side of them**. Section 3 records Lean's behaviour in the planning experiments.
2. **The lesson format**: `.claude/skills/create-course/references/lesson-format.md`: "Lesson", "Blocks", "Questions", "Typeset mathematics", "Figures" (`plot`), and the lab-mode challenge with its `prompt`, `hints`, `checks` and `notes`.
3. **The exemplar, lesson 9**: `courses/lean-intro-algebra/lessons/09-expanding.js`, `lean/Reading/L09.lean` and `lean/Labs/Lab09.lean`. Match its prose, its depth, the way each claim is computed, then explained, then proved, its question feedback and the shape of its lab. It is a 25-minute lesson; a 20-minute lesson is about a fifth shorter.
4. **The first version**, in `docs/held/lean-maths-pilot/` (`lessons/`, `Reading/`, `Labs/`). Each lesson plan's "From the pilot" line names the sections your lesson starts from. Reuse its examples, sentences, real Lean messages and figures freely, and re-check everything through your own reading file. Leave behind whatever the plan gives to another lesson. Its lessons have 7 or 8 sections and several asides each; yours have 4 or 5 and at most one or two callouts a section.
5. **The course README**, `courses/lean-intro-algebra/README.md`: the three header lines, and "Writing or changing a lesson" with its list of conventions that Mathlib's linters enforce.

## Your files and nothing else

For lesson NN with id `<id>` (both from section 6 of the plan) you write three files:

- `courses/lean-intro-algebra/lessons/NN-<id>.js`: one lesson, pushed onto `window.C_LESSONS` by an IIFE, as the exemplar does
- `courses/lean-intro-algebra/lean/Reading/LNN.lean`: every piece of Lean the lesson quotes, in reading order, in `namespace LNN`
- `courses/lean-intro-algebra/lean/Labs/LabNN.lean`: the lab, complete and proved, in `namespace LabNN`

and add one line to `courses/lean-intro-algebra/index.html`: `<script defer src="lessons/NN-<id>.js"></script>`, among the other lesson scripts, in numeric order. Make that one edit with a single exact replacement, because other writers edit the same lines.

**Do not edit** anything else: not `checks.cjs`, `lessons/00-shared.js`, `engine/`, `tools/`, other lessons, the plan or this brief. `lab/` is generated: never edit it by hand. If a rule in `checks.cjs` stops something your lesson plan asks for, do not work round it: say so in your report.

Fixed by the plan, and checked:

- The lesson `id`, and the lab id `lab-NN-<id>` (the check finds your Lean files from the `NN` in it).
- `category`: the matching entry from `parts[1]` through `parts[8]` in `window.ALGEBRA` (see `lessons/00-shared.js`).
- `minutes`: the plan's figure. Exactly 5 questions, on the topics the plan lists, in that order. The lab's exercises are the ones the plan lists, with its levels.
- The workspace loads the starter and a collapsed reference solution from the lab number. Write the prompt around predictions, edits and observations in the page. Omit setup, shell and download blocks.

## Write the Lean first

1. Put the code the lesson will quote in `lean/Reading/LNN.lean`. Above every command whose output, message or goal the lesson shows, write `/-- ?? -/` and `#guard_msgs in` (with `trace_state` inside a proof where a goal is wanted), then run

   ```bash
   node tools/lean/fill-guards.cjs lean-intro-algebra Reading/LNN.lean
   ```

   which replaces each placeholder with what Lean really prints. Read what it filled in: if a message is not what you expected, the lesson changes, not the message.
2. Write the lab source with `--! begin solution` / `--! end solution` round each part the learner writes (`tools/lean/labs.cjs` documents the markers, including `--! starter` for a statement the learner completes or repairs). Then `node tools/lean/labs.cjs lean-intro-algebra` regenerates `lab/`.
3. Write the lesson, copying code and output from the reading file. Never type a message or a result from memory.
4. Check:

   ```bash
   LEAN_ONLY=NN node tools/verify.cjs lean-intro-algebra
   ```

   It checks lesson NN's Lean files one at a time and the whole page in a browser. Fix everything it reports for **your** lessons until they are clean. Other writers are working at the same time, so it may report problems in lessons that are not yours; those are not yours to fix. To run Lean by hand: `export PATH="$HOME/.elan/bin:$PATH"`, then `lake lean Reading/LNN.lean` from `courses/lean-intro-algebra/lean/`. A check takes 10 to 40 seconds.

## What the checks enforce

- **The vocabulary** (rules 7 and 9 in `checks.cjs`). Your reading file and your lab may use only Lean introduced in your lesson or an earlier one, by the tables at the top of `checks.cjs`: proof commands (`norm_num` and `sorry` 4, `ring` 8, `plausible` 11, `rw` 13, `calc` 14, `linarith` 15, `constructor` and `intro` 17) and the later commands listed in section 4 of the plan and in `checks.cjs`. The tables also cover other Lean (`#check` 3, `example` 4, ℝ 6, `def` 7, `theorem` 8, `↔` 17). `∀`, `∃`, `fun`, `simp`, `rfl`, `decide`, `apply` and the rest of the lists there are not used at all. A lesson that talks about a command it does not teach does so in prose.
- **Labs 1 to 3 have nothing to prove**, because `sorry` arrives in lesson 4. Their starters must report no warning at all. Use the solution markers to make the solutions file differ where that helps: the repaired line, or a comment giving what Lean prints.
- **From lab 4 on**, a starter reports only `sorry` warnings and at least one, and the solutions file reports nothing but `#eval` output.
- **Quoted Lean** (`code` and `text` blocks, and a question's `code`) must appear in your reading file or lab. Use `lang: 'python'` for Python comparisons.
- **A displayed formula that states a proved result** names its theorem: `{ math: tex`…`, theorem: 'name' }`, and the name must be in your reading file. Before lesson 8 there are no named theorems, so formulas there carry no name.
- **Size**: 5 questions, at most 25 minutes (30 for the capstone), 4 to 8 lab exercises, each under a heading of the form `### N. Title (warm-up)` or `(core)`.

## Conventions every lesson keeps

- **Reading examples** run independently in **Learn**. Give each a descriptive name or `name: 'Lean example'`. The page supplies the Mathlib header. Use `leanBefore` for any earlier definitions the example needs. Mark a deliberate failure with `expectError: true`. See [reading examples](lean-check-api.md#reading-examples).
- **The Lean workbook** opens the lab in the page. Keep its Mathlib header in place.
- **Check** checks the entire draft. Have the learner put the cursor on a command for its result or open **All messages**. A quiet line alone says nothing about the rest of the file. Check again after every edit.
- **Show goals** asks Lean for the state before the first tactic on each line. To see the effect of a step, inspect the next tactic. Use `trace_state` to request a message at a particular point. **Lean symbols** offers both click-to-insert and backslash shortcuts followed by Space.
- **A lab file** has up to four sections, in this order: `## Again · from lesson N`, `## Compute`, `## Prove`, `## Stretch`. Leave out a section the plan gives no exercise to. Exercises are numbered through the file. Its opening comment says how to check it and when it is done, in the exemplar's words. A written exercise (kind X) is a numbered heading with instructions and no Lean, and its answer goes in a notebook field.
- **Tables are lists written out**: `#eval [cost 0, cost 1, cost 2]`, and a pair of sides is an inner list, `[[lhs, rhs], …]`. No `fun`, no `.map`, no tuples of rationals (they print badly).
- **Run on ℚ, prove on ℝ.** `#eval` lines carry `( … : ℚ)`. Statements about every number are about ℝ, from lesson 6 on.
- **Spelling in Lean**: `2 * x`, never `2*x`; `x^2` after a colon and `x ^ 2` in a binder before it. Lines at most 100 characters. No blank line inside a proof.
- **Names shared across lessons.** Lesson 7's first rule is `def cost (x : ℚ) : ℚ := 2 * x + 3`. The course's quadratic is `def quad (x : ℚ) : ℚ := x^2 - 4 * x + 3`, and the notebook field that keeps its table is labelled `The table of x² − 4x + 3`. The learner's list of Lean conventions (lesson 3 starts it) is the **ledger of conventions**, kept in a notebook field labelled `Ledger of conventions`. The three words of lesson 11 are **evidence**, **counterexample** and **proof**. The cycle is **compute, explain, prove**.
- **Prose.** Plain and direct, in the exemplar's voice. British spelling with `-ize`. Typographic apostrophes and quotation marks in prose (’ “ ”). Mathematics in `$…$`, with `tex` for displayed formulas; Lean in backticks. Titles, summaries and notebook placeholders are plain text: no backticks and no `$`. "Maths" in prose.
- **Callouts**: `compare` relates Lean to Python and is headed "Coming from Python" by the page; `pitfall` is a mistake people make; `aside` is what lies underneath; `tip` gives practical help with the workspace. At most one or two a section, and none that introduces an idea the plan gives to a later lesson.
- **First and last sections.** The first says which earlier lesson this one builds on. The last says what the next lesson adds. Name lessons by number.
- **Every wrong answer to a question explains why it is wrong**, in a sentence or two, as the exemplar does. One question in a lesson may be `kind: 'multi'` where the plan says "select all".
- **Hints** go from a nudge to nearly the answer, and never past the last line of a proof. **Checks** are things the learner observed. **Notes** hold what Lean printed and what the learner concluded.
- **`plausible`** (lesson 11 on) searches at random. Quote its output only from a run with a fixed seed, or describe it without quoting.
- **No text or exercise is copied from Heather Macbeth's "The Mechanics of Proof"**, which is all rights reserved.

## Your report

When your lessons pass, report in a few lines:

- The lessons written, and the last line of the check for each.
- Anything you had to assume about a lesson that is not yours: a name, a notebook label, an example you refer back or forward to.
- Anything in the plan that turned out wrong or impossible, and what you did instead.
- Any rule in `checks.cjs` that got in the way.
