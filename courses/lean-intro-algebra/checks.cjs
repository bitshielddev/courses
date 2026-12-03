// Checks for this course alone, run by tools/verify.cjs after its lab-course checks.
//
// The shared Lean checks (tools/lean/checks.cjs) make Lean accept everything the lessons quote and
// hand out: the reading files and lab sources build with no warnings, lab/ is current, each
// starter reports only its holes, every quoted block comes from the lesson's sources, and each
// lesson links its own lab files. This course also requires every published solution to run
// clean in a learner's project (`checkSolutions`), and adds five rules of its own:
//
//   6. A lab file starts with `module` and `public import Mathlib`, imports nothing else, opens
//      `public section` and declares no axiom. That is what makes it run cleanly in the project
//      lesson 1 creates. Without `module`, Lake warns about Mathlib's module system on every check
//      (for a file outside a library no setting turns that off); with a plain `import`, public
//      statements cannot mention ℝ.
//   7. A lab uses only the Lean its lesson or an earlier one has introduced (the tables below).
//   8. A displayed formula that names its Lean theorem (`{ math, theorem }`) names something the
//      lesson's reading file mentions, so the formula and the Lean statement stay a pair.
//   9. A lesson's reading file keeps to the same tables, so a lesson cannot bring in a proof
//      command early, or one the course does not teach. Rules 7 and 9 are how the plan's pace
//      (one new proof command a lesson at most) is checked and not only promised. A lesson that
//      has to show a command it does not teach is listed in `shown`.
//  10. A lesson has five questions and at most 25 minutes of reading, and its lab has between
//      four and eight numbered exercises.
//
// Needs Lean and this course's Mathlib: run `lake update` once in lean/ (about 7 GB).
const leanChecks = require('../../tools/lean/checks.cjs');

// The lesson that introduces each proof command. Section 4 of docs/lean-intro-algebra-plan.md
// keeps the same order. `sorry` is the hole a lab leaves, so no lab before lesson 4 has one.
const introduced = {
  norm_num: 4, sorry: 4,
  ring: 8,
  plausible: 11,
  rw: 13,
  calc: 14,
  linarith: 15,
  constructor: 17, intro: 17,
  exact: 20,
  obtain: 21,
  positivity: 22,
  have: 23,
  field_simp: 26,
  unfold: 32,
  rcases: 37,
  left: 38, right: 38,
};
// Other Lean, by the lesson that introduces it. Each is found by its pattern.
const syntax = {
  '#check': [3, /#check/],
  example: [4, /(^|\s)example(\s|$)/m],
  'ℝ': [6, /ℝ/],
  def: [7, /(^|\s)def\s/m],
  theorem: [8, /(^|\s)theorem\s/m],
  '↔': [17, /↔/],
  '∧': [21, /∧/],
  'at h': [27, /\sat\s+[a-zA-Z]/],
  '√': [30, /√/],
  '∨': [37, /∨/],
};
// Left for the later courses.
const later = ['simp', 'nlinarith', 'gcongr', 'use', 'specialize', 'induction', 'apply', 'refine', 'rintro', 'linear_combination', 'rfl', 'push_cast', 'funext', 'dsimp', 'split_ifs', 'fun_prop', 'convert', 'simpa', 'exact_mod_cast', 'by_contra', 'by_cases', 'cases', 'push', 'show', 'suffices', 'contrapose', 'ext', 'congr', 'abel', 'nlinarith!', 'linarith!'];
const laterSyntax = { '∀': /∀/, '∃': /∃/, 'fun': /(^|[^\w.'])(fun|λ)\s/ };
// Proof commands no lab or lesson uses: they decide too much, or hide the step a lesson is about.
const never = ['decide', 'omega', 'aesop', 'grind', 'tauto', 'simp_all', 'norm_cast', 'bound', 'ring_nf', 'polyrith', 'trivial', 'exact?', 'apply?', 'rw?', 'push_neg', 'native_decide'];
// Lessons that show a command they do not teach, in the reading only: { lesson: [names] }.
const shown = {};
// Lessons longer than 25 minutes on purpose: the capstone.
const longer = { 44: 30 };

const header = /^module\n\npublic import Mathlib\n/;
const stripComments = text => text.replace(/\/-[\s\S]*?-\//g, ' ').replace(/--.*$/gm, ' ').replace(/"(?:[^"\\]|\\.)*"/g, '""');
const uses = (source, name) => new RegExp(`(^|[^\\w.'])${name.replace(/[?!]/g, '\\$&')}(?![\\w'?!])`, 'm').test(source);

// What `code` uses that lesson `number` may not: [name, why] pairs.
function tooEarly(code, number, allowed = []) {
  const found = [];
  for (const [name, at] of Object.entries(introduced)) {
    if (at > number && !allowed.includes(name) && uses(code, name)) found.push([name, `which lesson ${at} introduces`]);
  }
  for (const [name, [at, pattern]] of Object.entries(syntax)) {
    if (at > number && !allowed.includes(name) && pattern.test(code)) found.push([name, `which lesson ${at} introduces`]);
  }
  for (const name of later) {
    if (!allowed.includes(name) && uses(code, name)) found.push([name, 'which this course leaves for a later one']);
  }
  for (const [name, pattern] of Object.entries(laterSyntax)) {
    if (!allowed.includes(name) && pattern.test(code)) found.push([name, 'which this course leaves for a later one']);
  }
  for (const name of never) {
    if (!allowed.includes(name) && uses(code, name)) found.push([name, 'which this course never uses']);
  }
  return found;
}

function walkMath(blocks, visit) {
  for (const block of [].concat(blocks ?? [])) {
    if (!block || typeof block !== 'object') continue;
    if (block.math !== undefined) visit(block);
    for (const key of ['pitfall', 'compare', 'aside', 'tip', 'native']) walkMath(block[key], visit);
    if (block.details) walkMath(block.body, visit);
  }
}

module.exports = leanChecks({
  courseDir: __dirname,
  checkSolutions: true,
  // Lessons 1 to 3 come before `sorry`, so their labs only compute.
  noHoles: ['Lab01.lean', 'Lab02.lean', 'Lab03.lean'],
  async lessonCheck({ lesson, number, reading, starter, solution, fail }) {
    const lesson_ = Number(number);
    // 6. The header that keeps a learner's check clean.
    for (const [name, text] of [[`lab/Lab${number}.lean`, starter], [`lab/solutions/Lab${number}.lean`, solution]]) {
      if (!header.test(text)) fail(lesson.id, `${name} must start with "module", a blank line, then "public import Mathlib"`);
      const imports = text.match(/^(public )?import .*/gm) || [];
      if (imports.length !== 1) fail(lesson.id, `${name} imports ${imports.join(', ')}; a lab imports Mathlib and nothing else`);
      if (!/^public section$/m.test(text)) fail(lesson.id, `${name} needs a "public section" line after its header`);
      if (/^\s*axiom\s/m.test(stripComments(text))) fail(lesson.id, `${name} declares an axiom`);
    }
    // 7. A lab uses only Lean the learner has met.
    for (const [name, why] of tooEarly(stripComments(`${starter}\n${solution}`), lesson_)) {
      fail(lesson.id, `lab ${number} uses \`${name}\`, ${why}`);
    }
    // 8. A displayed formula's theorem is one the reading file mentions.
    const visit = block => {
      if (block.theorem && !reading.includes(block.theorem)) fail(lesson.id, `the formula ${JSON.stringify(block.math.slice(0, 40))} names \`${block.theorem}\`, which lean/Reading/L${number}.lean does not mention`);
    };
    lesson.sections.forEach(section => walkMath(section.body, visit));
    walkMath(lesson.challenges[0].prompt, visit);
    // 9. The reading keeps to the same order.
    for (const [name, why] of tooEarly(stripComments(reading), lesson_, shown[lesson_])) {
      fail(lesson.id, `lean/Reading/L${number}.lean uses \`${name}\`, ${why}`);
    }
    // 10. The size of a lesson.
    if (lesson.quiz.length !== 5) fail(lesson.id, `has ${lesson.quiz.length} questions; a lesson in this course has 5`);
    const limit = longer[lesson_] ?? 25;
    if (lesson.minutes > limit) fail(lesson.id, `is ${lesson.minutes} minutes; the limit is ${limit}`);
    // A heading may start on the same line as its Lean documentation comment.
    const exercises = (starter.match(/^(?:\/-!\s+)?### \d+\./gm) || []).length;
    if (exercises < 4 || exercises > 8) fail(lesson.id, `lab ${number} has ${exercises} numbered exercises ("### N. …"); a lab has 4 to 8`);
  },
});
