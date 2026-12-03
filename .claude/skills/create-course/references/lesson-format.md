# Lesson format

What `engine/core/app.js` renders and `tools/verify.cjs` checks. Almost every field here is used by an existing lesson. To see one in context, search for it, for example `grep -n "track: true" courses/c-intro/lessons/*.js`.

Contents: [Lesson files](#lesson-files) · [Lesson](#lesson) · [Blocks](#blocks) · [Page settings](#page-settings) · [Typeset mathematics](#typeset-mathematics) · [Figures](#figures) · [Questions](#questions) · [Challenges (compiler mode)](#challenges-compiler-mode) · [Labs (lab mode)](#labs-lab-mode) · [The browser compiler](#the-browser-compiler) · [Rust courses](#rust-courses) · [What the verifier enforces](#what-the-verifier-enforces)

## Lesson files

Each part is a classic script (not a module), so it also works from `file://`:

```js
// Part 2: Pointers. One line on what this part covers.
(() => {
  const c = String.raw;            // c`…` keeps backslashes, so C's "\n" stays as written
  const part = 'Part 2 · Pointers'; // the sidebar heading for these lessons

  (window.C_LESSONS ||= []).push(
    { id: 'pointers', /* … */ },
    { id: 'const-and-declarations', /* … */ },
  );
})();
```

Lessons appear in script order, then push order. Write C with `` c`…` ``. In an ordinary string, `'\n'` is a newline character, which is right for `expect` and `answer`. In a `` c`…` `` template, `\n` stays as the two characters C needs.

## Lesson

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Unique in the course. Used in the URL (`#pointers/quiz`) and as the progress key, so keep it after publishing. |
| `title` | string | Sidebar and page heading. |
| `category` | string | The part's name. Consecutive lessons with the same value are grouped in the sidebar. |
| `minutes` | number | Shown as the reading time. |
| `summary` | string | One or two sentences under the title. |
| `topics` | string[] | Short tags under the title. |
| `sections` | `{ title, body: Block[] }[]` | The **Learn** tab, numbered, with a contents list beside it. |
| `takeaways` | string[] | The "Keep in mind" box at the end of the reading. |
| `quiz` | Question[] | The **Questions** tab. |
| `challenges` | Challenge[], or `[Lab]` (an array holding exactly one lab) | The **Challenges** tab (compiler mode) or the **Linux lab** tab (lab mode). |

A lesson is complete when every question is answered correctly and every non-stretch challenge passes, or in lab mode when every check is ticked.

## Blocks

`body`, callouts, `details` and challenge prompts all hold blocks. Blocks nest: a `run` cell inside a callout is still compiled and checked.

**Prose** means paragraph strings, section titles, takeaways, list items, table cells, callout strings, question text, options, `why`, `explain`, `hint`, trace `say` text, lab checks and test labels. Prose supports only `` `code` `` and `**bold**`. Anything else, links included, shows as literal text. Prose must be one line: a real newline in it fails the check. A lesson's `title` and `summary`, and a note's `placeholder`, are shown as plain text: a backtick there appears as a backtick. Code-like fields are exempt and may span lines: `run`, `code`, `shell`, `text`, `expect`, `answer`, `starter`, `solution`, `prelude`, `signature` and test `body`.

| Block | Renders as |
| --- | --- |
| `'A string.'` | A paragraph. |
| `{ run: c`…`, name: 'file.c', expect: 'out\n' }` | **Compiler mode only.** An editable program with a Run button. `expect` is the exact stdout. The verifier requires it unless `warns` or `varies` is set. Every cell must compile and exit 0. To show a compile error, use a `code` block or a challenge with `broken: 'compile'`. |
| `…, warns: true` | The cell is meant to produce a compiler warning; the verifier requires one. |
| `…, varies: true` | The output differs between runs (addresses, for example), so it has no `expect`. |
| `…, sizes: true` | The output depends on type sizes, which differ on 64-bit machines, so `--native` skips comparing stdout. |
| `{ code: c`…` }` | Highlighted read-only code. With `name`, it gets a file label. In lab mode a named `code` block becomes a file card with a Copy button. It is highlighted as the page's language (see [Page settings](#page-settings)); `lang: 'python'` on the block chooses another, and an unknown name such as `'text'` or `'toml'` turns highlighting off. |
| `{ shell: 'cmd', name: 'Terminal A · what it does' }` | A terminal command card with a Copy button. Name the terminal and the purpose. |
| `{ text: '…' }` | Plain preformatted text, such as output or a diagram. |
| `{ list: [...] }` and `{ steps: [...] }` | Bulleted and numbered lists of prose strings. |
| `{ table: { head: [...], rows: [[...], ...] } }` | A table. Every cell is prose; use `''` for an empty one. |
| `{ compare: … }` | Callout "Coming from Python, PHP or TypeScript". |
| `{ pitfall: … }` | Callout "Pitfall". |
| `{ aside: … }` | Callout "Under the hood". |
| `{ tip: … }` | Callout "Tip". |
| `{ native: … }` | Callout "On your machine". |
| `{ details: 'Summary', body: [...] }` | A collapsed section. |
| `{ link: 'url', label: 'Text', download: 'name.c' }` | A link paragraph. `download` is optional and sets the saved file name. The verifier checks that relative links resolve, both on disk and when served. |
| `{ math: '…', theorem?, caption? }` | **Pages that load `engine/math/` only.** A displayed formula, typeset by KaTeX. `theorem` names the Lean statement of the same fact and is shown under it. See [Typeset mathematics](#typeset-mathematics). |
| `{ trace }`, `{ memory }`, `{ strip }`, `{ widget }` | Figures, described under [Figures](#figures). |

A callout's value is a string or an array of blocks, and it takes an optional `title` that replaces the default label. Use `tip: ['Text', { shell: '…', name: '…' }]` to put a command inside a callout.

## Page settings

A course whose subject is not C on Linux sets these on its page's `<body>`, beside `data-mode` and `data-storage-key`. All are optional, and `courses/lean-intro/index.html` uses all four.

| Attribute | Effect | Default |
| --- | --- | --- |
| `data-language` | The language `code` blocks and question code are highlighted as. `engine/core/ui.js` has a grammar for each of `c`, `lean` and `python`; add a language there. | `c` |
| `data-lab-title` | The name of a lab course's third tab, and of the button that opens it. | `Linux lab` |
| `data-compare-label` | The heading of every `compare` callout. | `Coming from Python, PHP or TypeScript` |
| `data-finished-label` | The note shown when every lesson is complete. | `Project complete` in a lab course, `Course complete` otherwise |

## Typeset mathematics

A page that loads `engine/math/` can show formulas. Put these lines in its `<head>`, the stylesheets after `engine/core/styles.css` and the scripts after the lesson files and before `engine/core/ui.js`. `courses/lean-intro-algebra/index.html` is the example.

```html
<link rel="stylesheet" href="../../engine/math/katex.min.css">
<link rel="stylesheet" href="../../engine/math/math.css">
<script defer src="../../engine/math/katex.min.js"></script>
<script defer src="../../engine/math/math.js"></script>
```

- **Inline formulas** go in prose between dollar signs: `'The slope of $x^2$ at $x$ is $2x$.'` They work wherever prose does, including inside `**bold**`, but not in a lesson's `title` or `summary` or a note's `placeholder`, which are plain text. Write `\$` for a dollar sign that is not a formula. On a page without `engine/math/`, a dollar sign is just a dollar sign.
- **Displayed formulas** are blocks: `{ math: tex\`\frac{a}{b}\` }`, with `const tex = String.raw;` so backslashes stay as written. In an ordinary string, double each backslash (`'$\\tfrac{1}{2}$'`).
- Formulas are LaTeX as KaTeX 0.19.1 reads it. Use ASCII inside them: `-` and `\times`, not `−` and `×`, and `x^2`, not `x²`. KaTeX's strict mode rejects Unicode text in a formula.
- The verifier typesets every inline and displayed formula with the page's own settings and fails on any that KaTeX rejects, on an unbalanced `$`, and on a formula in a plain-text field. A formula drawn at run time (a figure's `readout`) is checked in the browser instead: a formula KaTeX rejects on any tab fails the walk-through.

KaTeX and its woff2 fonts are bundled in `engine/math/` (MIT, see its `LICENSE`), so the page still opens from disk and asks no other site for anything.

## Figures

Memory figures share one model. `vars` declares objects, and values are set by id.

```js
vars: [
  { id: 'n', type: 'int' },                                  // frame defaults to 'main'
  { id: 'p', type: 'int *' },
  { id: 'bonus.score', name: 'score', type: 'int', frame: 'add_bonus' },  // another stack frame
  { id: 'values', type: 'int', len: 4, past: true },         // an array; past adds a "one past the end" slot
  { id: 'point', type: 'struct Point', fields: [['x', 'int'], ['y', 'int']] },
  { id: 'block', type: 'char', len: 8, frame: 'heap' },      // frames: main, a function name, 'heap', 'static'
]
```

Values can be a number or string shown as written (`7`, `"'B'"`, `0.5`), `'&id'` for a pointer drawn as an arrow, `'NULL'`, or `'?'` for indeterminate. An object that is never set is also indeterminate. Set a whole array with `values: [4, 7, 2, 9]` or one element with `'values[2]': 2`. Set a struct with `point: { x: 1, y: 2 }` or `'point.x': 1`. Addresses are invented and kept short: stack frames count down from 0x7fe0, the heap starts at 0x3000 and static storage at 0x1000. Sizes match the browser's wasm32: pointers 4, `char` 1, `short` 2, `double` and `long long` 8, everything else 4. Give a `vars` entry an `addr` to place it exactly.

- **`{ memory: { title, vars, set, show?, dead?, caption } }`** draws a still diagram.
- **`{ trace: { title, code, vars, steps } }`** steps through numbered code. Each step is `{ line: 3 | [3, 4], say: 'prose', set?: {...}, show?: [ids], dead?: [ids], hide?: [ids or 'frame:<name>'] }`. `show` reveals an object that has no value yet, and `dead` marks storage as freed, so pointers to it are drawn as dangling. `hide` removes objects; `'frame:add_bonus'` removes a returned frame. A pointer to a hidden object is drawn as dangling.
- **`{ strip: { title, cells, caption, start?, ghost?, address?: { base, step }, marks?: [{ at, span?, label }], dim?: [i], accent?: [i], kicker? } }`** draws adjacent elements, such as an array or a string, from left to right. Each cell always shows an index underneath, counting up from `start` (default 0). The numbering can't be hidden or reversed, so a strip suits arrays better than binary digits; use the `bits` widget or a `table` for those. `null` in `cells` shows as `?`. `ghost` adds an "end" slot after the last cell. `address` prints `base + step × i` under each cell. `marks` labels a span of cells above the row, `dim` greys the listed cells and `accent` highlights them. `kicker` replaces the small "Layout" label.
- **`{ widget: 'exampleMap', title, story, rules: [{ text, step?, examples: [{ text, step? }] }], questions?: [{ text, step? }], stages?: ['…'], caption? }`** draws an example map: the story on a yellow card, a blue card per rule with its green examples under it, and red questions. With `stages`, one caption per stage, the map builds up with Back and Next, and each card appears at the stage numbered by its `step` (0 is the first). The field is `stages`, not `steps`, because a block with `steps` is a numbered list.
- **`{ widget: 'plot', title, x: [min, max], y: [min, max], curves, points?, segments?, boxes?, slider?, readout?, caption?, xStep?, yStep?, height? }`** draws graphs of functions on a grid, as SVG that scales to the column. `curves` is `[{ f: x => …, label?, labelAt?, from?, to? }]`, sampled across the range; values that are not finite break the line. `points` is `[{ x, y, label?, dot?, open? }]` (`dot: false` places the label alone, centred on the point, and `open: true` draws a hollow endpoint), `segments` is `[{ from: [x, y], to: [x, y], label?, extend?, dashed? }]` (`extend` draws the whole line through both points), and `boxes` is `[{ x, y, w, h }]` with `y` the bottom edge, for areas and rectangles under a curve. `slider: { label, values: [...], names?: [...], start? }` adds one slider; then `curves`, `points`, `segments` and `boxes` may each be a function of the slider's value, and `readout(value)` returns a line of prose shown under the graph (with `$formulas$` when the page loads `engine/math/`). Labels inside the graph are plain text. A number a figure shows as a fact should be one the lesson's checked sources print; `courses/lean-intro-algebra/lessons/07-expressions.js` keeps such values in a table next to the figure.
- **`{ widget: 'bits' | 'pointerLab' | 'structLayout' | 'cdecl' }`** inserts a self-contained interactive figure written for `c-intro`: bit patterns, pointer arithmetic, struct padding and a declaration reader. A new widget goes in `engine/core/widgets.js`, and the whole block object is passed to it.

## Questions

**Single choice** (the default):

```js
{ q: 'Question text', code: c`optional C shown with the question`,
  options: [
    { t: '`42`', ok: true, why: 'Why this is right.' },
    { t: '`67`', why: 'The misconception behind this answer, and the truth.' },
  ],
  explain: 'Optional: shown after the correct answer.',
  verify: true }   // optional: the verifier runs `code` and expects stdout to equal the right option, minus backticks
```

Exactly one option has `ok`, and every option needs a `why`. A question's `code` is highlighted as the page's language unless the question has a `lang` of its own. `verify` compares the output the same way predict answers are compared: spaces at line ends and blank lines at the start and end are ignored, so a final `\n` doesn't matter. In a lab course a question's `code` is shown but never run, and `verify` is ignored.

**Select all**: `{ kind: 'multi', q, options: [{ t, ok?, why? }], explain?, hint? }`. At least one option is right, and not all of them are. `why` is optional. The feedback lists each option that has one as **Yes:** or **No:**.

**Predict the output** (compiler mode only): `{ kind: 'predict', q, code, answer, explain, hint?, warns? }`. `code` is a complete program. `answer` is its exact stdout without the final newline. Leading spaces count and trailing spaces don't. The verifier runs `code` and compares, so the answer can't drift from the program. Write `answer` as `'line 1\nline 2'` for several lines. After one wrong try the learner can run the program and see its real output. After two, they also see `hint`.

## Challenges (compiler mode)

```js
{
  id: 'swap-ints',                 // unique in the course, and part of the progress key
  title: 'Put two values in order',
  level: 'warm-up',                // 'warm-up' | 'core' | 'stretch' (stretch is optional for completion)
  kind: 'fix',                     // optional: adds a "Fix the bug" badge; the starter is buggy code
  prompt: 'Prose, or an array of blocks.',
  signature: 'void sort_pair(int *a, int *b)',  // optional: shown as code; may be several lines for several functions
  prelude: c`struct Pair { int first; int second; };`,  // optional: "Already declared for you", compiled first
  starter: '…',                    // what the editor starts with
  solution: '…',                   // shown under "Reference solution"; must pass every test silently
  solutionNote: 'Optional prose above the solution.',
  hints: ['First nudge.', 'Stronger.', 'Nearly the answer.'],
  tests: [
    { label: 'Leaves ordered values alone', body: c`int a = 1, b = 2;
sort_pair(&a, &b);
CHECK(a == 1 && b == 2);` },
    // at least three
  ],
  track: true,                     // optional: the checking allocator (below)
  forbid: ['strlen'],              // optional: identifiers the learner's code may not use
  broken: 'compile',               // optional: how the starter fails, if it doesn't just fail a test ('compile' | 'timeout' | 'crash')
  starterWarns: true,              // optional: the starter may produce compiler warnings
}
```

The learner's code is compiled with `stdio.h`, `stdlib.h`, `stddef.h`, `string.h`, `stdint.h`, `stdbool.h`, `limits.h` and `ctype.h` already included. A `main` in it is renamed, so the learner may keep one for experiments. Each test `body` is the body of a `void` function. `CHECK(expr)` fails the test and reports the expression's source text, then lets the test carry on. Guard what comes next when it depends on the check, for example `CHECK(copy != NULL); if (copy != NULL) { … }`. A test can hold several checks. Tests run in order in one process, so static state in the learner's code persists from test to test. A crash stops the remaining tests, which show as "Did not finish". Writing through a null pointer fails the test even though WebAssembly allows it.

With `track: true`, `malloc`, `calloc`, `realloc` and `free` go through a checking allocator. New blocks are filled with `0xCD`, freed blocks with `0xDD`, and addresses are never reused within a test. A leak, a double or invalid free, or a write past the end of a block fails the test that caused it. Tests can use these helpers:

- `LIVE_ALLOCATIONS()` and `ALLOCATION_COUNT()` return `size_t` counts for the current test.
- `BLOCK_SIZE(p)` returns a live block's size, or 0 for NULL or a pointer the allocator doesn't know.
- `FAIL_ALLOCATIONS_AFTER(n)` lets the next `n` allocations succeed and makes every later one return NULL, to test cleanup when memory runs out.

The allocator, its counts and the failure budget reset before every test. The page adds a "Heap-checked" badge and a note explaining the checks by itself, so the prompt needn't.

`legacy` is specific to `c-intro`. It maps a challenge to first-edition progress.

## Labs (lab mode)

In a lab course, `challenges` is an array holding exactly one lab:

```js
challenges: [{
  id: 'build-a-probe',  // unique in the course, and part of the progress key
  kind: 'lab',          // by convention; the engine doesn't read it for labs
  level: 'core',        // keep 'core': a 'stretch' lab would not count towards completing the lesson
  title: 'Ask the compiler about an event',
  prompt: [ 'Instructions as blocks.', { shell: 'cc -std=c17 -Wall probe.c -o probe', name: 'Terminal A · build' } ],
  hints: ['Optional, revealed one at a time.'],
  checks: ['Something the learner observed and ticks off.'],        // all ticked = lab complete
  notes: [{ label: 'Header size', placeholder: 'What to paste here.' }],  // saved notebook fields
  reviewNotes: true,  // optional: open "Read earlier observations" by default
}],
```

The notebook keeps notes and ticks in the browser. Notes from earlier lessons are listed under "Read earlier observations", which lets a later lab ask the learner to compare traces. Lab courses don't load the compiler, so they can't use `run` cells or `predict` questions. Put C sources the learner needs in a published folder such as `lab/` and link them.

## The browser compiler

Compiler courses use Clang 8.0.1 in a Web Worker, targeting 32-bit WebAssembly with WASI libc. The flags are `-std=c17 -Wall -Wextra -Wno-unused-parameter -Werror=implicit-function-declaration`. `int`, `long` and pointers are all 4 bytes; on the learner's Mac `long` and pointers are 8, so mark size-dependent cells with `sizes: true` and say so in a `native` callout. Stdin is empty, and there is no filesystem, network, threads or signals. Compiling may take 15 s and running 2.5 s. A timeout exits with 124. Memory is capped at 64 MiB.

## Rust courses

A compiler course whose `<body>` has `data-language="rust"` runs Rust instead of C. Everything above applies, with these differences. `courses/rust-intro` is the example.

**How code runs.** The page loads `engine/rust/driver.js` and `runtime.js` in place of `engine/compiler/`. Run sends the editor's code to the Rust Playground (stable channel, 2024 edition, debug build) and shows what comes back. The checks never call the Playground: `tools/verify.cjs` starts `tools/rust-local.cjs`, a stand-in that answers in the same format with the `rustc` on this machine, and points the page at it. Programs run on a 64-bit machine, so `usize` and references are 8 bytes, as on the learner's own. Threads work. Stdin is empty and a program is stopped after about 10 seconds.

**Lesson files** write Rust with ``const rs = String.raw;`` and ``rs`…` ``. Rust source has no backticks; the one thing to avoid inside a template is `${`. Name cells `something.rs`. For a C snippet inside a Rust course, use `{ code: c`…`, lang: 'c' }`.

**Run cells.** A cell must compile without warnings, exit 0 and print exactly `expect`, unless one of these says otherwise:

| Field | Meaning | The verifier requires |
| --- | --- | --- |
| `fails: 'E0382'` | The program is meant not to compile. Give the error code. For the few errors without one, give a phrase from the message, such as `'lifetime may not live long enough'`. | A compile error whose output contains `error[E0382]`, or the phrase. No `expect`. |
| `panics: true` | The program is meant to panic. | It runs and exits 101. `expect` is optional and, if given, is the stdout printed before the panic. |
| `exits: 1` | The program is meant to end with that status, as `main` returning `Err` does. | It runs and exits with that status. `expect` is optional. |
| `release: true` | Compile with optimizations, where integer overflow wraps instead of panicking. | As for any cell. |
| `warns: true`, `varies: true` | As in C. Use `varies` for `HashMap` iteration order, addresses and thread timing, or make the output deterministic (sort, join before printing). | As in C. |

A cell with `fails`, `panics` or `exits` shows its output under the code before anyone presses Run, because the compiler's message is the lesson. That output is recorded in `lessons/recorded.js` by `node tools/verify.cjs <id> --record` (add `--only <lesson>` while writing; other lessons' entries are kept). The check fails if a cell's output has not been recorded, so run `--record` after adding or editing such a cell. Never edit `recorded.js` by hand.

An overflow example must take its operands from a function parameter (or `std::hint::black_box`). The compiler rejects overflow it can compute in advance, which turns the intended panic into a compile error.

**Questions.** `predict` and `verify: true` work as in C. A single-choice question can also be a "does this compile?" question, by naming the outcome of its `code`:

```js
{ q: 'Does this program compile?', code: rs`…`,
  options: [{ t: 'No: `count` is not `mut`', ok: true, why: '…' }, { t: 'Yes, and it prints `6`', why: '…' }],
  verify: 'E0384' }   // or a phrase from the message, or 'compiles' (it builds and exits 0), or 'panics'
```

**Challenges.** The learner's code is compiled first in the file, so the compiler's line numbers are the editor's, followed by `prelude` and the tests. Items can come in any order in Rust, so `prelude` may declare types the learner's code uses, and may hold `use` lines.

- A test `body` is the body of a function, written without indentation, using `assert!`, `assert_eq!` and `assert_ne!`. A panic fails that test and the next test still runs. Give an assertion a message when the values alone would not explain it: `assert_eq!(count, 0, "first_word must not allocate")`.
- `panics(|| expression)` is available in every test. It returns true if the closure panics, without reporting a failure, so a test can check that code refuses bad input.
- `track: true` installs a counting allocator and makes three functions available in tests: `allocation_count()` (allocations since this test began; growing a `Vec` or `String` counts as one), `live_allocations()` and `peak_live_allocations()`. A test also fails if anything allocated during it is still allocated at its end. To measure one call, read `allocation_count()` before and after it.
- `forbid: ['clone']` lists identifiers the learner's code may not use. Comments and string literals are ignored. `unsafe` is forbidden everywhere unless the challenge sets `unsafe: true`. Beware of names that are also keywords: `forbid: ['for']` also rejects `impl Trait for Type`.
- `broken: 'compile'` marks a starter that must not compile: the usual "fix it" challenge for a borrow error. A starter that only ignores its parameters may produce "unused variable" warnings; Rust starters are allowed to warn, and `starterWarns` is not needed. The solution must compile with no warnings at all.
- A `fn main` in the learner's code is renamed and kept, so they can leave experiments in place.
- Tests can't check that something fails to compile. To make a signature matter, write a test that only compiles when the signature is right (for a lifetime challenge: use the result after one argument has gone out of scope), and mark the starter `broken: 'compile'`.

**Figures on a Rust page.**

- `memory` and `trace` use 64-bit sizes. A variable of type `String` or `Vec<T>` gets `.ptr`, `.len` and `.cap` cells without `fields`, and `&str`, `&[T]` and `&mut [T]` get `.ptr` and `.len`. Set them with `s: { ptr: '&buf', len: 5, cap: 5 }`. Put the buffer in the heap frame: `{ id: 'buf', type: 'u8', len: 5, frame: 'heap' }`.
- `moved: ['s']`, in a trace step or a `memory` figure, greys a variable whose value has moved and removes its arrow. Setting the variable again clears it. Use `dead` and `hide` as in C to show freed storage and dangling pointers in "what would happen if this were allowed" traces.
- An arrow from a reference (a type starting with `&`) is dashed; any other pointer is solid. Say so in the caption the first time: solid arrows own, dashed arrows borrow.
- **`{ borrows: { title, code, spans, marks?, caption? } }`** draws numbered code with one vertical bar per variable or reference, covering the lines on which it is in use. Each span is `{ name, kind, from, to }` with line numbers; `kind` is `'owner'`, `'shared'`, `'mut'` or `'moved'`. `marks: [{ line, label, ok? }]` highlights a line and lists the label under the figure: red for a conflict, green with `ok: true`. The figure is drawn from what the lesson says, not from the compiler, so put it beside a run cell that proves the claim.
- The `bits` widget uses Rust's type names on a Rust page. `pointerLab`, `structLayout` and `cdecl` are about C.

**One more callout.** `{ fromC: … }` renders as "If you took the C course". It is for a direct parallel with a lesson of `c-intro`, and the course must make sense without it.

**Commands.**

```bash
node tools/verify.cjs rust-intro --only ownership            # one lesson, by a part of its id
node tools/verify.cjs rust-intro --only ownership --record   # and record its failing cells' output
node tools/verify.cjs rust-intro --record                    # every lesson; drops entries no cell uses
node tools/verify.cjs rust-intro --live --only ownership     # one cell and one solution, sent to the real Playground
node tools/rust-local.cjs                                    # the stand-in by itself, for trying a page offline
```

`--probe` works as for C. `--native` does nothing for Rust: the normal check already uses the native compiler. Results are cached in `node_modules/.cache/rust-playground`, so an unchanged program costs nothing on the next check.

## Python courses

A compiler course whose `<body>` has `data-language="python"` runs Python in the page. `courses/gherkin-intro` is the example. Everything in the C sections applies, with these differences.

**How code runs.** The page loads `engine/python/driver.js` and `runtime.js`. Pyodide 314 (CPython 3.14 compiled to WebAssembly) starts in a Web Worker with behave 1.3.3 and the reference Gherkin parser (`gherkin-official` 43) installed; pytest 9 and pytest-bdd 9 load on first use. Nothing leaves the browser. Pyodide and the wheels are packed into `engine/python/pyodide/core.js` and `pytest.js` by `tools/python-bundle.mjs`, which pins every download by digest, so the page also works from disk. The first Run takes about two seconds while Python starts; later runs take tens of milliseconds. A run is stopped after 20 seconds.

Everything runs in one interpreter, so `engine/python/fm.py` resets what a fresh process would have before every behave run: behave's step registry and matchers, the modules loaded from the work directory, the environment and the import caches. Without it a second run reuses the first run's step functions. The checks run each lesson's first solution again at the end of the lesson and fail if its result changed.

**Files and projects.** A program is a **file bundle**: one string holding several files, each after a line `=== path ===`. `=== path (read-only) ===` marks a file the learner can read but not edit; the editor shows each file as a tab. A string with no first marker line is one file, named by the block's `name` (cells, questions) or `file` (challenges), defaulting to `features/example.feature`. The highlighter picks Gherkin, Python or TOML by file extension.

Every run starts from a **project**: files the course keeps in `projects/`, such as the system under test and its step definitions. `projects/projects.json` names each project and the folders it merges; `node tools/python-projects.mjs <id>` packs them into `lessons/00-projects.js`, and the check fails if that file is out of date. A cell or challenge chooses one with `project: 'name'` (default `'default'`, `false` for none). The learner's files are written over the project's.

**Lesson files** write Gherkin and Python with ``const g = String.raw;`` and ``g`…` ``, so backslashes stay as written. Avoid `${` inside a template.

**Run cells.** A cell runs a **command** on its files:

| Field | Meaning |
| --- | --- |
| `command` | `'behave'` (default): behave on `features/`; `'pickles'`, `'ast'` or `'tokens'`: what the reference parser makes of the file at `path` (default: the cell's first file); `'python'`: run `path` (default `main.py`) as a script; `'pytest'`. |
| `args` | Extra command-line arguments, such as `['--tags', '@r2']` or `['--dry-run']`. |
| `format` | behave's formatter: `'plain'` (default), `'pretty'`, `'progress'`, `'steps.catalog'`…, or two short views for questions: `'summary'` (the count lines) and `'scenarios'` (only the line counting scenarios). |
| `project` | The project the cell's files are added to. |

behave's own first line, `USING RUNNER: behave.runner:Runner`, and its `Took …` line are not shown; a lesson should say so once. A cell must exit 0 with no stderr and print exactly `expect`, unless it says otherwise: `exits: 1` for a run behave reports as failed, or `fails: 'ParserError'` (a phrase from the message) for files that do not parse or load. Those cells' output is recorded in `lessons/recorded.js` by `node tools/verify.cjs <id> --record` and shown before Run is pressed. Python output does not vary, so the check fails if a recorded output changes.

**Questions.** A `predict` question runs its `code` with the same fields as a cell (`name`, `project`, `command`, `format`, `args`) and compares stdout with `answer`. Use `format: 'scenarios'` or `'summary'` to ask about a count line rather than a whole report. `exits: 1` allows a run that behave reports as failed.

**Challenges.**

- The learner's source (`starter`, `solution`) is a single file named by `file`, or a bundle. Read-only files in the bundle always come from `starter`, whatever an old draft holds, so tests can rely on them.
- The console shows a run of the learner's files with the challenge's `command`, `args` and `format` (as on a cell; `command: 'none'` shows nothing).
- A test `body` is Python, run as the body of a function. A failed `assert` fails the test with its message, so give every assertion a message that tells the learner what to change. Another exception fails it with its type, message and the line of the learner's file it came from.
- Tests can use `engine/python/fm.py`: `behave(*args, setup=, env=)` returns a `Run` (`.ok`, `.passed`, `.failed`, `.errored`, `.undefined`, `.scenarios` with each scenario's `.status`, `.tags` and `.steps`, `.why()` for a failure message, `.stage`); `pickles(path)`, `document(path)` and `parse_error(path)` use the reference parser; `read(path)`. A project's `testPrelude` runs first in every test program, so a course can add its own helpers; `gherkin-intro`'s are in `projects/checks/checks.py` (faulty systems, `must_run`, `must_catch`, `must_have_same_pickles`, `scenarios`, `steps`, `rules`, `banned`).
- `forbid: ['sleep']` lists names the learner's editable Python files may not use (comments and strings are ignored).
- The starter must load and fail at least one test. The solution must pass every test with nothing on stderr; its console output (the run of the files) is expected.

**Commands.**

```bash
node tools/verify.cjs gherkin-intro --only scenario-outlines            # one lesson
node tools/verify.cjs gherkin-intro --only scenario-outlines --record   # and record its failing cells' output
node tools/python-projects.mjs gherkin-intro                            # after editing projects/
node tools/python-bundle.mjs --fm                                       # after editing engine/python/fm.py
node tools/python-bundle.mjs                                            # after changing a pinned version
```

## What the verifier enforces

`npm run check -- <id>` fails on any of these.

**Settings, for every course.** `course.json` has a `title` and a `publish` list that includes `index.html`, and every published path exists. The body's `data-mode` is `compiler` or `lab` and it has a `data-storage-key`. The page loads the engine modules its mode needs, and a lab course doesn't load the compiler. Every local `src` or `href` exists. In `wrangler.jsonc`, the Worker name equals the folder, the assets directory is `../../dist/<id>`, and there is exactly one custom domain, which matches the canonical URL and `og:url`. No two courses share a storage key or domain. Cross-course links have a `data-published-href` that matches the target course's URL.

**Text.** Prose has no control characters (usually an unescaped `\n` in a non-raw string), balanced backticks and balanced `**`.

**Lessons.** Ids are unique. Each lesson has a `title`, `category`, `summary`, `minutes`, `topics`, sections, takeaways, questions and at least one challenge or lab.

**Questions.** A single-choice question has exactly one right option and a `why` on every option. A multi question is neither all right nor all wrong. A predict question has `code`, `answer` and `explain`, and its program prints `answer`.

**Run cells.** Each compiles and exits 0, prints exactly `expect`, and warns only when marked `warns`.

**Challenges.** Ids are unique, the level is valid, there are hints and at least three tests, and the starter differs from the solution. The solution passes every test with no output or warnings. The starter compiles cleanly, unless `broken` or `starterWarns` says otherwise, and fails at least one test. With `--native`, the same holds under the system clang with ASan and UBSan.

**Labs.** Each lesson has exactly one lab, with a prompt, at least one check, and a label on every note.

**In the browser.** Every lesson and tab renders without an uncaught exception, and compiler courses also step through every trace to its end. No page is wider than the window: compiler courses are checked at desktop width, lab courses at 390 px. Relative links resolve. No request goes to another origin. A lab course's walk-through answers every question, ticks every check, reloads, and reaches 100%.
