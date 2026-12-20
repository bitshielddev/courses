// The checks every Lean lab course shares. A course's checks.cjs calls this with its settings:
//
//   module.exports = require('../../tools/lean/checks.cjs')({ courseDir: __dirname, … });
//
// The lessons quote Lean code, Lean's messages and goal states, and hand out Lean files. None of
// it may reach a learner unless Lean itself has accepted it:
//
//   1. lean/Reading/LNN.lean and lean/Labs/LabNN.lean build with no warnings (`lake build --wfail`).
//      The reading files pin quoted messages and goals with `#guard_msgs`.
//   2. The published lab/ folder is exactly what tools/lean/labs.cjs produces from lean/Labs/,
//      and course.json publishes it.
//   3. Each published starter reports nothing but its unfilled holes, and at least one. A lab
//      that plants other faults for the learner to find lists them in `planted`, and a lab with
//      nothing to prove is named in `noHoles`. Each published
//      solution that prints its axioms prints only the standard ones; with `checkSolutions`,
//      every published solution must also report no warning or error at all.
//   4. Every `code` and `text` block in lesson NN, and every question's `code`, comes from that
//      lesson's reading file, starter or solution. Code is compared a paragraph at a time, with
//      comments and spacing ignored, so a block may join definitions that the source separates.
//      A `text` block (a message or a goal) must appear whole. A block that is not Lean
//      (`lang: 'python'`) or is marked `unchecked: true` is exempt; Python blocks must parse.
//   5. The workspace loads the checked starter and reference solution for every lesson.
//      Each editable example in Learn also checks on its own with the context the page adds.
//      Only examples teaching an error (expectError: true) should report one.
//
// Check published files with the project options used by the workspace's service (see run.cjs).
//
// Settings:
//   courseDir        the course folder (its lean/ holds the Lake project)
//   planted          { 'LabNN.lean': [regex, …] }: faults a starter shows besides its holes
//   noHoles          ['LabNN.lean', …]: labs with nothing to prove, for lessons before the course
//                    has taught `sorry`. Their starters must report no warning or error at all
//   standardAxioms   what a finished proof may rest on (default: Lean's three standard axioms)
//   checkSolutions   also require every published solution to report nothing but infos
//   lessonCheck      async ({ lesson, number, reading, starter, solution, fail }) => void, for
//                    rules of the course's own
//
// LEAN_ONLY=05,06 limits rules 1 and 3 to 5 to those lessons and checks their sources one file
// at a time with `lake lean` instead of `lake build`, which writes nothing; a warning or error
// fails a file, as `--wfail` would. Writers working on
// different lessons at once can use it without disturbing one another's builds.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const labs = require('./labs.cjs');
const { env, leanArgs, run, pool } = require('./run.cjs');

const squash = text => text.replace(/\s+/g, ' ').trim();
// Lean source without its comments and `#guard_msgs` lines, which the lessons do not quote.
const bare = text => text.replace(/\/-[\s\S]*?-\//g, ' ').replace(/--.*$/gm, ' ').replace(/^\s*#guard_msgs.*$/gm, ' ');
const paragraphs = text => bare(text).split(/\n\s*\n/).map(squash).filter(Boolean);
const pad = number => String(number).padStart(2, '0');
// Lesson NN's sources are Reading/LNN.lean and Labs/LabNN.lean. NN comes from the lab's id
// (`lab-05-…`), so lessons can be written out of order; failing that, from the lesson's position.
const lessonNumber = (lesson, index) => lesson.challenges?.[0]?.id?.match(/^lab-(\d\d)-/)?.[1] ?? pad(index + 1);

// Lean prints one "file:line:column: severity: text" header per message; later lines belong to it.
function messages(output) {
  const found = [];
  for (const line of output.split('\n')) {
    const header = line.match(/^.*?:(\d+):\d+: (error|warning|info): (.*)$/);
    if (header) found.push({ line: Number(header[1]), severity: header[2], text: header[3] });
    else if (/^(error|warning): /.test(line)) found.push({ line: 0, severity: line.split(':')[0], text: line.replace(/^\w+: /, '') });
    else if (found.length) found[found.length - 1].text += `\n${line}`;
  }
  return found;
}

function walk(blocks, visit) {
  for (const block of [].concat(blocks ?? [])) {
    if (typeof block === 'string') continue;
    visit(block);
    for (const key of ['pitfall', 'compare', 'aside', 'tip', 'native']) {
      if (block[key] !== undefined) walk(block[key], visit);
    }
    if (block.details) walk(block.body, visit);
  }
}

function filesUnder(dir, prefix = '') {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
    ? filesUnder(path.join(dir, entry.name), `${prefix}${entry.name}/`)
    : [`${prefix}${entry.name}`]);
}

function leanChecks({ courseDir, planted = {}, noHoles = [], standardAxioms = /^(propext|Classical\.choice|Quot\.sound)$/, checkSolutions = false, lessonCheck }) {
  const leanDir = path.join(courseDir, 'lean');
  const id = path.basename(courseDir);
  const labDir = labs.labDirOf(courseDir);
  const lean = (file, extra = []) => {
    const [command, ...args] = leanArgs(leanDir, [file, ...extra]);
    return run(leanDir, command, args);
  };

  return async function checkLean(context) {
    const { all, browser, fail } = context;
    if (spawnSync('lake', ['--version'], { cwd: leanDir, env }).status !== 0) {
      fail('lean', 'Lean is not installed, so the Lean in this course cannot be checked. See https://lean-lang.org/install/');
      return undefined;
    }
    const only = process.env.LEAN_ONLY ? process.env.LEAN_ONLY.split(',').map(number => pad(Number(number))) : null;
    const chosen = number => !only || only.includes(number);

    // 1. Everything quoted or handed out builds cleanly.
    if (!only) {
      const build = await run(leanDir, 'lake', ['build', '--wfail']);
      if (build.code !== 0) fail('lean', `lake build --wfail failed in lean/:\n${build.output.trim()}`);
    } else {
      const sources = only.flatMap(number => [`Reading/L${number}.lean`, `Labs/Lab${number}.lean`]).filter(name => fs.existsSync(path.join(leanDir, name)));
      // As `lake build --wfail` judges a file: any warning or error fails it. (Passing Lean
      // `-DwarningAsError=true` instead is not the same: it also turns warnings pinned by
      // `#guard_msgs` into errors, and Mathlib's linters then add messages of their own.)
      await pool(sources.map(name => async () => {
        const result = await lean(path.join(leanDir, name));
        const problems = messages(result.output).filter(message => message.severity !== 'info');
        if (result.code !== 0 || problems.length) fail('lean', `${name} does not build cleanly:\n${result.output.trim()}`);
      }));
    }

    // 2. The published lab files are current, and the build publishes them.
    const course = JSON.parse(fs.readFileSync(path.join(courseDir, 'course.json'), 'utf8'));
    if (!course.publish?.includes('lab')) fail('lab', 'course.json must publish the lab workspace files');
    const generated = labs.generate(courseDir);
    const published = filesUnder(labDir);
    const regenerate = `run node tools/lean/labs.cjs ${id}`;
    for (const name of Object.keys(generated)) {
      if (!published.includes(name)) fail('lab', `lab/${name} is missing; ${regenerate}`);
      else if (fs.readFileSync(path.join(labDir, name), 'utf8') !== generated[name]) fail('lab', `lab/${name} is out of date; ${regenerate}`);
    }
    for (const name of published) {
      if (!(name in generated)) fail('lab', `lab/${name} is not produced by tools/lean/labs.cjs; remove it`);
    }

    // 3. A starter has holes and nothing else wrong with it; a solution rests on standard axioms.
    const starters = Object.keys(generated).filter(name => /^Lab\d\d\.lean$/.test(name));
    const mine = starters.filter(name => chosen(name.slice(3, 5)));
    const tasks = mine.map(name => async () => {
      const result = await lean(path.join(labDir, name));
      const problems = messages(result.output).filter(message => message.severity !== 'info');
      const isPlanted = message => (planted[name] || []).some(pattern => pattern.test(message.text));
      // A starter can also fail to evaluate a definition that still depends on a hole.
      const expected = message => message.text.includes('sorry') || isPlanted(message);
      if (result.code !== 0 && !problems.some(message => message.severity === 'error' && expected(message))) {
        fail('lab', `${name}: Lean failed to check the starter:\n${result.output.trim()}`);
        return;
      }
      if (noHoles.includes(name)) {
        for (const message of problems) fail('lab', `${name}:${message.line}: this lab has nothing to prove, so its starter should report nothing: ${message.text.split('\n')[0]}`);
        return;
      }
      if (!problems.length) fail('lab', `${name}: the starter has no hole left to fill`);
      for (const message of problems.filter(message => !expected(message))) fail('lab', `${name}:${message.line}: the starter reports more than a hole: ${message.text.split('\n')[0]}`);
    });
    for (const name of mine) {
      const solution = generated[`solutions/${name}`];
      if (!checkSolutions && !solution.includes('#print axioms')) continue;
      tasks.push(async () => {
        const result = await lean(path.join(labDir, 'solutions', name));
        if (result.code !== 0) {
          fail('lab', `solutions/${name}: Lean failed to check the solution:\n${result.output.trim()}`);
          return;
        }
        for (const message of messages(result.output)) {
          const listed = message.text.match(/depends on axioms: \[([^\]]*)\]/);
          const extra = listed ? listed[1].split(',').map(axiom => axiom.trim()).filter(axiom => !standardAxioms.test(axiom)) : [];
          if (extra.length) fail('lab', `solutions/${name}:${message.line}: the solution still depends on ${extra.join(', ')}`);
          else if (checkSolutions && message.severity !== 'info') fail('lab', `solutions/${name}:${message.line}: the solution reports a ${message.severity}: ${message.text.split('\n')[0]}`);
        }
      });
    }
    await pool(tasks);

    // 4 and 5. Check the actual bundle loaded from disk or the served site against both sources.
    const bundle = await browser(() => ({ starters: window.C_LAB_FILES, solutions: window.C_LAB_SOLUTIONS }));
    const python = spawnSync('python3', ['--version']).status === 0;
    const examples = [];
    let quoted = 0;
    for (const [index, lesson] of all.entries()) {
      const number = lessonNumber(lesson, index);
      if (!chosen(number)) continue;
      const lab = `Lab${number}.lean`;
      const readingPath = path.join(leanDir, 'Reading', `L${number}.lean`);
      if (!fs.existsSync(readingPath) || !(lab in generated)) {
        fail(lesson.id, `lesson ${number} needs lean/Reading/L${number}.lean and lean/Labs/${lab}`);
        continue;
      }
      const reading = fs.readFileSync(readingPath, 'utf8');
      const sources = [reading, generated[lab], generated[`solutions/${lab}`]].join('\n');
      const whole = squash(sources);
      const code = squash(bare(sources));
      const quotes = [];
      const collect = (where, reading = false) => block => {
        if (block.shell !== undefined || block.native !== undefined || block.download !== undefined) {
          fail(lesson.id, `${where}: Lean exercises belong in the workspace, without shell, local setup or download blocks`);
        }
        if (reading && block.code !== undefined && (block.lang ?? 'lean') === 'lean') {
          examples.push({ lesson: lesson.id, where, item: block });
        }
        if (block.unchecked) return;
        if (block.code !== undefined) quotes.push({ where, text: block.code, lang: block.lang ?? 'lean' });
        if (block.text !== undefined) quotes.push({ where, text: block.text, lang: 'message' });
      };
      lesson.sections.forEach((section, position) => walk(section.body, collect(`section ${position + 1}`, true)));
      walk(lesson.challenges[0].prompt, collect('lab'));
      lesson.quiz.forEach((question, position) => {
        if (question.code !== undefined && !question.unchecked) quotes.push({ where: `question ${position + 1}`, text: question.code, lang: question.lang ?? 'lean' });
      });
      for (const quote of quotes) {
        quoted += 1;
        const shown = JSON.stringify(quote.text.slice(0, 60));
        if (quote.lang === 'message') {
          if (!whole.includes(squash(quote.text))) fail(lesson.id, `${quote.where}: this message or goal is not in lean/Reading/L${number}.lean: ${shown}`);
        } else if (quote.lang === 'lean') {
          // A question may quote a goal as its `code`; that matches the source whole, as a message does.
          const missing = whole.includes(squash(quote.text)) ? undefined : paragraphs(quote.text).find(paragraph => !code.includes(paragraph));
          if (missing) fail(lesson.id, `${quote.where}: this Lean is not in lean/Reading/L${number}.lean or the lab files: ${JSON.stringify(missing.slice(0, 70))}`);
        } else if (quote.lang === 'python' && python) {
          const parsed = await run(leanDir, 'python3', ['-c', 'import ast, sys; ast.parse(sys.stdin.read())'], quote.text);
          if (parsed.code !== 0) fail(lesson.id, `${quote.where}: this Python does not parse: ${shown}`);
        }
      }
      if (bundle.starters?.[lab] !== generated[lab]) fail(lesson.id, `the workspace starter differs from lab/${lab}`);
      if (bundle.solutions?.[lab] !== generated[`solutions/${lab}`]) fail(lesson.id, `the workspace solution differs from lab/solutions/${lab}`);
      if (lessonCheck) await lessonCheck({ lesson, number, reading, starter: generated[lab], solution: generated[`solutions/${lab}`], fail });
    }
    await require('./examples.cjs')({ profile: id, examples, browser, fail });
    await require('./workspace.cjs')(context);
    const scope = only ? ` (only lesson ${only.join(', ')})` : '';
    return `${all.length} lessons, ${quoted} quoted blocks, ${examples.length} reading examples and ${mine.length} labs checked by Lean${scope}`;
  };
}

module.exports = leanChecks;
module.exports.walk = walk;
module.exports.messages = messages;
