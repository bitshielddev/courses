// Lesson 33. A graph is a table with every row.
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "graphs",
    category: parts[7],
    title: "A graph is a table with every row",
    summary: "Read points and crossings as claims about a function. Return to the quadratic from lesson 7 and connect its graph to its factors and lower bound.",
    minutes: 20,
    topics: ["Graph points", "Axes and intercepts", "The course quadratic", "Evidence and proof"],
    sections: [
      {
        title: "Give every input its row",
        body: [
          "In lesson 7 you kept a table for $x^2-4x+3$. Open Read earlier observations in the workbook and find **The table of x² − 4x + 3**. Lesson 32 added a way to prove what a function does beyond the entries you sampled. Here is the original rule and a fresh copy of the table to compare.",
          { code: lean`def quad (x : ℚ) : ℚ := x^2 - 4 * x + 3`, name: "Scratch.lean" },
          { code: lean`#eval [quad 0, quad 1, quad 2, quad 3, quad 4]`, name: "Scratch.lean" },
          { text: lean`[3, 0, -1, 0, 3]` },
          "The list gives outputs. Keep the inputs beside them: the second entry, 0, belongs to input 1. A **point** has an ordered pair of coordinates. Move horizontally to the input, then vertically to the output. The pair $(1,0)$ is on the horizontal axis. Reversing the pair gives a different point.",
          {
            widget: 'plot', title: 'Five exact points on the quadratic', x: [-1, 5], y: [-2, 6],
            xStep: 1, yStep: 1, curves: [{ f: x => x * x - 4 * x + 3 }],
            points: [[0, 3], [1, 0], [2, -1], [3, 0], [4, 3]].map(([x, y]) => ({ x, y, label: `(${x}, ${y})` })),
            caption: 'The marked coordinates are from the exact table. The smooth trace shows the intervening values of the same rule.',
          },
          "A real function has a row for every real input. Its graph consists of precisely those pairs $(x,y)$ with $y=f(x)$. The curve between the five dots comes from repeatedly applying this rule. Joining just five dots with whatever curve takes your fancy would not determine those other rows.",
        ],
      },
      {
        title: "Ask a point an exact question",
        body: [
          { code: lean`def quadR (x : ℝ) : ℝ := x^2 - 4 * x + 3`, name: "Scratch.lean" },
          "Does the pair $(3/2,-3/4)$ belong? Substitute in the expression: $9/4-6+3=9/4-12/4=-3/4$. This calculation decides the point even if the display is too small to read its coordinates accurately.",
          { code: lean`example : quadR (3 / 2) = -3 / 4 := by
  norm_num [quadR]`, name: "Scratch.lean" },
          "For an off-graph point use the same test. At the same input $3/2$, a claimed height of $-1$ misses by $1/4$. Each input has exactly one height, so finding one correct height rules out all other heights at that input.",
        ],
      },
      {
        title: "The two axes ask different questions",
        body: [
          "At the **vertical axis** the input is fixed at zero. Read the height of the curve there. At the **horizontal axis** the height is fixed at zero. Now the input is the unknown. The same word “intercept” can hide this exchange of roles.",
          { code: lean`example : quadR 0 = 3 := by
  norm_num [quadR]`, name: "Scratch.lean" },
          { code: lean`theorem marked_zeros : quadR 1 = 0 ∧ quadR 3 = 0 := by
  constructor
  · norm_num [quadR]
  · norm_num [quadR]`, name: "Scratch.lean" },
          "The `∧` joins two claims, one about each marked point. Check the reason they both come out zero. In lesson 10 you rewrote the rule as a product. Substituting 1 makes the first factor zero; substituting 3 makes the second factor zero.",
          { code: lean`theorem graph_factors (x : ℝ) : quadR x = (x - 1) * (x - 3) := by
  unfold quadR
  ring`, name: "Scratch.lean" },
          "So far you have proved that these two values work. To claim a **complete** solution list you must also show that every zero comes from one of the factors. Lesson 38 will supply that direction. A graph window on its own can never guarantee what happens beyond its edges.",
        ],
      },
      {
        title: "Certify the lowest point",
        body: [
          "The trace appears to turn at $(2,-1)$. To show that this really is a lowest point, look back to the square in lesson 23. Rewrite the height as $(x-2)^2-1$. The square can shrink to zero and can never go below it.",
          { code: lean`theorem graph_floor (x : ℝ) : -1 ≤ quadR x := by
  unfold quadR
  have h := sq_nonneg (x - 2)
  linarith`, name: "Scratch.lean" },
          { code: lean`example : quadR 2 = -1 := by
  norm_num [quadR]`, name: "Scratch.lean" },
          "Say exactly what each proof contributes. The first excludes a lower height anywhere, even outside the plotted window. The second puts a point of the graph on the proposed floor. In the lab, compare the graph, lesson 7’s rows and these proofs. Lesson 34 changes the rule to see why a straight graph has one constant step size.",
        ],
      },
    ],
    takeaways: [
      "A point belongs to a function’s graph exactly when its vertical coordinate is the value at its horizontal coordinate.",
      "The two axes exchange which variable is fixed at zero.",
      "The graph suggests a minimum. The square bound and its equality case prove it.",
    ],
    quiz: [
      {
        q: "At input 2, what height does the marked quadratic have?",
        options: [
          { t: "2", why: "That is the horizontal coordinate." },
          { t: "0", why: "The marked zeros occur at inputs 1 and 3." },
          { t: "3", why: "That is the height at input zero." },
          { t: "−1", ok: true, why: "The lowest marked point is $(2,-1)$." },
        ],
      },
      {
        q: "Which Lean statement says that $(a,b)$ lies on the graph?",
        options: [
          { t: "`quadR a = b`", ok: true, why: "The first coordinate supplies the input and the second matches its output." },
          { t: "`quadR b = a`", why: "This reverses the roles of input and output." },
          { t: "`a = b`", why: "Equal coordinates describe the line $y=x$ irrespective of the chosen function." },
          { t: "`quadR a = 0`", why: "This only expresses membership when the proposed height is zero." },
        ],
      },
      {
        q: "How do you find this graph’s crossing with the vertical axis?",
        options: [
          { t: "Solve $f(x)=0$.", why: "That finds horizontal-axis crossings." },
          { t: "Evaluate $f(0)$ and take $(0,f(0))$.", ok: true, why: "Every point on the vertical axis has zero first coordinate." },
          { t: "Look for the least output.", why: "The least output here occurs away from the vertical axis." },
          { t: "Set $x=y$.", why: "This asks where the graph meets the diagonal." },
        ],
      },
      {
        q: "What do the zeros at 1 and 3 correspond to in $(x-1)(x-3)$?",
        options: [
          { t: "Each factor is zero at both inputs.", why: "At either zero only the corresponding factor vanishes." },
          { t: "Both factors equal the same number there.", why: "The product vanishes because one factor is zero." },
          { t: "At each input one of the factors vanishes.", ok: true, why: "The first factor vanishes at 1, the second at 3." },
          { t: "The two factors add to zero at each input.", why: "Their product is the expression whose value you are testing." },
        ],
      },
      {
        q: "Which evidence establishes that −1 is the least height globally?",
        options: [
          { t: "The curve stays above −1 on a wide screen.", why: "A display only covers a finite interval and resolution." },
          { t: "A bound for every real input and a check that the height at 2 is −1.", ok: true, why: "Together these exclude lower values and show attainment." },
          { t: "The height at 2 is −1.", why: "One attained value does not rule out something smaller elsewhere." },
          { t: "Only the first five table rows.", why: "Their minimum is the sample minimum, which needs a separate global argument." },
        ],
      },
    ],
    challenges: [{
      id: "lab-33-graphs", kind: "lab", level: "core", title: "Put four points to the test",
      prompt: [
        "Download the lab and open it in your maths_workbook project.",
        ...fetchLab("33"),
        "For each proposed point record its input, its proposed height and its actual height. Start each calculation from the formula so that the picture remains an independent check.",
        "Finish by finding the saved quadratic table in Read earlier observations. Put the crossing and lowest-point arguments beside one another, and name the algebraic form that made each visible.",
        { details: "Compare your explanation", body: ["A crossing with the horizontal axis is an input with output zero; the two factors explain the marked examples. The centred square gives a floor for every input, and its value at 2 shows that the graph reaches that floor."] },
        checkLab("33"),
        solution("33"),
      ],
      hints: [
        "For exercise 3, combine the three terms over denominator 4. If the proposed equality fails, repair its relation to ≠.",
        "For exercise 4, substitute 5/2 everywhere, including into the linear term.",
        "For the paragraph, separate “this point is on the curve” from “no point on the curve is lower”.",
      ],
      checks: [
        "Each of the four tested points has a proved equality or a proved inequality in my file.",
        "I used the table from lesson 7, or recalculated its five rows, to cross-check my interpretation.",
        "My paragraph gives both the factor argument and the bound with its point of equality.",
      ],
      notes: [
        { label: "Four point tests", placeholder: "Record the input, claimed height, actual height and verdict for each." },
        { label: "The table of x² − 4x + 3", placeholder: "Link the rows at 1, 2 and 3 to the factors, the centred square and the exact bounds they imply." },
      ],
    }],
  });
})();
