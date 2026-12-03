// Lesson 22 · Squares are never negative
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "squares",
    category: parts[4],
    title: "Squares are never negative",
    minutes: 20,
    summary: "Explain why squaring any real number gives a nonnegative result. Use that fact to prove sign claims and find the point where a proof needs more algebra.",
    topics: [
      "Sign of a square",
      "Strict positivity",
      "sq_nonneg",
      "positivity",
    ],
    sections: [
      {
        title: "Three inputs and their squares",
        body: [
          "Lesson 21 tracked where numbers go after multiplying by a fixed scale. Try a different operation. Give a number its own value as the multiplier. Predict the squares of $-3$, $0$, and $3$. For each, first write the sign you expect and then the actual value.",
          { code: lean`#eval [(-3 : ℚ)^2, (0 : ℚ)^2, (3 : ℚ)^2]`, name: "Scratch.lean" },
          { text: lean`[9, 0, 9]` },
          "Two different inputs landed on the same positive number. The middle one landed exactly on zero. Any rule about **every** square has to admit all three rows, including that middle one. The candidate statement is that every square is nonnegative, meaning greater than or equal to zero.",
          { code: lean`#eval [(-2 : ℚ)^2, -(2 : ℚ)^2, (-1 / 2 : ℚ)^2]`, name: "Scratch.lean" },
          { text: lean`[4, -4, 1 / 4]` },
          "Examine the first and second outputs closely. Squaring a negative input puts the negative sign inside the base. A negative sign written before an unparenthesized power is applied after the squaring. The last entry uses a negative fraction, so the pattern reaches beyond the whole numbers. Can you predict which other fraction has the same square as that last entry?",
        ],
      },
      {
        title: "Why the sign holds for every input",
        body: [
          "Start with a positive input $x$. Multiplying $0<x$ by the positive number $x$ keeps the direction, and $0x<xx$ says exactly $0<x^2$. If $x$ is negative, start with $x<0$ instead. Multiply by the negative number $x$. Lesson 20 reverses the order, giving $x\\cdot0 < x\\cdot x$. The left side is zero again.",
          "There is one input missing from both arguments. At $x=0$ the product is zero. Combining these three possibilities explains both words in “nonnegative square”. The sign rules rule out negative results, and the zero case explains why a strict inequality for every $x$ would be false.",
          {
            table: {
              head: [
                "Sign of the input",
                "Calculation or rule",
                "Sign of the square",
              ],
              rows: [
                [
                  "$x<0$",
                  "Multiplying $x<0$ by x reverses it.",
                  "$0<x^2$",
                ],
                [
                  "$x=0$",
                  "$0\\cdot0=0$",
                  "$x^2=0$",
                ],
                [
                  "$0<x$",
                  "Multiplying $0<x$ by x preserves it.",
                  "$0<x^2$",
                ],
              ],
            },
          },
          "Keep that argument separate from a table of calculations. Even a table with a thousand negative inputs cannot say what happens on every fraction between two adjacent rows. The three sign possibilities apply to every real input, including ones that have no exact rational representation.",
        ],
      },
      {
        title: "Supply the fact or ask for the sign",
        body: [
          "The statement we just justified has a library name. In `sq_nonneg x`, “sq” is square, and “nonneg” is nonnegative. The number comes last. You do not need a hypothesis about its sign.",
          { math: "0\\le x^2", theorem: "square_lower" },
          {
            code: lean`theorem square_lower (x : ℝ) : 0 ≤ x^2 := by
  exact sq_nonneg x`,
            name: "Scratch.lean",
          },
          "This uses lesson 20’s `exact` to supply a proof of precisely the current target. Change the target on paper to $0<x^2+1$. The library fact alone now stops just short. A square may be zero, but adding the strictly positive 1 always puts the sum above zero.",
          {
            code: lean`theorem square_plus_one (x : ℝ) : 0 < x^2 + 1 := by
  positivity`,
            name: "Scratch.lean",
          },
          "The new command `positivity` follows the visible operations. For this sum it can obtain nonnegativity of the square and strict positivity of the constant. Together these imply strict positivity of the sum. You still choose whether the statement needs a strict or a weak sign. Try substituting zero into a proposed statement before asking Lean to check it.",
          {
            code: lean`theorem shifted_square (x : ℝ) : 0 ≤ (x - 2)^2 := by
  positivity`,
            name: "Scratch.lean",
          },
          "The base of a square may be an entire expression. Here it is $x-2$. That base might be negative, positive, or zero; the general sign rule for squaring works in every case. It even tells you where to look for equality. The square vanishes when the base vanishes.",
        ],
      },
      {
        title: "A positive expression with the square hidden",
        body: [
          "Now try $x^2-4x+5$. Its first term is nonnegative and its last term is positive. The middle term can be negative. Do the signs of the three separate terms tell you whether the sum is positive? Try the following attempt in Scratch.lean.",
          {
            code: lean`example (x : ℝ) : 0 < x^2 - 4 * x + 5 := by
  positivity`,
            name: "Scratch.lean",
          },
          { text: lean`error: failed to prove positivity/nonnegativity/nonzeroness` },
          "The command could see the square of $x$ in the first term, but the sign of the whole expanded expression does not follow by adding the visible signs. A diagnostic from a tactic is evidence about the attempted proof. To refute the mathematical claim you would need a specific $x$ that made the value zero or negative.",
          { code: lean`#eval [(1 : ℚ)^2 - 4 * 1 + 5, 2^2 - 4 * 2 + 5, 3^2 - 4 * 3 + 5]`, name: "Scratch.lean" },
          { text: lean`[2, 1, 2]` },
          "These inputs are 1, 2 and 3, with the smallest of **these three** values at 2. What would be needed to turn that observation into a lower bound for every $x$? Save the row in your notebook and remove the failed proof from Scratch.lean. Lesson 23 will return to it by finding a square involving $x-2$.",
        ],
      },
    ],
    takeaways: [
      "A square can be zero and must be nonnegative. The cases of a positive, a negative, and a zero base explain why.",
      "The fact `sq_nonneg` takes the entire base as its argument.",
      "The visible operations in an expression determine what `positivity` can infer from its shape.",
    ],
    quiz: [
      {
        q: "What can you say about the square of an arbitrary real x?",
        options: [
          { t: "It is strictly positive.", why: "The square of zero is zero." },
          { t: "It is at least zero.", ok: true, why: "The negative and positive inputs have positive squares, and zero contributes equality." },
          { t: "It has the same sign as x.", why: "For a negative input the product of two negatives is positive." },
          { t: "Its sign cannot be known until x is given.", why: "The sign rules cover all real inputs." },
        ],
      },
      {
        q: "There are no hypotheses on x. Which claim can `positivity` prove using the visible operations?",
        options: [
          { t: "$0<x^2$", why: "This is already false at zero." },
          { t: "$0<x^2-4x+5$", why: "This true claim is the failed attempt from the reading. The square that explains its sign is hidden." },
          { t: "$0<x-2$", why: "For x = 1 the expression is negative." },
          { t: "$0<(x-2)^2+1$", ok: true, why: "The square is nonnegative and the extra unit makes the sum strictly positive." },
        ],
      },
      {
        q: "Which sign rule explains the negative-input case?",
        options: [
          { t: "Multiplying $x<0$ by the negative x reverses the comparison, so $0<x^2$.", ok: true, why: "The two products are x times zero and x times itself." },
          { t: "Adding a negative number twice makes a positive number.", why: "For instance, −3 plus −3 is −6. Squaring uses multiplication." },
          { t: "Multiplying by the negative x preserves the comparison.", why: "That would give the opposite sign for the square." },
          { t: "A square changes only the size of a number.", why: "A negative number changes sign as well." },
        ],
      },
      {
        q: "What does `sq_nonneg (t - 3)` prove?",
        options: [
          { t: "$0\\le t-3$", why: "The input of the theorem can be negative." },
          { t: "$0<(t-3)^2$", why: "This fails when t is 3." },
          { t: "$0\\le(t-3)^2$", ok: true, why: "The whole bracket is the base." },
          { t: "$0\\le t^2-3$", why: "Subtracting after squaring is a different operation." },
        ],
      },
      {
        q: "Which input settles whether $x^2>0$ for every real x?",
        options: [
          { t: "−1, because its square is negative.", why: "Its square is 1, so it actually passes the strict test." },
          { t: "2, because its square is positive.", why: "The value 4 passes the strict test at 2. One successful input cannot establish the claim for every input." },
          { t: "No single input could settle a universal claim.", why: "One failed input suffices to refute such a claim." },
          { t: "0, because equality at zero refutes strict positivity.", ok: true, why: "The weaker universal claim still holds." },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-22-squares",
        kind: "lab",
        level: "core",
        title: "Recognize the available sign information",
        prompt: [
          "Open Lab22.lean in your maths_workbook project.",
          ...fetchLab('22'),
          "After shifting an interval, work through four sign claims. For each one, identify the base of a square and decide whether zero is allowed. Try one input that would make the square vanish.",
          "Exercise 6 belongs in Scratch.lean and the notebook. Keep the lab file clean and put the actual diagnostic in your notes. You will revisit this expression in the next lesson.",
          {
            details: "Compare your explanation",
            body: [
              "Give the diagnostic and explain why the sign of the middle term depends on the input. The two numerical values are evidence. A proof that the whole expression stays positive still needs another step.",
            ],
          },
          checkLab('22'),
          solution('22'),
        ],
        hints: [
          "The square in exercise 4 has base x − 5. At x = 5 you will need a comparison that allows equality.",
          "For exercise 5, let x be zero on paper and inspect what the hypothesis says about the remaining term.",
          "The experiment in exercise 6 is the failing Scratch.lean example in the final reading section. Delete it once you have recorded the result.",
        ],
        checks: [
          "I tested a square at a base of zero before choosing between a strict and a weak inequality.",
          "I recorded the failed attempt and both requested numerical values in exercise 6.",
          "The core declarations check with no errors or hole warnings.",
        ],
        notes: [
          { label: "What positivity can see", placeholder: "Name the square, the positive term, and any sign hypothesis you used." },
          { label: "The unfinished positivity question", placeholder: "Paste the actual diagnostic for x² − 4x + 5, its values at 0 and 2, and the step you still need." },
        ],
      },
    ],
  });
})();
