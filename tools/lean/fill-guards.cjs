#!/usr/bin/env node
// Fills in `#guard_msgs` placeholders in a Lean course's reading files with what Lean prints.
//
//   node tools/lean/fill-guards.cjs <course-id> Reading/L04.lean [more files]
//
// Paths are relative to courses/<course-id>/lean/. While writing a reading file, put a
// placeholder above a command whose message or goal the lesson will quote:
//
//     /-- ?? -/
//     #guard_msgs in
//     #eval double 21
//
// This runs Lean on the file, through Lake so a course's dependencies (Mathlib) and its
// leanOptions are used, and replaces each placeholder with the real message. The text quoted in
// a lesson is copied from Lean and never typed by hand. Docstrings that are already filled in are
// left alone: when Lean's output changes, `lake build --wfail` reports the difference and a
// person decides what to do about it.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { env, leanArgs } = require('./run.cjs');

const mismatch = '❌️ Docstring on `#guard_msgs` does not match generated message:';
const [id, ...names] = process.argv.slice(2);
const leanDir = id && path.join(__dirname, '..', '..', 'courses', id, 'lean');
if (!leanDir || !fs.existsSync(path.join(leanDir, 'lakefile.toml')) || !names.length) {
  console.error('Usage: node tools/lean/fill-guards.cjs <course-id> Reading/LNN.lean [more files]');
  process.exit(2);
}

for (const name of names) {
  const file = path.resolve(leanDir, name);
  // Filling one placeholder moves the lines below it, so go round until none is left.
  for (let filled = 0; ; ) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    const [command, ...args] = leanArgs(leanDir, ['--json', file]);
    const result = spawnSync(command, args, { cwd: leanDir, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const found = result.stdout.split('\n').filter(line => line.startsWith('{')).map(line => JSON.parse(line))
      .filter(message => message.data.startsWith(mismatch) && lines[message.pos.line - 2]?.trim() === '/-- ?? -/')
      .sort((a, b) => b.pos.line - a.pos.line);
    if (!found.length) {
      const left = lines.filter(line => line.trim() === '/-- ?? -/').length;
      console.log(`${name}: filled ${filled} placeholder${filled === 1 ? '' : 's'}${left ? `, ${left} left (is each directly above "#guard_msgs in"?)` : ''}`);
      if (left && result.stderr.trim()) console.log(result.stderr.trim());
      break;
    }
    // Bottom to top, so earlier line numbers stay valid within this pass.
    for (const message of found) {
      const actual = message.data.slice(mismatch.length).split('\n')
        .filter(line => line.startsWith('+'))
        .map(line => line.slice(2));
      const indent = lines[message.pos.line - 2].match(/^\s*/)[0];
      const text = actual.length === 1 && actual[0].length < 90
        ? [`${indent}/-- ${actual[0]} -/`]
        : [`${indent}/--`, ...actual, `${indent}-/`];
      lines.splice(message.pos.line - 2, 1, ...text);
      filled += 1;
    }
    fs.writeFileSync(file, lines.join('\n'));
  }
}
