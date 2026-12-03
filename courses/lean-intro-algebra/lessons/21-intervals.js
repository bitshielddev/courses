// Lesson 21 · Two conditions at once
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "intervals",
    category: parts[4],
    title: "Two conditions at once",
    minutes: 25,
    summary: "Read an interval as two comparisons. Build a pair of proofs and unpack a pair of hypotheses when you need the bounds separately.",
    topics: [
      "Intervals",
      "Endpoints",
      "Conjunction",
      "obtain",
    ],
    sections: [
      {
        title: "Between two readings",
        body: [
          "Lesson 20 asked for the sign of a multiplier. A machine might give you more information than a sign. Suppose its operating setting must be above 1 and below 3. Both tests apply to the same setting. A setting of 4 easily passes the lower test and still cannot be used.",
          "Lean writes the condition as `1 < x ∧ x < 3`. The mark in the middle reads “and”. In the editor you can enter it by typing `\\and` followed by a space. Mathematicians often write $1<x<3$ in one chain. The Lean spelling makes the two comparisons visible and repeats $x$ in the second one.",
          { code: lean`#eval (1 : ℚ) < 1`, name: "Scratch.lean" },
          { text: lean`false` },
          { code: lean`#eval (1 : ℚ) < 2 ∧ (2 : ℚ) < 3`, name: "Scratch.lean" },
          { text: lean`true` },
          { code: lean`#eval (1 : ℚ) < 3 ∧ (3 : ℚ) < 3`, name: "Scratch.lean" },
          { text: lean`false` },
          {
            widget: 'plot', kicker: 'Number line', title: 'Which points are strictly between 1 and 3?',
            x: [0, 4], y: [0.4, 1.7], xStep: 1, yStep: 3, height: 128, curves: [],
            boxes: [{ x: 1, y: 0.89, w: 2, h: 0.22 }],
            points: value => [
              { x: 1, y: 1, open: true }, { x: 3, y: 1, open: true },
              { x: value, y: 1.43, dot: false, label: 'x ↓' },
            ],
            slider: { label: 'Test x', values: [1, 2, 3], start: 1 },
            readout: x => x === 2 ? 'At 2, both comparisons hold.' : x === 1
              ? 'At 1, the lower comparison fails.' : 'At 3, the upper comparison fails.',
            caption: 'The shaded segment marks the interior. Both circles are open. The pointer tests a value without changing the interval.',
          },
          "Try predicting the result before you move the pointer. At 1, the lower test fails. At 3, the upper one fails. At 2, both pass. Replacing just the last sign by $\\le$ would make the endpoint 3 available and leave everything at the left end alone.",
          {
            compare: "Python can chain comparisons in an expression such as `1 < x < 3`. In the Lean statement, each side of `∧` is a proposition. A proof of their conjunction must establish each one.",
          },
        ],
      },
      {
        title: "Build two proofs",
        body: [
          "Start with a concrete interior value so that the arithmetic takes care of itself. To prove that 2 is inside, you owe a proof of $1<2$ and a proof of $2<3$. The same `constructor` you used for an equivalence in lesson 17 opens two goals here too.",
          {
            code: lean`theorem two_inside : (1 : ℝ) < 2 ∧ (2 : ℝ) < 3 := by
  constructor
  · norm_num
  · norm_num`,
            name: "Scratch.lean",
          },
          "Put the cursor after `constructor` and read the first target. It is the comparison on the left of `∧`. Once the first bullet proves that, the second bullet asks for the comparison on the right. The order of the bullets matters even if the same numerical command happens to close both.",
          "Compare this with a two-way proof. For $P\\iff Q$, each bullet started by assuming one condition and deriving the other. For $P\\land Q$, each bullet starts with a claim to prove directly. There is no new assumption to introduce. Cover the two lines below `constructor` and predict which target the cursor will show in each position.",
          {
            pitfall: "Getting one green bullet, for example by proving only that a setting is below 3, still leaves the other comparison open. A setting of 0 would pass just that one test.",
          },
        ],
      },
      {
        title: "Unpack a given interval",
        body: [
          "Now reverse your role. Someone has already proved the interval condition and handed it to you under one name, `h`. You want to know that the available room up to 3 is positive. On paper, you look inside their statement for $x<3$, then subtract $x$ from both sides. The lower bound is real information but this particular calculation does not need it.",
          {
            code: lean`theorem upper_room (x : ℝ) (h : 1 < x ∧ x < 3) : 0 < 3 - x := by
  obtain ⟨hlo, hhi⟩ := h
  linarith`,
            name: "Scratch.lean",
          },
          "Read `obtain ⟨hlo, hhi⟩ := h` as “take the two component proofs in h and call them hlo and hhi”. The names are yours to choose. Their order follows the two comparisons in the statement. You can type the angle brackets with `\\<` and `\\>` followed by a space in the Lean editor.",
          "For a second target, look at the goal panel after the unpacking step. The recorded state below is what it shows before the arithmetic is done.",
          {
            code: lean`theorem below_four (x : ℝ) (h : 1 < x ∧ x < 3) : x < 4 := by
  obtain ⟨hlo, hhi⟩ := h
  linarith`,
            name: "Scratch.lean",
          },
          {
            text: lean`x : ℝ
hlo : 1 < x
hhi : x < 3
⊢ x < 4`,
          },
          "You can now point to the upper comparison by name. The lower one is available if another calculation needs it. If an intended argument only has one of the two hypotheses in its statement, unpacking cannot manufacture the other.",
        ],
      },
      {
        title: "Transform the whole interval",
        body: [
          "Suppose the readout is twice the setting. An input just above 1 gives a readout just above 2, and an input just below 3 gives a readout just below 6. We can certify this for every allowed input in a single statement.",
          { math: "1<x<3 \\implies 2<2x<6", theorem: "double_interval" },
          {
            code: lean`theorem double_interval (x : ℝ) (h : 1 < x ∧ x < 3) : 2 < 2 * x ∧ 2 * x < 6 := by
  obtain ⟨hlo, hhi⟩ := h
  constructor
  · linarith
  · linarith`,
            name: "Scratch.lean",
          },
          "On paper, begin with the two inequalities in the input condition. Multiply the first by the positive number 2 and obtain $2<2x$. Multiply the second by 2 and obtain $2x<6$. Both comparisons are strict because neither input endpoint belongs to the interval. Joining them gives the readout condition.",
          "There are two independent choices in the Lean proof. The given information is an “and”, so unpack it. The target is another “and”, so build both halves. The two calls to `linarith` face different goals and have the same two input bounds available. In the lab you will also try a scale and an offset together.",
          "As a check, consider negating the input. The smallest possible output would now approach the negative of the largest possible input. Sketch the image of the interval before attempting the stretch. Lesson 22 asks which region of the line can contain a square.",
        ],
      },
    ],
    takeaways: [
      "An interval condition records its lower and upper tests separately.",
      "Use `constructor` to prove both halves of a conjunction and `obtain` to name the two halves of a given one.",
      "A boundary is included exactly when its comparison allows equality.",
    ],
    quiz: [
      {
        q: "Which of these values satisfies $1<x\\le 3$?",
        options: [
          { t: "1", why: "The lower comparison is strict." },
          { t: "0", why: "It is below the lower bound." },
          { t: "4", why: "It exceeds the upper bound." },
          { t: "3", ok: true, why: "It exceeds 1 and equals the permitted upper endpoint." },
        ],
      },
      {
        q: "What does `obtain ⟨lo, hi⟩ := h` give when h proves `1 < x ∧ x < 3`?",
        options: [
          { t: "Two possible values of x.", why: "The setting is still arbitrary within the interval." },
          { t: "Separate proofs of `1 < x` and `x < 3`.", ok: true, why: "The new names follow the left and right sides of the conjunction." },
          { t: "A proof that x equals 2.", why: "Many values besides 2 satisfy the same pair." },
          { t: "Two new goals to prove.", why: "You already have a proof of the conjunction in h." },
        ],
      },
      {
        q: "The target is `0 ≤ y ∧ y < 4`. What does `constructor` ask for?",
        options: [
          { t: "A proof of each comparison, starting with the lower one.", ok: true, why: "Both goals must close to establish an “and”." },
          { t: "A choice of which comparison holds.", why: "Selecting one would not prove both." },
          { t: "A proof that the comparisons imply each other.", why: "That would describe a different target using an equivalence." },
          { t: "A number between 0 and 4.", why: "The variable y is already fixed for this proof." },
        ],
      },
      {
        q: "If $1<x<3$, which interval describes all possible values of $2x$?",
        options: [
          { t: "$1<2x<6$", why: "This admits values below or equal to 2 that cannot arise." },
          { t: "$2\\le 2x\\le 6$", why: "This includes endpoints, but x can equal neither 1 nor 3." },
          { t: "$2<2x<6$", ok: true, why: "Doubling sends 1 to 2 and 3 to 6; both endpoint tests stay strict." },
          { t: "$2<2x<3$", why: "This forgets to double the upper limit." },
        ],
      },
      {
        q: "Read `a ≤ t ∧ t < b` aloud.",
        options: [
          { t: "If a is at most t, then t is below b.", why: "An implication only claims that one fact follows from another." },
          { t: "Either a is at most t or t is below b.", why: "Satisfying just one comparison would not put t in the interval." },
          { t: "t is strictly between a and b.", why: "Equality with a is permitted." },
          { t: "t is at least a and strictly less than b.", ok: true, why: "Both comparisons hold together, with only the left endpoint included." },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-21-intervals",
        kind: "lab",
        level: "core",
        title: "Build intervals and move their endpoints",
        prompt: [
          "Open Lab21.lean in your maths_workbook project.",
          ...fetchLab('21'),
          "Begin with the negative-scale proof. Exercises 2 and 3 ask for a pair of numerical proofs; exercises 4 and 5 instead give you a pair to use. Decide which role the conjunction has by finding it in the hypothesis or in the target.",
          "For exercise 6, mark the two endpoints before and after the transformation. Put your full interval in the statement. Leave the reflected interval for a second pass if you want the stretch.",
          {
            details: "Compare your explanation",
            body: [
              "The image of the included endpoint in exercise 6 is included too. Inputs may equal 0, giving output 1. Inputs stay below 2, so their output stays below 7. A valid proof accounts for each of those two statements.",
            ],
          },
          checkLab('21'),
          solution('21'),
        ],
        hints: [
          "A target joined by `∧` takes `constructor` and two bullets. A given conjunction can be unpacked with `obtain`.",
          "In exercise 5, test x = 9 before deciding whether the margin is strictly positive.",
          "For exercise 6, apply the rule 3x + 1 to both endpoints and copy the appropriate endpoint tests. For exercise 7, negation swaps their order.",
        ],
        checks: [
          "I identified the lower and upper assumptions separately in exercises 4 and 5.",
          "My interval in exercise 6 includes its lower endpoint and passes the test at the excluded upper boundary.",
          "The core proofs check with no errors or hole warnings.",
        ],
        notes: [
          { label: "Endpoint sketches", placeholder: "Draw or describe the intervals before and after the transformation, including which ends are closed." },
          { label: "The unpacked hypothesis", placeholder: "Write what each named half says in exercise 5 and which one proves the desired margin." },
        ],
      },
    ],
  });
})();
