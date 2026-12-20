// Checks Lean for lab courses whose <body> has data-lean-profile and names a checking service.
// Nothing is checked in the browser: the file is sent to the service and Lean's messages are read
// back. docs/lean-check-api.md describes the service; tools/lean-local.cjs stands in for it.
(() => {
  'use strict';

  // Milliseconds, except `source` (bytes). `request` and `check`: how long to wait for an answer,
  // and for the answer to a check, which can itself take a minute (three with the stand-in).
  // `polls`: how many times to ask about a start, two seconds apart. That is five minutes, where a
  // start takes about one. `fresh`: how long after `ready` there is no need to ask again.
  const limits = { source: 128 * 1024, request: 30000, check: 200000, patience: 150000, retry: 2000, polls: 160, fresh: 180000 };
  // How long the page goes on saying what the service last said. A service that is ready goes to
  // sleep after ten minutes or more without a request, and one that failed to start may be tried
  // again after five.
  const believed = { ready: 480000, unavailable: 300000 };
  const profile = document.body.dataset.leanProfile || '';
  // tools/verify.cjs sets window.C_LEAN_SERVICE_URL to its local stand-in before the page loads.
  // Otherwise the page names the service with <body data-lean-service="…">. Neither comes from the
  // address bar, so a link cannot send a learner's code somewhere else.
  const endpoint = () => String(globalThis.C_LEAN_SERVICE_URL || document.body.dataset.leanService || '').replace(/\/+$/, '');

  let state = 'idle'; // idle (not known), starting, ready, unavailable
  let since = 0; // when `state` last changed
  let heard = 0; // when the service last said what `state` is
  let forget = 0; // the timer that ends a state in `believed`
  let warming = null;
  let queue = Promise.resolve();
  const listeners = new Set();
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

  function setState(next) {
    clearTimeout(forget);
    if (believed[next]) forget = setTimeout(setState, believed[next], 'idle');
    heard = Date.now();
    if (next === state) return;
    state = next;
    since = heard;
    listeners.forEach(listener => listener(state));
  }

  // One request. Resolves to { status, data, cached }. `cached`: the service had checked the same
  // file before and kept the answer, so this says nothing about whether it is awake. Rejects only
  // when the service cannot be reached.
  async function call(path, body, wait = limits.request) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), wait);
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
      return { status: response.status, data, cached: response.headers.get('X-Lean-Cache') === 'hit' };
    } finally {
      clearTimeout(timer);
    }
  }

  // What the service says about itself, or undefined when it does not say. Rejects during an
  // outage, which can also be an answer with an error status.
  async function ask(path, body) {
    const { status, data } = await call(path, body);
    if (status >= 500) throw new Error(`HTTP ${status}`);
    return data.state;
  }
  const askStatus = () => ask(`/v1/status?profile=${encodeURIComponent(profile)}`);

  // Asks the service to start and watches until it is ready. Safe to call often: it does nothing
  // while a start is under way or when the service said recently that it is ready.
  function warm() {
    if (!profile || !endpoint() || warming) return;
    if (state === 'ready' && Date.now() - heard < limits.fresh) return;
    warming = (async () => {
      let next;
      try {
        // A service that has had too many of these requests can still say how it is.
        next = await ask('/v1/warm', { profile }) ?? await askStatus();
        for (let poll = 0; next === 'starting' && poll < limits.polls; poll++) {
          setState('starting');
          await delay(limits.retry);
          // One lost answer does not mean that the service is down.
          next = await askStatus().catch(() => delay(limits.retry).then(askStatus));
        }
      } catch {
        next = 'unavailable';
      }
      warming = null;
      setState(believed[next] ? next : 'idle');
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
        answer = await call('/v1/check', { profile, source }, limits.check);
      } catch {
        setState('unavailable');
        throw new Error('The Lean checker could not be reached. Check your connection and try again.');
      }
      const { status, data, cached } = answer;
      if (status === 200 && Array.isArray(data.messages)) {
        if (cached) warm();
        else setState('ready');
        return summarize(data);
      }
      const code = data.error?.code;
      const waiting = status === 503 && (code === 'starting' || code === 'busy');
      if (code === 'starting') {
        setState('starting');
        // Watches the start to its end, even if this check gives up first.
        warm();
      }
      if (waiting && Date.now() < deadline) {
        await delay(limits.retry);
        continue;
      }
      if (status === 429) throw new Error('Too many checks in a short time. Wait a minute and try again.');
      if (status === 503) {
        if (!waiting) setState('unavailable');
        throw new Error(`The Lean checker is ${waiting ? `still ${code}` : 'not available right now'}. Try again in a few minutes.`);
      }
      if (status >= 500) {
        // Lean may have stopped, so `ready` may no longer be true.
        setState('idle');
        warm();
      }
      throw new Error(data.error?.message || `The Lean checker could not check this file (HTTP ${status}).`);
    }
  }

  globalThis.CLean = Object.freeze({
    profile,
    // True when the page names a profile and a service. Without both, the page shows no workspace.
    get available() { return Boolean(profile && endpoint()); },
    get state() { return state; },
    // When the state last changed, as Date.now() gives it.
    get since() { return since; },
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
