// A quotation may be correct in Reading/LNN.lean yet depend on something a reader's
// individual Check won't see. Elaborate the source assembled by the page itself.
const { check } = require('../lean-local.cjs');
const { pool } = require('./run.cjs');

const mathlib = 'module\n\npublic import Mathlib\n\npublic section\n\n';

async function checkFile(profile, examples, fail) {
  // Share the expensive Mathlib import. Separate namespaces allow examples to reuse names
  // without seeing one another's definitions. Core Lean examples can have their own imports
  // and are cheap enough to check as individual files. lean-local caches both kinds.
  const batch = examples.length > 1;
  const lines = batch ? mathlib.trimEnd().split('\n') : [];
  const owners = [];
  const rejected = new Set();
  for (const [index, example] of examples.entries()) {
    const { source, item } = example;
    const body = batch ? source.slice(mathlib.length) : source;
    if (batch) lines.push(`namespace ReadingExample${index}`);
    const first = body.slice(0, body.indexOf(item.code)).split('\n').length - 1;
    const end = first + item.code.split('\n').length;
    for (const [offset, line] of body.split('\n').entries()) {
      lines.push(line);
      owners[lines.length] = { example, visible: offset >= first && offset < end };
    }
    if (batch) lines.push(`end ReadingExample${index}`);
  }
  // Lean may stop at its error limit. Require evidence it actually reached the last example.
  if (batch) lines.push('#check True');
  const result = await check({ profile, source: lines.join('\n') });
  const errors = result.messages.filter(message => message.severity === 'error');
  const complete = !batch || result.messages.some(message => message.line === lines.length && message.severity === 'information');
  if (result.timedOut || result.truncated || !complete || (result.exitCode !== 0 && !errors.length)) {
    fail(examples[0].lesson, `Lean did not finish checking the reading examples starting at ${examples[0].where}`);
  }
  for (const error of errors) {
    const owner = owners[error.line];
    if (!owner?.visible) {
      const { lesson, where } = owner?.example ?? examples[0];
      fail(lesson, `${where}: error in the context supplied to a reading example: ${error.text}`);
      continue;
    }
    const { example } = owner;
    rejected.add(example);
    // An unrelated missing dependency must not count as the error the example teaches.
    if (example.item.expectError !== true || /unknown (identifier|constant|namespace|tactic)/i.test(error.text)) {
      fail(example.lesson, `${example.where}: ${example.item.code.slice(0, 60)}: ${error.text}`);
    }
  }
  for (const example of examples) {
    if (example.item.expectError === true && !rejected.has(example)) {
      fail(example.lesson, `${example.where}: expected an error from ${example.item.code.slice(0, 60)}`);
    }
  }
}

module.exports = async function checkExamples({ profile, examples, browser, fail }) {
  const sources = await browser(items => items.map(item => window.CLeanExamples.source(item)), examples.map(example => example.item));
  const algebra = profile === 'lean-intro-algebra';
  const size = algebra ? 48 : 1;
  const files = [];
  for (const [i, source] of sources.entries()) {
    const { lesson, where, item } = examples[i];
    if (!item.code.trim() || !source.includes(item.code) || (algebra && !source.startsWith(mathlib))) {
      fail(lesson, `${where}: incomplete Lean example or missing Mathlib header`);
      continue;
    }
    if (Buffer.byteLength(source) > 128 * 1024) {
      fail(lesson, `${where}: the reading example exceeds the checker's 128 KB file limit`);
      continue;
    }
    if (!files.length || files.at(-1).length === size) files.push([]);
    files.at(-1).push({ lesson, where, item, source });
  }
  await pool(files.map(file => () => checkFile(profile, file, fail)));
};
