# Introduction to Algebra with Lean

Use Lean 4 and Mathlib to investigate algebra. Start with a calculation, explain the pattern in words, and turn the explanation into a proof. The course assumes you know Python and can work with fractions and negative numbers.

## Work through the course

Start with [One order, two prices](https://lean-intro-algebra.courses.bitshield.dev/). Four cinema tickets and one booking fee give you two calculations. Which one matches the bill? Every lesson has a reading, five questions with feedback and a **Lean workbook** tab.

In **Learn**, edit any Lean example and press **Check** to test your prediction. Expand **Included code** to see any earlier definitions supplied for that example. Changes to an example last until you reload and leave the workbook untouched.

1. Make a prediction in the lab notebook. The workspace already contains the exercises.
2. Press **Check** to send the current lab to the course’s Lean checker. Move the cursor between `#eval` lines to compare the answers. **All messages** shows the full report.
3. From lesson 4, choose **Show goals** after checking a proof. Move the cursor to an indented tactic or proof hole to see the goal at the start of that step. A warning about `sorry` means you still have a hole to fill. Check again after editing.
4. Complete the notebook, tick off the results you verified and compare your work with the reference solution. The browser saves your draft, progress and notes under `lean-intro-algebra-v1`.

The new first lesson keeps the original bookmark. Its questions and lab start fresh for returning learners, with previous drafts and notes available below the editor. Progress in the other lessons carries over.

The 44 lessons include 220 questions and 294 lab exercises. Allow 15 minutes for the first lesson, 20–25 minutes for most readings and questions, 30 minutes for the capstone, and additional time for each lab.

| Part | Lessons | What you can do by the end |
| --- | --- | --- |
| [Numbers and claims](index.html#setup/learn) | 1–6 | Calculate with exact fractions, choose a number type, prove a numerical claim and diagnose a false one. |
| [Expressions and identities](index.html#expressions/learn) | 7–12 | Expand and factor expressions, find a counterexample and prove an identity you discovered. |
| [Linear equations](index.html#hypotheses/learn) | 13–18 | Prove both directions of a solution and decide whether the answer fits a word problem. |
| [Inequalities](index.html#order/learn) | 19–23 | Compare numbers, map intervals and prove bounds from a square. |
| [Division and fractions](index.html#dividing/learn) | 24–27 | Clear denominators and reject candidates outside the original domain. |
| [Powers and roots](index.html#exponent-laws/learn) | 28–31 | Explain exponent laws and why no fraction squares to two. |
| [Functions and lines](index.html#functions/learn) | 32–36 | Connect a rule, a table and a graph, prove a line’s slope, and solve a pair of equations. |
| [Quadratics](index.html#zero-products/learn) | 37–44 | Prove all the roots by factoring and by formula, complete the square, and justify the least value. |

The [capstone](index.html#capstone/learn) brings the eight parts together on one new quadratic. [Full syllabus and delivery plan](../../docs/lean-intro-algebra-plan.md)

## Maintaining the course

The page names the [checking service](../../docs/lean-check-api.md) with `data-lean-service` and selects its Mathlib profile with `data-lean-profile`.

Lesson ids and lab ids are progress keys. Keep them once the course is deployed, and append new questions instead of inserting them. The first lesson still uses `setup` and `lab-01-setup` to preserve existing bookmarks and saved work. A lab id starts `lab-NN-`, where NN identifies the lesson's reading and lab sources.

## Files

| Path | Contents | Published |
| --- | --- | --- |
| `index.html` | The page. Its `<body>` sets `data-language="lean"`, `data-lab-title="Lean workbook"`, `data-compare-label` and `data-finished-label`. It loads `engine/math/` for formulas. | yes |
| `lessons/00-shared.js` | The eight part names used in the contents. | yes |
| `lessons/NN-*.js` | One file for each lesson, loaded in syllabus order. | yes |
| `lab/LabNN.lean` | Lab NN as the learner receives it, with holes. **Generated.** | yes |
| `lab/solutions/LabNN.lean` | The same file with the holes filled. **Generated.** | yes |
| `lab/starters.js` | Every starter and reference solution for the workspace. **Generated.** | yes |
| `lean/Reading/LNN.lean` | Every piece of Lean that lesson NN quotes, and every output, message and goal, pinned with `#guard_msgs`. | no |
| `lean/Labs/LabNN.lean` | The source of both lab files: the solution, with markers round each part the learner writes. | no |
| `lean/lakefile.toml` | The checking project: Mathlib `v4.36.0`, matching the hosted checker’s `[leanOptions]`. | no |
| `checks.cjs` | This course's settings for `tools/lean/checks.cjs`, and five checks on the algebra lessons. | no |

`lean/.lake/` holds Mathlib's build, about 7.3 GB, and is ignored by git. On a new machine run `lake update` once in `lean/` before the first check.

## Checking project

The verification project pins Lean 4.36.0 and Mathlib `v4.36.0`. Its `lakefile.toml` sets the options used by the hosted checker, including Mathlib’s style checks. The verification tools use `lake lean` to apply those options to each individual lab. Keep the [service profile](../../services/lean-check/profiles/lean-intro-algebra/) in sync with this project.

Every lab and reading file begins with the same three lines.

```lean
module

public import Mathlib
```

The checker requires that header. A module docstring (`/-! … -/`) goes between the import and `public section`, which lets public statements use Mathlib types such as ℝ.

## What Lean checks

`tools/lean/checks.cjs` builds the sources, verifies the generated labs, checks the starters and solutions, and matches the quoted code and output to each lesson. It checks each [reading example](../../docs/lean-check-api.md#reading-examples) with the context supplied by the page. The course adds five rules.

6. A lab file starts with the header above, imports nothing else, opens `public section` and declares no axiom.
7. A lab uses only the Lean its lesson or an earlier one introduced. The tables are in `checks.cjs`, in the order of section 4 of the plan.
8. A displayed formula that names a theorem (`{ math, theorem }`) names something the lesson's reading file mentions.
9. A reading file keeps to the same tables, so a lesson cannot bring in a proof command early, or one the course does not teach.
10. A lesson has 5 questions and at most 25 minutes of reading (30 for the capstone), and its lab has 4 to 8 numbered exercises.

The page's formulas are typeset by the verifier too, with the page's KaTeX settings (see "Typeset mathematics" in `.claude/skills/create-course/references/lesson-format.md`).

Use `lang: 'python'` for comparison snippets. These must parse as Python. Keep all Lean exercises in the workspace and omit shell, setup and download blocks.

## Writing or changing a lesson

Write the Lean first.

1. Put the code the lesson will quote in `lean/Reading/LNN.lean`, in reading order, inside `namespace LNN`. Above every command whose output, message or goal the lesson shows, write `/-- ?? -/` and `#guard_msgs in`, with `trace_state` inside a proof where a goal is wanted. Then run `node tools/lean/fill-guards.cjs lean-intro-algebra Reading/LNN.lean`, which replaces each placeholder with Lean's real output. It ignores errors elsewhere in the file, so the check in step 4 is still needed.
2. Write the lab in `lean/Labs/LabNN.lean` as a complete, proved file, inside `namespace LabNN`, with `--! begin solution` / `--! end solution` round each part the learner writes (`tools/lean/labs.cjs` documents the markers, including `--! starter` for a false statement to repair).
3. `node tools/lean/labs.cjs lean-intro-algebra` regenerates `lab/`.
4. Copy code and outputs into the lesson from the reading file, never from memory, and run `LEAN_ONLY=NN npm run check -- lean-intro-algebra` while working on lesson NN (it checks that lesson's files one at a time with `lake lean` and writes nothing, so several lessons can be written at once). Run `npm run check -- lean-intro-algebra` when a lesson is finished.

Conventions the checks enforce or Mathlib's linters warn about:

- Mathlib style. The whitespace linter checks the part of a declaration before its colon, so a hypothesis there must read `(h : y = 2 * x)` and `(h : x ^ 2 = 4)`; `2*x` or `x^2` in a binder gets a "missing space" warning. After the colon both spellings pass. The course writes `2 * x` everywhere and `x^2` after the colon. Lean prints `x ^ 2`. Lines at most 100 characters, and no blank lines inside a declaration.
- `#check name` inside `namespace LNN` prints `LNN.name`, while the lab uses `LabNN.name`. Quote `#check @name` or an applied form instead. A rational inside a tuple prints as `(7 : Rat)/2`; put rationals in lists to get `7 / 2`.
- Run on ℚ, prove on ℝ. `#eval` works on ℚ and fails on ℝ. A definition that divides real numbers needs `noncomputable`.
- Mathlib already has global names that a lesson may want: `slope` is one. Use namespaces, and pick distinct names (`averageSlope`, `realSlope`).
- `plausible` searches at random. Quote its output only from a run with a fixed seed, `plausible (config := { randomSeed := some 42 })`, or describe it without quoting.
- Lesson titles, summaries and notebook placeholders are plain text: no backticks and no `$`.

## Things that will need attention

- **Quoted output is pinned to Lean 4.36.0 and Mathlib `v4.36.0`.** Moving to a newer release means changing `lean/lean-toolchain` and the Mathlib tag, running `lake update`, and running the check: `lake build --wfail` reports every quoted message that changed. Update and deploy the matching checker profile before publishing lessons that rely on a new version.
- **The three header lines are a workaround.** If a later Lake consults `allowNonModules` for files outside a library, the three header lines could shrink to `import Mathlib`.

## Checking and deploying

```bash
npm run check -- lean-intro-algebra
npm run preview -- lean-intro-algebra            # http://localhost:8787
npm run preview -- lean-intro-algebra --ip 0.0.0.0 --port 8788  # LAN preview
npm run deploy:dry-run -- lean-intro-algebra
npm run deploy -- lean-intro-algebra
```

For LAN review, open the host computer’s LAN address on port 8788. Wrangler serves the build in `dist/lean-intro-algebra/`, including the shared engine, fonts and labs.

## Deployment history

| Date | Version ID | Notes |
| --- | --- | --- |
| 2026-12-03 | `c4fb7abd-2868-480b-ad84-0cc221e1024a` | First release of all eight parts, with 44 lessons, 220 questions and 294 lab exercises. |
| 2026-12-03 | `3530246f-d61a-4b61-876f-0f2f0b751846` | Included the SIL Open Font License alongside the bundled KaTeX fonts. |
| 2026-12-12 | `a2494808-a43d-4ecb-826d-898e5532ef83` | Published 44 readable lesson pages with canonical URLs, structured data, a sitemap and opt-in GA4. Existing bookmarks and saved progress still work. |
| 2026-12-20 | `6cf01083-58fb-4571-8d7b-fbc8da4ad5c0` | Labs can be edited and checked in the page, through the [Lean checking service](../../services/lean-check/README.md). Saved progress is unchanged. Full suite passed live. |
| 2026-12-20 | `3e188c35-ad84-4e06-bdc5-ec0623819b76` | Reworked all 44 labs for the in-page workspace and replaced the setup lesson with “One order, two prices”. Added results at the cursor, proof goals and reference solutions. The full suite passed on the live site. The hosted checker returned the expected value and proof goal for Lab 04. |
| 2026-12-20 | `6d52b288-2c2b-4b7f-ba19-081367dea3fe` | Made all 415 Lean examples editable in Learn, with Mathlib and earlier definitions included automatically. The live suite passed. The hosted checker evaluated `cost 4` to `11` in lesson 7 and showed the expected goal at `norm_num` in lesson 4. |
