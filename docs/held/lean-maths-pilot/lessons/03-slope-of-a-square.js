// Part 1, lessons 5 and 6: the slope of x², computed, explained and proved, then the same cycle
// done without help on x³.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const part = 'Part 1 · A first climb';
  const { fetchLab, checkLab, solution } = window.LEAN_MATHS;

  // Exact slopes of the secant through (3, 9) and (3 + h, (3 + h)²), as Lean printed them
  // (lean/Reading/L05.lean).
  const secantSlopes = new Map([[2, '8'], [1, '7'], [0.5, tex`\tfrac{13}{2}`], [0.1, tex`\tfrac{61}{10}`], [0.01, tex`\tfrac{601}{100}`]]);

  // Lesson 6 works x³ at the point 1, so that the brief (x³ at 2) is left to the lab. Exact slopes
  // of the secant through (1, 1) and (1 + h, (1 + h)³), and of the secant of 1/x through (2, 1/2),
  // as Lean printed them (lean/Reading/L06.lean).
  const cubeSecantSlopes = new Map([[1, '7'], [0.5, tex`\tfrac{19}{4}`], [0.1, tex`\tfrac{331}{100}`], [0.01, tex`\tfrac{30301}{10000}`]]);
  const invSecantSlopes = new Map([[1, tex`-\tfrac{1}{6}`], [0.1, tex`-\tfrac{5}{21}`], [0.01, tex`-\tfrac{50}{201}`], [-0.01, tex`-\tfrac{50}{199}`], [-0.1, tex`-\tfrac{5}{19}`], [-1, tex`-\tfrac{1}{2}`]]);

  (window.C_LESSONS ||= []).push(
    {
      id: 'slope-of-a-square',
      category: part,
      title: 'The slope of x²',
      summary: 'How steep is the graph of x² at x = 3? Compute the answer with fractions, explain it with an identity, and prove every step, including the one that only works when you avoid dividing by zero.',
      minutes: 45,
      topics: ['Average slope', 'field_simp', 'h ≠ 0', 'Limits, informally', 'HasDerivAt'],
      sections: [
        {
          title: 'A question with no formula yet',
          body: [
            'A straight line has one steepness everywhere: its slope, rise over run. The graph of $y = x^2$ is a curve, and its steepness changes as you move along it. Near $x = 0$ it is almost flat. By $x = 3$ it is climbing fast. This lesson answers one precise question: **how steep is the graph of $x^2$ at $x = 3$?**',
            'You already have a tool that nearly answers it. Lesson 4 measured the average rate of change of a function between two inputs: the change in output divided by the change in input. On a graph, that is the slope of the straight line through two points of the curve, called a **secant**. Choose the second point a distance $h$ to the right of 3, and the average slope is',
            { math: tex`\frac{(3 + h)^2 - 3^2}{h}` },
            'A secant is not the steepness at 3. It averages over the whole stretch from 3 to $3 + h$, where the curve keeps getting steeper. But the closer the second point comes to 3, the less room there is to average over. So try small values of $h$ and watch what happens. Move the slider.',
            {
              widget: 'plot',
              title: 'Secants of y = x² through the point (3, 9)',
              x: [0, 5.5], y: [-2, 26], xStep: 1, yStep: 5,
              curves: [{ f: x => x * x, label: 'y = x²', labelAt: 1.3 }],
              slider: { label: 'h', values: [2, 1, 0.5, 0.1, 0.01], names: ['2', '1', '1/2', '1/10', '1/100'], start: 0 },
              points: h => [{ x: 3, y: 9, label: '(3, 9)' }, { x: 3 + h, y: (3 + h) ** 2 }],
              segments: h => [{ from: [3, 9], to: [3 + h, (3 + h) ** 2], extend: true }],
              readout: h => `Slope of this secant: $${secantSlopes.get(h)}$`,
              caption: 'The orange line passes through (3, 9) and the point h further along the curve. As h shrinks, the secant swings round and settles. The slopes shown are exact; they are the values Lean prints below.',
            },
            'Pictures are suggestive, not exact. Lean can do the arithmetic exactly, in the rationals ℚ, where fractions never round.',
            { code: lean`def averageSlope (x h : ℚ) : ℚ :=
  ((x + h)^2 - x^2) / h

#eval [averageSlope 3 1, averageSlope 3 (1 / 10), averageSlope 3 (1 / 100)]`, name: 'Scratch.lean' },
            { text: lean`[7, 61 / 10, 601 / 100]` },
            'Seven, then 6.1, then 6.01. The second point can also sit to the left of 3, which means a negative $h$. The slopes then come up from below.',
            { code: lean`#eval [averageSlope 3 (-1), averageSlope 3 (-1 / 10), averageSlope 3 (-1 / 100)]`, name: 'Scratch.lean' },
            { text: lean`[5, 59 / 10, 599 / 100]` },
            'From above and from below, the values close in on 6. That is the conjecture: **the slope of $x^2$ at 3 is 6**. The rest of the lesson explains why, and proves it.',
            { compare: ['Python can do the same exact arithmetic with `fractions.Fraction`. In ℚ, Lean does it by default.', { code: `from fractions import Fraction

def average_slope(x, h):
    return ((x + h) ** 2 - x ** 2) / h

print([average_slope(Fraction(3), Fraction(1, n)) for n in (1, 10, 100)])
# [Fraction(7, 1), Fraction(61, 10), Fraction(601, 100)]`, lang: 'python' }, 'With floats instead, `average_slope(3.0, 0.01)` gives `6.009999999999849`. The pattern is still visible, but you would be squinting through rounding error at exactly the moment the differences get small.'] },
          ],
        },
        {
          title: 'The identity behind the pattern',
          body: [
            'Every value in the table is 6 plus the $h$ that produced it: $6 + 1 = 7$, $6 + \\tfrac{1}{10} = \\tfrac{61}{10}$, $6 - \\tfrac{1}{100} = \\tfrac{599}{100}$. A pattern that clean usually has an algebraic reason, and here it is. Expand the square, and the $x^2$ terms cancel:',
            { math: tex`(x + h)^2 - x^2 = x^2 + 2xh + h^2 - x^2 = 2xh + h^2 = h\,(2x + h)`, theorem: 'difference_of_squares' },
            'Every term left over has a factor of $h$, and that is the whole story. Divide by $h$ and you get $2x + h$; at $x = 3$, that is $6 + h$.',
            'Before dividing, prove the identity. It is a claim about **every** pair of real numbers $x$ and $h$, so the variables go before the colon and the statement is over ℝ, not ℚ. Testing it on a thousand values would prove nothing about the next one; lesson 2’s `ring` proves it for all of them.',
            { code: lean`theorem difference_of_squares (x h : ℝ) :
    (x + h)^2 - x^2 = h * (2 * x + h) := by
  ring`, name: 'Scratch.lean' },
            'This step needs no assumption about $h$ at all. Nothing has been divided yet, so the identity holds even when $h = 0$: both sides are 0.',
          ],
        },
        {
          title: 'Dividing needs an assumption',
          body: [
            'Now divide by $h$. On paper you would write the next line without a second thought:',
            { math: tex`\frac{(x + h)^2 - x^2}{h} = \frac{h\,(2x + h)}{h} = 2x + h`, theorem: 'slope_of_square' },
            'The middle step cancels $h$ from the top and bottom, and that is only allowed when $h$ is not zero. So the honest statement carries that condition as a hypothesis, `hh : h ≠ 0`. (Type `≠` as `\\ne`.)',
            { code: lean`theorem slope_of_square (x h : ℝ) (hh : h ≠ 0) :
    ((x + h)^2 - x^2) / h = 2 * x + h := by
  field_simp
  ring`, name: 'Scratch.lean' },
            '`field_simp` is new. It clears denominators: it multiplies both sides of the goal through by everything it is dividing by, provided it can find a proof that each of those things is not zero. Here it finds `hh` among the hypotheses. This is the goal it hands on, which is an identity with no fractions left, exactly the kind `ring` closes:',
            { text: lean`x h : ℝ
hh : h ≠ 0
⊢ (x + h) ^ 2 - x ^ 2 = h * (x * 2 + h)` },
            'Lean has tidied `2 * x` into `x * 2` on the way. That is just its preferred order for a product, and it changes nothing.',
            'Delete the hypothesis and try again. `field_simp` cannot prove that $h$ is nonzero, so it refuses to clear the denominator and leaves the goal as it found it:',
            { code: lean`example (x h : ℝ) :
    ((x + h)^2 - x^2) / h = 2 * x + h := by
  field_simp`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
x h : ℝ
⊢ ((x + h) ^ 2 - x ^ 2) / h = x * 2 + h` },
            'This is not Lean being fussy. Without the hypothesis, the claim is **false**. Ask what the average slope is when $h = 0$:',
            { code: lean`#eval averageSlope 3 0`, name: 'Scratch.lean' },
            { text: lean`0` },
            'Lesson 1 met this convention: in Lean, dividing by zero gives 0. So at $h = 0$ the left side is 0, while the right side, $2 \\cdot 3 + 0$, is 6. You can make Lean confirm the disagreement. Ask `norm_num` to prove the claim at $h = 0$ and it reduces the goal to `False`, a claim with no proof:',
            { code: lean`example : ((3 + 0 : ℚ)^2 - 3^2) / 0 = 2 * 3 + 0 := by
  norm_num`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
⊢ False` },
            { pitfall: ['A paper proof that cancels $h$ without saying “for $h \\ne 0$” is quietly assuming it. On paper, $\\tfrac{0}{0}$ is undefined; in Lean it is 0. Neither is the slope. Either way the formula $2x + h$ describes every average slope **except** the one at $h = 0$, where there is no second point and no secant. Lean will not let the assumption stay quiet: the proof does not go through until you write it down.'] },
            { aside: 'Why does Lean define `x / 0 = 0` at all? Because a function in Lean must return a value for every input. Mathlib could have made division take a proof that the divisor is nonzero, but then every expression with a fraction would have to carry proofs around. Instead division is defined everywhere, with a harmless junk value at 0, and the care moves into the theorems: any theorem whose truth depends on a nonzero divisor, like `slope_of_square`, says so in a hypothesis. Nothing false can be proved this way. You have just watched the false claim fail.' },
          ],
        },
        {
          title: 'Letting h shrink',
          body: [
            'So for every nonzero $h$, the average slope at 3 is exactly $6 + h$. Now the question is what happens as $h$ gets small.',
            'You can make $6 + h$ as close to 6 as you like, by making $h$ small enough. Want the average slope within $\\tfrac{1}{1000}$ of 6? Choose $h$ between $-\\tfrac{1}{1000}$ and $\\tfrac{1}{1000}$, and not zero. Within a millionth? Choose $h$ within a millionth. Whatever closeness anyone asks for, there is a way to deliver it. That is what it means to say the average slopes **approach** 6 as $h$ approaches 0, written',
            { math: tex`\lim_{h \to 0} \frac{(3 + h)^2 - 3^2}{h} = 6` },
            'Notice what the limit does **not** do: it never sets $h$ to 0. It asks about the values near 0 and ignores the value at 0, which was never meaningful. The slope of the curve at a point is defined as this limit, and here it is 6.',
            { table: { head: ['To get within', 'choose h with', 'and the average slope is between'], rows: [
              ['$\\tfrac{1}{10}$', '$0 < |h| < \\tfrac{1}{10}$', '$5.9$ and $6.1$'],
              ['$\\tfrac{1}{1000}$', '$0 < |h| < \\tfrac{1}{1000}$', '$5.999$ and $6.001$'],
              ['any tolerance $\\varepsilon > 0$', '$0 < |h| < \\varepsilon$', '$6 - \\varepsilon$ and $6 + \\varepsilon$'],
            ] } },
            'The last row is a promise about **every** tolerance at once, which is the kind of claim Lean can prove. Lesson 19 states limits the way Mathlib does, and lesson 29 proves this very limit from that last row, with nothing borrowed. For now you will take the step from “the average slopes approach 6” to “the slope is 6” from Mathlib, and say so.',
            { compare: 'If you have ever tested numerical code with `math.isclose(result, expected, rel_tol=1e-9)`, you have used one row of that table: one tolerance, checked once. A limit is the same check, required to pass for every tolerance anyone could name. No finite run of tests can establish that. A proof can.' },
          ],
        },
        {
          title: 'What Mathlib says',
          body: [
            'Mathlib has a word for “the slope of this function at this point is this number”. It is `HasDerivAt`, and the slope at a point is called the **derivative** there. The claim you have been building towards reads like this:',
            { code: lean`theorem slope_at_three : HasDerivAt (fun x : ℝ => x^2) 6 3 := by
  have h := hasDerivAt_pow 2 (3 : ℝ)
  norm_num at h
  exact h`, name: 'Scratch.lean' },
            'Read the statement aloud, argument by argument: the function $x \\mapsto x^2$, the number 6, the point 3. **The function that squares has derivative 6 at 3.** `fun x : ℝ => x^2` is an anonymous function, as in lesson 4; Lean prints it back as `fun x ↦ x ^ 2`, and you may type either arrow.',
            'The proof borrows a theorem from Mathlib. `hasDerivAt_pow` gives the derivative of any power $x^n$ at any point. Ask Lean what it says for $n = 2$ at the point 3:',
            { code: lean`#check hasDerivAt_pow 2 (3 : ℝ)`, name: 'Scratch.lean' },
            { text: lean`hasDerivAt_pow 2 3 : HasDerivAt (fun x ↦ x ^ 2) (↑2 * 3 ^ (2 - 1)) 3` },
            'That is the rule $n x^{n-1}$, unsimplified: $2 \\cdot 3^{2-1}$. The `↑` marks the natural number 2 being used as a real number. The proof stores this fact as `h`, and then `norm_num at h` does arithmetic **inside a hypothesis** rather than in the goal. Here are the hypothesis and goal before and after that line:',
            { text: lean`h : HasDerivAt (fun x ↦ x ^ 2) (↑2 * 3 ^ (2 - 1)) 3
⊢ HasDerivAt (fun x ↦ x ^ 2) 6 3` },
            { text: lean`h : HasDerivAt (fun x ↦ x ^ 2) 6 3
⊢ HasDerivAt (fun x ↦ x ^ 2) 6 3` },
            'Now `h` is exactly the goal, and `exact h` closes it. Claim the wrong slope and the last step fails, because the borrowed fact says 6 and nothing else:',
            { code: lean`example : HasDerivAt (fun x : ℝ => x^2) 7 3 := by
  have h := hasDerivAt_pow 2 (3 : ℝ)
  norm_num at h
  exact h`, name: 'Scratch.lean' },
            { text: lean`error: Type mismatch
  h
has type
  HasDerivAt (fun x ↦ x ^ 2) 6 3
but is expected to have type
  HasDerivAt (fun x ↦ x ^ 2) 7 3` },
            { tip: '`norm_num at h` is the same `norm_num` you have used since lesson 1, pointed at a hypothesis. Most tactics that change the goal accept `at h` to change a hypothesis instead, and `at h ⊢` to change both.' },
            { aside: 'Why is this called **borrowing**? Everything in the earlier sections you computed or proved yourself. `hasDerivAt_pow` is Mathlib’s theorem, and its proof contains the limit argument from the previous section, done once, for every power, by Mathlib’s authors. Lean has checked that proof, so the result is not in doubt. What you have not yet done is understand it from the inside. This course keeps a list of such debts: this one is repaid in two steps, in lessons 20 and 29.' },
          ],
        },
        {
          title: 'Every point at once',
          body: [
            'Nothing about the argument was special to 3. The identity gave the average slope $2x + h$ at any $x$, and as $h$ approaches 0 that approaches $2x$. So the slope of $x^2$ at the point $x$ is $2x$, for every $x$:',
            { math: tex`\text{the slope of } x^2 \text{ at } x \text{ is } 2x`, theorem: 'slope_everywhere' },
            { code: lean`theorem slope_everywhere (x : ℝ) : HasDerivAt (fun x : ℝ => x^2) (2 * x) x := by
  have h := hasDerivAt_pow 2 x
  norm_num at h
  exact h`, name: 'Scratch.lean' },
            'This is the same proof with the point left as a variable. The result is a new function, $x \\mapsto 2x$, which reports the slope of the first function at every point. Slide the point along the curve and compare the tangent line with the value of $2x$.',
            {
              widget: 'plot',
              title: 'The slope of y = x² at a moving point',
              x: [-3.2, 3.2], y: [-6.5, 10], xStep: 1, yStep: 2,
              curves: [{ f: x => x * x, label: 'y = x²', labelAt: 2.5 }, { f: x => 2 * x, label: 'slope: 2x', labelAt: 2.4 }],
              slider: { label: 'x', values: [-2, -1, 0, 1, 2, 3], start: 4 },
              points: a => [{ x: a, y: a * a, label: `(${a}, ${a * a})` }],
              segments: a => [{ from: [a, a * a], to: [a + 1, a * a + 2 * a], extend: true, dashed: true }],
              readout: a => `At $x = ${a}$ the slope is $2 \\times ${a < 0 ? `(${a})` : a} = ${2 * a}$.`,
              caption: 'The dashed line touches the curve at the marked point and has slope 2x there: the tangent line. The blue line graphs the slope itself. Left of 0 the slope is negative, because the curve is falling; at 0 it is flat.',
            },
            'Lesson 6 asks you to repeat the whole argument for a function this lesson has not worked, and to find its slope function yourself.',
          ],
        },
        {
          title: 'What was computed, explained, proved and borrowed',
          body: [
            'Each step of this lesson has a different status. Knowing which is which is most of what it means to understand the result.',
            { table: { head: ['Step', 'How', 'Status'], rows: [
              ['The average slopes near 3 close in on 6', '`#eval` in ℚ', 'Computed. Evidence, not proof'],
              ['$(x + h)^2 - x^2 = h(2x + h)$ for all real $x$, $h$', '`ring`', 'Proved'],
              ['The average slope is $2x + h$ when $h \\ne 0$', '`field_simp`, `ring`', 'Proved, with its assumption stated'],
              ['At $h = 0$ that formula is false', '`#eval`, `norm_num`', 'Shown'],
              ['$2x + h$ approaches $2x$ as $h$ approaches 0', 'In words, with a table of tolerances', 'Explained, not yet proved'],
              ['The slope of $x^2$ at $x$ is $2x$', '`hasDerivAt_pow`', 'Borrowed from Mathlib, repaid in lessons 20 and 29'],
            ] } },
            'Add one line to the ledger of junk values you started in lesson 1: `averageSlope 3 0` is 0, because Lean’s `x / 0` is 0. It is not the slope, and no theorem in this course claims it is.',
          ],
        },
      ],
      takeaways: [
        'The slope of a curve at a point is the limit of average slopes over shorter and shorter stretches. It is never the value at a stretch of length zero.',
        'Compute first: in ℚ the average slopes of x² at 3 are exactly 6 + h, and the pattern points to the answer.',
        'An identity explains the pattern: (x + h)² − x² = h(2x + h), proved for every x and h by `ring`.',
        'Dividing by h needs h ≠ 0 as a hypothesis. `field_simp` uses it to clear the denominator, then `ring` finishes.',
        '`HasDerivAt f m a` says f has slope m at a. Borrowing `hasDerivAt_pow` gives the slope 2x of x², and `norm_num at h` simplifies a hypothesis.',
      ],
      quiz: [
        {
          q: 'What does `#eval averageSlope 3 (1 / 1000)` print?',
          options: [
            { t: '`6001 / 1000`', ok: true, why: 'The average slope at 3 is exactly 6 + h, so with h = 1/1000 it is 6 + 1/1000. Lean prints rationals as exact fractions.' },
            { t: '`6`', why: 'Six is what the values approach. Every actual average slope, for a nonzero h, is 6 + h, which is not 6.' },
            { t: '`6.001`', why: 'That is the right number written as a decimal, but in ℚ Lean prints exact fractions, never decimals.' },
            { t: '`601 / 100`', why: 'That is the value for h = 1/100. For h = 1/1000 the excess over 6 is one thousandth.' },
          ],
        },
        {
          q: 'Which step of the argument is the one that needs `h ≠ 0`?',
          options: [
            { t: 'Cancelling h between the numerator and the denominator.', ok: true, why: 'Cancelling divides by h, which is only valid when h is not zero. In Lean, `field_simp` needs the hypothesis to clear the denominator.' },
            { t: 'Expanding (x + h)² − x² into h(2x + h).', why: 'That identity holds for every h, including 0, where both sides are 0. `ring` proves it with no assumption.' },
            { t: 'Computing the table of average slopes.', why: 'The table only used nonzero values of h, and `#eval` would happily compute h = 0 anyway, giving the junk value 0.' },
            { t: 'Reading off the slope from `HasDerivAt`.', why: 'The borrowed theorem has no hypothesis about h. In fact h does not appear in it at all.' },
          ],
        },
        {
          q: '`#eval averageSlope 3 0` prints `0`. Why is that not the slope of x² at 3?',
          options: [
            { t: 'Lean defines division by zero to be 0, so this is a junk value. With no second point there is no secant, and its “slope” means nothing.', ok: true, why: 'The slope is what the average slopes approach as h approaches 0. The value at h = 0 plays no part in that.' },
            { t: 'Lean made a rounding error, and with exact arithmetic the answer would be 6.', why: 'ℚ arithmetic is exact. The 0 comes from the convention that x / 0 is 0, not from rounding.' },
            { t: 'It is the slope. The curve is flat at 3.', why: 'The table says otherwise: the average slopes near 3 are close to 6. A flat point would have average slopes close to 0.' },
            { t: 'The function needs `h > 0`, so 0 is out of range and Lean returned a default.', why: 'Negative h worked fine and gave slopes just under 6. Only h = 0 is excluded, and Lean does not exclude it: it returns the junk value instead.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these hold for every real number h (and every real x)?',
          options: [
            { t: '$(x + h)^2 - x^2 = h(2x + h)$', ok: true, why: 'An identity with no division. `ring` proves it for all x and h.' },
            { t: '$h(2x + h) = 2xh + h^2$', ok: true, why: 'Multiplying out a product is always valid.' },
            { t: '$\\dfrac{(x + h)^2 - x^2}{h} = 2x + h$', why: 'False at h = 0: the left side is 0 in Lean (and undefined on paper), the right side is 2x.' },
            { t: '$\\dfrac{(3 + h)^2 - 9}{h} = 6 + h$', why: 'The same claim at x = 3, and false at h = 0 for the same reason: 0 is not 6.' },
          ],
        },
        {
          q: 'What does `HasDerivAt (fun x : ℝ => x^2) 6 3` say?',
          options: [
            { t: 'The function that squares its input has slope 6 at the point 3.', ok: true, why: 'The arguments are the function, the slope, then the point.' },
            { t: 'The square of 3 is 6.', why: 'It is 9, and that is not what `HasDerivAt` is about. It describes how steep the graph is, not the value of the function.' },
            { t: 'The function that squares has slope 3 at the point 6.', why: 'The order is function, slope, point. At the point 6 the slope of x² is 12.' },
            { t: 'The average slope of x² between 3 and 6 is 6.', why: 'That average slope is (36 − 9)/3 = 9. `HasDerivAt` is about the slope at a single point.' },
          ],
        },
        {
          q: 'Which part of the lesson’s argument was borrowed rather than proved by you?',
          options: [
            { t: 'That average slopes approaching 6 means the slope at 3 is 6, which came from Mathlib’s `hasDerivAt_pow`.', ok: true, why: 'The limit step was explained in words and then taken from Mathlib, whose proof Lean has checked. Lessons 20 and 29 do it from scratch.' },
            { t: 'The identity (x + h)² − x² = h(2x + h).', why: 'You proved that with `ring`.' },
            { t: 'That the average slope is 2x + h when h ≠ 0.', why: 'You proved that with `field_simp` and `ring`, using the hypothesis.' },
            { t: 'The table of average slopes.', why: 'You computed that with `#eval`. It is evidence, not a proof, but it was not borrowed.' },
          ],
        },
        {
          q: 'What is the slope of the graph of x² at x = −2?',
          options: [
            { t: '−4', ok: true, why: 'The slope at x is 2x, and 2 × (−2) = −4. The curve is falling there.' },
            { t: '4', why: 'Four is the value of x² at −2, or the size of the slope without its sign. To the left of 0 the graph goes downhill, so the slope is negative.' },
            { t: '−2', why: 'That is the point, not the slope. The slope at x is 2x.' },
            { t: '0', why: 'The slope is 0 only at x = 0, the bottom of the curve.' },
          ],
        },
      ],
      challenges: [{
        id: 'lab-05-slope-of-a-square', kind: 'lab', level: 'core', title: 'The slope of x², at 3 and at 5',
        prompt: [
          'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
          ...fetchLab('05'),
          'The file has three parts. **Part A** computes: before you run each `#eval` line, write down in the notebook the number you expect its values to close in on, then compare. **Part B** proves the lesson’s results, and moves them to the point 5. **Part C** is a stretch for a different function.',
          'Exercise 5 is a false statement. Do not try to prove it as it stands: run the `#eval` line above it, see which value of h breaks it, and change the statement by adding the hypothesis that rules that value out. Then prove it.',
          'Exercise 8 is written, not proved. Put your three sentences in the notebook below.',
          checkLab('05'),
          'You are done when the command prints the results of the `#eval` lines and no errors, and any warning that a declaration uses `sorry` is in Part C. Part C is a stretch: leave it for later if you like.',
          solution('05'),
        ],
        hints: [
          'Exercise 3: the step from (x + h)² − x² to x² + 2xh + h² − x² is pure expanding, with no assumption. Exercise 4: `rw [identity]` replaces the numerator with h * (2 * x + h); look at the goal before you cancel.',
          'Exercise 5: the pair Lean prints is (the left side at h = 0, the right side at h = 0). Add `(hh : h ≠ 0)` after `(h : ℝ)`, then prove it exactly as `slope_of_square` was proved. Exercise 6: `unfold realSlope` first, so the goal shows the fraction.',
          'Exercise 7: copy the proof of `slope_at_three` from the lesson and change both 3s to 5. Lean will show you the simplified fact; check it says 10. Exercise 9: expand on paper, and you will find the average slope of x² + x is 2x + 1 + h; the proof is again `field_simp` then `ring`.',
        ],
        checks: [
          '`lake lean Lab05.lean` prints the three lists from Part A and the pair from exercise 5, no errors, and any `sorry` warnings are in Part C.',
          'My predicted limit for each list in Part A matched the number the values closed in on.',
          'In exercise 5, the statement Lean accepted has the hypothesis `h ≠ 0`, and I saw why it fails without it.',
          'In exercise 7, after `norm_num at h`, the goal panel showed `h` with the slope 10.',
        ],
        notes: [
          { label: 'Part A: the average slopes at 3 and at 5', placeholder: 'Paste the three lists Lean printed. For each, write the number the values close in on, and whether that matched your prediction.' },
          { label: 'Exercise 8: why h may not be 0', placeholder: 'Three sentences. Why does the division step need h ≠ 0? What does Lean say the average slope is at h = 0? Why does the slope at a point not need h to be 0?' },
          { label: 'Ledger of junk values: a new entry', placeholder: 'The entry this lesson found, in the form you used in lesson 1: the expression, what Lean gives, what it is on paper, and what protects a theorem from it. Your lesson 1 ledger is under Read earlier observations.' },
        ],
      }],
    },
    {
      id: 'change-the-example',
      category: part,
      title: 'Your turn: the slope of x³',
      summary: 'Do the whole cycle yourself, on a function no lesson has worked: compute the slope of x³ at 2, find the identity behind it, prove the division step, check it against Mathlib and explain it in your own words.',
      minutes: 45,
      topics: ['Working without scaffolding', 'Leftover goals', 'plausible', 'Explanations', '1/x and its assumptions'],
      sections: [
        {
          title: 'The brief',
          body: [
            'Lesson 5 worked one function from start to finish. It computed the average slopes of $x^2$ near 3, found the identity that explains them, proved the division step with its assumption, borrowed the slope from Mathlib, and said which step was which. This lesson hands you a function no lesson has worked, and you do all of that yourself.',
            '**The brief: find the slope of $y = x^3$ at $x = 2$, and then at every $x$.**',
            'A finished answer has six parts. Each has a counterpart in lesson 5, which is the place to look when you are not sure what a part should look like.',
            { table: { head: ['Part', 'What it is', 'In lesson 5'], rows: [
              ['A table', 'Average slopes of $x^3$ between 2 and $2 + h$, computed exactly in ℚ, with $h$ shrinking from above and from below', 'The lists of `averageSlope 3` values'],
              ['A conjecture', 'The number those slopes close in on, and a guess at the slope for every $x$', '6 at the point 3, then $2x$'],
              ['An identity', '$(x + h)^3 - x^3$ written as $h$ times something, proved for all real $x$ and $h$', '`difference_of_squares`, by `ring`'],
              ['The division step', 'The average slope as a formula with no fraction in it, and the assumption that allows it', '`slope_of_square`, by `field_simp` and `ring`'],
              ['The check against Mathlib', '`HasDerivAt` at 2 and at every $x$, borrowed from `hasDerivAt_pow`', '`slope_at_three` and `slope_everywhere`'],
              ['An explanation', 'Four to six sentences: what is true, why, and which steps were proved and which borrowed', 'Exercise 8 of lab 5'],
            ] } },
            'The lab is where you produce them, and its file is barer than lab 5’s. Wherever an answer of yours belongs there is a `sorry`: in the definition, in every proof, and **inside the statements themselves**, where a right-hand side or a slope should be. You choose the formulas, the numbers and the hypotheses. The comments say what each exercise is, not how to do it.',
            'This reading does not do the brief for you. It shows how to do each part when nobody has done it first: on $x^3$ at a different point, $x = 1$, or on the brief itself but stopping one step short. Start, as always, by computing. The definition is lesson 5’s `averageSlope` with one exponent changed and a new name. Here are the average slopes of $x^3$ between 1 and $1 + h$, from above and then from below:',
            { code: lean`def cubeSlope (x h : ℚ) : ℚ :=
  ((x + h)^3 - x^3) / h

#eval [1, 1 / 10, 1 / 100, 1 / 1000].map (cubeSlope 1)`, name: 'Scratch.lean' },
            { text: lean`[7, 331 / 100, 30301 / 10000, 3003001 / 1000000]` },
            { code: lean`#eval [-1, -1 / 10, -1 / 100, -1 / 1000].map (cubeSlope 1)`, name: 'Scratch.lean' },
            { text: lean`[1, 271 / 100, 29701 / 10000, 2997001 / 1000000]` },
            {
              widget: 'plot',
              title: 'Secants of y = x³ through the point (1, 1)',
              x: [-1.5, 2.5], y: [-4, 14], xStep: 0.5, yStep: 2,
              curves: [{ f: x => x ** 3, label: 'y = x³', labelAt: 2.1 }],
              slider: { label: 'h', values: [1, 0.5, 0.1, 0.01], names: ['1', '1/2', '1/10', '1/100'], start: 0 },
              points: h => [{ x: 1, y: 1, label: '(1, 1)' }, { x: 1 + h, y: (1 + h) ** 3 }],
              segments: h => [{ from: [1, 1], to: [1 + h, (1 + h) ** 3], extend: true }],
              readout: h => `Slope of this secant: $${cubeSecantSlopes.get(h)}$`,
              caption: 'The secant through (1, 1) and the point h further along the curve. The slopes shown are exact; they are the values Lean prints above. Your brief is the same picture at x = 2, where the curve is steeper.',
            },
            'From above the values fall towards 3: 7, 3.31, 3.0301, 3.003001. From below they rise towards it: 1, 2.71, 2.9701, 2.997001. The conjecture at the point 1 is a slope of 3.',
            'The pattern is less tidy than lesson 5’s, where every value was exactly $6 + h$. Here $h = \\tfrac{1}{10}$ gives 3.31, not 3.1. That is normal for a new function, and it does not stop you: the table’s job is to suggest the limit, not to hand you a formula. The formula comes from the identity, in the next section.',
            'Still, read the decimals for small $h$ digit by digit. With $h = \\tfrac{1}{100}$ the value is 3.0301: a 3, then 3 hundredths, then 1 ten-thousandth. With $h = \\tfrac{1}{1000}$ it is 3.003001: a 3, then 3 thousandths, then 1 millionth. Something times $h$ and something times $h^2$ are riding on top of the 3, and they shrink as $h$ does. A pattern like that is the identity showing through, and it tells you what shape of answer to look for.',
            { native: 'Work in two files. Keep a scratch file open beside the lab, such as the `Scratch.lean` that the code on these pages is labeled with, and use it for experiments: definitions, guesses, `#eval` lines and proofs that fail. Copy into `Lab06.lean` only what Lean has accepted. The goal panel updates as you type, so testing a guess costs a few seconds.' },
          ],
        },
        {
          title: 'Finding the identity',
          body: [
            'The identity is the explanation. In lesson 5 it was $(x + h)^2 - x^2 = h(2x + h)$, and everything followed from the factor $h$ on the right: divide it away, and what is left tends to $2x$. For the cube you need the same kind of statement, $(x + h)^3 - x^3$ written as $h$ times something.',
            'There has to be a factor of $h$. Multiply $(x + h)^3 - x^3$ out and collect like terms. The terms with no $h$ in them are what is left when $h = 0$, and that is $x^3 - x^3 = 0$. So after collecting, every term contains an $h$, and one $h$ can be taken out of all of them. The same holds with any polynomial in place of $x^3$, which is why lesson 5’s method works beyond $x^2$.',
            'There are two honest ways to find the something.',
            '**Expand on paper.** Write $(x + h)^3$ as $(x + h)(x + h)^2$, and replace $(x + h)^2$ by $x^2 + 2xh + h^2$, which you know. Multiply each of the two terms in the first bracket by each of the three in the second: six products. Collect the ones that match, subtract $x^3$, and take out the $h$. It takes five minutes and a careful hand, and it is how identities like this are usually found.',
            '**Guess, and let Lean correct you.** A guess costs nothing to test. Lesson 5’s identity suggests one: the 2 in $2x$ looks like the exponent, so perhaps the cube gives $3x^2$, and perhaps the $h$ becomes $h^2$.',
            { math: tex`(x + h)^3 - x^3 \stackrel{?}{=} h\,(3x^2 + h^2)` },
            'Before you try to prove a guess, try to break it. `plausible`, from lesson 2, tests a claim on random rational numbers and reports the first values it finds that make it false. It cannot test real numbers, so state the guess over ℚ. The `config` part fixes the random seed, so that you see the same run as this page; in your own file you can leave it out and let `plausible` choose.',
            { code: lean`example (x h : ℚ) : (x + h)^3 - x^3 = h * (3 * x^2 + h^2) := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
            { text: lean`error:
===================
Found a counter-example!
x := 1
h := -1
issue: -1 = -4 does not hold
(0 shrinks)
-------------------` },
            'Read the report as a claim you can check: at $x = 1$ and $h = -1$, the left side is $-1$ and the right side is $-4$. (The line about shrinks is bookkeeping about the search.) Do not take it on trust. Compute both sides:',
            { code: lean`#eval (((1 : ℚ) + -1)^3 - 1^3, (-1 : ℚ) * (3 * 1^2 + (-1)^2))`, name: 'Scratch.lean' },
            { text: lean`(-1, -4)` },
            'So the guess is wrong. But a counterexample says only **that** it is wrong, not **how**. For that, give the guess to `ring`, over ℝ. It fails, and the way it fails is the most useful message in this lesson:',
            { code: lean`example (x h : ℝ) : (x + h)^3 - x^3 = h * (3 * x^2 + h^2) := by
  ring`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
x h : ℝ
⊢ x * h ^ 2 * 3 + x ^ 2 * h * 3 + h ^ 3 = x ^ 2 * h * 3 + h ^ 3` },
            'When `ring` cannot close a goal, it shows how far it got. It multiplies out both sides completely, writes each as a sum of terms in a fixed order, and leaves you that goal. Equal sides would have become identical, and the goal would have closed. These are not identical, so compare them term by term. As in lesson 5, Lean writes the number last in each product: `x ^ 2 * h * 3` is $3x^2h$.',
            { table: { head: ['Term in the goal', 'As maths', 'Left side', 'Right side'], rows: [
              ['`x ^ 2 * h * 3`', '$3x^2h$', 'yes', 'yes'],
              ['`h ^ 3`', '$h^3$', 'yes', 'yes'],
              ['`x * h ^ 2 * 3`', '$3xh^2$', 'yes', '**missing**'],
            ] } },
            'The left side is the true expansion of $(x + h)^3 - x^3$. The right side is your guess, multiplied out. Your guess is short by exactly one term, $3xh^2$. That is a direction, not just a refusal: put the missing term into the guess and try again.',
            { pitfall: 'The leftover goal shows terms of the **whole product**, $h$ times the bracket. To repair a guess of the form $h \\times (\\ldots)$, divide each missing term by $h$ before you put it in the bracket: a missing $3xh^2$ means the bracket is missing $3xh$. Put $3xh^2$ itself into the bracket and you add $3xh^3$ to the product, which the next leftover goal would show.' },
            'The repair itself is yours: it is exercise 2 of the lab. When a guess is right, `ring` closes the goal and prints nothing at all.',
            'One more thing appears when `ring` fails. Lean also suggests “Try this: ring_nf”, with a note that `ring` failed to close the goal. `ring_nf` would rewrite both sides into the form you see in the goal and leave it unproved, so the suggestion adds nothing that the goal does not already show. The labs never use it.',
            { pitfall: ['A guess that `plausible` cannot break is not proved. `plausible` can only ever find a counterexample. Here it is on lesson 5’s identity, which is true:', { code: lean`example (x h : ℚ) : (x + h)^2 - x^2 = h * (2 * x + h) := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' }, { text: lean`Unable to find a counter-example` }, { text: 'warning: declaration uses `sorry`' }, 'It gives up, closes the goal with `sorry`, and Lean warns that the declaration is not proved. A guess that survives `plausible` has earned the right to be proved, nothing more. Only `ring` makes it a theorem.'] },
            { compare: ['`plausible` does the job Hypothesis does in Python: generate inputs, look for one that breaks a property, and report it shrunk to something small.', { code: `from hypothesis import given, strategies as st

@given(st.fractions(), st.fractions())
def test_cube_guess(x, h):
    assert (x + h) ** 3 - x ** 3 == h * (3 * x ** 2 + h ** 2)`, lang: 'python' }, 'Run under pytest, this fails and reports a falsifying example. Like `plausible`, it can never show that a property holds. SymPy’s `expand` will multiply out $(x + h)^3 - x^3$ for you, as `ring` does internally, and is a fine way to check your paper. The difference is what success means: when `ring` closes the goal, Lean has checked a proof.'] },
          ],
        },
        {
          title: 'Reading Lean’s objections as directions',
          body: [
            'In lab 5 the comments told you the next step. In this lab they mostly do not, and Lean’s messages take their place. Every objection Lean makes has a meaning and a next move. The leftover `ring` goal was the first. Here are the others you are likely to meet, each on a small example.',
            '**The average slope is not the slope.** The table at the point 1 suggested a slope of 3, and it is tempting to write the division step with that 3 on the right:',
            { code: lean`example (h : ℝ) (hh : h ≠ 0) : ((1 + h)^3 - 1^3) / h = 3 := by
  field_simp
  ring`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
h : ℝ
hh : h ≠ 0
⊢ h * 3 + h ^ 2 * 3 + h ^ 3 = h * 3` },
            '`field_simp` cleared the fraction, using `hh`, and handed `ring` an equation with no fractions left. The leftover goal shows that equation is false, and exactly how: the left side has two terms, `h ^ 2 * 3` and `h ^ 3`, that the right side lacks. Divide every term by $h$ and you have the truth: the average slope at 1 is 3 plus $3h + h^2$. Those extra terms are what the table showed riding on top of the 3. They shrink as $h$ shrinks, but no nonzero $h$ removes them. Algebra tells you what each average slope **is**; the slope is what they approach. So the right-hand side of a division step still contains $h$.',
            '**A hypothesis the proof never uses.** Lean also objects to assumptions you did not need. Here is lesson 5’s division step with an extra one, `x ≠ 0`, added for safety:',
            { code: lean`example (x h : ℝ) (hh : h ≠ 0) (hx : x ≠ 0) :
    ((x + h)^2 - x^2) / h = 2 * x + h := by
  field_simp
  ring`, name: 'Scratch.lean' },
            { text: 'warning: Variable name `hx` is not explicitly referenced.\n\nHint: The binding can be removed (if unused) or named `_` (if used implicitly). Alternatively, prefix the name with `_` to silence this warning:\n  [apply] _hx' },
            'The claim is still true. It is just weaker than it should be, because it says nothing about $x = 0$, where the formula $2x + h$ works perfectly well. Lean has noticed that no step of the proof used `hx`. The hint offers to rename it `_hx`, which silences the warning and fixes nothing. Delete the hypothesis instead. A lab is finished only when Lean reports nothing but the results of `#eval`, so an unneeded assumption counts as unfinished work.',
            '**A borrowed fact that disagrees with you.** Claim a wrong slope, say 9 at the point 3, and the last line of the Mathlib check fails:',
            { code: lean`example : HasDerivAt (fun x : ℝ => x^3) 9 3 := by
  have h := hasDerivAt_pow 3 (3 : ℝ)
  norm_num at h
  exact h`, name: 'Scratch.lean' },
            { text: lean`error: Type mismatch
  h
has type
  HasDerivAt (fun x ↦ x ^ 3) 27 3
but is expected to have type
  HasDerivAt (fun x ↦ x ^ 3) 9 3` },
            'This is lesson 5’s `exact h` failure, and it is the most generous message Lean gives, because it states Mathlib’s number in full. Do not simply copy that number into your statement. A disagreement between your conjecture and Mathlib means a mistake somewhere in your own work: in the table, in how you read it, or in the formula you guessed. Finding it is part of the brief.',
            '**A hole you have not filled.** The lab’s starter is full of `sorry`, and two of its messages mean only that you have not finished. A theorem or definition with `sorry` in it gets a warning that it uses `sorry`. And while the lab’s definition is still a hole, every `#eval` that needs it reports an error:',
            { code: lean`def cubeSlope (x h : ℚ) : ℚ :=
  sorry

#eval [1, 1 / 10, 1 / 100, 1 / 1000].map (cubeSlope 2)`, name: 'Lab06.lean' },
            { text: lean`error: Aborting evaluation since the expression depends on the 'sorry' axiom, which can lead to runtime instability and crashes.

To attempt to evaluate anyway despite the risks, use the '#eval!' command.` },
            'Lean will not run a computation that rests on a hole. Write the definition and the errors go away. Do not take the suggestion to use `#eval!`: it runs the computation anyway, hole and all, which is the risk the message describes.',
            'Here is the whole list. Keep it beside you during the lab.',
            { table: { head: ['Lean says', 'It means', 'Your next move'], rows: [
              ['`Found a counter-example!`, from `plausible`', 'The claim is false at the values shown', 'Check the values with `#eval`, then change the claim. Do not try to prove it'],
              ['`unsolved goals` after `ring`, with two sides that differ', 'The two sides are not equal for every input', 'Compare the sides term by term. What is unmatched is what to add or remove'],
              ['`unsolved goals` after `field_simp`, with a fraction still in the goal', '`field_simp` could not prove that denominator is not zero', 'Add a hypothesis that it is not zero, if the claim really needs one'],
              ['`Variable name … is not explicitly referenced`', 'No step of the proof used that hypothesis', 'Delete it: the claim is stronger without it'],
              ['`Type mismatch` after `exact h`', 'The fact you have is not the goal you stated', 'Compare the two types. Usually a number differs, and the message shows both'],
              ['`unsolved goals` with `⊢ False`', 'A claim about particular numbers is false', 'Fix the numbers or the statement'],
              ['A warning that a declaration uses `sorry`', 'A hole is still open', 'Fill it'],
              ['`Aborting evaluation` because of the `sorry` axiom', 'An `#eval` needs a definition that is still a hole', 'Write the definition'],
            ] } },
            'Lesson 5 met the third, fifth and sixth rows: `field_simp` with its hypothesis deleted, `exact h` with the slope 7, and `norm_num` reducing the division step at $h = 0$ to `False`.',
            { native: 'You rarely need the terminal while you work. In VS Code, put the cursor at the end of a line and the goal panel shows Lean’s state there, hypotheses above the line and the goal below. Messages appear as colored underlines in the file and are listed in the goal panel for the line the cursor is on. Run `lake lean Lab06.lean` at the end, as the final check.' },
          ],
        },
        {
          title: 'What a good explanation mentions',
          body: [
            'The last part of the brief is written in words, and it is the one part Lean cannot check. An explanation is for a reader who has not seen your Lean: someone who knows some algebra and wants to know whether the slope of $x^3$ at 2 really is what you say, and why.',
            'Lean has made the result trustworthy; the explanation makes it understood. A good one follows the proof’s steps in the proof’s order, as sentences. It is the pairing of paper and Lean that this course uses throughout, run in the other direction: from the Lean back to the page.',
            { details: 'The rubric: what a good explanation of a slope mentions', body: [
              { list: [
                '**The claim**, stated exactly: the function, the point and the slope. Then the slope at every $x$.',
                '**The evidence**: what the average slopes did as $h$ shrank from both sides, and that this suggested the answer without proving it.',
                '**The reason**: the identity, and why it matters, which is that every term of the difference has a factor of $h$.',
                '**The assumption**: where $h \\ne 0$ is needed and why, and why it does no harm, since the slope never uses $h = 0$.',
                '**The limit**: what is left after dividing by $h$, and which of its terms disappear as $h$ approaches 0.',
                '**The status of each step**: what was computed, what was proved in Lean, and what was borrowed from Mathlib and will be repaid later.',
              ] },
              'Six points fit in six sentences. Say “for every” where you mean every $x$ or every $h$, and never write “equals” where you mean “approaches”.',
            ] },
            'Here is an explanation of lesson 5’s result that meets the rubric, one sentence for each point, labeled here so that you can match them up. It shows the shape without showing the answer to your brief:',
            { steps: [
              '**The claim.** The slope of $x^2$ at 3 is 6, and at any point $x$ it is $2x$.',
              '**The evidence.** Computed exactly, the average slopes between 3 and $3 + h$ were 7, $\\tfrac{61}{10}$ and $\\tfrac{601}{100}$ for $h = 1, \\tfrac{1}{10}, \\tfrac{1}{100}$, and 5, $\\tfrac{59}{10}$ and $\\tfrac{599}{100}$ for $h = -1, -\\tfrac{1}{10}, -\\tfrac{1}{100}$; they closed in on 6 from both sides, which suggested the answer but proved nothing.',
              '**The reason.** The values have this pattern because of the identity $(x + h)^2 - x^2 = h(2x + h)$, true for every real $x$ and $h$, in which every term of the difference has a factor of $h$.',
              '**The assumption.** Dividing by $h$ gives an average slope of exactly $2x + h$; that step needs $h \\ne 0$, and losing $h = 0$ costs nothing, because there the two points coincide and there is no secant at all.',
              '**The limit.** As $h$ approaches 0, $2x + h$ approaches $2x$, and the limit never uses the value at $h = 0$.',
              '**The status.** The identity and the division step are proved in Lean; the step from “approaches” to “is the slope” is borrowed from Mathlib’s `hasDerivAt_pow`, to be repaid in lessons 20 and 29.',
            ] },
            'And here is one that does not: “The derivative of $x^2$ is $2x$ by the power rule, so at 3 the slope is 6.”',
            'Every word of it is true, and it explains nothing. It names a rule instead of giving a reason. It says nothing about the evidence or the assumption, and it does not admit that the rule was borrowed. It is the sentence someone who already knew the answer would write, and it would read the same whether or not its author understood why.',
            'Your explanation of the cube should cover the same six points. Lab exercise 6 asks you to write it, check it against the rubric, then reread what you wrote for exercise 8 of lab 5 and say what has changed. That earlier note was about one assumption. This one is about the whole result, so expect it to be longer and to say more.',
            { tip: 'Write the explanation last, once Lean has accepted everything else, and write it without the Lean in front of you. If you cannot say why a step holds without looking at the code, that is the step to go back to.' },
          ],
        },
        {
          title: 'Two variations',
          body: [
            'Changing the example is the test of understanding, so here are two more changes. One shows what carries over untouched, and the other shows what does not.',
            '**A sum: $x^2 + 3x$.** Before computing, predict. You know both pieces. For $x^2$ the difference is $h(2x + h)$. For the line $3x$ it is simpler still:',
            { code: lean`theorem line_difference (x h : ℝ) : 3 * (x + h) - 3 * x = h * 3 := by
  ring`, name: 'Scratch.lean' },
            'So the average slope of $3x$ is 3 for every nonzero $h$, with nothing left over to shrink: a line is equally steep everywhere. Lesson 14 comes back to that. Now the sum. Its difference splits into the two differences you already know, and that is not a guess either: `ring` proves the split for every $x$ and $h$.',
            { math: tex`(x + h)^2 + 3(x + h) - (x^2 + 3x) = \big[(x + h)^2 - x^2\big] + \big[3(x + h) - 3x\big]`, theorem: 'sum_split' },
            { code: lean`theorem sum_split (x h : ℝ) :
    (x + h)^2 + 3 * (x + h) - (x^2 + 3 * x) =
      ((x + h)^2 - x^2) + (3 * (x + h) - 3 * x) := by
  ring`, name: 'Scratch.lean' },
            'Divide by $h$ and each piece becomes its own average slope. So the average slope of $x^2 + 3x$ is the average slope of $x^2$ plus that of $3x$, and the same goes for the slopes they approach. **Slopes add.** Lesson 21 takes that rule from Mathlib, for any two functions, and builds on it; here you can see why it holds, one difference at a time. Lab exercise 5 asks you to state the division step for $x^2 + 3x$ and prove it. Compare what Lean accepts with this prediction.',
            '**A quotient: $1/x$.** Here something new happens. Compute first, at the point 2:',
            { code: lean`def invSlope (x h : ℚ) : ℚ :=
  (1 / (x + h) - 1 / x) / h

#eval [1, 1 / 10, 1 / 100, 1 / 1000].map (invSlope 2)`, name: 'Scratch.lean' },
            { text: lean`[-1 / 6, -5 / 21, -50 / 201, -500 / 2001]` },
            { code: lean`#eval [-1, -1 / 10, -1 / 100, -1 / 1000].map (invSlope 2)`, name: 'Scratch.lean' },
            { text: lean`[-1 / 2, -5 / 19, -50 / 199, -500 / 1999]` },
            'From above: $-\\tfrac{1}{6}$, then $-\\tfrac{5}{21} \\approx -0.238$, $-\\tfrac{50}{201} \\approx -0.2488$ and $-\\tfrac{500}{2001} \\approx -0.2499$. From below: $-\\tfrac{1}{2}$, then $-\\tfrac{5}{19} \\approx -0.263$, $-\\tfrac{50}{199} \\approx -0.2513$ and $-\\tfrac{500}{1999} \\approx -0.2501$. Both close in on $-\\tfrac{1}{4}$. The slope is negative because $1/x$ falls as $x$ grows.',
            {
              widget: 'plot',
              title: 'Secants of y = 1/x through the point (2, 1/2)',
              x: [0, 4.5], y: [-0.5, 3], xStep: 0.5, yStep: 0.5,
              curves: [{ f: x => 1 / x, from: 0.2, label: 'y = 1/x', labelAt: 0.62 }],
              slider: { label: 'h', values: [1, 0.1, 0.01, -0.01, -0.1, -1], names: ['1', '1/10', '1/100', '−1/100', '−1/10', '−1'], start: 0 },
              points: h => [{ x: 2, y: 0.5, label: '(2, 1/2)' }, { x: 2 + h, y: 1 / (2 + h) }],
              segments: h => [{ from: [2, 0.5], to: [2 + h, 1 / (2 + h)], extend: true }],
              readout: h => `Slope of this secant: $${invSecantSlopes.get(h)}$`,
              caption: 'The secant through (2, 1/2) and the point h along the curve: to the right for positive h, to the left for negative h. The slopes are exact, the values Lean prints above. Towards x = 0 the curve shoots up, and at 0 it has no value at all: a secant to that point does not exist.',
            },
            'On paper, the average slope simplifies once the two fractions share a denominator:',
            { math: tex`\frac{\frac{1}{x + h} - \frac{1}{x}}{h} = \frac{x - (x + h)}{x\,(x + h)\,h} = \frac{-h}{x\,(x + h)\,h} = \frac{-1}{x\,(x + h)}`, theorem: 'inv_average_slope' },
            'Count the divisions. The polynomials divided only by $h$. This divides by $h$, by $x$ and by $x + h$, and each of them must be nonzero. So the Lean statement carries three hypotheses:',
            { code: lean`theorem inv_average_slope (x h : ℝ) (hh : h ≠ 0) (hx : x ≠ 0) (hxh : x + h ≠ 0) :
    (1 / (x + h) - 1 / x) / h = -1 / (x * (x + h)) := by
  field_simp
  ring`, name: 'Scratch.lean' },
            'With all three, `field_simp` clears every denominator and hands `ring` something small:',
            { text: lean`x h : ℝ
hh : h ≠ 0
hx : x ≠ 0
hxh : x + h ≠ 0
⊢ x - (x + h) = -h` },
            'Now find out which of the three `field_simp` really uses. Remove them in turn and look at what it leaves. With only `hh`, it clears the outer division by $h$ and stops, with both inner fractions still in place:',
            { code: lean`example (x h : ℝ) (hh : h ≠ 0) :
    (1 / (x + h) - 1 / x) / h = -1 / (x * (x + h)) := by
  field_simp`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
x h : ℝ
hh : h ≠ 0
⊢ 1 / (x + h) - 1 / x = -(h / (x * (x + h)))` },
            'The other cases go the same way. Each row is a run of the same statement with only the hypotheses shown:',
            { table: { head: ['Hypotheses', 'What field_simp leaves', 'Denominator left'], rows: [
              ['`hh`, `hx`, `hxh`', '`x - (x + h) = -h`, which `ring` closes', 'None'],
              ['`hh`', '`1 / (x + h) - 1 / x = -(h / (x * (x + h)))`', '$x + h$ and $x$'],
              ['`hh`, `hx`', '`x / (x + h) - 1 = -(h / (x + h))`', '$x + h$'],
              ['`hh`, `hxh`', '`1 - (x + h) / x = -(h / x)`', '$x$'],
              ['`hx`, `hxh`', '`(x - (x + h)) / h = -1`', '$h$'],
            ] } },
            'That pattern is the direction: **the denominator still in the goal is the one you have not justified.**',
            'Is each assumption really needed, or is `field_simp` only being cautious? Test the claim where each denominator is 0: at $h = 0$ (with $x = 2$), at $x = 0$ (with $h = 1$), and at $x + h = 0$ (with $x = 2$, $h = -2$). Each pair is the left side, then the right side:',
            { code: lean`#eval [(invSlope 2 0, -1 / (2 * (2 + 0) : ℚ)),
  (invSlope 0 1, -1 / (0 * (0 + 1) : ℚ)),
  (invSlope 2 (-2), -1 / (2 * (2 + -2) : ℚ))]`, name: 'Scratch.lean' },
            { text: lean`[(0, -1 / 4), (1, 0), (1 / 4, 0)]` },
            'Every one breaks the claim. At $h = 0$ the left side is Lean’s junk value 0, as it is for every function. At $x = 0$, and at $x = 2$, $h = -2$, one end of the secant is the point 0, where $1/x$ has no value on paper and the junk value 0 in Lean, and the right side divides by zero as well. All three assumptions are needed, and no cleverer proof could do without any of them.',
            'What about the slope itself? Mathlib’s theorem for $1/x$ is `hasDerivAt_inv`:',
            { code: lean`#check hasDerivAt_inv`, name: 'Scratch.lean' },
            { text: lean`hasDerivAt_inv.{u} {𝕜 : Type u} [NontriviallyNormedField 𝕜] {x : 𝕜} (x_ne_zero : x ≠ 0) :
  HasDerivAt (fun y ↦ y⁻¹) (-(x ^ 2)⁻¹) x` },
            'There is a lot to read, so take it in pieces. The parts in braces and square brackets are filled in by Lean: they say the theorem works in any field with the right structure, ℝ among them. Lesson 12 reads signatures like this properly. The one argument in round brackets, `x_ne_zero : x ≠ 0`, is a proof that you must supply. After the colon comes the result: the function `fun y ↦ y⁻¹`, which is how Mathlib writes $1/x$ (read `y⁻¹` as “y inverse”), has slope `-(x ^ 2)⁻¹` at $x$.',
            { math: tex`\text{the slope of } \tfrac{1}{x} \text{ at a point } x \ne 0 \text{ is } -\tfrac{1}{x^2}`, theorem: 'hasDerivAt_inv' },
            'At 2 that is $-\\tfrac{1}{4}$, the number the table closed in on. Notice which assumption survives into the slope: only $x \\ne 0$. The other two belonged to the average slope. A limit never uses $h = 0$, and $x + h \\ne 0$ holds by itself once $h$ is small enough, because $x + h$ is then close to $x$, which is not 0.',
            'Lab exercise 7, the stretch, asks for both halves at the point 2: the average slope there, with the assumptions it needs, and the check against `hasDerivAt_inv`.',
            'The sum changed only the algebra. The quotient added assumptions, because it divides by more than $h$. That is the theme of Part 2: most of the care in algebra goes into knowing when a step is allowed.',
          ],
        },
        {
          title: 'What you can now do, and what Part 2 adds',
          body: [
            'If the lab goes through, you have done what Part 1 set out to teach. Given a function no lesson had worked, you computed its average slopes exactly, read a conjecture off them, found and proved the identity behind them, proved the division step with its assumption stated, checked the slope against Mathlib, and explained the result in words. That is the cycle this course runs on every topic, compute, explain, prove, and you have now run it without help.',
            { table: { head: ['Lesson', 'What you can now do'], rows: [
              ['1', 'Compute exactly in ℚ, know what each type of number does with division and subtraction, and prove a numeric fact with `norm_num`'],
              ['2', 'Prove an identity for every number with `ring`, and hunt for counterexamples with `plausible`'],
              ['3', 'Solve an equation as a proof in both directions, with `calc` and `linarith`'],
              ['4', 'Define a function, run a copy of it on ℚ, and prove facts about the copy on ℝ'],
              ['5', 'Find a slope: average slopes, an identity, a division step that states its assumption, and a theorem borrowed from Mathlib'],
              ['6', 'Do all of that alone, on a function you had not seen worked, and find the assumptions a new function needs'],
            ] } },
            'You also know the status of everything you used. One step is still borrowed every time: the step from “the average slopes approach $m$” to “the slope is $m$”. Lesson 19 proves the limit of the average slope with Mathlib’s limits, lesson 20 turns that limit into `HasDerivAt`, and lesson 29 proves the slope of $x^2$ from the definition, with nothing borrowed at all.',
            'Part 1 went straight for a real result and skipped a lot on the way. Part 2 goes back for it, in the order calculus will need it. Each of its lessons answers something this part left loose:',
            { table: { head: ['Lesson', 'Title', 'Where Part 1 needed it'], rows: [
              ['7', 'Fractions and the zero that hides', 'The three assumptions of $1/x$: when cancelling is allowed, and how to prove that something is not zero'],
              ['8', 'Inequalities and order', '“Within $\\tfrac{1}{1000}$ of 6” is an inequality, and so is every tolerance in a limit'],
              ['9', 'Absolute value and distance', '$0 < |h| < \\varepsilon$ in lesson 5’s table of tolerances: closeness is a distance'],
              ['10', 'Powers, roots and the exponent’s type', 'The `↑3` and `3 - 1` in `hasDerivAt_pow`: an exponent has a type, and the type has consequences'],
              ['11', 'Quadratics three ways', 'Taking out a factor found the $h$ in every identity here; lesson 11 uses factoring to solve equations'],
              ['12', 'For all, there exists, and counterexamples', 'A counterexample refutes a claim about every input, and a limit says “for every tolerance there is an $h$”: lesson 12 writes such statements in Lean'],
            ] } },
            'Before you start Part 2, read your two explanations side by side in the notebook, lesson 5’s and this one’s. They are your own record of what you understood, and every later lab lists them under “Read earlier observations”.',
          ],
        },
      ],
      takeaways: [
        'The cycle works on a function you have not seen: tabulate in ℚ, conjecture, find the identity, prove the division step with its assumption, check against Mathlib, explain.',
        'To find an identity, expand on paper or guess. `plausible` tells you that a guess is wrong; the goal a failed `ring` leaves tells you how.',
        'A leftover `ring` goal compares the two sides term by term. To repair a guess of the form h × (…), divide each unmatched term by h before putting it in the bracket.',
        'Lean’s objections are directions: a fraction left by `field_simp` names a denominator to justify, an unused hypothesis can go, and a type mismatch shows the right value.',
        'Dividing by more than h needs more assumptions. The average slope of 1/x needs h, x and x + h all nonzero, and each one is necessary.',
        'A good explanation states the claim, the evidence, the reason, the assumption, the limit, and what was proved or borrowed.',
      ],
      quiz: [
        {
          q: 'Which identity holds for every real x and h?',
          options: [
            { t: '$(x + h)^3 - x^3 = h(3x^2 + 3xh + h^2)$', ok: true, why: 'Expanding gives $x^3 + 3x^2h + 3xh^2 + h^3$. Subtract $x^3$ and take out the $h$. `ring` proves it with no hypotheses.' },
            { t: '$(x + h)^3 - x^3 = h(3x^2 + h^2)$', why: 'This is the guess from the reading. `ring` left `x * h ^ 2 * 3` on the left with nothing to match it, so the bracket is missing $3xh$.' },
            { t: '$(x + h)^3 - x^3 = h^3$', why: 'This assumes $(x + h)^3 = x^3 + h^3$, dropping every cross term: the mistake lesson 2 showed for $(a + b)^2 = a^2 + b^2$. At $x = 1$, $h = 1$ the left side is 7 and the right side 1.' },
            { t: '$(x + h)^3 - x^3 = h(3x + h)^2$', why: 'The square’s shape, copied without checking. Multiplied out it is $9x^2h + 6xh^2 + h^3$, and `ring` leaves `x * h ^ 2 * 6 + x ^ 2 * h * 9 + h ^ 3` on the right: the coefficients are wrong.' },
          ],
        },
        {
          q: 'Which hypotheses does the claim $\\dfrac{\\frac{1}{x + h} - \\frac{1}{x}}{h} = \\dfrac{-1}{x(x + h)}$ need?',
          options: [
            { t: 'h ≠ 0, x ≠ 0 and x + h ≠ 0', ok: true, why: 'There are three denominators: h, x and x + h. Remove any one hypothesis and `field_simp` leaves that denominator in the goal, and the `#eval` tests show the claim is then false.' },
            { t: 'Only h ≠ 0, as for x² and x³', why: 'For polynomials the only division was by h. Here 1/x and 1/(x + h) divide too. At x = 0, h = 1 the left side is 1 and the right side 0.' },
            { t: 'h ≠ 0 and x ≠ 0', why: 'This forgets the far end of the secant. At x = 2, h = −2 that end is the point 0; the left side is 1/4 and the right side 0.' },
            { t: 'x > 0 and h > 0', why: 'That is more than the claim needs and rules out true cases: it holds for negative x and h too, as long as no denominator is zero. What matters is nonzero, not positive.' },
          ],
        },
        {
          q: 'You guess $(x + h)^3 - x^3 = h(3x^2 + 3xh)$, and `ring` leaves this goal. What should you change?',
          code: lean`error: unsolved goals
x h : ℝ
⊢ x * h ^ 2 * 3 + x ^ 2 * h * 3 + h ^ 3 = x * h ^ 2 * 3 + x ^ 2 * h * 3`,
          options: [
            { t: 'Add $h^2$ inside the bracket.', ok: true, why: 'The left side has `h ^ 3` and the right side does not. The bracket is multiplied by h, so the missing $h^3$ comes from an $h^2$ inside it.' },
            { t: 'Add $h^3$ inside the bracket.', why: 'The goal shows terms of the whole product. An $h^3$ inside the bracket becomes $h^4$ once multiplied by h, and the next leftover goal would show `h ^ 4` on the right.' },
            { t: 'Add the hypothesis h ≠ 0.', why: '`ring` never uses hypotheses, and an identity needs none: both sides are polynomials. The goal says a term is missing, not that something might be zero.' },
            { t: 'Remove $3xh$ from the bracket, because `x * h ^ 2 * 3` appears on both sides.', why: 'Terms that appear on both sides are the ones the guess got right. Only the unmatched term needs attention.' },
          ],
        },
        {
          q: 'You are given a function no lesson has worked. In what order does the cycle go?',
          options: [
            { t: 'Tabulate, conjecture, find the identity, prove the division step, check against Mathlib, explain.', ok: true, why: 'Each step uses the one before: the table gives a conjecture, the identity explains it, the division step is proved from the identity, Mathlib confirms the slope, and the explanation says what all of it means.' },
            { t: 'Check against Mathlib, then prove the identity, then tabulate to confirm.', why: 'Starting from Mathlib’s answer skips the finding. The table comes first because it gives you something to explain; Mathlib is a check at the end, not the source of the answer.' },
            { t: 'Tabulate, prove the division step, then find the identity it needs.', why: 'The division step rests on the identity: once `field_simp` has cleared the fraction, what is left for `ring` is the identity. Without it you do not even know what to write on the right.' },
            { t: 'Explain, then tabulate to see whether the explanation holds, then prove.', why: 'An explanation needs something to explain and a proof to point to. The course computes first so that the pattern is seen before it is named, and explains last, when the proof has shown which steps hold and which were borrowed.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these belong in an explanation of the slope of x³ at 2?',
          options: [
            { t: 'The values the average slopes took as h shrank, from both sides, and that they were evidence rather than proof', ok: true, why: 'That is the evidence, with its status.' },
            { t: 'The identity, and the fact that every term of $(x + h)^3 - x^3$ has a factor of h', ok: true, why: 'That is the reason the average slope has a formula at all.' },
            { t: 'Where $h \\ne 0$ was needed, and why the slope does not need $h = 0$', ok: true, why: 'That is the assumption, and why it does no harm.' },
            { t: 'Which step was borrowed from Mathlib, and that it is repaid later', ok: true, why: 'Saying what is borrowed is part of saying what is known.' },
            { t: 'That `#eval` gives 0 at h = 0, so the slope there is 0', why: 'That 0 is Lean’s junk value for division by zero, not a slope. If it appears at all, it is to say that it means nothing.' },
            { t: 'The tactics, line by line, so that a reader can rerun the proof', why: 'The explanation is for a reader without the code. Name the steps and their status; the Lean file is where the tactics live.' },
          ],
        },
        {
          q: 'Which of these claims can be false when h = 0?',
          options: [
            { t: '$\\dfrac{(x + h)^3 - x^3}{h} = 3x^2 + 3xh + h^2$', ok: true, why: 'At h = 0 the left side is 0 in Lean, because x / 0 = 0, and the right side is $3x^2$, so they differ whenever x ≠ 0. This is the claim that needs `h ≠ 0`.' },
            { t: '$(x + h)^3 - x^3 = h(3x^2 + 3xh + h^2)$', why: 'Nothing is divided, so nothing breaks at h = 0: both sides are 0. `ring` proves it with no hypothesis.' },
            { t: '$(x + h)^2 + 3(x + h) - (x^2 + 3x) = h(2x + 3 + h)$', why: 'Another identity with no division. At h = 0 both sides are 0.' },
            { t: '`HasDerivAt (fun x : ℝ => x^3) 12 2`', why: 'There is no h in this statement. It is about what the average slopes approach, and a limit never sets h to 0.' },
          ],
        },
      ],
      challenges: [{
        id: 'lab-06-change-the-example', kind: 'lab', level: 'core', title: 'The slope of x³, from start to finish',
        prompt: [
          'This lab is the brief. Put the file in your `maths_workbook` folder and open it in VS Code.',
          ...fetchLab('06'),
          'The file has fewer comments than lab 5, on purpose. Wherever an answer of yours belongs there is a `sorry`: in the definition in Part A, inside the statements in Part B, and in every proof. Replace each one. Some statements also need a hypothesis that is not there yet; Lean will tell you which, if you read its objections as section 3 of the lesson describes.',
          'Until you write the definition in exercise 1, the `#eval` lines report that they depend on the `sorry` axiom. That is expected.',
          '**Part A** computes: a table at 2 and near-slopes at 1, 2 and 3, for your conjecture. **Part B** proves: exercises 2 to 4 are the cube, exercise 5 is $x^2 + 3x$, and exercise 6 is your explanation, written in the notebook below. **Part C** is a stretch: $1/x$ at the point 2.',
          'For exercise 6, write the explanation first, without looking at the lesson. Then open the rubric (the collapsed block in section 4 of the lesson) and check your explanation against it, point by point. Finally, open **Read earlier observations** below, reread what you wrote for exercise 8 of lab 5, and say in the last note what has changed.',
          checkLab('06'),
          'You are done when the command prints the results of the `#eval` lines, no errors and no warnings about unused hypotheses, and any warning about `sorry` is in Part C. Part C is a stretch: leave it for later if you like.',
          solution('06'),
        ],
        hints: [
          'Exercise 1: the definition is lesson 5’s `averageSlope` with the exponent changed. The last `#eval` line gives near-slopes at 1, 2 and 3: that is your evidence for the slope at every x. Exercise 2: if `ring` fails, compare the two sides of the leftover goal; each unmatched term on the left, divided by h, belongs in your bracket.',
          'Exercise 3: the right-hand side is your bracket from exercise 2, and the missing hypothesis is the one lesson 5’s division step had. Prove it with `field_simp` then `ring`, or with `rw [cube_identity]` then `field_simp`. Exercise 4: borrow `hasDerivAt_pow 3`, at `(2 : ℝ)` and then at `x`. After `norm_num at h`, the goal panel shows the slope Mathlib gives; if it differs from your conjecture, find out why before you change anything.',
          'Exercise 5: the lesson split the difference into the differences for x² and for 3x; add their average slopes. Exercise 7: find where the denominators h and 2 + h are zero. `field_simp` proves 2 ≠ 0 by itself, and a hypothesis written as `h ≠ -2` does not help it, because it looks for `2 + h ≠ 0`. For the Mathlib check, state `(2 : ℝ) ≠ 0` with `have`, pass it to `hasDerivAt_inv`, and use `norm_num at h ⊢`, because Mathlib writes `x⁻¹` where the statement writes `1 / x`.',
        ],
        checks: [
          '`lake lean Lab06.lean` prints the three lists from Part A, no errors and no other warnings, and any `sorry` warnings are in Part C.',
          'The slope I conjectured at 2 from Part A is the number Lean accepted in exercise 4.',
          'I found the identity in exercise 2 myself, by expanding on paper or by correcting a guess from what Lean showed me.',
          'In exercises 3 and 5, the statements Lean accepted have the hypothesis `h ≠ 0` and no hypothesis they do not need.',
          'I compared my explanation with the rubric and with my lesson 5 note, and wrote down what changed.',
        ],
        notes: [
          { label: 'Part A: the average slopes of x³, and your conjecture', placeholder: 'Paste the three lists Lean printed. Write the number the slopes at 2 close in on, and your guess at the slope for every x, with the evidence from the last list.' },
          { label: 'Exercise 6: the slope of x³, explained', placeholder: 'Four to six sentences for a reader who has not seen your Lean: the claim, the evidence, the reason, the assumption, the limit, and what was proved or borrowed.' },
          { label: 'Exercise 6: what changed since lesson 5', placeholder: 'Reread your lab 5 note under Read earlier observations. What does this explanation say that that one did not? What would you now write differently there?' },
        ],
        reviewNotes: true,
      }],
    },
  );
})();
