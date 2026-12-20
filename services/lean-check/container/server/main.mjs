// The check server: one container serves one profile on port 8080. The Worker's Durable Object
// (src/backend.ts) is its only client.
//
//   GET  /health   200 once the server can check a file, 503 until then
//   POST /check    { "source": "…" }: the contract's answer, or an error with the contract's shape
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRunner } from './runner.mjs';
import { works } from './sandbox.mjs';

const profile = process.env.PROFILE;
const port = Number(process.env.PORT) || 8080;
const mode = process.env.SANDBOX_MODE || 'require';
const bodyLimit = 512 * 1024;
const sourceLimit = 128 * 1024;
// The first check reads gigabytes of library files from a cold disk, so it gets longer than a
// learner's check does. The Durable Object waits five minutes.
const warmupSeconds = 240;
const started = Date.now();

let runner = null; // set once the server is ready
let sandbox = false;

// At most `maxConcurrent` checks run at once and the rest wait their turn. A finished check hands
// its place straight to the next one.
let running = 0;
const waiting = [];
async function limited(job) {
  if (running >= runner.settings.maxConcurrent) await new Promise(resolve => waiting.push(resolve));
  else running += 1;
  try {
    return await job();
  } finally {
    if (waiting.length) waiting.shift()();
    else running -= 1;
  }
}

// The request's body as text, or null when it is over the limit.
function readBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', chunk => {
      size += chunk.length;
      if (size <= bodyLimit) chunks.push(chunk);
    });
    request.on('end', () => resolve(size <= bodyLimit ? Buffer.concat(chunks).toString('utf8') : null));
    request.on('error', reject);
  });
}

async function handle(request, send) {
  const failure = (status, code, message) => send(status, { error: { code, message } });
  const route = `${request.method} ${request.url.split('?')[0]}`;
  if (route === 'GET /health') {
    if (!runner) return send(503, { ready: false });
    return send(200, { ready: true, profile, sandbox: sandbox ? 'nsjail' : 'none', snapshot: runner.snapshot });
  }
  if (route !== 'POST /check') return failure(404, 'not_found', 'No such endpoint.');
  if (!runner) return failure(503, 'starting', 'Lean is starting.');

  const text = await readBody(request);
  let source;
  try {
    source = JSON.parse(text)?.source;
  } catch {
    // Answered below: `source` is not a string.
  }
  if (typeof source !== 'string') return failure(400, 'bad_request', 'The request needs a JSON body with a source.');
  if (Buffer.byteLength(source) > sourceLimit) return failure(413, 'too_large', 'A file may be up to 128 KB.');
  if (waiting.length >= runner.settings.maxQueued) return failure(503, 'busy', 'Too many checks are waiting.');
  return send(200, await limited(() => runner.check(source)));
}

const server = createServer((request, response) => {
  const send = (status, body) => {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(body));
  };
  handle(request, send).catch(error => {
    console.error('a check failed', error);
    if (!response.headersSent) send(500, { error: { code: 'internal', message: 'The Lean checker failed.' } });
    else response.destroy();
  });
});

// This is the container's first process, and Linux does not stop a first process on SIGTERM
// unless it handles the signal. Without this, a container told to stop would run until killed.
process.on('SIGTERM', () => process.exit(0));

function stop(...message) {
  console.error(...message);
  process.exit(1);
}

mkdirSync('/run/lean-jobs', { recursive: true, mode: 0o755 });
// Listen first, so /health can answer while the rest happens.
server.listen(port, '0.0.0.0', async () => {
  try {
    sandbox = works();
    if (!sandbox && mode !== 'auto') stop('sandbox unavailable: nsjail could not start a jail');
    if (!sandbox) console.warn('SANDBOX_MODE=auto: nsjail could not start a jail, so checks will run without a sandbox');
    const candidate = createRunner({ profile, sandbox });
    // Reads the snapshot and the library files into memory, so the first learner does not wait
    // for the disk.
    const result = await candidate.check(readFileSync(`/srv/profiles/${profile}/Warmup.lean`, 'utf8'), warmupSeconds);
    if (result.exitCode !== 0 || result.messages.some(message => message.severity === 'error')) stop('the warm-up check failed', JSON.stringify(result));
    runner = candidate;
    console.log(`ready: profile ${profile}, sandbox ${sandbox ? 'nsjail' : 'none'}, snapshot ${runner.snapshot ? 'in use' : 'none'}, started in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  } catch (error) {
    stop('the check server could not start', error);
  }
});
