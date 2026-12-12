# Gherkin / Field Manual

An interactive course on the Gherkin language and behaviour-driven development for engineers who know Python. Write feature files, bind them to Python with behave, and run everything in your browser.

- Mode: **compiler**, with `data-language="python"`: Python 3.14 (Pyodide 314) runs in the page with behave 1.3.3 and the reference Gherkin parser (`gherkin-official` 43); pytest 9 and pytest-bdd 9 load when a lesson needs them. The course runs the learner’s feature files and Python code locally.
- Live: https://gherkin-intro.courses.bitshield.dev/ (checking copy: https://gherkin-intro.nixprivacy.workers.dev)
- Local: open [index.html](index.html) straight from this folder. It works from disk.
- Saved progress: `localStorage["gherkin-intro-v1"]`. Never change this key after the first deploy.
- The plan and syllabus: [docs/gherkin-intro-plan.md](../../docs/gherkin-intro-plan.md). The brief the lessons were written from: [docs/gherkin-intro-writers.md](../../docs/gherkin-intro-writers.md).

The audience knows Python and has written tests with pytest. `compare` callouts are headed "Coming from pytest". The running example is the repair café from the User Story Mapping course; the sidebar links to it.

## Lessons

25 lessons in 6 parts: 172 questions and 111 challenges (21 of them stretch), 805 minutes of stated lesson time.

| Part | Lessons | File |
| --- | --- | --- |
| 1 · Examples before syntax | `why-examples`, `rules-examples-questions`, `one-example-end-to-end` | `01-examples-before-syntax.js` |
| 2 · The Gherkin language | `feature-files`, `given-when-then`, `examples-rules-backgrounds` | `02-anatomy-and-steps.js` |
| | `tables-and-doc-strings`, `scenario-outlines` | `03-tables-and-outlines.js` |
| | `tags-and-languages`, `text-to-test-cases` | `04-tags-and-compiling.js` |
| 3 · Writing Gherkin well | `what-not-how`, `one-thing-per-scenario` | `05-writing-well.js` |
| | `a-shared-vocabulary`, `reviewing-a-feature` | `06-vocabulary-and-review.js` |
| 4 · Binding steps in Python | `step-definitions`, `domain-types` | `07-step-definitions.js` |
| | `state-between-steps`, `hooks-and-isolation` | `08-state-and-hooks.js` |
| 5 · Automation that lasts | `thin-steps-and-drivers`, `outcomes-and-refusals` | `09-drivers-and-outcomes.js` |
| | `time-and-waiting` | `10-time-and-outside-in.js` |
| 6 · BDD in the workflow | `outside-in` | `10-time-and-outside-in.js` |
| | `suites-and-living-docs`, `other-runners` | `11-suites-and-runners.js` |
| | `capstone` | `12-capstone.js` |

Lesson ids and challenge ids are progress keys. Keep them once the course is deployed, and append new questions instead of inserting them.

## Files

| Path | Contents | Published |
| --- | --- | --- |
| `index.html` | The page. Its `<body>` sets `data-language="python"` and `data-compare-label`. | yes |
| `lessons/NN-*.js` | The lessons, one file per group of lessons. | yes |
| `lessons/00-projects.js` | The files every run starts from, packed from `projects/`. **Generated** by `node tools/python-projects.mjs gherkin-intro`. | yes |
| `lessons/recorded.js` | The output of every cell that is meant to fail. **Generated** by `node tools/verify.cjs gherkin-intro --record`. | yes |
| `projects/cafe/` | The café's booking system (`cafe/cafe.py`, `rules.py`, `api.py`): the system under test. | packed |
| `projects/catalogue/` | The step catalogue (`features/steps/cafe_steps.py`), the legacy form steps (`form_steps.py`) and `environment.py`, used by Parts 1 to 3. | packed |
| `projects/drivers/` | `CafeDriver` and `JsonDriver`, for Part 5 onwards. | packed |
| `projects/checks/` | `checks.py`, the helpers every challenge test imports: faulty cafés, `must_run`, `must_catch`, pickles and syntax-tree helpers. | packed |
| `projects/projects.json` | The projects a cell or challenge can name: `default` (café, catalogue, checks), `bare` (café, checks), `drivers` (café, drivers, checks). | no |
| `projects/reference/cafe.feature` | A passing example for every rule from R1 to R10, from catalogue steps only. Kept for writers; not packed. | no |

The Python runtime is shared: `engine/python/` (`runtime.js`, `driver.js`, `fm.py`, and Pyodide with the wheels in `pyodide/core.js` and `pytest.js`). `.claude/skills/create-course/references/lesson-format.md` documents Python courses.

## How the grading works

Every challenge is graded by Python tests running in the page. Feature-writing challenges are graded with four kinds of test: the learner's examples pass against the café (`must_run`), they fail against a café with one planted fault (`must_catch`, the "faulty cafés" in `checks.py`: mutation testing, which lesson 20 explains), a refactored file compiles to the same pickles (`must_have_same_pickles`), and facts about the parsed file (rules, steps, banned words). Step-definition challenges use the same faults the other way round: the learner's Python must pass a fixed feature against the café and fail against each fault.

Each fault changes one value in the café's rule book (`cafe/rules.py`) for one run. `projects/reference/cafe.feature` is caught by every fault except R11's.

## Things that will need attention

- **Pinned versions.** Pyodide 314.0.8, behave 1.3.3, gherkin-official 43.0.0, pytest 9.0.2 and pytest-bdd 9.0.1 are pinned by digest in `tools/python-bundle.mjs`. Quoted output depends on them: after a version change, run `node tools/verify.cjs gherkin-intro --record` and read what changed. behave 1.4 drops two things the lessons mention as legacy (the comma-and-tilde tag syntax, `@async_run_until_complete`).
- **behave's quirks that `engine/python/fm.py` works around.** In one interpreter a second behave run reuses the first run's step functions unless the registry is cleared; behave's steps formatters bind a stale registry; pytest-bdd caches parsed features by path. `fm.reset()` handles all three before each run, and the checks run each lesson's first solution twice to catch anything new.
- **The session date.** The café's session is Saturday 13 June 2026. Features never mention the date (the clock is relative), but lesson 21 has one cell that reads the real clock on purpose; it fails, and its recorded output depends on line numbers in `cafe.py`.
- **Async steps** need WebAssembly stack switching, which Chrome has. No graded challenge uses one.
- **Recorded outputs** are keyed by a cell's source and its run options (`command`, `args`, `format`, `project`, `path`). Editing a cell means re-recording.

## Checking and deploying

```bash
npm run check -- gherkin-intro
node tools/verify.cjs gherkin-intro --only scenario-outlines            # one lesson
node tools/verify.cjs gherkin-intro --record                            # after editing a cell that fails on purpose
node tools/python-projects.mjs gherkin-intro                            # after editing projects/
npm run preview -- gherkin-intro                                        # http://localhost:8787
npm run deploy:dry-run -- gherkin-intro
npm run deploy -- gherkin-intro
```

## Deployment history

| Date | Version ID | Notes |
| --- | --- | --- |
| 2026-12-01 | `894b3fc8-ce60-48dd-8b32-57369f1f17b9` | First deploy: 25 lessons. Full suite (484 programs) passed live, on the course address and on the `workers.dev` copy. |
| 2026-12-12 | `8933c1c1-ec35-4349-ae6a-bb30dd92caf1` | Published 25 readable lesson pages with canonical URLs, structured data, a sitemap and opt-in GA4. Existing bookmarks and saved progress still work. |
