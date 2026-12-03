// Lesson 4: from a result to a claim. The first proof. It introduces `example`, `by`, `norm_num`
// and `sorry`, in that order, on facts about particular numbers in ℚ, ℕ and ℤ.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'first-proof',
    category: parts[1],
    title: 'From a result to a claim',
    summary: 'So far Lean has printed results. Now you state a claim about numbers, an equation that is either true or false, and Lean checks a proof of it. One proof command does the arithmetic, and one word marks a proof you have not written yet.',
    minutes: 20,
    topics: ['A result and a claim', 'example and by', 'norm_num', 'sorry, a hole', 'Equal, less than, not equal'],
    sections: [
      {
        title: 'A result and a claim',
        body: [
          'Lessons 2 and 3 used Lean as a calculator. You typed an expression, and `#eval` printed its value. Lesson 2 began with this one:',
          { code: lean`#eval (1 / 3 + 1 / 6 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`1 / 2` },
          'That `1 / 2` is a **result**. Lean worked something out and showed it to you, and what you make of it is up to you.',
          'A **claim** is a different thing. It is a sentence that is either true or false: “one third plus one sixth equals one half”. A claim does not ask for a value. It says how things are, and it can be checked. Here is that claim in Lean, with its proof:',
          { code: lean`example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  norm_num`, name: 'Scratch.lean' },
          'Type it into `Scratch.lean`, under the `#eval` line. The next section reads it one symbol at a time. First, set the two lines side by side, because the rest of the course rests on the difference.',
          { table: { head: ['', 'The `#eval` line', 'The `example`'], rows: [
            ['You write', 'An expression: $\\tfrac{1}{3} + \\tfrac{1}{6}$', 'An equation: two expressions with `=` between them'],
            ['Lean', 'Computes the value', 'Checks a proof that the two sides are equal'],
            ['You get', 'A result to read', 'Nothing, when the proof is accepted'],
          ] } },
          'This is the cycle of lesson 1 at its smallest. **Compute**: the `#eval` line printed `1 / 2`. **Explain**: lesson 2 checked it on paper, over a common denominator.',
          { math: tex`\frac{1}{3} + \frac{1}{6} = \frac{2}{6} + \frac{1}{6} = \frac{3}{6} = \frac{1}{2}` },
          '**Prove**: the `example` states the same fact in a form Lean can check, and Lean checks it.',
          'Mathematics is made of claims. From lesson 8 on they are claims about every number at once, which no `#eval` could print. This lesson starts small, with claims about particular numbers.',
          { compare: ['A result is what `print` gives you. A claim is closer to an `assert`: it states what should be so.', { code: `from fractions import Fraction

print(Fraction(1, 3) + Fraction(1, 6))                    # 1/2: a result
assert Fraction(1, 3) + Fraction(1, 6) == Fraction(1, 2)  # a claim`, lang: 'python' }, 'The difference is in how each is checked. An `assert` runs the computation again every time the program reaches it. A Lean claim is checked once, when the file is checked, and by a proof.'] },
        ],
      },
      {
        title: 'The claim, one symbol at a time',
        body: [
          'Here is the claim again. Every piece of it has a job.',
          { code: lean`example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  norm_num`, name: 'Scratch.lean' },
          { table: { head: ['Piece', 'What it says'], rows: [
            ['`example`', 'Here is a claim for Lean to check.'],
            ['`:`', 'What follows is the claim.'],
            ['`(1 / 3 + 1 / 6 : ℚ) = 1 / 2`', 'The claim: an equation between two rational numbers.'],
            ['`:=`', 'What follows is the proof.'],
            ['`by`', 'The proof is a list of proof commands, one a line.'],
            ['`norm_num`', 'A proof command: do the arithmetic on both sides, and check that they agree.'],
          ] } },
          '`example` and `by` do no mathematics. `example` opens a claim, and `by` opens its proof. You will type both in almost every proof from here on.',
          'The work is done by `norm_num`, the first **proof command** of the course. Its name is short for “normalize numerals”. It works out the arithmetic on each side of the claim, exactly, by the rules of the type the numbers are in, and compares what it gets. It goes on a line of its own, indented by two spaces. Lean’s documentation calls a proof command a **tactic**, and you will meet that word when you read about Lean elsewhere.',
          'A claim has to say which numbers it is about, as an `#eval` line does. The annotation `( … : ℚ)` goes round one side of the equation, here the left. The two sides of an `=` must have the same type, so Lean reads the right side as a rational too. As lesson 3 showed with `(7 : ℚ) / 2`, it is also enough to annotate the first number, and the rest follow it:',
          { code: lean`example : (1 : ℚ) / 3 + 1 / 6 = 1 / 2 := by
  norm_num`, name: 'Scratch.lean' },
          'Both statements say the same thing. The one place the annotation cannot go is round the whole claim, as in `(1 / 3 + 1 / 6 = 1 / 2 : ℚ)`. That says the equation itself is a rational number, and Lean reports a type mismatch. The numbers are rationals. The claim about them is not a number.',
          { pitfall: ['Leave the annotation out, and the claim is about natural numbers, by lesson 3’s rule for a number with no annotation. Lean accepts this proof without complaint:', { code: lean`example : 1 / 3 + 1 / 6 = 1 / 2 := by
  norm_num`, name: 'Scratch.lean' }, 'It is not the fact about fractions. In ℕ each of those divisions rounds down to 0, as lesson 3 found when it ran the sum with no annotation. Here are both sides:', { code: lean`#eval [1 / 3 + 1 / 6, 1 / 2]`, name: 'Scratch.lean' }, { text: lean`[0, 0]` }, 'So the claim Lean checked comes to $0 = 0$. Lean proves the claim you wrote, in the type you wrote it in. Put the type in every claim.'] },
        ],
      },
      {
        title: 'Silence means yes',
        body: [
          'Check the file in the terminal with `lake lean Scratch.lean`. The `#eval` line prints its `1 / 2`. The `example` prints nothing at all.',
          'That silence is the answer. **When Lean says nothing about a claim, it has checked the proof and accepted it.** There is no “proof succeeded” message to look for. A claim Lean does not accept gets an error, and a red underline in VS Code. Lesson 5 is about those.',
          'You can watch the proof happen in the goal panel. Put the cursor at the end of the first line, just after `by`. The panel shows:',
          { text: lean`⊢ 1 / 3 + 1 / 6 = 1 / 2` },
          'The symbol `⊢` marks the **goal**: what is still to be proved. Before `norm_num` has run, that is the whole claim. The panel leaves the annotation out, and the numbers are still rationals.',
          'Now move the cursor to the end of the `norm_num` line. The panel says there are no goals. Nothing is left to prove, so the proof is complete.',
          { aside: '`norm_num` does not get to decide what is true. It builds a proof out of small steps, each one a use of a rule of arithmetic, and a small program at the centre of Lean, the **kernel**, checks every step. If `norm_num` had a bug and produced nonsense, the kernel would reject it. So you can trust a claim Lean has accepted without having to trust the command that proved it.' },
        ],
      },
      {
        title: 'A hole, with a warning',
        body: [
          'Sometimes you want to write a claim down before you have its proof. Lean has a word for the gap: `sorry`.',
          { code: lean`example : (1 / 2 + 1 / 4 : ℚ) = 3 / 4 := by
  sorry`, name: 'Scratch.lean' },
          { text: 'warning: declaration uses `sorry`' },
          '`sorry` stands in for a proof that is not there. Lean accepts it in place of any proof and carries on checking the rest of the file. It also gives this warning, so that the hole cannot be forgotten. A **declaration** is anything you declare to Lean, and an `example` is one. VS Code marks it with a yellow underline, and the terminal prints the file name and the line number in front of the warning.',
          'Replace `sorry` with a real proof, and the warning goes:',
          { code: lean`example : (1 / 2 + 1 / 4 : ℚ) = 3 / 4 := by
  norm_num`, name: 'Scratch.lean' },
          'Every lab from this one on works this way. The lab file arrives with its claims written out and `sorry` where the proofs should be. You replace each `sorry` with a proof, and the warnings that are left tell you how far you have to go. A lab is finished when there are none, apart from any in its Stretch section.',
          { pitfall: '`sorry` is not a proof, and a claim with a `sorry` in it has not been checked. Lean takes `sorry` for any claim at all, which is exactly why it warns. Read the warning as “not done yet”.' },
        ],
      },
      {
        title: 'What norm_num can prove',
        body: [
          '`norm_num` proves facts about **particular numbers**: claims in which every number is written out, so that settling the claim is a matter of doing the arithmetic. Equations are one kind. There are three more symbols it understands.',
          { table: { head: ['Symbol', 'Read it as', 'Type it as'], rows: [
            ['`=`', 'equals', '`=`'],
            ['`<`', 'is less than', '`<`'],
            ['`≤`', 'is less than or equal to', '`\\le` and a space'],
            ['`≠`', 'is not equal to', '`\\ne` and a space'],
          ] } },
          'Is $\\tfrac{2}{3}$ less than $\\tfrac{7}{10}$? Compute first. If it is, then taking $\\tfrac{2}{3}$ away from $\\tfrac{7}{10}$ leaves something positive.',
          { code: lean`#eval (7 / 10 - 2 / 3 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`1 / 30` },
          'It does. Over a common denominator the two fractions are $\\tfrac{20}{30}$ and $\\tfrac{21}{30}$. Now the claim, and its proof:',
          { code: lean`example : (2 : ℚ) / 3 < 7 / 10 := by
  norm_num`, name: 'Scratch.lean' },
          'The other two symbols work the same way.',
          { code: lean`example : (2 / 4 : ℚ) ≤ 1 / 2 := by
  norm_num

example : (1 / 3 : ℚ) ≠ 3 / 10 := by
  norm_num`, name: 'Scratch.lean' },
          'The first is true because $\\tfrac{2}{4}$ and $\\tfrac{1}{2}$ are equal, and “less than or equal to” allows equal. The second says that one third is not three tenths, however close they are.',
          '`norm_num` works by the rules of whichever type the claim names. Here are lesson 3’s conventions, written as claims:',
          { code: lean`example : (7 : ℕ) / 2 = 3 := by
  norm_num

example : (3 : ℕ) - 5 = 0 := by
  norm_num

example : (-7 : ℤ) / 2 = -4 := by
  norm_num`, name: 'Scratch.lean' },
          'Try each calculation on paper with the usual rules for fractions, then use the rules for the type in the statement. The second route gives the three equalities that `norm_num` proves. A proof is always about the numbers the claim names.',
          'What `norm_num` cannot do is prove a claim that is false. Nothing can. The next lesson asks Lean for $2 + 2 = 5$, and reads what it says.',
        ],
      },
    ],
    takeaways: [
      '`#eval` prints a result. An `example` states a claim, something that is either true or false, and gives its proof.',
      'A claim is written `example : claim := by`, with the proof commands under it, one a line, indented. The annotation goes round one side of the claim or on its first number.',
      'Lean says nothing when it accepts a proof. In the goal panel, `⊢` marks what is still to be proved.',
      '`sorry` is a hole, not a proof. Lean warns that the declaration uses `sorry` until you replace it.',
      '`norm_num` proves facts about particular numbers with `=`, `<`, `≤` and `≠`, by the rules of the type the claim names.',
    ],
    quiz: [
      {
        q: 'Which of these lines begins a claim, and does not ask for a result?',
        options: [
          { t: '`#check (2 / 5 + 1 / 5 : ℚ)`', why: '`#check` reports which kind of number the expression is. It asks a question about the expression and claims nothing.' },
          { t: '`#eval (3 / 5 : ℚ)`', why: 'This prints `3 / 5`, which is a result too. This expression names one number. The line asks Lean to print its value.' },
          { t: '`#eval (2 / 5 + 1 / 5 : ℚ)`', why: '`#eval` computes the value of an expression and prints it. That is a result. Nothing has been claimed about it.' },
          { t: '`example : (2 / 5 + 1 / 5 : ℚ) = 3 / 5 := by`', ok: true, why: '`example` opens a claim: an equation that is either true or false. The proof follows `by`, and Lean checks it.' },
        ],
      },
      {
        q: 'You replace a `sorry` with `norm_num` and check the file. Lean prints nothing for that `example`. What has happened?',
        options: [
          { t: 'Lean checked the proof and accepted it.', ok: true, why: 'A proof that works is silent. An error would mean the claim was not accepted, and a warning about `sorry` would mean a hole was left.' },
          { t: 'Nothing can be concluded until the goal panel is open.', why: 'The goal panel lets you watch a proof, and the check does not depend on it. `lake lean` in the terminal checks the same proof.' },
          { t: 'The claim is stored, and is checked later when another proof uses it.', why: 'The proof is checked when the file is checked, there and then. Nothing is put off.' },
          { t: 'Lean skipped the `example`, because it has no `#eval` to print.', why: 'Lean checks every line of the file. An `example` has nothing to print when its proof is accepted, and that is why there is no output.' },
        ],
      },
      {
        q: 'What does `sorry` do when it stands where a proof should be?',
        options: [
          { t: 'It tells Lean to ignore the claim, and nothing is reported.', why: 'Lean still reads the claim and reports a warning for it. Silence is reserved for a claim with an accepted proof.' },
          { t: 'It stops Lean at that line with an error, and the rest of the file is not checked.', why: 'It is a warning, not an error, and Lean checks the rest of the file. That is what makes a lab with several holes usable.' },
          { t: 'It fills the hole so that Lean can carry on, and Lean warns that the declaration uses `sorry`.', ok: true, why: 'It is a placeholder for a missing proof. The warning stays until you replace it, so a hole cannot be forgotten.' },
          { t: 'It proves the claim, as `norm_num` does, for claims that are too hard for `norm_num`.', why: '`sorry` proves nothing. Lean takes it in place of any proof at all, and warns for exactly that reason.' },
        ],
      },
      {
        kind: 'multi',
        q: 'Which of these claims can `norm_num` prove?',
        options: [
          { t: '`(2 : ℚ) / 3 < 7 / 10`', ok: true, why: 'A comparison of two particular numbers: $\\tfrac{20}{30}$ against $\\tfrac{21}{30}$.' },
          { t: '`(1 / 2 + 1 / 4 : ℚ) = 3 / 4`', ok: true, why: 'Arithmetic with particular fractions, done exactly.' },
          { t: '`(7 : ℕ) / 2 = 3`', ok: true, why: 'True by ℕ’s rule for division, and `norm_num` works by the rules of the type the claim names.' },
          { t: '`(1 / 3 : ℚ) ≠ 3 / 10`', ok: true, why: 'The two fractions differ by $\\tfrac{1}{30}$, so they are not equal.' },
          { t: '`(7 : ℚ) / 2 = 3`', why: 'In ℚ, 7 divided by 2 is $\\tfrac{7}{2}$, so this claim is false. No proof command proves a false claim.' },
        ],
      },
      {
        q: 'You want to claim, about rational numbers, that $\\tfrac{3}{4} - \\tfrac{1}{4} = \\tfrac{1}{2}$. Where does the annotation `: ℚ` go?',
        options: [
          { t: 'Nowhere. `norm_num` works out the type from the numbers.', why: 'With no annotation the numbers are natural numbers, where `3 / 4` and `1 / 4` and `1 / 2` are all 0. Lean would accept a proof, and it would be a proof that $0 - 0 = 0$.' },
          { t: 'Round the whole equation, as in `(3 / 4 - 1 / 4 = 1 / 2 : ℚ)`.', why: 'That says the equation itself is a rational number, and Lean reports a type mismatch. The numbers are rationals. The claim is not a number.' },
          { t: 'Round one side of the `=`, as in `(3 / 4 - 1 / 4 : ℚ) = 1 / 2`, or on the first number.', ok: true, why: 'The annotation names the type of the numbers. The two sides of an `=` have the same type, so the other side follows.' },
          { t: 'After `norm_num`, at the end of the proof.', why: 'The type belongs to the claim, not to the proof. `norm_num` works in whatever type the claim names.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-04-first-proof', kind: 'lab', level: 'core', title: 'Fill the first holes',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('04'),
        'This is the first lab with something to prove. Each `sorry` in the file is a hole for you to fill. `sorry` stands in for a missing proof: Lean accepts it, and reports this warning so that the hole is not forgotten.',
        { text: 'warning: declaration uses `sorry`' },
        'The file has three sections. **Again** is lesson 3’s work: two expressions, each evaluated in ℕ, ℤ and ℚ. Predict all six results, and write them in the notebook before you look at what Lean prints. **Prove** has four claims. **Stretch** asks which of two fractions is the smaller.',
        'In exercises 3 and 4 the claim is written out, and you replace `sorry` with the proof. In exercises 5 and 6 the statement has a `sorry` of its own, where the right-hand side should be. Write the value there first, and then replace the last `sorry` with the proof.',
        'If a proof gives an error, read the message. Check your spelling and indentation. If `norm_num` leaves a goal, run `#eval` on the left side in the same type and compare it with your proposed answer. Lesson 5 shows the message for a false numerical claim.',
        checkLab('04'),
        'You are done when the command prints the results of the seven `#eval` lines and no errors, and any warning that a declaration uses `sorry` is in the Stretch section.',
        solution('04'),
      ],
      hints: [
        'Exercises 1 and 2: in ℕ, division rounds down, and a subtraction that would go below zero gives 0. ℤ has negative numbers and no fractions, so its division gives a whole number too. ℚ is exact.',
        'Exercises 3 and 4 are one proof command each: the one this lesson introduced.',
        'Exercise 5: check the file, and find the result of the `#eval` line in the output. It comes after the six results of exercises 1 and 2. Exercise 6: on paper, $-9 \\div 4$ is $-2.25$. Division in ℤ gave $-4$ for `-7 / 2` in lesson 3, where paper gives $-3.5$.',
        'Exercise 7: add an `#eval` line for $\\tfrac{7}{11} - \\tfrac{5}{8}$ in ℚ. If the result is positive, $\\tfrac{5}{8}$ is the smaller and goes on the left of the `<`. Annotate the first number, as in `(5 : ℚ) / 8`.',
      ],
      checks: [
        '`lake lean Lab04.lean` prints the results of the seven `#eval` lines and no errors, and any `sorry` warnings are in the Stretch section.',
        'I wrote my six predictions for exercises 1 and 2 in the notebook before I looked at what Lean printed.',
        'I saw the warning that a declaration uses `sorry`, and saw it go when I replaced that `sorry` with a proof.',
        'In exercises 5 and 6, I wrote the right-hand side of the claim before I proved it.',
      ],
      notes: [
        { label: 'Exercises 1 and 2: predictions and results', placeholder: 'Your six predictions, then the six results Lean printed. Mark any you got wrong, and say which rule of lesson 3 explains Lean’s answer.' },
        { label: 'Exercises 5 and 6: the claims I wrote', placeholder: 'The two finished statements. For exercise 6, say how you found the value of the left side.' },
        { label: 'What Lean printed when the lab was done', placeholder: 'Paste the output of lake lean Lab04.lean.' },
      ],
    }],
  });
})();
