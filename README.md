# C / Field Manual courses

Interactive field manuals for programming and product teams. Each course is a static site on its own Cloudflare Worker and subdomain. The programming courses share a lesson engine and also open straight from disk (`file://`). The Agile courses use Astro and have their own local development commands.

Browse the [course catalog](https://courses.bitshield.dev/) for live courses and courses in development. The [catalog project](catalog/README.md) is a separate Astro site.

| Course | Mode | Live | Local |
| --- | --- | --- | --- |
| [C / Field Manual](courses/c-intro/README.md): C17 for programmers who know Python, PHP or TypeScript. 20 lessons with questions and graded challenges. | compiler | https://c-intro.courses.bitshield.dev | [index.html](courses/c-intro/index.html) |
| [Anatomy of a Neovim save](courses/c-inotify/README.md): systems project 01. Build an inotify monitor in C on NixOS and use it to find out what `:w` does. | lab | https://c-inotify.courses.bitshield.dev | [index.html](courses/c-inotify/index.html) |
| [Rust / Field Manual](courses/rust-intro/README.md): Rust for programmers who know Python, PHP or TypeScript. 24 lessons on ownership, borrowing and the rest of the language, with questions and graded challenges. | compiler (Rust) | https://rust-intro.courses.bitshield.dev | [index.html](courses/rust-intro/index.html) |
| [Gherkin / Field Manual](courses/gherkin-intro/README.md): the Gherkin language and behaviour-driven development, for engineers who know Python. 25 lessons with questions and graded challenges; behave and the reference Gherkin parser run in the browser. | compiler (Python) | https://gherkin-intro.courses.bitshield.dev | [index.html](courses/gherkin-intro/index.html) |
| [Lean / Field Manual](courses/lean-intro/README.md): proving programs correct in Lean 4, for programmers who know Python. 16 lessons, each with a lab that Lean itself checks. | lab | https://lean-intro.courses.bitshield.dev | [index.html](courses/lean-intro/index.html) |
| [Introduction to Algebra with Lean](courses/lean-intro-algebra/README.md) uses Lean and Mathlib to teach algebra from exact arithmetic through the quadratic formula. Its 44 lessons include 220 questions and 44 in-page labs. [Full syllabus](docs/lean-intro-algebra-plan.md) | lab | https://lean-intro-algebra.courses.bitshield.dev | [index.html](courses/lean-intro-algebra/index.html) |
| [Story Atlas](courses/agile-better-stories/README.md) is an interactive field guide to 50 ideas for writing, discussing and splitting user stories. | Astro field guide | https://agile-better-stories.courses.bitshield.dev | [Local setup](courses/agile-better-stories/README.md) |
| [User Story Mapping](courses/agile-user-story-mapping/README.md) takes a team from a one-line request to a story map, a first release and a build plan in nine lessons, with a cheat sheet and a team workshop. | Astro short course | https://agile-user-mapping-stories.courses.bitshield.dev | [Local setup](courses/agile-user-story-mapping/README.md#local-development) |

A course using the shared lesson engine is in one of two **modes**, set by `data-mode` on its page's `<body>`:

- **compiler**: C compiles and runs in the browser with a bundled WebAssembly Clang. Lessons have runnable cells, predict-the-output questions and challenges graded by tests. A compiler course with `data-language="rust"` on `<body>` teaches Rust instead: its code runs through the Rust Playground, and the checks use the `rustc` on this machine. One with `data-language="python"` runs Python in the page with Pyodide, with behave and the reference Gherkin parser installed.
- **lab**: each lesson includes instructions, a checklist and a notebook saved in the browser. **Linux lab** records work done on Linux. The two Lean courses provide a workspace with the lab already open, a checker and a reference solution.

## Layout

```
courses/<id>/          one folder per course; <id> is also its Worker name and subdomain
  index.html           the page: loads its lessons, then the engine from ../../engine/
  lessons/NN-*.js      one script per part, each pushing lessons onto window.C_LESSONS
  course.json          title, summary, search metadata and the files the build publishes
  wrangler.jsonc       the Worker and its custom domain
  checks.cjs           optional browser checks that only this course needs
  README.md            notes and deployment history (not published)
  lab/ …               anything else the course publishes, listed in course.json
engine/                the shared lesson engine; each course publishes the modules it loads
  core/                page logic, markup helpers, figures and styles (every course)
  compiler/            in-browser C compiler and challenge test driver (compiler courses)
  rust/                Rust Playground client and challenge test driver (Rust compiler courses)
  python/              Pyodide in a worker, behave, and the challenge test driver (Python compiler courses)
  lab/                 notebook and checklist (lab courses)
  lean/                client and editor for the Lean checking service (Lean lab courses)
  math/                typeset formulas with KaTeX, for pages that load it (lean-intro-algebra)
public/                404 page, headers, health check and robots.txt, copied into every course
tools/
  courses.cjs          finds courses and checks their settings agree
  new-course.mjs       creates a course folder with a sample lesson that passes the checks
  verify.cjs           checks courses in headless Chrome
  rust-local.cjs       stands in for the Rust Playground during checks, using the local rustc
  lean-local.cjs       stands in for the Lean checking service during checks, using the local Lean
  python-bundle.mjs    packs Pyodide and pinned wheels into engine/python/pyodide/, and fm.py into fm.js
  python-projects.mjs  packs a Python course's projects/ into its lessons/00-projects.js
  build.mjs            publishes lesson pages and assets into dist/<id>/
  cloudflare.mjs       runs Wrangler for one course: preview, dry run or deploy
  templates/           the sample lessons new-course.mjs starts from
  lean/                lab generator, output filler and shared checks for Lean courses
services/
  lean-check/          the hosted Lean checking service: its own package, deployed on its own
docs/                  deployment guide, and the Lean checking service's interface
dist/<id>/             build output (not committed)
```

The build rewrites `../../engine/` to `engine/` and points cross-course links at their published addresses, so each course deploys on its own. `tools/courses.cjs` stops the build and the checks if two courses share a Worker, domain or storage key. It also stops them if a page loads a missing file or a cross-course link goes to the wrong address.

**Check** sends the lab to the [Lean checking service](docs/lean-check-api.md). The panel shows the result for the current line. **All messages** opens the full report. **Show goals** sends a separate copy to inspect proof steps and the expected types of holes. Moving the cursor needs no further requests. `services/lean-check/` is the [hosted service](services/lean-check/README.md), and the commands below do not touch it.

## Commands

Commands that take a course take its id after `--`. `check` and `build` without one cover every course.

```bash
npm run check                          # every course; needs Google Chrome
npm run check -- c-inotify             # one course
node tools/verify.cjs c-intro --native # also build each program with the system clang under ASan and UBSan
npm run build -- c-intro               # dist/c-intro/
npm run preview -- c-intro             # served by Wrangler on http://localhost:8787
npm run preview -- c-intro --ip 0.0.0.0 --port 8788  # the same, reachable from other devices on the LAN
npm run deploy:dry-run -- c-intro      # validate the upload; publishes nothing
npm run deploy -- c-intro              # publish (see docs/deploy-cloudflare.md)
```

## Adding a course

```bash
npm run new-course -- c-sockets --mode lab --title "Talking over sockets" --summary "One sentence for search results."
npm run check -- c-sockets
```

This creates `courses/c-sockets/` with one sample lesson that already passes the checks. Replace that lesson with real ones. Claude Code has a project skill for the whole process, from planning the lessons to the first deploy: [.claude/skills/create-course](.claude/skills/create-course/SKILL.md).

## Search and analytics

[Open the nine GA4 reports and sitemaps](docs/search-and-analytics.md). The shared engine publishes a readable HTML page per lesson and supports previous bookmarks. Google Analytics loads on the production domains after a visitor opts in.

Run `node tools/check-sites.mjs` after building the courses and the three Astro sites. Add `--live` to verify the public sites after a release.

## Deploying

See [docs/deploy-cloudflare.md](docs/deploy-cloudflare.md).
