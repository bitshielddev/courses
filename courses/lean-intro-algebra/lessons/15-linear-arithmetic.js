// Lesson 15: linear arithmetic. `linarith` finds the routine steps of lesson 14's chains by
// itself: what it does, what "linear" means, when to write the chain anyway, and a failure that
// is the right answer.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'linear-arithmetic',
    category: parts[3],
    title: 'Linear steps, all at once',
    summary: 'The chains of lesson 14 become routine once you can write them. linarith finds such steps for you, by adding equations and multiplying them by numbers. See what counts as linear, when to write the chain anyway, and why a failure can be the right answer.',
    minutes: 20,
    topics: ['linarith', 'Scaling and adding', 'What linear means', 'calc or linarith', 'A failure that is right'],
    sections: [
      {
        title: 'One command for the routine steps',
        body: [
          'Lesson 14 proved that any solution of $2x + 3 = 11$ is 4, as a `calc` chain of three steps, and its lab had you write more chains like it. By the last of them the work was routine: undo, use the equation, do the arithmetic. This lesson introduces the command that does routine work of exactly that kind. The mathematics is lesson 14’s, and only the command is new.',
          { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  linarith`, name: 'Scratch.lean' },
          'One line, and Lean accepts it. `linarith` is short for **linear arithmetic**. It looks at every hypothesis above the line, and tries to reach the goal from them with two moves only.',
          { list: [
            '**Scale**: multiply both sides of an equation by a number.',
            '**Add**: add two equations, left side to left side and right side to right side.',
          ] },
          'These are the moves of the school method. Subtracting 3 from both sides is adding the equation $-3 = -3$, a plain fact about numbers that `linarith` supplies for itself. Halving both sides is scaling by $\\tfrac{1}{2}$. So for $2x + 3 = 11$:',
          { table: { head: ['Equation', 'How it is reached'], rows: [
            ['$2x + 3 = 11$', 'The hypothesis `h`'],
            ['$2x = 8$', 'Add $-3 = -3$'],
            ['$x = 4$', 'Scale by $\\tfrac{1}{2}$'],
          ] } },
          'The last line is the goal, so there is a proof, and `linarith` found it. You did not say which moves to make, or even which hypothesis to use. It searched.',
          'The same two moves deal with the unknown on both sides, and with division by a number:',
          { code: lean`theorem both_sides (x : ℝ) (h : 3 * x - 7 = 2 * x + 5) : x = 12 := by
  linarith

theorem a_quarter (x : ℝ) (h : x / 4 + 1 = 3) : x = 8 := by
  linarith`, name: 'Scratch.lean' },
          'In the first, adding $7 - 2x$ to both sides leaves $x = 12$. In the second, adding $-1$ to both sides and then scaling by 4 leaves $x = 8$.',
          'With two hypotheses, the adding is of one given equation to another. Suppose $2a + b = 7$ and $b = 1$. Then:',
          { table: { head: ['Equation', 'How it is reached'], rows: [
            ['$2a + b = 7$', 'The hypothesis `h1`'],
            ['$b = 1$', 'The hypothesis `h2`'],
            ['$2a = 6$', 'Scale `h2` by $-1$, and add it to `h1`'],
            ['$a = 3$', 'Scale by $\\tfrac{1}{2}$'],
          ] } },
          { math: tex`2a + b = 7 \ \text{ and } \ b = 1 \quad \Longrightarrow \quad a = 3`, theorem: 'two_facts' },
          { code: lean`theorem two_facts (a b : ℝ) (h1 : 2 * a + b = 7) (h2 : b = 1) : a = 3 := by
  linarith`, name: 'Scratch.lean' },
          '`linarith` used both hypotheses, and you named neither. Compare `rw [h]`, which uses one hypothesis, the one you name, in one way.',
          { aside: 'How does it search? `linarith` looks for a number to multiply each hypothesis by, so that the sum of the results settles the goal. Finding those numbers is a problem in linear programming, and there are standard methods for it. The numbers it finds are then checked by Lean like any other proof, so a mistake in the search could not prove something false.' },
        ],
      },
      {
        title: 'What “linear” means',
        body: [
          'The two moves decide what `linarith` can reach. An expression is **linear** when it is a sum of terms, and each term is a number, or a number times a single letter. Scaling and adding turn linear equations into linear equations, and never into anything else.',
          { table: { head: ['Expression', 'Linear?', 'Why'], rows: [
            ['$3x - 7$', 'Yes', 'A number times $x$, and a number'],
            ['$\\tfrac{x}{4} + 1$', 'Yes', 'Dividing by 4 is multiplying by $\\tfrac{1}{4}$'],
            ['$3(x - 2)$', 'Yes', 'Multiplied out, it is $3x - 6$'],
            ['$2a + b$', 'Yes', 'Each letter stands alone, times a number'],
            ['$x^2$', 'No', '$x$ multiplied by itself'],
            ['$x \\cdot y$', 'No', 'Two letters multiplied together'],
          ] } },
          '`linarith` multiplies out brackets before it starts, so the third row is within its reach. On paper: $3x - 6 = x + 4$, so $2x = 10$, so $x = 5$.',
          { code: lean`theorem with_a_bracket (x : ℝ) (h : 3 * (x - 2) = x + 4) : x = 5 := by
  linarith`, name: 'Scratch.lean' },
          'A term that is not linear does not stop `linarith`. It treats the term as a sealed box: one more unknown, whose inside it never looks at. Sometimes that is enough. If $x^2 = 4$ then $x^2 + 1 = 5$, and to see it you only add 1 to both sides, carrying $x^2$ along unopened:',
          { code: lean`theorem carried_along (x : ℝ) (h : x ^ 2 = 4) : x^2 + 1 = 5 := by
  linarith`, name: 'Scratch.lean' },
          'And sometimes it is not enough. If $x = 2$ and $y = 3$, then $x \\cdot y = 6$. That is true, and `linarith` fails to prove it. To `linarith` the product `x * y` is a sealed box with no connection to `x` or to `y`, and no scaling and adding of the two hypotheses will produce a product. The step that is needed puts 2 in place of x and 3 in place of y. That is substitution, which is lesson 13’s `rw`:',
          { code: lean`theorem a_product (x y : ℝ) (h1 : x = 2) (h2 : y = 3) : x * y = 6 := by
  rw [h1]
  rw [h2]
  norm_num`, name: 'Scratch.lean' },
          'So a failure of `linarith` does not by itself mean that a claim is false. Section 4 comes back to this.',
        ],
      },
      {
        title: 'calc or linarith',
        body: [
          'If one line proves what took four, why did lesson 14 bother with the chain? Lesson 9 met the same question about `ring`, and the answer is the same. `linarith` tells you **that** the goal follows. It does not tell you **why**: the moves it found stay inside it. A `calc` chain shows every step and its reason, to you and to anyone who reads the proof.',
          'So choose by what the reader needs.',
          { table: { head: ['Write', 'When'], rows: [
            ['`linarith`', 'The steps are routine and linear, and nobody needs to see them'],
            ['A `calc` chain', 'The steps are the point: the first proof of something, an explanation, or a proof in which you are looking for a mistake'],
            ['A `calc` chain, or `rw`', 'A step is not linear, such as the substitution into a product above'],
          ] } },
          'The two also work together, because a reason in a chain can be `linarith`. Here is the school working from lesson 14, first $2x = 8$ and then $x = 4$, written as a chain. Its middle step says that $2x$ is 8. That follows from `h` by one linear move, so `linarith` is its reason:',
          { code: lean`theorem school_order (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = (2 * x) / 2 := by ring
    _ = 8 / 2 := by linarith
    _ = 4 := by norm_num`, name: 'Scratch.lean' },
          'Click on that `linarith`, and the goal panel shows the one step it has to prove:',
          { text: lean`x : ℝ
h : 2 * x + 3 = 11
⊢ 2 * x / 2 = 8 / 2` },
          'You chose the steps, and `linarith` closed one of them. That is the division of labour from lesson 9 again: the argument is yours, and the commands check it.',
          'Here are the four commands you now have for finishing a goal, side by side.',
          { table: { head: ['Command', 'What it proves', 'Does it read hypotheses?'], rows: [
            ['`norm_num`', 'Facts about particular numbers', 'No'],
            ['`ring`', 'Identities: equations that hold whatever the letters are', 'No'],
            ['`rw [h]`', 'Replaces equals by equals. It closes the goal when the two sides then match, as in lesson 14.', 'The one you name'],
            ['`linarith`', 'Goals that follow from the hypotheses by scaling and adding', 'All of them'],
          ] } },
        ],
      },
      {
        title: 'When it rightly fails',
        body: [
          'Here is a claim that looks like the ones above: if $x^2 = 4$, then $x = 2$.',
          { code: lean`example (x : ℝ) (h : x ^ 2 = 4) : x = 2 := by
  linarith`, name: 'Scratch.lean' },
          { text: lean`error: linarith failed to find a contradiction
case h1
x : ℝ
h : x ^ 2 = 4
a✝ : x < 2
⊢ False
failed` },
          'The message describes how `linarith` works. To prove $x = 2$ it tries to rule out everything else, starting with x being less than 2. The line `a✝ : x < 2` is that case, which `linarith` added for itself, and `⊢ False` is the goal from lesson 5, here meaning: show that this case cannot happen. It could not. Read the message as “I could not rule out that x is less than 2”.',
          'A failure has two possible explanations. Section 2 showed one: the claim is true, and a step is not linear. The other is that the claim is false. So before you look for a cleverer proof, look for a **counterexample**, lesson 11’s word: here, a number that satisfies the hypothesis and not the goal. The message says where to look. Is there a number less than 2 whose square is 4?',
          { code: lean`#eval [(-2 : ℚ)^2, 2^2]`, name: 'Scratch.lean' },
          { text: lean`[4, 4]` },
          'There is: $-2$. Its square is 4, so it satisfies the hypothesis, and it is not 2. One counterexample settles the matter. The claim is false, no command can prove it, and the failure was the right answer. Squaring loses the sign of a number, so a complete list of solutions must include both 2 and $-2$. Lesson 39 proves that these are the only two.',
          { tip: 'Lesson 11’s `plausible` can do the looking for you. State the claim over ℚ, as lesson 11 did, and put `plausible` where `linarith` was. On the run pinned for this page, with lesson 11’s seed, it reported `x := -2`.' },
          'So when `linarith` fails, ask two questions, in this order.',
          { steps: [
            '**Is the claim false?** Look for numbers that satisfy the hypotheses and not the goal. If you find some, repair the statement. There is no proof to find.',
            '**If not, which step is not linear?** Do that step yourself, with `rw` or inside a `calc` chain, and let `linarith` do the rest.',
          ] },
          { native: ['Write `x ^ 2` with spaces when it is inside a hypothesis, as this page does. Your workbook runs Mathlib’s style checks, which accept `x^2` after the colon and ask for the spaces in the brackets before it:', { code: lean`example (x : ℝ) (h : x^2 = 4) : x^2 + 1 = 5 := by
  linarith`, name: 'Scratch.lean' }, { text: lean`warning: missing space in the source

This part of the code
  'x^2 = 4)'
should be written as
  'x ^ 2'` }, 'It is a warning about style, and changes nothing in the proof.'] },
          'The proofs in lessons 14 and 15 go from the equation to the answer. Both the chain and `linarith` show that any solution of $2x + 3 = 11$ is 4. To check the answer, you go back the other way, as you did when you substituted a given value in lesson 13. Lesson 16 shows what that second proof adds.',
        ],
      },
    ],
    takeaways: [
      '`linarith` can combine the given equations by scaling and adding them. You can give it several equations and let it find the combination it needs.',
      'Linear means a sum of numbers and of numbers times a single letter. $x^2$ and $x \\cdot y$ are not linear, and `linarith` treats each as a sealed box.',
      'Write `linarith` when the steps are routine. Write a `calc` chain when the reader should see them. A step of a chain can have `linarith` as its reason.',
      'When `linarith` fails, look for a counterexample first. From $x^2 = 4$ it cannot prove $x = 2$, and it is right: $-2$ has square 4 as well.',
      'For a true claim, look for a step that scaling and adding miss. A substitution into a product is one such step. Use `rw` for it.',
    ],
    quiz: [
      {
        kind: 'multi',
        q: 'Which of these equations are linear? Select all that are.',
        options: [
          { t: '$3x - 7 = 2x + 5$', ok: true, why: 'Every term is a number, or a number times $x$.' },
          { t: '$x \\cdot y = 6$', why: 'Two letters are multiplied together.' },
          { t: '$\\tfrac{x}{4} + 1 = 3$', ok: true, why: 'Dividing by the number 4 is multiplying by $\\tfrac{1}{4}$.' },
          { t: '$x^2 = 4$', why: '$x^2$ is $x$ multiplied by itself.' },
          { t: '$2(a + 1) = b - 3$', ok: true, why: 'Multiplied out, the left side is $2a + 2$. Two different letters are fine, as long as they are not multiplied together.' },
        ],
      },
      {
        q: 'Why does $x^2 = 4$ not give $x = 2$?',
        options: [
          { t: 'Because `linarith` cannot work with squares.', why: '`linarith` does fail here, but that is not why the claim fails. The claim is false, so no command could prove it.' },
          { t: 'Because 4 has no square root among the fractions.', why: '2 is a fraction whose square is 4. The trouble is that $-2$ is another.' },
          { t: 'Because $-2$ satisfies $x^2 = 4$ as well, and it is not 2.', ok: true, why: 'It is a counterexample: the hypothesis holds for it and the goal does not. Squaring loses the sign of a number.' },
          { t: 'Because real numbers cannot be run in Lean.', why: 'That limits `#eval`, and not proof. The claim is false whether x is a fraction or any other real number.' },
        ],
      },
      {
        q: 'Here are three claims. A: for every x, $(x + 1)^2 = x^2 + 2x + 1$. B: if $4x - 1 = 2x + 9$, then $x = 5$. C: if $x = 2$ and $y = 3$, then $x \\cdot y = 6$. Which commands suit which claim?',
        options: [
          { t: 'A: `norm_num`. B: `ring`. C: `linarith`.', why: '`ring` does not read hypotheses, so it cannot prove B. And `linarith` cannot open the product in C.' },
          { t: 'A: `ring`. B: `linarith`. C: `rw` with each hypothesis, then `norm_num`.', ok: true, why: 'A is an identity, with no hypothesis to use. B follows from its hypothesis by adding and scaling. C needs a substitution into a product, which is not a linear move.' },
          { t: 'A: `linarith`. B: `rw [h]`, then `norm_num`. C: `ring`.', why: 'In B the goal `x = 5` has no `4 * x - 1` in it for `rw [h]` to replace. And C is true only because of its hypotheses, which `ring` does not read.' },
          { t: '`ring` for all three.', why: '`ring` never reads hypotheses. B and C are true only because of theirs.' },
        ],
      },
      {
        q: 'What may `linarith` use to reach the goal?',
        options: [
          { t: 'Only the hypothesis you name in square brackets.', why: 'That is how `rw [h]` works. `linarith` is written with no name, and looks at every hypothesis.' },
          { t: 'The hypotheses multiplied by one another.', why: 'Multiplying two equations together is not a linear move. It is why `x * y = 6` is out of reach from `x = 2` and `y = 3`.' },
          { t: 'Only the laws of arithmetic, as `ring` does.', why: '`ring` ignores hypotheses. `linarith` is there to use them: without `h`, nothing leads from $2x + 3 = 11$ to $x = 4$.' },
          { t: 'Every hypothesis above the line, each multiplied by a number of its choosing, and added together.', ok: true, why: 'Those are its two moves, scaling and adding. It needs no names: it tries all the hypotheses.' },
        ],
      },
      {
        q: 'Predict: does Lean accept this proof?',
        code: lean`example (x y : ℝ) (h : x * y = 6) : 2 * (x * y) + 1 = 13 := by
  linarith`,
        options: [
          { t: 'Yes. `linarith` treats `x * y` as one unknown: scale `h` by 2, and add 1 to both sides.', ok: true, why: 'The product is never opened. Put a box in place of `x * y`: the hypothesis says the box is 6, and the goal says that twice the box, plus 1, is 13.' },
          { t: 'No. `x * y` is not linear, so `linarith` cannot use `h`.', why: 'It cannot look inside `x * y`, but it can carry it along whole, as it carried $x^2$ along in the lesson.' },
          { t: 'No. The claim is false, because many pairs of numbers have product 6.', why: 'Many pairs do, and the claim holds for all of them: whatever the pair, twice 6 plus 1 is 13.' },
          { t: 'Yes, because `linarith` works out that x is 2 and y is 3.', why: 'Nothing fixes x and y: 1 and 6 would do as well. `linarith` never finds them, and has no need to.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-15-linear-arithmetic', kind: 'lab', level: 'core', title: 'Two chains, five equations and a false claim',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('15'),
        'The file has two sections. **Again** is two `calc` chains, as in lesson 14: one with its reasons missing, and one to write in full. Use `ring`, `rw [h]` and `norm_num` there, and not `linarith`, so that the chain stays in your hands. **Prove** is the work of this lesson: five equations for `linarith`, and one claim that is false.',
        'In exercises 5 to 7 the answer in the statement is a `sorry`. Solve the equation on paper, put your answer in the statement, and then prove it with `linarith`. `linarith` checks an answer that you give it. It does not find one.',
        'Exercise 8 claims an answer that someone reached by a wrong step. Try `linarith` on it first, and read the message. Then ask the lesson’s two questions: is the claim false, or is a step not linear? Find the wrong line in the working, solve the equation again, correct the statement and prove it. Write what you found in the notebook.',
        checkLab('15'),
        'You are done when the command prints nothing at all: no errors, and no warning that a declaration uses `sorry`.',
        solution('15'),
      ],
      hints: [
        'Exercise 1: the first step holds for every x, the second only because of `h`, and the third is about numbers alone. Exercise 2: the equation divides x by 3 and then adds 2, so undo in reverse: subtract 2, then multiply by 3.',
        'Exercises 5 to 7: collect the x terms on one side and the numbers on the other. In exercise 6, multiply out the bracket first: $2(x + 5)$ is $2x + 10$. In exercise 7, $\\tfrac{x}{2} + \\tfrac{x}{3}$ is $\\tfrac{5x}{6}$.',
        'Exercise 8: `linarith` reports that it failed, and its message has the line `a✝ : 7 / 2 < x`. It could not rule out that x is more than $\\tfrac{7}{2}$. Every term of the equation is linear, so the claim itself is the suspect.',
        'Exercise 8: the second line of the working multiplies out $4(x - 1)$ as $4x - 1$. Both terms in the bracket are multiplied by 4, so it is $4x - 4$. Carry on from there.',
      ],
      checks: [
        '`lake lean Lab15.lean` prints nothing: no errors and no `sorry` warnings.',
        'In exercises 1 and 2, every reason in my chains is `ring`, `rw [h]` or `norm_num`.',
        'In exercises 5 to 7, I solved each equation on paper before I typed my answer into the statement.',
        'In exercise 8, I read what `linarith` said about the false claim before I repaired it.',
      ],
      notes: [
        { label: 'Exercises 5 to 7: paper working', placeholder: 'For each equation, your working and your answer. Note any answer that linarith rejected, and what you changed.' },
        { label: 'Exercise 8: the diagnosis', placeholder: 'What linarith said, which line of the working is wrong and why, the correct answer, and a number that satisfies the equation and is not 7/2.' },
      ],
    }],
  });
})();
