// Lesson 34. Lines.
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "lines",
    category: parts[7],
    title: "Lines",
    summary: "Use the change in a table and the value at zero to recover a straight-line rule. Find a line through two points, then check a third.",
    minutes: 25,
    topics: ["Gradient", "Vertical intercept", "Fitting a line", "Parallel lines"],
    sections: [
      {
        title: "A table with an unchanging step",
        body: [
          "The quadratic in lesson 33 fell and then rose. Try a simpler rule: start at 1 and add twice the input. Make the table with inputs from −1 to 3. Read it once across for values, then once again for the differences between neighbouring outputs.",
          { code: lean`def lineQ (m c x : ℚ) : ℚ := m * x + c`, name: "Scratch.lean" },
          { code: lean`#eval [lineQ 2 1 (-1), lineQ 2 1 0, lineQ 2 1 1, lineQ 2 1 2, lineQ 2 1 3]`, name: "Scratch.lean" },
          { text: lean`[-1, 1, 3, 5, 7]` },
          "The output rises by 2 each time the input rises by 1. Plot those rows and you get equally spaced points on one straight line. Extending this particular rule to all real inputs gives a line, even between the integer rows.",
          {
            widget: 'plot', title: 'Change the slope and keep the intercept at 1', x: [-3, 4], y: [-5, 7],
            xStep: 1, yStep: 2, slider: { label: 'Slope', values: [-2, -1, 0, 1, 2], start: 4 },
            curves: m => [{ f: x => m * x + 1 }],
            points: m => [{ x: 0, y: 1, label: '(0, 1)' }, { x: 1, y: m + 1, label: `(1, ${m + 1})` }],
            readout: m => `At input 0 the output is 1. One step to the right changes the output by ${m}.`,
            caption: 'All five lines pass through the marked point on the vertical axis.',
          },
          "Move the control one position at a time. Watch the output at 0 and the output at 1. Which stays put? Which changes when you change the coefficient? A slope of zero gives a horizontal line.",
        ],
      },
      {
        title: "What the two numbers do",
        body: [
          { code: lean`def lineR (m c x : ℝ) : ℝ := m * x + c`, name: "Scratch.lean" },
          "In $y=mx+c$, putting $x=0$ leaves $c$. This is the vertical intercept: the point on the axis is $(0,c)$. Now replace $x$ by $x+1$ and subtract the old output. The $mx$ and the $c$ cancel and one $m$ remains. We call $m$ the **slope** or **gradient**.",
          { code: lean`theorem line_intercept (m c : ℝ) : lineR m c 0 = c := by
  unfold lineR
  ring`, name: "Scratch.lean" },
          { code: lean`theorem line_step (m c x : ℝ) : lineR m c (x + 1) - lineR m c x = m := by
  unfold lineR
  ring`, name: "Scratch.lean" },
          "Pay attention to the spacing of the inputs when reading a table. If they advance by 2 and the heights advance by 6, the change for **one** unit of input is 3. A vertical line, with one fixed input and many heights, is outside this family of functions.",
        ],
      },
      {
        title: "Find a line from two points",
        body: [
          "Suppose the points are $(1,5)$ and $(4,11)$. From the first to the second the height rises by 6 as the input increases by 3. A straight line must make the same change per unit throughout, so $m=6/3=2$. Do not read 5 straight off as the intercept. It is the value at 1.",
          { code: lean`#eval [(11 - 5 : ℚ) / (4 - 1), 5 - 2 * 1]`, name: "Scratch.lean" },
          { text: lean`[2, 3]` },
          "Substitute the first point into $5=2\\cdot1+c$ to get $c=3$. The proposed rule is $y=2x+3$. Check the two rows independently: $2\\cdot1+3=5$ and $2\\cdot4+3=11$. A calculation mistake when finding $c$ would show up in these checks.",
          { code: lean`theorem fits_both : lineR 2 3 1 = 5 ∧ lineR 2 3 4 = 11 := by
  constructor
  · norm_num [lineR]
  · norm_num [lineR]`, name: "Scratch.lean" },
          "Why were the two different horizontal coordinates important? Two points directly above one another would ask a function to return two different values at one input. Two copies of the same point would give only one equation for the two unknowns $m$ and $c$.",
        ],
      },
      {
        title: "Test the next point",
        body: [
          "A colleague claims $(3,8)$ also belongs. Use the rule you recovered, keeping the same intercept. At input 3 it gives 9, so the new pair fails. Choosing a new line to fit the third point would answer a different question.",
          { code: lean`example : lineR 2 3 3 ≠ 8 := by
  norm_num [lineR]`, name: "Scratch.lean" },
          "Check what a picture or a rounded measurement contributes here. The proposed point may look close. For a claim of exact membership, substituting the coordinates gives an exact yes or no. If the pair came from a measurement with a tolerance, you would need to state that tolerance separately.",
        ],
      },
      {
        title: "Lines that keep their separation",
        body: [
          "Take two lines with the same $m$ but different intercepts, $c$ and $d$. At input $x$ their heights differ by $(mx+d)-(mx+c)=d-c$. Change the input by as much as you like: the gap stays constant.",
          { code: lean`theorem fixed_gap (m c d x : ℝ) : lineR m d x - lineR m c x = d - c := by
  unfold lineR
  ring`, name: "Scratch.lean" },
          "If $d-c$ is nonzero, the two heights never agree. The lines are distinct and parallel. If $d=c$, they are the same line. Lesson 35 asks what happens to the change per unit when you measure it over a longer interval or read the line in reverse.",
        ],
      },
    ],
    takeaways: [
      "The intercept is the height at zero. The slope is the height change for one unit of input.",
      "Two different inputs determine a unique line through their two points.",
      "Equal slopes keep the vertical gap fixed. Different intercepts then give distinct parallel lines.",
    ],
    quiz: [
      {
        q: "A line has values 5, 2, −1 at inputs 0, 1, 2. What is its intercept $c$?",
        options: [
          { t: "−3", why: "That is the change for a unit input, which gives the slope." },
          { t: "5", ok: true, why: "The row with input zero gives $c$ directly." },
          { t: "2", why: "That is the output at input 1." },
          { t: "−1", why: "The final row holds no special information about the intercept." },
        ],
      },
      {
        q: "Input rises from 1 to 4 while the height rises from 2 to 8. What is $m$?",
        options: [
          { t: "6", why: "Six is the total change over three input units." },
          { t: "$1/2$", why: "That reverses change in input and change in height." },
          { t: "2", ok: true, why: "The height change of 6 divided by the input change of 3 gives 2 per unit." },
          { t: "3", why: "Three measures the change in input." },
        ],
      },
      {
        q: "Which line passes through $(1,5)$ and $(4,11)$?",
        options: [
          { t: "$y=2x+3$", ok: true, why: "Substitution gives the two required heights." },
          { t: "$y=2x+5$", why: "This puts 5 at input zero and gives 7 at input 1." },
          { t: "$y=3x+2$", why: "This fits the first point but gives 14 at 4." },
          { t: "$y=6x-1$", why: "This fits the first point but treats a three-unit rise as a one-unit rise." },
        ],
      },
      {
        q: "Which point is on $y=2x+3$?",
        options: [
          { t: "$(3,8)$", why: "The height at 3 is 9." },
          { t: "$(0,2)$", why: "The vertical intercept has height 3." },
          { t: "$(4,10)$", why: "Four gives height 11." },
          { t: "$(2,7)$", ok: true, why: "Twice 2 plus 3 equals 7." },
        ],
      },
      {
        q: "Which pair consists of distinct parallel lines?",
        options: [
          { t: "$y=x+2$ and $y=2x+2$", why: "The intercepts coincide and the slopes differ." },
          { t: "$y=-2x+1$ and $y=-2x+4$", ok: true, why: "The slopes agree and the intercepts differ by 3." },
          { t: "$y=2x+1$ and $y=1+2x$", why: "These are two spellings of the same line." },
          { t: "$y=x$ and $y=-x$", why: "Their slopes have opposite signs and they meet at the origin." },
        ],
      },
    ],
    challenges: [{
      id: "lab-34-lines", kind: "lab", level: "core", title: "Recover two straight-line rules",
      prompt: [
        "Download the lab and open it in your maths_workbook project.",
        ...fetchLab("34"),
        "The two tables in the file have different input spacings. Find both rules and extend each by one row before moving to the point pairs.",
        "For exercises 4 and 5 use the differences in the same order in numerator and denominator. Give the two lines names in your notebook; exercises 6 and 7 test one more point on each.",
        { details: "Compare your explanation", body: ["Find the change for one input unit using both coordinates. Work back to the height at zero, then substitute the original two points in the proposed rule. Keep the same rule when testing a third point."] },
        checkLab("34"),
        solution("34"),
      ],
      hints: [
        "In the second table the inputs jump by 2; the output jump covers both units.",
        "For exercise 5 the height changes by −6 over four units of input. Work back from either point to the intercept.",
        "For exercise 7 compute the true height at input 4 first, then choose between equality and inequality.",
      ],
      checks: [
        "Both of my runnable rules produce the given rows and one new row.",
        "My formulas for the two point pairs satisfy both original rows in Lean.",
        "I checked the proposed third points against the lines I had already found.",
      ],
      notes: [
        { label: "Two line rules", placeholder: "For each table record its spacing, the change per unit, the intercept and the next row." },
        { label: "Two fits and two tests", placeholder: "Record each pair’s slope and intercept and the computed height of its third point." },
      ],
    }],
  });
})();
