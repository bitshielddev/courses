// Lesson 44 · One quadratic, the whole way
(() => {
  const lean = String.raw;
  const { parts } = window.ALGEBRA;
  const finalTable = lean`def finalTable (x : ℚ) : ℚ := x^2 - 2 * x - 8`;
  const oldQuad = lean`def oldQuad (x : ℚ) : ℚ := x^2 - 4 * x + 3`;

  (window.C_LESSONS ||= []).push({
    id: 'capstone', category: parts[8],
    title: "One quadratic, the whole way",
    summary: "Take one quadratic from an exact table to two proofs of its roots, a proof of its least value, and a comparison of rates on different intervals.",
    minutes: 30, topics: ["Capstone", "Roots and least value", "Average rate of change", "Explaining a proof"],
    sections: [
      {
        title: "Start with a blank page",
        body: [
          "Lesson 43 used the discriminant to tell how many real roots a quadratic has. Today you choose the steps. Your subject is $x^2-2x-8$. Give someone who has never seen it a reason to believe where its graph crosses the axis, where it turns and how its output changes. Start with the workbook if you want to try the brief before seeing the sample points.",
          "Choose rational inputs on either side of zero and make a table. Look for outputs that repeat, inputs that give zero and a place where the outputs switch from decreasing to increasing. The next block provides a rule and a set of inputs for comparison.",
          { code: finalTable, name: 'Lean example' },
          { code: lean`#eval [finalTable (-3), finalTable (-2), finalTable 0, finalTable 1, finalTable 2,
  finalTable 4, finalTable 5]`, name: 'Lean example', leanBefore: finalTable },
          { text: "[7, 0, -8, -9, -8, 0, 7]" },
          {
            widget: 'plot', title: 'The capstone quadratic',
            x: [-4, 6], y: [-11, 10], xStep: 1, yStep: 2,
            curves: [{ f: x => x * x - 2 * x - 8 }],
            points: [-3, -2, 0, 1, 2, 4, 5].map(x => ({ x, y: x * x - 2 * x - 8 })),
            caption: 'The dots are the checked table values. Read the crossings and the lowest point against the axes.'
          },
          "Make two predictions in your notebook. Which inputs seem to give all the zeros? Which output might be the least possible? Ask how much the points themselves establish. A zero in a checked row gives a genuine root. The word **all** in the first prediction and the word **least** in the second each require an argument beyond the table.",
        ],
      },
      {
        title: "What your account has to establish",
        body: [
          "Choose a form of the same polynomial for each question. Try two brackets whose constant terms have the right product and sum. Multiply them out before claiming a factorization. If their product is zero, which theorem tells you what follows? Then reverse the reasoning: does each candidate really make the original expression zero?",
          "For the least value, look for a square and a constant. Which shift inside $(x-h)^2$ reproduces the coefficient of x? Expand it and correct the constant term. Your proof of “least” must do two jobs. Give a bound that holds everywhere and exhibit an input where the output equals the bound. A graph with its lowest sampled point marked only starts that argument.",
          "Finally, take the original coefficients and compute the discriminant. Use `quadratic_eq_zero_iff` with a square witness and the nonzero leading coefficient. Compare the pair it produces with the pair from your factored form. If the order differs, compare the values themselves before hunting for an arithmetic mistake.",
          { details: "Review after your first attempt", body: ["The point of two root proofs is that they begin with different information. One uses the factors you discovered; the other takes only the coefficients and its hypotheses. Your written account should explain why both methods describe the whole solution set.", "For the minimum, find an inequality and a matching equality in your own file. Point to the line where the square being nonnegative enters."] },
        ],
      },
      {
        title: "One more question for the original quadratic",
        body: [
          "Return to $q(x)=x^2-4x+3$, whose first table you saved in lesson 7. What was its average rate of change from 1 to 3? Make a prediction, then change just the right endpoint to 4. The two intervals begin at the same place.",
          { code: oldQuad, name: 'Lean example' },
          { code: lean`#eval [((oldQuad 3 - oldQuad 1) / (3 - 1)), ((oldQuad 4 - oldQuad 1) / (4 - 1))]`, name: 'Lean example', leanBefore: oldQuad },
          { text: "[0, 1]" },
          "On the first interval both endpoints are roots, so the net change is zero even though the curve goes down and back up between them. On the second interval the output increases by 3 across a width of 3. One curve has two different average rates. For a line, lesson 35 showed that changing endpoints could never change the answer.",
          "Compute the numerator on paper with arbitrary endpoints. The two constant terms cancel. The square terms give $(b-a)(b+a)$, and the linear terms give $-4(b-a)$. Take their common factor.",
          { code: lean`theorem quadratic_change (a b : ℝ) :
    (b^2 - 4 * b + 3) - (a^2 - 4 * a + 3) = (b - a) * (a + b - 4) := by
  ring`, name: 'Lean example' },
          { math: "\\frac{q(b)-q(a)}{b-a}=a+b-4\\qquad(a\\ne b)", theorem: "quadratic_rate" },
          { code: lean`theorem quadratic_rate (a b : ℝ) (hab : a ≠ b) :
    ((b^2 - 4 * b + 3) - (a^2 - 4 * a + 3)) / (b - a) = a + b - 4 := by
  have hd : b - a ≠ 0 := sub_ne_zero.mpr (Ne.symm hab)
  field_simp
  ring`, name: 'Lean example' },
          "The numerator identity works even when the endpoints coincide. The quotient proof has an extra assumption because its cancellation uses the width of the interval. At equal endpoints the geometric question about a rate **over an interval** has lost that interval. In exercise 7 repeat the calculation on your capstone polynomial. Predict which coefficient changes the result and which disappears.",
        ],
      },
      {
        title: "Hand the account to a reader",
        body: [
          "Collapse the reference solution and read your explanation on its own. Can a reader reconstruct the variable, the two roots and the least value? Can they point to the premise that made the final division legal? If a sentence says only “by `ring`”, replace it with the identity you asked Lean to check and the reason you chose that identity.",
          "Look back at your notebook. Lesson 3 asked what number type an expression lives in. Lesson 11 asked you to distinguish evidence, a counterexample and a proof. Lesson 17 made you check both directions; lesson 24 put conditions beside a cancellation. All those decisions occur in this one short investigation.",
          "An advanced algebra course can take the same questions to higher-degree polynomials and new families of functions. Calculus later asks how to describe change at a single point of a curve. This course ends with a question you can already answer exactly: how much did the output change between two distinct inputs, and how does that answer depend on the interval?",
        ],
      },
    ],
    takeaways: [
      "A table gives specific values. Factor and complete the square to prove claims about every input.",
      "A least value needs a global bound and an input that attains it.",
      "For the original quadratic the average rate on distinct endpoints is $a+b-4$.",
    ],
    quiz: [
      {
        q: "Which sequence gives a reader a complete account of the roots you found?",
        options: [
          { t: "Spot two zeros in a table, then extrapolate.", why: "The table says nothing about possible roots between or beyond the rows." },
          { t: "Use the table to guess, prove a factorization, use the zero-product rule, and verify the candidates.", ok: true, why: "Factoring explains why there are no other roots and substitution checks the proposed ones." },
          { t: "Compute the vertex and call it the unique root.", why: "A turning point need not be on the horizontal axis." },
        ],
      },
      {
        q: "Which earlier tools match the capstone tasks?",
        options: [
          { t: "Use the slope of a line to prove the least value, and a table to prove all roots.", why: "A line and a quadratic behave differently, and a finite table does not exclude more roots." },
          { t: "Use the zero-product rule to find the smallest output.", why: "That rule detects factors that vanish. It does not order all outputs." },
          { t: "Factor for the roots as in lesson 38; use the completed square for the least value as in lesson 41.", ok: true, why: "The factors control where the product vanishes. The square controls how low the output can be." },
        ],
      },
      {
        q: "For the original $q(x)=x^2-4x+3$, what is the average rate from 1 to 3?",
        options: [
          { t: "0", ok: true, why: "Both endpoints give zero, so the numerator is zero and the width is two." },
          { t: "2", why: "That is the width of the interval. The numerator is the change in output." },
          { t: "−1", why: "Minus one is the least value inside the interval, not the change between endpoints." },
        ],
      },
      {
        q: "Why does the rate proof ask that $a\\ne b$?",
        options: [
          { t: "So the curve has two roots.", why: "The endpoint condition says nothing about whether either output is zero." },
          { t: "It makes the interval width nonzero, so the common factor can be cancelled.", ok: true, why: "The factor is b minus a, exactly the denominator of the average rate." },
          { t: "So the difference in outputs is nonzero.", why: "Different endpoints can give the same output, as 1 and 3 do here." },
        ],
      },
      {
        q: "Select all the evidence a complete written account should include.",
        kind: "multi",
        options: [
          { t: "A reason the factored equation has no further roots.", ok: true, why: "The zero-product theorem exhausts the possible factors." },
          { t: "The claim that all observed rows lie above the minimum, as the entire proof of a minimum.", why: "A finite table cannot rule out lower values at other inputs." },
          { t: "An input that attains the proved lower bound.", ok: true, why: "Attainment makes a lower bound a least value." },
          { t: "The condition needed to divide by the interval width.", ok: true, why: "The denominator must differ from zero." },
        ],
      },
    ],
    challenges: [{
      id: 'lab-44-capstone', kind: 'lab', level: 'core',
      title: "One quadratic from start to finish",
      prompt: [
        "Work through the eight tasks in the workspace. Press **Check** as you finish each proof. Use the graph to read off predictions, and keep their proofs separate in the notebook. Solve for the roots in two ways. Give both a bound and an example attaining the bound.",
        "Exercise 7 changes the original quadratic from the reading back to the capstone quadratic. Compute its rate at two different intervals. In exercise 8 write an account a reader could follow on paper before opening the reference solution.",
        { details: "Compare your explanation with the rubric", body: ["Roots: state the factorization, invoke the zero-product rule, and check both candidates. Include the discriminant check from the original coefficients.", "Minimum: identify the completed square, show it is nonnegative at every input, and give an input where it vanishes.", "Rate: show what factors out of the difference of the outputs. Say why the width must be nonzero and illustrate dependence on the endpoints."] },
      ],
      hints: [
        "For the factors, two constants must multiply to −8 and add to −2. For a completed square, halve the coefficient of x. These are different ways of grouping the same terms.",
        "For the root proof, start with the factorization you proved. In the opposite direction, check what substituting each candidate does.",
        "For the formula, compute the discriminant from the original three coefficients and find a square witness. Supply the arguments to the library theorem in the order from lesson 42.",
        "For the average rate, group the square terms and the linear terms separately. Both groups contain the width of the interval.",
      ],
      checks: [
        "I recorded predictions, then proved which roots are possible and that both work.",
        "My completed square gives a lower bound for every real input, and I showed where it is attained.",
        "The formula gives the same pair of roots as the factors.",
        "I compared two average rates and stated the condition on the endpoints.",
        "I compared my written account with the rubric.",
      ],
      reviewNotes: true,
      notes: [
        { label: "Predictions from my capstone table", placeholder: "Record inputs, outputs, crossings and the turning point you read from the graph." },
        { label: "Two routes to the roots and the minimum", placeholder: "Record your factors, root equivalence, square, lower bound and the discriminant used for the check." },
        { label: "Rates on two intervals", placeholder: "Give the endpoints, outputs and average rates. Explain which steps rely on the endpoints being distinct." },
        { label: "My account of the quadratic", placeholder: "Explain your results in your own words. Separate what the table suggested from what your proofs establish." },
      ],
    }],
  });
})();
