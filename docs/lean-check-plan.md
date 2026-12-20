# Lean checking service: build plan

This plan adds in-page Lean checking to the two Lean courses. A learner edits a lab file in the
course page and presses Check; the page sends the file to a service we host, which runs Lean 4.36.0
on it and returns Lean's messages.

It is written for a coding agent to follow from top to bottom.

## How to use this plan

- Work through the phases in order. Each step says which file to create or change and what goes in it.
- Build straight through. Do not stop to ask the user to try something, and do not add a testing
  or review step between phases. Testing is a separate phase that the user runs after everything
  is built. You may run a command to see your own code work, but no step depends on it.
- Where a step gives code, use it as written unless it does not fit the file around it. Where a
  step gives a description, follow the existing file it names as the model.
- Do not publish the course sites (`npm run deploy -- <course>`). Phase 7 deploys the new service
  only. The course pages go live after the testing phase.
- Section "Facts already established" lists things that were measured or run while this plan was
  written. Treat them as settled and do not re-derive them.
- Section "Left for the testing phase" lists the open questions. Do not try to settle them.
- The Cloudflare Containers API changed during 2026. Phase 6 names the documentation pages to read
  first. If those pages disagree with code in this plan, the pages win.

## Parameters

| Name | Value | Meaning |
| --- | --- | --- |
| `REPO` | `/Users/danballance/Code/c/tutorial` | The Courses repository (`bitshielddev/courses` on GitHub). Everything in this plan is built here. |
| `SERVICE_DIR` | `REPO/services/lean-check` | A new folder for the hosted service, with its own `package.json`. |
| `SERVICE_HOST` | `lean-check.bitshield.dev` | The public hostname of the service. |
| `SERVICE_URL` | `https://lean-check.bitshield.dev` | What the course pages call. |
| Profiles | `lean-intro`, `lean-intro-algebra` | One per Lean course; a profile id is the course's folder name. |

If the user gives different values, replace them everywhere.

## What gets built

| Piece | Where | Purpose |
| --- | --- | --- |
| The contract | `REPO/docs/lean-check-api.md` | The HTTP interface every implementation of the service offers. The page knows nothing else about the service. |
| Stand-in | `REPO/tools/lean-local.cjs` | Implements the contract on this machine with the local Lean, for development and for `npm run check`. Modelled on `tools/rust-local.cjs`. |
| Runtime | `REPO/engine/lean/runtime.js` | The page's client for the contract: `window.CLean`. |
| Workspace | `REPO/engine/lean/workspace.js`, `lean.css` | An editor, a Check button and a message list in each lab tab. |
| Check server | `SERVICE_DIR/container/` | Implements the contract's checking inside a container image: runs `lean` in a sandbox. One image per profile. |
| Worker | `SERVICE_DIR/src/` | The public front on Cloudflare: origin check, validation, rate limit, cache, and a Durable Object that starts the container, wakes it and puts it to sleep. |

A page reaches the service only through the contract. Replacing Cloudflare with another host later
means writing another implementation of the contract; nothing in the course pages changes except
one URL.

## Facts already established

These were run on the user's Mac (Apple silicon, Docker 29 with a Linux arm64 engine) on
2026-12-18. Linux results come from a privileged Docker container, not from Cloudflare.

Lean and Lake

1. Both courses pin `leanprover/lean4:v4.36.0` in `courses/<id>/lean/lean-toolchain`.
   `lean-intro-algebra` also requires Mathlib `v4.36.0` and sets four `[leanOptions]` in
   `lean/lakefile.toml`.
2. `lake lean /any/path/Lab.lean -- --json`, run with the course's `lean/` folder as the working
   directory, checks a file that lives outside the project and applies the project's options. It
   writes one JSON object per line to stdout and exits 0, or 1 when there is an error message. It
   left the repository's working tree unchanged.
3. A message line looks like this (pretty-printed here):

   ```json
   {"caption":"","data":"unsolved goals\n⊢ False","endPos":{"column":10,"line":14},
    "fileName":"/tmp/x/Lab.lean","isSilent":false,"keepFullRange":false,
    "kind":"Tactic.unsolvedGoals","pos":{"column":25,"line":13},"severity":"error"}
   ```

   `severity` is `error`, `warning` or `information`. Lines count from 1 and columns from 0. A
   hole reports `"kind":"hasSorry"` with the text ``declaration uses `sorry` ``.
4. Plain `lean` does not read `lakefile.toml`. Given the options as flags
   (`-Dpp.unicode.fun=true -DrelaxedAutoImplicit=false -Dweak.linter.mathlibStandardSet=true -DmaxSynthPendingDepth=3`)
   and `LEAN_PATH`, it prints the same messages as `lake lean`.
5. All 88 published algebra lab files (starters and solutions) begin with exactly these three lines:
   `module`, an empty line, `public import Mathlib`.
6. Never pass Lean's `-M`/`--memory` flag. `-M 2048` makes Lean abort on a Mathlib file with
   `memory_exception` (exit 134), because the limit counts mapped library files.
7. A fresh `lean` process checks a core lab in 0.2 to 0.9 s. A Mathlib lab takes about 5.5 s once
   the library files are in the operating system's file cache, and 17 to 25 s when they are not.

The header snapshot (experimental Lean flags)

8. `lean <options> --incr-header-save=/path/header.snap Header.lean` saves the state after the
   imports. It took 9 to 30 s and about 4.2 GB of memory for `public import Mathlib`.
9. It writes two files: `header.snap` (about 221 MB) and `header.snap.deps` (about 5 MB). Both
   must be kept together. The `.deps` file lists the absolute paths of every imported module's
   `.olean`, `.olean.private`, `.olean.server`, `.ir` and `.ir.sig` files, so the toolchain and the
   packages must sit at the same absolute paths when the snapshot is used as when it was made. It
   does not list `.ilean` or `.c` files.
10. `lean <options> --json --incr-load=/path/header.snap Lab.lean` then checks a Mathlib lab in
    about 1.4 s on the Mac, with byte-identical messages. A file whose header differs is still
    checked correctly, without the speed-up.
11. The options are stored in the snapshot. Save it with the profile's options, or messages print
    differently (`fun x => …` instead of `fun x ↦ …`).

The sandbox

12. nsjail is not packaged in Debian bookworm or trixie. Tag `3.6` builds from source on
    `debian:bookworm-slim` with the packages listed in step 5.3, and needs `libprotobuf32` and
    `libnl-route-3-200` at run time.
13. The nsjail command in step 5.6 was run as root in a privileged container. Inside it Lean 4.36.0
    checked core labs (including lab 13, which uses `bv_decide`) and a Mathlib file with the
    snapshot. The process ran as uid 65534 with no capabilities, could write only to `/tmp`, saw
    only the directories mounted for it, and could not see another job's folder.
14. nsjail passes the child's exit code through. It exits 137 when its time limit kills the child,
    and 255 when it cannot set the jail up.
15. In an ordinary (unprivileged) Docker container the same command exits 255. That is the
    situation under `wrangler dev` on this Mac, so the check server needs the fallback in step 5.7.
16. A jailed Mathlib check used about 9.7 GB of virtual address space and 8 threads, so an
    address-space limit must be left unlimited (`--rlimit_as inf`).
17. The `elan` installer does not download a toolchain. `elan toolchain install <name>` does.

The repository

18. Lab courses render the lab tab in `engine/lab/notebook.js` (`window.CLocalLab.render`). Lean
    courses are lab courses: `<body data-mode="lab" data-language="lean">`.
19. `tools/verify.cjs` opens each course from `file://` in headless Chrome and fails a course that
    requests any other origin, except a stand-in it started itself. It fails a lab course that
    defines `window.CCompiler` or `window.CTestDriver`, or whose lab tab contains an element
    matching `.run-cell, .challenge-workspace .editor-input`, or that overflows a 320 px viewport.
20. `tools/lean/checks.cjs` fails if `courses/<id>/lab/` differs from what `tools/lean/labs.cjs`
    generates.
21. `tools/course-pages.mjs` rewrites script paths for the published lesson pages. It handles
    `../../engine/` and `lessons/` only.

---

## Phase 1: the contract

### 1.1 Write `REPO/docs/lean-check-api.md`

Create the file with the following content. Later phases refer to it as "the contract".

````markdown
# The Lean checking service

Lean lab courses can check a learner's file from the page. The page sends the file to a checking
service and shows the messages Lean reports. This document is the whole interface between the page
and the service. `engine/lean/runtime.js` is the client. `tools/lean-local.cjs` implements the
service on this machine; `services/lean-check/` is the hosted implementation.

## Addresses

A service has a base address with no trailing slash, such as `https://lean-check.bitshield.dev`.
All bodies are JSON in UTF-8.

## Profiles

A profile names one Lean setup: a toolchain, its packages and its options. A profile id is the id
of the course it serves.

| Profile | Lean | Packages | Required first lines |
| --- | --- | --- | --- |
| `lean-intro` | 4.36.0 | none | none |
| `lean-intro-algebra` | 4.36.0 | Mathlib v4.36.0 | `module`, an empty line, `public import Mathlib` |

A profile with required first lines accepts only files that begin with exactly those lines.

## GET /v1/status?profile=<id>

Reports whether the profile can check a file now. It never starts anything.

    200 { "profile": "lean-intro", "state": "ready" }

`state` is `asleep` (nothing is running), `starting`, `ready`, or `unavailable` (it failed to
start; try again in a few minutes).

## POST /v1/warm

    request   { "profile": "lean-intro" }
    200       { "profile": "lean-intro", "state": "starting" }

Starts the profile if it is asleep and answers at once. `state` is as for status, after the call.
Calling it when the profile is ready keeps it awake.

## POST /v1/check

    request   { "profile": "lean-intro", "source": "theorem t : 1 + 1 = 2 := by\n  sorry\n" }

    200       {
                "profile": "lean-intro",
                "exitCode": 0,
                "timedOut": false,
                "truncated": false,
                "messages": [
                  { "severity": "warning", "line": 1, "column": 8, "endLine": 1, "endColumn": 9,
                    "kind": "hasSorry", "text": "declaration uses `sorry`" }
                ],
                "output": "",
                "elapsedMs": 412
              }

- `messages` are Lean's own, in the order Lean reported them. `severity` is `error`, `warning` or
  `information`. `line` counts from 1 and `column` from 0, as Lean counts them. `endLine` and
  `endColumn` may be null. `kind` is Lean's message kind and may be empty. `text` is the message.
- `output` is anything else Lean wrote.
- `exitCode` is Lean's exit status: 0 when no message is an error, 1 when one is.
- A check that ran past the time limit answers 200 with `timedOut: true` and `exitCode: 124`.
- `truncated` is true when messages or output were cut to fit the limits.
- A file that lacks its profile's required first lines answers 200 with `exitCode: 1` and one
  error message of kind `checker.header` at line 1.
- No message contains a path on the server.

## Errors

Every other answer has a status of 400 or above and this body:

    { "error": { "code": "starting", "message": "Lean is starting." } }

| Status | `code` | Meaning |
| --- | --- | --- |
| 400 | `bad_request` | The body is not the JSON described above. |
| 400 | `unknown_profile` | No such profile. |
| 403 | `forbidden_origin` | The page's origin may not use this service. |
| 404 | `not_found` | No such endpoint. |
| 413 | `too_large` | The source is over the limit. |
| 429 | `rate_limited` | Too many requests. `Retry-After` says when to try again. |
| 503 | `starting` | The profile is starting. Ask again in two seconds. |
| 503 | `busy` | Too many checks are queued. Ask again in two seconds. |
| 503 | `unavailable` | The profile failed to start. |
| 500 | `internal` | The service failed. |

## Limits

| Limit | Value |
| --- | --- |
| Source | 131072 bytes of UTF-8 |
| Messages in one answer | 200 |
| Text of one message, and `output` | 16384 characters each |
| Time for one check | set by the profile; 60 seconds at most |

## Browsers

A service answers `OPTIONS` preflights and sends `Access-Control-Allow-Origin` for the origins it
serves, allowing the methods `GET, POST, OPTIONS` and the header `content-type`.
````

---

## Phase 2: the stand-in

### 2.1 Create `REPO/tools/lean-local.cjs`

Read `tools/rust-local.cjs` first. The new file has the same shape and the same safety rules:
it listens on `127.0.0.1` only, its address contains a random key, it answers
`Access-Control-Allow-Origin: *` with `Access-Control-Allow-Private-Network: true`, it caches
results on disk, and it exports `start()`. It implements the contract from phase 1.

Requirements:

1. **Header comment.** Explain, as `rust-local.cjs` does: what it stands in for, how to run it
   alone (`node tools/lean-local.cjs`), that it runs whatever it is sent, and where it caches
   (`node_modules/.cache/lean-check`).
2. **Profiles.** A profile is any folder `courses/<id>/` that contains `lean/lean-toolchain`. Its
   Lean project is `courses/<id>/lean`. A profile requires first lines when its
   `lean/lakefile.toml` contains `name = "mathlib"`; the required text is
   `'module\n\npublic import Mathlib\n'`.
3. **Environment.** Take `env` from `tools/lean/run.cjs` (it adds `~/.elan/bin` to `PATH`).
4. **Version.** `spawnSync('lake', ['env', 'lean', '--version'], { cwd: <a profile's lean dir>, env, encoding: 'utf8' })`.
   If it fails, throw `Lean was not found. Install it from https://lean-lang.org/install/`.
5. **One check.** Given `{ profile, source }`:
   - Replace `\r\n` with `\n` in the source.
   - If the profile requires first lines and the source does not start with them, return the
     `checker.header` result from the contract without running Lean. Message text:
     `This checker needs the file to keep the first three lines of the lab file:\n\nmodule\n\npublic import Mathlib`.
   - Make a folder with `fs.mkdtempSync(path.join(os.tmpdir(), 'fm-lean-'))` and write the source
     to `Lab.lean` inside it. Always use that file name.
   - Run `lake lean <that file> -- --json` with `cwd` set to the profile's `lean` folder, using
     `spawn(..., { cwd, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] })`.
   - Stop it after 180 seconds with `process.kill(-child.pid, 'SIGKILL')`. `lake` starts `lean`
     as a child, so the whole process group must be killed; that is what `detached: true` and the
     negative pid are for. A stopped check returns `timedOut: true`, `exitCode: 124` and no
     messages.
   - Keep at most 1 MiB of stdout and 64 KiB of stderr.
   - Turn the output into messages with `readLeanOutput` (step 2.2), then apply the limits from the
     contract and set `truncated`.
   - Remove the folder in a `finally` block.
6. **Scrubbing.** `scrub` replaces every occurrence of the temporary folder's path followed by
   `/` with the empty string, in message text and in `output`.
7. **Cache.** The key is the SHA-256 of the Lean version string, the profile id, the text of the
   profile's `lakefile.toml` and `lake-manifest.json`, and the source, joined with `\0`. Store
   the result as JSON, written to a temporary name and renamed, exactly as `rust-local.cjs` does.
   Do not cache a result with `timedOut: true`. Share one in-flight promise per key, as
   `rust-local.cjs` does with its `pending` map.
8. **Concurrency.** Copy `limited()` from `rust-local.cjs` with
   `slots = Math.max(1, Math.min(4, os.cpus().length - 2))`. A Mathlib check maps several
   gigabytes.
9. **Routes.** With `key` the random hex string, and after answering `OPTIONS` with 200:
   - `GET /<key>/v1/status?profile=<id>` → `{ profile, state: 'ready' }`
   - `POST /<key>/v1/warm` → `{ profile, state: 'ready' }`
   - `POST /<key>/v1/check` → the result, or an error from the contract (`bad_request`,
     `unknown_profile`, `too_large`, `internal`)
   - anything else → 404 `not_found`

   Parse the address with `new URL(request.url, 'http://127.0.0.1')`. Refuse request bodies over
   1 MiB as `rust-local.cjs` does.
10. **Exports.** `module.exports = { start, check, version }`. `start({ port = 0 } = {})` resolves
    to `{ url, version, close }` exactly like the Rust stand-in, where `url` is
    `http://127.0.0.1:<port>/<key>`. When run directly, print the version, the address and
    `Press Ctrl+C to stop.`

### 2.2 The output reader

Put this function in `lean-local.cjs`. The check server in phase 5 uses the same text.

```js
// Turns what Lean wrote with --json into the contract's messages. `scrub` removes server paths.
function readLeanOutput(stdout, stderr, scrub) {
  const messages = [];
  const other = [];
  for (const line of stdout.split('\n')) {
    if (!line.trim()) continue;
    let item = null;
    try {
      item = JSON.parse(line);
    } catch {
      // Not a message: something a program printed.
    }
    if (item && typeof item === 'object' && typeof item.severity === 'string' && typeof item.data === 'string') {
      messages.push({
        severity: item.severity,
        line: item.pos?.line ?? 1,
        column: item.pos?.column ?? 0,
        endLine: item.endPos?.line ?? null,
        endColumn: item.endPos?.column ?? null,
        kind: typeof item.kind === 'string' ? item.kind : '',
        text: scrub(item.caption ? `${item.caption}:\n${item.data}` : item.data),
      });
    } else {
      other.push(line);
    }
  }
  return { messages, output: scrub([other.join('\n'), stderr.trim()].filter(Boolean).join('\n')) };
}

// Applies the contract's limits. Returns the cut values and whether anything was cut.
function limit({ messages, output }) {
  const cut = text => (text.length > 16384 ? `${text.slice(0, 16384)}\n…` : text);
  const kept = messages.slice(0, 200).map(message => ({ ...message, text: cut(message.text) }));
  const truncated = messages.length > 200 || output.length > 16384 || messages.some(message => message.text.length > 16384);
  return { messages: kept, output: cut(output), truncated };
}
```

---

## Phase 3: the page

All paths in this phase are relative to `REPO`.

### 3.1 Publish the lab starters to the page: `tools/lean/labs.cjs`

The workspace needs each lab's starter text, and a page opened from `file://` cannot fetch it. So
the generator also writes one script that holds every starter.

In `generate(courseDir)`, after the loop that fills `files`, add:

```js
  // Every starter in one script, so the page's Lean workspace can load a lab without fetching it
  // (a page opened from disk cannot fetch).
  const starters = Object.fromEntries(Object.entries(files).filter(([name]) => /^Lab\d\d\.lean$/.test(name)));
  files['starters.js'] = `// Generated by tools/lean/labs.cjs from lean/Labs/. Do not edit.\nwindow.C_LAB_FILES = ${JSON.stringify(starters)};\n`;
```

Add a line about `lab/starters.js` to the comment at the top of the file. Then run:

```bash
node tools/lean/labs.cjs lean-intro
node tools/lean/labs.cjs lean-intro-algebra
```

Each writes `courses/<id>/lab/starters.js`.

### 3.2 Create `engine/lean/runtime.js`

```js
// Checks Lean for lab courses whose <body> has data-lean-profile and names a checking service.
// Nothing is checked in the browser: the file is sent to the service and Lean's messages are read
// back. docs/lean-check-api.md describes the service; tools/lean-local.cjs stands in for it.
(() => {
  'use strict';

  // Milliseconds, except `source` (bytes). `fresh`: how long after the last answer the service is
  // assumed to be awake still.
  const limits = { source: 128 * 1024, request: 30000, patience: 150000, retry: 2000, polls: 90, fresh: 180000 };
  const profile = document.body.dataset.leanProfile || '';
  // tools/verify.cjs sets window.C_LEAN_SERVICE_URL to its local stand-in before the page loads.
  // Otherwise the page names the service with <body data-lean-service="…">. Neither comes from the
  // address bar, so a link cannot send a learner's code somewhere else.
  const endpoint = () => String(globalThis.C_LEAN_SERVICE_URL || document.body.dataset.leanService || '').replace(/\/+$/, '');

  let state = 'idle'; // idle (not asked yet), starting, ready, unavailable
  let lastContact = 0;
  let warming = null;
  let queue = Promise.resolve();
  const listeners = new Set();
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

  function setState(next) {
    if (next === state) return;
    state = next;
    listeners.forEach(listener => listener(state));
  }

  // One request. Resolves to { status, data }. Rejects only when the service cannot be reached.
  async function call(path, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), limits.request);
    try {
      const response = await fetch(endpoint() + path, {
        method: body ? 'POST' : 'GET',
        mode: 'cors',
        referrerPolicy: 'no-referrer',
        ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
        signal: controller.signal,
      });
      let data = {};
      try {
        data = await response.json();
      } catch {
        // A proxy or an outage can answer with something that is not JSON.
      }
      lastContact = Date.now();
      return { status: response.status, data };
    } finally {
      clearTimeout(timer);
    }
  }

  // Asks the service to start and watches until it is ready. Safe to call often: it does nothing
  // while a start is under way or the service answered recently.
  function warm() {
    if (!profile || !endpoint() || warming) return;
    if (state === 'ready' && Date.now() - lastContact < limits.fresh) return;
    warming = (async () => {
      try {
        let { data } = await call('/v1/warm', { profile });
        for (let poll = 0; data.state === 'starting' && poll < limits.polls; poll++) {
          setState('starting');
          await delay(limits.retry);
          ({ data } = await call(`/v1/status?profile=${encodeURIComponent(profile)}`));
        }
        if (['starting', 'ready', 'unavailable'].includes(data.state)) setState(data.state);
      } catch {
        setState('unavailable');
      } finally {
        warming = null;
      }
    })();
  }

  const isHole = message => message.kind === 'hasSorry' || /declaration uses `?sorry`?/.test(message.text);

  // What the page shows for an answer. status: accepted (no error, no hole), incomplete (holes
  // left), rejected (an error) or timeout.
  function summarize(data) {
    const messages = Array.isArray(data.messages) ? data.messages : [];
    const errors = messages.filter(message => message.severity === 'error').length;
    const holes = messages.filter(message => message.severity !== 'error' && isHole(message)).length;
    const warnings = messages.filter(message => message.severity === 'warning' && !isHole(message)).length;
    const status = data.timedOut ? 'timeout' : errors || data.exitCode !== 0 ? 'rejected' : holes ? 'incomplete' : 'accepted';
    return { status, messages, output: String(data.output || ''), counts: { errors, holes, warnings }, truncated: Boolean(data.truncated), exitCode: data.exitCode };
  }

  async function execute(source) {
    if (new TextEncoder().encode(source).length > limits.source) {
      return summarize({ exitCode: 1, messages: [{ severity: 'error', line: 1, column: 0, endLine: null, endColumn: null, kind: 'checker.size', text: 'The editor accepts up to 128 KB of Lean source.' }] });
    }
    const deadline = Date.now() + limits.patience;
    for (;;) {
      let answer;
      try {
        answer = await call('/v1/check', { profile, source });
      } catch {
        setState('unavailable');
        throw new Error('The Lean checker could not be reached. Check your connection and try again.');
      }
      const { status, data } = answer;
      if (status === 200 && Array.isArray(data.messages)) {
        setState('ready');
        return summarize(data);
      }
      const code = data.error?.code;
      if (status === 503 && (code === 'starting' || code === 'busy') && Date.now() < deadline) {
        if (code === 'starting') setState('starting');
        await delay(limits.retry);
        continue;
      }
      if (status === 429) throw new Error('Too many checks in a short time. Wait a minute and try again.');
      if (status === 503) {
        setState('unavailable');
        throw new Error('The Lean checker is not available right now. Try again in a few minutes.');
      }
      throw new Error(data.error?.message || `The Lean checker could not check this file (HTTP ${status}).`);
    }
  }

  globalThis.CLean = Object.freeze({
    profile,
    // True when the page names a profile and a service. Without both, the page shows no workspace.
    get available() { return Boolean(profile && endpoint()); },
    get state() { return state; },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    warm,
    // Resolves to summarize()'s object. Rejects with a message for the learner when the service fails.
    check(source) {
      const result = queue.then(() => execute(source));
      queue = result.catch(() => {});
      return result;
    },
  });

  // Start the service at the first sign that a person is here, so it is ready by their first
  // check. Crawlers load the page without touching it and so start nothing.
  if (profile && endpoint()) {
    const signs = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    const begin = () => {
      signs.forEach(name => removeEventListener(name, begin));
      warm();
    };
    signs.forEach(name => addEventListener(name, begin, { passive: true }));
  }
})();
```

### 3.3 Create `engine/lean/workspace.js`

It defines `window.CLeanWorkspace = { create }`. Use `element`, `button`, `icon` and
`createEditor` from `window.CUI` (see `engine/core/ui.js`), as `engine/lab/notebook.js` does.

`create({ lesson, lab, state, persist })` returns a DOM node, or `null` when there is nothing to
show. It returns `null` unless all of these hold: `window.CLean?.available`; the lab's id matches
`/^lab-(\d\d)-/`; and `window.C_LAB_FILES?.['Lab' + number + '.lean']` is a string. Call that
string `starter` and the file name `file`.

Build this structure. Class names in bold are new; the others exist in `engine/core/styles.css`
and bring their styling with them.

```
section.lean-workspace
  h2.section-title            "Lean workspace"
  p.workspace-note            "Edit <file> here and press Check. Checking sends the file to this
                               course's Lean checker and shows what Lean reports. Nothing needs
                               installing."
  div.code-card.lean-card
    div.code-card-bar
      span.code-filename      icon('code') + <file>
      div.code-card-actions   [Reset] [Download] [Check]
    (the editor's node)
    div.lean-results          (hidden until there is something to show)
      p.runtime-status        role="status"
      ol.lean-messages
        li.lean-message.is-error | .is-warning | .is-information
          button.lean-message-where   "line 14"
          pre.lean-message-text       the message text
      pre.lean-output         the answer's `output`, when not empty
```

Behaviour:

1. **Editor.** `createEditor({ value: state.draft ?? starter, label: 'Edit ' + file, lang: 'lean', minRows: 12, maxRows: 34, onInput, onRun })`.
   `onRun` (Ctrl+Enter or ⌘+Enter) does what the Check button does.
2. **Draft.** On input: if the editor's value equals `starter`, delete `state.draft`; otherwise set
   `state.draft` to it. Then call `persist()`. On input also call `window.CLean.warm()`; it
   ignores calls made while the service is known to be awake, and this keeps the service awake
   for someone who is still working.
3. **Reset** (`button('Reset', 'quiet', …, 'reset')`). Sets the editor to `starter`, deletes
   `state.draft`, clears the results, calls `persist()`. Hidden while the editor equals `starter`
   and there are no results.
4. **Download** (`button('Download', 'quiet', …)`). Saves the editor's text as `<file>` using a
   `Blob`, `URL.createObjectURL`, a temporary `<a download>` element and
   `URL.revokeObjectURL`.
5. **Check** (`button('Check', 'primary', …, 'play')`). Disabled while a check runs; its
   `.button-label` reads `Checking…` meanwhile. It calls `window.CLean.check(editor.value)` and
   remembers the text that was checked.
6. **Status line.** Set the class to `runtime-status is-<state>` using the states the engine
   already styles (`running`, `success`, `warning`, `error`):

   | Situation | State | Text |
   | --- | --- | --- |
   | Checking, service ready | `running` | `Lean is checking the file…` |
   | Checking, `CLean.state` is `starting` | `running` | `Lean is starting. The first check can take up to a minute.` |
   | `accepted` | `success` | `Lean accepted this file: no errors and no holes left.` (append ` It reported N warning(s).` when `counts.warnings` is above 0) |
   | `incomplete` | `warning` | `No errors. N hole(s) left to fill.` |
   | `rejected` | `error` | `Lean reported N error(s).` When there are no error messages: `Lean stopped unexpectedly (exit status X).` |
   | `timeout` | `error` | `Stopped: the check ran past the time limit.` |
   | `check()` rejected | `error` | the error's message |

   When the editor's text differs from the text that was checked, append
   ` (before your latest edit)`, as run cells do in `engine/core/app.js`.
   Subscribe to `window.CLean.subscribe` so the "starting" text appears and disappears while a
   check waits, and unsubscribe when the node is no longer in the document
   (`node.isConnected === false`).
7. **Messages.** One `li` per message, in order. The button's text is `line <line>`. Clicking it
   focuses the editor and puts the cursor at that position: add the lengths of the lines before
   `line` (plus one each for the newline) and `column`, clamp to the text's length, and call
   `editor.input.setSelectionRange(offset, offset)`.
8. **Truncated.** When the result has `truncated: true`, add a last `li` reading
   `Some output was left out because there was too much of it.`
9. **On creation** call `window.CLean.warm()`: opening a lab tab is the clearest sign that a
   check is coming.

Do not use the class names `run-cell` or `challenge-workspace` anywhere in this file
(see fact 19).

### 3.4 Create `engine/lean/lean.css`

Style the new classes only: `lean-workspace`, `lean-card`, `lean-results`, `lean-messages`,
`lean-message` (with `is-error`, `is-warning`, `is-information`), `lean-message-where`,
`lean-message-text`, `lean-output`. Reuse the custom properties and the look of `.console`,
`.console-output` and `.lab-notebook` in `engine/core/styles.css`. Requirements:

- `.lean-message-text` and `.lean-output` use the monospace font, `white-space: pre-wrap` and
  `overflow-wrap: anywhere`, so a long line never widens the page.
- Nothing in the workspace may make the page wider than a 320 px viewport.
- Add this rule so the lab tab becomes one column when a workspace is present:
  `.lesson-layout.is-linux-lab.has-lean-workspace { grid-template-columns: minmax(0, 1fr); }`
- Follow the colours the engine already uses for error, warning and success states, in both
  colour schemes if `styles.css` has two.

### 3.5 Show the workspace: `engine/lab/notebook.js`

In `render`, replace the last line, `stage.append(instructions, notebook);`, with:

```js
    // Courses with a checking service get an editor for the lab file between the two.
    const workspace = window.CLeanWorkspace?.create({ lesson, lab, state, persist });
    if (workspace) stage.classList.add('has-lean-workspace');
    stage.append(instructions, ...(workspace ? [workspace] : []), notebook);
```

Update the comment at the top of the file: with a checking service the lab file can be edited and
checked in the page; without one the work is done on the learner's machine as before.

### 3.6 Load the module in both Lean courses

In `courses/lean-intro/index.html` and `courses/lean-intro-algebra/index.html`:

1. After the last stylesheet link, add
   `<link rel="stylesheet" href="../../engine/lean/lean.css">`.
2. After the last `lessons/…` script, add `<script defer src="lab/starters.js"></script>`.
3. Immediately before `<script defer src="../../engine/lab/notebook.js"></script>`, add:

   ```html
       <script defer src="../../engine/lean/runtime.js"></script>
       <script defer src="../../engine/lean/workspace.js"></script>
   ```
4. On `<body>`, add `data-lean-profile="lean-intro"` or
   `data-lean-profile="lean-intro-algebra"`. Do not add `data-lean-service` yet; step 7.4 does.
   Without it the pages behave exactly as they do today.

### 3.7 Rewrite the new script path for published pages: `tools/course-pages.mjs`

Next to the line `.replaceAll('src="lessons/', 'src="/lessons/')`, add:

```js
    .replaceAll('src="lab/', 'src="/lab/')
```

Published lesson pages live under `/learn/<lesson-id>/`, so a relative `lab/starters.js` would
not resolve there.

### 3.8 Settings rules: `tools/courses.cjs`

In `load`, after `course.legacyStorageKey = …`, add:

```js
  course.leanProfile = body['data-lean-profile'];
  course.leanService = body['data-lean-service'];
```

After the existing `if (course.mode === 'lab' …)` rules, add:

```js
  // engine/lean/ checks a lab file through a checking service (docs/lean-check-api.md).
  if (course.engine.includes('lean') && (course.mode !== 'lab' || course.language !== 'lean')) problem('engine/lean/ is for lab courses with data-language="lean"');
  if (course.engine.includes('lean') && !course.leanProfile) problem('a course that loads engine/lean/ needs data-lean-profile on <body>');
  if (course.leanService && !/^https:\/\/[^/]+$/.test(course.leanService)) problem('data-lean-service must be an https address with no path, such as https://lean-check.bitshield.dev');
```

### 3.9 Use the stand-in in checks: `tools/verify.cjs`

In `verifyCourse`, after the block that starts the Rust stand-in, add:

```js
    if (course.engine.includes('lean')) {
      // The page's Lean runtime sends files to whatever this names, in place of the hosted service.
      standIn = await require('./lean-local.cjs').start();
      await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.C_LEAN_SERVICE_URL = ${JSON.stringify(standIn.url)};` });
      console.log(`Lean runs on this machine: ${standIn.version}.`);
    }
```

The existing `allowed` list and `finally` block already handle any `standIn`. Add two sentences
to the comment at the top of the file, under `lab`: a Lean lab course that loads `engine/lean/`
is pointed at `tools/lean-local.cjs`, a stand-in for the checking service that uses the Lean on
this machine, so checking never calls the hosted service.

### 3.10 Documentation

- `README.md`, section "Layout": add `engine/lean/` (the client and workspace for the Lean
  checking service), `tools/lean-local.cjs` (its local stand-in) and `services/lean-check/` (the
  hosted service, deployed on its own), and link `docs/lean-check-api.md`.
- `courses/lean-intro/README.md` and `courses/lean-intro-algebra/README.md`: in the files table,
  add `lab/starters.js` (generated; every starter in one script for the page's workspace). Under
  the mode line, add that the page can also check a lab file through the checking service named
  by `data-lean-service`, and that `data-lean-profile` names its profile.

---

## Phase 4: the service folder

All paths from here to step 7.3 are relative to `SERVICE_DIR`, and commands run from that folder,
unless a step says otherwise. The service is separate from the courses: it has its own
dependencies, and the repository's `npm run check`, `build` and `deploy` do not touch it.

### 4.1 Initialise

```bash
mkdir -p /Users/danballance/Code/c/tutorial/services/lean-check
cd /Users/danballance/Code/c/tutorial/services/lean-check
npm init -y
npm install --save-dev wrangler@4.164.0 typescript
```

Run `npm init -y` before `npm install`: without a `package.json` in this folder, npm would install
into the repository's root. Do not run `git init`; the folder is part of `REPO`.

`4.164.0` is the Wrangler version the rest of the repository uses. Set `"name": "lean-check"`, `"private": true`,
`"type": "module"` and these scripts in `package.json`:

```json
"scripts": {
  "types": "wrangler types",
  "sync-profiles": "node scripts/sync-profiles.mjs",
  "dev": "wrangler dev",
  "deploy": "wrangler deploy"
}
```

Create `.gitignore`. The repository's root `.gitignore` already covers `node_modules/`,
`.wrangler/`, `.dev.vars*` and `.env`; this one adds what is particular to the service:

```
!.dev.vars.example
worker-configuration.d.ts
```

Create `.dockerignore` (the image build uses `SERVICE_DIR` as its context):

```
.wrangler
node_modules
src
*.md
.dev.vars*
```

### 4.2 Layout

Create this tree over the following steps:

```
wrangler.jsonc
tsconfig.json
.dev.vars.example
README.md
src/
  index.ts             the Worker: origin check, validation, rate limit, cache
  backend.ts           the Durable Object that owns one container
  profiles.ts          which image and instance size each profile uses
container/
  Dockerfile           one image per profile (build argument PROFILE)
  server/
    main.mjs           HTTP server inside the container: /health and /check
    runner.mjs         runs one check and reads Lean's output
    sandbox.mjs        the nsjail command line
profiles/
  lean-intro/
    project/           lean-toolchain, lakefile.toml, lake-manifest.json
    options.txt        Lean -D flags, one per line (empty for this profile)
    settings.json
    Warmup.lean
  lean-intro-algebra/
    project/
    options.txt
    settings.json
    Header.lean        the required first lines; also what the snapshot is made from
    Warmup.lean
scripts/
  sync-profiles.mjs    copies the version pins from the courses
```

### 4.3 Profiles

**`scripts/sync-profiles.mjs`.** Usage: `npm run sync-profiles`, with no arguments. It finds
`REPO` as three folders above the script (`new URL('../../../', import.meta.url)`), so it works from
any working directory. For each profile folder under `profiles/`, where `courses/` is `REPO/courses/`:

- copy `courses/<id>/lean/lean-toolchain` and `courses/<id>/lean/lake-manifest.json` into
  `profiles/<id>/project/` unchanged;
- copy `courses/<id>/lean/lakefile.toml` into `profiles/<id>/project/`, removing every
  `[[lean_lib]]` table (each runs from its `[[lean_lib]]` line up to the next line that starts
  with `[` or the end of the file, including the comment lines directly above it) and replacing
  the `defaultTargets = …` line with `defaultTargets = []`. Keep `name`, `[leanOptions]` and
  `[[require]]` exactly as they are. The package `name` must stay the same because
  `lake-manifest.json` records it;
- write `profiles/<id>/options.txt` from the `[leanOptions]` table: one line per entry, in the
  form `-D<key>=<value>` with the TOML value printed bare (`true`, `false` or a number). For
  `lean-intro-algebra` the result is:

  ```
  -Dpp.unicode.fun=true
  -DrelaxedAutoImplicit=false
  -Dweak.linter.mathlibStandardSet=true
  -DmaxSynthPendingDepth=3
  ```

  A profile with no `[leanOptions]` gets an empty file.

Create the two profile folders, then run `npm run sync-profiles`. The copied files belong in git:
the image build's context is `SERVICE_DIR`, so Docker cannot read `REPO/courses/`.

**`profiles/lean-intro/settings.json`**

```json
{ "limitSeconds": 30, "maxConcurrent": 2, "maxQueued": 16, "threads": 2 }
```

**`profiles/lean-intro-algebra/settings.json`**

```json
{ "limitSeconds": 60, "maxConcurrent": 2, "maxQueued": 16, "threads": 2 }
```

**`profiles/lean-intro-algebra/Header.lean`**: exactly these 30 bytes, ending with one newline:

```lean
module

public import Mathlib
```

**`profiles/lean-intro/Warmup.lean`**

```lean
theorem warmup : 1 + 1 = 2 := rfl
```

**`profiles/lean-intro-algebra/Warmup.lean`**

```lean
module

public import Mathlib

example (x : ℝ) (h : 2 * x = 6) : x = 3 := by
  linarith
```

---

## Phase 5: the container image and the check server

### 5.1 What the image contains

| Path in the image | Contents |
| --- | --- |
| `/opt/lean` | The Lean toolchain named in the profile's `lean-toolchain` (about 3.1 GB). |
| `/srv/profiles/<id>/project` | The profile's Lake project with its downloaded packages in `.lake/` (about 7 GB for Mathlib; nothing for `lean-intro`). |
| `/srv/profiles/<id>/lean-path.txt` | The package library folders, joined with `:`. Empty for `lean-intro`. |
| `/srv/profiles/<id>/header.snap`, `header.snap.deps` | The header snapshot, for a profile with `Header.lean`. |
| `/srv/profiles/<id>/options.txt`, `settings.json`, `Header.lean`, `Warmup.lean` | From `SERVICE_DIR/profiles/<id>/`. |
| `/usr/local/bin/nsjail` | The sandbox. |
| `/srv/server` | The check server. |

The toolchain and the profile must be at the same paths in every build stage, in the final image
and inside the sandbox (fact 9).

### 5.2 Size and build time

The Mathlib image is about 10 GB and the core image about 3.5 GB. Cloudflare limits an image to
the instance's disk: 12 GB for `standard-2`, 16 GB for `standard-3`, 20 GB for `standard-4`.
Building on Apple silicon runs Lean under emulation, because Cloudflare runs `linux/amd64` only:
the snapshot step alone can take several minutes, and Docker needs at least 8 GB of memory.

### 5.3 Create `container/Dockerfile`

```dockerfile
# syntax=docker/dockerfile:1
# One image per profile:
#   docker build --platform linux/amd64 --build-arg PROFILE=lean-intro -f container/Dockerfile .
# Cloudflare Containers run linux/amd64 only.

# ---- nsjail, built from source: Debian does not package it.
FROM --platform=linux/amd64 debian:bookworm-slim AS nsjail
RUN apt-get update && apt-get install -y --no-install-recommends \
      autoconf bison flex gcc g++ git libprotobuf-dev libnl-route-3-dev libtool make pkg-config \
      protobuf-compiler ca-certificates \
 && rm -rf /var/lib/apt/lists/*
RUN git clone --depth 1 --branch 3.6 https://github.com/google/nsjail.git /nsjail \
 && make -C /nsjail -j"$(nproc)"

# ---- Lean, the profile's packages and its header snapshot.
FROM --platform=linux/amd64 debian:bookworm-slim AS lean
ARG PROFILE
ARG SNAPSHOT=1
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates git \
 && rm -rf /var/lib/apt/lists/*
COPY profiles/${PROFILE} /srv/profiles/${PROFILE}
WORKDIR /srv/profiles/${PROFILE}

# elan's installer does not download a toolchain by itself. Install the pinned one, then move it
# to a fixed path so that nothing depends on elan afterwards.
ENV ELAN_HOME=/opt/elan
RUN curl -sSfL https://elan.lean-lang.org/elan-init.sh -o /tmp/elan-init.sh \
 && sh /tmp/elan-init.sh -y --no-modify-path --default-toolchain none \
 && /opt/elan/bin/elan toolchain install "$(cat project/lean-toolchain)" \
 && mv /opt/elan/toolchains/* /opt/lean \
 && rm -rf /opt/elan /tmp/elan-init.sh
ENV PATH=/opt/lean/bin:$PATH

# A profile whose project requires packages downloads them prebuilt (Mathlib's cache).
RUN if grep -q '^\[\[require\]\]' project/lakefile.toml; then cd project && lake exe cache get; fi

# Where Lean finds the packages. Empty when there are none.
RUN ls -d "$PWD"/project/.lake/packages/*/.lake/build/lib/lean 2>/dev/null | paste -sd: - > lean-path.txt

# The state after the required first lines, saved with the profile's options. It writes
# header.snap and header.snap.deps, which name these absolute paths.
RUN if [ "$SNAPSHOT" = "1" ] && [ -f Header.lean ]; then \
      LEAN_PATH="$(cat lean-path.txt):/opt/lean/lib/lean" \
      lean $(cat options.txt) --incr-header-save="$PWD/header.snap" "$PWD/Header.lean"; \
    fi

# Checking a file needs none of these. The snapshot does not name them.
RUN find project -name .git -prune -exec rm -rf {} + \
 && find project -type f \( -name '*.c' -o -name '*.ilean' \) -delete \
 && chmod -R a+rX /srv/profiles /opt/lean

# ---- The image that runs.
FROM --platform=linux/amd64 node:24-bookworm-slim
ARG PROFILE
RUN apt-get update && apt-get install -y --no-install-recommends libprotobuf32 libnl-route-3-200 \
 && rm -rf /var/lib/apt/lists/*
COPY --from=nsjail /nsjail/nsjail /usr/local/bin/nsjail
COPY --from=lean /opt/lean /opt/lean
COPY --from=lean /srv/profiles /srv/profiles
COPY container/server /srv/server
ENV PROFILE=${PROFILE} PORT=8080 NODE_ENV=production
EXPOSE 8080
CMD ["node", "/srv/server/main.mjs"]
```

Do not add a `USER` line: nsjail needs to start as root to create the sandbox without user
namespaces. It then runs Lean as uid 65534 with no capabilities.

### 5.4 Environment of the check server

| Variable | Set by | Meaning |
| --- | --- | --- |
| `PROFILE` | the image | Which profile this container serves. |
| `PORT` | the image | `8080`. Listen on `0.0.0.0`. |
| `SANDBOX_MODE` | the Worker, when it starts the container | `require` (default): refuse to run without the sandbox. `auto`: use the sandbox when it works and run Lean directly when it does not. `auto` is for local development only. |

### 5.5 Create `container/server/runner.mjs`

It exports `createRunner({ profile, sandbox })`, which reads the profile folder once and returns
`{ check(source), settings }`.

Reading the profile (`dir = /srv/profiles/<profile>`):

- `settings` from `settings.json`.
- `options`: the non-empty lines of `options.txt`.
- `header`: the text of `Header.lean` if the file exists, otherwise `null`.
- `leanPath`: the trimmed text of `lean-path.txt`. When it is not empty, the `LEAN_PATH` value is
  `<leanPath>:/opt/lean/lib/lean`. When it is empty, do not set `LEAN_PATH` at all.
- `snapshot`: `dir + '/header.snap'` when both `header.snap` and `header.snap.deps` exist,
  otherwise `null`.

`check(source)`:

1. Replace `\r\n` with `\n`.
2. If `header` is not null and the source does not start with it, return the `checker.header`
   result described in the contract, with the same message text as step 2.1 item 5.
3. Create `/run/lean-jobs/<16 random hex characters>/` with mode `0755` and write the source to
   `Lab.lean` in it with mode `0644`. (`main.mjs` creates `/run/lean-jobs` at start-up.)
4. Build Lean's arguments:
   `[...options, '--json', '-j', String(settings.threads), ...(snapshot ? ['--incr-load=' + snapshot] : []), <file>]`
   where `<file>` is `/work/Lab.lean` in sandbox mode and the real path otherwise.
   Never add `-M` or `--memory` (fact 6).
5. Start the process:
   - sandbox mode: `spawn('/usr/local/bin/nsjail', sandbox.args({ jobDir, limitSeconds, leanPath, leanArgs }))`
   - direct mode: `spawn('/opt/lean/bin/lean', leanArgs, { cwd: jobDir, env: { PATH: '/opt/lean/bin:/usr/bin', HOME: '/tmp', LANG: 'C.UTF-8', ...(leanPath ? { LEAN_PATH } : {}) } })`
   Use `stdio: ['ignore', 'pipe', 'pipe']`. Keep at most 1 MiB of stdout and 64 KiB of stderr.
6. Set a timer for `limitSeconds + 5` seconds that sends `SIGTERM` to the process (nsjail kills
   its child when it receives a fatal signal). In direct mode the timer is `limitSeconds` and
   sends `SIGKILL`.
7. When the process closes, work out the result:
   - the timer fired, or the exit status is 137, or a signal ended it → `timedOut: true`,
     `exitCode: 124`, no messages;
   - sandbox mode and exit status 255 with nothing on stdout → throw an error (the server
     answers 500 `internal`): the jail could not be set up;
   - otherwise → `exitCode` is the exit status, and messages come from `readLeanOutput` and
     `limit` (copy both functions from step 2.2).
   `scrub` replaces `/work/` and the job folder's path followed by `/` with the empty string.
8. Remove the job folder in a `finally` block.
9. Return `{ profile, exitCode, timedOut, truncated, messages, output, elapsedMs }`.

### 5.6 Create `container/server/sandbox.mjs`

It exports `args({ jobDir, limitSeconds, leanPath, leanArgs })`, which returns the nsjail command
line, and `works()`, which tests it.

```js
// The nsjail command line for one check. Lean runs as nobody, with no capabilities and no
// network, sees only the toolchain, this profile and its own job folder (all read-only), and can
// write only to a small /tmp. The paths inside are the same as outside, because the header
// snapshot names absolute paths.
export function args({ jobDir, limitSeconds, leanPath, leanArgs }) {
  const profileDir = `/srv/profiles/${process.env.PROFILE}`;
  return [
    '--mode', 'o', '--really_quiet',
    '--disable_clone_newuser',            // started as root, so no user namespace is needed
    '--user', '65534', '--group', '65534',
    '--hostname', 'lean', '--cwd', '/work',
    '--time_limit', String(limitSeconds),
    '--rlimit_as', 'inf',                  // Lean maps about 10 GB of address space with Mathlib
    '--rlimit_cpu', String(limitSeconds * 4),
    '--rlimit_fsize', '16',                // megabytes
    '--rlimit_nofile', '256',
    '--rlimit_nproc', '512',
    '--rlimit_core', '0',
    '-R', '/usr', '-s', '/usr/lib:/lib', '-s', '/usr/lib64:/lib64', '-s', '/usr/bin:/bin',
    '-R', '/opt/lean',
    '-R', profileDir,
    '-R', `${jobDir}:/work`,
    '-T', '/tmp',
    '-R', '/dev/null', '-R', '/dev/urandom',
    '--env', 'PATH=/opt/lean/bin:/usr/bin', '--env', 'HOME=/tmp', '--env', 'LANG=C.UTF-8',
    ...(leanPath ? ['--env', `LEAN_PATH=${leanPath}`] : []),
    '--', '/opt/lean/bin/lean', ...leanArgs,
  ];
}
```

`works()` creates an empty job folder, runs nsjail with `args({ jobDir, limitSeconds: 10, leanPath: '', leanArgs: ['--version'] })`
using `spawnSync`, removes the folder, and returns true when the exit status is 0.

### 5.7 Create `container/server/main.mjs`

Start-up, in this order:

1. Read `PROFILE`, `PORT` and `SANDBOX_MODE` (default `require`). Create `/run/lean-jobs` with
   mode `0755`.
2. Start the HTTP server straight away, so that `/health` can answer while the rest happens.
3. Decide the sandbox: `sandbox = works()`. If it is false and `SANDBOX_MODE` is `require`, log
   `sandbox unavailable: nsjail could not start a jail` and exit with status 1. If it is false
   and the mode is `auto`, log a warning that checks will run without a sandbox.
4. Create the runner and run one check of `Warmup.lean`'s text. This reads the snapshot and the
   library files into memory, so the first learner does not wait for the disk. If the result has
   an error message or a non-zero exit status, log the result and exit with status 1.
5. Mark the server ready and log one line with the profile, the sandbox mode, whether a snapshot
   is in use and how long start-up took.

Routes:

- `GET /health` → 200 `{ "ready": true, "profile", "sandbox": "nsjail" | "none", "snapshot": true | false }`
  once ready; 503 `{ "ready": false }` before that.
- `POST /check` with body `{ "source": "…" }`:
  - not ready → 503 `starting`;
  - body over 512 KiB, not JSON, or `source` not a string → 400 `bad_request`;
  - `source` over 131072 bytes → 413 `too_large`;
  - more than `settings.maxQueued` checks waiting → 503 `busy`;
  - otherwise run it, at most `settings.maxConcurrent` at once (write a small queue like
    `limited()` in `REPO/tools/rust-local.cjs`), and answer 200 with the result;
  - an exception → 500 `internal`, with the detail logged and not sent.
- anything else → 404 `not_found`.

Error bodies have the contract's shape. Use only Node's built-in modules.

---

## Phase 6: the Worker

### 6.1 Read these pages first

The older `@cloudflare/containers` package and the `default` scheduling policy are deprecated.
This plan uses the current way: `scheduling_policy: "durable_object"` (a public beta) and
`this.ctx.container` inside a Durable Object.

- https://developers.cloudflare.com/containers/get-started/
- https://developers.cloudflare.com/containers/api/durable-object-container/
- https://developers.cloudflare.com/containers/configuration/scheduling-policy/
- https://developers.cloudflare.com/containers/configuration/outbound-traffic/
- https://developers.cloudflare.com/workers/wrangler/configuration/#containers
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/

What those pages said on 2026-12-18:

- `container.start({ image, instance, enableInternet, env })` returns before the container is
  ready. Poll the application's health endpoint with `container.getTcpPort(8080).fetch(…)`.
- `container.running` is true while starting or running.
- `container.setInactivityTimeout(ms)` must be called after `start()`, and again when the Durable
  Object is created anew while the container is still running. `container.monitor()` is the same.
- `enableInternet: false` blocks all outbound traffic from the container.
- A container stopped by inactivity costs nothing until it starts again. Each start gets a fresh
  disk from the image.
- Declare the Durable Object with `exports`, not `migrations`. Do not use both.
- With `durable_object`, a `containers` entry accepts `images`, not `image`, `instance_type` or
  `max_instances`. The instance size is given to `start()`.

### 6.2 Create `wrangler.jsonc`

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "lean-check",
  "main": "src/index.ts",
  // The Workers runtime version. Change it on purpose, not on every deploy.
  "compatibility_date": "2026-12-18",
  "workers_dev": true,
  // The first deploy creates the DNS record and certificate in the bitshield.dev zone.
  "routes": [{ "pattern": "lean-check.bitshield.dev", "custom_domain": true }],
  "observability": { "enabled": true },
  "containers": [
    {
      "class_name": "LeanBackend",
      "scheduling_policy": "durable_object",
      // One image per profile, from one Dockerfile. The build context is this folder.
      "images": {
        "core": { "dockerfile": "./container/Dockerfile", "build_context": ".", "build_vars": { "PROFILE": "lean-intro" } },
        "mathlib": { "dockerfile": "./container/Dockerfile", "build_context": ".", "build_vars": { "PROFILE": "lean-intro-algebra" } }
      }
    }
  ],
  "durable_objects": { "bindings": [{ "name": "LEAN_BACKEND", "class_name": "LeanBackend" }] },
  "exports": { "LeanBackend": { "type": "durable-object", "storage": "sqlite" } },
  // Counted per Cloudflare location and approximate. `period` must be 10 or 60 seconds.
  "ratelimits": [
    { "name": "CHECK_LIMIT", "namespace_id": "2001", "simple": { "limit": 30, "period": 60 } },
    { "name": "WARM_LIMIT", "namespace_id": "2002", "simple": { "limit": 12, "period": 60 } }
  ],
  "vars": {
    // Pages that may call the service. "null" is the origin of a page opened from disk.
    "ALLOWED_ORIGINS": "https://lean-intro.courses.bitshield.dev,https://lean-intro-algebra.courses.bitshield.dev,null",
    // How long a container stays awake after its last request.
    "IDLE_MINUTES": "10",
    // "require": never run a check outside the sandbox. See container/server/main.mjs.
    "SANDBOX_MODE": "require",
    // Part of every cache key. Raise it whenever an image changes, so old answers are not reused.
    "CACHE_EPOCH": "1"
  }
}
```

Each course's `README.md` in `REPO/courses/<id>/` gives the address of its `workers.dev` checking copy.
Add those two origins to `ALLOWED_ORIGINS` as well.

Create `.dev.vars.example`:

```
SANDBOX_MODE=auto
ALLOWED_ORIGINS=http://localhost:8787,http://127.0.0.1:8787,null
```

Create `tsconfig.json` with `"target": "es2022"`, `"module": "es2022"`,
`"moduleResolution": "bundler"`, `"strict": true`, `"noEmit": true`, `"types": []` and
`"include": ["src", "worker-configuration.d.ts"]`. Run `npm run types`; it writes
`worker-configuration.d.ts` with the `Env` type and the runtime's types. Run it again whenever
`wrangler.jsonc` changes.

### 6.3 Create `src/profiles.ts`

```ts
// Which image and instance size serve each profile. The image names are the keys of
// containers[0].images in wrangler.jsonc. Sizes: https://developers.cloudflare.com/containers/platform/limits/
export const PROFILES = {
  // Core Lean: a 3.5 GB image, well under a second of processor time per check.
  "lean-intro": { image: "core", instance: "standard-2" },
  // Mathlib: a 10 GB image and several gigabytes of library files held in memory.
  "lean-intro-algebra": { image: "mathlib", instance: "standard-3" },
} as const;

export type ProfileId = keyof typeof PROFILES;

export const isProfile = (value: unknown): value is ProfileId =>
  typeof value === "string" && Object.hasOwn(PROFILES, value);
```

### 6.4 Create `src/backend.ts`

One Durable Object per profile, addressed by the profile id. It owns that profile's container.

```ts
import { DurableObject } from "cloudflare:workers";
import { PROFILES, isProfile, type ProfileId } from "./profiles";

const PORT = 8080;
// After a failed start, wait this long before trying again, so a broken image is not restarted
// by every visitor.
const COOL_DOWN_MS = 5 * 60 * 1000;

type BackendState = "asleep" | "starting" | "ready" | "unavailable";

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });
const failure = (status: number, code: string, message: string, headers: Record<string, string> = {}) =>
  json(status, { error: { code, message } }, headers);

export class LeanBackend extends DurableObject<Env> {
  // Known only to this object in memory. Cloudflare can create the object again while the
  // container keeps running, so state() asks the container when it does not know.
  private ready = false;
  private starting: Promise<void> | null = null;
  private failedAt = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // The inactivity timeout and monitor() do not carry over to a new object.
    if (ctx.container?.running) ctx.waitUntil(this.attach());
  }

  private get idleMs(): number {
    return Math.max(1, Number(this.env.IDLE_MINUTES) || 10) * 60 * 1000;
  }

  private async attach(): Promise<void> {
    const container = this.ctx.container!;
    await container.setInactivityTimeout(this.idleMs);
    container.monitor().then(
      () => { this.ready = false; },
      (error: unknown) => {
        this.ready = false;
        this.failedAt = Date.now();
        console.error("the Lean container stopped with an error", error);
      },
    );
  }

  private async healthy(): Promise<boolean> {
    try {
      const response = await this.ctx.container!.getTcpPort(PORT).fetch("http://container/health", { signal: AbortSignal.timeout(2000) });
      return response.ok;
    } catch {
      return false;
    }
  }

  private async state(): Promise<BackendState> {
    const container = this.ctx.container;
    if (!container?.running) {
      this.ready = false;
      return Date.now() - this.failedAt < COOL_DOWN_MS ? "unavailable" : "asleep";
    }
    if (!this.ready && await this.healthy()) this.ready = true;
    return this.ready ? "ready" : "starting";
  }

  // Starts the container if it is not running and watches until it answers /health.
  private begin(profile: ProfileId): void {
    if (this.starting) return;
    const container = this.ctx.container!;
    this.starting = (async () => {
      if (!container.running) {
        const { image, instance } = PROFILES[profile];
        container.start({
          image: container.images[image],
          instance,
          enableInternet: false,
          env: { PROFILE: profile, SANDBOX_MODE: this.env.SANDBOX_MODE },
        });
        await this.attach();
      }
      // Up to five minutes: a cold start reads gigabytes of library files.
      for (let attempt = 0; attempt < 600 && container.running; attempt++) {
        if (await this.healthy()) {
          this.ready = true;
          return;
        }
        await scheduler.wait(500);
      }
    })().catch((error: unknown) => {
      this.failedAt = Date.now();
      console.error("the Lean container did not start", error);
    }).finally(() => {
      this.starting = null;
    });
    this.ctx.waitUntil(this.starting);
  }

  // The Worker calls /status, /warm and /check, with the profile in a header.
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const profile = request.headers.get("x-lean-profile");
    if (!isProfile(profile)) return failure(400, "unknown_profile", "No such profile.");

    let state = await this.state();
    if (url.pathname === "/status") return json(200, { profile, state });
    if (state === "asleep") {
      this.begin(profile);
      state = "starting";
    }
    if (url.pathname === "/warm") return json(200, { profile, state });
    if (url.pathname !== "/check") return failure(404, "not_found", "No such endpoint.");

    if (state === "unavailable") return failure(503, "unavailable", "Lean could not be started. Try again in a few minutes.");
    if (state !== "ready") return failure(503, "starting", "Lean is starting.", { "Retry-After": "2" });
    try {
      return await this.ctx.container!.getTcpPort(PORT).fetch("http://container/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: await request.text(),
      });
    } catch (error) {
      this.ready = false;
      console.error("the Lean container did not answer", error);
      return failure(503, "starting", "Lean is starting.", { "Retry-After": "2" });
    }
  }
}
```

If the generated types name something differently (for example the options of `start`), follow
the types and the API page from step 6.1.

### 6.5 Create `src/index.ts`

```ts
import { LeanBackend } from "./backend";
import { isProfile, type ProfileId } from "./profiles";

export { LeanBackend };

const MAX_SOURCE_BYTES = 128 * 1024;
const MAX_BODY_CHARS = 512 * 1024;
const encoder = new TextEncoder();

// The headers a browser needs, {} for a caller that is not a page, or null for a page that is
// not one of the courses. This keeps other sites from using the service from their pages; it is
// not authentication, which is what the rate limits are for.
function cors(request: Request, env: Env): Record<string, string> | null {
  const origin = request.headers.get("Origin");
  if (origin === null) return {};
  const allowed = env.ALLOWED_ORIGINS.split(",").map(item => item.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Expose-Headers": "Retry-After, X-Lean-Cache",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

const reply = (status: number, body: unknown, headers: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });
const failure = (code: string, message: string) => ({ error: { code, message } });

const backend = (env: Env, profile: ProfileId, path: string, body?: string) =>
  env.LEAN_BACKEND.getByName(profile).fetch(`http://backend${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "x-lean-profile": profile, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body,
  });

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/health") return new Response("ok\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });

    const headers = cors(request, env);
    if (headers === null) return reply(403, failure("forbidden_origin", "This page may not use the Lean checker."), {});
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const send = (status: number, body: unknown, extra: Record<string, string> = {}) => reply(status, body, { ...headers, ...extra });
    // Pass a backend's answer on, with its Retry-After if it has one.
    const pass = async (response: Response, extra: Record<string, string> = {}) => {
      const retry = response.headers.get("Retry-After");
      return send(response.status, await response.json(), { ...(retry ? { "Retry-After": retry } : {}), ...extra });
    };
    const visitor = request.headers.get("CF-Connecting-IP") ?? "unknown";

    try {
      if (url.pathname === "/v1/status" && request.method === "GET") {
        const profile = url.searchParams.get("profile");
        if (!isProfile(profile)) return send(400, failure("unknown_profile", "No such profile."));
        return await pass(await backend(env, profile, "/status"));
      }
      if (request.method !== "POST" || (url.pathname !== "/v1/warm" && url.pathname !== "/v1/check")) {
        return send(404, failure("not_found", "No such endpoint."));
      }

      const text = await request.text();
      if (text.length > MAX_BODY_CHARS) return send(413, failure("too_large", "A file may be up to 128 KB."));
      let body: { profile?: unknown; source?: unknown };
      try {
        body = JSON.parse(text);
      } catch {
        return send(400, failure("bad_request", "The request is not JSON."));
      }
      const profile = body?.profile;
      if (!isProfile(profile)) return send(400, failure("unknown_profile", "No such profile."));

      if (url.pathname === "/v1/warm") {
        const { success } = await env.WARM_LIMIT.limit({ key: visitor });
        if (!success) return send(429, failure("rate_limited", "Too many requests. Wait a minute."), { "Retry-After": "60" });
        return await pass(await backend(env, profile, "/warm", "{}"));
      }

      const source = body.source;
      if (typeof source !== "string") return send(400, failure("bad_request", "The request needs a source."));
      if (encoder.encode(source).length > MAX_SOURCE_BYTES) return send(413, failure("too_large", "A file may be up to 128 KB."));

      // The same file gives the same answer, so an answer is kept and reused. A reused answer
      // costs no check and does not wake the container: an unchanged starter answers at once.
      const key = new Request(`https://${url.host}/__cache/${env.CACHE_EPOCH}/${profile}/${await sha256(source)}`);
      const kept = await caches.default.match(key);
      if (kept) return send(200, await kept.json(), { "X-Lean-Cache": "hit" });

      const { success } = await env.CHECK_LIMIT.limit({ key: visitor });
      if (!success) return send(429, failure("rate_limited", "Too many checks. Wait a minute."), { "Retry-After": "60" });

      const response = await backend(env, profile, "/check", JSON.stringify({ source }));
      const result = await response.clone().json<{ timedOut?: boolean }>();
      if (response.status === 200 && result.timedOut === false) {
        ctx.waitUntil(caches.default.put(key, new Response(JSON.stringify(result), {
          headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=604800" },
        })));
      }
      return await pass(response, { "X-Lean-Cache": "miss" });
    } catch (error) {
      console.error("the Lean checker failed", error);
      return send(500, failure("internal", "The Lean checker failed. Try again."));
    }
  },
} satisfies ExportedHandler<Env>;
```

### 6.6 Create `README.md`

Cover, briefly: what the service is and that `REPO/docs/lean-check-api.md` is its
contract; the layout from step 4.2; how to add or update a profile (`npm run sync-profiles`,
then raise `CACHE_EPOCH`, then deploy); the variables in `wrangler.jsonc`; the sandbox
(step 5.6) and `SANDBOX_MODE`; how to deploy (phase 7); and where the logs are (Cloudflare
dashboard, Workers & Pages, Containers).

---

## Phase 7: deploy and connect

### 7.1 Before deploying

These must be true. If one is not, say which and stop; none can be worked around.

- Docker is running (`docker info`). Wrangler builds both images with it.
- Wrangler is logged in to the Cloudflare account that owns the `bitshield.dev` zone
  (`npx wrangler whoami`).
- That account is on the Workers Paid plan, which Containers require.
- `lean-check.bitshield.dev` has no DNS record yet. Do not request the hostname to find out:
  `REPO/docs/deploy-cloudflare.md` explains why (the "no such host" answer is cached for
  up to 30 minutes).

### 7.2 Deploy the service

```bash
cd /Users/danballance/Code/c/tutorial/services/lean-check
npm run types
npm run deploy
```

Wrangler builds the two images, pushes them to Cloudflare's registry and uploads the Worker. The
first build downloads the Lean toolchain twice and Mathlib's cache once, and pushes about 13 GB;
allow an hour or more. Cloudflare's guide says to wait several minutes after a first deploy
before container requests succeed.

If the deploy stops straight after the upload with `This Worker does not exist on your account.
[code: 10007]`, run `npm run deploy` again. `REPO/docs/deploy-cloudflare.md` describes
this for the course Workers.

### 7.3 Record the deployment

Add a "Deployment history" table to `SERVICE_DIR/README.md` with the date, the version id
Wrangler printed, the image sizes it reported and the `CACHE_EPOCH`.

### 7.4 Point the course pages at the service

In `REPO`, add `data-lean-service="https://lean-check.bitshield.dev"` to `<body>` in
`courses/lean-intro/index.html` and `courses/lean-intro-algebra/index.html`.

Do not deploy the course sites. Until they are deployed, learners see no change.

---

## Left for the testing phase

These are open. They are listed so that nothing here is mistaken for settled; do not work on them
during the build.

1. **Cold start on Cloudflare.** How long each image takes from asleep to ready. Cloudflare
   documents "often 1 to 3 seconds, dependent on image size" and says nothing about images of
   this size or about disk speed.
2. **The sandbox on Cloudflare.** Whether nsjail can create its namespaces in a deployed
   container. `/health` inside the container reports `"sandbox": "nsjail"` when it can; with
   `SANDBOX_MODE=require` the container refuses to start when it cannot, and the profile reports
   `unavailable`. Cloudflare documents that every process in a deployed container has root's
   capabilities and that Docker-in-Docker works, which suggests it can.
3. **Further sandbox hardening.** Memory and process limits through cgroups (nsjail's
   `--use_cgroupv2` exited 255 in the test container), and binding only the library folders of
   `/usr`.
4. **The snapshot on linux/amd64.** It was made and used on Linux arm64 and on macOS. If it
   cannot be built, build with `SNAPSHOT=0`; checks then take about four seconds longer.
5. **Same answers from both implementations.** The stand-in runs `lake lean`; the container runs
   `lean` with the options and the snapshot. Every published starter and solution should get the
   same messages from both.
6. **Memory.** Whether two Mathlib checks at once fit in a `standard-3` instance (8 GiB, no
   swap), and what a learner sees if the container runs out of memory.
7. **The existing checks.** `npm run check -- lean-intro` and `npm run check -- lean-intro-algebra`
   from `REPO`, including the narrow-layout walk-through with the workspace present.
8. **Rate limits, origins and the cache** from a real page, and the cost of a month of use.
9. **Lesson wording.** The lab instructions still tell learners to download the file and run Lean
   on their own machine. Rewording them for the in-page workspace is separate work.
