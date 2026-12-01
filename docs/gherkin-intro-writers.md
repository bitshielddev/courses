# Writing lessons for `gherkin-intro`

This is the brief for everyone writing lessons 4 to 25 of `courses/gherkin-intro`. Read it in full, then the files it points to, before writing anything. The plan is [gherkin-intro-plan.md](gherkin-intro-plan.md); this brief tells you how to turn your part of it into lesson files that pass the checks.

## Read first

1. **The plan**: section 4 (teaching approach, principles, how practice is graded, house rules, what each lesson may assume), section 5 (the café, glossary, rule book), section 6 (counts), and section 7 for **your lessons**. Section 3 has the measured differences between behave and the reference parser, and section 9 the sources you may cite.
2. **The lesson format**: `.claude/skills/create-course/references/lesson-format.md`, especially "Lesson", "Blocks", "Questions", "Challenges (compiler mode)", "Figures" (`exampleMap`) and **"Python courses"**.
3. **The exemplar**: `courses/gherkin-intro/lessons/01-examples-before-syntax.js` (lessons 1 to 3). Match its prose, depth, question feedback and challenge shape. It shows run cells, multi-file bundles with read-only files, `exits: 1` cells, predict questions with `format: 'scenarios'`, and challenges graded with the helpers below.
4. **The café** (`courses/gherkin-intro/projects/`):
   - `cafe/cafe/cafe.py`, `rules.py`, `api.py`: the system under test. Read `cafe.py` in full: its method names, its refusal reasons (exact strings) and its clock.
   - `catalogue/features/steps/cafe_steps.py`: the **step catalogue** every Part 1 to 3 feature uses, and `form_steps.py`, the legacy interface and storage steps that smelly features use (set `CAFE_FORM=redesigned` to run against the redesigned form).
   - `catalogue/features/environment.py`: a fresh café for each scenario, its clock at 12:00 seven days before the session (booking is open).
   - `checks/checks.py`: the test helpers (below).
   - `drivers/driver/`: `CafeDriver` and `JsonDriver`, the two drivers for Part 5. `make_driver()` picks one from `CAFE_DRIVER`.
   - `reference/cafe.feature`: a passing example for every rule from R1 to R10, using only catalogue steps. Copy from it.
   - `projects.json`: the projects a cell or challenge can name with `project:`: `'default'` (café, catalogue, checks), `'bare'` (café and checks: no step definitions and no `environment.py`), `'drivers'` (café, drivers, checks).

## Your file and nothing else

Write only your own lesson file in `courses/gherkin-intro/lessons/`. It already exists as a placeholder and is already loaded by `index.html`. Replace its contents with an IIFE that pushes your lessons onto `window.C_LESSONS`, as the exemplar does, with `const g = String.raw;` for Gherkin and Python.

**Do not edit** anything else: not `projects/`, `engine/`, `tools/`, `index.html`, `lessons/00-projects.js`, `lessons/recorded.js`, other lesson files or the plan. If a lesson needs a step definition or a file the café lacks, put it in the cell's or challenge's bundle (read-only if the learner should not change it). If something in the shared café or catalogue looks wrong, do not change it: work around it and say so in your report.

Ids are fixed by the plan: use exactly the lesson ids and challenge ids in section 7. Lesson `category` strings are the part names, exactly: `Part 2 · The Gherkin language`, `Part 3 · Writing Gherkin well`, `Part 4 · Binding steps in Python`, `Part 5 · Automation that lasts`, `Part 6 · BDD in the workflow`. Lesson `minutes` and the number of questions and challenges come from section 6.

## Checking your work

```bash
node tools/verify.cjs gherkin-intro --only <your-lesson-id>
```

Run it after each lesson is drafted, and fix everything it reports for your lessons until it prints `ok`. It runs every cell, predict question, solution and starter in the page's own Python, in about a second.

- **Do not run `--record`.** `lessons/recorded.js` is shared and other writers are checking at the same time; the lead records every lesson at the end. Until then, a cell with `exits: 1` or `fails` reports "its output is not in lessons/recorded.js". That one message is expected. Everything else must pass.
- To learn what a cell prints, leave out `expect` and run the check: it prints the output as a JSON string. Check that it is what the lesson claims, then paste it in. Never write `expect` from memory.
- Another writer may be mid-edit when you run the check, and their file may throw. Problems the check reports in lessons that are not yours are not yours to fix.
- When a challenge misbehaves, `--probe` runs any source against its tests (see `tools/verify.cjs`).

## How the page runs Gherkin

- A **run cell** is a feature file (one string, named by `name`, such as `features/booking.feature`) or a bundle (`=== path ===` lines; `=== path (read-only) ===` for files the learner cannot edit). It runs `behave` on `features/` in the cell's `project` (default `'default'`), with the plain formatter. Use `format: 'pretty'` when step locations matter, `args: [...]` for options such as `['--tags', '@r2']`, `['--dry-run']`, `['--steps-catalog']`, and `command: 'pickles' | 'ast' | 'tokens'` to show what the reference parser makes of a file. A cell must exit 0 with no stderr and print exactly `expect`, unless it has `exits: 1` (behave reports a failure or an error) or `fails: '<phrase>'` (the files do not parse or load; the phrase must appear in the output, such as `'ParserError'` or `'AmbiguousStep'`).
- **Predict questions** run `code` with the same fields and compare stdout with `answer`. Use `format: 'scenarios'` (only the line that counts scenarios) or `format: 'summary'` (the four count lines). Add `exits: 1` when behave reports a failure.
- **Code blocks** that are not run: `{ code: g`...`, lang: 'gherkin', name: '...' }`. Python blocks need no `lang` (the page's language is Python). Use `{ text: '...' }` for plain output. A block that shows bad Gherkin must say so in its `name` ("Smell: …" or "Before") and be followed by its repair.
- behave's first line (`USING RUNNER: …`) and its `Took …` line are not shown. Lesson 1 says so; you need not.
- Each scenario in the `'default'` project gets a fresh café. In `'bare'`, nothing creates `context.cafe` unless a step or an `environment.py` in the bundle does; the exemplar's lesson 3 bundles a read-only `environment.py` for that.

## Challenges

- `file` names the learner's single file (for example `features/booking.feature`), or the starter is a bundle. Read-only files in a bundle always come from `starter`, so tests can rely on them; put the fixed feature of a step-definition challenge there.
- The console shows a plain behave run of the learner's files. Set `command: 'none'` for a challenge whose output would be meaningless (a pure Python challenge), or `command: 'pickles'`, etc.
- Tests are Python function bodies. Every assertion needs a message that tells the learner what to change. `from checks import *` has already run, so these are available:

| Helper | Use |
| --- | --- |
| `must_run(*args, env=None, message=None)` | The learner's features pass against the real café, every step defined |
| `must_catch(fault, *args, message=None)` | Some example fails against a café with that planted fault |
| `must_not_catch(fault)` | No example depends on that fault |
| `failing(fault)` | Names of the scenarios that fail against the fault |
| `run(*args, fault_name=None, env=None)` | One behave run; returns an `fm.Run` |
| `must_have_same_pickles(original_text, path=None, names=True)` | The learner's file compiles to the same test cases as the original |
| `test_cases(path=None, source=None)` | Pickles reduced to `(name, tags, [(type, text, argument)])` |
| `scenarios(path=None)`, `scenario(name)` | Scenarios from the syntax tree: `.name`, `.rule`, `.tags`, `.steps` (`.keyword`, `.kind`, `.text`, `.table`, `.doc_string`), `.actions()`, `.outcomes()`, `.contexts()`, `.examples` |
| `rules()` | `{rule name: [example names]}` |
| `backgrounds()` | `[(rule name or None, [step texts])]` |
| `steps()`, `step_texts()` | Every step, backgrounds included |
| `wording()`, `banned(words)` | The text a reader reads, and which banned words it uses |
| `must_parse(path=None)` | Both the reference parser and behave accept the file |
| `features()`, `text(path=None)`, `read(path)`, `doc(path)` | The learner's files |
| `FAULTS` | Every planted fault and what it means (see `checks.py`) |

`fm.Run` (from `run()` or `behave()`): `.ok`, `.passed`, `.failed`, `.errored`, `.skipped`, `.undefined` (lists of names or step texts), `.scenarios` (each with `.name`, `.status`, `.tags`, `.rule`, `.steps` with `.status`, `.error`), `.why()` for a readable failure, `.stage` (`'compile'` when the files did not load), `.output`. Also from `fm`: `pickles(path)`, `document(path)`, `parse_error(path)`, `pytest(*args)` (returns exit code and output; loads pytest on first use), `python(path)`.

- Faults available: see `FAULTS` in `checks.py`. They cover R1 to R11 (R11's are `strikes-1`, `strikes-3`, `strikes-any`). If you need a fault that does not exist, write the test another way (for example, run against a bundled read-only file) and mention it in your report.
- A test can write extra files into the work directory (`pathlib.Path("features/extra.feature").write_text(...)`) to probe the learner's step definitions with examples they did not write, as the exemplar's `capture-a-number` does.
- Starters must load and fail at least one test; solutions pass every test. Two or three hints that build up, the last nearly the answer. `kind: 'fix'` for a repair challenge. `forbid: ['sleep']` bans names in the learner's Python.

## Style

- Plain second person, short sentences, no marketing. British "behaviour", with the house `-ize` endings ("recognize", "organize"). Inline markup is only `` `code` `` and `**bold**`. No links in prose; put them in `{ link, label }` blocks, using only the URLs in the plan's section 9.
- Callouts: `compare` (shown as "Coming from pytest"), `pitfall`, `aside` (shown as "Under the hood"), `tip`, `native` (running on your machine with `uv run behave`). A difference between behave and the specification goes in `{ aside: [...], title: 'In behave' }`.
- The café's people: Sam, Lena and Tom (visitors), Noor (coordinator), Ade (electrical bench), Jo (the door volunteer). Use the glossary's words: visitor, booking, slot, bench, session, door list, walk-in, waiting list, no-show, result. Use the café's refusal reasons exactly as `cafe.py` words them.
- House Gherkin style: third person, present tense, named people, state in `Given`, one `When`, no "should", every example under a `Rule` from lesson 6 on, three to five steps. Lesson 5 shows the alternatives once.
- Every wrong option in a question has a `why` that names the misconception. Multi-select questions have a `hint` saying how many are right.
- Nothing claims what it does not show. If a lesson says behave does something, a cell or a test shows it. Facts about history and people come from the plan's sources, credited by name; never quote anything from the plan's "checked and not found" list.
- When you name another lesson, say only what the plan's section 7 says that lesson covers.

## Report

When your lessons pass, finish with a short report: the lessons written, the check's final output for each, anything you had to work around in the shared files, and any claim you were unsure of.
