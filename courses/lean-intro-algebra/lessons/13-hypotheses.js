// Lesson 13: hypotheses. The first statement with a given fact in it, the two parts of the goal
// panel, and `rw [h]`, the command that uses the fact. It opens Part 3.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'hypotheses',
    category: parts[3],
    title: 'Using what you are given',
    summary: 'Most claims start from something given: if x is 3, then 2x + 1 is 7. Write the given fact as a hypothesis, find it in the goal panel, and put it to use with rw.',
    minutes: 20,
    topics: ['Hypotheses', 'The goal panel', 'rw', 'ring and hypotheses'],
    sections: [
      {
        title: 'A fact you are given',
        body: [
          'Parts 1 and 2 proved two kinds of claim. Lesson 4 proved facts about particular numbers, such as $\\tfrac{1}{3} + \\tfrac{1}{6} = \\tfrac{1}{2}$, with `norm_num`. Lesson 8 proved identities, which hold for every number, with `ring`, and lesson 12 ended Part 2 with an identity you found yourself. This lesson builds on both, and adds the one thing neither has: a fact you are **given**.',
          'Here is a claim of the new kind: if $x = 3$, then $2x + 1 = 7$. It is not about particular numbers, because it has a letter in it. It is not an identity either. Compute $2x + 1$ at 3, at 0 and at 5:',
          { code: lean`#eval [(2 * 3 + 1 : ℚ), 2 * 0 + 1, 2 * 5 + 1]`, name: 'Scratch.lean' },
          { text: lean`[7, 1, 11]` },
          'The value is 7 at 3, and something else at the other two. So $2x + 1 = 7$ is false for most numbers, and `ring` could never prove it. The claim says less than that. It says: **if** x is 3, **then** $2x + 1$ is 7. The part after “if” is the given fact, and mathematics calls it a **hypothesis**.',
          'Part 3 asks what follows when a number satisfies an equation. Start by telling Lean what you may assume. Put the given fact in brackets before the colon, next to the variable, with a name of its own:',
          { code: lean`example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  sorry`, name: 'Scratch.lean' },
          'Read it aloud from the left. `(x : ℝ)`: for every real number x. `(h : x = 3)`: given that x is 3, a fact this proof will call `h`. After the colon comes the claim, `2 * x + 1 = 7`. The `sorry` is the hole from lesson 4, so Lean accepts the statement for now and warns that the declaration uses `sorry`. The next two sections fill the hole.',
          'The two brackets have the same form: a name, a colon, and what the name stands for. `x` is the name of a real number. `h` is the name of a fact about it. You choose both names, and `h`, for hypothesis, is the usual choice when there is only one fact.',
          { compare: ['A hypothesis is a precondition. In Python you might write one as an `assert` at the top of a function, to be checked each time the function runs:', { code: `def check(x):
    assert x == 3            # the precondition
    return 2 * x + 1 == 7    # what is claimed`, lang: 'python' }, 'Lean checks nothing at run time. The hypothesis is part of the statement, and the proof has to work for every x that satisfies it.'] },
        ],
      },
      {
        title: 'The goal panel: what you have and what you must show',
        body: [
          'Put the cursor just before the `sorry` and look at the goal panel. For an identity such as lesson 8’s $a + b = b + a$, the panel at the start of the proof lists the variables, and then the claim on a line that starts with `⊢`:',
          { text: lean`a b : ℝ
⊢ a + b = b + a` },
          'For the claim with a hypothesis it shows one line more:',
          { text: lean`x : ℝ
h : x = 3
⊢ 2 * x + 1 = 7` },
          'This is the **goal state**, and it has two parts. The `⊢` marks the line between them, like the line ruled under a sum. Above the line is what you **have**. On it is what you must **show**, which Lean calls the **goal**.',
          { table: { head: ['In the panel', 'What it says', 'Which part'], rows: [
            ['`x : ℝ`', 'x is a real number', 'What you have'],
            ['`h : x = 3`', 'x is 3, and this fact is called `h`', 'What you have'],
            ['`⊢ 2 * x + 1 = 7`', '$2x + 1 = 7$ is still to be shown', 'What you must show'],
          ] } },
          'Nothing above the line needs proving. `h` is given: anyone who wants to use this claim has to supply the fact that x is 3. Your job is the goal alone, and you may use everything above the line to reach it.',
          'Until now the only things above the line were variables, and a variable gives a proof nothing to work with: `x : ℝ` says what kind of thing x is, and no more. A hypothesis says something about x. It is the first thing above the line that a proof can **use**.',
          { native: 'The panel follows the cursor. Click at the end of a line of a proof and it shows the goal state after that line. Click just after `by` and it shows the state before the first command. When a proof is finished, the panel reports that there are no goals. The terminal check, `lake lean`, prints messages only, and not the states in between.' },
        ],
      },
      {
        title: 'Rewriting with rw',
        body: [
          'The hypothesis says that x and 3 are the same number. So wherever x is written, 3 may be written in its place. On paper this is substituting, and you do it without comment:',
          { math: tex`2x + 1 = 2 \cdot 3 + 1 = 7`, caption: 'Given that x = 3.', theorem: 'seven_at_three' },
          { steps: [
            'The first equals sign uses the given fact: 3 is written in place of $x$.',
            'The second is arithmetic on particular numbers.',
          ] },
          'Lean has one command for each step. The first is new: `rw [h]`, short for **rewrite**. It replaces x in the goal by 3, using the hypothesis named in the square brackets.',
          { code: lean`theorem seven_at_three (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  rw [h]
  norm_num`, name: 'Scratch.lean' },
          'With the cursor at the end of the `rw [h]` line, the panel shows:',
          { text: lean`x : ℝ
h : x = 3
⊢ 2 * 3 + 1 = 7` },
          'Compare it with the state before. Above the line nothing has changed: `h` is still there. On the line, the x has gone, and what is left is a fact about particular numbers. That is lesson 4’s kind of claim, and `norm_num` proves it. After `norm_num` the panel reports no goals, and the proof is finished.',
          'The paper proof and the Lean proof have the same two steps in the same order.',
          { table: { head: ['Step', 'On paper', 'In Lean'], rows: [
            ['Use the given fact', '$2x + 1 = 2 \\cdot 3 + 1$', '`rw [h]`'],
            ['Arithmetic', '$2 \\cdot 3 + 1 = 7$', '`norm_num`'],
          ] } },
          'Now exactly what `rw [h]` does. It reads `h` from left to right, as an instruction: “x is to be replaced by 3”. It finds the left side of `h` in the goal, in **every** place it appears, and writes the right side there. It does no arithmetic. In the next claim x appears twice. On paper, $3^2 + 3 = 12$.',
          { code: lean`theorem twelve_at_three (x : ℝ) (h : x = 3) : x^2 + x = 12 := by
  rw [h]
  norm_num`, name: 'Scratch.lean' },
          { text: lean`x : ℝ
h : x = 3
⊢ 3 ^ 2 + 3 = 12` },
          'One `rw [h]` replaced both, and it left `3 ^ 2 + 3` for `norm_num` to work out.',
          { pitfall: ['If the left side of `h` is nowhere in the goal, `rw` has nothing to replace, and it says so. The usual cause is writing `rw [h]` twice:', { code: lean`example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  rw [h]
  rw [h]`, name: 'Scratch.lean' }, { text: `error: Tactic \`rewrite\` failed: Did not find an occurrence of the pattern
  x
in the target expression
  2 * 3 + 1 = 7

x : ℝ
h : x = 3
⊢ 2 * 3 + 1 = 7` }, 'Read the message as a report. Lean tried to rewrite. It looked for the pattern `x`, in the “target expression”, which is the goal, and it shows the goal state it was in. The first `rw [h]` had already replaced the only x, so the second found none. Delete it, and finish with `norm_num`.'] },
        ],
      },
      {
        title: 'ring does not read hypotheses',
        body: [
          'A fair question: lesson 8’s `ring` proves equations, and $2x + 1 = 7$ is an equation. Why not use `ring`, and skip the `rw`? Try it.',
          { code: lean`example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  ring`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
x : ℝ
h : x = 3
⊢ 1 + x * 2 = 7` },
          'Look at what the message shows. The hypothesis is there above the line, and `ring` has not touched it. `ring` rearranged the left side into its own order and stopped, because what is left is not true for every number: at $x = 0$ it says $1 = 7$. `ring` proves identities, and an identity needs no given fact, so `ring` never looks above the line. As in lesson 9, ignore the suggestion to try `ring_nf` that Lean prints with the error.',
          '`norm_num` alone fails here too: it works on particular numbers, and x is not one until `h` has been used. Of the commands you have, only `rw` uses a hypothesis. The others finish the proof once it has.',
          'Which command finishes depends on what `rw [h]` leaves. In both proofs so far it left numbers only. When the given fact relates two letters, a letter is still there afterwards. Take this claim: if $a = 2b$, then $a^2 = 4b^2$. Compute first. Each inner list holds $a^2$ and $4b^2$ for a pair with $a = 2b$: 2 and 1, then 6 and 3, then $-4$ and $-2$.',
          { code: lean`#eval [[(2 : ℚ)^2, 4 * 1^2], [(6 : ℚ)^2, 4 * 3^2], [(-4 : ℚ)^2, 4 * (-2)^2]]`, name: 'Scratch.lean' },
          { text: lean`[[4, 4], [36, 36], [16, 16]]` },
          'The two agree each time. For a pair that does not satisfy the hypothesis, such as $a = 1$ and $b = 1$, they need not:',
          { code: lean`#eval [(1 : ℚ)^2, 4 * 1^2]`, name: 'Scratch.lean' },
          { text: lean`[1, 4]` },
          'So the claim depends on the given fact, and its proof has to use it. On paper:',
          { math: tex`a^2 = (2b)^2 = 4b^2`, caption: 'Given that a = 2b.', theorem: 'square_of_double' },
          { steps: [
            'The first equals sign uses the given fact: $2b$ is written in place of $a$.',
            'The second is algebra, and holds for every $b$: $(2b)^2 = 2b \\cdot 2b = 4b^2$.',
          ] },
          { code: lean`theorem square_of_double (a b : ℝ) (h : a = 2 * b) : a^2 = 4 * b^2 := by
  rw [h]
  ring`, name: 'Scratch.lean' },
          'After `rw [h]` the panel shows:',
          { text: lean`a b : ℝ
h : a = 2 * b
⊢ (2 * b) ^ 2 = 4 * b ^ 2` },
          'Lean put brackets round `2 * b` when it wrote it in place of `a`, as you would on paper. The goal is now an identity in b alone: it holds for every b, with no help from `h`. That is `ring`’s kind of claim.',
          { table: { head: ['After `rw [h]`, the goal is', 'Finish with', 'Example'], rows: [
            ['A fact about particular numbers', '`norm_num`', '`2 * 3 + 1 = 7`'],
            ['An identity: letters are left, and it holds whatever they are', '`ring`', '`(2 * b) ^ 2 = 4 * b ^ 2`'],
          ] } },
          'In this lesson the given fact said outright what x is, and the proof put that value in. Lesson 14 turns the claim round. The given fact is an equation, $2x + 3 = 11$, and what has to be shown is the value of x. `rw [h]` cannot start that proof, because the goal has no $2x + 3$ in it to replace. It takes a chain of steps, and a way to write one.',
        ],
      },
    ],
    takeaways: [
      'A hypothesis is a given fact. In a statement it sits in brackets before the colon, with a name: `(h : x = 3)`.',
      'The goal panel shows what you have above the `⊢` line, variables and hypotheses, and what you must show on it. Nothing above the line needs proving.',
      '`rw [h]` uses the hypothesis `h : x = 3`: it replaces every x in the goal by 3, and does no arithmetic.',
      'Read the goal after `rw [h]`. Use `norm_num` for the numerical equalities in this lesson and `ring` for polynomial identities.',
      'In these examples `rw [h]` supplies the value or expression that the arithmetic proof needs.',
    ],
    quiz: [
      {
        q: 'Lean shows this goal state. What does it tell you?',
        code: lean`s t : ℝ
h : s = t + 1
⊢ 2 * s = 2 * t + 2`,
        options: [
          { t: 'You must show both `s = t + 1` and `2 * s = 2 * t + 2`.', why: '`h` is above the line, so it is given, not owed. Only the goal has to be shown.' },
          { t: 'Lean has proved `2 * s = 2 * t + 2` from `h`.', why: 'A goal state lists what is still to be done. When a proof is finished, the panel reports that there are no goals.' },
          { t: 'You may use `h`, and you must show `2 * s = 2 * t + 2`.', ok: true, why: 'Everything above the `⊢` line is what you have: two real numbers and the fact `h`. The line that starts with `⊢` is the goal, the one thing left to show.' },
          { t: 'Nothing can be shown until s and t are given values.', why: '`s t : ℝ` says they stand for any real numbers. The proof has to work for every pair that satisfies `h`, and `rw [h]` followed by `ring` is such a proof.' },
        ],
      },
      {
        q: 'This is the goal state. What is the goal after `rw [h]`?',
        code: lean`x : ℝ
h : x = 5
⊢ 3 * x - 1 = 14`,
        options: [
          { t: '`⊢ 3 * 5 - 1 = 14`', ok: true, why: '`rw [h]` writes 5 in place of every x in the goal, and does nothing else. The arithmetic is left for `norm_num`.' },
          { t: '`⊢ 14 = 14`', why: '`rw` substitutes and does no arithmetic. Working out `3 * 5 - 1` is the job of `norm_num`.' },
          { t: '`⊢ x = 5`', why: 'That is the hypothesis, which stays above the line. `rw [h]` changes the goal, by putting 5 where x was.' },
          { t: 'There is no goal left: `rw [h]` finishes the proof.', why: 'After `rw [h]` the goal is `3 * 5 - 1 = 14`, a fact about numbers that still needs `norm_num`.' },
        ],
      },
      {
        q: 'This proof fails with `unsolved goals`. Why?',
        code: lean`example (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  ring`,
        options: [
          { t: 'The claim is false.', why: 'It is true: if x is 3 then $2x + 1$ is 7, and `rw [h]` with `norm_num` proves it. The proof failed because of the command chosen.' },
          { t: '`ring` cannot work with particular numbers such as 7.', why: '`ring` handles numbers well: it proved $2(x + 3) = 2x + 6$ in lesson 8. What it lacks here is the fact that x is 3.' },
          { t: 'The hypothesis should be written after the colon.', why: 'The hypothesis is in the right place. After the colon is the claim itself, and moving `x = 3` there would change what is claimed.' },
          { t: '`ring` proves identities and never reads `h`. Without `h`, the claim is not true for every x.', ok: true, why: 'At $x = 0$ the claim says $1 = 7$. It holds only because of the given fact, so the proof must use `h`: `rw [h]`, then `norm_num`.' },
        ],
      },
      {
        q: 'In this theorem, which name stands for the hypothesis?',
        code: lean`theorem seven_at_three (x : ℝ) (h : x = 3) : 2 * x + 1 = 7 := by
  rw [h]
  norm_num`,
        options: [
          { t: '`x`', why: '`x` names a real number. A hypothesis is a fact, and `(x : ℝ)` says only what kind of thing x is.' },
          { t: '`h`', ok: true, why: '`(h : x = 3)` gives the fact that x is 3 the name `h`, and the proof refers to it by that name in `rw [h]`.' },
          { t: '`seven_at_three`', why: 'That is the name of the whole theorem, hypothesis and claim together.' },
          { t: '`rw`', why: '`rw` is the command that uses the hypothesis. The hypothesis is the name inside its square brackets.' },
        ],
      },
      {
        q: 'What does the goal panel list above the `⊢` line?',
        options: [
          { t: 'The variables and the hypotheses: everything the proof may use.', ok: true, why: 'For this lesson’s first claim that is `x : ℝ` and `h : x = 3`. None of it needs proving.' },
          { t: 'The goals that have already been proved.', why: 'The panel keeps no record of finished goals. Above the line is what you were given.' },
          { t: 'The claim that is still to be shown.', why: 'That is the goal, and it is on the `⊢` line itself, under everything you have.' },
          { t: 'The commands used so far in the proof.', why: 'The commands are in your file. The panel shows the state they have produced: what you have, and what is left to show.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-13-hypotheses', kind: 'lab', level: 'core', title: 'Use the given fact',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('13'),
        'The file has three sections. **Again** is the conjecture of lab 12, the gap between consecutive squares, to prove once more. **Prove** is the work of this lesson: five claims, each with a hypothesis `h`. **Stretch** is a claim with two hypotheses.',
        'Keep the goal panel open while you work. Before each proof, read what is above the line. After each `rw [h]`, read the goal again and decide which command finishes: `norm_num` if only numbers are left, `ring` if a letter is.',
        'In exercises 4 and 5 the right-hand side of the statement is a `sorry`. Work out the number on paper first, and put it in the statement. Then write the proof. If your number is wrong, `norm_num` fails after `rw [h]` and leaves the goal `False`, as it did for the false claims of lesson 5. Correct the statement, not the proof.',
        checkLab('13'),
        'You are done when the command prints no errors, and any warning that a declaration uses `sorry` is in the Stretch section.',
        solution('13'),
      ],
      hints: [
        'Exercise 1 is an identity: there is no hypothesis, and one command from lesson 8 proves it. Exercises 2 and 3: after `rw [h]` the goal is about numbers only.',
        'Exercises 4 and 5: put the given value in by hand. $(-2)^2$ is 4 and $3 \\cdot (-2)$ is $-6$. In exercise 5, $4 \\cdot \\tfrac{1}{2}$ is 2 and $(\\tfrac{1}{2})^2$ is $\\tfrac{1}{4}$. Write their sum as one fraction, with `/`.',
        'Exercise 6: after `rw [h]` the goal is `(b + 1) ^ 2 - b ^ 2 = 2 * b + 1`. It has no a in it and it holds for every b: it is exercise 1 with b in place of n. One command from lesson 8 finishes it.',
        'Exercise 7: `rw [h2]` first turns y into `2 * x`, so that the goal has only x in it, and `rw [h1]` then replaces both. If you start with `rw [h1]`, the goal after `rw [h2]` has an x in it again, and needs `rw [h1]` once more.',
      ],
      checks: [
        '`lake lean Lab13.lean` prints no errors, and any `sorry` warnings are in the Stretch section.',
        'Before each proof in exercises 2 to 6, I read the goal panel and could say what was above the line.',
        'In exercises 4 and 5, I worked out the number on paper before I typed it into the statement.',
        'In exercise 6, I saw a letter left in the goal after `rw [h]`, and chose the command to finish for that reason.',
      ],
      notes: [
        { label: 'Exercises 2 to 5: the goal after rw', placeholder: 'For each exercise, the goal the panel showed after rw [h], copied from the panel.' },
        { label: 'Exercise 6: the command that finished', placeholder: 'The goal after rw [h], the command that finished the proof, and a sentence on why norm_num is the wrong one here.' },
      ],
    }],
  });
})();
