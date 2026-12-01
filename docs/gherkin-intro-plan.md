# Plan: Gherkin / Field Manual (`gherkin-intro`)

Content plan and syllabus for a course on the Gherkin language and behaviour-driven development (BDD), written for engineers, with step definitions in Python. It follows the `create-course` skill (`.claude/skills/create-course/SKILL.md`) as far as its step 1: the brief and the outline.

Status (2026-12-01): built. All 25 lessons are written and pass the checks; the course is `courses/gherkin-intro`, and its README describes what was built. Decisions 1, 2, 3 and 6 were confirmed; 4 and 5 stood at the recommendation. Section 3 now also lists differences measured while the lessons were written.

Contents: [Decisions](#1-decisions) · [Brief](#2-brief) · [What was tested](#3-what-was-tested-before-planning) · [Teaching approach](#4-teaching-approach) · [The running example](#5-the-running-example-the-repair-café) · [Syllabus at a glance](#6-syllabus-at-a-glance) · [Lesson plans](#7-lesson-plans) · [Delivery](#8-delivery-what-browser-practice-needs) · [Sources](#9-sources) · [Risks](#10-risks) · [Out of scope](#11-out-of-scope-for-the-first-version)

## 1. Decisions

| # | Decision | Settled | Status |
| --- | --- | --- | --- |
| 1 | How learners practise | **In the browser.** A new Python language setting for compiler mode runs behave and the reference Gherkin parser in Pyodide, in a Web Worker, so learners edit a feature file and its steps, press Run and get graded challenges. As much of the course as possible runs on the page (section 8). | Confirmed 2026-11-30. Proved in Chrome since (section 3) |
| 2 | Running example | **The repair café from the User Story Mapping course.** That course ends with a story map and a release plan; this one starts from those story cards. The course still stands alone. | Confirmed 2026-11-30 |
| 3 | Size | **25 lessons in 6 parts**, about 170 questions and 110 challenges, about 13 hours of stated lesson time. The alternative was 20 lessons, by the merges listed under section 6. | Recommendation, not yet discussed |
| 4 | Python runner | **behave 1.3** for every lesson, with `gherkin-official` 43 as the authority on the language, and one lesson on pytest-bdd 9. The alternative was pytest-bdd throughout: it uses the reference parser, but it needs pytest knowledge and hides the step registry behind fixtures. | Recommendation, not yet discussed |
| 5 | Spelling | **"behaviour"**, as you, Dan North and the Cucumber documentation spell it, with the house `-ize` endings kept ("recognize", "organize"). Lesson and challenge ids avoid the word. The alternative was American spelling throughout, as the other courses use. | Recommendation, not yet discussed |
| 6 | Id and brand | **`gherkin-intro`**, brand "Gherkin / Field Manual". The id becomes the Worker and `https://gherkin-intro.courses.bitshield.dev`, and is hard to change after a deploy. | Confirmed 2026-11-30 |

Decisions 3 to 5 should be settled before the first lesson is written: 3 sets the scope of the engine's test driver, and 5 runs through every sentence.

## 2. Brief

| Item | Value |
| --- | --- |
| Id | `gherkin-intro`: folder `courses/gherkin-intro/`, Worker `gherkin-intro` |
| Audience | Experienced programmers who know Python and have written automated tests with pytest or unittest. No BDD experience is assumed. Many will have met Gherkin used as a test-scripting language, and the course says why that goes wrong |
| Prerequisites | None. A sidebar link and a short recap connect it to User Story Mapping |
| Subject | The Gherkin language as the Cucumber project specifies it, taught as the written form of examples a team has agreed. Python step definitions show how the text is bound to a system |
| Angle | Engineering: Gherkin has a grammar, a parser and a compile step; step definitions are an adapter layer with its own design rules; a scenario suite is software that has to be kept fast, deterministic and readable |
| Versions | Gherkin 43 (`gherkin-official` 43.0.0), behave 1.3.3, Python 3.13 or later, pytest-bdd 9.0.1 in one lesson |
| Mode | Compiler mode with a new Python language setting, running Pyodide in a Web Worker (decision 1) |
| Size | 25 lessons in 6 parts (decision 3) |
| Presentation | Brand "Gherkin / Field Manual", subtitle "Behaviour-driven development for engineers", version tag "Gherkin 43", `compare` callouts headed "Coming from pytest", sidebar links both ways with User Story Mapping |
| Storage key | `gherkin-intro-v1`, the scaffold's default |

## 3. What was tested before planning

### Run on this machine, 2026-11-30

Python 3.13.15 in a scratch environment made with `uv`, with behave 1.3.3, gherkin-official 43.0.0, pytest-bdd 9.0.1, cucumber-expressions 20.2.0 and cucumber-tag-expressions 11.2.0.

- **behave runs the constructs the course needs.** One feature with a `Background`, two `Rule` sections, `Example`, `But`, a `Scenario Outline` with a tagged, named `Examples` block and one undefined step gave "4 scenarios passed, 0 failed, 1 error" and printed a snippet for the undefined step. `--no-color -f plain --no-timings` gives output that is stable apart from the final "Took" line.
- **A planted fault is caught by the right example.** The same feature was run against a café whose booking limit was 3 instead of 2. Exactly one scenario failed: "A third item is refused". This is the basis of the grading described in section 4.
- **The whole toolchain runs in Pyodide.** Under Node, Pyodide 314.0.8 (Python 3.14) loaded in 1.2 s, installed behave and gherkin-official from PyPI wheels in 0.6 s, and ran the feature in 0.4 s with the same result as CPython. The reference parser compiled the file to 5 pickles with the expected tags and step types. Pyodide's core files are about 13 MB (the wasm file is 9.6 MB); the C course's toolchain is 23 MB. The browser runs are in the next section.
- **behave's parser differs from the reference parser.** Each row below was run through both.

| Input | Reference parser (Gherkin 43) | behave 1.3.3 |
| --- | --- | --- |
| `When a thing`, with only `@given("a thing")` defined | Not the parser's concern. Cucumber ignores the keyword when matching | **Undefined.** The keyword is part of the match |
| Doc string fenced with three backticks | Accepted | **Parse error** |
| Doc string opened with `"""json` | Media type kept | Accepted, media type dropped (`content_type` is always `text/plain`) |
| Table cells `x\|y`, `l1\nl2`, `b\\c` | All three escapes decoded | Only `\|` decoded |
| `Scenario:` followed by `Examples:` | An outline | **Parse error**: needs `Scenario Outline` |
| `Given: a thing` (a colon after a step keyword) | Accepted as a description line, so the scenario has **no steps** | The same: the scenario runs nothing and reports no failure |
| `Given a thing # note` | The `#` is part of the step text | The same: undefined step |
| A scenario written with less indentation after a `Rule` | Belongs to the rule | The same |
| A scenario starting with `And` | Accepted (pickle step type `Unknown`) | **Parse error** |
| `# language: fr` with `Fonctionnalité`, `Scénario`, `Soit` | Accepted | Accepted, and the step matched its `@given` definition |

### Run in a real browser, 2026-11-30

A throwaway page in the scratch directory, not in the repository, ran Pyodide 314.0.8 in a module Web Worker in headless Chrome 158. Pyodide, its packages and the course's wheels (behave and its dependencies, gherkin-official, pytest-bdd, Mako) were served from the page's own origin. The page loaded twice: cold, then with the browser cache warm.

| Measured | Result |
| --- | --- |
| Pyodide start | 1.2 s cold, 1.0 s warm |
| Installing behave and the reference parser from local wheels | 0.4 s |
| One behave run of the café feature | 10 to 30 ms, with the same summary as CPython |
| The reference parser compiling the feature | 5 pickles, as under CPython |
| pytest-bdd: loading pytest and installing it | 0.2 s; the first `pytest.main` takes 0.9 s and runs the same feature: "4 passed" |
| Download for a cold start | 17.1 MB uncompressed with pytest, about 13.7 MB without it. The pytest set (pytest, Pygments, setuptools and their dependencies) is 2.9 MB of that |
| Running with every other host blocked (`--host-resolver-rules`) | Everything still worked, so nothing is fetched from elsewhere |
| `time.sleep(0.05)` in a step | Waits 50 ms. Polling with a deadline works |
| `--junit`, `-f json -o out.json` | Write their files to Pyodide's in-memory file system, where the page can read them |

Two things in a browser behave differently from a fresh `behave` process, and the engine has to handle both:

- **A second run in the same interpreter reuses the first run's step functions.** While a run starts, `behave.runner` holds its own reference to the step registry, and the module-level `behave.step_registry.registry` is rebound during the run. When a steps file registers a step with the same pattern and the same file and line as one already held, behave keeps the old one without a word (`StepRegistry.add_step_definition`). So the second run calls functions bound to the first run's modules. Measured: a correct café run after a faulty one still reported the faulty result, and a faulty café run after a correct one reported "4 passed". It happens the same way in CPython when `behave.__main__.main` is called twice in one process. **Fix, measured in Chrome:** call `behave.runner.the_step_registry.clear()` and drop the learner's modules from `sys.modules` before each run. With that, four runs alternating between the correct café and a faulty one gave the right result every time.
- **`async def` steps need stack switching.** behave runs an async step with `loop.run_until_complete`, which in Pyodide fails with "Cannot stack switch because the Python entrypoint was a synchronous function". Calling the run function with Pyodide's `callPromising()` fixes it: the same feature then passed twice in a row. That relies on WebAssembly JavaScript Promise Integration, which Chrome has; it was not tried in Firefox or Safari.

### Measured while the lessons were written, 2026-12-01

Each of these is shown by a cell or a test in the lesson named. Some correct the table above or section 7.

| Input | Reference parser (Gherkin 43) | behave 1.3.3 | Lesson |
| --- | --- | --- | --- |
| A `*` step | Pickle type **Unknown** (only `And` and `But` inherit) | Takes the type of the step before it | 5, 10 |
| A scenario starting with `And` after a `Background` | Accepted | **Accepted**, borrowing the background's last step type. The parse error in the table above happens only without a background | 5, 24 |
| A step with a doc string and a data table | Accepted (Gherkin 42 on) | **Accepted**: with the doc string first both are read; with the table first the doc string keeps its file indentation. The "In behave" line for lesson 7 in section 7 is wrong on this | 7 |
| A description under `Examples:` | Accepted | **Parse error** | 8 |
| A doc string fenced with `'''` | **Rejected** | Accepted | 7 |
| A scenario with no steps after a `Background` | No background steps in its pickle | Runs the background and passes | 10 |
| `Given:` with a colon after real steps | Parse error | Parse error. The silent description of the table above happens only directly after the title line | 4 |
| A step raising plain `NotImplementedError` | — | Status **error**; only `StepNotImplementedError` is pending | 3, 25 |
| A pending step in a scenario tagged `@wip` | — | Reported as `pending_warn`, and the scenario passes, with or without `--wip` | 22 |
| `--steps-catalog` beside other formatters | — | Replaces the formatter list; in the page, `fm.py` expands it to `-f steps.catalog --dry-run --no-summary` | 13 |

### Read from primary sources by research agents, not all rerun here

These shape the plan, and each is re-checked by running it when its lesson is written (see "Nothing claims what it doesn't show" in section 4).

- **Gherkin.** Latest is 43.0.0 (2026-11-13). `Rule` and `Example` arrived in Gherkin 6 (2018), tags on `Rule` in 18 (2021), comments inside descriptions in 31 (2025), and a doc string and a data table on the same step in 42 (2026-07). The grammar is `Feature := FeatureHeader Background? ScenarioDefinition* Rule*`. The compiler turns the syntax tree into "pickles": one per example or per `Examples` row, with background steps inlined, tags inherited and placeholders replaced.
- **behave.** 1.3.3 (2025-09) is the latest release; 1.4.0 is unreleased and will drop the old comma-and-tilde tag syntax and `@async_run_until_complete`. It has its own parser, `before_rule` and `after_rule` hooks, context layers for the test run, feature, rule and scenario, `async def` steps, Cucumber Expressions as an optional matcher, and no built-in parallel runs. `@skip` is not built in. It does not write Cucumber Messages.
- **pytest-bdd.** 9.0.1 (2026-10) has used the reference parser since 8.0. Step type also matters to its matching. It has no ambiguity detection, no Cucumber Expressions, and a plain string matches exactly by default.
- **The Cucumber project.** It left SmartBear in December 2024 and is owned by the Open Source Collective and run by volunteers. The documentation URLs used below still resolve.

## 4. Teaching approach

### The through-line

Gherkin is small. Its keywords fit on a card, and most bad feature files are syntactically perfect. So the course teaches three things in this order, and returns to the first in every lesson:

1. **Where an example comes from.** A scenario is the record of an example that people agreed in a conversation about a rule. BDD is discovery, then formulation, then automation.
2. **The language, precisely.** What the parser accepts, what each construct compiles to, and where the Python runner departs from the specification.
3. **The binding, as engineering.** Step definitions as a thin adapter over a driver, with controlled state, time and failure reporting.

### Principles every lesson keeps

These are the BDD principles the course exists to convey. A lesson that needs to break one says so and is about that smell.

- **Conversation first.** Every feature shown starts from a rule in the café's rule book (section 5) and names the question that produced each example.
- **Examples illustrate rules.** From lesson 6 on, every example sits under a `Rule`, and its name says what is different about it.
- **Business language.** Steps use the café's vocabulary and name people by role and name. No step mentions a click, a page, a table row or an endpoint.
- **One behaviour per scenario.** One `When`. Outcomes of that one event may share a scenario.
- **Real data, and only the essential data.** "A lamp" matters because it decides the bench. An email address does not appear unless the rule is about email.
- **`Then` checks something a person could observe.** The door list, a message, a refusal. Never a database row.
- **The wording belongs to the business.** Automation adapts to the scenario. Where the runner forces a wording change, the lesson says that this is a cost.
- **Conventions are named as conventions.** The sources disagree on tense, on "should", and on whether imperative scenarios are ever right. The course picks a house style (third person, present tense, state in `Given`, no "should"), shows the alternatives once in lesson 5, and credits them.

### How practice is graded

Writing Gherkin is hard to grade because many wordings are right. Four kinds of test make it objective. All four were shown to be possible in section 3.

| Test kind | What it checks | What it teaches |
| --- | --- | --- |
| **Runs** | The learner's feature passes against the café, with every step defined | The steps exist and the example is true |
| **Catches** | The same feature **fails** against a café with one planted fault, such as a limit of 3 or a deadline that is off by one minute | The examples pin the rule down. A feature that passes against every café says nothing |
| **Same pickles** | A refactored file compiles to the same pickles as before | Backgrounds, outlines, tags and rules change the text and not the behaviour |
| **Shape and words** | Facts about the parsed document: one action step per scenario, at most five steps, a named rule with at least two examples, no banned word | The style rules that a machine can check |

Challenges on step definitions use the same faulty cafés in the other direction: the learner's Python must make a fixed feature pass against the café and fail against each fault. A `Then` that never asserts fails that test.

A catches test runs one feature against several cafés in the same page, so it depends on the clean state between runs in section 8. Without it, every café after the first would get the first café's result.

Lesson 20 tells the learner that this is mutation testing, and that it has been grading them since lesson 1.

### House rules for writing the lessons

- **Nothing claims what it doesn't show.** As in `lean-intro`: write the feature files and step files first, run them, and copy them into the lesson. A course check should confirm that every feature in a lesson parses with the reference parser and with behave unless the block is marked as a deliberate difference, and that every quoted output is what the tool prints.
- **Stay inside both dialects.** Examples use only syntax that the reference parser and behave both accept, except where the difference is the point. Differences go in a callout headed "In behave".
- **One domain.** Every example is about the repair café. A lesson may add a rule from the rule book but may not invent a rule that contradicts it.
- **Bad Gherkin is always labelled.** A smell is shown in a block whose name says so, followed by its repair.
- **Callouts.** `compare` relates behave to pytest (fixtures and `context`, `parametrize` and outlines, markers and tags, `conftest.py` and `environment.py`). `pitfall` covers mistakes people make. `aside` covers the specification and other runners (Cucumber-JS and Behat, which the audience may know from TypeScript and PHP). `native` covers running on the learner's machine with `uv run behave`.
- **Ids are final once deployed.** After the first deploy, questions are only appended.

### What each lesson may assume

| By the start of | The learner has seen |
| --- | --- |
| Lesson 4 | What an example and a rule are, the three practices, example mapping, a feature file read aloud, one run from undefined to passing, the step statuses, a step definition with one captured number. Lessons 1 to 3 use only `Feature`, `Rule`, `Example`, `Given`, `When`, `Then`, `And` |
| Lesson 11 | The whole language: the line grammar, descriptions, comments, step keywords and types, `Example`, `Rule`, `Background`, tables, doc strings, outlines, tags, tag expressions, spoken languages, the syntax tree and pickles, and behave's differences. Step definitions only as far as lesson 3 took them. Until lesson 15 the learner writes Gherkin against a supplied step catalogue |
| Lesson 15 | Declarative style, one behaviour per scenario, BRIEF, the glossary, the step catalogue as an interface, review and linting |
| Lesson 19 | Step matching, all four matchers, custom types, tables and doc strings in Python, `context` and its layers, the world object, hooks, fixtures, isolation |
| Lesson 22 | The driver and its two implementations, builders, refusals, assertions on absence, the controlled clock, waiting without sleeping |

## 5. The running example: the repair café

A community repair café runs Saturday sessions where volunteers repair what visitors bring. The User Story Mapping course follows its coordinator's request for booking from one line to a release plan. This course specifies the booking system that plan describes. Release 2 of the map, "Any bench, booked online", supplies most of the stories.

**People.** Sam, a visitor with a broken lamp. Noor, the coordinator. Ade, who runs the electrical bench. All three are in the mapping course. New here: a door volunteer and a second visitor, named when lesson 2 is written.

**Glossary.** Lesson 13 treats this as the team's shared language, and every earlier lesson already uses it.

| Term | Meaning |
| --- | --- |
| Session | One opening of the café: a Saturday, 10:00 to 13:00 |
| Bench | A repair station for one category of item: electrical, textiles or bikes |
| Slot | A 30-minute appointment at a bench. A bench has six slots in a session |
| Booking | A visitor's claim on one slot for one item |
| Door list | The day's bookings in slot order, held by the door volunteer |
| Walk-in | A visitor who arrives without a booking |
| Waiting list | Visitors waiting for a slot at a full bench, in the order they joined |
| No-show | A booked visitor who did not check in on time |
| Result | What the repairer records: fixed, not fixed, or needs a part |

**The rule book.** Each rule was chosen because it needs a part of the language or of the automation.

| Rule | Statement | Used to teach |
| --- | --- | --- |
| R1 | A booking takes one free slot on a bench that repairs the item's category | First examples, the step keywords |
| R2 | A visitor holds at most 2 bookings in one session | Boundaries, counter-examples, refusals |
| R3 | Booking opens 14 days before the session and closes at 18:00 the day before | Outlines, boundary rows, the clock |
| R4 | A visitor can cancel or move a booking up to 2 hours before its slot | Outlines, outside-in development |
| R5 | A visitor can join the waiting list of a full bench. A freed slot is offered to the first visitor on the list, who has 24 hours to accept before it goes to the next | State between steps, ordering, waiting |
| R6 | A visitor who has not checked in 10 minutes after the slot starts is a no-show, and the slot is released | Events that are not user actions, time |
| R7 | Walk-ins are seen in arrival order in free or released slots. A checked-in booked visitor goes before any walk-in | Tables, ordering |
| R8 | Every booking is confirmed with a message giving the time, the room and the item | Doc strings |
| R9 | The repairer records a result. A mains-powered item must pass a safety test before it is recorded as fixed | Domain types, preconditions |
| R10 | The door list shows the day's bookings in slot order with each visitor's status | Tables as outcomes |
| R11 | A visitor who is a no-show at two sessions in a row cannot book the next one | The capstone. It is not shown before lesson 25 |

**The system.** A small pure-Python package, `cafe`, with no I/O. It gets a second face in lesson 19: a JSON interface called as a function, so the same features can run through a different driver with no network. Each rule has a set of **faulty cafés**: R2 alone has a limit of 1, a limit of 3, no limit, a limit counted per bench, and cancelled bookings that still count.

## 6. Syllabus at a glance

| # | Id | Title | Min | Questions | Challenges |
| --- | --- | --- | --- | --- | --- |
| | | **Part 1 · Examples before syntax** | | | |
| 1 | `why-examples` | What Gherkin is for | 20 | 6 | 3 |
| 2 | `rules-examples-questions` | Rules, examples and questions | 30 | 7 | 4 |
| 3 | `one-example-end-to-end` | One example, end to end | 30 | 7 | 4 |
| | | **Part 2 · The Gherkin language** | | | |
| 4 | `feature-files` | Anatomy of a feature file | 25 | 7 | 4 |
| 5 | `given-when-then` | Given, When, Then | 35 | 8 | 5 |
| 6 | `examples-rules-backgrounds` | Examples, rules and backgrounds | 30 | 7 | 5 |
| 7 | `tables-and-doc-strings` | Data tables and doc strings | 30 | 7 | 5 |
| 8 | `scenario-outlines` | Scenario outlines | 35 | 8 | 5 |
| 9 | `tags-and-languages` | Tags and spoken languages | 25 | 6 | 4 |
| 10 | `text-to-test-cases` | From text to test cases | 30 | 7 | 4 |
| | | **Part 3 · Writing Gherkin well** | | | |
| 11 | `what-not-how` | Say what, not how | 35 | 7 | 5 |
| 12 | `one-thing-per-scenario` | One behaviour per scenario | 30 | 7 | 4 |
| 13 | `a-shared-vocabulary` | A vocabulary, not a pile of steps | 35 | 7 | 4 |
| 14 | `reviewing-a-feature` | Reviewing a feature file | 30 | 7 | 4 |
| | | **Part 4 · Binding steps in Python** | | | |
| 15 | `step-definitions` | Step definitions and matching | 35 | 8 | 6 |
| 16 | `domain-types` | Parameters and domain types | 35 | 7 | 5 |
| 17 | `state-between-steps` | State between steps | 30 | 7 | 5 |
| 18 | `hooks-and-isolation` | Hooks, fixtures and isolation | 30 | 7 | 4 |
| | | **Part 5 · Automation that lasts** | | | |
| 19 | `thin-steps-and-drivers` | Thin steps, a driver underneath | 40 | 7 | 5 |
| 20 | `outcomes-and-refusals` | Outcomes, refusals and failures | 30 | 7 | 5 |
| 21 | `time-and-waiting` | Time, waiting and determinism | 35 | 7 | 5 |
| | | **Part 6 · BDD in the workflow** | | | |
| 22 | `outside-in` | Outside-in: the double loop | 30 | 6 | 4 |
| 23 | `suites-and-living-docs` | Suites, CI and living documentation | 30 | 6 | 4 |
| 24 | `other-runners` | Other runners, and when not to use Gherkin | 30 | 7 | 3 |
| 25 | `capstone` | Capstone: from conversation to passing feature | 60 | 5 | 5 |
| | | **Total** | **805** | **172** | **111** |

**Why this order.** Parts 1 to 3 are all about the feature file: why it exists, what the language is, and how to write it well. The learner writes Gherkin against a supplied step catalogue, as an engineer joining a project with existing steps would. Part 4 opens the box. This keeps the Gherkin material together and puts the principles before the Python. Lesson 3 shows one step definition early so that nothing in Parts 2 and 3 is a mystery.

**If 20 lessons is preferred**, these five merges lose the least: 3 into 1; 14 into 11 to 13, as their challenge sets; 16 into 15; 20 into 17 and 19; and 24 reduced to an aside in 10 and a section in 23.

## 7. Lesson plans

Challenge levels: **w** warm-up, **c** core, **s** stretch. Challenge kinds: **G** write Gherkin, **GF** repair Gherkin, **S** write Python steps, **SF** repair Python steps, **P** other Python. Test kinds in brackets are the ones from section 4: runs, catches, same pickles, shape, words.

### Part 1 · Examples before syntax

#### 1. `why-examples` · What Gherkin is for · 20 min

**Goal.** Place Gherkin before learning it: it is the written form of examples a team agreed, and it can be run.

1. How this manual works: the three tabs, and that Run executes behave inside the page
2. A requirement everyone agreed on and nobody read the same way: "Visitors can book up to two repairs per session" has at least four readings
3. An example settles what a sentence cannot: a rule is general, an example is one concrete case of it
4. BDD is three practices in order: discovery, formulation, automation. The tool is the last and least of them
5. Where it came from: North's renaming of TDD, the Given/When/Then template he wrote with Chris Matts, JBehave, Cucumber in 2008, Gherkin as a language with its own parser
6. First contact: a feature file read aloud, then run. "Passed" means the example holds for the system as it is today
7. What it buys and what it costs: shared understanding, a safety net, documentation that is checked. A second language, a binding layer, slower runs. When nobody outside the team will read it, write pytest

**Questions (6).** Select all: which of these are examples and not rules. The order of the three practices. What a passing run tells you. Who a feature file is written for. Select all: signs that Gherkin is the wrong tool. Predict the scenario count line of a run.
**Challenges (3).** `first-run` (w, GF): one number in an example is wrong for the café; correct it [runs, catches]. `finish-the-example` (w, G): add the missing `Then` from the catalogue [runs, catches]. `the-other-side` (c, G): add the counter-example for the same rule [catches a café that allows a third booking].

#### 2. `rules-examples-questions` · Rules, examples and questions · 30 min

**Goal.** Run discovery on one story and leave with rules, examples and open questions, before any Gherkin is written.

1. A story is a placeholder for a conversation: the card "Pick a slot on a form" from the café's map, with a recap for readers who skipped that course
2. Three points of view: what is the rule, what about this case, how would we know. Keogh's context questioning and outcome questioning
3. Example mapping: yellow for the story, blue for rules, green for examples, red for questions. The café's map is built card by card
4. What makes a good example: concrete names and numbers, one rule, named by what is different, a counter-example for each rule, both sides of each boundary
5. Reading the finished map: many rules means split the story, many questions means it is not ready, many examples under one rule means the rule is several rules
6. Questions are a result: a red card is not a scenario, and someone is named to answer it
7. Formulation is a separate step: Wynne advises against writing Gherkin in the session. How the map's shape becomes `Feature`, `Rule` and `Example`

**Figures.** An example map, built up over three steps.
**Questions (7).** Classify a card as rule, example or question, twice. Which example adds nothing new. Which question is context questioning. What a map with eight rules tells you. Select all: properties of a good example. What to do with a red card.
**Challenges (4).** `map-to-skeleton` (w, GF): put six example titles under the right three rules [shape]. `missing-counter-example` (c, G) [catches]. `both-sides-of-the-limit` (c, G): the two examples either side of R2's boundary [catches limit 1 and limit 3]. `split-the-rule` (s, GF): one `Rule` hides two; separate them and their examples [shape, catches].

#### 3. `one-example-end-to-end` · One example, end to end · 30 min

**Goal.** Follow one example from text to a passing run, and know what each status means.

1. Formulate: one green card becomes one `Example`, and the wording choices that were made
2. Run it with nothing behind it: undefined steps and the snippets behave prints
3. A step definition: a Python function, a pattern, a decorator that registers it, captured values as arguments
4. Fail for the right reason: the café does not enforce the rule yet. Reading the failure
5. Make it pass by changing the system, not the scenario. The unit tests inside this loop are lesson 22
6. Statuses: passed, failed, undefined, pending, skipped, and behave's "error" for a scenario with an undefined step. After a failure, the remaining steps are skipped
7. The layout of a project: `features/`, `features/steps/`, `environment.py`. A `native` callout sets one up with `uv`

**Questions (7).** Predict the count line when one step is undefined. Which steps are skipped after a failure. Undefined against failed. Where behave looks for steps. What to change when a correct example fails. Select all: statuses that mean the example was not checked. Which file each of three people should be able to read.
**Challenges (4).** `define-the-missing-step` (w, S). `a-then-that-asserts` (w, SF): a `Then` with no assertion [catches]. `capture-a-number` (c, S): introduce `{n:d}`. `second-example-no-new-python` (c, G): a second example from existing steps.

### Part 2 · The Gherkin language

#### 4. `feature-files` · Anatomy of a feature file · 25 min

**Goal.** Read a feature file the way the parser does: one line at a time.

1. One token per line: keyword lines, steps, tag lines, table rows, doc string delimiters, comments, blank lines, and everything else
2. Title keywords take a colon and step keywords do not. `Given: a thing` becomes a description, and the scenario silently runs nothing
3. Indentation means nothing: a scenario typed further left after a `Rule` still belongs to that rule
4. One feature per file, and the order the grammar requires: header, background, scenarios, then rules
5. Descriptions: free text under a title, ended by the first line that starts with a keyword. What belongs there
6. Comments: whole lines only. A `#` after a step is part of the step. Comments are for maintainers and descriptions are for readers
7. Names: a feature is named for a capability, not a story or a sprint
8. Reading a parse error from the reference parser and from behave

**Figures.** A feature file with each line labelled by its token type.
**Questions (7).** How many scenarios a file contains (indentation trick). What `Given:` does. Whether a trailing `# todo` is a comment. Where a description may go. Which line breaks the parse. Select all: lines that need a colon. The best name for a feature.
**Challenges (4).** `three-parse-errors` (w, GF, broken parse). `the-silent-colon` (w, GF): the file passes and checks nothing [catches]. `say-why` (c, G): add a description [same pickles, shape]. `which-rule-owns-it` (c, GF): move a scenario so the rules own the right examples [shape].
**In behave.** Its parser reports a state and a line where the reference parser lists the tokens it expected.

#### 5. `given-when-then` · Given, When, Then · 35 min

**Goal.** Know what each step keyword promises the reader, and write steps that keep the promise.

1. A scenario is a state transition: context, event, outcome. Fowler's link to the four-phase test
2. `Given`: a state the world is in, not something done through the interface
3. `When`: the one event the example is about. It may be a person's action, another system, or time passing (R6)
4. `Then`: an outcome somebody could observe
5. `And`, `But` and `*` take the kind of the step before them
6. The keyword and the binding: Cucumber ignores the keyword when matching; behave and pytest-bdd do not. Why "Sam has a booking" and "Sam books a slot" are different steps
7. House grammar: third person, named people, present tense, no "should". The other conventions you will meet, from Adzic and Knight
8. Order and count: givens, one `When`, then outcomes. Three to five steps

**Figures.** A step-through of one scenario with the café's state beside it after each step.
**Questions (8).** Classify a step as context, action or outcome, twice. Which `Then` is observable. What is wrong with a `Given` that clicks. Predict: a `When` step with only a `@given` definition. The type of an `And` after a `Then`. Which scenario holds two behaviours. Select all: steps in house style.
**Challenges (5).** `right-keyword` (w, GF): steps under the wrong keywords, which behave reports as undefined. `state-not-clicks` (w, GF) [words, runs]. `something-you-could-see` (c, GF): a `Then` about storage becomes one about the door list. `two-whens` (c, GF): split into two examples [shape, catches]. `time-is-an-event` (s, G): an example for R6 whose `When` is the clock.
**In behave.** Keyword-typed matching; a scenario may not start with `And`.

#### 6. `examples-rules-backgrounds` · Examples, rules and backgrounds · 30 min

**Goal.** Structure a feature so that its outline reads as the rule book.

1. `Example` and `Scenario` are one keyword with two spellings. The course uses `Example` under `Rule`
2. Names say what is different. North's advice, and the "The one where…" habit
3. `Rule`: one business rule and its examples. Rules cannot nest
4. An example belongs to one rule. What to do with one that seems to need two
5. `Background`: steps run before each example and after any before-hooks. One per feature and one per rule, feature first
6. Using it well: short, vivid, and needed by every example below it. Technical setup belongs in hooks
7. Independence: every example builds its own world, and order must not matter

**Figures.** A feature's outline beside its example map.
**Questions (7).** Predict a pickle's step count with two backgrounds. Background or before-hook first. Select all: steps that belong in this background. The best name for an example. Whether rules nest. What is wrong with an example that relies on the previous one. How many backgrounds a file may have.
**Challenges (5).** `group-under-rules` (w, GF) [shape]. `extract-a-background` (c, GF) [same pickles]. `shrink-the-background` (c, GF): move steps only some examples need back into them [shape, catches]. `a-background-per-rule` (c, GF) [same pickles]. `stand-alone` (s, GF): every example must pass when run alone and in reverse order.

#### 7. `tables-and-doc-strings` · Data tables and doc strings · 30 min

**Goal.** Attach structured data to a step without turning the scenario into a spreadsheet.

1. A step argument belongs to the step above it
2. Data tables and their four shapes: list, records, key and value, matrix. The header row is an agreement between the table and its step
3. Cells: trimmed, empty means an empty string, and three escapes
4. Doc strings: delimiters, indentation measured from the opening delimiter, media types
5. Tables well used: real data and only the columns the rule depends on. The door list (R10) as an outcome
6. Doc strings well used: text a person reads, such as the confirmation (R8). When a JSON body is a smell and when the reader really is an API consumer
7. The smell of a table used as a script

**Questions (7).** Predict the cells of an escaped row. Predict a doc string's content from its indentation. Which shape suits which data, twice. Select all: incidental columns. Whether behave accepts a backtick fence. Which step receives the table.
**Challenges (5).** `the-door-list` (w, G). `escape-the-pipe` (w, GF, broken parse). `only-the-columns-that-matter` (c, GF) [shape, catches]. `the-confirmation` (c, G) [catches a message without the room]. `a-table-is-not-a-script` (s, GF).
**In behave.** Only `"""` and `'''` delimiters, no media type, only the `\|` escape, and no step with both arguments.

#### 8. `scenario-outlines` · Scenario outlines · 35 min

**Goal.** Use an outline when examples of one rule differ only in data, and know what it compiles to.

1. The same example written five times
2. `Scenario Outline`, `<placeholders>` and `Examples`
3. Substitution is text replacement before matching, in step text, cells, doc strings and the name
4. One row, one test case. Put a placeholder in the name so each row is named
5. Several `Examples` blocks: named, described and tagged, grouping rows by meaning
6. Choosing rows: equivalence classes and boundaries, worked on R3's window (13, 14 and 15 days; 17:59 and 18:00)
7. When not to: rows that take different paths, an "expected error" column, twenty rows that belong in a unit test. Show one vivid example before the table

**Questions (8).** Predict the pickle count for two blocks. Predict a substituted step. The tags of the third pickle. Which rows are redundant. The boundary rows for a rule. Whether this needs an outline. What `<typo>` becomes. `Scenario:` with `Examples:` in each parser.
**Challenges (5).** `collapse-to-an-outline` (w, GF) [same pickles]. `boundary-rows` (c, G) [catches three off-by-one cafés]. `two-blocks` (c, GF): accepted and refused rows separated and tagged. `prune-the-table` (c, GF): twelve rows to five [catches the same faults]. `not-an-outline` (s, GF): a path-changing column split into two examples.
**In behave.** `Examples` needs `Scenario Outline` or `Scenario Template`; row names take the form `-- @1.2`.

#### 9. `tags-and-languages` · Tags and spoken languages · 25 min

**Goal.** Label examples for selection, and write features in the language the business speaks.

1. Tag syntax and where tags may go: not on a background and not on a step
2. Inheritance: a test case carries the tags of its feature, rule, scenario and examples block
3. Tag expressions: `and`, `or`, `not`, parentheses. The comma-and-tilde syntax in older behave projects
4. Good uses: selection, wiring technical needs to fixtures, tracing to a story
5. Poor uses: ordering, dependencies between scenarios, sprint labels, hiding a broken scenario for good
6. Spoken languages: the `# language:` header and 80 dialects. Step definitions match the translated text

**Questions (6).** The tags of a given test case. Which cases an expression selects, twice. Where a tag is not allowed. Select all: uses that will rot. What `# language: fr` changes.
**Challenges (4).** `tag-the-boundaries` (w, G). `select-exactly-these` (c): write the expression that selects a given set [checked with the tag-expression library]. `inherit-do-not-repeat` (c, GF) [same pickles]. `en-francais` (s, GF): translate the keywords and compile to the same steps.
**In behave.** `@skip` does nothing by itself; `@wip` pairs with `--wip`.

#### 10. `text-to-test-cases` · From text to test cases · 30 min

**Goal.** Hold the compile model: what the runner executes is not your file.

1. Three stages: scanner, parser, compiler
2. The syntax tree keeps everything: keywords, positions, comments, descriptions
3. A pickle keeps only what runs: a name, tags and steps. No background, outline, rule or description. Keywords reduced to context, action, outcome or unknown
4. The compile rules: one pickle per example or row, backgrounds inlined, tags joined, placeholders replaced
5. From pickle to test case: each step is matched to a definition, hooks are added, results come back
6. What the model explains: why a rule cannot change behaviour, why rows are independent, why an empty scenario gets no background
7. Your runner is an implementation: behave's parser, the table from section 3, and staying inside both dialects
8. Tools on top: Cucumber Messages, and a fifteen-line check of your own over the syntax tree

**Figures.** A feature beside its pickles, with lines joining each step to its source.
**Questions (7).** Predict a pickle count. Select all: what a pickle lacks. The type of an `And` after a `When`. Select all: edits that change the pickles. The type of a `*` step. Which behave difference matters for a given file. Where descriptions go.
**Challenges (4).** `expand-by-hand` (w, G): write the plain examples an outline compiles to [same pickles]. `same-pickles` (c, GF): two files to make equivalent. `one-action-linter` (c, P): a function that reports scenarios without exactly one action step. `untagged-linter` (s, P).

### Part 3 · Writing Gherkin well

#### 11. `what-not-how` · Say what, not how · 35 min

**Goal.** Write scenarios that describe behaviour and survive a change of interface.

1. One example at three heights: interface script, workflow, business rule
2. The test from the Cucumber documentation: will this wording need to change if the implementation does?
3. What imperative scenarios cost: length, brittleness, a hidden rule. The café moves from phone booking to a form, and the declarative text does not change
4. Incidental detail: steps and data the rule does not depend on
5. A refactoring, fourteen steps to four
6. Where the detail goes: into step definitions and the driver, which Part 5 builds
7. A fair hearing: Mabey did not ban imperative scenarios. When the interface is the behaviour

**Questions (7).** Which of three versions is declarative. Which step would change in a redesign. Select all: incidental details. The height of a given step, twice. Where a removed detail should live. When an imperative scenario is justified.
**Challenges (5).** `lift-the-clicks` (w, GF) [words, shape, catches]. `drop-the-incidentals` (c, GF). `one-height` (c, GF): a scenario that mixes levels. `survive-the-redesign` (c, GF): the feature must pass through both the form driver and the phone driver. `journey-to-rules` (s, GF): one long journey becomes three rule examples.

#### 12. `one-thing-per-scenario` · One behaviour per scenario · 30 min

**Goal.** Keep each scenario to one behaviour, so it has one reason to fail.

1. Knight's cardinal rule, and "Focused" in BRIEF
2. Symptoms: two `When` steps, a `Then` followed by a `When`, "and" in the name, unrelated outcomes
3. Why it matters: diagnosis, naming, independence
4. Splitting: by event and by rule, sharing context through `Given` and not by chaining
5. Conjunction steps, from the Cucumber anti-patterns page
6. How many outcomes: those of the one event belong together
7. BRIEF as a checklist: business language, real data, intention revealing, essential, focused, brief
8. The honest exception: a small number of end-to-end journeys

**Questions (7).** How many behaviours a scenario holds, twice. Which split is right. Which step is a conjunction step. Select all: the BRIEF letters a scenario breaks. Whether two `Then` steps break the rule. When a journey scenario is acceptable.
**Challenges (4).** `split-the-chain` (w, GF). `unjoin-the-step` (w, GF). `one-reason-to-fail` (c, GF): each faulty café must fail exactly one scenario. `make-it-brief` (s, GF).

#### 13. `a-shared-vocabulary` · A vocabulary, not a pile of steps · 35 min

**Goal.** Treat the words in steps as a designed interface.

1. One word per idea: the café's glossary. Visitor, not user or customer. Slot, not appointment
2. Synonyms multiply step definitions
3. The step catalogue is an interface: small, composable, one grammar. Reading it with `behave --steps-catalog` before writing
4. Actors: named people with roles carry defaults that "the user" cannot
5. Data that is real and essential
6. Parameter or new step: when one step with a number beats five steps, and when a generic step says nothing
7. Words that leak the implementation

**Questions (7).** Which term is the glossary's. How many definitions three phrasings need. Which step is too generic. Select all: leaking words. Which data is essential. Parameter or new step, twice.
**Challenges (4).** `one-word-per-idea` (w, GF): only the glossary's words are defined. `no-new-steps` (c, G): three examples for R7 from the catalogue alone. `name-the-actors` (c, GF). `too-generic` (s, GF).

#### 14. `reviewing-a-feature` · Reviewing a feature file · 30 min

**Goal.** Review a feature file in the right order, and automate what can be automated.

1. Order of review: are the rules right, are the examples well chosen, then wording, then mechanics
2. A catalogue of about fourteen smells, each with a repair and the lesson it comes from
3. A missing example is a finding for the conversation, not a rewrite by the reviewer
4. Lint what a machine can check, as rules over the syntax tree and the pickles from lesson 10
5. Reviewing Gherkin that an AI assistant wrote: fluent, plausible, and prone to omitted cases and invented rules. Every example must trace to a rule somebody agreed
6. What review cannot fix: scenarios written after the code, by one person

**Questions (7).** What to review first. Name the smell, three times. Rewrite or ask the author. Select all: what a linter can check. What an AI-written feature most needs checking for.
**Challenges (4).** `five-smells` (c, GF): a file for R5 with five planted smells, one test each. `the-example-nobody-wrote` (c, G) [catches]. `a-lint-rule` (c, P): banned words and a step limit. `second-review` (s, GF).

### Part 4 · Binding steps in Python

#### 15. `step-definitions` · Step definitions and matching · 35 min

**Goal.** Predict which definition a step binds to, and fix the three ways binding goes wrong.

1. The registry: decorators run at import, every module in `steps/` feeds one registry, function names are ignored
2. Matching: by step type, then by pattern over the whole text
3. The `parse` matcher: `{name}`, `{n:d}`, and how a greedy field captures too much
4. Undefined: snippets, `--dry-run`, and the `steps.missing` formatter
5. Ambiguous: `AmbiguousStep` when the modules load, when it fires and when the first match silently wins
6. Other matchers: `cfparse`, `re`, and Cucumber Expressions. `use_step_matcher` resets after each module
7. `@step`, and why needing it suggests the wording is unclear
8. Organizing modules by domain concept, not by feature

**Questions (8).** Which definition matches, three times. Predict the captured arguments. Ambiguous or not. Why a step is undefined. Select all: patterns that match a text. What `{n:d}` passes.
**Challenges (6).** `bind-three-steps` (w, S). `number-not-string` (w, SF). `greedy-capture` (c, SF). `resolve-the-ambiguity` (c, SF, broken at load). `one-slot-two-slots` (c, S): singular and plural in one definition. `when-a-regex-is-right` (s, S).

#### 16. `domain-types` · Parameters and domain types · 35 min

**Goal.** Turn text into domain values at the boundary, once.

1. Strings in, domain values out
2. `register_type`: a time of day, a duration, an item category
3. Fixed sets of words: the three results of R9
4. Lists in a step: "a lamp, a kettle and a toaster" with `cfparse` cardinality
5. People and things by name: a `{visitor}` field that returns the same visitor each time
6. Tables into objects: headings, rows, required columns, and a vertical table
7. Doc strings: `context.text`, and comparing long text with a readable difference
8. Relative dates as types, which lesson 21 builds on

**Questions (7).** What a converter receives and returns. What happens when the text does not fit the type. Which matcher allows a list. Predict a row read as a dictionary. Where conversion belongs. Select all: values worth a type. How a missing column should fail.
**Challenges (5).** `a-time-type` (w, S). `a-duration-type` (c, S). `table-to-bookings` (c, S). `three-results` (c, S). `a-list-of-items` (s, S).

#### 17. `state-between-steps` · State between steps · 30 min

**Goal.** Move data from `Given` to `Then` without hidden coupling.

1. Steps are separate functions, so state has to travel
2. `context` and its layers: test run, feature, rule, scenario. What disappears when
3. One world object per scenario in place of loose attributes
4. The flow: a `When` records what happened, including a refusal, and a `Then` reads it
5. Hidden coupling: a `Then` that only works after one particular `When`, and how to fail helpfully
6. `context.execute_steps` against plain helper functions
7. Names are keys: "Sam" and "the lamp booking" mean the same thing in every step

**Questions (7).** Which layer an attribute lives in. Predict whether a value survives into the next scenario. What a `When` should store. Which step has a hidden dependency. Helper or `execute_steps`. Select all: what belongs on the world. The pytest equivalent of `context`.
**Challenges (5).** `a-world-object` (w, SF). `leaky-context` (c, SF): passes in file order and fails in reverse. `remember-the-refusal` (c, S). `helpers-not-steps` (c, SF). `the-lamp-booking` (s, S): resolve a named thing.

#### 18. `hooks-and-isolation` · Hooks, fixtures and isolation · 30 min

**Goal.** Give every scenario a clean world, and keep hooks out of the story.

1. `environment.py` and the order of hooks, including rule hooks
2. A fresh world in `before_scenario`
3. Fixtures: `@fixture`, `use_fixture`, cleanup in reverse order, scoped to a layer
4. From a tag to a fixture
5. What a hook must not do: create business context the reader cannot see
6. Expensive resources: build once, reset per scenario
7. Diagnostics when a step fails
8. Proving isolation: one scenario alone, and the suite in another order

**Questions (7).** Predict the hook order. When a cleanup runs. Hook or `Given`, twice. Which layer a fixture belongs to. Select all: signs of shared state. What a failing-step hook should record.
**Challenges (4).** `fresh-world` (w, S). `fixture-with-cleanup` (c, S). `tag-to-fixture` (c, S). `no-magic-data` (c, GF and SF): hidden setup moves into a `Given`.

### Part 5 · Automation that lasts

#### 19. `thin-steps-and-drivers` · Thin steps, a driver underneath · 40 min

**Goal.** Put each kind of knowledge in one layer, and prove it by swapping the layer below.

1. A step definition converts, delegates and, in a `Then`, asserts. Nothing else
2. Four layers, after Farley: scenarios, step definitions, driver, system
3. The café driver: `book`, `cancel`, `door_list`, in the glossary's words
4. The same features through a second driver, the JSON interface, with no change to a feature or a step
5. Which level to run at: most scenarios against the lowest layer that holds the rule, a few through everything
6. `Given` by the cheapest route: state set through the driver, not through the interface
7. Builders and defaults: "Sam has booked a slot for a lamp" fills in the session, bench and time
8. Where this leads: the Screenplay pattern, as a pointer

**Figures.** The four layers, with one step traced down through them.
**Questions (7).** Which layer a line of code belongs in, three times. What must change when the interface does. Which level suits a given scenario. What a builder defaults. Select all: signs a step is too fat.
**Challenges (5).** `thin-it` (w, SF). `second-driver` (c, P): finish the JSON driver so the unchanged feature passes. `given-by-the-back-door` (c, SF). `sensible-defaults` (c, P). `no-system-in-steps` (s, SF): steps may not import `cafe`.

#### 20. `outcomes-and-refusals` · Outcomes, refusals and failures · 30 min

**Goal.** Write `Then` steps that can fail, and say why when they do.

1. A `Then` must be able to fail. Proving it by breaking the system: the faulty cafés are mutation testing, and they have graded every challenge so far
2. Expected refusals: "Sam tries to book". The `When` records the refusal and the `Then` asserts it
3. Asserting that something did not happen: it needs a complete observation
4. Assert on what the driver can observe
5. Failure messages: expected, actual and context. Differences between tables
6. A failed assertion against an unexpected exception
7. A red scenario has three suspects: the example, the binding, the system

**Questions (7).** Which `Then` can never fail. Where a refusal is caught. What "not notified" needs in order to be checked. The best failure message. Failed or error. Which suspect, twice.
**Challenges (5).** `a-then-that-can-fail` (w, SF) [catches]. `tries-to` (c, S). `nobody-was-told` (c, S): assert an absence for R5. `say-what-went-wrong` (c, SF): the message must carry expected and actual. `three-suspects` (s, SF): the fault is in the binding and the system must not change.

#### 21. `time-and-waiting` · Time, waiting and determinism · 35 min

**Goal.** Specify rules about time and about things that happen later, with runs that never flake.

1. Rules about time need a clock you control: "it is 3 days before the session", "24 hours pass"
2. No calendar dates in features: relative expressions and a fixed "today"
3. Never sleep
4. Outcomes that arrive later: an outbox, polling with a deadline, or draining the queue in tests
5. `async def` steps and their timeout. The example runs only where the browser supports stack switching (section 3), so no graded challenge depends on it
6. Other sources of chance: unordered collections, generated ids, shared state in parallel runs
7. Triage for a flaky scenario

**Questions (7).** Which step makes a feature date-dependent. How "24 hours pass" should be implemented. Sleep or poll. Why a table comparison fails once in ten runs. Select all: sources of flakiness. What a polling assertion reports on timeout. When to make a queue synchronous.
**Challenges (5).** `inject-the-clock` (w, SF). `twenty-four-hours-pass` (c, S) for R5. `no-sleep` (c, SF, `sleep` forbidden). `eventually` (c, P): a polling assertion with a deadline. `any-order` (s, SF): an order-insensitive table comparison.

### Part 6 · BDD in the workflow

#### 22. `outside-in` · Outside-in: the double loop · 30 min

**Goal.** Use a scenario to drive a change, and decide which examples stay in Gherkin.

1. The outer loop and the inner loop: a failing scenario, unit tests inside it, the scenario green last
2. What goes where: one scenario per example that illustrates a rule; combinations and edge cases in unit tests
3. Work in progress on the main branch: `@wip`, pending steps, `--wip`
4. A worked slice: R4's deadline from example to passing
5. A scenario that passes the first time is a warning
6. Changing a rule: the example changes first

**Questions (6).** The order of the two loops. Scenario or unit test, three times. What a first-time pass may mean. What changes first when a rule changes.
**Challenges (4).** `red-for-the-right-reason` (w, G): fails against today's café and passes against the finished one. `the-inner-loop` (c, P): make the domain function pass its unit tests and the scenario. `which-level` (c, GF and P): keep three of eight examples as scenarios and move five to a parametrized test [catches]. `work-in-progress` (s, GF).

#### 23. `suites-and-living-docs` · Suites, CI and living documentation · 30 min

**Goal.** Run the suite where it earns its keep, and keep it worth reading.

1. Configuration in `pyproject.toml`, default tags, and user data
2. Suites by tag: a smoke set per commit, everything before merge, slow scenarios nightly
3. Output for machines and people: progress, JUnit XML, JSON, the rerun file
4. Parallel runs: not built into behave; split by file, which needs the isolation from lesson 18
5. Living documentation: features organized by capability, with names that read as a contents page
6. Upkeep: deleting scenarios, changing rules, quarantining a flaky scenario honestly
7. Numbers that mislead, and Adzic's finding ten years on that the "single source of truth" often did not last

**Questions (6).** Which suite runs when. Where a default tag expression lives. What parallel runs require. Capability or story, for three file names. Select all: misleading measures. What to do with a scenario nobody can explain.
**Challenges (4).** `smoke-suite` (w): a tag expression. `default-tags` (c): a `[tool.behave]` section so a plain run skips slow and unfinished scenarios. `by-capability` (c, GF): three story-named files become two capability-named ones [same pickles]. `honest-quarantine` (s, GF).

#### 24. `other-runners` · Other runners, and when not to use Gherkin · 30 min

**Goal.** Know what is portable, choose a runner on evidence, and recognize when Gherkin is the wrong tool.

1. The feature file is portable and the binding is not: the café feature under pytest-bdd
2. pytest-bdd: `scenarios()`, fixtures in place of `context`, `target_fixture`, parsers, `datatable` and `docstring`
3. What changes: the reference parser removes behave's differences and brings its own limits
4. A table for choosing between them
5. Outside Python: the same feature in Cucumber-JS and Behat, in an `aside`
6. When Gherkin is the wrong tool: no reader outside the team, purely technical components, a domain nobody can give examples for yet. What to use instead
7. How adoption fails: scripts written afterwards by a separate team, everything through the interface, "BDD means Cucumber"
8. Gherkin and AI coding agents: scenarios as precise instructions and acceptance checks, and the discovery conversation a model cannot hold for you

**Questions (7).** What ports unchanged. The pytest-bdd equivalent of `context`. Which behave difference disappears. Runner choice for two teams. Select all: reasons not to use Gherkin. Which failure mode a story describes.
**Challenges (3).** `port-the-steps` (c, S): pytest-bdd definitions for an unchanged feature. `fixture-for-context` (c, S). `pytest-instead` (s, P): a feature with no business reader becomes a parametrized test. They run on the page: pytest-bdd and pytest were run in a browser worker (section 3). The page loads the pytest set only in this lesson.

#### 25. `capstone` · Capstone: from conversation to passing feature · 60 min

**Goal.** Do the whole of BDD once, on a rule the course has not shown.

The lesson gives the transcript of a conversation between Noor, Ade and a developer about visitors who book and do not come (R11). It contains a synonym, an example that belongs to another rule, and a question nobody answers.

1. Read the conversation and map it: rules, examples, questions
2. Formulate: names, the glossary's words, boundaries
3. Bind: new steps and one new type
4. Control time: sessions in a row
5. Review your own file against lesson 14's checklist
6. What you would take back to Noor

**Questions (5).** Which statement in the transcript is a rule. Which example belongs to another rule. Which question stays open and where it is recorded. Which term to standardize. What to ask next.
**Challenges (5).** `capstone-skeleton` (c, G) [shape]. `capstone-examples` (c, G) [catches five faulty cafés, shape, words]. `capstone-steps` (c, S). `capstone-clock` (c, S). `capstone-second-driver` (s, P).

## 8. Delivery: what browser practice needs

The engine phase comes first, as Phase A did for Rust: a new language setting, proved in a throwaway `zz-` course, with no lesson content until it works. It is a list here, not a design.

- **A runtime.** `engine/python/` holding Pyodide 314.0.8 and the wheels the course uses, pinned and served from the course's own origin. Run happens in a module Web Worker, so a long run never freezes the page. Nothing leaves the browser, unlike the Rust course. The worker starts when a lesson with a runnable cell opens, not on the home page, and pytest is loaded only in lesson 24.
- **A clean state for every run.** Before each run: clear `behave.runner.the_step_registry`, reset the step matcher to `parse` and forget types registered with `register_type`, drop the learner's modules and the `cafe` package from `sys.modules`, reset environment variables, and rewrite the run's files in a fresh directory. Without this, results go stale between runs, in both directions (section 3).
- **Async steps through `callPromising()`.** Every run is started that way where the browser supports it. Where it does not, an async step reports a clear message, and no graded challenge needs one.
- **Cells with more than one file.** A feature, and from Part 4 a steps file beside it, run against the `cafe` package. Options to show the syntax tree or the pickles in place of behave's output, to show a JUnit or JSON report, and to mark a cell as one that must fail to parse.
- **A test driver** for the four test kinds in section 4, and the faulty cafés as data.
- **Highlighting.** A Gherkin grammar in `engine/core/ui.js`. Python is already there.
- **Checks.** `tools/verify.cjs` drives the page's own runtime in headless Chrome, as it does for C, so the checks run the code path a learner uses. It also runs each lesson's challenges one after another in a single page and compares the results with fresh runs, which catches any state the reset misses.
- **Figures.** An example map, a token view, a scenario step-through with state, and a feature beside its pickles. Each is optional and can start as a `table` or `text` block.
- **Running it at home.** `native` callouts give the same project for `uv run behave`. They are optional extras: nothing in the course needs them.

What still runs off the page: parallel runs (lesson 23 explains them; behave has none built in) and CI configuration, which a lesson shows as a file and does not run.

## 9. Sources

Read on 2026-11-30 by research agents unless marked. Lessons cite these by name and date; prose cannot carry links, so links go in `link` blocks.

**The language and the tools**

- Gherkin reference: https://cucumber.io/docs/gherkin/reference/
- The parser, grammar, dialects and changelog: https://github.com/cucumber/gherkin
- Cucumber Messages and the pickle schema: https://github.com/cucumber/messages
- Cucumber Expressions: https://github.com/cucumber/cucumber-expressions · Tag expressions: https://github.com/cucumber/tag-expressions
- behave: https://behave.readthedocs.io/ and https://github.com/behave/behave
- pytest-bdd: https://pytest-bdd.readthedocs.io/

**Principles**

- Dan North, "Introducing BDD" (2006): https://dannorth.net/blog/introducing-bdd/ · "What's in a Story?" (2007): https://dannorth.net/blog/whats-in-a-story/
- Cucumber documentation, "Behaviour-Driven Development": https://cucumber.io/docs/bdd/ · myths: https://cucumber.io/docs/bdd/myths/ · "Writing better Gherkin": https://cucumber.io/docs/bdd/better-gherkin/ · anti-patterns: https://cucumber.io/docs/guides/anti-patterns/
- Matt Wynne, "Introducing Example Mapping" (2015): https://cucumber.io/blog/bdd/example-mapping-introduction/
- Seb Rose, "Keep your scenarios BRIEF" (2019): https://cucumber.io/blog/bdd/keep-your-scenarios-brief/
- Aslak Hellesøy, "The world's most misunderstood collaboration tool" (2014): https://cucumber.io/blog/collaboration/the-worlds-most-misunderstood-collaboration-tool/
- Ben Mabey, "Imperative vs Declarative Scenarios in User Stories" (2008). The site is gone; archive copy: http://web.archive.org/web/20161122115802/http://benmabey.com:80/2008/05/19/imperative-vs-declarative-scenarios-in-user-stories.html
- Andrew Knight, "BDD 101: Writing Good Gherkin" (2017): https://automationpanda.com/2017/01/30/bdd-101-writing-good-gherkin/ · on multiple When-Then pairs (2018): https://automationpanda.com/2018/02/03/are-gherkin-scenarios-with-multiple-when-then-pairs-okay/
- Martin Fowler, "Given When Then" (2013): https://martinfowler.com/bliki/GivenWhenThen.html · "Specification By Example" (2004): https://martinfowler.com/bliki/SpecificationByExample.html
- Gojko Adzic, *Specification by Example* (Manning, 2011) · "How to get the most out of Given-When-Then" (2015): https://gojko.net/2015/02/25/how-to-get-the-most-out-of-given-when-then/ · "Specification by Example, 10 years later" (2020): https://gojko.net/2020/03/17/sbe-10-years.html
- Liz Keogh, "Conversational patterns in BDD" (2011): https://lizkeogh.com/2011/09/22/conversational-patterns-in-bdd/ · "A Third Conversational Pattern in BDD" (2026): https://lizkeogh.com/2026/01/23/a-third-conversational-pattern-in-bdd/ · "Cynefin for Devs" (2012): https://lizkeogh.com/2012/03/11/cynefin-for-devs/ · "Step Away from the Tools" (2011): https://lizkeogh.com/2011/03/04/step-away-from-the-tools/
- Gáspár Nagy and Seb Rose, *Effective Behavior-Driven Development* (Manning, in early access; it absorbs their *Discovery* and *Formulation* books): https://www.manning.com/books/effective-behavior-driven-development

**Automation**

- Dave Farley, "Acceptance Test Driven Development" guide, for the four layers: https://www.continuous-delivery.co.uk/downloads/ATDD%20Guide%2026-03-21.pdf
- Seb Rose, "Eviscerating the Test Automation Pyramid" (2020): https://cucumber.io/blog/bdd/eviscerating-the-test-automation-pyramid/
- The Screenplay pattern: https://serenity-js.org/handbook/design/screenplay-pattern/
- Wynne, Hellesøy and Tooke, *The Cucumber Book*, second edition (Pragmatic, 2017)
- Cyrille Martraire, *Living Documentation* (Addison-Wesley, 2019)

**Criticism and current practice**

- James Shore, "The Problems With Acceptance Testing" (2010): https://www.jamesshore.com/v2/blog/2010/the-problems-with-acceptance-testing
- Andrew Knight, "The Airing of Grievances: BDD" (2017): https://automationpanda.com/2017/12/05/the-airing-of-grievances-bdd/
- Matt Wynne, "Cucumber is back in Community Ownership" (2024): https://cucumber.io/blog/open-source/cucumber-is-back-in-community-ownership
- Birgitta Böckeler, "Understanding Spec-Driven-Development" (2025): https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
- Hassani, Sabetzadeh and Amyot, "From Law to Gherkin" (2025): https://arxiv.org/abs/2508.20744

**Checked and not found, so not to be quoted.** A sentence in the Cucumber reference requiring one `When` per scenario: the advice is North's, Adzic's and Knight's. Liz Keogh's often-quoted line that having conversations matters more than capturing or automating them: the original was not found. A Thoughtworks Radar entry warning against Cucumber. A separate *Automation* volume of the BDD Books: it was never published.

## 10. Risks

| Risk | Handling |
| --- | --- |
| The course teaches syntax and loses the principles | Part 1 comes before any syntax, section 4's principles bind every lesson, and "catches" tests grade the choice of examples, not the wording |
| Grading Gherkin rewards one phrasing | Four objective test kinds, a published step catalogue, and prompts that say which steps exist. Free wording is exercised in the capstone and in questions |
| behave differs from the specification | The differences were measured (section 3) and are taught in lesson 10. Examples stay inside both dialects, and a check enforces it |
| behave 1.4 is released while the course is written | It removes two things the course only mentions as legacy. Pin 1.3.3 in the runtime and in the `native` instructions, and record the version in the course README |
| Pyodide in a browser behaves differently from Node, or the download is too heavy | Proved in Chrome (section 3): 13.7 MB for a cold start, a second warm, runs in tens of milliseconds. Still to try in Firefox, Safari and on a phone, in the `zz-` course before any lesson is written. If one of them fails, lab mode remains the fallback, which changes the practice format and none of the syllabus |
| State left over from one run changes the next | The reset in section 8, and a check that runs challenges in sequence in one page and compares them with fresh runs |
| Async steps need stack switching, which not every browser has | No graded challenge uses an `async def` step; lesson 21 shows one as an example |
| A model writes plausible but wrong Gherkin or tool output into a lesson | Features and steps are written and run first, then copied; a check compares lesson blocks with the checked sources |
| Size: 25 lessons, about 110 challenges, each needing faulty cafés | One part at a time, each ending green. Review after Part 1 and after lesson 5, before the rest is written |
| The café example contradicts the mapping course | Names, benches and the six slots are taken from that course's data file. New rules are additions, and the rule book in section 5 is the single reference |

## 11. Out of scope for the first version

- Browser automation. No lesson drives a real interface; the second driver is a JSON interface called in-process.
- Cucumber-JVM, Cucumber-JS, Behat and Reqnroll beyond the comparison in lesson 24.
- Facilitating discovery workshops in depth. Lesson 2 teaches example mapping well enough to produce good examples; running a room is another course.
- Markdown with Gherkin, which only Cucumber-JS runs. It gets one `aside`.
- Generating living-documentation sites, and Cucumber Messages tooling beyond a description.
- Property-based testing and approval testing, beyond a pointer in lesson 24.
