// Lesson 9: expanding brackets. The area model explains the square of a sum.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  // The rectangle of section 2: sides a + b and c + d, cut into four. The areas are the values
  // Lean prints in lean/Reading/L09.lean, section 2.
  const rectangles = [
    { a: 4, b: 2, c: 3, d: 1, areas: ['12', '4', '6', '2'], sum: tex`(4 + 2)(3 + 1) = 12 + 4 + 6 + 2 = 24` },
    { a: 5, b: 3, c: 2, d: 2, areas: ['10', '10', '6', '6'], sum: tex`(5 + 3)(2 + 2) = 10 + 10 + 6 + 6 = 32` },
    { a: 3.5, b: 2.5, c: 3, d: 1.5, areas: ['21/2', '21/4', '15/2', '15/4'], sum: tex`(\tfrac{7}{2} + \tfrac{5}{2})(3 + \tfrac{3}{2}) = \tfrac{21}{2} + \tfrac{21}{4} + \tfrac{15}{2} + \tfrac{15}{4} = 27` },
  ];
  // The square of section 3: side a + b. The areas are the values in section 3 of the same file.
  const squares = [
    { a: 3, b: 2, sum: tex`(3 + 2)^2 = 9 + 6 + 6 + 4 = 25` },
    { a: 4, b: 1, sum: tex`(4 + 1)^2 = 16 + 4 + 4 + 1 = 25` },
    { a: 2.5, b: 1.5, sum: tex`(\tfrac{5}{2} + \tfrac{3}{2})^2 = \tfrac{25}{4} + \tfrac{15}{4} + \tfrac{15}{4} + \tfrac{9}{4} = 16` },
  ];

  (window.C_LESSONS ||= []).push({
    id: 'expanding',
    category: parts[2],
    title: 'Expanding brackets',
    summary: 'Multiply out a product of two brackets, and say why the result is right. One law does all of it, used once and then twice. The square of a sum goes through the whole cycle: numbers, a picture, a paper proof and a Lean proof.',
    minutes: 25,
    topics: ['The distributive law', 'Four products', 'The square of a sum', 'The square of a difference', 'Paper beside Lean'],
    sections: [
      {
        title: 'One bracket',
        body: [
          'Lesson 8 proved $2(x + 3) = 2x + 6$ for every real number with one `ring`, and named the laws of arithmetic that `ring` works from. This lesson is about one of them, the **distributive law**, because it is the law that removes brackets. To **expand** a product is to write it as a sum with no brackets left.',
          'Start with numbers. Three lots of $4 + 5$ is three lots of 4 and three lots of 5:',
          { code: lean`#eval [(3 * (4 + 5) : ℚ), 3 * 4 + 3 * 5]`, name: 'Scratch.lean' },
          { text: lean`[27, 27]` },
          'You use this without naming it whenever you multiply in your head. Seven times 103 is seven hundreds and seven threes:',
          { code: lean`#eval [(7 * 103 : ℚ), 7 * 100 + 7 * 3]`, name: 'Scratch.lean' },
          { text: lean`[721, 721]` },
          'Here is the law itself, for every real number. The number outside multiplies each term inside.',
          { math: tex`a(b + c) = ab + ac`, theorem: 'one_bracket' },
          { code: lean`theorem one_bracket (a b c : ℝ) : a * (b + c) = a * b + a * c := by
  ring`, name: 'Scratch.lean' },
          'The law covers subtraction too, because subtracting is adding a negative number: $a(b - c) = ab - ac$. The case to watch is a bracket with a minus sign in front of it. The minus sign multiplies each term inside, so the sign of every term changes.',
          { math: tex`10 - (x - 3) = 10 - x + 3`, theorem: 'minus_a_bracket' },
          { code: lean`theorem minus_a_bracket (x : ℝ) : 10 - (x - 3) = 10 - x + 3 := by
  ring`, name: 'Scratch.lean' },
          { pitfall: ['The slip is to change the first sign and leave the second: $10 - (x - 3) = 10 - x - 3$. Try it with 4 for $x$. The three values below are the left side, the correct right side and the slip.', { code: lean`#eval [(10 - (4 - 3) : ℚ), 10 - 4 + 3, 10 - 4 - 3]`, name: 'Scratch.lean' }, { text: lean`[9, 9, 3]` }, 'Taking away “4 less 3” takes away only 1. The slip takes away 7.'] },
          { compare: 'In Python you can use the same law to rewrite `a * b + a * c` as `a * (b + c)` and save a multiplication. Integer arithmetic gives the same answer both ways. With floats, rounding after each operation can give different answers.' },
        ],
      },
      {
        title: 'Two brackets, four products',
        body: [
          'Now multiply two sums, $(a + b)(c + d)$. Nothing new is needed. Treat the second bracket as a single number for a moment, and use the law once to split the first bracket. Then use it again on each piece.',
          { math: tex`\begin{aligned} (a + b)(c + d) &= a(c + d) + b(c + d) \\ &= ac + ad + bc + bd \end{aligned}`, theorem: 'two_brackets' },
          'Each term of the first bracket multiplies each term of the second. Two terms times two terms gives **four products**. Write all four before collecting terms. Some may combine or cancel in the final expression.',
          'Long multiplication is this rule. To work out $23 \\times 14$ you split both numbers into tens and units, and add up four products:',
          { code: lean`#eval [(23 * 14 : ℚ), 20 * 10 + 20 * 4 + 3 * 10 + 3 * 4]`, name: 'Scratch.lean' },
          { text: lean`[322, 322]` },
          'There is a picture of the four products. When the numbers are lengths, $(a + b)(c + d)$ is the area of a rectangle with sides $a + b$ and $c + d$. Cut each side where its two parts meet, and the rectangle falls into four smaller ones. Move the slider to change the lengths.',
          {
            widget: 'plot',
            title: 'A rectangle with sides a + b and c + d, cut into four',
            x: [0, 9.2], y: [0, 5], xStep: 1, yStep: 1, height: 315,
            curves: [],
            slider: { label: 'a, b, c, d', values: [0, 1, 2], names: ['4, 2, 3, 1', '5, 3, 2, 2', '7/2, 5/2, 3, 3/2'], start: 0 },
            boxes: i => {
              const { a, b, c, d } = rectangles[i];
              return [{ x: 0, y: 0, w: a, h: c }, { x: 0, y: c, w: a, h: d }, { x: a, y: 0, w: b, h: c }, { x: a, y: c, w: b, h: d }];
            },
            points: i => {
              const { a, b, c, d, areas } = rectangles[i];
              return [
                { x: a / 2, y: c / 2, label: `ac = ${areas[0]}`, dot: false }, { x: a / 2, y: c + d / 2, label: `ad = ${areas[1]}`, dot: false },
                { x: a + b / 2, y: c / 2, label: `bc = ${areas[2]}`, dot: false }, { x: a + b / 2, y: c + d / 2, label: `bd = ${areas[3]}`, dot: false },
              ];
            },
            readout: i => `$${rectangles[i].sum}$`,
            caption: 'The width is a + b, cut where a meets b. The height is c + d, cut where c meets d. The four pieces have areas ac, ad, bc and bd, and together they are the whole rectangle. Each grid square has area 1.',
          },
          'Lean computes the four areas for each setting of the slider, in the order $ac$, $ad$, $bc$, $bd$, and then the area of the whole rectangle:',
          { code: lean`#eval [[(4 : ℚ) * 3, 4 * 1, 2 * 3, 2 * 1], [(4 + 2) * (3 + 1)]]`, name: 'Scratch.lean' },
          { text: lean`[[12, 4, 6, 2], [24]]` },
          { code: lean`#eval [[(7 / 2 : ℚ) * 3, 7 / 2 * (3 / 2), 5 / 2 * 3, 5 / 2 * (3 / 2)],
  [(7 / 2 + 5 / 2) * (3 + 3 / 2)]]`, name: 'Scratch.lean' },
          { text: lean`[[21 / 2, 21 / 4, 15 / 2, 15 / 4], [27]]` },
          'The picture explains the rule for positive lengths. The algebra above covers every case, negative numbers included, and Lean checks the algebra:',
          { code: lean`theorem two_brackets (a b c d : ℝ) : (a + b) * (c + d) = a * c + a * d + b * c + b * d := by
  ring`, name: 'Scratch.lean' },
          'Most of the brackets you will expand hold one letter and some numbers. Take $(x + 2)(x + 3)$. The four products are $x \\cdot x$, $x \\cdot 3$, $2 \\cdot x$ and $2 \\cdot 3$.',
          { math: tex`\begin{aligned} (x + 2)(x + 3) &= x^2 + 3x + 2x + 6 \\ &= x^2 + 5x + 6 \end{aligned}`, theorem: 'expand_product' },
          'The second line **collects like terms**. $3x$ and $2x$ are both multiples of $x$, so together they are $5x$. That step is the distributive law read from right to left: $3x + 2x = (3 + 2)x$.',
          { code: lean`theorem expand_product (x : ℝ) : (x + 2) * (x + 3) = x^2 + 5 * x + 6 := by
  ring`, name: 'Scratch.lean' },
        ],
      },
      {
        title: 'The square of a sum, by the whole cycle',
        body: [
          'A square is a product of two brackets that happen to be the same: $(a + b)^2 = (a + b)(a + b)$. Its expansion is the one result in this lesson worth knowing by heart, so it gets the full treatment. This is the cycle from lesson 1, on one claim: compute, explain, prove.',
          '**Compute.** The claim is that $(a + b)^2 = a^2 + 2ab + b^2$. Each inner list below holds its two sides for one pair of numbers.',
          { code: lean`#eval [[(3 + 2 : ℚ)^2, 3^2 + 2 * 3 * 2 + 2^2],
  [(4 + 1 : ℚ)^2, 4^2 + 2 * 4 * 1 + 1^2],
  [(5 / 2 + 3 / 2 : ℚ)^2, (5 / 2)^2 + 2 * (5 / 2) * (3 / 2) + (3 / 2)^2],
  [(-3 + 5 : ℚ)^2, (-3)^2 + 2 * (-3) * 5 + 5^2]]`, name: 'Scratch.lean' },
          { text: lean`[[25, 25], [25, 25], [16, 16], [4, 4]]` },
          'Four pairs, and the sides agree each time, with fractions and with a negative number. That is evidence. As in lesson 7, where two rules had the same table, it is not yet a proof: the claim is about every pair of numbers.',
          '**Explain.** Use the four products. Both brackets are $a + b$, so the products are $a \\cdot a$, $a \\cdot b$, $b \\cdot a$ and $b \\cdot b$.',
          { math: tex`\begin{aligned} (a + b)^2 &= (a + b)(a + b) \\ &= a^2 + ab + ba + b^2 \\ &= a^2 + 2ab + b^2 \end{aligned}`, theorem: 'square_of_sum' },
          { steps: [
            'A square is a number multiplied by itself.',
            'Each term of the first bracket multiplies each term of the second: the distributive law, used twice.',
            'Multiplication does not care about order, so $ba = ab$. That is the commutative law. The two middle terms are like terms, and collect into $2ab$.',
          ] },
          'In the picture, the rectangle becomes a square of side $a + b$. It falls into a square of area $a^2$, a square of area $b^2$, and two equal rectangles of area $ab$.',
          {
            widget: 'plot',
            title: 'A square of side a + b, cut into four',
            x: [0, 8], y: [0, 5.5], xStep: 1, yStep: 1, height: 388,
            curves: [],
            slider: { label: 'a, b', values: [0, 1, 2], names: ['3, 2', '4, 1', '5/2, 3/2'], start: 0 },
            boxes: i => {
              const { a, b } = squares[i];
              return [{ x: 0, y: 0, w: a, h: a }, { x: a, y: 0, w: b, h: a }, { x: 0, y: a, w: a, h: b }, { x: a, y: a, w: b, h: b }];
            },
            points: i => {
              const { a, b } = squares[i];
              return [
                { x: a / 2, y: a / 2, label: 'a²', dot: false }, { x: a + b / 2, y: a / 2, label: 'ab', dot: false },
                { x: a / 2, y: a + b / 2, label: 'ab', dot: false }, { x: a + b / 2, y: a + b / 2, label: 'b²', dot: false },
              ];
            },
            readout: i => `$${squares[i].sum}$`,
            caption: 'Each side is a + b, cut where a meets b. The pieces are a square a², two rectangles ab and a square b². Each grid square has area 1.',
          },
          'Lean computes the four pieces for each setting, in the order $a^2$, $ab$, $ba$, $b^2$. Each list adds up to the left side from the first table.',
          { code: lean`#eval [[(3 : ℚ)^2, 3 * 2, 2 * 3, 2^2],
  [(4 : ℚ)^2, 4 * 1, 1 * 4, 1^2],
  [(5 / 2 : ℚ)^2, 5 / 2 * (3 / 2), 3 / 2 * (5 / 2), (3 / 2)^2]]`, name: 'Scratch.lean' },
          { text: lean`[[9, 6, 6, 4], [16, 4, 4, 1], [25 / 4, 15 / 4, 15 / 4, 9 / 4]]` },
          '**Prove.** State the claim for every real number, and let Lean check it.',
          { code: lean`theorem square_of_sum (a b : ℝ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  ring`, name: 'Scratch.lean' },
          'Lean says nothing, so the proof is accepted. The table suggested the claim, the paper proof and the picture said why it holds, and the theorem settles it for every pair of real numbers, including all the pairs no table tried.',
          { pitfall: 'The middle term is the one people lose. A square of a sum is not the sum of the squares: the two rectangles are part of the area. Lesson 11 looks at what happens to a claim that leaves them out.' },
        ],
      },
      {
        title: 'Two more to know',
        body: [
          'Two more expansions come up often enough to recognize on sight. Both are the four products again, with a minus sign to keep track of.',
          'The first is the **square of a difference**. The products are $a \\cdot a$, $a \\cdot (-b)$, $(-b) \\cdot a$ and $(-b) \\cdot (-b)$. The two middle ones are each $-ab$. The last is a negative number times a negative number, which is positive.',
          { math: tex`\begin{aligned} (a - b)^2 &= a^2 - ab - ba + b^2 \\ &= a^2 - 2ab + b^2 \end{aligned}`, theorem: 'square_of_difference' },
          { code: lean`theorem square_of_difference (a b : ℝ) : (a - b)^2 = a^2 - 2 * a * b + b^2 := by
  ring`, name: 'Scratch.lean' },
          'Only the middle term changes sign. The last term is $+b^2$, and numbers show it. The three values below are $(5 - 2)^2$, the expansion, and the expansion with the wrong last sign and no middle term.',
          { code: lean`#eval [(5 - 2 : ℚ)^2, 5^2 - 2 * 5 * 2 + 2^2, 5^2 - 2^2]`, name: 'Scratch.lean' },
          { text: lean`[9, 9, 21]` },
          'The second is a **sum times a difference**. This time the two middle products are $-ab$ and $+ba$, and they cancel.',
          { math: tex`\begin{aligned} (a + b)(a - b) &= a^2 - ab + ba - b^2 \\ &= a^2 - b^2 \end{aligned}`, theorem: 'difference_of_squares' },
          { code: lean`theorem difference_of_squares (a b : ℝ) : (a + b) * (a - b) = a^2 - b^2 := by
  ring`, name: 'Scratch.lean' },
          'It makes some products easy. 23 is $20 + 3$ and 17 is $20 - 3$, so $23 \\times 17$ is $20^2 - 3^2$, which is $400 - 9$:',
          { code: lean`#eval [(23 * 17 : ℚ), 20^2 - 3^2]`, name: 'Scratch.lean' },
          { text: lean`[391, 391]` },
          'Here are the three together.',
          { table: { head: ['Product', 'Expansion', 'Middle terms'], rows: [
            ['$(a + b)^2$', '$a^2 + 2ab + b^2$', '$ab$ twice'],
            ['$(a - b)^2$', '$a^2 - 2ab + b^2$', '$-ab$ twice'],
            ['$(a + b)(a - b)$', '$a^2 - b^2$', '$-ab$ and $+ab$, which cancel'],
          ] } },
          { tip: 'You do not need to memorize the second and third. Write the four products and collect them, and they appear. What is worth remembering is that there are always four.' },
        ],
      },
      {
        title: 'Paper beside Lean',
        body: [
          'Put the two proofs of $(x + 2)(x + 3) = x^2 + 5x + 6$ side by side. On paper there were three steps: split the first bracket, split each piece, collect the like terms. In Lean there was one line, `ring`.',
          '`ring` multiplied out both sides completely, collected like terms, and compared what was left. On paper you can see where the $5x$ came from. That working lets you find the expansion yourself and explain it to someone else. Supply both sides of the equation and Lean checks your result.',
          'So the work in this lesson’s lab is yours: expand on paper, type the result as a claim, and let Lean check it. When your expansion is wrong, Lean says so. Suppose you add the 2 and the 3 and then, by mistake, multiply them for the middle term as well:',
          { code: lean`example (x : ℝ) : (x + 2) * (x + 3) = x^2 + 6 * x + 6 := by
  ring`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
x : ℝ
⊢ 6 + x * 5 + x ^ 2 = 6 + x * 6 + x ^ 2` },
          'Read this message with care, because you will see it often. “Unsolved goals” means the proof is not finished, and the line starting `⊢` is what is left to prove. `ring` has multiplied out each side and written the terms in an order of its own, numbers first. On the left is the true expansion of the product, and on the right is what you claimed. Compare them term by term: `x * 5` against `x * 6`. The claim has the wrong multiple of $x$.',
          'The fault is in the statement, not in the proof. No other proof would work, because the claim is false. Correct the right-hand side, and `ring` goes quiet.',
          { tip: 'Above the error, Lean also prints a suggestion: “Try this: ring_nf”. `ring_nf` would rewrite the goal into the form you already see and stop, without proving anything. This course never uses it. Read the leftover goal.' },
          'That is the division of labour for the rest of the course. You find the result and can say why it holds. Lean checks that it holds for every number.',
          'The next lesson runs this one backwards. Expanding turns a product into a sum. **Factoring** turns a sum back into a product, and it is harder, because there is a guess to make.',
        ],
      },
    ],
    takeaways: [
      'The distributive law removes a bracket: $a(b + c) = ab + ac$. A minus sign in front of a bracket changes the sign of every term inside.',
      'Two brackets of two terms give four products: $(a + b)(c + d) = ac + ad + bc + bd$. Then collect like terms.',
      '$(a + b)^2 = a^2 + 2ab + b^2$. The middle term is the two rectangles of the picture.',
      '$(a - b)^2 = a^2 - 2ab + b^2$, and $(a + b)(a - b) = a^2 - b^2$.',
      '`ring` checks an expansion and does not find one. When it leaves a goal, compare the two sides term by term and correct the statement.',
    ],
    quiz: [
      {
        q: 'What is $(x + 3)(x + 4)$, expanded?',
        options: [
          { t: '$x^2 + 12$', why: 'That keeps only two of the four products, $x \\cdot x$ and $3 \\cdot 4$. The products $4x$ and $3x$ are missing.' },
          { t: '$x^2 + 12x + 7$', why: 'The numbers are the wrong way round. 3 and 4 are added for the multiple of $x$ and multiplied for the last term.' },
          { t: '$2x + 7$', why: 'That adds the two brackets. A product multiplies each term of one by each term of the other.' },
          { t: '$x^2 + 7x + 12$', ok: true, why: 'The four products are $x^2$, $4x$, $3x$ and 12. The like terms $4x$ and $3x$ collect into $7x$.' },
        ],
      },
      {
        q: 'An expansion begins $(x + 6)^2 = x^2 + \\ldots + 36$. What is the missing middle term?',
        options: [
          { t: '$12x$', ok: true, why: 'The middle term of $(a + b)^2$ is $2ab$. With $x$ for a and 6 for b that is $2 \\cdot x \\cdot 6 = 12x$.' },
          { t: '$6x$', why: 'That is one of the two middle products. There are two rectangles of area $6x$ in the picture, and both count.' },
          { t: 'Nothing: $(x + 6)^2 = x^2 + 36$', why: 'A square of a sum is not the sum of the squares. The two rectangles are part of the area.' },
          { t: '$36x$', why: 'The middle term is twice the product of the two terms, $2 \\cdot x \\cdot 6$. 36 is $6^2$, the last term.' },
        ],
      },
      {
        q: 'A rectangle has sides $a + b$ and $c + d$, with $a = 4$, $b = 2$, $c = 3$ and $d = 1$. It is cut into four pieces as in the lesson’s figure. What is the area of the piece $bc$?',
        options: [
          { t: '24', why: 'That is the whole rectangle, $(4 + 2)(3 + 1)$. The piece $bc$ is one of its four parts.' },
          { t: '5', why: 'That adds the sides. An area is a product: $2 \\times 3$.' },
          { t: '6', ok: true, why: 'The piece has sides $b = 2$ and $c = 3$, and $2 \\times 3 = 6$.' },
          { t: '12', why: 'That is the piece $ac$, with sides 4 and 3.' },
        ],
      },
      {
        q: 'A paper proof of the square of a sum has the step $a^2 + ab + ba + b^2 = a^2 + 2ab + b^2$. Which law lets you treat $ba$ as $ab$?',
        options: [
          { t: 'The distributive law.', why: 'That law produced the four products in the step before. It says nothing about the order of a product.' },
          { t: 'The commutative law of multiplication: the order of a product does not matter.', ok: true, why: 'It says $ba = ab$. Once the two middle terms are the same product, they are like terms and collect into $2ab$.' },
          { t: 'The associative law.', why: 'That law is about grouping: $(xy)z = x(yz)$. Here the order of two factors changes, not the grouping.' },
          { t: 'No law: it holds only when a and b are equal.', why: '$ba = ab$ for every pair of numbers. Try 3 and 2: both products are 6.' },
        ],
      },
      {
        q: 'What is $(a - b)^2$, expanded?',
        options: [
          { t: '$a^2 - b^2$', why: 'That is $(a + b)(a - b)$, where the middle terms cancel. Here both middle terms are $-ab$, and they add. With 5 and 2: $(5 - 2)^2$ is 9, and $5^2 - 2^2$ is 21.' },
          { t: '$a^2 - 2ab - b^2$', why: 'The last product is $(-b)(-b)$, a negative times a negative, which is $+b^2$.' },
          { t: '$a^2 + 2ab + b^2$', why: 'That is $(a + b)^2$. With a minus sign in the bracket, the two middle products are each $-ab$.' },
          { t: '$a^2 - 2ab + b^2$', ok: true, why: 'The four products are $a^2$, $-ab$, $-ba$ and $(-b)(-b) = +b^2$. Only the middle term is negative.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-09-expanding', kind: 'lab', level: 'core', title: 'Expand, then prove',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('09'),
        'The file has four sections. **Again** is one identity of the kind lesson 8 proved. **Compute** is a table for you to predict. **Prove** is the work of this lesson: four products to expand on paper, state and prove, then one explanation to write. **Stretch** is the cube of a sum.',
        'In exercises 3 to 6 and in the stretch, part of the statement is a `sorry`. Expand the product on paper first, and replace each `sorry` in the statement with what you found. Then replace the last `sorry` with the proof. If Lean answers with `unsolved goals`, the goal it shows has the true expansion on the left and your claim on the right. Correct the statement.',
        'Exercise 7 has nothing to prove. Write your paper expansion of exercise 5 in the notebook, one step a line, with the reason for each step. Then compare it with this rubric.',
        { details: 'What a good explanation of exercise 5 mentions', body: [
          { steps: [
            'That each term of the first bracket multiplies each term of the second, which is the distributive law used twice.',
            'All four products, written out before anything is collected: $2x \\cdot x$, $2x \\cdot (-4)$, $3 \\cdot x$ and $3 \\cdot (-4)$.',
            'Which two of them are like terms, and what they collect into.',
            'Where the minus signs come from: the $-4$ multiplies both terms of the first bracket.',
          ] },
        ] },
        checkLab('09'),
        'You are done when the command prints the four pairs of exercise 2 and no errors, and any warning that a declaration uses `sorry` is in the Stretch section.',
        solution('09'),
      ],
      hints: [
        'Exercise 2: the first side is a product, so work out each bracket first. $(5 + 3)(5 - 3)$ is $8 \\times 2$. In the last pair the second bracket is negative.',
        'Exercises 3 and 4: write the four products. In exercise 3 they are $x^2$, $4x$, $x$ and 4. In exercise 4, use $(a + b)^2 = a^2 + 2ab + b^2$ with 5 for b.',
        'Exercise 5: the products are $2x \\cdot x$, $2x \\cdot (-4)$, $3 \\cdot x$ and $3 \\cdot (-4)$. Exercise 6: $(3x)^2$ is $9x^2$, not $3x^2$, and the middle term is $2 \\cdot 3x \\cdot 2$ with a minus sign.',
        'Exercise 8: $(a + b)^3 = (a + b)(a^2 + 2ab + b^2)$. Multiply each of the three terms by a, then by b, and collect. The result has four terms, and its middle two each have a 3 in front.',
      ],
      checks: [
        '`lake lean Lab09.lean` prints the four pairs of exercise 2 and no errors, and any `sorry` warnings are in the Stretch section.',
        'I wrote my predictions for exercise 2 in the notebook before I looked at what Lean printed.',
        'In exercises 3 to 6, I expanded on paper before I typed the statement.',
        'I compared my explanation of exercise 5 with the rubric.',
      ],
      notes: [
        { label: 'Exercise 2: predictions and results', placeholder: 'Your four predicted pairs, then the four Lean printed. What do you notice about each pair?' },
        { label: 'Exercises 3 to 6: paper working', placeholder: 'For each product, the four products you wrote and what they collected into. Note any that Lean rejected, and what the leftover goal showed.' },
        { label: 'Exercise 7: why the expansion of exercise 5 is right', placeholder: 'One step a line, each with its reason: the law you used, or the like terms you collected.' },
      ],
    }],
  });
})();
