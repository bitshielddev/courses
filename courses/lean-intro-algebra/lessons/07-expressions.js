// Lesson 7: expressions with a letter in them, as rules a programmer can run. It introduces `def`
// on ℚ and nothing else, and it proves nothing about a rule: that starts in lesson 8.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts } = window.ALGEBRA;
  const cost = lean`def cost (x : ℚ) : ℚ := 2 * x + 3`;
  const twoRules = lean`def addThenDouble (x : ℚ) : ℚ := 2 * (x + 3)

def doubleThenAdd (x : ℚ) : ℚ := 2 * x + 6`;
  const quad = lean`def quad (x : ℚ) : ℚ := x^2 - 4 * x + 3`;

  // The two tables the lesson draws. The outputs are the values Lean prints in
  // lean/Reading/L07.lean, sections 3 and 5.
  const costTable = [[0, 3], [1, 5], [2, 7], [3, 9], [4, 11]];
  const quadTable = [[0, 3], [1, 0], [2, -1], [3, 0], [4, 3]];
  const asPoints = table => table.map(([x, y]) => ({ x, y, label: `(${x}, ${String(y).replace('-', '−')})` }));

  (window.C_LESSONS ||= []).push({
    id: 'expressions',
    category: parts[2],
    title: 'Letters, and rules you can run',
    summary: 'An expression with a letter in it is a rule: give it a number and it gives one back. Name a rule in Lean, run it, and set its values out as a table. Then meet two rules that share a table, and the one expression this course keeps coming back to.',
    minutes: 20,
    topics: ['Letters and substitution', 'def', 'A table of values', 'Two rules, one table', 'The course’s quadratic'],
    sections: [
      {
        title: 'A letter for a number not yet chosen',
        body: [
          'Part 1 was about particular numbers. $\\tfrac{1}{3} + \\tfrac{1}{6}$ is $\\tfrac{1}{2}$, and lesson 6 proved facts like that one about real numbers. Part 2 is about many numbers at once, and it starts with a letter.',
          'A bike hire charges 3 pounds to unlock a bike and 2 pounds for each hour you keep it. For 4 hours that is 2 times 4, plus 3:',
          { code: lean`#eval (2 * 4 + 3 : ℚ)`, name: 'Lean example' },
          { text: lean`11` },
          'For 1 hour, for two and a half hours and for 10 hours the sum has the same shape. Only one number in it changes.',
          { code: lean`#eval [(2 * 1 + 3 : ℚ), 2 * (5 / 2) + 3, 2 * 10 + 3]`, name: 'Lean example' },
          { text: lean`[5, 8, 23]` },
          'Algebra writes the shape once, with a letter where the changing number goes:',
          { math: tex`2x + 3` },
          'The letter $x$ stands for a number that has not been chosen yet. Here it is the number of hours. A sum like this, built from numbers, letters and operations, is called an **expression**. It has no value until the letter is given one.',
          '**Substituting** a value means writing the number in place of the letter, everywhere the letter appears, and then working out the result. Substituting 4 for $x$ in $2x + 3$ gives $2 \\cdot 4 + 3$, which is 11. People say that the value of the expression **at** 4 is 11.',
          'Paper algebra leaves out the multiplication sign between a number and a letter: $2x$ means 2 times $x$. Lean leaves nothing out. In Lean you write `2 * x`, with the `*` and, in this course’s style, a space on each side of it.',
          { pitfall: 'Substituting is not writing digits side by side. The value of $2x$ at 4 is $2 \\cdot 4 = 8$, not 24. Put the multiplication sign back before you put the number in.' },
        ],
      },
      {
        title: 'A rule you can run',
        body: [
          'An expression with a letter in it can be the body of a function, and the letter is its parameter. Lean lets you give the function a name with `def`:',
          { code: cost, name: 'Lean example' },
          'Read it from left to right.',
          { table: { head: ['Part', 'What it says'], rows: [
            ['`def`', 'A definition starts here.'],
            ['`cost`', 'Its name. You choose it.'],
            ['`(x : ℚ)`', 'It takes one input, called `x`, which is a rational number.'],
            ['`: ℚ`', 'Its output is a rational number.'],
            ['`:= 2 * x + 3`', 'How the output is worked out from the input: the expression.'],
          ] } },
          'This course calls `cost` a **rule**: give it a number, and it gives a number back by following the expression. A `def` like this one is what a programmer calls a function. The course takes up that word in lesson 32, when there are things to prove about functions. Until then a `def` is for running, and that is why its numbers are in ℚ. Lesson 6’s rule was to run on ℚ and prove on ℝ.',
          'To use the rule, write the input after its name, with a space between them. Press **Check** below. Open **Included code** to see the definition of `cost` that Lean used.',
          { code: lean`#eval cost 4`, name: 'Lean example', leanBefore: cost },
          { text: lean`11` },
          { tip: 'To experiment with the rule itself, add `#eval cost 4` on a new line in the definition example above. Change the `3` in the definition to `5` and check again. The other examples still use the original rule.' },
          'Lean substitutes 4 for `x` and works out $2 \\cdot 4 + 3$, as you did by hand. Here are the three values from the last section again, without the expression being typed three times:',
          { code: lean`#eval [cost 1, cost (5 / 2), cost 10]`, name: 'Lean example', leanBefore: cost },
          { text: lean`[5, 8, 23]` },
          { pitfall: ['An input that is more than a single number needs brackets round it: `cost (5 / 2)`, and `cost (-2)` for a negative number. Without the brackets Lean applies the rule first and does the arithmetic afterwards. This line is `cost 5`, divided by 2:', { code: lean`#eval cost 5 / 2`, name: 'Lean example', leanBefore: cost }, { text: lean`13 / 2` }, 'The cost of two and a half hours is 8, as the list above shows.'] },
          { compare: ['With type hints, the same rule in Python is', { code: `from fractions import Fraction

def cost(x: Fraction) -> Fraction:
    return 2 * x + 3

print(cost(Fraction(4)))`, lang: 'python' }, 'Lean writes `cost 4` where Python writes `cost(4)`, and uses brackets only for grouping. The types are not hints, either: Lean checks them before anything runs.'] },
        ],
      },
      {
        title: 'A table of values',
        body: [
          'One value says little about a rule. Several values side by side show how it behaves. A **table of values** lists some inputs, and for each one the output the rule gives. In this course a table is a list, written out:',
          { code: lean`#eval [cost 0, cost 1, cost 2, cost 3, cost 4]`, name: 'Lean example', leanBefore: cost },
          { text: lean`[3, 5, 7, 9, 11]` },
          'Set out with its inputs, the table of $2x + 3$ looks like this.',
          { table: { head: ['Input', 'Output'], rows: [
            ['0', '3'], ['1', '5'], ['2', '7'], ['3', '9'], ['4', '11'],
          ] } },
          'Look down the outputs before you read on. What happens to the output each time the input goes up by 1?',
          'It goes up by 2. An extra hour costs 2 pounds, and that is the 2 in $2x + 3$. The output at 0 is 3: the charge for unlocking the bike, before any time has passed. That is the 3. A table shows what each number in an expression does.',
          'A table can also be drawn. Take each row as a point: the input says how far along to go, and the output says how far up.',
          {
            widget: 'plot',
            title: 'The table of 2x + 3, drawn as five points',
            x: [-0.6, 5.4], y: [0, 12.5], xStep: 1, yStep: 1, height: 340,
            curves: [],
            points: asPoints(costTable),
            caption: 'Each dot is one row of the table, with its input and its output beside it. The picture holds what the table holds and no more: five inputs, five outputs.',
          },
          'The habit from lesson 2 applies to tables as it did to single results: predict, then run. Before `#eval` prints a list, work out two or three of its entries by hand.',
        ],
      },
      {
        title: 'Two rules, one table',
        body: [
          'Here are two sets of instructions. The first: add 3 to a number, then double the result. The second: double the number, then add 6. As rules:',
          { code: twoRules, name: 'Lean example' },
          'The expressions are different. One has a bracket and the other has none, and they do their adding and their doubling in opposite orders. Now tabulate both.',
          { code: lean`#eval [addThenDouble 0, addThenDouble 1, addThenDouble 2, addThenDouble 3, addThenDouble 4]`, name: 'Lean example', leanBefore: twoRules },
          { text: lean`[6, 8, 10, 12, 14]` },
          { code: lean`#eval [doubleThenAdd 0, doubleThenAdd 1, doubleThenAdd 2, doubleThenAdd 3, doubleThenAdd 4]`, name: 'Lean example', leanBefore: twoRules },
          { text: lean`[6, 8, 10, 12, 14]` },
          'The same five outputs. Try three inputs of other kinds: a negative number, a fraction and a large number. Each inner list holds the outputs of the two rules for one input.',
          { code: lean`#eval [[addThenDouble (-5), doubleThenAdd (-5)], [addThenDouble (7 / 2), doubleThenAdd (7 / 2)],
  [addThenDouble 1000, doubleThenAdd 1000]]`, name: 'Lean example', leanBefore: twoRules },
          { text: lean`[[-4, -4], [13, 13], [2006, 2006]]` },
          'Eight inputs, and the rules agree on all of them. It looks as though they give the same output for **every** input. That would be worth knowing, because then either expression could be written wherever the other appears.',
          'A table cannot tell you that. It has as many rows as somebody computed, and there is no end to the numbers. Agreement on the rows you tried is **evidence** that two rules always agree. It is not a **proof**. And evidence can point the wrong way. Here are $x^2$ and $2x$ at 0, at 2 and at 3. In Lean a power is typed with `^`, so $x^2$, which is $x$ times $x$, is `x^2`.',
          { code: lean`#eval [[(0 : ℚ)^2, 2 * 0], [(2 : ℚ)^2, 2 * 2], [(3 : ℚ)^2, 2 * 3]]`, name: 'Lean example' },
          { text: lean`[[0, 0], [4, 4], [9, 6]]` },
          'They agree at 0 and at 2. Somebody who stopped there would have two rows of agreement for two rules that differ at almost every number. The third row settles it: one input where the outputs differ is enough to show that two rules are different.',
          'Nothing settles the question the other way so cheaply. So this lesson leaves it open: do $2(x + 3)$ and $2x + 6$ agree at every number, or only at the eight that were tried? Lesson 8 answers it.',
        ],
      },
      {
        title: 'The course’s quadratic',
        body: [
          'One expression comes back all through this course:',
          { math: tex`x^2 - 4x + 3` },
          'An expression like this one, in which the highest power of $x$ is $x^2$, is called a **quadratic**. Here it is as a rule.',
          { code: quad, name: 'Lean example' },
          'Lean keeps the order of operations you know: powers first, then multiplication, then addition and subtraction. So the value at 2 is $2^2 - 4 \\cdot 2 + 3$, which is $4 - 8 + 3 = -1$. Work out the value at 0 and at 1 yourself, and then compare.',
          { code: lean`#eval [quad 0, quad 1, quad 2, quad 3, quad 4]`, name: 'Lean example', leanBefore: quad },
          { text: lean`[3, 0, -1, 0, 3]` },
          { table: { head: ['Input', 'Output'], rows: [
            ['0', '3'], ['1', '0'], ['2', '−1'], ['3', '0'], ['4', '3'],
          ] } },
          {
            widget: 'plot',
            title: 'The table of x² − 4x + 3, drawn as five points',
            x: [-0.6, 5.4], y: [-2, 4.5], xStep: 1, yStep: 1, height: 340,
            curves: [],
            points: asPoints(quadTable),
            caption: 'Five rows of the table, five dots. The lab adds the inputs −1 and 5.',
          },
          'This table does not behave like the first one. The outputs go down and then come back up. Two of them are 0, and one is negative. The list of outputs reads the same from either end.',
          'Do not try to explain any of that yet. Each of those observations becomes a result later in the course, and each time the course will ask you for this table. The lab has you extend it by two inputs and keep it in a notebook field called “The table of x² − 4x + 3”.',
          'Lesson 8 returns to the two rules that shared a table. It states the claim that they agree at every real number, and proves it.',
        ],
      },
    ],
    takeaways: [
      'A letter stands for a number not yet chosen. Substituting a value puts the number in place of the letter, everywhere it appears.',
      '$2x$ means 2 times $x$, and Lean writes it `2 * x`. $x^2$ is `x^2`.',
      '`def cost (x : ℚ) : ℚ := 2 * x + 3` names a rule, and `cost 4` runs it. An input that is more than a single number takes brackets: `cost (5 / 2)`.',
      'A table of values is a list, `#eval [cost 0, cost 1, cost 2]`, and each of its rows can be drawn as a point.',
      'Two rules with the same table may or may not be the same rule. Agreeing rows are evidence, not proof. One differing row shows that two rules are different.',
      'Keep the table of $x^2 - 4x + 3$. The course comes back to it.',
    ],
    quiz: [
      {
        q: 'What is the value of $3x - 5$ at $x = 4$?',
        options: [
          { t: '29', why: 'That reads $3x$ as the digits 3 and 4 side by side, 34. $3x$ means 3 times $x$, which is 12.' },
          { t: '2', why: 'That adds 3 and 4. The 3 multiplies $x$: $3 \\cdot 4$ is 12, and 12 less 5 is 7.' },
          { t: '7', ok: true, why: 'Substituting 4 for $x$ gives $3 \\cdot 4 - 5 = 12 - 5 = 7$.' },
          { t: '$-3$', why: 'That takes 5 from 4 first and then multiplies by 3. Multiplication comes before subtraction: $3 \\cdot 4$, then less 5.' },
        ],
      },
      {
        q: 'In this definition, what does the `: ℚ` after the bracket say?',
        code: lean`def cost (x : ℚ) : ℚ := 2 * x + 3`,
        options: [
          { t: 'The output of the rule is a rational number.', ok: true, why: 'The type after the bracket is the type of what the rule gives back. The type inside the bracket is the type of its input.' },
          { t: 'The input `x` is a rational number.', why: 'That is the `ℚ` inside the bracket, in `(x : ℚ)`. The one after the bracket describes what comes out.' },
          { t: 'The rule is called ℚ.', why: 'The name is `cost`, the word after `def`. ℚ is a type: the rational numbers.' },
          { t: 'The rule can be used only inside `#eval`.', why: 'Nothing in a `def` says where it may be used. The `: ℚ` gives the type of the output.' },
        ],
      },
      {
        q: 'What does the `#eval` line print?',
        code: lean`def quad (x : ℚ) : ℚ := x^2 - 4 * x + 3

#eval quad 6`,
        options: [
          { t: '`-9`', why: 'That reads `x^2` as 2 times x, which gives 12. `x^2` is x times x: 36.' },
          { t: '`63`', why: 'That adds the 24. The middle term is $-4x$, so at 6 it takes 24 away.' },
          { t: '`12`', why: 'That is $36 - 24$, with the last term left off. The rule adds 3 at every input.' },
          { t: '`15`', ok: true, why: 'At 6 the three terms are $6^2 = 36$, $-4 \\cdot 6 = -24$ and 3, and $36 - 24 + 3 = 15$.' },
        ],
      },
      {
        q: 'Two rules give the same output at each of the inputs 0, 1, 2, 3 and 4. What does that tell you?',
        options: [
          { t: 'They agree at every input: five rows are enough.', why: 'No number of rows is enough by itself. For any five inputs there are different rules that agree at all five.' },
          { t: 'It is evidence that they always agree, and the question is still open.', ok: true, why: 'A table speaks only for its own rows. $x^2$ and $2x$ agree at 0 and at 2 and differ at 3. To settle the question takes a proof, which is lesson 8’s subject.' },
          { t: 'They agree at every whole number, though perhaps not at fractions.', why: 'The table says nothing about 5 or about −1 either. It covers the five inputs that were tried.' },
          { t: 'Nothing: a table is worth nothing until there is a proof.', why: 'A table is how you come to suspect a pattern, and one differing row would have shown that the rules are different. What it cannot do is show that they are the same.' },
        ],
      },
      {
        q: 'On paper, 2 times $x$ is written $2x$. How is it written in Lean?',
        options: [
          { t: '`2x`', why: 'That is the paper shorthand. Lean does not supply a multiplication sign that you leave out.' },
          { t: '`2 x`', why: 'A space between two things asks Lean to apply the first to the second, as in `cost 4`. 2 is a number, not a rule.' },
          { t: '`2 * x`', ok: true, why: 'Lean needs the multiplication sign. This course puts a space on each side of it.' },
          { t: '`2 ^ x`', why: '`^` raises a number to a power. For example, at a whole-number exponent of 3, $2^3$ gives 8, while $2x$ gives 6.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-07-expressions', kind: 'lab', level: 'core', title: 'Rules and their tables',
      prompt: [
        'The file has three sections. **Again** is one fact about real numbers, of the kind lesson 6 proved. **Compute** is the work of this lesson: four rules and their tables. **Stretch** is a pair of rules that agree three times.',
        'In exercises 2 and 5 the rule is written for you. Predict its table by hand and write your prediction in the notebook. Only then check the file.',
        'In exercises 3, 4 and 6 the rule has a `sorry` in it, and the line under it starts `-- #eval`. The two dashes make that line a comment, so Lean ignores it. It has to wait, because Lean will not run a rule that still has a `sorry` in it. Replace each `sorry`, then delete the dashes and the space after them.',
        'Exercise 5 is the table of the course’s quadratic. Copy its seven inputs and seven outputs into the notebook field called **The table of x² − 4x + 3**. Lesson 10 asks you to look it up, and so do several lessons after it.',
        'Press **Check** and look at the `#eval` below each rule in exercises 2 to 5. You should have four tables. Only Stretch may still have holes.',
      ],
      hints: [
        'Exercise 1: the proof is the command lesson 4 introduced for facts about particular numbers. To check the claim by hand, write both fractions as twelfths.',
        'Exercise 3: the number that multiplies x is the charge for each hour, and the number added on is what you pay before any work is done. Exercise 4: the output at 0 is the number with no x beside it. The output falls by 2 at each step, so x is multiplied by $-2$.',
        'Exercise 5: at $-1$ the three terms are $(-1)^2 = 1$, $-4 \\cdot (-1) = 4$ and 3. At 5 they are 25, $-20$ and 3.',
        'Exercise 6: call the two numbers p and q, so that the rule is $px^2 + qx$. At 1 it gives $p + q$, which has to be 1. At 2 it gives $4p + 2q$, which has to be 8. Try $p = 2$, and then $p = 3$.',
      ],
      checks: [
        'I saw the four tables for exercises 2 to 5. The check reports no errors and any remaining holes are in Stretch.',
        'I wrote my predictions for exercises 2 and 5 in the notebook before I looked at what Lean printed.',
        'The table Lean printed for exercise 4 is 7, 5, 3, 1, −1.',
        'I copied the table of exercise 5 into the notebook field called “The table of x² − 4x + 3”.',
      ],
      notes: [
        { label: 'Exercises 2 to 4: predictions, rules and results', placeholder: 'Your predicted table for exercise 2 and what Lean printed. The rules you wrote for exercises 3 and 4, with the tables Lean printed for them.' },
        { label: 'The table of x² − 4x + 3', placeholder: 'The seven inputs, from −1 to 5, and under them the seven outputs Lean printed. Then two or three things you notice about the outputs.' },
        { label: 'Exercise 6: two rules that agree three times', placeholder: 'Your rule, the four pairs Lean printed, and what the last pair shows.' },
      ],
    }],
  });
})();
