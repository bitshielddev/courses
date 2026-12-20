// Checks for this course alone, run by tools/verify.cjs after its lab-course checks.
//
// The shared checks build the Lean sources, verify quoted examples and compare the workspace
// starters and solutions with their sources. See tools/lean/checks.cjs for the rules.
module.exports = require('../../tools/lean/checks.cjs')({
  courseDir: __dirname,
  checkSolutions: true,
  // Faults a starter is meant to show besides its holes: a test that fails until the learner has
  // repaired the program it tests.
  planted: {
    'Lab14.lean': [/Docstring on `#guard_msgs` does not match/],
  },
  // What a finished proof may rest on. Lesson 13's `bv_decide` adds one more, named after its theorem.
  standardAxioms: /^(propext|Classical\.choice|Quot\.sound|.*\._native\.bv_decide\.ax_\d+_\d+)$/,
});
