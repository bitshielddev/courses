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

const backend = (env: Env, profile: ProfileId, path: string, body?: string, headers: Record<string, string> = {}) =>
  env.LEAN_BACKEND.getByName(profile).fetch(`http://backend${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "x-lean-profile": profile, ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers },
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

      // The backend applies CHECK_LIMIT, because it knows whether the check will run.
      const response = await backend(env, profile, "/check", JSON.stringify({ source }), { "x-lean-visitor": visitor });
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
