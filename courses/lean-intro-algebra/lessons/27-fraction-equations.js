// Lesson 27 · Equations with fractions
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'fraction-equations', category: parts[5],
    title: "Equations with fractions",
    summary: "Solve an equation with an unknown denominator. Keep track of the allowed inputs while you find a candidate and check it.",
    minutes: 25, topics: ["Fraction equations", "Changing a hypothesis", "Checking candidates"],
    sections: [
      {
        title: "An equation about a rate",
        body: [
          "Lesson 26 cleared denominators on both sides of an identity. Imagine a transfer of 6 gigabytes that takes x minutes. Its average rate is 3 gigabytes per minute. Before solving anything, write what x measures, why it must be positive in this story, and which consequence of positivity lets you divide.",
          { code: lean`#eval [(6 / 1 : ℚ), 6 / 2, 6 / 3, 6 / 0]`, name: 'Scratch.lean' },
          { text: "[6, 3, 2, 0]" },
          "Only one of these sample times gives 3. The zero in the last position comes from Lean’s convention for division; a zero duration is outside the story. The physical model asks for a positive time. The algebraic argument below works on the slightly larger domain of all nonzero reals, which contains every possible duration.",
          "On paper, start with $6/x=3$. Multiply both sides by the nonzero x to get $6=3x$. Dividing by 3 gives $x=2$. Finally, two minutes fits the story and $6/2=3$. Notice the two different divisors: the first depends on the unknown and needs a condition; the second is a fixed nonzero number.",
        ],
      },
      {
        title: "Choose where the command acts",
        body: [
          "The proof starts with `h : 6 / x = 3` and a goal `x = 2`. Which line contains the denominator you want to clear? It is h. In lesson 26 the fraction was in the goal, so `field_simp` alone was enough. Add `at h` to work on the given equation.",
          { code: lean`theorem six_over (x : ℝ) (hx : x ≠ 0) : 6 / x = 3 ↔ x = 2 := by
  constructor
  · intro h
    field_simp at h
    linarith
  · intro h
    rw [h]
    norm_num`, name: 'Scratch.lean' },
          "Place the cursor after `field_simp at h` in the forward branch. Compare the line labelled h to the goal below the turnstile:",
          { text: "x : ℝ\nhx : x ≠ 0\nh : 6 = x * 3\n⊢ x = 2" },
          "You now have an ordinary linear equation. `linarith` can finish the forward direction. Read the proof from the second bullet as well. Its h has a different type: `x = 2`. Replacing x by 2 in the original quotient leads to a numerical equality. That is the check you made in words.",
          { tip: "Before typing a command, point to its target on the screen. If the goal contains no denominator and one of your hypotheses does, write the name of that hypothesis after `at`." },
        ],
      },
      {
        title: "The only candidate is forbidden",
        body: [
          "Work on paper with $(x+2)/(x-1)=3/(x-1)$. First record $x\\ne1$. Now multiply both sides by the shared nonzero denominator. You get $x+2=3$. There is only one candidate, x equal to 1. Cross-reference it with the domain you recorded before you multiplied. What are the solutions of the equation **on that domain**?",
          "Here is the result in Lean. It says that at every permitted input, the two fractions differ. To prove `A ≠ B`, assume their equality temporarily and derive a contradiction. `hx` is precisely the fact that would be contradicted by `x = 1`.",
          { code: lean`theorem no_admissible_input (x : ℝ) (hx : x ≠ 1) :
    (x + 2) / (x - 1) ≠ 3 / (x - 1) := by
  intro h
  have hd : x - 1 ≠ 0 := sub_ne_zero.mpr hx
  field_simp at h
  exact hx (by linarith)`, name: 'Scratch.lean' },
          "The line with `have` makes the nonzero denominator explicit. The inner proof `by linarith` supplies `x = 1` from the cleared equation. Feeding that equality into `hx` finishes the contradiction. This is the “nothing else works” half from lesson 16 taken to its conclusion: nothing in the domain works at all.",
          "There is a subtlety if you type the bare quotients without any domain. Compare the pair at 1 with the pair at 2.",
          { code: lean`#eval [[((1 + 2) / (1 - 1) : ℚ), 3 / (1 - 1)],
  [((2 + 2) / (2 - 1)), 3 / (2 - 1)]]`, name: 'Scratch.lean' },
          { text: "[[0, 0], [4, 3]]" },
          "The first pair agrees because Lean assigns zero to both divisions by zero. The restricted theorem never said otherwise. The second pair is an allowed test and its two values differ. When writing down a school fraction equation in Lean, include the domain if the original problem only permits denominators different from zero.",
        ],
      },
      {
        title: "Your turn at the end of Part 5",
        body: [
          "Try a second candidate on paper. For $(2x-4)/(x-2)=3$, record the excluded value, then clear the denominator. The candidate comes from $2x-4=3x-6$. Before deciding whether it solves the problem, substitute it back. This time only one side contains a division. Compare the outcome with the two zero quotients from the preceding section.",
          "Exercise 4 asks you to turn this reasoning into a proof. Start the proof by assuming an allowed solution. Use the denominator fact to clear the given equation, derive the candidate, and point to the exact assumption it contradicts. An equation has been solved even when its set of admissible solutions is empty.",
          "You can now carry a domain through a calculation from beginning to end. Lesson 28 turns to powers. When powers later acquire negative exponents, these same questions about reciprocals and zero return.",
        ],
      },
    ],
    takeaways: [
      "Declare the domain before clearing denominators.",
      "`field_simp at h` changes the equation called h and leaves the target in place.",
      "A candidate needs to satisfy the original domain as well as the original equation.",
    ],
    quiz: [
      {
        q: "With a goal `x = 2` and `h : 6 / x = 3`, where does `field_simp at h` act?",
        options: [
          { t: "On every fraction in the file.", why: "The location explicitly names just h." },
          { t: "On the goal only.", why: "The goal is already free of fractions." },
          { t: "On the equation named h.", ok: true, why: "The result can then be used to prove the same target as before." },
        ],
      },
      {
        q: "A denominator is $x-5$. Clearing it produces $x=5$ as the only candidate. Which answer belongs to the original fraction problem with nonzero denominator?",
        options: [
          { t: "There is no admissible solution.", ok: true, why: "The one candidate makes the denominator zero." },
          { t: "Five, because it solves the cleared equation.", why: "That equation was obtained under a condition that five violates." },
          { t: "Zero, because division by zero gives zero in Lean.", why: "The convention gives a value for a quotient. It does not supply an admissible value for x." },
        ],
      },
      {
        q: "Why substitute back after solving a cleared equation?",
        options: [
          { t: "To replace the entire forward argument.", why: "Checking a candidate does not show that you found every candidate." },
          { t: "To establish that the candidate satisfies the original equation on its stated domain.", ok: true, why: "Clearing conditions and algebraic manipulations can leave a candidate that the original problem excludes." },
          { t: "To show that a decimal approximation is close enough.", why: "An exact substitution can establish an equality; a rounded comparison generally cannot." },
        ],
      },
      {
        q: "For an equation with denominator $x+4$, which input must be excluded?",
        options: [
          { t: "4", why: "Four makes this denominator eight." },
          { t: "0", why: "Zero makes this denominator four." },
          { t: "−4", ok: true, why: "At minus four the denominator vanishes." },
        ],
      },
      {
        q: "Which sequence is a complete solution method?",
        options: [
          { t: "Clear, solve, accept every candidate.", why: "The domain and the check in the original equation have disappeared." },
          { t: "Record the domain, clear on that domain, solve, and verify each candidate.", ok: true, why: "This keeps both directions of the solution claim in view." },
          { t: "Guess, substitute, stop at the first success.", why: "Another value could still work." },
        ],
      },
    ],
    challenges: [{
      id: 'lab-27-fraction-equations', kind: 'lab', level: 'core',
      title: "Solve two equations and reject a candidate",
      prompt: [
        ...fetchLab('27'),
        "Save the file in your project. Exercise 1 revisits a subtraction of fractions. For exercises 2 and 3 choose the root yourself and prove both directions. Work exercises 4 and 5 together: one is a Lean proof, the other explains the exact step a careless paper argument might skip.",
        "Keep a separate line in the notebook for each domain. An input can solve a cleared equation while being outside that line. Exercise 6 is optional.",
        checkLab('27'),
        { details: "Compare your explanation with the rubric", body: ["State the original domain, name the multiplier and say why the cleared equation follows on that domain. Check the candidate against the domain before claiming a solution."] },
        solution('27'),
      ],
      hints: [
        "For exercise 3 the factor you need to clear is the entire expression $x-1$. Read the given hypothesis before inventing a new one.",
        "To start exercise 4, `intro h` gives you the equation you suspect is impossible. Convert `hx` to a nonzero difference before clearing h.",
        "To finish a contradiction from `hx : x ≠ 2`, give hx a proof of `x = 2`. The cleared equation is exactly the information for that inner proof.",
      ],
      checks: [
        "Lean accepted my two equivalences and my proof that the forbidden candidate gives no admissible solution.",
        "I checked the original denominators of my accepted answers.",
        "For the rejected candidate I recorded the cleared equation and the value of the original left side at that candidate.",
      ],
      reviewNotes: true,
      notes: [
        { label: "The admissible solutions", placeholder: "For each equation give its domain, candidate, and the check in the original equation." },
        { label: "Where the extra answer came from", placeholder: "State the operation that required a nonzero factor and test the candidate of exercise 4 against that condition." },
      ],
    }],
  });
})();
