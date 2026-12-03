// Lesson 17: if and only if. Lesson 16 left one equation with two theorems; this lesson states
// them as one, with ↔, and proves it with constructor, intro and a bullet for each direction.
// The mathematics is lesson 16's. The Lean is new.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'if-and-only-if',
    category: parts[3],
    title: 'If and only if',
    summary: 'Lesson 16 left one equation with two theorems. If and only if joins them into one statement, which Lean writes with a double arrow. One command splits it into its two directions, another names what each direction supposes, and a bullet keeps the two proofs apart.',
    minutes: 25,
    topics: ['If and only if', 'constructor', 'intro', 'Bullets', 'One direction only'],
    sections: [
      {
        title: 'Both directions in one statement',
        body: [
          'Lesson 16 ended with two theorems about one equation. If $2x + 3 = 11$ then $x = 4$: nothing else works. If $x = 4$ then $2x + 3 = 11$: 4 works. This lesson joins them. The mathematics is lesson 16’s. What is new is one symbol, and the two commands that prove a statement containing it.',
          'Mathematics joins the pair with the phrase **if and only if**, and writes it as a double arrow:',
          { math: tex`2x + 3 = 11 \iff x = 4`, theorem: 'solutions_exactly_four' },
          'The statement claims both directions at once: the left side gives the right, and the right side gives the left. Said another way: for each real number $x$, the two sides are true together or false together. No $x$ makes one true and the other false.',
          'That second reading is one you can compute. Lesson 14 tabulated the left side of the equation, which is lesson 7’s rule `cost`, at five values of $x$:',
          { code: lean`def cost (x : ℚ) : ℚ := 2 * x + 3

#eval [cost 3, cost (7 / 2), cost 4, cost (9 / 2), cost 5]`, name: 'Scratch.lean' },
          { text: lean`[9, 10, 11, 12, 13]` },
          'Ask two questions of each value. Is $2x + 3$ equal to 11? Is $x$ equal to 4?',
          { table: { head: ['$x$', '$2x + 3$', 'Is $2x + 3 = 11$?', 'Is $x = 4$?'], rows: [
            ['3', '9', 'No', 'No'],
            ['$\\tfrac{7}{2}$', '10', 'No', 'No'],
            ['4', '11', 'Yes', 'Yes'],
            ['$\\tfrac{9}{2}$', '12', 'No', 'No'],
            ['5', '13', 'No', 'No'],
          ] } },
          'The two answers agree in every row. That is evidence for the claim, from five numbers. The claim is about every real number, so it needs a proof.',
          { compare: ['The same experiment in Python compares two booleans with `==`:', { code: `print(all((2 * x + 3 == 11) == (x == 4) for x in range(-100, 101)))`, lang: 'python' }, 'It prints `True`: the two conditions agreed at each of the 201 integers tried. Like any test, it says nothing about the numbers it did not try.'] },
          'Lean writes “if and only if” as `↔`. Type `\\iff` and then a space, and VS Code puts the symbol in its place. Here is the statement, with a hole where the proof will go:',
          { code: lean`example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  sorry`, name: 'Scratch.lean' },
          'Read it aloud: for any real number $x$, $2x + 3 = 11$ if and only if $x = 4$. This time there is no hypothesis in brackets before the colon. Both equations come after it, because neither is simply given: each is supposed in one direction and proved in the other.',
        ],
      },
      {
        title: 'Two goals, and a name for what each supposes',
        body: [
          'An `↔` makes two claims, so its proof has two parts. The command that splits it is `constructor`. Put it where the `sorry` was:',
          { code: lean`example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor`, name: 'Scratch.lean' },
          'The proof is not finished, so Lean marks it as an error for now. Put the cursor at the end of the `constructor` line and read the goal panel.',
          { text: lean`case mp
x : ℝ
⊢ 2 * x + 3 = 11 → x = 4

case mpr
x : ℝ
⊢ x = 4 → 2 * x + 3 = 11` },
          'Three things in this display are new.',
          { list: [
            '**Two goals.** Each has a `⊢` line of its own, and both must be proved before the theorem is.',
            '**An arrow.** `→` reads “implies”, or “if … then”. The first goal says: if $2x + 3 = 11$, then $x = 4$. The second says: if $x = 4$, then $2x + 3 = 11$. They are lesson 16’s two claims.',
            '**Two labels.** `mp` and `mpr` are Lean’s names for the two directions of an `↔`: `mp` is left to right, and `mpr` is right to left. You never have to type them.',
          ] },
          'Take the first goal. It is an “if … then”, and on paper you prove one of those with the word “suppose”: suppose $2x + 3 = 11$, and work towards $x = 4$. Lean’s word for “suppose” is `intro`. Add it under `constructor`:',
          { code: lean`example (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  intro h`, name: 'Scratch.lean' },
          { text: lean`case mp
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4

case mpr
x : ℝ
⊢ x = 4 → 2 * x + 3 = 11` },
          '`intro h` has taken the part of the first goal before the arrow, moved it above the line, and given it the name `h`. What stays on the line is the part after the arrow. The name is yours to choose, and `h` is the custom. The second goal has not changed, because a command works on the first goal in the list.',
          'Now look at the first goal: a hypothesis `h : 2 * x + 3 = 11`, and `x = 4` to show. That is exactly the state lesson 15’s proof started in, and `linarith` finishes it. So a hypothesis in brackets before the colon, and an “if” brought in by `intro`, come to the same thing. Lesson 13’s `(h : x = 3)` was a supposition the statement had already made for you.',
          { compare: 'Proving “if A then B” is like writing a function that takes an A. `intro h` names the parameter, and the rest of the proof is the body, where you may use it.' },
        ],
      },
      {
        title: 'The whole proof, one bullet for each direction',
        body: [
          'Two goals are open, and it now matters which one a command is working on. Lean keeps them apart with a **bullet**, `·`, typed `\\.` and then a space. A bullet takes the first open goal and works on it alone. The lines indented under it must finish that goal before the next bullet starts.',
          'First the proof on paper. It has two parts, and each starts with “suppose”.',
          { list: [
            '**Left to right.** Suppose $2x + 3 = 11$. Subtract 3 from both sides: $2x = 8$. Divide both sides by 2: $x = 4$.',
            '**Right to left.** Suppose $x = 4$. Then $2x + 3 = 2 \\cdot 4 + 3$, which is 11.',
          ] },
          'Now the same proof in Lean, with one bullet for each part.',
          { code: lean`theorem solutions_exactly_four (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num`, name: 'Scratch.lean' },
          { table: { head: ['On paper', 'In Lean'], rows: [
            ['There are two things to prove', '`constructor`'],
            ['Left to right. Suppose $2x + 3 = 11$', '`· intro h`'],
            ['Subtract 3 from both sides, then divide by 2', '`linarith`'],
            ['Right to left. Suppose $x = 4$', '`· intro h`'],
            ['Write 4 in place of $x$', '`rw [h]`'],
            ['$2 \\cdot 4 + 3$ is 11', '`norm_num`'],
          ] } },
          'Step through it with the cursor, as in lesson 14. After the first `intro h` the panel shows one goal, because the bullet has set the other aside:',
          { text: lean`case mp
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4` },
          'After the second `intro h` it shows the other:',
          { text: lean`case mpr
x : ℝ
h : x = 4
⊢ 2 * x + 3 = 11` },
          'That is where lesson 16’s `four_works` began, and the same two commands finish it. So the two bullets are the two theorems you already had: the first is “nothing else works”, and the second is “4 works”. Each `h` belongs to its own bullet, which is why one name can serve for two different facts.',
          'The first bullet uses `linarith`, as lesson 15 did. When the reader should see the steps, write lesson 14’s `calc` chain there instead, indented under the bullet in the same way.',
          { pitfall: ['Leave the bullets out, and the six commands still prove the theorem, because each one works on the first open goal. But your workbook applies Mathlib’s style rules, and Lean warns:', { text: lean`warning: The following tactic starts with 2 goals and ends with 2 goals, 1 of which is not operated on.
  intro h
Please focus on the current goal, for instance using ` + '`·`' + lean` (typed as "\.").` }, '“Tactic” is Lean’s word for a proof command. The warning asks for what this section has just done: work on one goal at a time, with a bullet for each.'] },
        ],
      },
      {
        title: 'Reading it aloud, and when only one direction is true',
        body: [
          'You will hear `A ↔ B` said in several ways, which all mean the same: “A if and only if B”, “A exactly when B”, “A and B are equivalent”. In writing it is often shortened to “A iff B”, with two f’s.',
          'The phrase is two claims joined together. “A **if** B” says that B gives A. “A **only if** B” says that A gives B: A cannot be true without B. Everyday speech is careless about the difference. “You can merge if the tests pass” is usually meant in both directions, and says one.',
          'In mathematics the difference decides whether a statement is true. Take $x = 2$ and $x^2 = 4$. One direction is fine: if $x = 2$ then $x^2 = 4$, by a substitution.',
          { code: lean`theorem two_squared (x : ℝ) (h : x = 2) : x^2 = 4 := by
  rw [h]
  norm_num`, name: 'Scratch.lean' },
          'The other direction is the claim lesson 15 tested and found false: if $x^2 = 4$ then $x = 2$. There is a second number whose square is 4.',
          { code: lean`#eval [(2 : ℚ)^2, (-2)^2]`, name: 'Scratch.lean' },
          { text: lean`[4, 4]` },
          'So $x^2 = 4 \\iff x = 2$ is a false statement, although half of it is true. Ask the two questions of section 1 at $x = -2$. Is $x^2 = 4$? Yes. Is $x = 2$? No. The answers disagree, and one such number is a counterexample to the whole `↔`. Lean finds the trouble in the first bullet:',
          { code: lean`example (x : ℝ) : x^2 = 4 ↔ x = 2 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num`, name: 'Scratch.lean' },
          { text: lean`error: linarith failed to find a contradiction
case mp.h1
x : ℝ
h : x ^ 2 = 4
a✝ : x < 2
⊢ False
failed` },
          'The label on the second line begins with `mp`, so the failure is in the left-to-right goal. There the hypothesis is `h : x ^ 2 = 4` and the goal was `x = 2`, and no command gets from one to the other, because $-2$ satisfies the first and not the second. Lean has no complaint about the second bullet, which is correct. One direction that fails is enough to sink the statement.',
          'The theorem `two_squared` states the direction you can prove with the single answer 2. To describe all solutions, the right side needs the word “or” to include $-2$. Lesson 39 builds that proof.',
          { pitfall: 'On paper, do not write the double arrow between lines of working as decoration. Each one claims that the step can be climbed back up, in lesson 16’s words. Write it only where you have made sure of that.' },
        ],
      },
      {
        title: 'The solutions are exactly: 4',
        body: [
          'Go back to what the theorem says about its equation: a real number satisfies $2x + 3 = 11$ exactly when it is 4. So 4 is a solution and nothing else is. That is everything “solve the equation” asks for, in one line: **the solutions of $2x + 3 = 11$ are exactly: 4**.',
          'From here on, to solve an equation in this course is to state that line as an `↔` and prove it. The routine is the same for every equation. Take $5x - 2 = 3x + 8$. On paper: subtract $3x$ from both sides to get $2x - 2 = 8$, add 2 to get $2x = 10$, and divide by 2 to get $x = 5$. Then check, by computing both sides at 5:',
          { code: lean`#eval [(5 * 5 - 2 : ℚ), 3 * 5 + 8]`, name: 'Scratch.lean' },
          { text: lean`[23, 23]` },
          'Then the statement, and a proof with the same shape as before.',
          { math: tex`5x - 2 = 3x + 8 \iff x = 5`, theorem: 'solutions_exactly_five' },
          { code: lean`theorem solutions_exactly_five (x : ℝ) : 5 * x - 2 = 3 * x + 8 ↔ x = 5 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num`, name: 'Scratch.lean' },
          'The 5 in the statement was yours to find. Lean checks the claim, and does not solve the equation for you. Put a wrong number after the `↔` and at least one bullet will fail.',
          'Here is everything this lesson added.',
          { table: { head: ['New', 'What it does', 'How to type it'], rows: [
            ['`↔`', 'Joins two claims: each gives the other', '`\\iff`, then a space'],
            ['`constructor`', 'Splits an `↔` goal into its two directions, `mp` and `mpr`', ''],
            ['`intro h`', 'Supposes the part of the goal before `→`, and names it `h`', ''],
            ['`·`', 'Works on the first open goal alone', '`\\.`, then a space'],
          ] } },
          'In this lesson the equation was given. Lesson 18 starts from a problem in words. You choose the equation and decide whether its solution makes sense in the story.',
        ],
      },
    ],
    takeaways: [
      '$A \\iff B$, “A if and only if B”, claims both directions: A gives B, and B gives A. For each $x$ the two sides are true together or false together.',
      'Lean writes it `↔`, typed `\\iff`. `constructor` splits the goal in two: `mp`, left to right, and `mpr`, right to left.',
      '`intro h` is “suppose”. It moves the part of the goal before `→` above the line and names it `h`.',
      'Give each direction a bullet, `·`. For a solved equation one bullet is “nothing else works” and the other is “the answer works”.',
      'An `↔` with one false direction is false. $x = 2$ gives $x^2 = 4$, and not the other way round.',
      'To solve an equation is to prove “its solutions are exactly …”, as an `↔`.',
    ],
    quiz: [
      {
        q: 'The goal is `3 * x = 12 ↔ x = 4`. What does the goal panel show after `constructor`?',
        options: [
          { t: 'No goals: `constructor` proves an `↔`.', why: '`constructor` only splits the goal. Each direction still needs a proof of its own.' },
          { t: 'One goal, `x = 4`, with `h : 3 * x = 12` above the line.', why: 'That is the first goal after `intro h`. And the second direction has not gone away: it waits as a goal of its own.' },
          { t: 'Two goals: `3 * x = 12` and `x = 4`.', why: 'Neither side is claimed by itself. Each goal is an “if … then”, from one side to the other.' },
          { t: 'Two goals: `3 * x = 12 → x = 4` and `x = 4 → 3 * x = 12`.', ok: true, why: 'An `↔` is two claims, and `constructor` asks for each in turn, with the labels `mp` and `mpr`.' },
        ],
      },
      {
        q: 'This is the goal. What does `intro h` do to it?',
        code: lean`case mp
x : ℝ
⊢ 3 * x = 12 → x = 4`,
        options: [
          { t: 'It puts `h : x = 4` above the line, and leaves `⊢ 3 * x = 12`.', why: 'That would suppose the conclusion. `intro` takes the part before the arrow, which here is `3 * x = 12`.' },
          { t: 'It proves the goal.', why: '`intro` only changes how the goal is laid out. The step from `3 * x = 12` to `x = 4` still has to be made, by `linarith` or by a `calc` chain.' },
          { t: 'It puts `h : 3 * x = 12` above the line, and leaves `⊢ x = 4`.', ok: true, why: '`intro` supposes the part before the arrow and names it. What is left to show is the part after the arrow.' },
          { t: 'It writes 4 in place of `x` in the goal.', why: 'Substituting is `rw`, and `rw` needs a hypothesis such as `h : x = 4` to work from. This goal has no hypothesis yet.' },
        ],
      },
      {
        q: 'A statement is written with the answer on the left: `x = 4 ↔ 2 * x + 3 = 11`. After `constructor`, what is the first goal, `mp`?',
        options: [
          { t: '`x = 4 → 2 * x + 3 = 11`: the check, that 4 works.', ok: true, why: '`mp` is always left to right. With the answer on the left, left to right starts from the answer, so the first bullet is the check.' },
          { t: '`2 * x + 3 = 11 → x = 4`: that nothing else works.', why: 'For this statement that is right to left, so it is the second goal, `mpr`. The order of the goals follows the order of the two sides.' },
          { t: 'Whichever is easier: Lean puts the simpler goal first.', why: 'Lean does not rank goals. `mp` is left to right and `mpr` is right to left, whatever they say.' },
          { t: 'The solving direction, however the statement is written.', why: 'The labels go with the positions, not with the meanings. Swap the sides of the statement and the two goals swap too.' },
        ],
      },
      {
        q: 'Which sentence says the same as $3x = 12 \\iff x = 4$?',
        options: [
          { t: 'If $3x = 12$, then $x = 4$.', why: 'That is one direction, left to right. The `↔` also claims that $x = 4$ gives $3x = 12$.' },
          { t: '$3x = 12$ exactly when $x = 4$.', ok: true, why: '“Exactly when” claims both directions: 4 satisfies the equation, and nothing else does.' },
          { t: '$3x = 12$ and $x = 4$.', why: '“And” would claim that both hold. The `↔` claims only that they hold or fail together: at $x = 5$ both are false, and the `↔` is still true there.' },
          { t: '$3x$ is 12, so $x$ is 4.', why: '“So” asserts that $3x$ is 12, and then draws a conclusion. The `↔` does not say that either side is true. It says that each follows from the other.' },
        ],
      },
      {
        q: 'Three of these are true for every real number $x$. Which one is false?',
        options: [
          { t: '$3x = 12 \\iff x = 4$', why: 'True. $3 \\cdot 4 = 12$, and a third of 12 is 4, so nothing else works.' },
          { t: '$x + 5 = 5 \\iff x = 0$', why: 'True. $0 + 5 = 5$, and subtracting 5 from both sides of $x + 5 = 5$ leaves $x = 0$.' },
          { t: '$2x - 1 = 9 \\iff x = 5$', why: 'True. $2 \\cdot 5 - 1 = 9$, and from $2x - 1 = 9$, adding 1 and then halving gives $x = 5$.' },
          { t: '$x^2 = 25 \\iff x = 5$', ok: true, why: 'Right to left is fine: $5^2 = 25$. Left to right fails at $x = -5$, whose square is 25 as well. One false direction makes the whole statement false.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-17-if-and-only-if', kind: 'lab', level: 'core', title: 'Three equations both ways, and one statement to repair',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('17'),
        'The file has two sections. **Again** is the two directions for one equation, as lesson 16 left them: two theorems. **Prove** joins them into one `↔`, gives you two more equations to solve in full, and ends with a statement that is false as it stands.',
        'Exercises 3 to 5 take away a little more each time. In exercise 3 one line is missing. In exercise 4 the bullets are there, and empty. In exercise 5 the answer is missing from the statement as well: solve the equation on paper, replace the `sorry` after `x =` with your answer, and then write the proof. To type `·`, type `\\.` and then a space.',
        'Exercise 6 is a false statement, so do not try to prove it. Run the `#eval` line above it, find the number that breaks one direction, and rewrite the statement so that it claims only the direction that holds, with a hypothesis in brackets as in lesson 16. Then prove that.',
        checkLab('17'),
        'You are done when the command prints the two squares of exercise 6, no errors, and no warning that a declaration uses `sorry`.',
        solution('17'),
      ],
      hints: [
        'Exercise 3: put the cursor after the first `intro h`. The panel shows `h : 4 * x - 5 = 7` above the line and `x = 3` on it. That is exercise 2 again.',
        'Exercise 4: each bullet starts with `intro h`. After it, the first bullet has the equation as `h` and the answer as its goal, which is work for lesson 15’s command. The second has the answer as `h` and the equation as its goal: substitute, then do the arithmetic.',
        'Exercise 5: expand the bracket to get $3x - 3 = x + 5$, and then collect the $x$ terms on one side. Compute both sides at your answer before you type it. The proof starts with `constructor` and has the shape of exercise 4.',
        'Exercise 6: $(-3)^2$ is 9 as well, so $x^2 = 9$ does not give $x = 3$. The direction that holds starts from $x = 3$. State it as `(h : x = 3) : x^2 = 9`, and prove it the way you proved exercise 1.',
      ],
      checks: [
        '`lake lean Lab17.lean` prints `[9, 9]`, no errors and no `sorry` warnings.',
        'In exercises 3 and 4, I read the goal panel after each `intro h`, and saw the hypothesis appear above the line.',
        'In exercise 5, I solved the equation on paper and computed both sides at my answer before I typed it.',
        'In exercise 6, I found a number that makes one side of the `↔` true and the other false, and wrote it in the notebook.',
      ],
      notes: [
        { label: 'Exercise 4: the two goals', placeholder: 'The two goals the panel shows after constructor. Which one is the check, and which says that nothing else works?' },
        { label: 'Exercise 5: paper working', placeholder: 'Your working, one step a line, and then both sides of the equation at your answer.' },
        { label: 'Exercise 6: the repair', placeholder: 'The number that breaks the statement, the direction it breaks, and the statement you proved in its place.' },
      ],
    }],
  });
})();
