// Lesson 19 · Less than, on the number line
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "order",
    category: parts[4],
    title: "Less than, on the number line",
    minutes: 20,
    summary: "Compare exact fractions, read the boundary on a number line and describe every solution of a linear inequality.",
    topics: [
      "Strict and weak order",
      "Number line",
      "Linear inequalities",
      "Both directions",
    ],
    sections: [
      {
        title: "Which fraction is larger?",
        body: [
          "In lesson 18 you found a number that made a bill come to an exact total. A different customer sets a limit on the bill. Many totals can fit under a limit. We need a way to describe all of them and to say what happens exactly at the limit.",
          "Start with a smaller comparison. A third and a quarter are easy to picture, but which is farther along the number line, $3/7$ or $4/9$? Their numerators and denominators both increase. Guess an order, then ask Lean about it over the rationals.",
          { code: lean`#eval (3 / 7 : ℚ) < 4 / 9`, name: "Scratch.lean" },
          { text: lean`true` },
          "Lean returns a truth value for this particular comparison. To see the arithmetic behind it, give both fractions the same unit. A seventh is nine sixty-thirds, and a ninth is seven sixty-thirds. Count those units on each side.",
          { code: lean`#eval [(3 * 9 : ℚ), 4 * 7]`, name: "Scratch.lean" },
          { text: lean`[27, 28]` },
          "You have 27 units on the left and 28 on the right. The gap is exactly one sixty-third. This argument also works for the same two fractions as real numbers. State the comparison there as a theorem, and let the command for numerical facts check it.",
          {
            code: lean`theorem compare_fractions : (3 / 7 : ℝ) < 4 / 9 := by
  norm_num`,
            name: "Scratch.lean",
          },
        ],
      },
      {
        title: "Read the endpoint",
        body: [
          "Imagine standing at 3 and facing right along a number line. Everything behind you satisfies $x<3$; your own spot does not. Replacing the symbol with $\\le$ includes your spot too. These two sets agree at every other number.",
          {
            widget: 'plot', kicker: 'Number line', title: 'Two ways to stop at 3',
            x: [-1, 5], y: [0.4, 2.6], xStep: 1, yStep: 5, height: 144, curves: [],
            segments: [{ from: [-1, 2], to: [3, 2] }, { from: [-1, 1], to: [3, 1] }],
            points: [
              { x: -0.9, y: 2, dot: false, label: '←' }, { x: -0.9, y: 1, dot: false, label: '←' },
              { x: 3, y: 2, open: true }, { x: 3, y: 1 },
              { x: 4.2, y: 2, dot: false, label: 'x < 3' },
              { x: 4.2, y: 1, dot: false, label: 'x ≤ 3' },
            ],
            caption: 'Both rays continue left. The upper ray leaves 3 out (open circle). The lower ray includes 3 (filled dot).',
          },
          "Try the boundary itself in Lean. Predict the second result before you run the second line.",
          { code: lean`#eval (3 : ℚ) < 3`, name: "Scratch.lean" },
          { text: lean`false` },
          { code: lean`#eval (3 : ℚ) ≤ 3`, name: "Scratch.lean" },
          { text: lean`true` },
          "You can also read a comparison starting at the other end. Saying $x>3$ puts $x$ to the right of 3, exactly as $3<x$ does. The same switch works for $x\\ge 3$ and $3\\le x$. Try reading each from its smaller end first.",
          { compare: "Python writes a weak comparison as <= or >=. In a Lean file, type `\\le` or `\\ge` followed by a space to enter the corresponding symbol." },
        ],
      },
      {
        title: "Move both sides the same distance",
        body: [
          "Mark the numbers $-2$ and $1$. The first mark is three units to the left of the second. Add 5 to both numbers and you land on 3 and 6. The gap is still three units, with the marks in the same order. The same reasoning works if your starting marks are a thousandth of a unit apart.",
          {
            code: lean`theorem shift_right (a b : ℝ) (h : a < b) : a + 5 < b + 5 := by
  linarith`,
            name: "Scratch.lean",
          },
          "The hypothesis gives the order before the move. The goal asks for the order afterwards. If you subtract the left side from the right side on paper, both copies of 5 disappear. The difference is still $b-a$, which was positive. The same calculation works for a move left, or for a weak comparison where the starting gap may be zero.",
          "Lesson 15 used `linarith` to combine linear equations. It can keep track of strict and weak inequalities while doing the same arithmetic. A numerical comparison with no letters can still go straight to `norm_num`.",
        ],
      },
      {
        title: "Solve both directions",
        body: [
          "A meter displays $2x+1$. The safe readings are strictly below 7. Try an input below 3, the boundary input 3, and an input above it. Which displayed readings are safe?",
          { code: lean`#eval [2 * (2 : ℚ) + 1, 2 * 3 + 1, 2 * 4 + 1]`, name: "Scratch.lean" },
          { text: lean`[5, 7, 9]` },
          "Only 5 qualifies in this list. To find every safe input, subtract 1 from both sides of $2x+1<7$. Now $2x<6$. Think of the two sides as two equal copies of $x$ and two copies of 3. Halving these quantities preserves their order and gives $x<3$. Conversely, starting below 3, doubling and adding 1 always produces a reading below 7.",
          { math: "2x+1<7 \\iff x<3", theorem: "solve_below" },
          {
            code: lean`theorem solve_below (x : ℝ) : 2 * x + 1 < 7 ↔ x < 3 := by
  constructor
  · intro h
    linarith
  · intro h
    linarith`,
            name: "Scratch.lean",
          },
          "Read the bullets the way you did for equations in lesson 17. The first starts with a safe reading and bounds the input. The second starts with an input inside the proposed range and checks its reading. If you include 3 by mistake, evaluate the reading there before trying to repair the proof.",
        ],
      },
      {
        title: "Pass through a middle value",
        body: [
          "One comparison may stop short of the number in your goal. Suppose $a$ is strictly left of $b$ and $b$ is at or left of $c$. Walk from $a$ to $b$, then from $b$ to $c$. The first move has positive length; the second cannot undo any of it. Where is $a$ relative to $c$?",
          {
            code: lean`theorem strict_chain (a b c : ℝ) (hab : a < b) (hbc : b ≤ c) : a < c := by
  linarith`,
            name: "Scratch.lean",
          },
          "Try drawing the limiting case $b=c$. The first move still separates $a$ from $c$. If both hypotheses had allowed equality, all three marks could coincide; the strongest conclusion available then would be a weak comparison. This is a quick check on which sign to put in a statement.",
          "All the moves so far slid marks along the line or scaled them by a positive constant. Lesson 20 tries a negative multiplier. Predict what multiplying by $-1$ does to the marks for 2 and 5.",
        ],
      },
    ],
    takeaways: [
      "A strict comparison excludes its endpoint. A weak comparison includes it.",
      "Adding the same number to both sides preserves their gap.",
      "An equivalence proves both that every solution lies in the range and that every input in the range works.",
    ],
    quiz: [
      {
        q: "Which comparison follows by writing both fractions in sixty-thirds?",
        options: [
          { t: "$3/7>4/9$", why: "That would put 27 sixty-thirds above 28." },
          { t: "$3/7<4/9$", ok: true, why: "They are 27 and 28 sixty-thirds respectively." },
          { t: "$3/7=4/9$", why: "Their common-denominator numerators differ by one." },
          { t: "Their order depends on rounding.", why: "Sixty-thirds compare the two values exactly." },
        ],
      },
      {
        q: "A load may be at most 12 kg. Which condition includes exactly the permitted loads among nonnegative weights?",
        options: [
          { t: "$w<12$", why: "That excludes the permitted load of exactly 12 kg." },
          { t: "$12\\le w$", why: "That includes loads above the maximum." },
          { t: "$w=12$", why: "Any smaller nonnegative load is also permitted." },
          { t: "$w\\le 12$", ok: true, why: "Every lighter load and the boundary load are permitted." },
        ],
      },
      {
        q: "Solve $3x+2<14$.",
        options: [
          { t: "$x<4$", ok: true, why: "Subtracting 2 gives $3x<12$ and dividing by 3 keeps the strict sign." },
          { t: "$x\\le4$", why: "At 4 the expression is 14, which fails the strict test." },
          { t: "$x>4$", why: "Try 5. Its value of 17 is too large." },
          { t: "$x<12$", why: "12 is the bound for three copies of x. One copy has a smaller bound." },
        ],
      },
      {
        q: "You know $a<b$. What is true after adding the same real $d$ to both sides?",
        options: [
          { t: "The order depends on the sign of $d$.", why: "A negative shift moves both marks left by the same distance." },
          { t: "The marks can become equal.", why: "The positive separation $b-a$ stays the same." },
          { t: "$a+d<b+d$ for every $d$.", ok: true, why: "Subtract the two new positions and the shifts cancel." },
          { t: "The difference doubles.", why: "Adding one shift to each position leaves their difference unchanged." },
        ],
      },
      {
        q: "A ray has an open circle at −2 and extends to the right. Which numbers does it show?",
        options: [
          { t: "$x\\le -2$", why: "This includes the endpoint and points the other way." },
          { t: "$-2<x$", ok: true, why: "The open circle omits −2; moving right gives larger numbers." },
          { t: "$-2\\le x$", why: "This inequality would require a filled endpoint." },
          { t: "$x<-2$", why: "Those numbers lie to the left." },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-19-order",
        kind: "lab",
        level: "core",
        title: "Thresholds, boundaries and chains",
        prompt: [
          "Open Lab19.lean in your maths_workbook project.",
          ...fetchLab('19'),
          "Translate the booking story first. In exercises 2 and 3, put the fractions over common denominators. Then use the file to check the comparisons you made on paper.",
          "In exercises 4 to 7, draw an endpoint or a pair of moving marks before writing a proof. Where the proposition contains a hole, supply the mathematical claim as well as its proof. Test the boundary of your final solution.",
          {
            details: "Compare your explanation",
            body: [
              "Exercise 7 has boundary 3. The value on the left is 15 there, so equality must be included. Moving from either side of the equivalence to the other uses only linear steps.",
            ],
          },
          checkLab('19'),
          solution('19'),
        ],
        hints: [
          "For exercise 1, separate the fixed fee from the cost per hour and check your answer in the original bill.",
          "In exercise 3, the fraction with the larger positive magnitude lies farther left after negation.",
          "In exercise 7, subtract 3 and divide by 4. Begin the two-direction proof with `constructor`.",
        ],
        checks: [
          "I checked the booking time against the original fee and hourly charge.",
          "My two drawings show where equality is possible in exercises 6 and 7.",
          "All seven numbered exercises check with no hole warnings.",
        ],
        notes: [
          { label: "The booking and the alarm", placeholder: "Your equations, calculated times and threshold test." },
          { label: "A boundary and a chain", placeholder: "Why the last capacity endpoint is included and why the instrument comparison is strict." },
        ],
      },
    ],
  });
})();
