// Lesson 14: an equation, one step at a time. What solving 2x + 3 = 11 claims (any solution is 4),
// the paper chain with a reason for each step, and `calc`, which writes the same chain in Lean.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'one-step-at-a-time',
    category: parts[3],
    title: 'An equation, one step at a time',
    summary: 'Solving 2x + 3 = 11 claims that any number which satisfies it is 4. Prove that as a chain of equalities, each with its own reason: on paper first, and then line for line in Lean with calc.',
    minutes: 25,
    topics: ['What solving claims', 'A chain with reasons', 'calc', 'Stepping through', 'A wrong step'],
    sections: [
      {
        title: 'What “solve” claims',
        body: [
          'Lesson 13 proved claims in which the given fact said what x is: if $x = 3$, then $2x + 1 = 7$. An equation to solve gives you the opposite. You are told something about an expression with x in it, and you want x. This lesson takes one equation, $2x + 3 = 11$, and proves what solving it claims, one step at a time.',
          'Compute first. The left side is lesson 7’s rule `cost`, so the question is which input costs 11. Try five inputs, two of them not whole numbers.',
          { code: lean`def cost (x : ℚ) : ℚ := 2 * x + 3

#eval [cost 3, cost (7 / 2), cost 4, cost (9 / 2), cost 5]`, name: 'Lean example' },
          { text: lean`[9, 10, 11, 12, 13]` },
          'Only 4 gives 11, and the values climb by 1 with every half step, so it looks as if no other input could. That is evidence, in lesson 11’s sense of the word. A table covers the rows you wrote. It says nothing about 4.0001, or about the real numbers that are not fractions at all.',
          'So say exactly what is being claimed: **any real number x that satisfies $2x + 3 = 11$ is 4**. This is a claim with a hypothesis, the kind lesson 13 introduced. The equation is the given fact, and $x = 4$ is what has to be shown.',
          { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  sorry`, name: 'Lean example' },
          'Read it aloud: for every real number x, given the fact `h` that $2x + 3 = 11$, x is 4. Use **Check** and **Show goals** on the proof’s `sorry`. The equation is above the line and the proposed answer is on it.',
          { text: lean`x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4` },
          'When you solve an equation on paper, this is the claim your working supports. The working starts from the equation and arrives at $x = 4$, so it shows that a solution can be nothing but 4.',
          { compare: ['A solver such as SymPy answers the same question:', { code: `from sympy import Eq, solve, symbols

x = symbols('x')
print(solve(Eq(2 * x + 3, 11), x))   # [4]`, lang: 'python' }, 'The answer `[4]` includes the claim that no other number is a solution, and you take that on trust from the library. In Lean you write the claim yourself, and Lean checks each step of the argument for it.'] },
        ],
      },
      {
        title: 'On paper, with a reason for each line',
        body: [
          'The school method works on the whole equation, a line at a time. Each line follows from the one above it, for a reason.',
          { table: { head: ['Line', 'Reason'], rows: [
            ['$2x + 3 = 11$', 'Given'],
            ['$2x = 8$', 'Subtract 3 from both sides'],
            ['$x = 4$', 'Divide both sides by 2'],
          ] } },
          'The equation doubles x and then adds 3. The working undoes those two operations in reverse order: it subtracts 3 first, and halves second.',
          'Lesson 13’s `rw [h]` cannot follow this working as it stands. `rw [h]` looks for the left side of `h`, which is `2 * x + 3`, in the goal, and the goal `x = 4` has none:',
          { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  rw [h]`, name: 'Lean example', expectError: true },
          { text: `error: Tactic \`rewrite\` failed: Did not find an occurrence of the pattern
  2 * x + 3
in the target expression
  x = 4` },
          'So write the same argument another way: as one chain of equalities that starts at $x$ and ends at 4. It uses the same two operations, and its first step makes $2x + 3$ appear.',
          { math: tex`\begin{aligned} x &= \frac{(2x + 3) - 3}{2} \\[4pt] &= \frac{11 - 3}{2} \\[4pt] &= 4 \end{aligned}`, theorem: 'only_four' },
          { steps: [
            'The first equals sign is **algebra**. Take $2x + 3$, subtract 3 and halve what is left, and you are back at $x$. It holds for every real number, whatever the equation says.',
            'The second **uses the given equation**. It replaces $2x + 3$ by 11, which is allowed only because $2x + 3 = 11$.',
            'The third is **arithmetic** on particular numbers: 11 less 3 is 8, and half of 8 is 4.',
          ] },
          'The first step is the one to learn. Because it holds for every x, you can test it with numbers before you trust it. Put 5, $\\tfrac{7}{2}$ and $-1$ through “double, add 3, subtract 3, halve”:',
          { code: lean`#eval [((2 * 5 + 3) - 3 : ℚ) / 2, ((2 * (7 / 2) + 3) - 3) / 2, ((2 * (-1) + 3) - 3) / 2]`, name: 'Lean example' },
          { text: lean`[5, 7 / 2, -1]` },
          'Each number comes back unchanged. The step does nothing to x. Its use is that it writes x in a form with $2x + 3$ inside it, and $2x + 3$ is the one thing the given equation speaks about.',
          'Each equals sign in the chain has exactly one reason, and the three reasons are of three kinds: algebra, the given fact, arithmetic. You already have a command for each kind.',
        ],
      },
      {
        title: 'calc: the same chain in Lean',
        body: [
          'Lean writes a chain with `calc`, one step a line. A step is an equation, then `:= by`, then the reason for it.',
          { code: lean`theorem only_four (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by rw [h]
    _ = 4 := by norm_num`, name: 'Lean example' },
          'The word `calc` starts the chain, and the first step is written in full: `x = ((2 * x + 3) - 3) / 2`. Every later line starts with `_`, which stands for the right side of the line above. So the second line says that `((2 * x + 3) - 3) / 2` equals `(11 - 3) / 2`, without your typing the long expression again. Indent the `_` lines, and keep them lined up under one another.',
          'The paper chain and the Lean chain match line for line, and each reason is a command from an earlier lesson.',
          { table: { head: ['On paper', 'In Lean', 'Reason'], rows: [
            ['$x = \\frac{(2x + 3) - 3}{2}$', '`calc x = ((2 * x + 3) - 3) / 2`', '`ring`: algebra that holds for every x (lesson 8)'],
            ['$= \\frac{11 - 3}{2}$', '`_ = (11 - 3) / 2`', '`rw [h]`: the given equation (lesson 13)'],
            ['$= 4$', '`_ = 4`', '`norm_num`: arithmetic (lesson 4)'],
          ] } },
          'Lean checks three things. The chain starts at the left side of the goal, which is `x`. It ends at the right side, which is `4`. And each step’s reason proves that step. If x equals a second thing, which equals a third, which equals 4, then x equals 4: that is all a chain says.',
          { tip: 'Not sure which reason a step needs? Ask whether the step would still be true if the equation said something else. If it would, the reason is `ring` when letters are involved and `norm_num` when only numbers are. If the step is true only because of the equation, the reason is `rw [h]`.' },
          'A second equation shows how to find the first step. In $5x - 4 = 11$, x is multiplied by 5 and then 4 is subtracted. Undo in reverse order: add 4, then divide by 5.',
          { math: tex`x = \frac{(5x - 4) + 4}{5} = \frac{11 + 4}{5} = 3`, theorem: 'only_three' },
          { code: lean`theorem only_three (x : ℝ) (h : 5 * x - 4 = 11) : x = 3 := by
  calc x = ((5 * x - 4) + 4) / 5 := by ring
    _ = (11 + 4) / 5 := by rw [h]
    _ = 3 := by norm_num`, name: 'Lean example' },
          'The shape is the same every time. Write x with the equation’s left side inside it, use the equation, do the arithmetic.',
        ],
      },
      {
        title: 'Stepping through the chain',
        body: [
          'Each equality in a `calc` chain has a proof of its own. When `calc` and `ring` share a line, **Show goals** gives the starting goal for the entire chain on that line. To inspect each step individually, put the reasons on separate lines as below. The `trace_state` lines also record those goals as ordinary messages. Press **Check**, choose **Show goals** and visit `ring`, `rw [h]` and `norm_num` in order.',
          { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by
        trace_state
        ring
    _ = (11 - 3) / 2 := by
        trace_state
        rw [h]
    _ = 4 := by
        trace_state
        norm_num`, name: 'Lean example' },
          'The first step, for `ring`:',
          { text: lean`x : ℝ
h : 2 * x + 3 = 11
⊢ x = (2 * x + 3 - 3) / 2` },
          'Lean prints `2 * x + 3 - 3` without the inner brackets, because a subtraction is read from the left anyway. The goal holds for every x, so `ring` proves it and nothing above the line is used.',
          'The second step, for `rw [h]`:',
          { text: lean`x : ℝ
h : 2 * x + 3 = 11
⊢ (2 * x + 3 - 3) / 2 = (11 - 3) / 2` },
          'Now the goal does contain `2 * x + 3`, the left side of `h`. `rw [h]` replaces it by 11, and the goal becomes `(11 - 3) / 2 = (11 - 3) / 2`. In lesson 13 a `norm_num` or a `ring` always followed the `rw`. Here nothing follows it. When a rewrite leaves the two sides of the goal exactly the same expression, `rw` closes the goal itself.',
          'The third step, for `norm_num`:',
          { text: lean`x : ℝ
h : 2 * x + 3 = 11
⊢ (11 - 3) / 2 = 4` },
          'No x is left. It is a fact about three numbers.',
          'Notice that `h` is above the line in all three goals, and only the second step uses it. A chain makes that visible: the proof depends on the equation in exactly one place.',
          { tip: 'Use `trace_state` if you want to keep a goal in **All messages** for a particular check. It leaves the proof unchanged. Remove the three trace lines and **Show goals** still works on each indented reason.' },
        ],
      },
      {
        title: 'When a step is wrong',
        body: [
          'Lean checks a chain one step at a time. So when a step is wrong, the message points at that step’s line and at no other. A step can be wrong in two ways, and each is worth seeing once.',
          '**The wrong reason.** Give the middle step `ring` as its reason, as if it were algebra:',
          { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by ring
    _ = 4 := by norm_num`, name: 'Lean example', expectError: true },
          { text: lean`error: unsolved goals
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4` },
          'In **All messages**, find the error for `by ring` on the second line of the chain. The first and third steps both passed. Now read the goal that is left. `ring` simplified both sides of the middle step as far as algebra goes: the left side came to `x`, the right side to `4`, and there it stopped. `x = 4` is no identity. It is the very claim being proved, and it is true only because of `h`, which `ring` does not read. A leftover goal that needs the given fact means that the step’s reason is `rw [h]`.',
          '**The wrong step.** Suppose you undo the two operations in the wrong order, halving first and subtracting 3 second. The chain then arrives at $\\tfrac{5}{2}$:',
          { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 5 / 2 := by
  calc x = (2 * x + 3) / 2 - 3 := by ring
    _ = 11 / 2 - 3 := by rw [h]
    _ = 5 / 2 := by norm_num`, name: 'Lean example', expectError: true },
          { text: lean`error: unsolved goals
x : ℝ
h : 2 * x + 3 = 11
⊢ x = -3 / 2 + x` },
          'This time the message is on the first line of the chain, and it is the only one. Lean accepted the second step, because replacing $2x + 3$ by 11 is a fair use of `h`. It accepted the third, because $\\tfrac{11}{2} - 3$ is $\\tfrac{5}{2}$. The fault is in the first step, which claimed to be algebra. The goal that `ring` left says what the step amounts to: $x = -\\tfrac{3}{2} + x$, which is false for every x. Halving $2x + 3$ and then taking 3 away does not give x back:',
          { code: lean`#eval [((2 * 5 + 3) / 2 - 3 : ℚ), (2 * 1 + 3) / 2 - 3, (2 * 0 + 3) / 2 - 3]`, name: 'Lean example' },
          { text: lean`[7 / 2, -1 / 2, -3 / 2]` },
          'The inputs were 5, 1 and 0, and each came back $\\tfrac{3}{2}$ too small. No other reason will rescue this step, because what it says is false. Correct the step, not the reason.',
          { pitfall: 'One refused step is enough to sink a chain. Lean accepted two of the three steps above, and the claim $x = \\tfrac{5}{2}$ is still not proved. Until every line is accepted, nothing is.' },
          'That is what `calc` gives you. The paper chain and the Lean chain match line for line, each line carries its reason, and Lean checks every one. Lesson 15 introduces a command that finds chains like these by itself, for the many steps that are routine.',
          'Notice, last, what `only_four` does not say. It says that any solution of $2x + 3 = 11$ is 4. It does not say that 4 is a solution. Lesson 16 asks that other question.',
        ],
      },
    ],
    takeaways: [
      'The first half of solving $2x + 3 = 11$ is showing that any solution is 4. In Lean the equation is the hypothesis, and `x = 4` is the goal.',
      'On paper the proof is a chain from $x$ to 4, and each equals sign has one reason: algebra, the given equation, or arithmetic.',
      '`calc` writes the chain one step a line. `_` stands for the right side of the line above, and each step ends with `:= by` and its reason: `ring`, `rw [h]` or `norm_num`.',
      'The first step writes x with the equation’s left side inside it, by undoing in reverse order what the equation does to x.',
      'Lean checks each step separately. An error points at the line of the step that is wrong, and the goal it shows says what that step still needs.',
    ],
    quiz: [
      {
        q: 'A piece of working starts from $2x + 3 = 11$ and ends at $x = 4$. What has it shown?',
        options: [
          { t: 'The equation holds for every real number.', why: 'That would make it an identity. At $x = 0$ the left side is 3, not 11.' },
          { t: 'The expression $2x + 3$ is equal to 4.', why: '4 is the value of x, not of the expression. The expression is given as 11.' },
          { t: 'Only that no other row of the table gave 11.', why: 'The table is evidence about five inputs. The working is an argument about every real number.' },
          { t: 'Any real number that satisfies the equation is 4.', ok: true, why: 'The working assumes the equation and arrives at 4. In Lean that is the statement with `h : 2 * x + 3 = 11` above the line and `x = 4` as the goal.' },
        ],
      },
      {
        q: 'The middle step of this chain replaces `5 * x - 4` by `11`. Why is its reason `rw [h]`, and not `ring`?',
        code: lean`theorem only_three (x : ℝ) (h : 5 * x - 4 = 11) : x = 3 := by
  calc x = ((5 * x - 4) + 4) / 5 := by ring
    _ = (11 + 4) / 5 := by rw [h]
    _ = 3 := by norm_num`,
        options: [
          { t: '`ring` cannot work with a division.', why: '`ring` proved the first step, which divides by 5. Dividing by a number is no obstacle to it.' },
          { t: 'The step is true only because of the equation `h`, and `ring` does not read hypotheses.', ok: true, why: 'For most x, $5x - 4$ is not 11. The step borrows that fact from `h`, and `rw [h]` is the command that uses it.' },
          { t: 'The step is arithmetic on particular numbers.', why: 'Its left side still has x in it. The third step is the arithmetic one, and `norm_num` proves it.' },
          { t: 'Either would do, and `rw [h]` is the shorter.', why: '`ring` fails on a step like this one, as it did in the lesson: the step is not true for every x.' },
        ],
      },
      {
        q: 'Lean reports one error in this chain. On which line?',
        code: lean`example (x : ℝ) (h : 3 * x + 1 = 13) : x = 11 / 3 := by
  calc x = ((3 * x + 1) - 1) / 3 := by ring
    _ = (13 - 1) / 3 := by rw [h]
    _ = 11 / 3 := by norm_num`,
        options: [
          { t: 'The first line of the chain, `calc x = ((3 * x + 1) - 1) / 3 := by ring`.', why: 'That step is good algebra. Subtracting 1 from $3x + 1$ and dividing by 3 gives x back, for every x.' },
          { t: 'The second line of the chain, `_ = (13 - 1) / 3 := by rw [h]`.', why: 'That step replaces `3 * x + 1` by `13`, which is exactly what `h` allows.' },
          { t: 'The third line of the chain, `_ = 11 / 3 := by norm_num`.', ok: true, why: '13 less 1 is 12, and a third of 12 is 4, not $\\tfrac{11}{3}$. The arithmetic step is false, so `norm_num` cannot prove it. The first two steps are sound.' },
          { t: 'The line with `example`, because the statement is false.', why: 'The statement is false, since any solution is 4. But Lean checks a chain step by step and reports the step whose reason fails, which is the third.' },
        ],
      },
      {
        q: 'Here are the three steps of the paper chain for $2x + 3 = 11$, out of order. A: use the given equation to replace $2x + 3$ by 11. B: arithmetic, $\\frac{11 - 3}{2} = 4$. C: algebra, $x = \\frac{(2x + 3) - 3}{2}$. In which order do they go?',
        options: [
          { t: 'C, A, B', ok: true, why: 'First write x with $2x + 3$ inside it, then use the equation on that $2x + 3$, then work out the numbers.' },
          { t: 'A, C, B', why: 'The equation cannot be used first. The chain starts at $x$, and until step C there is no $2x + 3$ in it to replace.' },
          { t: 'C, B, A', why: 'The arithmetic in B is done on $\\frac{11 - 3}{2}$, and the 11 is not there until A has put it in.' },
          { t: 'A, B, C', why: 'The chain starts at $x$. Steps A and B both work on expressions that step C has to produce first.' },
        ],
      },
      {
        q: 'In a `calc` chain, what does the `_` at the start of a line stand for?',
        options: [
          { t: 'The left side of the goal, `x`.', why: 'Only the first line starts from the goal’s left side. Each later line picks up where the line before it ended.' },
          { t: 'A hole for you to fill in later, like `sorry`.', why: 'Nothing is missing. `_` is shorthand for an expression that is already written, on the line above.' },
          { t: 'The right side of the line above.', ok: true, why: 'So `_ = (11 - 3) / 2` carries on from `((2 * x + 3) - 3) / 2`, and the chain reads as one long equation.' },
          { t: 'Any expression Lean cares to choose.', why: 'It stands for one particular expression, the right side of the step before. That is what links the steps into a chain.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-14-one-step-at-a-time', kind: 'lab', level: 'core', title: 'Three chains, and one to repair',
      prompt: [
        'The file has two sections. **Again** is two claims from given facts, as in lesson 13. **Prove** is the work of this lesson: three equations, each proved as a `calc` chain, and one chain that is wrong.',
        'Exercises 3 to 5 take away more of the chain each time. In exercise 3 the chain is written and one reason is missing. In exercise 4 the middle step is missing as well: write its expression, then the two reasons. In exercise 5 you write the whole chain. Start it by undoing what the equation does to x, in reverse order, as the lesson did for $2x + 3$.',
        'Exercise 6 is a chain that someone else wrote. Its answer is wrong, and every reason in it is a `sorry`. Do not begin by solving the equation yourself. Give each step its reason, and let Lean tell you which step it refuses. Then repair that step, the steps after it and the statement.',
        'After **Check**, choose **Show goals** and move to the middle step of exercise 3. Which part of that equality came from `h`?',
      ],
      hints: [
        'Exercises 1 and 2: `rw [h]` first. Then look at the goal. In exercise 1 only numbers are left. In exercise 2 a letter is still there.',
        'Exercise 3: the middle step is true only because of the equation. Exercise 4: the line above has `7 - 2 * x` inside it, and `h` says that is 1. Write the line again with 1 in its place.',
        'Exercise 5: the equation divides x by 4 and then adds 1. Undo in reverse: subtract 1, then multiply by 4. So the chain starts `calc x = ((x / 4 + 1) - 1) * 4 := by ring`.',
        'Exercise 6: with `ring`, `rw [h]` and `norm_num` as the three reasons, Lean refuses the first step only, and the goal it leaves is `x = -3 + x`. The equation multiplies x by 4 and then subtracts 6. To undo a subtraction, add.',
      ],
      checks: [
        'My repaired chain and all the other proofs pass without errors or holes.',
        'In exercise 5, I wrote the chain myself, and each of its steps has `ring`, `rw [h]` or `norm_num` as its reason.',
        'In exercise 6, I saw which step Lean refused before I changed anything in the chain.',
        'I used **Show goals** to read the equality for the middle step of exercise 3.',
      ],
      notes: [
        { label: 'Exercise 5: my chain on paper', placeholder: 'The three steps as you would write them on paper, and the reason for each: algebra, the given equation, or arithmetic.' },
        { label: 'Exercise 6: the wrong step', placeholder: 'Which step Lean refused, the goal it left, what the step should have said, and the right answer.' },
      ],
    }],
  });
})();
