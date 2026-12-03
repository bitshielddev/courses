// Lesson 5: when the claim is false. What Lean says to a false claim, why the statement is the
// first thing to suspect, and the two honest repairs. It introduces no Lean.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'false-claims',
    category: parts[1],
    title: 'When the claim is false',
    summary: 'Ask Lean to prove that 2 + 2 = 5, and read what it says. No proof command proves a false claim, so a proof that fails is a reason to look at the statement. Some claims are false only in the type they were written in, and there are two honest ways to repair one.',
    minutes: 20,
    topics: ['unsolved goals', 'The goal False', 'One claim, three types', 'Repairing a statement'],
    sections: [
      {
        title: 'A claim Lean will not accept',
        body: [
          'Lesson 4 ended on a promise: `norm_num` cannot prove a false claim. This lesson asks it to try. There is no new Lean in it. What is new is one message, and what to do when you see it.',
          'Start with a result, so that the arithmetic is not in doubt.',
          { code: lean`#eval (2 + 2 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`4` },
          'Now claim something else.',
          { code: lean`example : (2 : ℚ) + 2 = 5 := by
  norm_num`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
⊢ False` },
          'VS Code marks the proof with a red underline, and the terminal prints the message with the file name and the line number in front. Read it in two parts.',
          '**`unsolved goals`** means the proof ended with something still to prove. In lesson 4 the goal panel went from the claim to no goals when `norm_num` ran. Here the proof came to its end and a goal was left over.',
          '**`⊢ False`** is that leftover goal. The `⊢` marks a goal, as before. `False` is Lean’s name for the claim that is never true. It has no proof, by anyone, with any command. `norm_num` did the arithmetic on the left and got 4. That left the claim $4 = 5$, which it knows to be impossible, so it replaced the claim with `False` and stopped.',
          'So the message has a plain reading. **For a numerical claim like this one, with no assumptions, `⊢ False` after `norm_num` means the claim was false.** The fault is not in the proof, and no other proof would have worked.',
          'The message is the same whatever kind of claim it was. Here are a false equation between fractions and a false `<`:',
          { code: lean`example : (1 / 2 + 1 / 3 : ℚ) = 2 / 5 := by
  norm_num

example : (2 : ℚ) / 3 < 3 / 5 := by
  norm_num`, name: 'Scratch.lean' },
          'Each one reports the same two lines:',
          { text: lean`error: unsolved goals
⊢ False` },
          'Once you have read each error, remove that example from `Scratch.lean` so it leaves the panel clear for the next one. The first claim adds the tops and adds the bottoms. The second has its fractions the wrong way round: $\\tfrac{2}{3}$ is $\\tfrac{10}{15}$, and $\\tfrac{3}{5}$ is $\\tfrac{9}{15}$.',
          'Notice what the message leaves out. It does not say what the left side really is, or which number is wrong. Lean has said no, and finding out why is your job. The rest of the lesson is about how.',
          { compare: 'A failing `assert` in Python raises `AssertionError` when the program reaches that line, on that run. Lean refuses a false claim when the file is checked, before anything is run or built on it. A file with a false claim in it never checks cleanly.' },
        ],
      },
      {
        title: 'No command proves a false claim',
        body: [
          'It is tempting to treat an error as a problem with the proof, and to go looking for a stronger command. For a false claim there is none. A proof is a chain of steps, Lean checks every step, and no chain of correct steps ends at something false.',
          'One word does make the error go away, and it is `sorry`:',
          { code: lean`example : (2 : ℚ) + 2 = 5 := by
  sorry`, name: 'Scratch.lean' },
          { text: 'warning: declaration uses `sorry`' },
          'The red underline has turned yellow, and nothing has been proved. `sorry` fills any hole, a hole in a false claim included. That is why lesson 4 called it a hole and not a proof.',
          'Here are the three outcomes you have seen for these numerical claims.',
          { table: { head: ['Lean reports', 'What it means'], rows: [
            ['Nothing', 'The claim is proved.'],
            ['`warning: declaration uses sorry`', 'The claim has a hole in it. It has not been checked.'],
            ['`error: unsolved goals` and `⊢ False`, after `norm_num`', 'The claim is false as it is written.'],
          ] } },
          'From this comes a habit for the rest of the course. **When a proof fails, suspect the statement first.** Before you touch the proof, ask whether the claim is true. For a claim about particular numbers that takes one line: `#eval` its left side, and compare the result with its right side.',
          { aside: 'Two other proof commands sound as if they were made for facts like these, and you will meet them in other people’s Lean. `decide` asks Lean to settle a claim by computing whether it is true. `rfl` asks whether the two sides are the same thing once every definition is unfolded. Both can settle small claims about natural numbers. On lesson 4’s claim that $\\tfrac{1}{3} + \\tfrac{1}{6} = \\tfrac{1}{2}$ in ℚ, which is true, both fail: they compute inside Lean’s kernel, and rational numbers are not built to compute well there. So a failure of `decide` or `rfl` tells you nothing about whether a claim is true. `norm_num` proves the fact from the rules of arithmetic, in every type this course uses, and it is the only command the course uses for facts about particular numbers.' },
        ],
      },
      {
        title: 'True in one type, false in another',
        body: [
          'Some claims are not false outright. They are false in the type they were written in. Lesson 3 showed that the type decides what subtraction and division do, and a claim takes its arithmetic from its type.',
          'Take 5 away and put 5 back, and you are where you started: $3 - 5 + 5 = 3$. Compute the left side in two types.',
          { code: lean`#eval (3 : ℕ) - 5 + 5`, name: 'Scratch.lean' },
          { text: lean`5` },
          { code: lean`#eval (3 : ℤ) - 5 + 5`, name: 'Scratch.lean' },
          { text: lean`3` },
          'In ℕ the subtraction comes first and stops at 0, by lesson 3’s convention, and then $0 + 5$ is 5. In ℤ the subtraction reaches $-2$, and adding 5 brings it back to 3. So one claim gets two verdicts.',
          { code: lean`example : (3 : ℕ) - 5 + 5 = 3 := by
  norm_num`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
⊢ False` },
          { code: lean`example : (3 : ℤ) - 5 + 5 = 3 := by
  norm_num`, name: 'Scratch.lean' },
          'The second is accepted, in silence.',
          'Division does the same. Halve 7 and double the result, and you have 7 again: $7 \\div 2 \\times 2 = 7$. Here is the left side in three types.',
          { table: { head: ['Type', 'Line', 'Lean prints', 'Why'], rows: [
            ['ℕ', '`#eval (7 : ℕ) / 2 * 2`', '`6`', '`7 / 2` is 3. The half is lost before the doubling.'],
            ['ℤ', '`#eval (7 : ℤ) / 2 * 2`', '`6`', 'The same. ℤ has negative numbers and no halves.'],
            ['ℚ', '`#eval (7 : ℚ) / 2 * 2`', '`7`', '$\\tfrac{7}{2}$ is a rational number, so nothing is lost.'],
          ] } },
          'The claim is false in ℕ and in ℤ, where `norm_num` leaves `⊢ False`, and true in ℚ:',
          { code: lean`example : (7 : ℚ) / 2 * 2 = 7 := by
  norm_num`, name: 'Scratch.lean' },
          { pitfall: 'A claim copied from paper is nearly always meant about fractions, or about numbers that can go below zero. Lean checks it in the type you wrote. Lesson 4 showed the opposite accident, a claim about fractions that became true in ℕ for the wrong reason. Either way, the type is part of the claim.' },
        ],
      },
      {
        title: 'Repairing a statement',
        body: [
          'A false claim has to be changed before it can be proved. There are two honest ways to change it, and which one is right depends on what you meant.',
          '**Change the claim.** You meant these numbers in this type, and the value was wrong. Find the true value with `#eval`, and state that.',
          { code: lean`#eval (1 / 2 + 1 / 3 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`5 / 6` },
          { code: lean`example : (1 / 2 + 1 / 3 : ℚ) = 5 / 6 := by
  norm_num`, name: 'Scratch.lean' },
          '**Change the type.** The claim was right, and it was about other numbers than the ones you wrote. “Take 5 away and put 5 back” is a fact about integers, so it is stated in ℤ, as in the last section. “Halve and double” is a fact about fractions, so it is stated in ℚ.',
          'Sometimes both repairs are open, and they say different things. Here is the subtraction again, kept in ℕ, with the claim changed:',
          { code: lean`example : (3 : ℕ) - 5 + 5 = 5 := by
  norm_num`, name: 'Scratch.lean' },
          'This is a true claim about natural numbers. It records what ℕ’s subtraction does, where the ℤ version records the fact you learned at school. Which of the two you wanted is a question about what you meant, and Lean cannot answer it for you.',
          'The whole routine, which the lab uses on every claim:',
          { steps: [
            'Run `norm_num` on the claim as it is written.',
            'If Lean leaves `⊢ False`, `#eval` the left side, in the claim’s own type, and compare it with the right side.',
            'Decide what you meant. If the value was wrong, change the claim. If the numbers were of the wrong kind, change the type.',
            'Prove the repaired claim, and check that Lean now says nothing.',
          ] },
          'Some changes are not repairs: leaving a `sorry` in, deleting the claim, or altering numbers until the error stops without asking what the new claim says. Each one gets rid of the message and leaves you with nothing you meant.',
          'Every claim so far has been in ℕ, ℤ or ℚ. Lesson 6 adds the last kind of number, the real numbers. Lean can prove a claim about real numbers even when it cannot run the arithmetic with `#eval`.',
        ],
      },
    ],
    takeaways: [
      'For the numerical claims in this lesson, `unsolved goals` with `⊢ False` after `norm_num` means the claim is false as written.',
      'No proof command proves a false claim. `sorry` removes the error and proves nothing.',
      'When a proof fails, suspect the statement first: `#eval` the left side and compare.',
      'The type is part of the claim. `3 - 5 + 5 = 3` is false in ℕ and true in ℤ. `7 / 2 * 2 = 7` is false in ℕ and ℤ and true in ℚ.',
      'Repair a false claim by changing the claim to what is true, or the type to the one you meant. Then prove it.',
    ],
    quiz: [
      {
        q: 'You run `norm_num` on a claim about particular numbers, and Lean reports this. What does it tell you?',
        code: lean`error: unsolved goals
⊢ False`,
        options: [
          { t: 'The claim has a typing mistake in it.', why: 'A line Lean cannot read gives a different error, before any proof command runs. This claim was read, worked out and found false.' },
          { t: 'The claim is true, but too hard for Lean to check.', why: 'Lean did check it: the arithmetic came out against the claim. The remaining goal is `False`, so the problem here is the statement.' },
          { t: '`norm_num` needs a stronger command to finish the job.', why: 'Nothing proves `False`. A stronger command would stop at the same place, because the claim is false.' },
          { t: 'The claim is false as written: `norm_num` did the arithmetic and was left with `False`, which has no proof.', ok: true, why: 'Here the arithmetic has reduced the goal to a contradiction. `False` is what is left when the arithmetic shows the two sides cannot agree.' },
        ],
      },
      {
        q: 'Three of these claims are true in the type they name. Which one is false?',
        options: [
          { t: '`(1 / 2 + 1 / 3 : ℚ) = 5 / 6`', why: 'This is true: over a common denominator the sum is $\\tfrac{3}{6} + \\tfrac{2}{6}$.' },
          { t: '`(7 : ℕ) / 2 = 3`', why: 'This is true in ℕ, where division rounds down. It would be false in ℚ.' },
          { t: '`(3 : ℤ) - 5 + 5 = 3`', why: 'This is true in ℤ: the subtraction reaches $-2$, and adding 5 gives 3.' },
          { t: '`(7 : ℕ) / 2 * 2 = 7`', ok: true, why: 'In ℕ, `7 / 2` is 3, and $3 \\times 2$ is 6. The half is lost before the doubling.' },
        ],
      },
      {
        q: 'Lean refuses `(7 : ℕ) / 2 * 2 = 7` and accepts `(7 : ℚ) / 2 * 2 = 7`. Why?',
        options: [
          { t: 'The type decides what `/` does. In ℕ, `7 / 2` is 3, so the left side is 6. In ℚ it is exactly $\\tfrac{7}{2}$, so the left side is 7.', ok: true, why: 'The two claims look alike and do different arithmetic. Each is judged by the rules of its own type.' },
          { t: 'In ℚ, Lean rounds the result to the nearest whole number, which is 7.', why: 'ℚ never rounds. $\\tfrac{7}{2} \\times 2$ is exactly 7.' },
          { t: 'The number 7 cannot be divided in ℕ, so Lean gives up.', why: 'Lean does not give up: every operation gives an answer, and in ℕ `7 / 2` is 3. The claim was worked out and found false.' },
          { t: '`norm_num` is better at rational numbers than at natural numbers.', why: '`norm_num` did the arithmetic correctly both times. In ℕ the left side really is 6, and $6 = 7$ is false.' },
        ],
      },
      {
        q: 'A proof by `norm_num` fails on a claim about particular numbers. What should you check first?',
        options: [
          { t: 'Whether `sorry` makes the error go away.', why: 'It always does, for any claim, true or false. That tells you nothing, and leaves a hole where a proof should be.' },
          { t: 'Whether VS Code needs restarting.', why: 'The message came from Lean doing the arithmetic. It will say the same after a restart.' },
          { t: 'Whether the claim is true: `#eval` its left side, in the claim’s type, and compare with the right side.', ok: true, why: 'If the claim is false no proof will work, so the statement is the first thing to suspect. One `#eval` settles it.' },
          { t: 'Whether a different proof command gets through.', why: 'If the claim is false, none will, and the search teaches you nothing. Find out first whether the claim is true.' },
        ],
      },
      {
        kind: 'multi',
        q: 'Lean refuses `example : (3 : ℕ) - 5 + 5 = 3`. Which of these are honest repairs?',
        options: [
          { t: 'Change ℕ to ℤ, because you meant numbers that can go below zero.', ok: true, why: 'The claim was right about integers. In ℤ it is true, and `norm_num` proves it.' },
          { t: 'Replace `norm_num` with `sorry`.', why: 'The error goes and the claim is still false. A `sorry` is a hole, and this hole can never be filled.' },
          { t: 'Try other proof commands until one is accepted.', why: 'None will be. The claim is false in ℕ, and no command proves a false claim.' },
          { t: 'Change the right-hand side to 5, because you meant natural numbers and want to record what the left side is there.', ok: true, why: 'In ℕ the left side is 5. The repaired claim is true, and says something you intended.' },
          { t: 'Delete the `example`, so that the file checks without errors.', why: 'That removes the message and the claim with it. Nothing has been repaired, and nothing has been proved.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-05-false-claims', kind: 'lab', level: 'core', title: 'Judge, repair, prove',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('05'),
        'The file has three sections. **Again** is two true claims of lesson 4’s kind: replace each `sorry` with the proof. **Prove** has three claims to judge, and **Stretch** has one more.',
        'In exercises 3 to 5 you are not told whether the claim is true. At least one is true as it is written, and at least one is false. Each exercise has a sentence in the lab file that says what was meant. Judge each claim the same way.',
        { steps: [
          'Replace `sorry` with `norm_num`, and read what Lean reports.',
          'If it reports nothing, the claim is true and you have proved it.',
          'If it reports `unsolved goals` and `⊢ False`, the claim is false as written. Add an `#eval` line for its left side, to see what that really is.',
          'Repair the statement, by changing the value or the type, so that it is true and says what the exercise’s sentence means.',
          'Prove the repaired claim, and check that Lean now reports nothing for it.',
        ] },
        'This is the message that marks a false claim:',
        { text: lean`error: unsolved goals
⊢ False` },
        'Exercise 6 is false as written, and you repair it twice: once by changing the type, and once, in a second `example` that you add, by changing the claim.',
        checkLab('05'),
        'You are done when the command reports no errors, and any warning that a declaration uses `sorry` is in the Stretch section. It also prints the results of the `#eval` lines you added, which you may leave in the file.',
        solution('05'),
      ],
      hints: [
        'Exercises 1 and 2 are one proof command each.',
        'Exercise 3: the sentence is about fractions, so ℚ is the type that was meant, and it is the value that is wrong. An `#eval` of the left side prints the value that belongs on the right.',
        'Exercise 4: the sentence is about whole bags, so ℕ is the type that was meant. In ℕ, `9 / 4` is 2. Exercise 5: `(1 : ℕ)` makes every number in the claim a natural number, and in ℕ a half of 1 is 0. Halves need ℚ.',
        'Exercise 6: temperatures go below zero, so the type that was meant is ℤ. In ℕ the subtraction stops at 0, and then 1 is added. That gives the right-hand side of the second claim.',
      ],
      checks: [
        '`lake lean Lab05.lean` reports no errors, and any `sorry` warnings are in the Stretch section.',
        'In exercises 3 to 5, I ran `norm_num` on each claim as it was first written, and noted which ones left `⊢ False`.',
        'For each false claim, I evaluated its left side with `#eval` before I changed anything.',
        'Each repair says what the sentence in the lab file means: I changed the value where the value was wrong, and the type where the type was wrong.',
      ],
      notes: [
        { label: 'Exercises 3 to 5: verdicts', placeholder: 'For each claim: true or false as written, what Lean reported, and, for each false claim, what #eval printed for its left side.' },
        { label: 'Exercises 3 to 5: repairs', placeholder: 'For each false claim: the repaired statement, whether you changed the claim or the type, and why.' },
        { label: 'Exercise 6: the two repairs', placeholder: 'Both statements, and one sentence on what each of them says.' },
      ],
    }],
  });
})();
