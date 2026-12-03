// Lesson 38: Solving by factoring.
(() => {
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;
  (window.C_LESSONS ||= []).push({
    id: "solving-by-factoring",
    category: parts[8],
    title: "Solving by factoring",
    summary: "Turn a factorization into the complete solution of an equation, then check both answers against the original expression.",
    minutes: 25,
    topics: ["Factoring", "Choosing an alternative", "Two directions"],
    sections: [
      {
        title: "The missing rows of a table",
        body: [
          "Bring back your notebook entry “The table of x² − 4x + 3” from lesson 7. Lesson 33 drew a point for each input in that table. Which points lie on the horizontal axis? Calculate the middle five rows again.",
          {
            code: String.raw`#eval [(0 : ℚ)^2 - 4 * 0 + 3, (1 : ℚ)^2 - 4 * 1 + 3, (2 : ℚ)^2 - 4 * 2 + 3,
  (3 : ℚ)^2 - 4 * 3 + 3, (4 : ℚ)^2 - 4 * 4 + 3]`,
            name: "Scratch.lean",
          },
          { text: "[3, 0, -1, 0, 3]" },
          "Two rows have output zero. A table can show that $1$ and $3$ work. It leaves out $1/2$, $9/4$ and every irrational input, so it cannot tell you that its two zeros are the only ones. Find that missing guarantee using the factorization from lesson 10.",
          {
            code: String.raw`theorem course_factors (x : ℝ) : x^2 - 4 * x + 3 = (x - 1) * (x - 3) := by
  ring`,
            name: "Scratch.lean",
          },
          "The equation now says that $(x-1)(x-3)=0$. Lesson 37 leaves two cases. In the first, $x-1=0$ and adding one gives $x=1$. In the second, adding three to $x-3=0$ gives $x=3$.",
        ],
      },
      {
        title: "Construct an “or”",
        body: [
          "An “or” can occur on either side of the goal panel. If it is a fact you have, the split must cover both possibilities. If it is what you must prove, evidence for one alternative is enough. Here the hypothesis tells you which one.",
          {
            code: String.raw`theorem choose_three (x : ℝ) (h : x - 3 = 0) : x = 1 ∨ x = 3 := by
  right
  linarith`,
            name: "Scratch.lean",
          },
          "Just before `right`, the goal is `x = 1 ∨ x = 3`. Just after it, the goal is `x = 3`. The word `right` refers to the written order of the alternatives. It says nothing about where three lies on the number line. In the other factor case you would choose `left` and prove `x = 1`.",
        ],
      },
      {
        title: "Solve in both directions",
        body: [
          { math: "x^2-4x+3=0\\quad\\Longleftrightarrow\\quad x=1\\ \\text{or}\\ x=3", theorem: "course_roots" },
          "Read the forward direction as a completeness check on your list. Start with any real solution. Turn its equation into a statement about a product, split the product, then choose the answer branch it justifies. The backward direction checks the list for impostors. Take a listed input and substitute it into the original expression.",
          {
            code: String.raw`theorem course_roots (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ x = 1 ∨ x = 3 := by
  constructor
  · intro h
    have hp : (x - 1) * (x - 3) = 0 := by
      calc
        (x - 1) * (x - 3) = x^2 - 4 * x + 3 := by ring
        _ = 0 := h
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with h₁ | h₂
    · rw [h₁]
      norm_num
    · rw [h₂]
      norm_num`,
            name: "Scratch.lean",
          },
          "In the `calc` block, `ring` checks the change of form for every x. The next line uses `h` because only a solution gives zero. Keep these two reasons separate on paper. If `ring` alone could show the whole product were zero for every input, the row at $x=2$ would contradict it.",
          "At the end, `rw [h₁]` and `rw [h₂]` each replace x by a concrete value. Read the resulting arithmetic before running `norm_num`. For one you get $1-4+3$; for three you get $9-12+3$. Both are zero.",
        ],
      },
      {
        title: "What the crossings tell you",
        body: [
          {
            widget: "plot",
            title: "Zeros of the course quadratic",
            x: [
              -1,
              5,
            ],
            y: [
              -2,
              9,
            ],
            xStep: 1,
            yStep: 2,
            curves: [{ f: x => x * x - 4 * x + 3 }],
            points: [
              { x: 1, y: 0, label: "(1, 0)" },
              { x: 3, y: 0, label: "(3, 0)" },
            ],
            caption: "Each marked point has height zero. The equivalence accounts for every such point on the full graph.",
          },
          "Suppose the drawing extended ten times as far. Could another zero appear? It would still satisfy the left side of the theorem, so its input would have to be one or three. The proof gives a reason independent of the size of the window and the resolution of the picture.",
          "In the lab you will prove each direction separately before joining them. Lesson 39 keeps the same machinery and uses it to explain why undoing a square can give two answers.",
        ],
      },
    ],
    takeaways: [
      "A factorization is an identity at every input. Setting the product to zero adds a condition.",
      "Use `left` or `right` when an alternative is your goal. Use `rcases` when the alternatives are given.",
      "Each crossing has output zero. An equivalence accounts for all crossings.",
    ],
    quiz: [
      {
        q: "What solves $(x+2)(x-5)=0$?",
        options: [
          { t: "$2$ or $-5$.", why: "Those signs come from copying the constants directly instead of setting each factor to zero." },
          { t: "$-10$ only.", why: "Multiplying constants does not solve the product equation." },
          { t: "$-2$ or $5$.", why: "Each value makes one factor zero and the zero-product rule rules out anything else.", ok: true },
        ],
      },
      {
        q: "The goal is `x = -2 ∨ x = 5`. What goal does `left` leave?",
        options: [
          { t: "`x = -2`", why: "The first written alternative becomes the goal.", ok: true },
          { t: "`x = 5`", why: "That is the second alternative." },
          { t: "Both equalities.", why: "To construct an “or”, one justified alternative is enough." },
        ],
      },
      {
        q: "Where do splitting and choosing enter the forward proof?",
        options: [
          { t: "Choose a root first, then split the goal with `rcases`.", why: "The vanishing factor determines which root you can justify." },
          { t: "Split the given factor alternatives, then choose the matching root in each branch.", why: "The input alternative is evidence; the output alternative is a goal.", ok: true },
          { t: "Choose both roots in the same branch.", why: "One value of x cannot equal two distinct roots." },
        ],
      },
      {
        q: "Which product expands to $x^2+x-6$?",
        options: [
          { t: "$(x-3)(x+2)$", why: "The middle term here is negative x." },
          { t: "$(x+3)(x+2)$", why: "The constant would be positive six." },
          { t: "$(x+3)(x-2)$", why: "The cross terms are three x and minus two x, and the constants multiply to minus six.", ok: true },
        ],
      },
      {
        q: "Which feature of a graph represents a solution of $q(x)=0$?",
        options: [
          { t: "A point where the graph meets the vertical axis.", why: "That fixes the input at zero. The output can be anything." },
          { t: "A point on the horizontal axis.", why: "Its height is zero, so its input solves the equation.", ok: true },
          { t: "The lowest point, whatever its height.", why: "The course quadratic reaches height minus one at its lowest point." },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-38-solving-by-factoring",
        kind: "lab",
        level: "core",
        title: "Prove that the list is complete",
        prompt: [
          "Save Lab38.lean in your maths_workbook project, then work through the numbered exercises in order.",
          ...fetchLab('38'),
          "Use your earlier table to predict the roots. In exercises 4 and 5 keep separate statements for “any solution is listed” and “every listed value works”. Exercise 6 asks you to call those two theorems. In exercise 7 choose factors for a different polynomial.",
          {
            details: "Compare your explanation",
            body: [
              "Explain where a zero product occurs, what each case implies and why substitution checks the converse. Point to the two zero-height rows in your earlier table.",
            ],
          },
          checkLab('38'),
          solution('38'),
        ],
        hints: [
          "A factor `x + 3` vanishes when x is minus three.",
          "In exercise 4 a short `calc` can turn the product into the polynomial, then use the given equation.",
          "In exercise 6, after `constructor` each earlier theorem needs the input x. Its remaining hypothesis matches the implication you must prove.",
        ],
        checks: [
          "I proved both directions individually and used them in the equivalence.",
          "The graph crossings agree with the roots of my checked statement.",
          "I factored the final polynomial and checked each root in it.",
        ],
        notes: [
          { label: "A complete list of roots", placeholder: "Record each factor, the root it gives and the direction that excludes other roots." },
          { label: "The second quadratic", placeholder: "Give your factors, your two roots, and the output after substituting each one." },
        ],
        reviewNotes: true,
      },
    ],
  });
})();
