// Lesson 16: the other direction. Lessons 14 and 15 proved that any solution of 2x + 3 = 11 is 4.
// This lesson proves that 4 is a solution, says why each half needs the other, and meets the two
// other outcomes: an equation with no solution and an equation every number solves. It
// introduces no Lean.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'the-other-direction',
    category: parts[3],
    title: 'Checking the answer is half the proof',
    summary: 'Lesson 14 proved that any solution of 2x + 3 = 11 is 4. Now check that 4 works. Compare this equation with two other linear equations, one with no solution and one that every number solves.',
    minutes: 20,
    topics: ['The other direction', 'Why both are needed', 'No solution', 'Every number', 'Three outcomes'],
    sections: [
      {
        title: 'The other direction',
        body: [
          'Lesson 14 ended with a remark about its theorem `only_four`: it says that any solution of $2x + 3 = 11$ is 4, and it does not say that 4 is a solution. This lesson takes up that other question. Here is the theorem again, in the one line lesson 15 gave it.',
          { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  linarith`, name: 'Scratch.lean' },
          'Read the statement as a sentence: for any real number $x$, **if** $2x + 3 = 11$, **then** $x = 4$. It is about the numbers that satisfy the equation, and it says that every one of them is 4. It does not say that 4 satisfies the equation. It does not even say that some number does.',
          'You can see that 4 does:',
          { code: lean`#eval (2 * 4 + 3 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`11` },
          'But that was a separate piece of work: you put 4 in and did the arithmetic. School calls it **checking the answer**, and treats it as a guard against slips. It is more than that. It is a second claim, with the “if” and the “then” changed round: **if** $x = 4$, **then** $2x + 3 = 11$.',
          'From here on the course calls the first claim **nothing else works**, and the second **4 works**. On paper, the second is proved by a substitution and a sum.',
          { math: tex`\begin{aligned} 2x + 3 &= 2 \cdot 4 + 3 \\ &= 11 \end{aligned}`, caption: 'Checking the proposed answer x = 4.', theorem: 'four_works' },
          { steps: [
            'The given fact: 4 is written in place of $x$.',
            'Arithmetic on particular numbers.',
          ] },
          'In Lean these are the two commands of lesson 13. `rw [h]` substitutes, and `norm_num` does the arithmetic.',
          { code: lean`theorem four_works (x : ℝ) (h : x = 4) : 2 * x + 3 = 11 := by
  rw [h]
  norm_num`, name: 'Scratch.lean' },
          'Between the two commands, the goal panel shows the middle of the paper proof:',
          { text: lean`x : ℝ
h : x = 4
⊢ 2 * 4 + 3 = 11` },
          'Put the two statements side by side. The same two facts are in both, and they have changed places.',
          { table: { head: ['Claim', 'The hypothesis', 'The goal', 'In words'], rows: [
            ['Nothing else works', '`h : 2 * x + 3 = 11`', '`x = 4`', 'Any solution is 4'],
            ['4 works', '`h : x = 4`', '`2 * x + 3 = 11`', '4 is a solution'],
          ] } },
        ],
      },
      {
        title: 'Why one direction is not enough',
        body: [
          'Each claim leaves something open, and the other one closes it.',
          { table: { head: ['Claim', 'What it rules out', 'What it leaves open'], rows: [
            ['Nothing else works', 'A solution other than 4', 'That there is no solution at all'],
            ['4 works', 'That there is no solution at all', 'A solution other than 4'],
          ] } },
          'The first gap is the surprising one. How could “any solution is 4” be true if 4 were not a solution? Because a claim that starts with “if” promises nothing when its condition is never met.',
          { compare: ['Python’s `all` returns `True` for an empty list, for the same reason: no item breaks the rule.', { code: `solutions = []     # an equation that no number satisfies

print(all(x == 4 for x in solutions))   # True
print(all(x == 5 for x in solutions))   # True`, lang: 'python' }, '“Every solution is 4” is a claim of this kind. When there are no solutions it is true, and so is “every solution is 5”. Section 3 has an equation where exactly that happens.'] },
          'Paper working has the same gap. Lesson 14 set it out a line at a time:',
          { table: { head: ['Line', 'Reason'], rows: [
            ['$2x + 3 = 11$', 'Given'],
            ['$2x = 8$', 'Subtract 3 from both sides'],
            ['$x = 4$', 'Divide both sides by 2'],
          ] } },
          'Each line follows from the one above it, so the working runs **downwards**: if the top line is true of a number, then so is the bottom line. That is the first claim, and no more. For the second you have to climb back **up**. From $x = 4$, doubling both sides gives $2x = 8$, and adding 3 gives $2x + 3 = 11$. Substituting the answer into the equation makes that climb in one move.',
          'The steps above can be climbed back up because adding 3 undoes subtracting 3, and doubling undoes halving. That is a reason the check passes here. In lesson 27, clearing a fraction allows a candidate value that fails the original equation. Substituting it back exposes the extra answer.',
          'The second gap is easier to believe: that one number passes the check says nothing about the others. Section 4 has an equation where every number passes.',
        ],
      },
      {
        title: 'An equation with no solution',
        body: [
          'Here is an equation that looks like the ones you have solved: $2x + 1 = 2x + 3$. **Compute** first. Each inner list holds its two sides for one value of $x$: 0, 1, $\\tfrac{7}{2}$ and $-5$.',
          { code: lean`#eval [[(2 * 0 + 1 : ℚ), 2 * 0 + 3], [2 * 1 + 1, 2 * 1 + 3],
  [2 * (7 / 2) + 1, 2 * (7 / 2) + 3], [2 * (-5) + 1, 2 * (-5) + 3]]`, name: 'Scratch.lean' },
          { text: lean`[[1, 3], [3, 5], [8, 10], [-9, -7]]` },
          'The right side is always 2 more than the left. **Explain.** On paper, subtract $2x$ from both sides:',
          { math: tex`2x + 1 = 2x + 3 \quad\Longrightarrow\quad 1 = 3`, caption: 'A solution would make this last equality true.', theorem: 'no_solution' },
          'The $x$ has gone, and what is left is a false statement about two numbers. Read the working as section 2 did: if a number satisfied the top line, the bottom line would be true. It is not. So no number satisfies the top line, and the equation has **no solution**.',
          '**Prove.** The statement needs a way to say “this cannot happen”. Lean’s is `False`, the claim that is never true. You met it in lesson 5, where a false claim about numbers left `⊢ False` behind, and in lesson 15’s failure message, where it meant “show that this case cannot happen”. Here it is the goal you choose.',
          { code: lean`theorem no_solution (x : ℝ) (h : 2 * x + 1 = 2 * x + 3) : False := by
  linarith`, name: 'Scratch.lean' },
          'Read it as a sentence: for any real number $x$, if $2x + 1 = 2x + 3$, then `False`. A proof guarantees that whenever the hypothesis holds, the goal holds. This goal never holds. So the guarantee can be kept only if the hypothesis never holds either: **no real number satisfies the equation**.',
          'That is what the paper working found, and `linarith` proves it by the paper step. Subtracting $2x$ from both sides of `h` leaves $1 = 3$, and that contradiction is its proof of `False`.',
          { pitfall: ['Lean has not proved something false. `False` was proved **from** `h`, a supposition that turned out to be impossible. Without the hypothesis, the same command has nothing to work from:', { code: lean`example (x : ℝ) : False := by
  linarith`, name: 'Scratch.lean' }, { text: lean`error: linarith failed to find a contradiction
x : ℝ
⊢ False
failed` }, 'No command proves `False` outright. If one did, every claim could be proved, and a proof would mean nothing.'] },
          'Now the first gap of section 2 is in front of you. No number satisfies this equation, so “any solution is 4” is true of it. Lean agrees, and agrees as readily about 5:',
          { code: lean`example (x : ℝ) (h : 2 * x + 1 = 2 * x + 3) : x = 4 := by
  linarith

example (x : ℝ) (h : 2 * x + 1 = 2 * x + 3) : x = 5 := by
  linarith`, name: 'Scratch.lean' },
          'Both theorems are true, and neither 4 nor 5 is a solution. Only the check says so. Put 4 into both sides:',
          { code: lean`#eval [(2 * 4 + 1 : ℚ), 2 * 4 + 3]`, name: 'Scratch.lean' },
          { text: lean`[9, 11]` },
          '9 is not 11. Checking the answer is the half of the proof that says a solution exists.',
        ],
      },
      {
        title: 'An equation every number solves',
        body: [
          'Now the opposite case: $3x + 6 = 3(x + 2)$, at the same four values of $x$.',
          { code: lean`#eval [[(3 * 0 + 6 : ℚ), 3 * (0 + 2)], [3 * 1 + 6, 3 * (1 + 2)],
  [3 * (7 / 2) + 6, 3 * (7 / 2 + 2)], [3 * (-5) + 6, 3 * (-5 + 2)]]`, name: 'Scratch.lean' },
          { text: lean`[[6, 6], [9, 9], [33 / 2, 33 / 2], [-9, -9]]` },
          'Every row agrees. On paper, expand the bracket as in lesson 9, and then subtract $3x$ from both sides:',
          { math: tex`\begin{aligned} 3x + 6 &= 3(x + 2) \\ 3x + 6 &= 3x + 6 \\ 6 &= 6 \end{aligned}`, theorem: 'every_number' },
          'Again the $x$ has gone, and this time what is left is true, whatever $x$ was. Each of these steps can be climbed back up, so every real number satisfies the equation. Lesson 8 gave an equation like that a name: it is an **identity**. State it with no hypothesis, because nothing is supposed about $x$, and prove it with `ring`.',
          { code: lean`theorem every_number (x : ℝ) : 3 * x + 6 = 3 * (x + 2) := by
  ring`, name: 'Scratch.lean' },
          'This is the second gap of section 2. “4 works” is true of this equation, and so is “5 works”: the table above is four passed checks. A check shows that a number is a solution, and cannot show that it is the only one. Here the claim that fails is the first, “any solution is 4”:',
          { code: lean`example (x : ℝ) (h : 3 * x + 6 = 3 * (x + 2)) : x = 4 := by
  linarith`, name: 'Scratch.lean' },
          { text: lean`error: linarith failed to find a contradiction
case h1
x : ℝ
h : 3 * x + 6 = 3 * (x + 2)
a✝ : x < 4
⊢ False
failed` },
          'Read it as lesson 15 did: `linarith` could not rule out that $x$ is less than 4. The failure is correct. The table shows that 0 satisfies the equation, and 0 is not 4. So the claim is false, and no command will prove it.',
        ],
      },
      {
        title: 'Three outcomes',
        body: [
          'Solving a linear equation in one unknown ends in one of three ways, and the last line of the paper working says which.',
          { table: { head: ['The working ends in', 'Outcome', 'What you prove in Lean'], rows: [
            ['A value: $x = 4$', 'One answer', 'Two claims: `(h : 2 * x + 3 = 11) : x = 4` and `(h : x = 4) : 2 * x + 3 = 11`'],
            ['A false statement about numbers: $1 = 3$', 'No solution', '`(h : 2 * x + 1 = 2 * x + 3) : False`'],
            ['A true statement about numbers: $6 = 6$', 'Every number is a solution', '`3 * x + 6 = 3 * (x + 2)`, with no hypothesis'],
          ] } },
          'Either the $x$ survives the working, and there is one answer, or it cancels, and what is left is about numbers alone. For the equations of this part nothing else can happen. An equation with a square in it can do more: $x^2 = 4$ has two solutions, as lesson 15 found, and Part 8 takes up those equations.',
          'Only the first outcome needs both directions, and the other two have shown why. Without the check, you cannot tell one answer from none. Without the solving direction, you cannot tell one answer from many.',
          'So a solved equation is two theorems about the same equation and the same number, with the hypothesis and the goal changed round. Lesson 17 writes the pair as one statement, and proves it in one proof with two parts.',
        ],
      },
    ],
    takeaways: [
      '“Any solution is 4” and “4 is a solution” are different claims. Solving proves the first: nothing else works. Checking the answer proves the second: 4 works.',
      'The check in Lean has the answer as its hypothesis and the equation as its goal. The proof is `rw [h]`, then `norm_num`.',
      'An equation has no solution when the paper working ends in a false statement about numbers. In Lean, prove `False` from the equation: that shows nothing satisfies it. `False` with no hypothesis cannot be proved.',
      'An equation that every number solves is an identity. State it with no hypothesis and prove it with `ring`.',
      'One answer, none, or every number. It takes both directions to tell them apart.',
    ],
    quiz: [
      {
        q: 'You solve $5x - 4 = 26$ and get 6. To check, you put 6 into the left side and get 26. Which claim has the check established?',
        options: [
          { t: 'If $5x - 4 = 26$, then $x = 6$.', why: 'That is the solving direction: any solution is 6. Substituting one number says nothing about the others.' },
          { t: 'If $x = 6$, then $5x - 4 = 26$.', ok: true, why: 'Checking starts from the answer and arrives at the equation. It shows that 6 is a solution: 6 works.' },
          { t: 'Both: the check settles the equation.', why: 'The check is one direction. That no other number works is a separate claim, and it needs the working, or `linarith`.' },
          { t: 'Neither: a check is evidence, not a proof.', why: 'This check is a proof. The claim is about one number, and substituting it and doing the arithmetic is the whole argument. In Lean it is `rw [h]` and `norm_num`.' },
        ],
      },
      {
        q: 'Three equations: (A) $3x + 2 = 3x + 5$, (B) $4x - 1 = 7$, (C) $2(x + 3) = 2x + 6$. Which has one answer, which has none, and which is solved by every number?',
        options: [
          { t: 'A is solved by every number, B has one, and C has none.', why: 'The other way round. A ends in $2 = 5$, which is false, so nothing satisfies it. C ends in $6 = 6$, which is true, so everything does.' },
          { t: 'A has none, and B and C have one each: C’s answer is 0.', why: '0 is a solution of C, and so is every other number, because both sides are $2x + 6$. Passing a check shows that a number is a solution, not that it is the only one.' },
          { t: 'Each has one answer, as every linear equation does.', why: 'Only when $x$ survives the working. In A and C it cancels, and what is left is a statement about numbers alone.' },
          { t: 'A has none, B has one, and C is solved by every number.', ok: true, why: 'In A, subtracting $3x$ from both sides leaves $2 = 5$, which is false. B gives $x = 2$. In C, expanding the bracket gives $2x + 6$ on both sides, and $6 = 6$ is true whatever $x$ is.' },
        ],
      },
      {
        q: 'Lean accepts this proof. What has been proved?',
        code: lean`example (x : ℝ) (h : 4 * x + 7 = 4 * x - 2) : False := by
  linarith`,
        options: [
          { t: 'No real number satisfies $4x + 7 = 4x - 2$.', ok: true, why: 'The proof guarantees `False` whenever `h` holds. `False` never holds, so `h` never does. On paper: subtracting $4x$ from both sides leaves $7 = -2$.' },
          { t: 'The claim `False` is true.', why: '`False` is proved only under the supposition `h`. With no hypothesis nothing proves it: `linarith` reports that it failed to find a contradiction.' },
          { t: 'The equation fails for some values of $x$, and may hold for others.', why: 'The theorem covers every real number at once: `(x : ℝ)` means “for any $x$”. Whichever one you take, the equation fails.' },
          { t: 'Lean could not solve the equation.', why: 'Lean accepted the proof, so nothing failed. “There is no solution” is a result, and this is its proof.' },
        ],
      },
      {
        q: 'Which claim about the equation $3x - 5 = 16$ does this proof establish?',
        code: lean`example (x : ℝ) (h : x = 7) : 3 * x - 5 = 16 := by
  rw [h]
  norm_num`,
        options: [
          { t: 'Nothing else works: any solution is 7.', why: 'That claim has the equation as its hypothesis and `x = 7` as its goal. Here they are the other way round.' },
          { t: 'Both: 7 is the one and only solution.', why: 'One proof from one hypothesis gives one direction. The other direction needs a statement and a proof of its own.' },
          { t: '7 works: 7 is a solution.', ok: true, why: 'The hypothesis is the answer and the goal is the equation. `rw [h]` puts 7 in, and `norm_num` confirms that $3 \\cdot 7 - 5$ is 16.' },
          { t: 'The equation has no solution.', why: 'That would be a proof of `False` from the equation. This proof shows the opposite: there is a solution, and it is 7.' },
        ],
      },
      {
        kind: 'multi',
        q: 'Select every true statement about the equation $2x + 3 = 11$.',
        options: [
          { t: 'It is an identity.', why: 'An identity holds for every number. This equation holds for 4 alone: at 5 the left side is 13.' },
          { t: '4 is a solution.', ok: true, why: '$2 \\cdot 4 + 3 = 11$. This is the check.' },
          { t: 'Checking that 4 works shows that no other number does.', why: 'A check is about one number. $3x + 6 = 3(x + 2)$ passes the check at 4, and at every other number as well.' },
          { t: 'Any real number that satisfies it is 4.', ok: true, why: 'Lessons 14 and 15 proved this. It is the solving direction.' },
          { t: 'The claim “any solution is 4” does not, by itself, show that the equation has a solution.', ok: true, why: 'It is an if-claim, and says nothing about whether its condition is ever met. $2x + 1 = 2x + 3$ has no solution, and “any solution is 4” is true of that equation too.' },
          { t: 'With the equation as a hypothesis, Lean can prove `False`.', why: 'That would mean that no number satisfies the equation, and 4 does.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-16-the-other-direction', kind: 'lab', level: 'core', title: 'Check three answers, and meet the other two outcomes',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('16'),
        'The file has three sections. **Again** is one equation solved as lesson 15 solved it. **Prove** is the work of this lesson: three answers to check, an equation with no solution, and an equation every number solves. **Stretch** is a question to answer in the notebook.',
        'Exercises 1 and 2 are the two directions for one equation, $5x - 4 = 26$. Compare their statements before you prove them: the hypothesis of one is the goal of the other.',
        'In exercises 5 and 6, do the paper working first, and write its last line in the notebook. That line tells you which of the three outcomes the equation has, and so why the statement in the file is the right one to prove.',
        'Exercise 7 has nothing for Lean to check. Write the three equations it asks for, decide the outcome of each, and answer its question in the notebook.',
        checkLab('16'),
        'You are done when the command prints no errors and no warning that a declaration uses `sorry`. Exercise 7 may be left for later.',
        solution('16'),
      ],
      hints: [
        'Exercises 2 to 4: a check is the same two lines each time. `rw [h]` writes the answer in place of $x$, and `norm_num` does the arithmetic that is left.',
        'Exercise 5: $2(x + 3)$ is $2x + 6$, and subtracting $2x$ from both sides leaves $6 = 5$. The goal is `False`, so you need the command that finds a contradiction among linear facts. It is the one from lesson 15.',
        'Exercise 6: $5(x - 1) + 5$ is $5x - 5 + 5$. The statement has no hypothesis, so it claims the equation for every real number: it is an identity. Lesson 8 gave you the command that proves identities.',
        'Exercise 7: for $a = 2$ the equation is $2x = 2$, and halving both sides gives one answer. For $a = 0$ it is $0 \\cdot x = 0$. What is $0 \\cdot x$, whatever $x$ is?',
      ],
      checks: [
        '`lake lean Lab16.lean` prints no errors and no `sorry` warnings.',
        'I compared the statements of exercises 1 and 2, and can say which is “6 works” and which is “nothing else works”.',
        'In exercises 2 to 4, I did the arithmetic of each check myself before Lean did.',
        'In exercises 5 and 6, I wrote the last line of my paper working in the notebook before I proved the statement.',
      ],
      notes: [
        { label: 'Exercises 1 and 2: the two directions', placeholder: 'Which exercise proves that 6 works, and which proves that nothing else works? How do the two statements differ?' },
        { label: 'Exercises 5 and 6: where the paper working ended', placeholder: 'For each equation: the last line of your working, whether that line is true or false, and which of the three outcomes it means.' },
        { label: 'Exercise 7: the equation ax = a', placeholder: 'The equation for a = 2, for a = −3 and for a = 0, with the outcome of each. Then your answer: for which a is x = 1 the only solution?' },
      ],
    }],
  });
})();
