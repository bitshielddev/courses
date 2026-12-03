// Lesson 8: a claim about every real number, and its proof. It introduces `ring` and `theorem`,
// on the two rules of lesson 7. It shows no failing `ring` (lessons 9 and 11 do) and expands no
// product of two brackets (lesson 9).
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'identities',
    category: parts[2],
    title: 'True for every number',
    summary: 'Lesson 7 left a question open: do two rules with the same table always agree? State a claim about every real number, meet the three laws of arithmetic it follows from, and prove it with ring. Then give the proved claim a name.',
    minutes: 25,
    topics: ['Identities', 'For every', 'ring', 'Commutative, associative, distributive', 'theorem'],
    sections: [
      {
        title: 'A claim about every number',
        body: [
          'Lesson 7 ended on a question. The rules $2(x + 3)$ and $2x + 6$ gave the same output at every input that was tried, and a table could not say whether they always would. This lesson answers it. It starts with a smaller claim of the same kind, one that nobody doubts.',
          'Add two numbers in one order, and then in the other:',
          { code: lean`#eval [[(3 + 5 : ℚ), 5 + 3], [(1 / 2 + 1 / 3 : ℚ), 1 / 3 + 1 / 2], [(-4 + 7 : ℚ), 7 + -4]]`, name: 'Scratch.lean' },
          { text: lean`[[8, 8], [5 / 6, 5 / 6], [3, 3]]` },
          'Each inner list holds $a + b$ and $b + a$ for one pair of numbers, and the two agree every time. You already believe that they always will. But look at what “always” asks for. Lessons 4 and 6 showed how to state one of these rows as a claim and prove it:',
          { code: lean`example : (3 + 5 : ℝ) = 5 + 3 := by
  norm_num`, name: 'Scratch.lean' },
          'That claim is about 3 and 5. The next row would need a claim of its own, and there is no end to the rows.',
          'What is wanted is one claim that covers all the rows at once: for every real number $a$ and every real number $b$, $a + b = b + a$. Here it is in Lean, with its proof.',
          { code: lean`example (a b : ℝ) : a + b = b + a := by
  ring`, name: 'Scratch.lean' },
          'Lean accepts it and says nothing. Two things in those two lines are new: the `(a b : ℝ)` in the statement, and the command `ring` in the proof. The next two sections take them in turn.',
          'An equation that holds for every value of its letters is called an **identity**. $a + b = b + a$ is one. The equation $x + 3 = 5$ is not: it holds when $x$ is 2 and for no other number. Part 3 is about equations of that second kind. Part 2 is about identities.',
        ],
      },
      {
        title: 'For every a and b',
        body: [
          'Read the statement one piece at a time.',
          { table: { head: ['Piece', 'What it says'], rows: [
            ['`example`', 'A claim follows, as in lesson 4.'],
            ['`(a b : ℝ)`', 'For every real number a and every real number b.'],
            ['`:`', 'The claim itself comes next.'],
            ['`a + b = b + a`', 'The claim.'],
            ['`:= by ring`', 'Its proof.'],
          ] } },
          'The new piece is `(a b : ℝ)`, and its position matters. It comes **before the colon**, and it means “for every real number a and b”. Whatever stands after the colon is claimed for every choice of them. That is where “for every” is written in a Lean statement. No word for it appears. The place says it.',
          'You have seen brackets like these before. In `def cost (x : ℚ) : ℚ` the `(x : ℚ)` names the input of a rule: a number to be supplied later. Here `(a b : ℝ)` names the numbers the claim is about, and they are supplied later too, by whoever wants to use the claim. The claim holds whichever numbers they pick. So the letters are what they were in lesson 7, numbers not yet chosen, and the claim is made for all the choices together.',
          'A claim with one letter is written the same way. Take a number added to itself, which ought to be twice the number. Two rows first:',
          { code: lean`#eval [[(7 + 7 : ℚ), 2 * 7], [(1 / 3 + 1 / 3 : ℚ), 2 * (1 / 3)]]`, name: 'Scratch.lean' },
          { text: lean`[[14, 14], [2 / 3, 2 / 3]]` },
          'Then the claim, for every real number:',
          { code: lean`example (x : ℝ) : x + x = 2 * x := by
  ring`, name: 'Scratch.lean' },
          'Read it aloud: “for every real number x, x plus x equals 2 times x.”',
          'The type is ℝ, and that is lesson 6’s rule at work: run on ℚ, prove on ℝ. A claim about every real number covers every fraction. It also covers the points of the number line that are not fractions, which no table in ℚ can reach. Nothing is run to check such a claim. It needs a reason, and the next section is about where the reason comes from.',
        ],
      },
      {
        title: 'What ring does, and the laws by name',
        body: [
          '`ring` proves an equation that follows from the **laws of arithmetic**: a handful of facts about adding and multiplying that hold for all numbers. You have used them since primary school without their names. There are three kinds. Watch each at work on numbers before it is stated with letters.',
          '**Commutative.** The order does not matter, in a sum or in a product.',
          { code: lean`#eval [[(2 + 3 : ℚ), 3 + 2], [(2 * 3 : ℚ), 3 * 2]]`, name: 'Scratch.lean' },
          { text: lean`[[5, 5], [6, 6]]` },
          '**Associative.** The grouping does not matter. Three numbers added, or three numbers multiplied, give the same result whichever pair you take first.',
          { code: lean`#eval [[(2 + 3 : ℚ) + 4, 2 + (3 + 4)], [(2 * 3 : ℚ) * 4, 2 * (3 * 4)]]`, name: 'Scratch.lean' },
          { text: lean`[[9, 9], [24, 24]]` },
          '**Distributive.** Multiplying a sum multiplies each of its terms. Two lots of $3 + 4$ are two lots of 3 and two lots of 4.',
          { code: lean`#eval [(2 * (3 + 4) : ℚ), 2 * 3 + 2 * 4]`, name: 'Scratch.lean' },
          { text: lean`[14, 14]` },
          'With letters, each law is an identity: a claim about every number.',
          { table: { head: ['Law', 'As an identity', 'In words'], rows: [
            ['Commutative', '$a + b = b + a$ and $ab = ba$', 'The order does not matter.'],
            ['Associative', '$(a + b) + c = a + (b + c)$ and $(ab)c = a(bc)$', 'The grouping does not matter.'],
            ['Distributive', '$a(b + c) = ab + ac$', 'Multiplying a sum multiplies each term.'],
          ] } },
          'The first section proved the first of these. Lean accepts the others the same way.',
          { code: lean`example (a b : ℝ) : a * b = b * a := by
  ring

example (a b c : ℝ) : (a + b) + c = a + (b + c) := by
  ring

example (a b c : ℝ) : (a * b) * c = a * (b * c) := by
  ring

example (a b c : ℝ) : a * (b + c) = a * b + a * c := by
  ring`, name: 'Scratch.lean' },
          { pitfall: ['The first two laws are about adding and multiplying. Subtraction keeps neither. The first pair below is $5 - 3$ and $3 - 5$, and the second is $(10 - 4) - 3$ and $10 - (4 - 3)$.', { code: lean`#eval [[(5 - 3 : ℚ), 3 - 5], [(10 - 4 : ℚ) - 3, 10 - (4 - 3)]]`, name: 'Scratch.lean' }, { text: lean`[[2, -2], [3, 9]]` }, 'Algebra treats subtracting as adding a negative number, $a - b = a + (-b)$, and then the laws apply.'] },
          'Most identities take several of the laws, one after another. Here is a small one: $(x + 3) + x = 2x + 3$. At 5, both sides are 13.',
          { code: lean`#eval [((5 + 3) + 5 : ℚ), 2 * 5 + 3]`, name: 'Scratch.lean' },
          { text: lean`[13, 13]` },
          'On paper, the laws carry the left side to the right side in three steps.',
          { steps: [
            '$(x + 3) + x = x + (x + 3)$. The commutative law: the two things being added, $x + 3$ and $x$, change places.',
            '$x + (x + 3) = (x + x) + 3$. The associative law: the same three terms, grouped the other way.',
            '$(x + x) + 3 = 2x + 3$. One lot of $x$ and one more lot make two lots: the distributive law, read from right to left.',
          ] },
          '`ring` takes all three steps at once.',
          { code: lean`example (x : ℝ) : (x + 3) + x = 2 * x + 3 := by
  ring`, name: 'Scratch.lean' },
          'That is what `ring` is for. It knows the laws, and it uses them to rewrite both sides of an equation into one standard form. If the two sides come out the same, it has a proof, and Lean checks that proof. You are spared the steps. You are not spared the laws: they are how you find an identity in the first place, and how you explain one.',
          'So there are now two proof commands, and they divide the work between them. A fact about particular numbers, such as $\\tfrac{3}{4} + \\tfrac{1}{4} = 1$ or $2 < 5$, is for `norm_num`. An equation with letters in it, claimed for every number, is for `ring`.',
          { compare: '`ring` is close to asking SymPy whether `expand(lhs - rhs) == 0`. The difference is in what you get back. SymPy gives you an answer, and you trust it. `ring` gives Lean a proof, and Lean checks it.' },
        ],
      },
      {
        title: 'Lesson 7’s evidence becomes a theorem',
        body: [
          'Now the question from lesson 7. One rule was “add 3, then double” and the other was “double, then add 6”. The claim is that they agree at every number: $2(x + 3) = 2x + 6$.',
          '**Compute.** Lesson 7’s table had eight rows. Here are two more, so that the evidence is in front of you.',
          { code: lean`#eval [[(2 * (10 + 3) : ℚ), 2 * 10 + 6], [(2 * (-3 / 4 + 3) : ℚ), 2 * (-3 / 4) + 6]]`, name: 'Scratch.lean' },
          { text: lean`[[26, 26], [9 / 2, 9 / 2]]` },
          '**Explain.** The distributive law says that the 2 multiplies each term in the bracket.',
          { math: tex`\begin{aligned} 2(x + 3) &= 2 \cdot x + 2 \cdot 3 \\ &= 2x + 6 \end{aligned}` },
          'The first step is the law, with 2 for a, $x$ for b and 3 for c. The second step is arithmetic: $2 \\cdot 3 = 6$. Neither step depends on which number $x$ is. That is why the ten rows agreed, and it is why any other row would.',
          '**Prove.** State the claim for every real number, and let Lean check it.',
          { code: lean`example (x : ℝ) : 2 * (x + 3) = 2 * x + 6 := by
  ring`, name: 'Scratch.lean' },
          'Lean says nothing, so the proof is accepted. The claim now holds for every real number: the eight inputs of lesson 7, the two above, and all the numbers that no table tried. Lesson 7 had evidence. This is a proof.',
          'Notice that the statement is about the two expressions, not about the two `def`s of lesson 7. Those were made on ℚ, for running. Proving facts about a `def` waits until lesson 32.',
          { pitfall: ['The slip with this law is to multiply the first term in the bracket and forget the second: $2(x + 3) = 2x + 3$. One row shows that it is wrong. At 1, the three values below are $2(x + 3)$, the correct $2x + 6$, and the slip.', { code: lean`#eval [(2 * (1 + 3) : ℚ), 2 * 1 + 6, 2 * 1 + 3]`, name: 'Scratch.lean' }, { text: lean`[8, 8, 5]` }, 'Doubling “1 and 3 more” doubles the 3 as well.'] },
        ],
      },
      {
        title: 'A name for a proved claim',
        body: [
          'An `example` is checked and then forgotten. It has no name, so nothing can refer to it afterwards. A result worth keeping gets a name. Write `theorem` and a name where `example` stood:',
          { code: lean`theorem double_bracket (x : ℝ) : 2 * (x + 3) = 2 * x + 6 := by
  ring`, name: 'Scratch.lean' },
          'Nothing else changes: the same variable before the colon, the same statement, the same proof. The name is yours to choose. This course uses lower-case words joined by underscores, and picks names that say what the claim is about. A file cannot hold two theorems with the same name.',
          'Here is the first claim of this lesson, with a name.',
          { code: lean`theorem add_either_way (a b : ℝ) : a + b = b + a := by
  ring`, name: 'Scratch.lean' },
          'A name lets you ask for the claim again. A theorem about every number can be used like a rule: hand it a number, and you get the claim for that number. `#check`, from lesson 3, shows what you got.',
          { code: lean`#check double_bracket 4`, name: 'Scratch.lean' },
          { text: lean`double_bracket 4 : 2 * (4 + 3) = 2 * 4 + 6` },
          'That is the row for 4 in lesson 7’s table. Then it was something Lean computed. Now it follows from the theorem, and so does every other row, with nothing run.',
          'From here on the course states its results as theorems. When a formula is set out on a line of its own and states a result that has been proved, the name of the theorem appears under it, like this:',
          { math: tex`2(x + 3) = 2x + 6`, theorem: 'double_bracket' },
          'Lesson 9 puts the distributive law to work on two brackets, as in $(a + b)(c + d)$. You will draw a rectangle to see where each term of the expansion comes from.',
        ],
      },
    ],
    takeaways: [
      'An identity is an equation that holds for every value of its letters.',
      'Variables before the colon mean “for every”: `(a b : ℝ)` reads “for every real number a and b”.',
      'The laws of arithmetic are the commutative law (order), the associative law (grouping) and the distributive law, $a(b + c) = ab + ac$. They are about adding and multiplying. Subtracting is adding a negative number.',
      '`ring` proves an equation that follows from those laws. `norm_num` is for facts about particular numbers.',
      '$2(x + 3) = 2x + 6$ for every real number. Lesson 7 had evidence for it, and now it is a theorem.',
      '`theorem` is `example` with a name, so that the result can be referred to later.',
    ],
    quiz: [
      {
        q: 'Where does this statement say “for every real number a and b”?',
        code: lean`example (a b : ℝ) : a + b = b + a := by
  ring`,
        options: [
          { t: 'In `by ring`.', why: 'That is the proof. It comes after the statement, and says how the claim is justified, not what it claims.' },
          { t: 'In `(a b : ℝ)`, the variables before the colon.', ok: true, why: 'Variables introduced before the colon are “for every”. What follows the colon is claimed for every choice of them.' },
          { t: 'In the `=` sign.', why: '`=` says the two sides are equal. An equation about particular numbers, such as `(3 + 5 : ℝ) = 5 + 3`, has one too.' },
          { t: 'Nowhere. The claim is about whichever numbers are tested later.', why: 'Nothing is tested later. The statement itself covers every real number, and the place that says so is the bracket before the colon.' },
        ],
      },
      {
        kind: 'multi',
        q: 'Select every equation that is an identity: one that holds for every real number put in place of its letters.',
        options: [
          { t: '$a + b = b + a$', ok: true, why: 'The commutative law of addition.' },
          { t: '$a - b = b - a$', why: 'Subtraction is not commutative. $5 - 3$ is 2, and $3 - 5$ is $-2$.' },
          { t: '$3(x + 2) = 3x + 6$', ok: true, why: 'The distributive law, and then $3 \\cdot 2 = 6$.' },
          { t: '$x \\cdot x = 2x$', why: 'It holds at 0 and at 2, and fails at 3, where the sides are 9 and 6. Holding at some numbers does not make an identity.' },
          { t: '$(a + b) + c = a + (b + c)$', ok: true, why: 'The associative law of addition.' },
        ],
        explain: 'Three are laws of arithmetic or follow from them. The other two each fail at particular numbers, and one failure is enough.',
      },
      {
        q: 'A paper proof has the step $(x + 3) + 4 = x + (3 + 4)$. Which law does it use?',
        options: [
          { t: 'The commutative law of addition.', why: 'That law changes the order of two terms. Here the order is $x$, 3, 4 on both sides.' },
          { t: 'The distributive law.', why: 'That law is about multiplying a sum. Nothing is multiplied in this step.' },
          { t: 'The associative law of addition: the grouping of a sum does not matter.', ok: true, why: 'The three terms $x$, 3 and 4 stay in the same order. Only the brackets move.' },
          { t: 'No law. It is true only when $x$ is a whole number.', why: 'It holds for every real number. The associative law is a claim about all of them.' },
        ],
      },
      {
        q: 'You want to prove two claims. The first is that $\\tfrac{3}{4} + \\tfrac{1}{4} = 1$. The second is that $ab = ba$ for every real number a and b. Which proof command suits which?',
        options: [
          { t: '`ring` for the first, `norm_num` for the second.', why: 'This is the wrong way round for the course’s division of labour. `norm_num` is the command for particular numbers, and `ring` is the one that works from the laws on letters.' },
          { t: '`#eval` for both.', why: '`#eval` prints a value in ℚ. It proves nothing, and it could never run through every pair of real numbers.' },
          { t: '`sorry` for both.', why: '`sorry` leaves a hole and a warning. It marks a proof that is not yet written.' },
          { t: '`norm_num` for the first, `ring` for the second.', ok: true, why: 'The first is a fact about particular numbers, which is what `norm_num` works out. The second has letters and is claimed for every number: it follows from a law of arithmetic, which is what `ring` uses.' },
        ],
      },
      {
        q: 'What is the name of this theorem, and what does it state?',
        code: lean`theorem twice_a_sum (a b : ℝ) : 2 * (a + b) = 2 * a + 2 * b := by
  ring`,
        options: [
          { t: 'It is called `twice_a_sum`. It states that $2(a + b) = 2a + 2b$ for every real number a and b.', ok: true, why: 'The name follows the word `theorem`. The variables before the colon are “for every”, and the statement is what stands between the colon and `:=`.' },
          { t: 'It is called `ring`. It states that $2(a + b) = 2a + 2b$.', why: '`ring` is the proof command, after `by`. The name is the word after `theorem`.' },
          { t: 'It is called `twice_a_sum`. It states that $2(a + b) = 2a + 2b$ for some real numbers a and b that the proof goes on to find.', why: 'Variables before the colon mean “for every”. The proof finds no particular numbers: it shows the equation holds for all of them.' },
          { t: 'It is called `twice_a_sum`. It defines a rule that doubles a sum.', why: 'A rule is made with `def` and can be run. A `theorem` is a claim with a proof. It has nothing to run.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-08-identities', kind: 'lab', level: 'core', title: 'Claims about every number',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('08'),
        'The file has three sections. **Again** is one rule to tabulate, as in lesson 7. **Prove** is the work of this lesson: five identities, each a claim about every real number. **Stretch** is an identity with three letters.',
        'In exercises 2 and 3 the statement is complete. Read it aloud, starting “for every real number”, and then replace the `sorry` with the proof.',
        'In exercises 4 to 6, part of the statement is a `sorry`. Work out on paper what belongs there, and type it in place of the `sorry` in the statement. Then replace the last `sorry` with the proof. If Lean answers with `unsolved goals`, your statement is not true for every number. Look at the statement again, and correct it. The proof is not at fault.',
        checkLab('08'),
        'You are done when the command prints the row of exercise 1 and no errors, and any warning that a declaration uses `sorry` is in the Stretch section.',
        solution('08'),
      ],
      hints: [
        'Exercise 1: work out the bracket first. At 0 the bracket is 2, and three times 2 is 6. Exercises 2 and 3: the proof is one command, the one this lesson introduced.',
        'Exercise 4: the 3 multiplies both terms in the bracket, and $3 \\cdot 2$ is the number you need. Exercise 5: $5x + 2x = (5 + 2)x$, which is the distributive law read from right to left.',
        'Exercise 6: the $x$ outside multiplies each term inside, which gives $x \\cdot x$ and $x \\cdot 1$. In Lean, $x \\cdot x$ is `x^2`.',
        'Exercise 7: the distributive law turns the three brackets on the left into six products. Each of $ab$, $bc$ and $ca$ turns up twice, once you allow for the commutative law.',
      ],
      checks: [
        '`lake lean Lab08.lean` prints the row of exercise 1 and no errors, and any `sorry` warnings are in the Stretch section.',
        'I wrote my prediction for exercise 1 in the notebook before I looked at what Lean printed.',
        'I read the statements of exercises 2 and 3 aloud, starting “for every real number”.',
        'In exercises 4 to 6, I worked out the missing part on paper before I typed it.',
      ],
      notes: [
        { label: 'Exercise 1: prediction and result', placeholder: 'The five values you predicted, then the five Lean printed.' },
        { label: 'Exercises 4 to 6: what you filled in', placeholder: 'For each exercise, the finished statement and the law that makes it true. Note any statement Lean rejected.' },
        { label: 'Exercise 7: why it is true', placeholder: 'If you tried the stretch: the six products, and how they pair up.' },
      ],
    }],
  });
})();
