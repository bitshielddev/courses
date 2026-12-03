// Lesson 10: factoring, which is lesson 9 read from right to left. It introduces no Lean. The
// course's quadratic, x² − 4x + 3, is factored here for the first time.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'factoring',
    category: parts[2],
    title: 'Factoring: expanding in reverse',
    summary: 'Expanding turns a product into a sum. Factoring goes back: it writes a sum as a product. Three patterns are enough for now: a common factor, a difference of two squares, and a quadratic built from two numbers with a given sum and product. Lean checks each answer, and finding it is your job.',
    minutes: 25,
    topics: ['Factors', 'A common factor', 'A difference of two squares', 'Sum and product', 'Checking a factorization'],
    sections: [
      {
        title: 'Expanding, read backwards',
        body: [
          'Lesson 9 expanded. It took a product such as $(x + 2)(x + 3)$ and wrote it as a sum, $x^2 + 5x + 6$. This lesson goes the other way. To **factor** a sum is to write it as a product, and the things multiplied together are its **factors**. Whole numbers have factors in the same sense: 15 is $3 \\times 5$.',
          'An identity has no direction. If $(x + 2)(x + 3) = x^2 + 5x + 6$ for every number, then $x^2 + 5x + 6 = (x + 2)(x + 3)$ for every number, so each expansion in lesson 9 is a factorization when it is read from right to left. What changes is the work. Expanding is a procedure: write the products and collect them. Factoring starts from the result of that procedure and asks what went in. There is something to find.',
          'Start with the distributive law, the other way round. Here is a sum of two products with a 7 in each.',
          { code: lean`#eval [(7 * 13 + 7 * 87 : ℚ), 7 * (13 + 87), 7 * 100]`, name: 'Scratch.lean' },
          { text: lean`[700, 700, 700]` },
          'Seven 13s and seven 87s are seven 100s. The sum was awkward, and the product is easy. With letters:',
          { math: tex`ab + ac = a(b + c)`, theorem: 'take_out' },
          { code: lean`theorem take_out (a b c : ℝ) : a * b + a * c = a * (b + c) := by
  ring`, name: 'Scratch.lean' },
          'Lesson 9 used this law to remove a bracket. Read this way round, it puts one in: $a$ is a factor of both terms, and it is **taken out**.',
          'Why want a product? Sometimes because it is easier to work out, as with the 7s. The larger reason comes in Part 8: a product is zero only when one of its factors is zero, and lesson 37 turns that into a way of solving equations.',
        ],
      },
      {
        title: 'A common factor',
        body: [
          'Take $6x + 9$. Both terms are multiples of 3, because $6x$ is $3 \\cdot 2x$ and 9 is $3 \\cdot 3$. A number that divides every term is a **common factor**. The claim is that it can be taken out, leaving $3(2x + 3)$.',
          '**Compute.** Each inner list holds $6x + 9$ and $3(2x + 3)$ for one value of $x$.',
          { code: lean`#eval [[(6 * 1 + 9 : ℚ), 3 * (2 * 1 + 3)], [(6 * 4 + 9 : ℚ), 3 * (2 * 4 + 3)],
  [(6 * (-5 / 2) + 9 : ℚ), 3 * (2 * (-5 / 2) + 3)]]`, name: 'Scratch.lean' },
          { text: lean`[[15, 15], [33, 33], [-6, -6]]` },
          '**Explain.** Write each term as 3 times something, and take the 3 out.',
          { math: tex`\begin{aligned} 6x + 9 &= 3 \cdot 2x + 3 \cdot 3 \\ &= 3(2x + 3) \end{aligned}`, theorem: 'common_factor' },
          '**Prove.**',
          { code: lean`theorem common_factor (x : ℝ) : 6 * x + 9 = 3 * (2 * x + 3) := by
  ring`, name: 'Scratch.lean' },
          'So the method is this. Ask what divides every term. Write that factor outside a bracket, and inside the bracket write what is left of each term after dividing by it. Then check the result by expanding it: multiply out $3(2x + 3)$, and $6x + 9$ comes back.',
          'The common factor can be a letter. Both terms of $x^2 + 5x$ have an $x$ in them.',
          { math: tex`x^2 + 5x = x(x + 5)`, theorem: 'common_letter' },
          { code: lean`theorem common_letter (x : ℝ) : x^2 + 5 * x = x * (x + 5) := by
  ring`, name: 'Scratch.lean' },
          'Take out as much as you can. $12x + 18$ has the common factor 2, and it has the common factor 6.',
          { code: lean`theorem half_factored (x : ℝ) : 12 * x + 18 = 2 * (6 * x + 9) := by
  ring

theorem fully_factored (x : ℝ) : 12 * x + 18 = 6 * (2 * x + 3) := by
  ring`, name: 'Scratch.lean' },
          'Both are true, and Lean accepts both. But the bracket in the first still has a common factor of 3 in it, so that one is not finished. Lean checks that a factorization is correct. It does not check that it is complete.',
          { pitfall: ['When a whole term is taken out, a 1 is left behind, not nothing. $3x + 3$ is $3(x + 1)$. At 4, the three values below are $3x + 3$, $3(x + 1)$ and the slip $3x$.', { code: lean`#eval [(3 * 4 + 3 : ℚ), 3 * (4 + 1), 3 * 4]`, name: 'Scratch.lean' }, { text: lean`[15, 15, 12]` }] },
        ],
      },
      {
        title: 'A difference of two squares',
        body: [
          'Lesson 9 expanded a sum times a difference, and the two middle products cancelled: $(a + b)(a - b) = a^2 - b^2$. Read backwards, that factors one square taken from another.',
          '**Compute.** Each inner list holds $a^2 - b^2$ and $(a - b)(a + b)$ for one pair of numbers.',
          { code: lean`#eval [[(5^2 - 3^2 : ℚ), (5 - 3) * (5 + 3)], [(10^2 - 1^2 : ℚ), (10 - 1) * (10 + 1)],
  [((7 / 2)^2 - (1 / 2)^2 : ℚ), (7 / 2 - 1 / 2) * (7 / 2 + 1 / 2)]]`, name: 'Scratch.lean' },
          { text: lean`[[16, 16], [99, 99], [12, 12]]` },
          '**Explain.** Check the product by expanding it. The four products are $a^2$, $ab$, $-ba$ and $-b^2$. The middle two cancel, and $a^2 - b^2$ is left.',
          { math: tex`a^2 - b^2 = (a - b)(a + b)`, theorem: 'difference_of_two_squares' },
          '**Prove.**',
          { code: lean`theorem difference_of_two_squares (a b : ℝ) : a^2 - b^2 = (a - b) * (a + b) := by
  ring`, name: 'Scratch.lean' },
          'To use the pattern you have to see both terms as squares. $x^2 - 9$ is $x^2 - 3^2$. $4x^2 - 25$ is $(2x)^2 - 5^2$.',
          { code: lean`theorem x_squared_minus_nine (x : ℝ) : x^2 - 9 = (x - 3) * (x + 3) := by
  ring

theorem four_x_squared_minus_25 (x : ℝ) : 4 * x^2 - 25 = (2 * x - 5) * (2 * x + 5) := by
  ring`, name: 'Scratch.lean' },
          'The same identity does arithmetic in your head. $99 \\times 101$ is $(100 - 1)(100 + 1)$, so it is $100^2 - 1^2$, one less than ten thousand. Lesson 9 worked out $23 \\times 17$ the same way.',
          { code: lean`#eval [(99 * 101 : ℚ), 100^2 - 1^2]`, name: 'Scratch.lean' },
          { text: lean`[9999, 9999]` },
          'In the factoring direction, it turns two large squares into one small product. $51^2 - 49^2$ is $(51 - 49)(51 + 49)$, which is $2 \\times 100$.',
          { code: lean`#eval [(51^2 - 49^2 : ℚ), (51 - 49) * (51 + 49)]`, name: 'Scratch.lean' },
          { text: lean`[200, 200]` },
          { pitfall: ['The pattern needs the minus sign. A **sum** of two squares does not factor this way: $x^2 + 9$ is not $(x + 3)(x + 3)$, because that product has a middle term, $6x$. At 1, the two values are $x^2 + 9$ and $(x + 3)(x + 3)$.', { code: lean`#eval [(1^2 + 9 : ℚ), (1 + 3) * (1 + 3)]`, name: 'Scratch.lean' }, { text: lean`[10, 16]` }] },
        ],
      },
      {
        title: 'A quadratic as a product',
        body: [
          'Now the course’s quadratic, $x^2 - 4x + 3$. Its three terms have no common letter or integer factor greater than 1. As written, it has three terms where the difference-of-squares pattern has two. Look at which products give three terms when expanded.',
          'Lesson 9 multiplied out $(x + 2)(x + 3)$ and got $x^2 + 5x + 6$. Here it is with three more products of the same shape. Each row is an identity, and `ring` proves it.',
          { table: { head: ['Product', 'Expansion', 'Sum of the two numbers', 'Product of the two numbers'], rows: [
            ['$(x + 1)(x + 6)$', '$x^2 + 7x + 6$', '$1 + 6 = 7$', '$1 \\cdot 6 = 6$'],
            ['$(x + 2)(x + 3)$', '$x^2 + 5x + 6$', '$2 + 3 = 5$', '$2 \\cdot 3 = 6$'],
            ['$(x - 1)(x - 6)$', '$x^2 - 7x + 6$', '$-1 + (-6) = -7$', '$(-1) \\cdot (-6) = 6$'],
            ['$(x - 2)(x - 3)$', '$x^2 - 5x + 6$', '$-2 + (-3) = -5$', '$(-2) \\cdot (-3) = 6$'],
          ] } },
          'In every row, the number in front of $x$ is the **sum** of the two numbers in the brackets, and the last term is their **product**. That is lesson 9’s four products again. With $p$ and $q$ for the two numbers, the products are $x^2$, $qx$, $px$ and $pq$, and the middle two collect into $(p + q)x$.',
          { math: tex`(x + p)(x + q) = x^2 + (p + q)x + pq`, theorem: 'sum_and_product' },
          { code: lean`theorem sum_and_product (x p q : ℝ) : (x + p) * (x + q) = x^2 + (p + q) * x + p * q := by
  ring`, name: 'Scratch.lean' },
          'Look for two integers whose **sum is −4 and product is 3**. Start with the product. There are only two pairs of integers with product 3, counting each pair once.',
          { table: { head: ['Pair', 'Product', 'Sum'], rows: [
            ['1 and 3', '3', '4'],
            ['$-1$ and $-3$', '3', '$-4$'],
          ] } },
          'The second pair has the sum that is wanted. The two numbers are $-1$ and $-3$, so the factors are $x - 1$ and $x - 3$.',
          '**Compute.** Check the guess with two rules and their tables. In the Lean workbook tab, open **Read earlier observations** to find “The table of x² − 4x + 3” from lab 7. If `quad` is already in your scratch file, reuse that definition and add only `factored`.',
          { code: lean`def quad (x : ℚ) : ℚ := x^2 - 4 * x + 3

def factored (x : ℚ) : ℚ := (x - 1) * (x - 3)`, name: 'Scratch.lean' },
          { code: lean`#eval [quad 0, quad 1, quad 2, quad 3, quad 4]`, name: 'Scratch.lean' },
          { text: lean`[3, 0, -1, 0, 3]` },
          { code: lean`#eval [factored 0, factored 1, factored 2, factored 3, factored 4]`, name: 'Scratch.lean' },
          { text: lean`[3, 0, -1, 0, 3]` },
          'The two lists match the middle five entries in your notebook. Try three inputs outside that table:',
          { code: lean`#eval [[quad (-2), factored (-2)], [quad (5 / 2), factored (5 / 2)], [quad 10, factored 10]]`, name: 'Scratch.lean' },
          { text: lean`[[15, 15], [-3 / 4, -3 / 4], [63, 63]]` },
          '**Prove.** Two rules with the same table are evidence, and since lesson 8 you know what turns evidence into a proof.',
          { math: tex`x^2 - 4x + 3 = (x - 1)(x - 3)`, theorem: 'quad_factored' },
          { code: lean`theorem quad_factored (x : ℝ) : x^2 - 4 * x + 3 = (x - 1) * (x - 3) := by
  ring`, name: 'Scratch.lean' },
          'The signs of the sum and the product tell you the signs of the two numbers before you search.',
          { list: [
            'A positive product means the two numbers have the same sign, and it is the sign of the sum. For $x^2 - 4x + 3$ both are negative.',
            'A negative product means the two numbers have opposite signs.',
          ] },
          'Take $x^2 + 2x - 15$. The product is $-15$, so one number is negative and the other positive. The integer pairs with product $-15$ are $-1$ and 15, 1 and $-15$, $-3$ and 5, and 3 and $-5$. Their sums are 14, $-14$, 2 and $-2$. The sum wanted is 2, so the numbers are $-3$ and 5.',
          { math: tex`x^2 + 2x - 15 = (x - 3)(x + 5)`, theorem: 'mixed_signs' },
          { code: lean`theorem mixed_signs (x : ℝ) : x^2 + 2 * x - 15 = (x - 3) * (x + 5) := by
  ring`, name: 'Scratch.lean' },
        ],
      },
      {
        title: 'Lean checks, you find',
        body: [
          'Every factorization in this lesson was proved by one `ring`. Lesson 9 said how `ring` works: it multiplies out both sides and compares them. So it checks a sum against a product as readily as a product against a sum. What it cannot do is find the factors. `ring` needs a right-hand side to check, and writing one is your job.',
          'A wrong guess is not wasted, because Lean’s answer says how it is wrong. Suppose you find the pair 1 and 3 for the course’s quadratic, and forget the signs.',
          { code: lean`example (x : ℝ) : x^2 - 4 * x + 3 = (x + 1) * (x + 3) := by
  ring`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
x : ℝ
⊢ 3 - x * 4 + x ^ 2 = 3 + x * 4 + x ^ 2` },
          'This is the message lesson 9 taught you to read. `ring` has multiplied out each side and written the terms in its own order, numbers first. On the left is the sum you are factoring. On the right is the true expansion of your guess. Compare them term by term. The 3s agree, so the product of your two numbers is right. Then `- x * 4` on the left faces `+ x * 4` on the right: your two numbers add up to 4, and they should add up to −4. The product is right and the sum has the wrong sign, so change the sign of both numbers.',
          'A different wrong guess leaves a different goal. Here it is with $-1$ and 3.',
          { code: lean`example (x : ℝ) : x^2 - 4 * x + 3 = (x - 1) * (x + 3) := by
  ring`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
x : ℝ
⊢ 3 - x * 4 + x ^ 2 = -3 + x * 2 + x ^ 2` },
          'Now the first terms disagree as well, 3 against −3. The product of the two numbers is wrong, so go back to the list of pairs.',
          { tip: 'The quadratics in these exercises have integer factors of the form $x + p$. For other quadratics, even a complete list of integer pairs may turn up no match.' },
          'So lesson 9’s division of labour holds in this direction too. You find the factors and can say why they are right. Lean checks them for every number.',
          'The next lesson is about a claim that looks like an identity and is not one: $(a + b)^2 = a^2 + b^2$. It passes some tests, and `ring` leaves a goal for it as well. Lesson 11 adds a command that searches for the numbers that expose a false claim.',
        ],
      },
    ],
    takeaways: [
      'Factoring writes a sum as a product. It is expanding read from right to left, and you check it by expanding.',
      'A common factor comes out of every term: $6x + 9 = 3(2x + 3)$. Take out as much as you can, and leave a 1 where a whole term came out.',
      'A difference of two squares factors: $a^2 - b^2 = (a - b)(a + b)$. A sum of two squares does not factor this way.',
      '$(x + p)(x + q) = x^2 + (p + q)x + pq$. To factor a quadratic that starts with $x^2$, find two numbers whose sum is the number in front of $x$ and whose product is the last term. List the pairs with that product, and pick the pair with that sum.',
      'The course’s quadratic is a product: $x^2 - 4x + 3 = (x - 1)(x - 3)$.',
      '`ring` checks a factorization and does not find one. In the goal that a wrong guess leaves, the left side is your sum and the right side is your guess, expanded.',
    ],
    quiz: [
      {
        q: 'Which is $8x + 12$ with its largest common factor taken out?',
        options: [
          { t: '$2(4x + 6)$', why: 'This is equal to $8x + 12$, but it is not finished: the bracket still has a common factor of 2.' },
          { t: '$4(2x + 3)$', ok: true, why: '4 is the largest number that divides both 8 and 12. Dividing each term by 4 leaves $2x$ and 3.' },
          { t: '$4(2x + 12)$', why: 'The 12 has not been divided by 4. Expanding gives $8x + 48$.' },
          { t: '$8(x + 4)$', why: '8 does not divide 12. Expanding gives $8x + 32$.' },
        ],
      },
      {
        q: 'What is $x^2 - 16$, factored?',
        options: [
          { t: '$(x - 4)^2$', why: 'That expands to $x^2 - 8x + 16$. It has a middle term, and its last term is $+16$.' },
          { t: '$(x - 8)(x + 8)$', why: 'That expands to $x^2 - 64$. The number in the brackets is the one whose square is 16, not half of 16.' },
          { t: '$(x - 4)(x + 4)$', ok: true, why: '16 is $4^2$, so this is a difference of two squares, $x^2 - 4^2$.' },
          { t: '$(x - 16)(x + 1)$', why: 'That expands to $x^2 - 15x - 16$. The two numbers have product $-16$, but their sum has to be 0 for the $x$ terms to cancel.' },
        ],
      },
      {
        q: 'To factor $x^2 - x - 12$ you need two numbers whose sum is $-1$ and whose product is $-12$. Which pair is it?',
        options: [
          { t: '$-3$ and 4', why: 'The product is $-12$, but the sum is $+1$. This pair factors $x^2 + x - 12$.' },
          { t: '$-3$ and $-4$', why: 'Two negative numbers have a positive product, 12. A product of $-12$ needs opposite signs.' },
          { t: '2 and $-6$', why: 'The product is $-12$, but the sum is $-4$.' },
          { t: '3 and $-4$', ok: true, why: '$3 + (-4) = -1$ and $3 \\cdot (-4) = -12$. The factors are $(x + 3)(x - 4)$.' },
        ],
      },
      {
        q: 'Three of these factorizations are correct. Which one is wrong?',
        options: [
          { t: '$x^2 - 6x + 8 = (x - 2)(x + 4)$', ok: true, why: 'The numbers $-2$ and 4 have sum 2 and product $-8$, so the right side expands to $x^2 + 2x - 8$. The correct factors are $(x - 2)(x - 4)$.' },
          { t: '$x^2 + 6x + 8 = (x + 2)(x + 4)$', why: 'This one is correct: 2 and 4 have sum 6 and product 8.' },
          { t: '$x^2 - 9 = (x - 3)(x + 3)$', why: 'This one is correct: a difference of two squares, with 9 as $3^2$.' },
          { t: '$5x + 20 = 5(x + 4)$', why: 'This one is correct: 5 divides both terms, and expanding gives $5x + 20$ back.' },
        ],
      },
      {
        q: 'You are factoring $x^2 + 5x + 6$. You guess two numbers, and `ring` leaves this goal. What does it tell you about your two numbers?',
        code: lean`x : ℝ
⊢ 6 + x * 5 + x ^ 2 = 6 + x * 7 + x ^ 2`,
        options: [
          { t: 'Their sum is right and their product is wrong.', why: 'The product of the two numbers is the term with no $x$, and both sides have 6 there. The terms that differ are the multiples of $x$.' },
          { t: 'Their product is right and their sum is wrong: it is 7, and it should be 5.', ok: true, why: 'The left side is the sum being factored and the right side is the guess, expanded. The 6s agree, and they are the product. `x * 5` faces `x * 7`, and those are the sums. The guess was 1 and 6. The pair 2 and 3 has the same product and the right sum.' },
          { t: 'Nothing. `ring` failed, so another proof command is needed.', why: 'No command proves a false claim. The fault is in the statement, and the goal shows where.' },
          { t: 'That $x^2 + 5x + 6$ cannot be factored.', why: 'It can: $(x + 2)(x + 3)$. The goal shows that this guess is wrong, not that every guess is.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-10-factoring', kind: 'lab', level: 'core', title: 'Find the factors, then prove it',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('10'),
        'The file has three sections. **Again** is two products to expand, as in lesson 9. **Prove** is the work of this lesson: two common factors, a difference of two squares and two quadratics. **Stretch** is a fourth power.',
        'In every exercise, part of the statement is a `sorry`. From exercise 3 on, what is missing is a factor, or the whole product. Factor on paper first. Then replace each `sorry` in the statement with what you found, and replace the last `sorry` with the proof.',
        'If Lean answers with `unsolved goals`, the goal it shows has the sum on the left and the true expansion of your guess on the right. Compare them term by term, and correct the statement. For the quadratics of exercises 6 and 7, list the pairs of numbers in the notebook before you type anything.',
        checkLab('10'),
        'This lab has no `#eval` lines. You are done when the command prints no errors, and any warning that a declaration uses `sorry` is in the Stretch section.',
        solution('10'),
      ],
      hints: [
        'Exercises 1 and 2: the number in front of $x$ is the sum of the two numbers in the brackets, and the last term is their product. In exercise 2 the minus sign in front of the first `sorry` is already written.',
        'Exercise 3: 4 divides both 4 and 12. Exercise 4: write $x^2$ as $x \\cdot x$ and $-7x$ as $x \\cdot (-7)$. Read off what multiplies the common $x$ in each term. This works even at $x = 0$. Exercise 5: $9x^2$ is the square of $3x$, and 16 is the square of 4.',
        'Exercise 6: the pairs with product 10 are 1 and 10, and 2 and 5. Both numbers are positive, because the product and the sum are. Exercise 7: the pairs with product $-8$ are 1 and 8, and 2 and 4, each with one of the two made negative. The sum $-2$ means the larger one is negative.',
        'Exercise 8: $x^4 - 1$ is $(x^2)^2 - 1^2$, which is $(x^2 - 1)(x^2 + 1)$. The first of those brackets is a difference of two squares again.',
      ],
      checks: [
        '`lake lean Lab10.lean` prints no errors, and any `sorry` warnings are in the Stretch section.',
        'In exercises 3 to 7, I factored on paper before I typed the statement.',
        'For exercises 6 and 7, I listed the pairs with the right product in the notebook, with the sum of each pair.',
        'I checked at least one of my factorizations by expanding it on paper.',
      ],
      notes: [
        { label: 'Exercises 6 and 7: the pairs', placeholder: 'For each quadratic, the pairs of numbers with the right product, the sum of each pair, and the pair you chose.' },
        { label: 'A guess that Lean rejected', placeholder: 'If Lean rejected one of your statements, paste the goal it left and say what the goal told you. If every guess was right first time, say how you checked them.' },
      ],
    }],
  });
})();
