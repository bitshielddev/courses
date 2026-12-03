// Lesson 29. Zero and negative exponents.
(() => {
  const lean = String.raw;
  const tex = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "negative-exponents",
    category: parts[6],
    title: "Zero and negative exponents",
    summary: "Follow a power table backwards, turn negative exponents into reciprocals, and investigate what Lean does when the base or exponent is zero.",
    minutes: 25,
    topics: ["Integer exponents", "Reciprocals", "Exponent types", "Ledger of conventions"],
    sections: [
      {
        title: "Run the table backwards",
        body: [
          "Lesson 28 read $2^3$ as three factors of 2. Draw a row of boxes labelled 3, 2, 1, 0, −1 and −2. Put 8 in the first box. Moving to the right undoes a multiplication by 2. Fill every box before you run the line below.",
          { code: lean`#eval [(2 : ℚ)^3, 2^2, 2^1, 2^0, 2^(-1 : ℤ), 2^(-2 : ℤ)]`, name: "Scratch.lean" },
          { text: lean`[8, 4, 2, 1, 1 / 2, 1 / 4]` },
          "Going from exponent 1 to exponent 0 divides 2 by 2, producing 1. One more step divides 1 by 2. The values below zero are exact fractions. The minus sign in the exponent changes which operation you perform; it gives a positive answer for a positive base.",
          "With 3 in place of 2, the last two boxes would be $1/3$ and $1/9$. With a negative base the magnitude changes by the same rule and the signs alternate. Try predicting the sign three boxes below zero for a base of $-3$.",
        ],
      },
      {
        title: "Zero factors and reciprocal powers",
        body: [
          "If $x$ is nonzero, moving back from $x^1$ to $x^0$ gives $x/x=1$. From there $x^{-1}=1/x$. Another step gives $x^{-2}=1/x^2$. You have used a hypothesis already: division by the base has to undo multiplication by that base.",
          { code: lean`theorem no_factors (x : ℝ) : x^0 = 1 := by
  norm_num`, name: "Scratch.lean" },
          "The statement Lean accepts about exponent zero has no hypothesis. Lesson 28 gives another route to it: a product of zero factors is 1, even when the base is 0. The backwards division argument explains the pattern at nonzero bases. The empty-product convention tells you what Lean defines at every base.",
          { code: lean`theorem inverse_power (x : ℝ) : x^(-1 : ℤ) = 1 / x := by
  rw [zpow_neg_one, one_div]`, name: "Scratch.lean" },
          "Read `(-1 : ℤ)` as the integer minus one. The library spelling of the reciprocal is `x⁻¹`. The first rewrite turns the power into that inverse. The second makes the fraction on the other side use the same spelling.",
        ],
      },
      {
        title: "The exponent has its own type",
        body: [
          "In lesson 3 the same division sign meant different things in different number types. Focus on the exponent in this expression. Predict what Lean will print before you try it.",
          { code: lean`#eval (2 : ℚ) ^ (1 / 2)`, name: "Scratch.lean" },
          { text: lean`1` },
          { code: lean`#eval (1 / 2 : ℕ)`, name: "Scratch.lean" },
          { text: lean`0` },
          "Only the **base** has been labelled ℚ. For this unannotated exponent Lean selects a natural exponent. The division in that exponent is whole-number division, and one divided by two there is zero. The calculation Lean carried out is $2^0$. If you were expecting a square root, the result tells you to inspect the types before trusting the notation on the screen.",
          { code: lean`#eval [(3 / 2 : ℚ)^(-2 : ℤ), (-3 : ℚ)^(-2 : ℤ), (-3 : ℚ)^(-3 : ℤ)]`, name: "Scratch.lean" },
          { text: lean`[4 / 9, 1 / 9, -1 / 27]` },
          "Read the first entry as the reciprocal of $(3/2)^2$. Read the third as the reciprocal of three factors whose product is negative. The annotations on the exponents keep each operation in the intended type.",
        ],
      },
      {
        title: "The point where stepping backwards breaks",
        body: [
          { code: lean`#eval [(0 : ℚ)^0, (0 : ℚ)^(-1 : ℤ), (0 : ℚ) * 0^(-1 : ℤ)]`, name: "Scratch.lean" },
          { text: lean`[1, 0, 0]` },
          "These three entries are useful together. A zero exponent gives the empty product. Exponent −1 gives the inverse of zero, which Lean defines as zero. Multiplying that value by zero still gives zero. The familiar cancellation $x\\,x^{-1}=1$ needs to rule this case out.",
          { math: tex`x\,x^{-1}=1\qquad(x\ne 0)`, theorem: "cancel_inverse_power" },
          { code: lean`theorem cancel_inverse_power (x : ℝ) (hx : x ≠ 0) : x * x^(-1 : ℤ) = 1 := by
  rw [zpow_neg_one]
  exact mul_inv_cancel₀ hx`, name: "Scratch.lean" },
          "The theorem `mul_inv_cancel₀` takes the proof that the base is nonzero. At zero there is no proof of that hypothesis to hand it. This is the same gate as lesson 24’s cancellation of $x/x$. Add both exponent conventions to the ledger you started in lesson 3. Lesson 30 returns to the square-root question directly.",
        ],
      },
    ],
    takeaways: [
      "Negative integer powers of a nonzero base follow the power table backwards by division.",
      "The exponent and base each have their own type. A type annotation on the base does not change the exponent.",
      "Lean defines the zero power as 1 and the inverse of zero as zero. Inverse cancellation needs a nonzero base.",
    ],
    quiz: [
      {
        q: "Continue $8,4,2,1,1/2$ by stepping down one more exponent of 2.",
        options: [
          { t: "0", why: "Subtracting one from the exponent divides the value by two." },
          { t: "$-1/2$", why: "The reciprocal of a positive number is positive." },
          { t: "$1/4$", ok: true, why: "Dividing $1/2$ by 2 gives $1/4$." },
          { t: "$1/3$", why: "The denominator doubles at each step." },
        ],
      },
      {
        q: "What is $x^0$ in Lean when $x$ is a real number?",
        options: [
          { t: "1 for every $x$", ok: true, why: "It is the empty product, including at a zero base." },
          { t: "0 for every $x$", why: "Zero counts the factors. The neutral element for multiplying them is 1." },
          { t: "$x$", why: "That is $x^1$." },
          { t: "1 only if $x$ is positive", why: "The zero-power theorem requires no sign hypothesis." },
        ],
      },
      {
        q: "Why does Lean print 1 for `(2 : ℚ) ^ (1 / 2)`?",
        options: [
          { t: "Rational powers are rounded to a whole number.", why: "The base is rational but the exponent in this expression uses natural-number division." },
          { t: "The real square root of 2 is 1.", why: "The command never asked Lean for a square root." },
          { t: "Every rational number raised to a fraction is 1.", why: "The type chosen for this particular exponent explains the result." },
          { t: "The unannotated exponent is natural and its division gives 0.", ok: true, why: "Lean then evaluates the zero power of 2." },
        ],
      },
      {
        q: "For $x\\ne 0$, which fraction equals $x^{-2}$?",
        options: [
          { t: "$-x^2$", why: "The minus belongs to the exponent. It does not negate the output." },
          { t: "$1/x^2$", ok: true, why: "Two backward steps divide 1 by $x$ twice." },
          { t: "$1/(2x)$", why: "A square multiplies $x$ by itself, not by the number 2." },
          { t: "$x^2/1$", why: "This would advance two steps from exponent zero." },
        ],
      },
      {
        q: "Which equality requires a nonzero base in Lean?",
        options: [
          { t: "$x^0=1$", why: "The empty product convention works also at zero." },
          { t: "$x^1=x$", why: "One factor is simply the base." },
          { t: "$x\\,x^{-1}=1$", ok: true, why: "At zero the product on the left is zero." },
          { t: "$x^2=x\\cdot x$", why: "Two factors can be multiplied at any base." },
        ],
      },
    ],
    challenges: [{
      id: "lab-29-negative-exponents", kind: "lab", level: "core", title: "Follow the exponent below zero",
      prompt: [
        "Download the lab and open it in your maths_workbook project.",
        ...fetchLab("29"),
        "Write the first power law using lesson 28’s factor count. Predict each fraction in exercises 2 and 3 before evaluating it. In exercise 5 look at the parity of the exponent as well as its sign.",
        "Open Read earlier observations and find the ledger from lessons 3 and 24. Add the type of the exponent and the value Lean assigns to the inverse of zero. The last repair is optional.",
        { details: "Compare your explanation", body: ["At a nonzero base the backwards step divides by the base. The empty product defines the zero power at every base. The inverse of zero is zero in Lean, so multiplying by the inverse can only be cancelled under a nonzero assumption."] },
        checkLab("29"),
        solution("29"),
      ],
      hints: [
        "Write the square of 2/3 first. Then ask which number multiplies it to give 1.",
        "The two rewrites in exercise 4 make both sides spell the inverse the same way.",
        "For the optional repair, find the first base that breaks the conclusion. Exclude precisely that base.",
      ],
      checks: [
        "I calculated the negative powers and checked the exact fractions in Lean.",
        "My ledger entry includes the type Lean inferred for the exponent 1/2 and the value of zero to exponent −1.",
        "Every required proof checks in the downloaded file.",
      ],
      notes: [
        { label: "Two predictions", placeholder: "Record the signed fractions from exercises 2, 3 and 5 and how you chose their signs." },
        { label: "Ledger of conventions", placeholder: "Write the base type and exponent type for the two examples, and the hypothesis that lets inverse cancellation work." },
      ],
    }],
  });
})();
