#!/usr/bin/env node
// A stand-in for the Lean checking service that runs on this machine with the local Lean.
// tools/verify.cjs starts one to check Lean courses that load engine/lean/, so checking never
// calls the hosted service. It implements docs/lean-check-api.md, with one profile for every
// course that has a Lean project in courses/<id>/lean/.
//
//   node tools/lean-local.cjs          run it by itself and print its address
//
// To try a course page against it, set `window.C_LEAN_SERVICE_URL = '<address>'` before the page
// loads. The address contains a random key: this server runs whatever Lean it is sent, and Lean
// can run programs while it checks a file, so it listens on 127.0.0.1 only and ignores requests
// that do not know the key. Results are cached in node_modules/.cache/lean-check.
//
// A file is checked with `lake lean` in the course's own project, as in a learner's editor (see
// tools/lean/run.cjs). services/lean-check/ runs `lean` directly, with the same options.

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { env } = require('./lean/run.cjs');

const root = path.resolve(__dirname, '..');
const coursesDir = path.join(root, 'courses');
const cacheDir = path.join(root, 'node_modules', '.cache', 'lean-check');
const sourceLimit = 128 * 1024;
const runLimit = 180000;
const outputLimits = { stdout: 1024 * 1024, stderr: 64 * 1024 };
const header = 'module\n\npublic import Mathlib\n';

// A profile is a course with a Lean project. One that uses Mathlib needs its files to start with
// the three lines every lab of that course starts with.
function loadProfiles() {
  const read = file => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
  return new Map(fs.readdirSync(coursesDir)
    .filter(id => fs.existsSync(path.join(coursesDir, id, 'lean', 'lean-toolchain')))
    .map(id => {
      const dir = path.join(coursesDir, id, 'lean');
      const lakefile = read(path.join(dir, 'lakefile.toml'));
      return [id, { id, dir, header: lakefile.includes('name = "mathlib"') ? header : null, settings: `${lakefile}\0${read(path.join(dir, 'lake-manifest.json'))}` }];
    }));
}
const profiles = loadProfiles();

// What the local Lean says about itself: its version, and the folder of its toolchain.
const known = {};
function ask(flag) {
  if (known[flag] === undefined) {
    const [profile] = profiles.values();
    const result = spawnSync('lake', ['env', 'lean', flag], { cwd: profile?.dir, env, encoding: 'utf8' });
    if (result.status !== 0) throw new Error('Lean was not found. Install it from https://lean-lang.org/install/');
    known[flag] = result.stdout.trim();
  }
  return known[flag];
}
const version = () => ask('--version');

// The checks under way: each process group's id and its folder. Ctrl+C does not reach these
// groups, so they are stopped when this program ends.
const active = new Map();
process.on('exit', () => {
  for (const [pid, dir] of active) {
    stopGroup(pid);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
function stopGroup(pid) {
  try {
    process.kill(-pid, 'SIGKILL');
  } catch {
    // It finished at the same moment.
  }
}

// Runs `lake lean` on one file. `lake` starts `lean` as a child, so the process gets a group of
// its own and stopping it stops the whole group.
function runLean(dir, file) {
  return new Promise((resolve, reject) => {
    const child = spawn('lake', ['lean', file, '--', '--json'], { cwd: dir, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    if (child.pid) active.set(child.pid, path.dirname(file));
    const output = { stdout: '', stderr: '' };
    let cut = false;
    for (const stream of ['stdout', 'stderr']) {
      child[stream].setEncoding('utf8');
      child[stream].on('data', text => {
        const all = output[stream] + text;
        if (stream === 'stdout' && all.length > outputLimits.stdout) cut = true;
        output[stream] = all.slice(0, outputLimits[stream]);
      });
    }
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      stopGroup(child.pid);
    }, runLimit);
    child.on('error', error => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (status, signal) => {
      clearTimeout(timer);
      active.delete(child.pid);
      // Keep whole lines: each is one message.
      if (cut) output.stdout = output.stdout.slice(0, output.stdout.lastIndexOf('\n') + 1);
      // Something else killed Lean, or lake, before it could answer: it counts as stopped.
      resolve({ ...output, status, cut, timedOut: timedOut || Boolean(signal) || status === 137 });
    });
  });
}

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

const message = (kind, text) => ({ severity: 'error', line: 1, column: 0, endLine: null, endColumn: null, kind, text });

// Checks one file. The answer is the contract's.
async function runCheck(profile, source) {
  const started = Date.now();
  const answer = fields => ({ profile: profile.id, exitCode: 0, timedOut: false, truncated: false, messages: [], output: '', ...fields, elapsedMs: Date.now() - started });
  // The real path, because that is the one Lake gives Lean (on a Mac the two differ).
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'fm-lean-')));
  try {
    const file = path.join(dir, 'Lab.lean');
    fs.writeFileSync(file, source);
    const result = await runLean(profile.dir, file);
    if (result.timedOut) return answer({ exitCode: 124, timedOut: true });
    // An import Lean cannot find makes it list the folders it looked in.
    const paths = [dir, path.join(profile.dir, '.lake', 'packages'), profile.dir, ask('--print-prefix')];
    const scrub = text => paths.reduce((rest, folder) => rest.replaceAll(`${folder}/`, ''), text);
    const kept = limit(readLeanOutput(result.stdout, result.stderr, scrub));
    return answer({ exitCode: result.status, ...kept, truncated: kept.truncated || result.cut });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const pending = new Map();

// The same file is checked once, however often it is asked for. An answer is kept only when it is
// Lean's verdict on the file: not when the check was stopped (this machine may have been busy),
// and not when it failed without an error message (Lake may have been missing a package).
function check({ profile: id, source }) {
  const profile = profiles.get(id);
  if (!profile) return Promise.reject(new Error(`No profile called ${id}.`));
  const text = String(source).replace(/\r\n/g, '\n');
  if (profile.header && !text.startsWith(profile.header)) {
    return Promise.resolve({
      profile: id, exitCode: 1, timedOut: false, truncated: false,
      messages: [message('checker.header', `This checker needs the file to keep the first three lines of the lab file:\n\n${profile.header.trimEnd()}`)],
      output: '', elapsedMs: 0,
    });
  }
  const key = crypto.createHash('sha256').update([version(), id, profile.settings, text].join('\0')).digest('hex');
  const file = path.join(cacheDir, `${key}.json`);
  if (pending.has(key)) return pending.get(key);
  const work = (async () => {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
      // Not cached yet, or the cache entry is damaged.
    }
    const answer = await limited(() => runCheck(profile, text));
    if (answer.timedOut || (answer.exitCode !== 0 && !answer.messages.some(item => item.severity === 'error'))) return answer;
    try {
      fs.mkdirSync(cacheDir, { recursive: true });
      const partial = `${file}.${process.pid}.${crypto.randomBytes(4).toString('hex')}`;
      fs.writeFileSync(partial, JSON.stringify(answer));
      fs.renameSync(partial, file);
    } catch {
      // The cache is a convenience. A read-only disk only makes the next check slower.
    }
    return answer;
  })();
  pending.set(key, work);
  const done = () => pending.delete(key);
  work.then(done, done);
  return work;
}

// A check that imports Mathlib maps several gigabytes, so only a few run at once.
const slots = Math.max(1, Math.min(4, os.cpus().length - 2));
let running = 0;
const waiting = [];
async function limited(job) {
  if (running >= slots) await new Promise(resolve => waiting.push(resolve));
  running += 1;
  try {
    return await job();
  } finally {
    running -= 1;
    waiting.shift()?.();
  }
}

function start({ port = 0 } = {}) {
  version();
  const key = crypto.randomBytes(12).toString('hex');
  const server = http.createServer((request, response) => {
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Access-Control-Allow-Private-Network': 'true',
      'Access-Control-Max-Age': '3600',
    };
    const send = (status, body) => {
      response.writeHead(status, { ...headers, 'Content-Type': 'application/json' });
      response.end(JSON.stringify(body));
    };
    const failure = (status, code, text) => send(status, { error: { code, message: text } });
    if (request.method === 'OPTIONS') {
      response.writeHead(200, headers);
      return response.end();
    }
    let url;
    try {
      url = new URL(request.url, 'http://127.0.0.1');
    } catch {
      return failure(404, 'not_found', 'No such endpoint.');
    }
    const route = `${request.method} ${url.pathname}`;
    if (route === `GET /${key}/v1/status`) {
      const id = url.searchParams.get('profile');
      return profiles.has(id) ? send(200, { profile: id, state: 'ready' }) : failure(400, 'unknown_profile', 'No such profile.');
    }
    if (route !== `POST /${key}/v1/warm` && route !== `POST /${key}/v1/check`) return failure(404, 'not_found', 'No such endpoint.');
    let body = '';
    request.setEncoding('utf8');
    request.on('data', text => {
      body += text;
      if (body.length > 1024 * 1024) request.destroy();
    });
    request.on('end', async () => {
      let asked;
      try {
        asked = JSON.parse(body);
      } catch {
        return failure(400, 'bad_request', 'The request is not JSON.');
      }
      const id = asked?.profile;
      if (!profiles.has(id)) return failure(400, 'unknown_profile', 'No such profile.');
      if (url.pathname.endsWith('/warm')) return send(200, { profile: id, state: 'ready' });
      if (typeof asked.source !== 'string') return failure(400, 'bad_request', 'The request needs a source.');
      if (Buffer.byteLength(asked.source) > sourceLimit) return failure(413, 'too_large', 'A file may be up to 128 KB.');
      try {
        send(200, await check({ profile: id, source: asked.source }));
      } catch (error) {
        console.error(error);
        failure(500, 'internal', 'The Lean checker failed. Try again.');
      }
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => {
      resolve({
        url: `http://127.0.0.1:${server.address().port}/${key}`,
        version: version(),
        close: () => new Promise(done => {
          server.closeAllConnections?.();
          server.close(done);
        }),
      });
    });
  });
}

module.exports = { start, check, version };

if (require.main === module) {
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit());
  start({ port: Number(process.argv[2]) || 0 }).then(server => {
    console.log(`${server.version}\nLocal Lean checking service: ${server.url}\nPress Ctrl+C to stop.`);
  }).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
