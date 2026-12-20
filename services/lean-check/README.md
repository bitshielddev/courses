# The Lean checking service

The Lean courses can check a lab file from the page. This service does the checking: it runs Lean on the file and returns Lean's messages. [docs/lean-check-api.md](../../docs/lean-check-api.md) is its contract with the course pages, and the only thing the pages know about it. `tools/lean-local.cjs` offers the same interface on this machine, for development and for `npm run check`.

- Address: https://lean-check.bitshield.dev
- Runs on Cloudflare: a Worker in front of one container per profile. A profile is one Lean setup, named after the course it serves.

This folder is its own package. The repository's `npm run check`, `build` and `deploy` do not touch it.

## How a check travels

1. The Worker (`src/index.ts`) checks the page's origin and the request, and looks for a kept answer. The same file always gives the same answer, so an unchanged starter is answered without running Lean.
2. It passes the file to the profile's Durable Object (`src/backend.ts`), which owns that profile's container. It starts the container when someone needs it and lets it go to sleep when nobody has used it for a while (`IDLE_MINUTES`). A container that stops with an error before it was ever ready is not started again for five minutes, and the profile reports `unavailable`. One that crashes later is started again by the next request.
3. The check server in the container (`container/server/`) runs Lean on the file inside a sandbox and turns what Lean printed into the contract's answer.

## Layout

```
wrangler.jsonc         the Worker, its images, its limits and its variables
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
profiles/<id>/
  project/             lean-toolchain, lakefile.toml, lake-manifest.json (copied from the course)
  options.txt          Lean -D flags, one per line (made from the course's [leanOptions])
  settings.json        limits for one check and for the queue
  Header.lean          the required first lines, if any; the header snapshot is made from it
  Warmup.lean          the file checked at start-up
scripts/
  sync-profiles.mjs    copies the version pins from the courses
```

## Changing or adding a profile

After a course moves to another Lean or Mathlib version, or changes its `[leanOptions]`:

1. `npm run sync-profiles` copies the pins and options into `profiles/`. Commit the result.
2. Raise `CACHE_EPOCH` in `wrangler.jsonc`, so answers from the old image are not reused.
3. `npm run types`, then `npm run deploy`.

A running container keeps the image it started with until it goes to sleep. Until then the new epoch can keep answers from the old image. If that matters, deploy when the dashboard's **Containers** page shows nothing running. Asking `/v1/status` is a request too, and keeps a container awake.

To add a profile, create `profiles/<id>/` with `settings.json` and `Warmup.lean` (and `Header.lean` when its files must start with fixed lines), where `<id>` is the course's folder name. Run `npm run sync-profiles`, add the image to `wrangler.jsonc` and the profile to `src/profiles.ts`, add the course's origins to `ALLOWED_ORIGINS`, and add a row to the contract's profile table.

`npm run types` writes `worker-configuration.d.ts`, which git ignores. Run it after installing and whenever `wrangler.jsonc` changes. `npx tsc -p .` then checks the types.

## Variables

Set in `wrangler.jsonc` under `vars`.

| Variable | Meaning |
| --- | --- |
| `ALLOWED_ORIGINS` | Pages that may call the service, separated by commas. `null` is the origin of a page opened from disk. |
| `IDLE_MINUTES` | How long a container stays awake once its Durable Object is inactive. The object can stay active for up to 15 minutes after the last request, so a container can run for `IDLE_MINUTES` + 15. |
| `SANDBOX_MODE` | `require` never runs a check outside the sandbox. `auto` is for local development only. |
| `CACHE_EPOCH` | Part of every cache key. Raise it whenever an image changes. |

`CHECK_LIMIT` and `WARM_LIMIT` in the same file are the rate limits: requests a minute from one address. `CHECK_LIMIT` counts only checks that run. A kept answer does not count, and neither does a request that finds Lean starting or busy, because a waiting page asks again every two seconds.

## The sandbox

A learner's file is a program: Lean runs code while it checks. So each check runs in its own [nsjail](https://github.com/google/nsjail) jail, built by `container/server/sandbox.mjs`. Inside it Lean runs as nobody, with no capabilities and no network. It sees the toolchain, its profile and its own file, all read-only, and can write only to a small `/tmp`. It has limits on time, processor time, processes and file size. The container itself has no internet access either (`enableInternet: false` in `src/backend.ts`).

nsjail starts as root, which is why the Dockerfile has no `USER` line. With `SANDBOX_MODE=require` a container where nsjail cannot set up a jail stops at start-up, and the profile reports `unavailable`.

Never pass Lean's `-M` flag. It counts mapped library files, so any Mathlib file goes over it.

## Running it locally

```bash
npm install
cp .dev.vars.example .dev.vars
npm run types
npm run dev
```

This builds both images, so it needs Docker with at least 8 GB of memory, and takes a long time the first time. Docker on a developer's machine does not let nsjail set up a jail, so `.dev.vars` sets `SANDBOX_MODE=auto` and Lean runs without one. Check only files you trust this way. For work on the course pages use `node tools/lean-local.cjs` from the repository root instead.

To build one image by itself:

```bash
docker build --platform linux/amd64 --build-arg PROFILE=lean-intro -f container/Dockerfile .
```

Add `--build-arg SNAPSHOT=0` to leave out the header snapshot. Mathlib checks then take about four seconds longer.

## Deploying

Deploys are manual. They need Docker running, a Wrangler login to the account that owns the `bitshield.dev` zone, and that account on the Workers Paid plan.

```bash
npx wrangler whoami
npm run types
npm run deploy
```

Run the first deploy in a terminal, and check in the dashboard that `lean-check.bitshield.dev` has no DNS record yet. When its output is not a terminal, Wrangler replaces an existing record without asking.

Wrangler builds both images, pushes them to Cloudflare's registry and uploads the Worker. The first deploy pushes about 13 GB and creates the DNS record and certificate. Cloudflare says to wait several minutes after a first deploy before containers answer.

Have 35 GB of disk free. Building both images from nothing uses about 30 GB of it, most of it as build cache that Docker drops later; the first deploy took 27 minutes, about 10 of them building.

When only `src/` or a setting changed, the images can stay as they are. That takes about a minute and no disk space. In a copy of `wrangler.jsonc` in this folder, replace each image's entry with the one in use, then run `npx wrangler deploy -c <the copy>` and delete the copy:

```jsonc
"core": { "image": "registry.cloudflare.com/<account id>/lean-check-leanbackend-core@sha256:…" }
```

Each deploy prints these addresses, and the deployment history has the digests. Leave `CACHE_EPOCH` alone: the answers are the same.

If a first deploy stops after the upload with `This Worker does not exist on your account. [code: 10007]`, run `npm run deploy` again; [the course deployment guide](../../docs/deploy-cloudflare.md) explains it. The same guide says why not to request a new hostname before its first deploy.

## Logs

In the Cloudflare dashboard: **Workers & Pages → lean-check → Logs** for the Worker and the Durable Object, and **Containers** for what the check server prints. Each start ends with one line naming the profile, the sandbox, the snapshot and how long it took.

## Deployment history

| Date | Version ID | Images | `CACHE_EPOCH` | Notes |
| --- | --- | --- | --- | --- |
| 2026-12-19 | `d30efd82-fb32-466e-b901-c781172f20ca` | core 3.45 GB, mathlib 10.2 GB | 1 | First deploy: profiles `lean-intro` and `lean-intro-algebra`. |
| 2026-12-19 | `14550e57-7c27-4def-8561-bfc277031a6d` | unchanged | 1 | Worker only. The pause after a failed start is remembered, a crash while serving no longer causes one, and waiting for a start no longer uses up `CHECK_LIMIT`. |

Digests of the images in use:

- core: `sha256:bce773ed242b0ac516a888aa4989d332d750bfab4a437399308bf4919798e8bd`
- mathlib: `sha256:13972d78c42573405124a2f5c3caadcc984a83a987ce73e03b74ea068273f0b2`
