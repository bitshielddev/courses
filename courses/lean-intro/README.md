# Lean / Field Manual

An interactive Lean 4 course for programmers who know Python. Write programs, state what correct means as a theorem, and prove it.

- Edit any Lean example in **Learn** and press **Check**. **Included code** reveals any definitions or proof steps supplied for the example. Edits stay separate from other examples and the lab and last until you reload the page.
- Each **Lean lab** opens with the exercises ready to edit. Press **Check** and move the cursor to inspect a result. Choose **All messages** to review the file or **Show goals** to follow a proof. Drafts, notes and progress stay in this browser.
- Both **Check** and **Show goals** use the course's [Lean checking service](../../docs/lean-check-api.md). The page names its endpoint and course profile with `data-lean-service` and `data-lean-profile` on `<body>`. Moving the cursor reads results already in the page.
- The checker uses **Lean 4.36.0**, pinned in `lean/lean-toolchain`.
- Live: https://lean-intro.courses.bitshield.dev/ (checking copy: https://lean-intro.nixprivacy.workers.dev)
- Local: open [index.html](index.html) straight from this folder.
- Saved progress: `localStorage["lean-intro-v1"]`. Never change this key after the first deploy.

Lesson 16 now has a new lab and one replacement question. These start fresh for returning learners. The lab keeps earlier drafts and notes in a separate section below the editor. Other completed work carries over.

The audience knows Python and has not used Lean or a proof assistant. Comparisons are with Python, in `compare` callouts headed "Coming from Python". C is not assumed. A later course is planned on verifying Rust with Lean; lessons 11 to 13 and 16 prepare for it.

## Lessons

16 lessons in 5 parts, each with reading, six or seven questions and one lab. 127 questions and labs in all.

| Part | Lessons |
| --- | --- |
| 1 · Lean as a language | `first-contact`, `functions-types-data`, `recursion-termination` |
| 2 · Proofs | `propositions-proofs`, `equality-rewriting`, `induction`, `automation` |
| 3 · Specifications | `specifications`, `types-that-carry-proofs`, `binary-search` |
| 4 · Imperative code | `loops`, `loop-invariants`, `machine-integers` |
| 5 · Trust and AI | `what-did-you-prove`, `ai-written-proofs`, `proof-to-running-code` |

Lesson ids and lab ids (`lab-NN-…`) are progress keys. Keep them once the course is deployed, and append new questions instead of inserting them.

## Files

| Path | Contents | Published |
| --- | --- | --- |
| `index.html` | The page. Its `<body>` sets `data-language="lean"`, `data-lab-title`, `data-compare-label` and `data-finished-label`. | yes |
| `lessons/01-…js` to `05-…js` | One script per part. | yes |
| `lab/LabNN.lean` | Lab NN as the learner receives it, with holes. **Generated.** | yes |
| `lab/solutions/LabNN.lean` | The same file with the holes filled. **Generated.** | yes |
| `lab/starters.js` | All starters and reference solutions for the workspace. **Generated.** | yes |
| `lean/Labs/LabNN.lean` | The source of both lab files: the solution, with markers round each part the learner writes. | no |
| `lean/Reading/LNN.lean` | Every piece of Lean that lesson NN quotes, and every message and goal, pinned with `#guard_msgs`. | no |
| `checks.cjs` | This course's settings for the shared Lean checks in `tools/lean/checks.cjs`, run by `npm run check`. | no |

The tools are shared with `lean-intro-algebra`: `tools/lean/labs.cjs` writes `lab/` from `lean/Labs/`, and `tools/lean/fill-guards.cjs` fills `/-- ?? -/` placeholders in a reading file with what Lean prints.

## How the examples and labs are verified

The lessons quote Lean code, messages and proof goals. The shared checks in `tools/lean/checks.cjs` verify the following.

1. `lean/Reading/` and `lean/Labs/` build with no warnings (`lake build --wfail`).
2. `lab/` is exactly what `tools/lean/labs.cjs` produces.
3. A starter can report warnings for `sorry` and errors from tests that need an unfinished definition. Lab 14 also includes a deliberately failing test, listed in `planted`. Solutions must run cleanly. Their axiom reports may include the three standard axioms and the native certificate check discussed in Lab 13.
4. Every `code` and `text` block in lesson NN, and every question's `code`, is found in `Reading/LNN.lean` or that lesson's lab files. Code is compared a paragraph at a time, ignoring comments and spacing. A `text` block (a message or a goal) must appear whole.
5. The page loads the correct starter and solution for each lab. Each [reading example](../../docs/lean-check-api.md#reading-examples) is checked with its own context. Examples marked `expectError` must produce an error in the displayed code.

Python comparison blocks must parse. Inline code in prose is not checked by a tool, so check any such claim by adding it to the reading file.

The maintainer checks use `lake` with the version in `lean/lean-toolchain`. Learners only need the course page and an internet connection.

## Writing or changing a lesson

Write the Lean first.

1. Add the code the lesson will quote to `lean/Reading/LNN.lean`. Above a command whose message or goal the lesson shows, write `/-- ?? -/` and `#guard_msgs in`, with `trace_state` inside a proof where a goal is wanted. Then run `node tools/lean/fill-guards.cjs lean-intro Reading/LNN.lean`, which replaces each placeholder with Lean's real output.
2. Write the lab in `lean/Labs/LabNN.lean` as a complete, proved file. Mark each part the learner writes:

   ```lean
   theorem triple_eq (n : Nat) : triple n = n + n + n := by
     --! begin solution
     unfold triple
     omega
     --! end solution
   ```

   The starter gets `sorry` there. To give the starter something else, such as a false statement to repair, add a `--! starter` section of `--! |` lines. `tools/lean/labs.cjs` documents the markers.
3. `node tools/lean/labs.cjs lean-intro` regenerates `lab/`.
4. Copy code and messages into the lesson from the reading file, never from memory, and run `npm run check -- lean-intro`.

Lesson summaries, lesson titles and notebook placeholders are shown as plain text, so they take no backticks.

## First and final labs

- Lab 1 has a working `double` example and unfinished exercises. `#eval` and `#check` give different messages. **Show goals** reveals how `unfold double` changes the goal seen at `omega`. Two `#guard` errors are expected until `triple` is filled.
- Lab 16 uses `#eval main` to inspect both the printed message and the return value. Its differential test compares the text returned by `sortText` against a reference using `List.mergeSort` on 121 lists. Changing `xs.map` to `xs.eraseDups.map` inside `render` leaves the sorting proofs valid but exposes `some [0, 0]` as the first mismatch.

## Things that will need attention

- **`vcgen` is experimental.** Lesson 12 depends on it. It arrived in Lean 4.35, replacing `mvcgen`, and its syntax may change. The pinned toolchain keeps the lesson working; moving to a newer Lean means rebuilding `Reading/L12.lean` and `Labs/Lab12.lean` and reading what changed.
- **Quoted messages are pinned to 4.36.0.** A newer Lean words some errors differently. `lake build --wfail` reports each difference, and `fill-guards.cjs` does not overwrite a filled docstring, so a person decides.
- `Reading/L03.lean` quotes one message that contains its own line number. That definition is kept at the top of the file so edits below do not move it.
- `Reading/L13.lean` takes about ten seconds to build, because one example waits for the bit-level solver to time out.

## Checking and deploying

```bash
npm run check -- lean-intro
npm run preview -- lean-intro            # http://localhost:8787
npm run deploy:dry-run -- lean-intro
npm run deploy -- lean-intro
```

## Deployment history

| Date | Version ID | Notes |
| --- | --- | --- |
| 2026-11-23 | `6e501ee8-0744-438a-bf00-cdfd058839b7` | First deploy: 16 lessons. Full suite passed live, on the course address and on the `workers.dev` copy. |
| 2026-12-03 | `54801faf-bd30-42f3-8c90-3bbb6aaeea62` | Added a sidebar link to Introduction to Algebra with Lean and updated the mobile lesson tabs. |
| 2026-12-12 | `77c5fc63-f3aa-4373-a8cd-b0ae3768aaf5` | Published 16 readable lesson pages with canonical URLs, structured data, a sitemap and opt-in GA4. Existing bookmarks and saved progress still work. |
| 2026-12-20 | `9a46e13b-beb6-4a1d-be00-4c1d81357b74` | Labs can be edited and checked in the page, through the [Lean checking service](../../services/lean-check/README.md). Saved progress is unchanged. Full suite passed live. |
| 2026-12-20 | `7f29f9da-b53b-4bf2-a37e-a78fc35daa2d` | Reworked all 16 labs for the in-page workspace, including the final sorting experiment. Added results at the cursor, proof goals and reference solutions. The full suite passed on the live site. The hosted checker returned the expected value and proof goal for Lab 01. |
| 2026-12-20 | `e232c239-b7b0-41ec-b6b5-c775b10feb3e` | Made all 174 Lean examples editable in Learn, with earlier definitions included automatically and deliberate errors labelled. The live suite passed. The hosted checker showed both proof steps for `double_eq`, flagged the incorrect claim about `double 21` and accepted its correction. |
