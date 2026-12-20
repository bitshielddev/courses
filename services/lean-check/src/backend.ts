import { DurableObject } from "cloudflare:workers";
import { PROFILES, isProfile, type ProfileId } from "./profiles";

const PORT = 8080;
// After a failed start, wait this long before trying again, so a broken image is not restarted
// by every visitor.
const COOL_DOWN_MS = 5 * 60 * 1000;
const RETRY_SOON = { "Retry-After": "2" };

type BackendState = "asleep" | "starting" | "ready" | "unavailable";

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });
const failure = (status: number, code: string, message: string, headers: Record<string, string> = {}) =>
  json(status, { error: { code, message } }, headers);

export class LeanBackend extends DurableObject<Env> {
  // Known only to this object in memory. Cloudflare discards the object about ten seconds after
  // its last work and creates it again for the next request, while the container keeps running. So
  // state() asks the container when it does not know, and what must outlast the object is in
  // ctx.storage.kv:
  //   served    whether the container started last has ever been ready
  //   failedAt  when a container last stopped without ever having been ready
  private ready = false;
  private starting: Promise<void> | null = null;
  private checks = 0;
  // The container started last. Each has its own record, so that news of one that stopped is not
  // taken for news of the one that replaced it.
  private current: { served: boolean };

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.current = { served: ctx.storage.kv.get<boolean>("served") ?? false };
    // The inactivity timeout and monitor() do not carry over to a new object.
    if (ctx.container?.running) ctx.waitUntil(this.attach().timeout);
  }

  private get idleMs(): number {
    return Math.max(1, Number(this.env.IDLE_MINUTES) || 10) * 60 * 1000;
  }

  // Watches the running container. `stopped` settles once it has stopped and that is recorded.
  private attach(): { timeout: Promise<void>; stopped: Promise<void> } {
    const container = this.ctx.container!;
    const watched = this.current;
    const stopped = container.monitor().then(
      () => { if (watched === this.current) this.ready = false; },
      (error: unknown) => {
        if (watched === this.current) this.ready = false;
        // One that had been ready can simply be started again. Only a failed start has to wait.
        if (!watched.served) this.failed();
        console.error("the Lean container stopped with an error", error);
      },
    );
    return { timeout: container.setInactivityTimeout(this.idleMs), stopped };
  }

  private failed(): void {
    this.ctx.storage.kv.put("failedAt", Date.now());
  }

  private succeeded(): void {
    this.ready = true;
    if (this.current.served) return;
    this.current.served = true;
    this.ctx.storage.kv.put("served", true);
    this.ctx.storage.kv.delete("failedAt");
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
    if (this.ctx.container?.running) {
      if (!this.ready && await this.healthy()) this.succeeded();
      return this.ready ? "ready" : "starting";
    }
    this.ready = false;
    // begin() is still at work: it is about to learn why the container stopped.
    if (this.starting) return "starting";
    const failedAt = this.ctx.storage.kv.get<number>("failedAt") ?? 0;
    return Date.now() - failedAt < COOL_DOWN_MS ? "unavailable" : "asleep";
  }

  // Starts the container and watches until it answers /health. Called when it is not running.
  private begin(profile: ProfileId): void {
    if (this.starting) return;
    const container = this.ctx.container!;
    this.starting = (async () => {
      this.current = { served: false };
      this.ctx.storage.kv.put("served", false);
      const { image, instance } = PROFILES[profile];
      container.start({
        image: container.images[image],
        instance,
        enableInternet: false,
        env: { PROFILE: profile, SANDBOX_MODE: this.env.SANDBOX_MODE },
      });
      const { timeout, stopped } = this.attach();
      await timeout;
      // Up to five minutes: a cold start reads gigabytes of library files.
      for (let attempt = 0; attempt < 600 && container.running; attempt++) {
        if (await this.healthy()) return this.succeeded();
        await scheduler.wait(500);
      }
      // It stopped. Until the reason is recorded, nobody may start it again.
      if (!container.running) await Promise.race([stopped, scheduler.wait(10_000)]);
    })().catch((error: unknown) => {
      this.failed();
      console.error("the Lean container did not start", error);
    }).finally(() => {
      this.starting = null;
    });
    this.ctx.waitUntil(this.starting);
  }

  // The Worker calls /status, /warm and /check, with the profile and the visitor in headers.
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
    if (state !== "ready") return failure(503, "starting", "Lean is starting.", RETRY_SOON);
    if (this.checks >= PROFILES[profile].places) return failure(503, "busy", "Too many checks are waiting.", RETRY_SOON);
    this.checks += 1;
    try {
      // Counted here and not in the Worker, so that only a check that is about to run counts. A
      // page asks again every two seconds while it waits, which would soon use up the limit.
      const { success } = await this.env.CHECK_LIMIT.limit({ key: request.headers.get("x-lean-visitor") ?? "unknown" });
      if (!success) return failure(429, "rate_limited", "Too many checks. Wait a minute.", { "Retry-After": "60" });
      return await this.check(await request.text());
    } finally {
      this.checks -= 1;
    }
  }

  private async check(body: string): Promise<Response> {
    const asked = this.current;
    try {
      return await this.ctx.container!.getTcpPort(PORT).fetch("http://container/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
    } catch (error) {
      if (asked === this.current) this.ready = false;
      console.error("the Lean container did not answer", error);
      // Not `starting`: a page would send the file again by itself, and if this file is what
      // stopped the container, it would stop the next one too.
      return failure(500, "internal", "Lean stopped while checking this file. Try again. If it stops again, the file may need too much memory.");
    }
  }
}
