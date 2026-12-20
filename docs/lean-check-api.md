# The Lean checking service

Lean lab courses can check a learner's file from the page. The page sends the file to a checking
service and shows the messages Lean reports. This document is the whole interface between the page
and the service. `engine/lean/runtime.js` is the client. `tools/lean-local.cjs` implements the
service on this machine; `services/lean-check/` is the hosted implementation.

## How the workspace uses a check

**Check** submits the draft as written. The panel uses the returned positions to match messages to the cursor line, treating the end of a range as exclusive. **All messages** shows the complete response, including unpositioned output. Editing the source hides outdated results.

**Show goals** submits a separate copy through the same endpoint. `engine/lean/goals.js` inserts a Lean command after the imports to read Lean's elaboration information. It emits `lab.goals` before the first tactic on each line and `lab.expected` for the expected type of a term written as `sorry`. The client subtracts the inserted lines and displays only those informational messages. The original response alone determines the file's verdict. This extra request has the same limits as a check. Moving between lines or hiding and revealing the returned goals needs no new requests.

### Reading examples

In **Learn**, each Lean `code` block is an independent editor. Reading and editing make no checker requests. **Check** submits only that example and its supplied context. Opening the lab still warms the service. Edits to examples survive tab and lesson changes within the page and disappear on reload. They never enter the saved lab notebook.

`engine/lean/examples.js` assembles the source for both **Check** and **Show goals**. Algebra examples get the required Mathlib header and `public section` automatically. For a fragment, give the block a `leanBefore` or `leanAfter` string. **Included code** shows those lines. A later example always gets the original definition, regardless of edits elsewhere.

```js
{
  code: '#check double 21 = 42',
  leanBefore: 'def double (n : Nat) : Nat := n * 2',
}
```

Results use the displayed line numbers. If an edit breaks the supplied code, the panel reports that error at the nearest boundary. Set `expectError: true` for an example that teaches a specific failure. Its label disappears when the learner edits the code. A `sorry` warning alone does not qualify. The course verifier checks the assembled examples with Lean, including that intentional errors occur in the visible code.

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
start; it may be tried again after five minutes).

## POST /v1/warm

    request   { "profile": "lean-intro" }
    200       { "profile": "lean-intro", "state": "starting" }

Starts the profile if it is asleep and answers at once. `state` is as for status, after the call.
Calling it when the profile is ready keeps it awake: a profile goes to sleep after ten minutes or
more without a request.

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
- The header `X-Lean-Cache: hit` means that the service had checked the same file before and kept the
  answer. Such an answer says nothing about the profile's state: it may be asleep.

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

Asking again after `starting` or `busy` does not bring `rate_limited` closer: only checks that run
count.

## Limits

| Limit | Value |
| --- | --- |
| Source | 131072 bytes of UTF-8 |
| Messages in one answer | 200 |
| Text of one message, and `output` | 16384 characters each |
| Time for one check | set by the profile; 60 seconds at most |

## Browsers

A service answers `OPTIONS` preflights and sends `Access-Control-Allow-Origin` for the origins it
serves, allowing the methods `GET, POST, OPTIONS` and the header `content-type`. It exposes
`Retry-After` and `X-Lean-Cache` to the page.
