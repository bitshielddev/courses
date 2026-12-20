// Lesson 35. The slope of a line.
(() => {
  const lean = String.raw;
  const tex = String.raw;
  const { parts } = window.ALGEBRA;
  const volumeQ = lean`def volumeQ (t : ℚ) : ℚ := 3 * t + 4`;
  const volumeRate = lean`def volumeRate (a b : ℚ) : ℚ := (volumeQ b - volumeQ a) / (b - a)`;
  const volumeRules = `${volumeQ}\n${volumeRate}`;

  (window.C_LESSONS ||= []).push({
    id: "slope",
    category: parts[7],
    title: "The slope of a line",
    summary: "Calculate the change per unit between two readings. Factor the change in output to see why every nonzero interval on a straight line gives the same rate.",
    minutes: 25,
    topics: ["Rise over run", "Distinct inputs", "Clearing a denominator", "Units"],
    sections: [
      {
        title: "Measure two readings",
        body: [
          "Lesson 34 read the slope from a step of one unit. Suppose a tank begins with 4 litres and gains 3 litres each minute. You might take readings three minutes apart, or half a minute apart. How could someone recover the filling rate from just the two readings and their times?",
          { code: volumeQ, name: "Lean example" },
          { code: lean`#eval [volumeQ 0, volumeQ 1, volumeQ 3, volumeQ (1 / 2), volumeQ 2]`, name: "Lean example", leanBefore: volumeQ },
          { text: lean`[4, 7, 13, 11 / 2, 10]` },
          "Between minute 1 and minute 3 the readings are 7 and 13. The gain of 6 litres covers 2 minutes, so the gain per minute is $6/2=3$. In the formula use the final reading minus the initial reading and the final time minus the initial time. Reversing both differences preserves the result.",
          { code: volumeRate, name: "Lean example", leanBefore: volumeQ },
          { code: lean`#eval [volumeRate 0 1, volumeRate 1 3, volumeRate (1 / 2) 2, volumeRate 3 1]`, name: "Lean example", leanBefore: volumeRules },
          { text: lean`[3, 3, 3, 3]` },
        ],
      },
      {
        title: "Keep the changes paired",
        body: [
          {
            widget: 'plot', title: 'Choose two readings from the tank', x: [-0.5, 3.5], y: [0, 16],
            xStep: 1, yStep: 2, curves: [{ f: x => 3 * x + 4, from: 0 }],
            slider: { label: 'Interval in minutes', values: [[0, 1], [1, 3], [0.5, 2], [3, 1], [2, 2]],
              names: ['0 to 1', '1 to 3', '½ to 2', '3 to 1', '2 to 2'], start: 1 },
            points: ([a, b]) => (a === b ? [a] : [a, b]).map(x => ({ x, y: 3 * x + 4, label: `(${x}, ${3 * x + 4})` })),
            segments: ([a, b]) => [{ from: [a, 3 * a + 4], to: [b, 3 * a + 4], dashed: true },
              { from: [b, 3 * a + 4], to: [b, 3 * b + 4], dashed: true }],
            readout: ([a, b]) => a === b ? 'Same input twice. There is no time interval to measure.' :
              `Change in volume: ${3 * (b - a)} litres. Change in time: ${b - a} ${Math.abs(b - a) === 1 ? 'minute' : 'minutes'}. Rate: 3 litres per minute.`,
            caption: 'Horizontal position measures minutes and vertical position measures litres. Each dashed step is one of the two differences.',
          },
          "Try the fourth setting, which orders the endpoints from right to left. The change in time is $1-3=-2$ minutes and the change in volume is $7-13=-6$ litres. Their quotient is still positive. Reversing only one subtraction would give an incorrect sign.",
          "On the graph, the horizontal step is the difference $b-a$ and the vertical step is $f(b)-f(a)$. A ratio of two differences is sometimes called a **difference quotient**. For a straight line, choose any two different inputs and the ratio stays fixed. That last sentence covers infinitely many intervals. Four equal table entries suggest it, but do not establish it.",
        ],
      },
      {
        title: "Where the intercept goes",
        body: [
          "Take the general rule $f(x)=mx+c$. The old height is $ma+c$ and the new height is $mb+c$. Subtract the **whole** old expression. Its intercept disappears along with the new intercept, leaving $mb-ma=m(b-a)$.",
          { math: tex`(mb+c)-(ma+c)=m(b-a)`, theorem: "line_rise" },
          { code: lean`theorem line_rise (m c a b : ℝ) : (m * b + c) - (m * a + c) = m * (b - a) := by
  ring`, name: "Lean example" },
          "This identity already works at equal inputs. The next move has a separate requirement. Dividing both sides by $b-a$ cancels a factor only when $b-a$ is nonzero. Two distinct inputs supply exactly that condition.",
          { code: lean`theorem line_rate (m c a b : ℝ) (h : a ≠ b) :
    ((m * b + c) - (m * a + c)) / (b - a) = m := by
  have hne : b - a ≠ 0 := sub_ne_zero.mpr (Ne.symm h)
  field_simp [hne]
  ring`, name: "Lean example" },
          "Read the first proof line slowly. The hypothesis says $a\\ne b$. Reversing it with `Ne.symm` gives $b\\ne a$. Lesson 25’s `sub_ne_zero.mpr` converts that into the nonzero denominator fact. `field_simp` can now clear the division, and the goal left for `ring` is the identity you proved on paper.",
        ],
      },
      {
        title: "A repeated input",
        body: [
          { code: lean`#eval volumeRate 2 2`, name: "Lean example", leanBefore: volumeRules },
          { text: lean`0` },
          { code: lean`example (m c a : ℝ) : ((m * a + c) - (m * a + c)) / (a - a) = 0 := by
  rw [sub_self, zero_div]`, name: "Lean example" },
          "For a repeated reading both differences are zero. Lean assigns $0/0$ the value zero, as you recorded in the ledger. For a tank filling at a constant rate, a measured rate of zero **over an interval of positive length** would mean the volume stayed fixed throughout that interval. There was no interval in this calculation, so the returned number cannot tell you whether the tank filled quickly, slowly or at all.",
          "Try proposing the theorem without its hypothesis. Substitute $m=3$ and $a=b=2$. The left side becomes 0 while the proposed right side remains 3. This one case tells you why distinctness belongs in a theorem meant for every slope.",
        ],
      },
      {
        title: "Put the units back",
        body: [
          "It matters which difference went on top. Litres divided by minutes gives litres per minute. Minutes divided by litres would be the time needed to gain a litre, a different question. If you measure the same tank in seconds, its rate becomes $3/60$ litres per second: the units change the number without changing the physical filling.",
          "In lesson 36 a second line will enter the picture. The question will change from how fast one quantity grows to when the two quantities have exactly the same value.",
        ],
      },
    ],
    takeaways: [
      "A rate divides the change in output by the change in input in matching order.",
      "On a straight line the change in height is the slope times the input change; the intercept cancels.",
      "A rate over two readings needs distinct inputs. The units are output units per input unit.",
    ],
    quiz: [
      {
        q: "At minute 2 a tank holds 7 litres; at minute 6 it holds 19. What is its average gain per minute?",
        options: [
          { t: "12 litres per minute", why: "Twelve is the gain over all four minutes." },
          { t: "$1/3$ litre per minute", why: "That divides time by volume, reversing the units." },
          { t: "3 litres per minute", ok: true, why: "The gain of 12 litres took 4 minutes." },
          { t: "$19/6$ litres per minute", why: "This uses the totals without subtracting the initial reading and time." },
        ],
      },
      {
        q: "Which step in the line-rate proof uses $a\\ne b$?",
        options: [
          { t: "Cancelling or clearing the denominator $b-a$.", ok: true, why: "This is the point where multiplying back by the difference must be reversible." },
          { t: "Writing the two heights $ma+c$ and $mb+c$.", why: "The function gives a value even at repeated inputs." },
          { t: "Cancelling the two occurrences of $c$ under subtraction.", why: "That follows from additive arithmetic." },
          { t: "Factoring $mb-ma$ as $m(b-a)$.", why: "Distributivity holds also when the difference vanishes." },
        ],
      },
      {
        q: "What does the rational rate command return when the two inputs coincide?",
        options: [
          { t: "The slope for any line.", why: "An equal-input calculation cannot recover an arbitrary slope." },
          { t: "0", ok: true, why: "Both differences vanish, and Lean’s division convention returns zero." },
          { t: "A division exception.", why: "Lean gives division a value at a zero denominator." },
          { t: "1", why: "The equality $u/u=1$ needs $u$ nonzero." },
        ],
      },
      {
        q: "A table measures distance in metres against time in seconds. In which units is change in distance divided by change in time?",
        options: [
          { t: "Seconds per metre", why: "Those units belong to the reciprocal quotient." },
          { t: "Metres times seconds", why: "The two changes are divided, not multiplied." },
          { t: "Metres", why: "The time unit remains in the denominator." },
          { t: "Metres per second", ok: true, why: "The measured output supplies the numerator unit and the input supplies the denominator unit." },
        ],
      },
      {
        q: "For $y=-4x+5$, does the rate between two distinct inputs depend on which interval you pick?",
        options: [
          { t: "Yes, because the intercept is 5.", why: "The two intercepts cancel when heights are subtracted." },
          { t: "No. It equals −4 on each such interval.", ok: true, why: "The change in height is −4 times the change in input." },
          { t: "Yes, when the interval is read backwards.", why: "Both signed changes reverse, leaving the same quotient." },
          { t: "No. It equals 4 on every interval.", why: "The negative sign records decreasing height as input increases." },
        ],
      },
    ],
    challenges: [{
      id: "lab-35-slope", kind: "lab", level: "core", title: "Measure a rate and justify the denominator",
      prompt: [
        "Record four pairs of changes as well as the four rates. For the two particular lines, simplify each numerator on paper before clearing the denominator in Lean.",
        "Exercise 5 deliberately removes the condition. Substitute coincident inputs to refute it, then use the condition in the general proof. Finish with three sentences connecting the algebraic condition to a measurement.",
        { details: "Compare your explanation", body: ["Subtracting the readings produces a factor of the input difference. Cancelling that factor uses distinct inputs. At a repeated input Lean returns a conventional value and there was no interval over which to measure a rate."] },
      ],
      hints: [
        "If the hypothesis is written in the order b ≠ a, sub_ne_zero.mpr can use it directly. In the reverse order use Ne.symm first.",
        "For the falling line, include the minus when you factor the numerator.",
        "In the numerical counterexample choose equal inputs on a line with a nonzero slope so the failed conclusion is visible.",
      ],
      checks: [
        "My table includes both signed changes when the endpoints are reversed.",
        "I checked the arbitrary-line proof and identified its nonzero-denominator line.",
        "I recorded the failed interval and explained why it provides no measurement.",
      ],
      notes: [
        { label: "Four intervals", placeholder: "Give change in output, change in input and rate in every row, including the reversed row." },
        { label: "The assumption a rate needs", placeholder: "Write your three-sentence explanation, with the cancelled factor and the equal-input counterexample." },
      ],
    }],
  });
})();
