// Lesson 40: Completing the square.
(() => {
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;
  (window.C_LESSONS ||= []).push({
    id: "completing-the-square",
    category: parts[8],
    title: "Completing the square",
    summary: "Find the square hidden in a quadratic, account for the extra constant, and use that form to solve an equation.",
    minutes: 25,
    topics: ["Completing the square", "Halving a coefficient", "Exact roots"],
    sections: [
      {
        title: "When integer factors run out",
        body: [
          "Lesson 39 solved an equation once it had the form “a square equals a number”. How could you make a quadratic take that form? Start with $x^2-4x+1$. At integer inputs around two it gives the following values.",
          {
            code: String.raw`#eval [(0 : ℚ)^2 - 4 * 0 + 1, (1 : ℚ)^2 - 4 * 1 + 1, (2 : ℚ)^2 - 4 * 2 + 1,
  (3 : ℚ)^2 - 4 * 3 + 1, (4 : ℚ)^2 - 4 * 4 + 1]`,
            name: "Scratch.lean",
          },
          { text: "[1, -2, -3, -2, 1]" },
          "The output changes sign between zero and one and again between three and four. Can you find two integers that multiply to $1$ and sum to $-4$? The only possibilities for the pair are $(1,1)$ and $(-1,-1)$, and their sums are $2$ and $-2$. An integer factor search has run out. The values still hint at a mirror around two.",
        ],
      },
      {
        title: "Pay for the missing corner",
        body: [
          "Come back to the familiar expression $x^2-4x+3$. A square that begins with $x^2$ and has a middle term $-4x$ must be $(x-2)^2$. See where the two comes from by expanding $(x-d)^2=x^2-2dx+d^2$. Matching the middle terms asks for $2d=4$.",
          {
            widget: "plot",
            title: "Cut two strips from a square of side five",
            height: 546,
            x: [
              -0.5,
              5.8,
            ],
            y: [
              -0.5,
              5.8,
            ],
            xStep: 1,
            yStep: 1,
            curves: [],
            boxes: [
              { x: 0, y: 0, w: 5, h: 5 },
              { x: 0, y: 3, w: 5, h: 2 },
              { x: 3, y: 0, w: 2, h: 5 },
            ],
            points: [
              { x: 1.5, y: 1.5, dot: false, label: "kept square" },
              { x: 4, y: 4, dot: false, label: "overlap = 4" },
            ],
            caption: "Remove the full top strip and the full right strip, both of width two. Their overlap is the small square in the top right.",
          },
          "With $x=5$, the two full strips have area $10$ each. Starting from 25 and subtracting both gives 5. Yet the remaining square is three by three, with area 9. The corner with area four was subtracted twice. Adding it once gives $25-10-10+4=9$. The same cutting argument works when $x\\ge 2$. Expansion proves the resulting identity even for x values that cannot be lengths in that picture.",
          { code: "#eval [(5 : ℚ)^2, 5 * 2, 5 * 2, (2 : ℚ)^2, (5 - 2 : ℚ)^2]", name: "Scratch.lean" },
          { text: "[25, 10, 10, 4, 9]" },
          {
            code: String.raw`theorem corner (x : ℝ) : x^2 - 4 * x + 4 = (x - 2)^2 := by
  ring`,
            name: "Scratch.lean",
          },
          "Our polynomial has a three where the completed square requires four. Add four to make the square, then subtract one to restore the original constant.",
          {
            code: String.raw`theorem course_square (x : ℝ) : x^2 - 4 * x + 3 = (x - 2)^2 - 1 := by
  ring`,
            name: "Scratch.lean",
          },
        ],
      },
      {
        title: "Find it first, verify it second",
        body: [
          "Try $x^2+6x+2$. Halve $6$ to get $3$. Write $(x+3)^2$ on paper and expand it. The constant you just introduced is $9$, so the original $2$ needs a correction of $2-9=-7$. The result is $(x+3)^2-7$. If you had written $+7$, then setting $x=0$ would already show the mismatch.",
          "With a general middle coefficient b, the number inside the bracket is $b/2$. Squaring adds $(b/2)^2$ to the constant. Subtract that same number outside to keep the value unchanged. Ask `ring` to verify the identity after you have supplied those numbers.",
          {
            code: String.raw`theorem monic_square (b c x : ℝ) : x^2 + b * x + c = (x + b / 2)^2 + (c - (b / 2)^2) := by
  ring`,
            name: "Scratch.lean",
          },
          "For a nonzero leading coefficient a, take a outside the squared term. A middle term $bx$ now requires a shift $b/(2a)$ because twice that shift is multiplied by a. This accounts for the assumption you need if the leading coefficient is a letter. Try the leading-two exercise in the lab, then compare it with this general identity.",
          {
            details: "A leading coefficient a",
            body: [
              {
                code: String.raw`theorem leading_square (a b c x : ℝ) (ha : a ≠ 0) :
    a * x^2 + b * x + c = a * (x + b / (2 * a))^2 + c - b^2 / (4 * a) := by
  field_simp
  ring`,
                name: "Scratch.lean",
              },
            ],
          },
        ],
      },
      {
        title: "Recover exact answers",
        body: [
          "For the course quadratic, setting the completed form equal to zero gives $(x-2)^2=1$. Lesson 39 already found the two solutions. For $x^2-4x+1$, only the correction changes. The completed form is $(x-2)^2-3$, so the bracket is one of the two numbers whose square is three.",
          { math: "x^2-4x+1=0\\quad\\Longleftrightarrow\\quad x=2+\\sqrt3\\ \\text{or}\\ x=2-\\sqrt3", theorem: "irrational_roots" },
          "In Lean, `Real.sq_sqrt` supplies the exact square from lesson 30. The named fact `sq_eq_sq_iff_eq_or_eq_neg` expresses lesson 39’s difference-of-squares argument: equal squares have equal or opposite inputs. After the split, adding two recovers x. In the reverse direction, the same square-root fact evaluates each substitution.",
          {
            code: String.raw`theorem irrational_roots (x : ℝ) : x^2 - 4 * x + 1 = 0 ↔ x = 2 + √3 ∨ x = 2 - √3 := by
  have hs : (√(3 : ℝ))^2 = 3 := Real.sq_sqrt (by norm_num)
  constructor
  · intro h
    have he : (x - 2)^2 = (√(3 : ℝ))^2 := by linarith
    rw [sq_eq_sq_iff_eq_or_eq_neg] at he
    rcases he with hp | hm
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with hp | hm
    · rw [hp]
      linarith
    · rw [hm]
      linarith`,
            name: "Scratch.lean",
          },
          "You have exact answers without a decimal approximation or an integer factorization. Lesson 41 uses the same completed form to answer a different question: how low can the polynomial go?",
        ],
      },
    ],
    takeaways: [
      "For a monic quadratic, halve the coefficient of x for the shift. Subtract the square of the shift from the original constant.",
      "Expansion checks the identity for every real input, including those outside the area picture.",
      "After completing a square, isolate it and account for both possible signs.",
    ],
    quiz: [
      {
        q: "Which number do you halve when completing $x^2-10x+6$?",
        options: [
          { t: "$6$, the constant.", why: "The constant determines the correction after you know the shift." },
          { t: "$1$, the leading coefficient.", why: "This quadratic already has leading coefficient one." },
          { t: "$-10$, the coefficient of x.", why: "Twice the shift must reproduce the middle coefficient.", ok: true },
        ],
      },
      {
        q: "Which form equals $x^2+8x+10$?",
        options: [
          { t: "$(x+4)^2-6$.", why: "Expansion gives a constant of 16, corrected to ten by subtracting six.", ok: true },
          { t: "$(x+8)^2-54$.", why: "Its middle coefficient would be sixteen." },
          { t: "$(x-4)^2-6$.", why: "The middle term would have a minus sign." },
        ],
      },
      {
        q: "A learner rewrites $x^2-6x+11$ as $(x-3)^2+k$. What is k?",
        options: [
          { t: "$9$.", why: "Nine is the constant already inside the square." },
          { t: "$2$.", why: "The square supplies nine and the polynomial needs eleven.", ok: true },
          { t: "$-2$.", why: "That would reduce the constant to seven." },
        ],
      },
      {
        q: "Which earlier method solves $(x-2)^2=3$ after completing the square?",
        options: [
          { t: "The linear-equation rule of lesson 15 alone.", why: "The square retains two possible signs." },
          { t: "Taking one square root and dropping the negative possibility.", why: "That would lose a real answer." },
          { t: "Lesson 39’s two possibilities for the quantity being squared.", why: "Set the bracket equal to the positive or negative square root, then add two.", ok: true },
        ],
      },
      {
        q: "For which real quadratic polynomials can this method produce a completed square?",
        options: [
          { t: "Every one with a nonzero leading coefficient.", why: "Factoring out the leading coefficient makes the shift well defined.", ok: true },
          { t: "Only ones with whole-number roots.", why: "The quadratic with roots two plus or minus the square root of three works too." },
          { t: "Only ones with a positive constant.", why: "The outside correction can have either sign." },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-40-completing-the-square",
        kind: "lab",
        level: "core",
        title: "Make a quadratic into a square",
        prompt: [
          "Save Lab40.lean in your maths_workbook project, then work through the numbered exercises in order.",
          ...fetchLab('40'),
          "Begin with the two roots of nine. For the next four exercises write out what your proposed square contributes to the middle and constant terms before editing the statement.",
          "Exercise 6 uses your second identity to solve an equation. The final optional exercise changes the leading coefficient, so keep the outside factor when you calculate the correction.",
          {
            details: "Compare your explanation",
            body: [
              "Explain why doubling the shift reproduces the middle coefficient. Compute what is added to the constant and account for it outside the square.",
            ],
          },
          checkLab('40'),
          solution('40'),
        ],
        hints: [
          "Use the coefficient of x, including its sign, when choosing the shift.",
          "If the coefficient is five, keep the exact half rather than rounding to an integer.",
          "In exercise 6, the two numbers three units from four are found by adding and subtracting three. Check both in the original equation.",
        ],
        checks: [
          "My four completed squares expand to the original expressions.",
          "I recorded the correction for an example with an odd middle coefficient.",
          "I checked both candidates in the equation from exercise 6.",
        ],
        notes: [
          { label: "Shifts and corrections", placeholder: "List the shift, the constant introduced by squaring and the correction for each polynomial." },
          { label: "From square to solutions", placeholder: "Show both choices of sign and the result of each substitution." },
        ],
        reviewNotes: true,
      },
    ],
  });
})();
