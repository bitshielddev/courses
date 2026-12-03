// Lesson 42: The quadratic formula.
(() => {
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;
  (window.C_LESSONS ||= []).push({
    id: "quadratic-formula",
    category: parts[8],
    title: "The quadratic formula",
    summary: "Derive the quadratic formula by completing a square. Supply its two assumptions and use the theorem to solve two equations exactly.",
    minutes: 25,
    topics: ["Quadratic formula", "Discriminant", "Nonzero leading coefficient"],
    sections: [
      {
        title: "Make the square without fractions",
        body: [
          "Lesson 40 completed a square by halving a coefficient. With letters for all three coefficients, fractions appear early. Try another route to the same square. Start with $ax^2+bx+c=0$, where $a\\ne0$. Multiply both sides by $4a$. You get $4a^2x^2+4abx+4ac=0$. The first two terms look like the start of a square. Which term is missing?",
          { math: "(2ax+b)^2=4a(ax^2+bx+c)+(b^2-4ac)", theorem: "discriminant_identity" },
          "Expand the left. Its last term is $b^2$. Expand the right. The two copies of $4ac$ cancel, leaving exactly the same three terms. This identity holds at every x. At a solution of the original equation its first bracket on the right vanishes. That leaves just $b^2-4ac$. The expression occurs often enough to have a name, the **discriminant**.",
          {
            code: String.raw`theorem discriminant_identity (a b c x : ℝ) :
    (2 * a * x + b)^2 = 4 * a * (a * x^2 + b * x + c) + (b^2 - 4 * a * c) := by
  ring`,
            name: "Scratch.lean",
          },
          "Write $D=b^2-4ac$. If a real number s satisfies $s^2=D$, the new equation is $(2ax+b)^2=s^2$. Lesson 39 tells you that $2ax+b=s$ or $2ax+b=-s$. In each case subtract b, then divide by $2a$. The two fractions below are the answers. You used the assumption on a at the division step.",
          { math: "x=\\frac{-b+s}{2a}\\qquad\\text{or}\\qquad x=\\frac{-b-s}{2a}" },
        ],
      },
      {
        title: "Read the library theorem",
        body: [
          "Lean calls the discriminant `discrim a b c`. Its formula theorem takes one fact that permits division and one fact about a square. Read `ha` as “the leading coefficient is nonzero” and `hs` as “we can exhibit a square equal to the discriminant”. Here is a real-number version you can read without any of Mathlib’s more general type parameters.",
          {
            code: String.raw`theorem formula_with_witness (a b c s x : ℝ) (ha : a ≠ 0) (hs : discrim a b c = s * s) :
    a * (x * x) + b * x + c = 0 ↔ x = (-b + s) / (2 * a) ∨ x = (-b - s) / (2 * a) := by
  exact quadratic_eq_zero_iff ha hs x`,
            name: "Scratch.lean",
          },
          "The input s is a witness. For a numeric square such as 25, five is a convenient choice. Minus five would also satisfy the premise and would exchange the order of the answers. When $D\\ge0$, the nonnegative real square root gives a witness via `Real.sq_sqrt` from lesson 30. When $D<0$, there is no real witness.",
          "Notice how Lean writes the left side: `a * (x * x) + b * x + c`. A handwritten quadratic often has a subtraction or an implicit leading one. The two forms describe identical arithmetic but can have different syntax. A short identity checked with `ring` will let you rewrite to the form the theorem expects.",
        ],
      },
      {
        title: "Apply it to the familiar two roots",
        body: [
          "Copy the three coefficients of $x^2-4x+3$ with their signs: $a=1$, $b=-4$, $c=3$. Calculate the discriminant before looking for a witness. For comparison, do the same for $2x^2+x-3$.",
          { code: "#eval [(-4 : ℚ)^2 - 4 * 1 * 3, (1 : ℚ)^2 - 4 * 2 * (-3)]", name: "Scratch.lean" },
          { text: "[4, 25]" },
          "For the course quadratic the discriminant is four, so take $s=2$. The two numerators are $4+2$ and $4-2$, and each denominator is two. That gives three and one. In lesson 38 the factors gave them the other way round. Read the two statements as sets of possible inputs and they agree.",
          {
            code: String.raw`theorem course_formula (x : ℝ) : x^2 - 4 * x + 3 = 0 ↔ x = 3 ∨ x = 1 := by
  have ha : (1 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (1 : ℝ) (-4) 3 = 2 * 2 := by norm_num [discrim]
  have form : x^2 - 4 * x + 3 = 1 * (x * x) + (-4) * x + 3 := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num`,
            name: "Scratch.lean",
          },
          "The lines `ha` and `hd` discharge the two assumptions separately. Writing `norm_num [discrim]` asks the numerical tactic to use the definition when it checks the witness. The `form` line connects our spelling to the theorem. Rewriting with that theorem gives the two fractions; the final `norm_num` reduces them to the numbers you already found on paper.",
        ],
      },
      {
        title: "Check a non-monic equation",
        body: [
          "For $2x^2+x-3=0$ the discriminant is $1-4(2)(-3)=25$. Take $s=5$. This time the denominator is four. The two numerators are $-1+5=4$ and $-1-5=-6$. Reduce the fractions all the way, retaining the sign of the second.",
          {
            code: String.raw`theorem second_formula (x : ℝ) : 2 * x^2 + x - 3 = 0 ↔ x = 1 ∨ x = -3 / 2 := by
  have ha : (2 : ℝ) ≠ 0 := by norm_num
  have hd : discrim (2 : ℝ) 1 (-3) = 5 * 5 := by norm_num [discrim]
  have form : 2 * x^2 + x - 3 = 2 * (x * x) + 1 * x + (-3) := by ring
  rw [form, quadratic_eq_zero_iff ha hd]
  norm_num`,
            name: "Scratch.lean",
          },
          "Check the fraction by substitution: twice $9/4$ gives $9/2$. Adding $-3/2$ and subtracting three leaves zero. Substitution is a useful independent check on signs, even though the equivalence has already proved that both roots work.",
        ],
      },
      {
        title: "What changes if the leading coefficient vanishes",
        body: [
          "Try setting $a=0$ on the original page of algebra. The original equation becomes $bx+c=0$. Multiplication by $4a$ now multiplies everything by zero and discards the equation. At the last line the proposed division by $2a$ would divide by zero. The theorem asks for `ha` because those steps can no longer preserve information.",
          "For example, with $a=0$, $b=2$, $c=-6$, solve $2x-6=0$ directly to get three. If b also vanishes, a constant equation can be true for every x or for none. Lesson 43 keeps the quadratic assumption $a\\ne0$ and asks how much the discriminant tells you before you compute any individual root.",
        ],
      },
    ],
    takeaways: [
      "Completing the square produces the quantity $b^2-4ac$.",
      "The formula needs a nonzero leading coefficient and a real witness whose square is the discriminant.",
      "Read the numerator and denominator as whole expressions. Include signs when you copy the coefficients.",
    ],
    quiz: [
      {
        q: "At which step of the derivation do you divide?",
        options: [
          { t: "When you add the missing square to both sides.", why: "Adding a term needs no denominator." },
          { t: "When solving $2ax+b=\\pm s$ for x.", why: "After subtracting b, divide by $2a$. This is where a nonzero a is essential.", ok: true },
          { t: "When you expand $(2ax+b)^2$.", why: "The distributive law covers expansion without division." },
        ],
      },
      {
        q: "Which two facts does `quadratic_eq_zero_iff` require here?",
        options: [
          { t: "That a is positive and b is negative.", why: "The leading coefficient may have either nonzero sign, and b may have any sign." },
          { t: "That a equals one and both roots are integers.", why: "The non-monic worked example has a fractional root." },
          { t: "That a is nonzero and a supplied s squares to the discriminant.", why: "The first protects division. The second turns a square equation into two linear ones.", ok: true },
        ],
      },
      {
        q: "What is $b^2-4ac$ for $2x^2+x-3$?",
        options: [
          { t: "$25$.", why: "The coefficients give $1-4(2)(-3)=1+24$.", ok: true },
          { t: "$-23$.", why: "This drops the minus sign on c." },
          { t: "$13$.", why: "This uses the wrong coefficient multiplier in $4ac$." },
        ],
      },
      {
        q: "For $3x^2+x-2=0$ the discriminant is 25. Which pair does the formula give?",
        options: [
          { t: "$2$ and $-3$.", why: "Those numbers miss the common denominator six." },
          { t: "$2/3$ and $-1$.", why: "The numerators are four and minus six, each divided by six.", ok: true },
          { t: "$1$ and $-2/3$.", why: "Those would use plus b in place of minus b." },
        ],
      },
      {
        q: "With $a=0$ and $b\\ne0$, what remains of the equation?",
        options: [
          { t: "A quadratic with a repeated root.", why: "The quadratic term is absent entirely." },
          { t: "An equation with no possible solution.", why: "For example $2x-6=0$ has solution three." },
          { t: "The linear equation $bx+c=0$.", why: "The earlier linear-equation method now applies.", ok: true },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-42-quadratic-formula",
        kind: "lab",
        level: "core",
        title: "Use the theorem with a square witness",
        prompt: [
          "Save Lab42.lean in your maths_workbook project, then work through the numbered exercises in order.",
          ...fetchLab('42'),
          "Compute the three discriminants on paper in exercise 2 before running your list. For each of the next two exercises supply the leading coefficient, the witness and its check. Write the two fractions before reducing them.",
          "Compare your solution of the course quadratic with its factorization from lesson 38. In the optional last exercise show why the discriminant appears in the first place.",
          {
            details: "Compare your explanation",
            body: [
              "Identify the coefficient that permits division and show that the chosen witness really squares to D. In the comparison explain both the order of the roots and why neither method misses any.",
            ],
          },
          checkLab('42'),
          solution('42'),
        ],
        hints: [
          "Include the minus sign when copying b or c.",
          "Compute the denominator $2a$ once and put it under both numerators.",
          "A `have form` proved by `ring` can put the left side into the theorem’s preferred spelling. Rewrite using that form and the theorem with your two assumptions.",
        ],
        checks: [
          "My discriminant table matches Lean’s output.",
          "Both worked quadratics use the named theorem with a checked witness.",
          "I compared both roots with the earlier factorization.",
        ],
        notes: [
          { label: "Coefficients, witnesses and roots", placeholder: "For both equations give a, b, c, the discriminant, your witness and the two reduced fractions." },
          { label: "Comparison with factoring", placeholder: "Explain why the two methods give the same solution set even if the order differs." },
        ],
        reviewNotes: true,
      },
    ],
  });
})();
