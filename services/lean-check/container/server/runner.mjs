// Runs one check: Lean on one file, in the sandbox when there is one, and reads what it printed.
// The answers are the contract's: docs/lean-check-api.md in the Courses repository.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { args as jailArgs, createJob } from './sandbox.mjs';

const outputLimits = { stdout: 1024 * 1024, stderr: 64 * 1024 };

// The next two functions are the same text as in tools/lean-local.cjs.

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

// Runs a command and collects its output. `cut` says that some of stdout was dropped; what is
// kept ends at a whole line. `expired` says that the timer stopped the command.
function run(command, args, { seconds, signal, ...options }) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { ...options, stdio: ['ignore', 'pipe', 'pipe'] });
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
    let expired = false;
    const timer = setTimeout(() => {
      expired = true;
      child.kill(signal);
    }, seconds * 1000);
    child.on('error', error => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (status, endedBy) => {
      clearTimeout(timer);
      if (cut) output.stdout = output.stdout.slice(0, output.stdout.lastIndexOf('\n') + 1);
      resolve({ ...output, status, endedBy, cut, expired });
    });
  });
}

// `sandbox`: true runs Lean inside nsjail, false runs it directly (local development only).
export function createRunner({ profile, sandbox }) {
  const dir = `/srv/profiles/${profile}`;
  const read = name => readFileSync(`${dir}/${name}`, 'utf8');
  const settings = JSON.parse(read('settings.json'));
  const options = read('options.txt').split('\n').map(line => line.trim()).filter(Boolean);
  const header = existsSync(`${dir}/Header.lean`) ? read('Header.lean') : null;
  const packages = read('lean-path.txt').trim();
  const leanPath = packages && `${packages}:/opt/lean/lib/lean`;
  const snapshot = existsSync(`${dir}/header.snap`) && existsSync(`${dir}/header.snap.deps`) ? `${dir}/header.snap` : null;

  // Kept out of messages: an import Lean cannot find makes it list the folders it looked in.
  const ownPaths = [`${dir}/project/.lake/packages/`, `${dir}/`, '/opt/lean/'];

  // Never add Lean's -M here: it counts mapped library files, so any Mathlib file goes over it.
  const leanArgs = file => [...options, '--json', '-j', String(settings.threads), ...(snapshot ? [`--incr-load=${snapshot}`] : []), file];

  function runLean(jobDir, limitSeconds) {
    if (sandbox) {
      // nsjail stops Lean at the limit itself and exits 137. The timer is for a jail that hangs:
      // nsjail kills what it started when it is told to stop.
      return run('/usr/local/bin/nsjail', jailArgs({ jobDir, limitSeconds, leanPath, leanArgs: leanArgs('/work/Lab.lean') }), { seconds: limitSeconds + 5, signal: 'SIGTERM' });
    }
    return run('/opt/lean/bin/lean', leanArgs(`${jobDir}/Lab.lean`), {
      seconds: limitSeconds,
      signal: 'SIGKILL',
      cwd: jobDir,
      env: { PATH: '/opt/lean/bin:/usr/bin', HOME: '/tmp', LANG: 'C.UTF-8', ...(leanPath ? { LEAN_PATH: leanPath } : {}) },
    });
  }

  async function check(source, limitSeconds = settings.limitSeconds) {
    const started = Date.now();
    const answer = fields => ({ profile, exitCode: 0, timedOut: false, truncated: false, messages: [], output: '', ...fields, elapsedMs: Date.now() - started });
    const text = source.replace(/\r\n/g, '\n');
    if (header !== null && !text.startsWith(header)) {
      const message = { severity: 'error', line: 1, column: 0, endLine: null, endColumn: null, kind: 'checker.header', text: `This checker needs the file to keep the first three lines of the lab file:\n\n${header.trimEnd()}` };
      return answer({ exitCode: 1, messages: [message] });
    }
    const jobDir = createJob();
    try {
      writeFileSync(`${jobDir}/Lab.lean`, text, { mode: 0o644 });
      const result = await runLean(jobDir, limitSeconds);
      if (result.expired || result.status === 137 || result.endedBy) return answer({ exitCode: 124, timedOut: true });
      if (sandbox && result.status === 255 && !result.stdout) throw new Error(`nsjail could not set up the jail: ${result.stderr.trim()}`);
      const scrub = value => ['/work/', `${jobDir}/`, ...ownPaths].reduce((rest, folder) => rest.replaceAll(folder, ''), value);
      const kept = limit(readLeanOutput(result.stdout, result.stderr, scrub));
      return answer({ exitCode: result.status, ...kept, truncated: kept.truncated || result.cut });
    } finally {
      rmSync(jobDir, { recursive: true, force: true });
    }
  }

  return { check, settings, snapshot: snapshot !== null };
}
