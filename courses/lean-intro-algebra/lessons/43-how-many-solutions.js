// Lesson 43: Two, one or none.
(() => {
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;
  (window.C_LESSONS ||= []).push({
    id: "how-many-solutions",
    category: parts[8],
    title: "Two, one or none",
    summary: "Classify a real quadratic by the sign of its discriminant. Prove that a curve misses, touches or crosses the horizontal axis.",
    minutes: 20,
    topics: ["Number of real roots", "Repeated roots", "Graph crossings"],
    sections: [
      {
        title: "Three equations, three pictures",
        body: [
          "Lesson 42 found individual roots by giving the quadratic formula a square witness. Suppose you only need the number of distinct real roots. Predict that count for $x^2+2x+5$, $x^2-4x+4$ and the course quadratic $x^2-4x+3$. Compute their discriminants in that order.",
          { code: "#eval [(2 : ℚ)^2 - 4 * 1 * 5, (-4 : ℚ)^2 - 4 * 1 * 4, (-4 : ℚ)^2 - 4 * 1 * 3]", name: "Scratch.lean" },
          { text: "[-16, 0, 4]" },
          {
            widget: "plot",
            title: "A curve above the axis, a touch and two crossings",
            x: [
              -3.5,
              4.5,
            ],
            y: [
              -2,
              9,
            ],
            xStep: 1,
            yStep: 2,
            curves: [
              { f: x => x * x + 2 * x + 5, label: 'D = −16', labelAt: -1.9 },
              { f: x => x * x - 4 * x + 4, label: 'D = 0', labelAt: 0.45 },
              { f: x => x * x - 4 * x + 3, label: 'D = 4', labelAt: 3.8 },
            ],
            points: [
              { x: -1, y: 4, label: "(-1, 4)" },
              { x: 2, y: 0, label: "(2, 0)" },
            ],
            caption: "The first vertex is above the horizontal axis. The second is on it. The third curve has its vertex one unit below the axis.",
          },
          "Check the vertex heights at x equal to minus one for the first curve and two for the other two.",
          { code: "#eval [((-1 : ℚ)^2 + 2 * (-1) + 5), (2 : ℚ)^2 - 4 * 2 + 4, (2 : ℚ)^2 - 4 * 2 + 3]", name: "Scratch.lean" },
          { text: "[4, 0, -1]" },
          "Imagine increasing the screen resolution until you can see every shallow bend. That would still be a picture over a bounded interval. A proof needs to cover all real inputs. The three discriminants tell you which proof to expect.",
        ],
      },
      {
        title: "None: keep the whole curve above zero",
        body: [
          "Complete the square in $x^2+2x+5$. The first two terms need $(x+1)^2$ and the leftover constant is four. Whatever its input, the square is at least zero, so the output is at least four. The graph cannot cross the axis at a point outside the window either.",
          {
            code: String.raw`theorem no_crossing (x : ℝ) : x^2 + 2 * x + 5 ≠ 0 := by
  intro h
  have hs := sq_nonneg (x + 1)
  linarith`,
            name: "Scratch.lean",
          },
          "The goal `x^2 + 2 * x + 5 ≠ 0` is a way of saying “this input cannot be a solution”. The input is arbitrary. With `intro h` you temporarily suppose its output is zero. The nonnegative square and the alleged zero would force four to be at most zero, and `linarith` detects that contradiction.",
          "The general reason is the identity from lesson 42. At any root, $(2ax+b)^2=D$. A real square cannot equal a negative D. This also explains why using Lean’s default value for a square root of a negative number cannot create a root of the equation. The witness premise of the formula would fail.",
        ],
      },
      {
        title: "One: the two alternatives coincide",
        body: [
          "Now take $x^2-4x+4$. This is exactly $(x-2)^2$. It vanishes when $x=2$. Could another input work? In product form both factors say $x-2$, so the zero-product argument gives the same input in both cases. The reverse direction checks that input in the original polynomial.",
          {
            code: String.raw`theorem one_crossing (x : ℝ) : x^2 - 4 * x + 4 = 0 ↔ x = 2 := by
  constructor
  · intro h
    have hp : (x - 2) * (x - 2) = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · linarith
    · linarith
  · intro h
    rw [h]
    norm_num`,
            name: "Scratch.lean",
          },
          "This is what “a repeated root” counts. The factor occurs twice, while the set of input values contains just one member. The formula tells the same story: when $D=0$, choose $s=0$. Adding or subtracting zero leaves identical numerators, and both denominators are $2a$.",
        ],
      },
      {
        title: "Two: the choices are distinct",
        body: [
          "Return to the last curve. Here $D=4$ and you can choose $s=2$. The formula checks that every input giving zero is three or one, and that both work. Those two numbers differ.",
          {
            code: String.raw`theorem two_crossings (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ x = 3 ∨ x = 1 := by
  have ha : (1 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (1 : ℝ) (-4) 3 = 2 * 2 := by norm_num [discrim]
  have form : x^2 - 4 * x + 3 = 1 * (x * x) + (-4) * x + 3 := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num`,
            name: "Scratch.lean",
          },
          "In general, if $D>0$, take $s=\\sqrt D$. Since $s^2=D>0$, s cannot be zero. Switching from $-b+s$ to $-b-s$ changes the numerator by $2s$, a nonzero quantity. Both are divided by the same nonzero $2a$, so the resulting real numbers stay distinct. This final point matters: a formula listing two expressions need not always list two different numbers.",
          {
            table: {
              head: ["Sign of D", "What happens in the formula", "Distinct real roots"],
              rows: [
                ["Negative", "No real square witness", "0"],
                ["Zero", "The two numerators agree", "1"],
                ["Positive", "A nonzero square root gives different numerators", "2"],
              ],
            },
          },
          "All three rows assume $a\\ne0$. In lesson 44 you will take a fresh quadratic through the full sequence yourself, then use the formula and the root count as independent checks on your calculations.",
        ],
      },
    ],
    takeaways: [
      "For a genuine real quadratic the sign of its discriminant determines the number of distinct real roots.",
      "A completed square can rule out every root by giving a strictly positive lower bound.",
      "One repeated root is one input even though it occurs in two factor positions.",
    ],
    quiz: [
      {
        q: "The discriminant of a real quadratic is $-7$. How many distinct real roots does it have?",
        options: [
          { t: "Zero.", why: "The necessary square witness cannot be negative when squared.", ok: true },
          { t: "One.", why: "A zero discriminant gives one repeated root." },
          { t: "Two.", why: "Two distinct roots require a strictly positive discriminant." },
        ],
      },
      {
        q: "Which drawing corresponds to a discriminant of zero?",
        options: [
          { t: "A curve crossing the axis twice.", why: "Two distinct crossings correspond to positive D." },
          { t: "A parabola touching the axis at its vertex.", why: "The same input solves both branches of the formula.", ok: true },
          { t: "A parabola entirely above the axis.", why: "That picture has no real root." },
        ],
      },
      {
        q: "Which completed form proves at once that a quadratic has no real zero?",
        options: [
          { t: "$(x-2)^2$.", why: "It vanishes at two." },
          { t: "$(x-2)^2-4$.", why: "It vanishes when the bracket is two or minus two." },
          { t: "$(x-2)^2+4$.", why: "Its value is at least four for every real x.", ok: true },
        ],
      },
      {
        q: "What is the only solution to $x^2+6x+9=0$?",
        options: [
          { t: "$3$.", why: "The square is $(x+3)^2$, so substitution of three gives 36." },
          { t: "$-3$.", why: "Only minus three makes that squared bracket zero.", ok: true },
          { t: "$-9$.", why: "Nine is the constant, not the shift inside the square." },
        ],
      },
      {
        q: "Select all the quadratics with no real zero.",
        options: [
          { t: "$x^2+1$.", why: "Every output is at least one.", ok: true },
          { t: "$x^2-1$.", why: "It has roots one and minus one." },
          { t: "$-x^2-4$.", why: "Its outputs are at most minus four. A downward-opening parabola can also miss the axis.", ok: true },
          { t: "$x^2+2x+1$.", why: "It touches the axis at minus one." },
        ],
        kind: "multi",
      },
    ],
    challenges: [
      {
        id: "lab-43-how-many-solutions",
        kind: "lab",
        level: "core",
        title: "Count the roots and justify the count",
        prompt: [
          "Save Lab43.lean in your maths_workbook project, then work through the numbered exercises in order.",
          ...fetchLab('43'),
          "Use the formula in exercise 1. For the four classifications, record the sign as well as the count. Then use each completed square to prove a claim about every real input.",
          "Before writing your final explanation, compare the example with negative discriminant to the one with zero discriminant. Say where each proof uses strict positivity or equality.",
          {
            details: "Compare your explanation",
            body: [
              "Mention the nonzero leading coefficient. For negative D explain why no real witness exists, for zero explain why both answers coincide, and for positive D explain why they differ.",
            ],
          },
          checkLab('43'),
          solution('43'),
        ],
        hints: [
          "If you can write an expression as a nonnegative square plus a positive number, it cannot equal zero.",
          "In exercise 4 factor two outside the square before looking for the remaining constant.",
          "A proof of exactly one root has two directions. Give the necessity argument as well as substituting the candidate.",
        ],
        checks: [
          "I classified all four rows from their discriminants.",
          "My two impossibility proofs apply to arbitrary real inputs.",
          "I proved necessity and sufficiency for the repeated root.",
        ],
        notes: [
          { label: "Four classifications", placeholder: "List each coefficient triple, the discriminant and the distinct root count." },
          { label: "Why the counts differ", placeholder: "Explain all three cases using the two possible numerators and the nonzero denominator." },
        ],
        reviewNotes: true,
      },
    ],
  });
})();
