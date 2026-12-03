// Checks for this course alone, run by tools/verify.cjs after its lab-course checks.
//
// The shared Lean checks in tools/lean/checks.cjs make Lean itself accept everything the lessons
// quote and hand out: the reading files and lab sources build with no warnings, lab/ is current,
// each starter reports only its holes, every quoted block comes from the lesson's sources, and
// each lesson links its own lab files. That file explains each rule.
//
// Needs Lean: https://lean-lang.org/install/ (elan reads the version from lean/lean-toolchain).
module.exports = require('../../tools/lean/checks.cjs')({
  courseDir: __dirname,
  // Faults a starter is meant to show besides its holes: a test that fails until the learner has
  // repaired the program it tests.
  planted: {
    'Lab14.lean': [/Docstring on `#guard_msgs` does not match/],
  },
  // What a finished proof may rest on. Lesson 13's `bv_decide` adds one more, named after its theorem.
  standardAxioms: /^(propext|Classical\.choice|Quot\.sound|.*\._native\.bv_decide\.ax_\d+_\d+)$/,
});
