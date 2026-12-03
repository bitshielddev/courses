// Lesson 26 · Fractions with letters
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'algebraic-fractions', category: parts[5],
    title: "Fractions with letters",
    summary: "Add and simplify algebraic fractions. Follow what clearing the denominators does to the goal and keep the original domain with the answer.",
    minutes: 25, topics: ["Common denominators", "Clearing denominators", "Equivalent expressions"],
    sections: [
      {
        title: "Build a common unit",
        body: [
          "Lesson 25 established when a denominator is safe to use. Start with one sixth plus one quarter. A sixth is four twenty-fourths, a quarter is six twenty-fourths, and ten twenty-fourths reduce to five twelfths. Predict which two quantities the next command compares.",
          { code: lean`#eval [(1 / 6 + 1 / 4 : ℚ), (4 + 6) / (6 * 4)]`, name: 'Scratch.lean' },
          { text: "[5 / 12, 5 / 12]" },
          "Twenty-four was convenient because both denominators divide it. You could have used twelve and obtained the same value. Using the product may cost a little arithmetic, but it gives you a recipe that still works when the denominators are letters whose numerical values you do not know.",
          "Write $1/a$ in units of $1/(ab)$. Multiply top and bottom by b to get $b/(ab)$. Likewise $1/b=a/(ab)$. There is a condition on each of these changes. If a or b is zero, multiplying by the corresponding numerator-over-itself no longer multiplies by one.",
        ],
      },
      {
        title: "Put the domain beside the calculation",
        body: [
          "Try two pairs. At $(2,5)$ calculate the original sum and the combined fraction. Then let a be zero and leave b at five. Predict the two values again using the convention in your ledger.",
          { code: lean`#eval [[(1 / 2 + 1 / 5 : ℚ), (2 + 5) / (2 * 5)], [1 / 0 + 1 / 5, (0 + 5) / (0 * 5)]]`, name: 'Scratch.lean' },
          { text: "[[7 / 10, 7 / 10], [1 / 5, 0]]" },
          "At the second pair, the first term of the sum evaluates to zero but the second term still contributes one fifth. The combined fraction has a zero denominator and evaluates to zero. Replacing one expression by the other at this input would change the value. A claim about all inputs would be false.",
          { math: "a\\ne0,\\ b\\ne0\\quad\\Longrightarrow\\quad \\frac1a+\\frac1b=\\frac{a+b}{ab}", theorem: "add_reciprocals" },
          "The proof on paper multiplies the equality by $ab$, which gives $b+a=a+b$. Multiplication by this particular product can be reversed because each of its factors is nonzero. That is why proving the cleared equality proves the original one.",
        ],
      },
      {
        title: "Inspect the step that removes division",
        body: [
          "The new command `field_simp` carries out that multiplication and uses nonzero facts from the context. Read the following script in two passes. First follow the denominators through the paper calculation. Then put the cursor just after `field_simp` to see what is left for `ring`.",
          { code: lean`theorem add_reciprocals (a b : ℝ) (ha : a ≠ 0) (hb : b ≠ 0) :
    1 / a + 1 / b = (a + b) / (a * b) := by
  field_simp
  ring`, name: 'Scratch.lean' },
          { text: "a b : ℝ\nha : a ≠ 0\nhb : b ≠ 0\n⊢ b + a = a + b" },
          "Only the order of two terms remains. This is the kind of identity `ring` already settled in lesson 8. If you move `ring` to the start, it can treat inverses as terms, but it will not supply the missing cancellation argument. There is a mathematical reason for the order of the two steps.",
          { tip: "Read the goal after the first command. Some equalities are already settled by clearing the fractions. If the goal panel is empty, stop there; an extra tactic has nothing to work on." },
        ],
      },
      {
        title: "Cancel a factor of the whole numerator",
        body: [
          "What happens to $(x^2+x)/x$? Factor the numerator first: $x(x+1)$. At any nonzero input, dividing the whole product by x leaves $x+1$. One could also divide both terms of the numerator by x. Cancelling only one occurrence of x while ignoring the other term gives a different answer.",
          { math: "x\\ne0\\quad\\Longrightarrow\\quad \\frac{x^2+x}{x}=x+1", theorem: "cancel_letter" },
          { code: lean`theorem cancel_letter (x : ℝ) (hx : x ≠ 0) : (x^2 + x) / x = x + 1 := by
  field_simp`, name: 'Scratch.lean' },
          "Check the two rules at three and at zero. Which row shows why the condition must travel with the simplified formula?",
          { code: lean`#eval [[((3^2 + 3) / 3 : ℚ), 3 + 1], [((0^2 + 0) / 0), 0 + 1]]`, name: 'Scratch.lean' },
          { text: "[[4, 4], [0, 1]]" },
          "Suppose this simplification is part of a program for pricing a batch of x items. The shortened rule gives a price even at an empty batch. The algebra established the replacement only for a nonempty batch. The shortened rule cannot decide the intended business rule for an empty one.",
        ],
      },
      {
        title: "When clearing stops",
        body: [
          "Remove the hypothesis and look at what the same command does. Run this failing example in a separate scratch block. The output tells you which fraction survived.",
          { code: lean`example (x : ℝ) : (x^2 + x) / x = x + 1 := by
  field_simp`, name: 'Scratch.lean' },
          { text: "error: unsolved goals\nx : ℝ\n⊢ x * (x + 1) / x = x + 1" },
          "The numerator has been factored, but Lean is still being asked to erase an x with no evidence that it is nonzero. The failure alone would not prove the goal false. The zero row from the previous section does: the proposed equality says $0=1$. Restore the condition, or give a separate rule for zero if the application needs one.",
          "Lesson 27 uses the same multiplication on a given equation. You will keep its domain on the page until you have checked the candidate back in the original equation.",
        ],
      },
    ],
    takeaways: [
      "Use a common nonzero denominator to put fractions into the same units.",
      "After `field_simp`, inspect the remaining goal. `ring` can handle a remaining polynomial identity.",
      "A simplified expression agrees with its original on the domain you proved.",
    ],
    quiz: [
      {
        q: "Which denominator will work for $2/a+3/b$ when a and b are nonzero?",
        options: [
          { t: "$a+b$", why: "The sum can be zero even when both inputs are nonzero. It need not contain either factor." },
          { t: "$ab$", ok: true, why: "Each old denominator is a factor, and their product is nonzero." },
          { t: "$2a+3b$", why: "The coefficients in the numerators do not determine a common denominator." },
        ],
      },
      {
        q: "Which facts justify combining $1/a+1/b$ over $ab$?",
        options: [
          { t: "Only $a+b\\ne0$.", why: "At a equal to zero and b equal to five this holds, but the proposed combination fails." },
          { t: "$a\\ne b$.", why: "Different numbers may include zero; equal nonzero numbers work perfectly well." },
          { t: "Both $a\\ne0$ and $b\\ne0$.", ok: true, why: "These are the conditions needed to multiply through by their product and recover the original equation." },
        ],
      },
      {
        q: "With no assumption on x, what does `field_simp` do to the attempted identity $(x^2+x)/x=x+1$ here?",
        options: [
          { t: "It leaves a goal with a division by x.", ok: true, why: "The numerator can be factored, but cancelling x needs evidence that x is nonzero." },
          { t: "It automatically excludes zero from the theorem.", why: "A tactic cannot silently narrow the theorem’s inputs." },
          { t: "It changes the denominator to zero.", why: "A missing hypothesis leaves the value unknown." },
        ],
      },
      {
        q: "At which x do $(x^2+x)/x$ and $x+1$ disagree in Lean’s real arithmetic?",
        options: [
          { t: "−1", why: "Both values are zero." },
          { t: "0", ok: true, why: "Lean gives zero for the quotient, while the simplified expression gives one." },
          { t: "1", why: "Both values are two." },
        ],
      },
      {
        q: "After `field_simp` leaves `b + a = a + b`, which next step fits?",
        options: [
          { t: "Another multiplication by $ab$.", why: "All denominators have already disappeared." },
          { t: "Check the identity at three inputs.", why: "The remaining claim concerns every permitted pair." },
          { t: "Use `ring`.", ok: true, why: "Commutativity gives a polynomial identity." },
        ],
      },
    ],
    challenges: [{
      id: 'lab-26-algebraic-fractions', kind: 'lab', level: 'core',
      title: "Keep the domain with the answer",
      prompt: [
        ...fetchLab('26'),
        "For exercises 1 and 2 supply the nonzero facts. For exercises 3 to 6, predict and write the missing expressions **before** starting the proofs. A tactic that proves an identity is checking your numerator or factor.",
        "For exercise 7 give a counterexample first. Then repair the statement and prove it on the revised domain.",
        checkLab('26'),
        { details: "Compare your explanation with the rubric", body: ["Name both nonzero conditions for a two-denominator sum. For the repaired identity give the actual values on either side at the excluded input."] },
        solution('26'),
      ],
      hints: [
        "A numerator over $ab$ gets one factor from the other denominator. Draw an arrow from each old numerator to its new factor.",
        "For exercise 5 factor x out of both terms. For exercise 6 expand $(x-2)(x+2)$ and compare.",
        "For exercise 7 ask when $t+1$ vanishes. Evaluate the proposed right side at that input.",
      ],
      checks: [
        "I supplied the numerators and simplified expressions in the starter and Lean accepted them.",
        "I recorded one goal after clearing the denominators, or why that step already finished it.",
        "I gave an input where exercise 7’s original statement fails.",
      ],
      reviewNotes: true,
      notes: [
        { label: "Common denominator working", placeholder: "Give one original fraction sum, its domain and the equality left after multiplication." },
        { label: "A simplification with an exclusion", placeholder: "Record the factored numerator, excluded input and the two values at that input." },
      ],
    }],
  });
})();
