#!/usr/bin/env node
// Copies each profile's version pins and Lean options from the course it serves, so the service
// checks files with the same setup as the course's own sources.
//
//   npm run sync-profiles
//
// For every folder profiles/<id>/ it reads courses/<id>/lean/ and writes:
//   project/lean-toolchain, project/lake-manifest.json   unchanged
//   project/lakefile.toml                                without the course's own libraries
//   options.txt                                          [leanOptions] as flags for `lean`
//
// The copies belong in git: the image build's context is this package, so Docker cannot read the
// courses. After a change, raise CACHE_EPOCH in wrangler.jsonc and deploy.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const profilesDir = fileURLToPath(new URL('../profiles/', import.meta.url));
const coursesDir = fileURLToPath(new URL('../../../courses/', import.meta.url));

// The lakefile as tables: the lines before the first header, then each `[header]` with the lines
// under it. Comment lines directly above a header belong to that table.
function tables(text) {
  const found = [{ header: null, lines: [] }];
  for (const line of text.replace(/\n$/, '').split('\n')) {
    if (!line.startsWith('[')) {
      found.at(-1).lines.push(line);
      continue;
    }
    const previous = found.at(-1).lines;
    let start = previous.length;
    while (start > 0 && previous[start - 1].startsWith('#')) start -= 1;
    found.push({ header: line.trim(), comments: previous.splice(start), lines: [line] });
  }
  return found;
}

// `project/lakefile.toml`: the course's lakefile with no libraries to build. The package name,
// the options and the requirements stay as they are; lake-manifest.json records the name.
function withoutLibraries(text) {
  const kept = tables(text).filter(table => table.header !== '[[lean_lib]]');
  return `${kept.flatMap(table => [...(table.comments ?? []), ...table.lines]).join('\n')
    .replace(/^defaultTargets = .*$/m, 'defaultTargets = []').trimEnd()}\n`;
}

// [leanOptions] as `lean` takes them, one flag per line.
function optionFlags(text) {
  const options = tables(text).find(table => table.header === '[leanOptions]')?.lines ?? [];
  return options.flatMap(line => {
    const entry = line.match(/^([\w.]+)\s*=\s*(true|false|\d+)\s*(?:#.*)?$/);
    if (entry) return [`-D${entry[1]}=${entry[2]}\n`];
    if (line.trim() && !line.startsWith('[') && !line.startsWith('#')) throw new Error(`Cannot turn this option into a flag: ${line}`);
    return [];
  }).join('');
}

for (const { name: id } of readdirSync(profilesDir, { withFileTypes: true }).filter(entry => entry.isDirectory())) {
  const source = path.join(coursesDir, id, 'lean');
  const profile = path.join(profilesDir, id);
  const project = path.join(profile, 'project');
  mkdirSync(project, { recursive: true });
  for (const file of ['lean-toolchain', 'lake-manifest.json']) copyFileSync(path.join(source, file), path.join(project, file));
  const lakefile = readFileSync(path.join(source, 'lakefile.toml'), 'utf8');
  writeFileSync(path.join(project, 'lakefile.toml'), withoutLibraries(lakefile));
  writeFileSync(path.join(profile, 'options.txt'), optionFlags(lakefile));
  console.log(`profiles/${id}: ${readFileSync(path.join(project, 'lean-toolchain'), 'utf8').trim()}, ${optionFlags(lakefile).split('\n').filter(Boolean).length} options`);
}
