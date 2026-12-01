// Builds the test program for a Python challenge and reads its results back.
// It offers the same interface as engine/compiler/driver.js, plus `info`: the file names and
// wording app.js uses in place of its C defaults.
//
// A challenge's source is a file bundle (CUI.splitFiles), or one file named by `file`. The test
// program is that bundle, the course's project files (`project`, default "default"), and an
// entry script, __fm__/main.py, that
//   1. prints what a plain run of the learner's files shows (`command`, `args`, `format`, as on
//      a run cell; `command: 'none'` prints nothing), which becomes the console output, then
//   2. runs each test body as a function and reports it with marker lines on stdout.
// Test bodies are Python. They can use engine/python/fm.py (behave, pickles, document, …) and
// whatever the project's `testPrelude` imports.
window.CTestDriver = (() => {
  'use strict';

  const info = {
    language: 'python',
    cellName: 'features/example.feature',
    predictName: 'features/example.feature',
    solutionName: 'features/example.feature',
    help: 'Ctrl + Enter or ⌘ + Enter runs the tests. Tab indents; press Esc and then Tab to leave the editor. The console shows what behave prints for your files. Everything runs in this page.',
    unavailable: 'Python unavailable',
    compileFailed: 'The files did not load',
    running: 'Running…',
    recordedNote: 'Recorded output. Press Run to run it yourself.',
    runningTests: 'Running the tests…',
    busy: 'Python busy',
    exits: { 1: 'Finished with failures or errors' },
    failureLabel: 'The test failed: ',
    noOutput: 'No output.',
    outputHint: 'What behave prints for your files appears here.',
  };

  const { splitFiles, joinFiles } = window.CUI;

  // Comments and strings become spaces, so that only code is searched.
  function codeOnly(source) {
    return source.replace(/#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, match => match.replace(/[^\n]/g, ' '));
  }

  // Names the learner's Python may not use: the challenge's `forbid` list.
  function forbidden(source, challenge) {
    const python = splitFiles(source, challenge.file || info.solutionName).filter(item => item.name.endsWith('.py') && !item.readonly).map(item => codeOnly(item.text)).join('\n');
    return (challenge.forbid || []).filter(name => new RegExp(`(?<![A-Za-z0-9_])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_])`).test(python));
  }

  function projectFiles(name) {
    if (name === false || name === 'none') return [];
    const project = (window.C_PYTHON_PROJECTS || {})[name || 'default'];
    return Object.entries(project?.files || {}).map(([path, text]) => ({ name: path, text }));
  }

  const indent = text => text.split('\n').map(line => (line.trim() ? `    ${line}` : '')).join('\n');

  function build(source, challenge, marker) {
    const fallback = challenge.file || info.solutionName;
    const learner = splitFiles(source, fallback);
    // Read-only files always come from the challenge, whatever an old draft holds.
    const fixed = splitFiles(challenge.starter, fallback).filter(item => item.readonly);
    const files = learner.filter(item => !fixed.some(other => other.name === item.name)).concat(fixed);
    const project = (window.C_PYTHON_PROJECTS || {})[challenge.project || 'default'] || {};
    const banned = forbidden(source, challenge);
    const preview = challenge.command === 'none' ? '' : `fm.main(json.loads(${JSON.stringify(JSON.stringify({
      command: challenge.command || 'behave',
      args: challenge.args || [],
      path: challenge.path || (challenge.command && challenge.command !== 'behave' ? learner[0]?.name : undefined),
      format: challenge.format || 'plain',
    }))}))`;
    const lines = [
      'import fm, json, sys',
      // Modules left by an earlier run (the learner's, the project's) must not be reused.
      'fm.reset()',
      'from fm import *',
      project.testPrelude || '',
      `MARKER = ${JSON.stringify(marker)}`,
    ];
    if (banned.length) {
      lines.push(...banned.map(name => `sys.stderr.write(${JSON.stringify(`\`${name}\` is not allowed in this challenge.\n`)})`), "result = (1, 'compile')");
    } else {
      if (preview) lines.push(preview);
      challenge.tests.forEach((test, index) => {
        lines.push(`def case_${index}():`, indent(test.body), `    pass`, `fm.case(${index}, case_${index}, MARKER)`);
      });
      lines.push("result = (0, 'run')");
    }
    return joinFiles([
      ...projectFiles(challenge.project).filter(item => !files.some(other => other.name === item.name)),
      ...files.map(item => ({ name: item.name, text: item.text })),
      { name: '__fm__/main.py', text: lines.filter(line => line !== '').join('\n') },
    ]);
  }

  // Removes the marker lines from stdout and returns what they reported.
  function parse(stdout, marker, count) {
    const tests = Array.from({ length: count }, () => ({ passed: undefined, failures: [], notes: [] }));
    const cleaned = stdout.replace(
      new RegExp(`\\n?^${marker} ([RF]) (\\d+) (.*)\\r?\\n`, 'gm'),
      (_, kind, index, detail) => {
        const test = tests[Number(index)];
        if (!test) return '';
        if (kind === 'R') test.passed = detail === '1';
        if (kind === 'F') test.failures.push(detail.replace(/\\(\\|n)/g, (__, escaped) => (escaped === 'n' ? '\n' : '\\')));
        return '';
      },
    );
    return { stdout: cleaned, tests };
  }

  return { build, parse, info, forbidden };
})();
