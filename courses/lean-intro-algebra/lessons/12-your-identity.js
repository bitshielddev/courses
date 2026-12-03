// Lesson 12: the learner's first whole cycle without help. The brief is the difference between
// consecutive squares. The reading works a smaller example, (n + 1)² − (n − 1)², and never states
// the brief's answer: the lab is where the learner finds it. It introduces no Lean and closes
// Part 2.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'your-identity',
    category: parts[2],
    title: 'Your turn: find an identity',
    summary: 'Do the whole cycle yourself, on an expression no lesson has worked: the step from one square to the next. Make a table, state a claim of your own, prove it and explain it. The reading shows the method on a smaller example and leaves the brief to you.',
    minutes: 25,
    topics: ['The brief', 'From a table to a conjecture', 'Leftover goals', 'Explanations', 'What Part 3 adds'],
    sections: [
      {
        title: 'The brief',
        body: [
          'Lesson 9 took one claim, the square of a sum, through the whole cycle: numbers, a reason and a proof. Lesson 11 added a way to test a claim before you try to prove it, and three words for what you hold at each stage: evidence, a counterexample or a proof. In both lessons the claim was handed to you. This lesson hands you an expression and no claim. Finding the claim is your job.',
          '**How does a square change when its input increases by one?**',
          'Start with a counting number $n$. Its square is $n^2$, and the next counting number has square $(n + 1)^2$. Subtract the first square from the second. The same expression makes sense for any real input, including fractions and negative numbers:',
          { math: tex`(n + 1)^2 - n^2` },
          'From $3^2 = 9$ to $4^2 = 16$, for example, the step is 7. The brief is to find a formula for that step, as simple as you can make it, that is right for every $n$, and to prove that it is.',
          'A finished answer has four parts. Each has a counterpart in an earlier lesson, which is where to look when you are not sure what a part should look like.',
          { table: { head: ['Part', 'What it is', 'Where you have seen one'], rows: [
            ['A table', 'Values of the expression for several $n$, computed in ℚ', 'Lesson 7, and every table since'],
            ['A conjecture', 'A sentence, and then a formula, that the table suggests', 'Lesson 9: “the claim is that …”'],
            ['A proof', 'The formula stated for every real $n$, and accepted by Lean', 'Every theorem since lesson 8'],
            ['An explanation', 'Four or five sentences that say why it holds, for a reader who has not seen your file', 'Exercise 7 of lab 9'],
          ] } },
          'A **conjecture** is a claim that you have evidence for and no proof of yet. It is the step that earlier lessons did for you. Between computing and explaining, somebody has to guess what is true.',
          'So the cycle, with that step shown, is: compute, conjecture, explain, prove. Two points of the order are fixed. The table comes before the conjecture, because the conjecture is read off the table. The conjecture comes before the proof, because Lean checks a statement that you give it and does not invent one. The explanation is freer. You can work out the reason before Lean has seen the claim or after. The lab asks you to write it up last, so that you are explaining a formula you know to be right.',
          'This reading does not do the brief for you. It works a smaller example of the same kind from start to finish, and the lab is where you do the brief. To get the most from it, do not work out $(n + 1)^2 - n^2$ in your head now. Make the table first, in the lab.',
          { native: 'Work in two files. Keep `Scratch.lean` open beside the lab file and use it for experiments: guesses, `#eval` lines and proofs that fail. Copy into `Lab12.lean` only what Lean has accepted. The goal panel updates as you type, so trying a guess costs a few seconds.' },
        ],
      },
      {
        title: 'From a table to a conjecture',
        body: [
          'For the worked example, use the numbers one unit on either side of $n$. Subtract the square of $n - 1$ from the square of $n + 1$:',
          { math: tex`(n + 1)^2 - (n - 1)^2` },
          'With 5 for $n$, the two neighbours are 4 and 6, and $36 - 16$ is 20.',
          '**Make the expression a rule.** Lesson 7 showed how: a `def` on ℚ, so that it can be run, and a list of its values.',
          { code: lean`def gap (n : ℚ) : ℚ := (n + 1)^2 - (n - 1)^2

#eval [gap 0, gap 1, gap 2, gap 3, gap 4, gap 5]`, name: 'Scratch.lean' },
          { text: lean`[0, 4, 8, 12, 16, 20]` },
          '**Read the table.** Do not stare at the values and wait for an idea. Ask two questions of it. What is the value at 0? And what is the step from each row to the next?',
          { table: { head: ['$n$', '`gap n`', 'Step from the row above'], rows: [
            ['0', '0', ''],
            ['1', '4', '4'],
            ['2', '8', '4'],
            ['3', '12', '4'],
            ['4', '16', '4'],
            ['5', '20', '4'],
          ] } },
          'The value at 0 is 0, and every step is 4. A rule that starts at 0 and goes up by 4 each time $n$ goes up by 1 is “four times $n$”.',
          '**State the conjecture.** The square of the number one unit above $n$, less the square of the number one unit below $n$, appears to be four times $n$. Write that as a formula.',
          { math: tex`(n + 1)^2 - (n - 1)^2 \stackrel{?}{=} 4n` },
          '**Make it predict.** A conjecture read off six rows should say what other rows hold before you compute them. If this one is right, a half gives 2, $-3$ gives $-12$ and 100 gives 400.',
          { code: lean`#eval [gap (1 / 2), gap (-3), gap 100]`, name: 'Scratch.lean' },
          { text: lean`[2, -12, 400]` },
          'All three come out as predicted, and two of them are a fraction and a negative number, which the first table did not try. The evidence is better than it was. It is still evidence.',
          '**Let `plausible` hunt.** State the conjecture over ℚ, and give lesson 11’s search a chance to break it.',
          { code: lean`example (n : ℚ) : (n + 1)^2 - (n - 1)^2 = 4 * n := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
          { text: lean`Unable to find a counter-example` },
          { text: 'warning: declaration uses `sorry`' },
          'It found nothing, and Lean records a `sorry`, because nothing is proved yet.',
          '**Prove it.** State the conjecture over ℝ, and give it to `ring`.',
          { code: lean`theorem neighbour_squares (n : ℝ) : (n + 1)^2 - (n - 1)^2 = 4 * n := by
  ring`, name: 'Scratch.lean' },
          'Lean says nothing. The conjecture is now a theorem, true of every real number and not only of the nine that were tried.',
          { tip: 'A constant step suggested a simple formula here. In exercise 5 the steps themselves change. Use what you know about the expression to find a formula by expanding it on paper, then check it against the table.' },
        ],
      },
      {
        title: 'Lean’s objections as directions',
        body: [
          'In the lab nobody tells you whether your conjecture is right. Lean does, and when it objects, the objection says what to do next. Here is how that goes for a wrong guess about the smaller example.',
          'Suppose you had computed only two rows, `gap 0` and `gap 1`, which are 0 and 4. “Four times $n$” fits them. So does “four times $n$ squared”:',
          { code: lean`#eval [[gap 0, 4 * 0^2], [gap 1, 4 * 1^2]]`, name: 'Scratch.lean' },
          { text: lean`[[0, 0], [4, 4]]` },
          'Two rows, and two rules that fit them. This is lab 7’s stretch again, and lesson 11’s warning about tests at 0 and 1. Suppose you guess the second rule.',
          '**`plausible` says that the guess is wrong.**',
          { code: lean`example (n : ℚ) : (n + 1)^2 - (n - 1)^2 = 4 * n^2 := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
          { text: lean`error:
===================
Found a counter-example!
n := 2
issue: 8 = 16 does not hold
(0 shrinks)
-------------------` },
          'At $n = 2$ the expression is 8 and the guess says 16. That is the third row of the table, the one you did not compute. Check it yourself:',
          { code: lean`#eval [gap 2, 4 * 2^2]`, name: 'Scratch.lean' },
          { text: lean`[8, 16]` },
          'A counterexample settles the matter. The guess is false, and there is no point in trying to prove it. What the counterexample does not say is what the right formula is.',
          '**`ring` says how the guess is wrong.** Give the same guess to `ring`, over ℝ:',
          { code: lean`example (n : ℝ) : (n + 1)^2 - (n - 1)^2 = 4 * n^2 := by
  ring`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
n : ℝ
⊢ n * 4 = n ^ 2 * 4` },
          'This is the message from lessons 9 and 11. `ring` has multiplied out each side where it stands. On the left is what the expression really is, `n * 4`. On the right is the guess, `n ^ 2 * 4`. They differ in the power of $n$: the guess has a square that the expression does not have.',
          'Here is a second wrong guess, to practise the reading. Suppose you took the values 4, 8, 12 to be the rows for 0, 1 and 2, one row out, and guessed $4n + 4$.',
          { code: lean`example (n : ℝ) : (n + 1)^2 - (n - 1)^2 = 4 * n + 4 := by
  ring`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
n : ℝ
⊢ n * 4 = 4 + n * 4` },
          'The right side has a 4 that the left side lacks. The guess is too big by 4 for every $n$, so take the 4 away.',
          { pitfall: 'In both goals the left side is the expression multiplied out, so any wrong guess makes Lean show you the answer. You could skip the table, type any formula at all, and copy the right one out of the error. You would then have a theorem and none of the other three parts of the brief: no table, no conjecture of your own, and no reason. Use the leftover goal to correct a guess that you made from evidence.' },
          { compare: 'It is the difference between making a failing test pass by pasting in the value from the assertion error, and knowing why that is the value. The suite goes green either way. Only one of them means you understand the code.' },
          'The lab’s statements have a hole where your formula goes, and another for the proof. On the smaller example, such a statement looks like this:',
          { code: lean`theorem neighbour_squares_unfinished (n : ℝ) : (n + 1)^2 - (n - 1)^2 = sorry := by
  sorry`, name: 'Scratch.lean' },
          { text: 'warning: declaration uses `sorry`' },
          'Fill the hole in the statement first, and the hole in the proof second. Every message you can meet on the way is one you have seen before. Keep this table beside you in the lab.',
          { table: { head: ['Lean says', 'It means', 'Your next move'], rows: [
            ['A warning that a declaration uses `sorry`', 'A hole is still open, in a statement or in a proof', 'Fill it'],
            ['“Found a counter-example!”, from `plausible`', 'The claim is false for the values shown', 'Check those values yourself, then change the claim. Do not try to prove it'],
            ['“Unable to find a counter-example”, and a `sorry` warning', 'A hundred random values passed. That is evidence', 'State the claim over ℝ and prove it with `ring`'],
            ['`unsolved goals` after `ring`', 'The two sides are not equal for every number. The left is the expression multiplied out, and the right is your formula', 'Compare them term by term, and correct the statement'],
            ['An error from `plausible` that begins “Failed to create”', 'The claim is stated over ℝ, where nothing can be run', 'Test it over ℚ, then change back to ℝ to prove it'],
          ] } },
        ],
      },
      {
        title: 'What a good explanation mentions',
        body: [
          'The last part of the brief is written in words, and it is the one part that Lean cannot check. `ring` has told you **that** your formula is right. As lesson 9 said, it has not told you why, and it has told your reader nothing at all. An explanation is for someone who knows some algebra, has not seen your file, and wants to know whether the claim is true and what makes it true.',
          'A good explanation mentions four things.',
          { list: [
            '**The claim**, stated exactly: both expressions, and the numbers it covers. “For every real number $n$” is part of the claim.',
            '**The evidence**: which values you computed, what pattern they showed, and that they suggested the claim without proving it.',
            '**The reason**: the algebra, a step at a time, with the law or the earlier result that allows each step.',
            '**The status**: what was computed, what was proved, and how.',
          ] },
          'The reason is paper work, of the kind lesson 9 did. For the smaller example, both squares are ones that lesson 9 expanded, with 1 in place of $b$.',
          { math: tex`\begin{aligned} (n + 1)^2 - (n - 1)^2 &= (n^2 + 2n + 1) - (n^2 - 2n + 1) \\ &= n^2 + 2n + 1 - n^2 + 2n - 1 \\ &= 4n \end{aligned}`, theorem: 'neighbour_squares' },
          { steps: [
            'The square of a sum and the square of a difference, each with 1 for $b$.',
            'A minus sign in front of a bracket changes the sign of every term inside it.',
            'Collect like terms: $n^2 - n^2$ is 0, $1 - 1$ is 0, and $2n + 2n$ is $4n$.',
          ] },
          'Here is an explanation built on that working. It meets the rubric with one sentence for each point, and the points are labelled so that you can match them up.',
          { steps: [
            '**The claim.** For every real number $n$, the square of $n + 1$ less the square of $n - 1$ is $4n$.',
            '**The evidence.** For $n$ from 0 to 5 the differences were 0, 4, 8, 12, 16 and 20, going up by 4 each time, and the formula $4n$ also predicted the values at $\\tfrac{1}{2}$, $-3$ and 100. That suggested the claim and proved nothing about any other number.',
            '**The reason.** By the square of a sum and the square of a difference, $(n + 1)^2$ is $n^2 + 2n + 1$ and $(n - 1)^2$ is $n^2 - 2n + 1$. Subtracting the second from the first cancels the square terms and the constants. The middle terms give $2n - (-2n) = 4n$.',
            '**The status.** The table is evidence. The claim itself is proved in Lean, by `ring`, for every real number and not only for the whole numbers in the table.',
          ] },
          'And here is one that does not: “It is $4n$, because `ring` proves it.”',
          'Every word of that is true, and it explains nothing. It gives a verdict in place of a reason. It does not say which numbers the claim covers or what suggested it. It would read the same whether or not its author knew why the squares and the ones cancel.',
          { tip: 'Write the explanation last, once Lean has accepted the proof, and write it without the Lean in front of you. If you cannot say why a step holds without looking at the file, that is the step to go back to.' },
        ],
      },
      {
        title: 'What Part 3 adds',
        body: [
          'If the lab goes through, you have done what Part 2 set out to teach. Given an expression that no lesson had worked, you tabulated it, read a conjecture off the table, proved it for every real number and explained it. That is the cycle, run without help.',
          { table: { head: ['Lesson', 'What you can now do'], rows: [
            ['7', 'Read an expression with a letter in it as a rule, write it as a `def` on ℚ, and tabulate it'],
            ['8', 'State a claim about every real number, and prove an identity with `ring`'],
            ['9', 'Expand a product of brackets, and say why the expansion is right'],
            ['10', 'Factor: a common factor, a difference of two squares, a quadratic as a product'],
            ['11', 'Test a claim with `plausible`, and tell evidence from a counterexample from a proof'],
            ['12', 'Find an identity yourself: a table, a conjecture, a proof and an explanation'],
          ] } },
          'Part 2 asked whether two polynomial expressions agree for every choice of their letters. You could expand both sides with `ring` and compare their terms.',
          'Part 3 keeps the “for every” and adds a condition. Take “for every real $x$, if $2x + 3 = 11$, then $x = 4$”. Pick an $x$ and suppose you already know that $2x + 3 = 11$. What does that tell you about your $x$? The equation is a **fact you are given**, which Lean calls a hypothesis.',
          'Lesson 13 shows how to write a given fact into a Lean statement and how to use it in a proof, with one new proof command. The rest of Part 3 builds on that. Solving an equation turns out to be a proof, which starts from the equation you are given and ends at the value of $x$.',
          'Before you go on, read your four notes from this lab once more. They are your own record of the first identity you found for yourself.',
        ],
      },
    ],
    takeaways: [
      'The cycle with its guessing step shown: compute a table, state a conjecture, explain it, prove it. The table comes before the conjecture, and the conjecture before the proof.',
      'Read a table by its value at 0 and by its step from row to row. Then make the conjecture predict rows you have not computed.',
      'A conjecture is a claim with evidence and no proof. `plausible` can refute it. Only a proof makes it a theorem.',
      'When `ring` leaves a goal, the left side is the expression multiplied out and the right side is your guess. Use it to correct a guess, not to skip the table.',
      'A good explanation states the claim and the numbers it covers, the evidence, the reason a step at a time, and what was computed and what was proved.',
    ],
    quiz: [
      {
        q: 'You are given an expression that no lesson has worked. In what order does the cycle go?',
        options: [
          { t: 'State a conjecture, compute until the table agrees with it, prove it, explain it.', why: 'The conjecture is read off the table, so the table comes first. Computing “until the table agrees” is choosing your evidence to suit your guess.' },
          { t: 'Prove it, compute a table to confirm the proof, state the conjecture, explain it.', why: 'There is nothing to prove until there is a statement, and Lean does not invent one. A proof needs no table to confirm it: it already covers every number.' },
          { t: 'Compute a table, state a conjecture, work out why it should hold, prove it for every number.', ok: true, why: 'Each step gives the next one what it needs. The table suggests the conjecture, and the conjecture is the statement that gets explained and proved.' },
          { t: 'Compute a table, prove the table, state a conjecture, explain it.', why: 'A table is a list of results, and nothing in it is left to prove. What gets proved is the conjecture, which covers the numbers the table did not try.' },
        ],
      },
      {
        q: 'You guess that $(n + 1)^2 - (n - 1)^2$ is $2n$ for every real $n$, and `ring` stops with this goal. What does it say about the guess?',
        code: lean`n : ℝ
⊢ n * 4 = n * 2`,
        options: [
          { t: 'The left side is the guess and the right side is the truth, so the formula is $2n$.', why: 'It is the other way round. The guess was written on the right of the statement, and it is still on the right of the goal.' },
          { t: 'The expression multiplied out is $4n$, on the left, and the guess, on the right, is half of it. Correct the statement to $4n$.', ok: true, why: '`ring` multiplies out each side where it stands. The left side of the goal comes from the left side of the statement, so it is what the expression really is.' },
          { t: 'The proof needs one more command after `ring` to finish it.', why: 'No command proves a false claim, and this one is false: at $n = 1$ the expression is 4 and the guess is 2. The fault is in the statement.' },
          { t: 'The guess is right whenever `n * 4 = n * 2`, so the claim only needs that as a condition.', why: 'That equation holds only when $n$ is 0. The brief asks for a formula that is right for every $n$, so it is the formula that has to change.' },
        ],
      },
      {
        kind: 'multi',
        q: 'Which of these belong in an explanation of an identity you have found and proved?',
        options: [
          { t: 'The numbers the claim covers: “for every real number $n$”.', ok: true, why: 'It is part of the claim. Without it a reader cannot tell a theorem from a table.' },
          { t: 'That `plausible` found no counterexample, so the claim is certain.', why: 'Surviving `plausible` is evidence. It can be mentioned as evidence and never as certainty.' },
          { t: 'The values in your table, and that they suggested the claim without proving it.', ok: true, why: 'That is the evidence, with its status.' },
          { t: 'The proof script, so that the reader can run it.', why: 'The explanation is for a reader without the file. That Lean accepted a proof is the status. The command that did it is not a reason.' },
          { t: 'Each step of the algebra, with the law or the earlier result behind it.', ok: true, why: 'That is the reason, and it is the part only you can supply.' },
          { t: 'Which part was computed and which part was proved in Lean.', ok: true, why: 'Saying what is evidence and what is proof is part of saying what is known.' },
        ],
      },
      {
        q: 'You have conjectured an identity. Which of these is a proof of it?',
        options: [
          { t: 'A table in ℚ in which the two sides agree for $n$ from 0 to 5.', why: 'That is evidence for six values. Lesson 11’s two rules agreed at three inputs and differed at the fourth.' },
          { t: '`plausible` reports “Unable to find a counter-example”.', why: 'That is evidence for a hundred random values. Lean records a `sorry`, because nothing has been proved.' },
          { t: 'A Python loop checks every whole number from 1 to a million and finds no failure.', why: 'That is a million pieces of evidence. Lesson 11’s product of brackets can be made to vanish at a million values as easily as at a thousand.' },
          { t: '`ring` accepts the statement over ℝ, and Lean reports nothing.', ok: true, why: '`ring` multiplies out both sides for every value of the variables at once. Silence from Lean means the proof is accepted.' },
        ],
      },
      {
        q: 'The table of `gap` for $n$ from 0 to 5 is `[0, 4, 8, 12, 16, 20]`, and the conjecture is “four times $n$”. What does the conjecture predict for the next row?',
        options: [
          { t: '24', ok: true, why: 'The next row is $n = 6$, and four times 6 is 24. The expression agrees: $7^2 - 5^2$ is $49 - 25$.' },
          { t: '28', why: 'That is the row for $n = 7$. The table starts at $n = 0$, so its sixth entry, 20, is the row for $n = 5$, and the next row is $n = 6$.' },
          { t: '22', why: 'That goes up by 2 from 20. Every step in the table is 4.' },
          { t: '36', why: 'That is $6^2$. The expression subtracts one square from another: $7^2 - 5^2$.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-12-your-identity', kind: 'lab', level: 'core', title: 'From one square to the next',
      prompt: [
        'This lab is the brief. Put the file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('12'),
        'In **Again**, use lesson 11’s three words to describe what your first table can tell you. In **Compute**, state your conjecture and test a prediction. **Prove** asks for the proof, your explanation and a second example with cubes. **Stretch** gives you a third pattern to find.',
        'The file gives you less than earlier labs did. In exercise 1 you write the `#eval` line. In exercise 3 the statement has a `sorry` where your formula goes. In exercise 5 you write the definition, the table, the formula and the proof.',
        'For exercise 2, write your conjecture and prediction for 10 in the notebook, then add a separate `#eval` to check it. For exercise 4, write your explanation in the notebook first, without the lesson open. Open the rubric and compare, point by point. Under **Read earlier observations**, reread what you wrote for exercise 7 of lab 9.',
        { details: 'What a good explanation of exercise 3 mentions', body: [
          { steps: [
            'The claim, with the numbers it covers: “for every real number $n$”, and your formula.',
            'The evidence: the six values of your table, the step from each row to the next, and that they suggested the formula without proving it.',
            'The expansion of $(n + 1)^2$ by the square of a sum, with 1 in place of $b$. It has three terms.',
            'Which of those terms is cancelled when $n^2$ is subtracted, and what is left.',
            'The status: the table is evidence, and `ring` proved the formula in Lean for every real number, fractions and negative numbers included.',
          ] },
        ] },
        checkLab('12'),
        'The finished file prints your squares table, the check at 10, your cubes table and the five numbers of exercise 6. Any remaining `sorry` warning belongs in Stretch.',
        solution('12'),
      ],
      hints: [
        'Exercise 1: the line has the shape `#eval [squareGap 0, squareGap 1, …]`, as the lesson’s table of `gap` has. Exercise 2: what is the value at 0, and what is the step from each row to the next?',
        'Exercise 3: if `ring` leaves a goal, its left side is the expression multiplied out and its right side is your formula. The commonest slip is a formula that is one row out. Check yours against the row for $n = 0$.',
        'Exercise 4: $(n + 1)^2$ is the square of a sum with 1 for $b$. Write its three terms, then subtract $n^2$. For a picture, draw $n$ rows of $n$ dots, then add dots to make $n + 1$ rows of $n + 1$, and count what you added.',
        'Exercise 5: the steps between the rows are 6, 12, 18, 24 and 30. They grow by 6 each time. To discover which powers survive, write $(n + 1)^3$ as $(n + 1)(n + 1)^2$, expand the square, multiply out, and subtract $n^3$. Three terms are left. Exercise 6: the results are the squares of 2, 4, 6, 8 and 10.',
      ],
      checks: [
        '`lake lean Lab12.lean` prints both tables, my check at 10 and the five stretch values, with no errors. Any remaining `sorry` warnings are in Stretch.',
        'I wrote my predictions for exercise 1 in the notebook before I looked at what Lean printed.',
        'I wrote the conjecture of exercise 2 as a sentence and as a formula before I typed it into exercise 3, and its prediction for $n = 10$ was right.',
        'I wrote the explanation of exercise 4 without the lesson open, and then compared it with the rubric.',
        'In exercise 5, I found the formula by expanding on paper or by correcting a guess from what Lean showed me, and my table agrees with it.',
      ],
      notes: [
        { label: 'Exercise 1: predictions and the table', placeholder: 'Your six predictions and the six results. If they all fit your guess, which of lesson 11’s three words applies?' },
        { label: 'Exercise 2: the conjecture', placeholder: 'A sentence that says what the step from n squared to the next square is, for every n. Then the same as a formula in n, and what it predicts for n = 10.' },
        { label: 'Exercise 4: why it holds', placeholder: 'Four or five sentences for a reader who has not seen your file: the claim, the evidence, the reason a step at a time, and what was computed and what was proved.' },
        { label: 'Exercise 5: consecutive cubes', placeholder: 'The six values and the steps between them, your formula, and how you found it. Paste any goal that ring left on the way.' },
      ],
      reviewNotes: true,
    }],
  });
})();
