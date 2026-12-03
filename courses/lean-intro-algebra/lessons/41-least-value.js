// Lesson 41: The least value of a quadratic.
(() => {
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;
  (window.C_LESSONS ||= []).push({
    id: "least-value",
    category: parts[8],
    title: "The least value of a quadratic",
    summary: "Read off a bound and the input where it is attained. Use the same completed square to explain the mirror line on a graph.",
    minutes: 20,
    topics: ["Least and greatest values", "Attainment", "Symmetry"],
    sections: [
      {
        title: "A bound with a witness",
        body: [
          "Look again at “The table of x² − 4x + 3” in your earlier observations. The lowest number in these five rows is minus one. Could an input between the rows give a smaller output? The graph from lesson 33 suggests an answer, while the square from lesson 40 lets you settle it.",
          {
            code: String.raw`#eval [(0 : ℚ)^2 - 4 * 0 + 3, (1 : ℚ)^2 - 4 * 1 + 3, (2 : ℚ)^2 - 4 * 2 + 3,
  (3 : ℚ)^2 - 4 * 3 + 3, (4 : ℚ)^2 - 4 * 4 + 3]`,
            name: "Scratch.lean",
          },
          { text: "[3, 0, -1, 0, 3]" },
          "Write the output as $(x-2)^2-1$. By lesson 22 the square is always nonnegative. Subtracting one gives a bound of minus one, exactly the bound you proved in lesson 23. To call it the least value, you need one further fact. An input must actually attain this bound. The square vanishes at $x=2$, giving output minus one.",
          {
            code: String.raw`theorem lower_bound (x : ℝ) : -1 ≤ x^2 - 4 * x + 3 := by
  have hs := sq_nonneg (x - 2)
  linarith`,
            name: "Scratch.lean",
          },
          {
            code: String.raw`theorem attained : ((2 : ℝ)^2 - 4 * 2 + 3) = -1 := by
  norm_num`,
            name: "Scratch.lean",
          },
          "These claims play different roles. “At least minus two” is also true for every input but is never attained. Checking the row at two by itself proves attainment but would allow the curve to dip lower elsewhere. Combining the two claims is what establishes a minimum.",
        ],
      },
      {
        title: "Measure the same distance in both directions",
        body: [
          "Stand at the input two and take a step of size t. The two inputs $2+t$ and $2-t$ leave displacements $t$ and $-t$ inside the bracket. Their squares coincide, so the outputs agree. The argument holds for any real t, not just a distance in the original table.",
          {
            code: String.raw`theorem mirror (t : ℝ) : (2 + t)^2 - 4 * (2 + t) + 3 = (2 - t)^2 - 4 * (2 - t) + 3 := by
  ring`,
            name: "Scratch.lean",
          },
          "For instance, one and three are equally far from two and both give zero. Zero and four are each two units away and both give three. The vertical line through the common midpoint is the mirror line. The number two is an input; minus one is the corresponding output. Label both axes when you mark the vertex.",
        ],
      },
      {
        title: "Move only the constant",
        body: [
          "Keep the quadratic and linear coefficients fixed and change the constant to c. Then $x^2-4x+c=(x-2)^2+(c-4)$. Predict the least output for c equal to one, three and five. Check those predictions at the input two.",
          { code: "#eval [(2 : ℚ)^2 - 4 * 2 + 1, (2 : ℚ)^2 - 4 * 2 + 3, (2 : ℚ)^2 - 4 * 2 + 5]", name: "Scratch.lean" },
          { text: "[-3, -1, 1]" },
          {
            widget: "plot",
            title: "Changing the constant term",
            x: [
              -1,
              5,
            ],
            y: [
              -4,
              10,
            ],
            xStep: 1,
            yStep: 2,
            slider: {
              label: "Constant c",
              values: [
                1,
                3,
                5,
              ],
              start: 1,
            },
            curves: c => [{ f: x => x * x - 4 * x + c }],
            points: c => [{ x: 2, y: c - 4, label: "(2, " + (c - 4) + ")" }],
            segments: [
              {
                from: [
                  2,
                  -4,
                ],
                to: [
                  2,
                  10,
                ],
                dashed: true,
              },
            ],
            readout: c => "At x = 2 the least output is " + (c - 4) + ".",
            caption: "Read the vertex before and after each change. The dashed line goes through all three vertices.",
          },
          "One click increases c by two. Every output increases by exactly two, because the input-dependent part of the expression has stayed the same. The vertex moves up the mirror line. The curve may now have a different number of crossings with the horizontal axis. Lesson 43 returns to that question.",
        ],
      },
      {
        title: "Turn the bowl over",
        body: [
          "Suppose the output is $5-(x-1)^2$. Predict its value at one and at points a unit either side. At the centre you get five. At either neighbour you subtract one and get four. For every other real input the squared term still has a nonnegative value, so subtracting it can only decrease the output.",
          {
            code: String.raw`theorem upper_bound (x : ℝ) : -(x - 1)^2 + 5 ≤ 5 := by
  have hs := sq_nonneg (x - 1)
  linarith`,
            name: "Scratch.lean",
          },
          "Here the bound goes in the opposite direction. The coefficient of the square is negative, so the vertex gives a greatest value. The step that changes the inequality is multiplication by minus one, the sign rule of lesson 20. In lesson 42 the completed square will also supply a formula for the roots.",
        ],
      },
    ],
    takeaways: [
      "A least value needs both a universal lower bound and an input attaining it.",
      "With output $a(x-h)^2+k$, the mirror line is $x=h$.",
      "A positive leading coefficient gives a least value at the vertex. A negative one gives a greatest value.",
    ],
    quiz: [
      {
        q: "What is the least output of $(x+4)^2-7$?",
        options: [
          { t: "$-4$.", why: "That is the input that makes the square zero." },
          { t: "$-7$.", why: "The square can be zero and can never lower the output below minus seven.", ok: true },
          { t: "$7$.", why: "The constant outside the square is negative." },
        ],
      },
      {
        q: "Where does $2(x-5)^2+3$ attain its least value?",
        options: [
          { t: "At $x=3$.", why: "Three is the least output." },
          { t: "At $x=-5$.", why: "The bracket would be minus ten." },
          { t: "At $x=5$.", why: "The squared part vanishes exactly there.", ok: true },
        ],
      },
      {
        q: "What is the mirror line of the graph of $(x+2)^2+1$?",
        options: [
          { t: "$x=-2$.", why: "Equally spaced inputs on either side of minus two produce opposite bracket values.", ok: true },
          { t: "$x=2$.", why: "At two the bracket is four." },
          { t: "$y=1$.", why: "That horizontal line contains the vertex, but it does not exchange the left and right halves." },
        ],
      },
      {
        q: "What happens if c increases by three in $x^2-4x+c$?",
        options: [
          { t: "Every input increases by three.", why: "Inputs are the same. It is their outputs that change." },
          { t: "The graph rises three units at every input.", why: "The added constant affects every row equally.", ok: true },
          { t: "It gets narrower.", why: "Changing the scale of the squared term would affect the width." },
        ],
      },
      {
        q: "The coefficient of the squared term is negative. What does the vertex give?",
        options: [
          { t: "A least value.", why: "Moving away subtracts a positive amount from the vertex height." },
          { t: "A zero, whatever the constant.", why: "The vertex height may be far above or below the axis." },
          { t: "A greatest value.", why: "The square can only lower the output from the vertex height.", ok: true },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-41-least-value",
        kind: "lab",
        level: "core",
        title: "Prove the value and where it happens",
        prompt: [
          "Save Lab41.lean in your maths_workbook project, then work through the numbered exercises in order.",
          ...fetchLab('41'),
          "Keep your completed square from exercise 1. For each minimum and maximum in the lab, fill in both the bound and the input that attains it. In the symmetry exercise a single centre must appear on both sides.",
          "Use the notes from lessons 23, 33 and 40 for the final written explanation. Compare the input and output at the vertex with your original table.",
          {
            details: "Compare your explanation",
            body: [
              "The graph locates a candidate. The nonnegative square controls all inputs. Substitution at the centre shows the bound is attained.",
            ],
          },
          checkLab('41'),
          solution('41'),
        ],
        hints: [
          "Write a candidate’s completed square before choosing your bound.",
          "For the wider calculation use `sq_nonneg` at the shifted input, then ask `linarith` to combine the expanded terms.",
          "The greatest-value case subtracts a square. Track the sign when the bound changes direction.",
        ],
        checks: [
          "My bound holds for every real input and I checked an input attaining it.",
          "I proved equality of outputs at reflected inputs.",
          "My notebook identifies the separate contributions of the graph, the square and the proof.",
        ],
        notes: [
          { label: "Vertex and mirror line", placeholder: "For each example, record the bound, the attaining input and the equation of the mirror line." },
          { label: "Three views of the course quadratic", placeholder: "Tie the bound from lesson 23 to your plotted points and completed square." },
        ],
        reviewNotes: true,
      },
    ],
  });
})();
