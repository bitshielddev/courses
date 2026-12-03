// Lesson 37: When a product is zero.
(() => {
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;
  (window.C_LESSONS ||= []).push({
    id: "zero-products",
    category: parts[8],
    title: "When a product is zero",
    summary: "Find what a product of zero tells you about its factors, and follow each possibility through a proof.",
    minutes: 25,
    topics: ["Zero products", "Or", "Proof by cases"],
    sections: [
      {
        title: "Catch the zero before multiplying",
        body: [
          "Lesson 36 found the point where two lines meet. A curved graph can meet a line twice. To see how an equation can give you two candidates, start with the multiplication table. Predict these four entries before you run the line.",
          { code: "#eval [(0 * 7 : ℚ), (-4) * 0, 0 * 0, (-4) * 7]", name: "Scratch.lean" },
          { text: "[0, 0, 0, -28]" },
          "The first three products share an output but the zero comes from different places. In the third entry both factors are zero. Read the statement “at least one factor is zero” so that it includes that entry. The fourth product illustrates what happens when both factors have a nonzero size. A negative sign can change the sign of their product, but cannot make its size zero.",
          "On paper there is another way to see why the list of possibilities is complete. Suppose $ab=0$. If $a=0$, you have found a zero factor. If $a$ is nonzero, divide both sides by $a$, as in lesson 24. The result is $b=0$. The assumption needed for division is precisely what the first possibility settled.",
        ],
      },
      {
        title: "Read the alternatives",
        body: [
          { math: "ab=0\\quad\\Longleftrightarrow\\quad a=0\\ \\text{or}\\ b=0", theorem: "zero_factors" },
          {
            code: String.raw`theorem zero_factors (a b : ℝ) : a * b = 0 ↔ a = 0 ∨ b = 0 := by
  exact mul_eq_zero`,
            name: "Scratch.lean",
          },
          "Lean spells “or” with `∨`. Read the right side of the theorem aloud as “a equals zero or b equals zero”. Mathematical “or” allows both. On the left of `↔` is a statement about one multiplication. On the right are two alternatives about the numbers that went into it.",
          "The theorem `mul_eq_zero` supplies the whole equivalence over the reals. Suppose you already have `h` saying that a particular product equals zero. The command `rw [mul_eq_zero] at h` replaces the fact you have with its equivalent pair of alternatives. It does not pick a factor for you.",
        ],
      },
      {
        title: "Open both cases",
        body: [
          "Start with a simpler situation where someone already gives you the alternatives. You know that one of two numbers is zero and that the numbers are equal. What is their sum? Hold on to the fact about equality in each branch.",
          {
            code: String.raw`theorem one_small (a b : ℝ) (h : a = 0 ∨ b = 0) (e : a = b) : a + b = 0 := by
  rcases h with ha | hb
  · linarith
  · linarith`,
            name: "Scratch.lean",
          },
          "The vertical bar in `rcases h with ha | hb` separates cases. In the first goal `ha` says that $a=0$. Together with $a=b$, that makes $b$ zero too. In the second goal `hb` says that $b=0$, so now $a$ is zero as well. The two small bullets justify the same conclusion in different circumstances.",
          {
            pitfall: "Compare with `obtain ⟨ha, hb⟩ := h` from lesson 21. An “and” gives you both facts in one goal. An “or” gives two goals, each with one fact. Using both alternatives at once would let you invent information.",
          },
        ],
      },
      {
        title: "A positive input, whichever factor vanished",
        body: [
          "Suppose $(x-1)(x-3)=0$. There is a quick answer to the question “is x positive?” Try saying it without first deciding which factor vanished. One factor gives $x=1$, which is positive. The other gives $x=3$, which is positive too.",
          {
            code: String.raw`theorem positive_root (x : ℝ) (h : (x - 1) * (x - 3) = 0) : 0 < x := by
  rw [mul_eq_zero] at h
  rcases h with h₁ | h₃
  · linarith
  · linarith`,
            name: "Scratch.lean",
          },
          "Read the proof with your cursor on the rewrite, then on the case split. First `h` changes shape. Only the split creates two goals. In each case the remaining arithmetic is linear, so the same last command succeeds twice. The polynomial in the original hypothesis has disappeared by the time `linarith` starts.",
        ],
      },
      {
        title: "Why six behaves differently",
        body: [
          "Try to build the same argument from $ab=6$. Would it force $a=6$ or $b=6$? Run three different products and compare their factors.",
          { code: "#eval [(2 * 3 : ℚ), (-1) * (-6), (1 / 2) * 12]", name: "Scratch.lean" },
          { text: "[6, 6, 6]" },
          "All three give six. The pair $(2,3)$ alone refutes the proposed conclusion. With $a$ nonzero the equation determines $b=6/a$, but there are infinitely many choices of $a$. Zero is special because dividing zero by any nonzero number still leaves zero. Lesson 38 uses that special value to solve a quadratic completely.",
        ],
      },
    ],
    takeaways: [
      "Over the reals a zero product means at least one factor is zero.",
      "Rewriting a product hypothesis gives an “or”. Splitting it asks you to establish the same conclusion in each case.",
    ],
    quiz: [
      {
        q: "Suppose $ab=0$ for real numbers. Which conclusion must hold?",
        options: [
          { t: "Both factors are zero.", why: "Zero times seven refutes this." },
          { t: "At least one of the factors is zero.", why: "This includes either factor on its own and both together.", ok: true },
          { t: "Exactly one factor is zero.", why: "The pair $(0,0)$ produces zero too." },
        ],
      },
      {
        q: "After `rcases h with h₁ | h₂` for `h : a = 0 ∨ b = 0`, where do the facts go?",
        options: [
          { t: "Both facts are in one goal.", why: "That describes a conjunction." },
          { t: "Lean chooses the more likely one.", why: "A proof must cover every permitted input." },
          { t: "Each goal gets the fact for its own case.", why: "One branch assumes the first alternative and the other assumes the second.", ok: true },
        ],
      },
      {
        q: "You have one goal and a hypothesis with two alternatives. How many goals follow immediately from splitting this hypothesis?",
        options: [
          { t: "Two.", why: "Both branches still have the original conclusion to establish.", ok: true },
          { t: "One.", why: "Rewriting the hypothesis alone keeps one goal. Splitting it creates another." },
          { t: "Zero.", why: "The case split sets up the work. Each case still needs a proof." },
        ],
      },
      {
        q: "Which pair refutes “if $ab=6$, then $a=6$ or $b=6$”?",
        options: [
          { t: "$(6,1)$", why: "Its first factor equals six, so it fits the proposed conclusion." },
          { t: "$(2,3)$", why: "Its product is six and neither factor is six.", ok: true },
          { t: "$(0,6)$", why: "Its product is zero, so the premise fails." },
        ],
      },
      {
        q: "Read `x = 1 ∨ x = 3` aloud.",
        options: [
          { t: "x lies between one and three.", why: "That would allow two, which fits neither equality." },
          { t: "x is both one and three.", why: "That would use “and” and would be impossible." },
          { t: "x equals one or x equals three.", why: "Each disjunct is a complete equality.", ok: true },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-37-zero-products",
        kind: "lab",
        level: "core",
        title: "Track the zero through both cases",
        prompt: [
          "Save Lab37.lean in your maths_workbook project, then work through the numbered exercises in order.",
          ...fetchLab('37'),
          "In exercise 1 recover the crossing point from two equations. Predict the two pairs of products in exercises 2 and 3. In the next three proofs, identify which factor the hypothesis sets to zero before you call `linarith`.",
          "For exercise 7 choose two factors of six and use the same pair in the product and the two inequalities. Record how your pair tests the proposed statement.",
          {
            details: "Compare your explanation",
            body: [
              "Name the factor that vanishes in each branch. State what this gives for x and why the same bound follows in either branch. A counterexample must satisfy the premise and violate both alternatives.",
            ],
          },
          checkLab('37'),
          solution('37'),
        ],
        hints: [
          "In exercise 1 equate the two expressions for y, then substitute once.",
          "For exercise 5, write out the two values allowed by the factors. Each is on the same side of zero.",
          "Rewrite the product hypothesis with `mul_eq_zero` before splitting. After the split, read the equality available in that branch.",
        ],
        checks: [
          "I compared my arithmetic predictions with both printed lists.",
          "My three proofs give the conclusion in both branches.",
          "I recorded a pair with product six and neither factor equal to six.",
        ],
        notes: [
          { label: "Products and predictions", placeholder: "Give both predicted lists and the corresponding Lean output." },
          { label: "Two cases and a counterexample", placeholder: "Explain one proof by cases, then give your counterexample for exercise 7." },
        ],
        reviewNotes: true,
      },
    ],
  });
})();
