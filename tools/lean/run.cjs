// How the Lean tools run Lean on one file, shared by checks.cjs and fill-guards.cjs.
//
// `lake lean <file>` elaborates the file with the checker's project settings. It builds the file's
// imports and applies the root package's `[leanOptions]`. `lake env lean` and plain `lean` skip
// those options, so a Mathlib project (whose template turns on `pp.unicode.fun` and Mathlib's
// linters) would print goals and messages differently from the workspace.
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const env = { ...process.env, PATH: [process.env.PATH, path.join(os.homedir(), '.elan', 'bin')].join(path.delimiter) };

// The command line that elaborates `file` (with extra Lean arguments) inside the project at leanDir.
function leanArgs(leanDir, args) {
  const file = args.find(arg => arg.endsWith('.lean'));
  const rest = args.filter(arg => arg !== file);
  return ['lake', 'lean', file, ...(rest.length ? ['--', ...rest] : [])];
}

// Run a command in leanDir; resolves to { code, output } with stdout and stderr together.
function run(leanDir, command, args, input) {
  return new Promise(resolve => {
    const child = spawn(command, args, { cwd: leanDir, env });
    let output = '';
    child.stdout.on('data', chunk => { output += chunk; });
    child.stderr.on('data', chunk => { output += chunk; });
    child.on('error', error => resolve({ code: -1, output: error.message }));
    child.on('close', code => resolve({ code, output }));
    if (input !== undefined) child.stdin.end(input);
  });
}

// Run tasks (functions returning promises) with at most `limit` at once. Each Lean process that
// imports Mathlib maps several gigabytes, so a course with many labs should not start them all.
async function pool(tasks, limit = 4) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, async () => {
    while (next < tasks.length) {
      const index = next++;
      results[index] = await tasks[index]();
    }
  }));
  return results;
}

module.exports = { env, leanArgs, run, pool };
