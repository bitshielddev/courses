// Lesson 6: the real numbers. ℝ arrives: evaluating real division fails, and Lean can still prove
// facts about one. The course's rule, run on ℚ and prove on ℝ, and the end of Part 1.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'real-numbers',
    category: parts[1],
    title: 'The numbers the maths is about',
    summary: 'The number line has points that no fraction reaches, and the real numbers are all of its points. Evaluate a fraction in ℚ, then use the rules of arithmetic to prove the corresponding fact in ℝ.',
    minutes: 20,
    topics: ['The real numbers', 'noncomputable', 'norm_num on ℝ', 'Run on ℚ, prove on ℝ', 'What Float is for'],
    sections: [
      {
        title: 'Points that are not fractions',
        body: [
          'Lesson 3 introduced three kinds of number by what each one allows: ℕ for counting, ℤ for owing and ℚ for sharing. It pictured them as the rungs of a ladder, and said a fourth rung was waiting for this lesson. Lessons 4 and 5 proved claims on the first three, and repaired some. The fourth is the one most of mathematics is about.',
          'Picture the **number line**: a straight line with 0 marked on it and 1 marked to its right, so that every number has a place. The whole numbers are evenly spaced points. The fractions go between them, and they are packed closely. Between any two fractions there is another, for instance the one halfway:',
          { code: lean`#eval ((1 / 3 + 1 / 2) / 2 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`5 / 12` },
          'Halfway between $\\tfrac{1}{3}$ and $\\tfrac{1}{2}$ is $\\tfrac{5}{12}$. Halfway between $\\tfrac{1}{3}$ and $\\tfrac{5}{12}$ is another fraction, and so on without end. It looks as if the fractions must be every point on the line.',
          'They are not. Draw a square with sides of length 1, and lay its diagonal along the number line, starting at 0. The far end of the diagonal is a point on the line, and no fraction is at that point. Fractions come as close to it as you like. None lands on it.',
          'This course does not ask you to take a claim like that on trust, and it cannot show it yet. So treat it as a **promise**. Lesson 31 returns to the diagonal. For now, picture a point that fractions approach from either side without landing on it.',
          'The **real numbers** are all the points of the number line: the fractions, and every point between them. Their type is ℝ, typed `\\R`. They are the numbers for measuring. A length such as the diagonal of that square can be a real number even when no fraction measures it exactly. From lesson 8, the identities in this course will use “for every number” to mean every real number.',
          { table: { head: ['Type', 'Holds', 'Made for'], rows: [
            ['ℕ', '0, 1, 2, 3, and so on', 'counting'],
            ['ℤ', 'the natural numbers and their negatives', 'owing'],
            ['ℚ', 'the integers and the fractions between them', 'sharing'],
            ['ℝ', 'every point of the number line', 'measuring'],
          ] } },
          'That completes the number ladder. Each kind contains the one before it: every natural number is an integer, every integer is a fraction with 1 underneath, and every fraction is a point on the line.',
        ],
      },
      {
        title: 'Why real division will not run',
        body: [
          'Lean knows the type. Ask with `#check`, as in lesson 3:',
          { code: lean`#check (1 / 3 : ℝ)`, name: 'Scratch.lean' },
          { text: lean`1 / 3 : ℝ` },
          'Now ask for the value.',
          { code: lean`#eval (1 / 3 : ℝ)`, name: 'Scratch.lean' },
          { text: lean`error: failed to compile definition, consider marking it as 'noncomputable' because it depends on 'Real.instDivInvMonoid', which is 'noncomputable'` },
          'Read the message from its end. `Real.instDivInvMonoid` is Lean’s name for division of real numbers, and it is **noncomputable**: Lean knows what it means, and has no program that carries it out. `#eval` works by turning an expression into a program and running it. With no program for the division, there is nothing to run. The advice in the first half of the message is for people writing definitions, and you can ignore it.',
          'A computer can store a fraction exactly as two integers. A decimal expansion can describe more points on the line, but it can go on forever. There is no finite decimal display that gives the exact value of every real number. For a fraction you want to evaluate, choose ℚ. After trying the error above, remove that line before checking the next example.',
          { aside: ['Without a division, `#eval` gets a little further, and still not to a number:', { code: lean`#eval (2 : ℝ) + 2`, name: 'Scratch.lean' }, { text: lean`Real.ofCauchy (sorry /- 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, ... -/)` }, 'The comment lists the start of an endless sequence of fractions. That is how Mathlib builds a real number underneath: out of fractions that close in on it. The `sorry` stands where the whole sequence would have to go, which no output can show. It is a glimpse of the machinery, and not a result you can use.'] },
        ],
      },
      {
        title: 'Facts about real numbers can still be proved',
        body: [
          'If Lean cannot compute $\\tfrac{1}{3}$ as a real number, can it say anything about it? Take lesson 4’s first claim and change one letter, so that ℚ becomes ℝ.',
          { code: lean`example : (1 / 3 + 1 / 6 : ℝ) = 1 / 2 := by
  norm_num`, name: 'Scratch.lean' },
          'Lean says nothing. The claim is proved.',
          'Lean can check the arithmetic by rules. `norm_num` does not turn $\\tfrac{1}{3}$ into digits. It uses rules: how to put two fractions over a common denominator, how to add them, how to cancel. Those rules hold for real numbers exactly as they hold for rationals, and Lean checks every use of them. Showing that two real numbers are equal never needs either one printed.',
          'Everything lesson 4 said about `norm_num` carries over to ℝ.',
          { code: lean`example : (2 : ℝ) / 3 < 7 / 10 := by
  norm_num

example : (1 / 3 : ℝ) ≠ 3 / 10 := by
  norm_num

example : (7 : ℝ) / 2 * 2 = 7 := by
  norm_num`, name: 'Scratch.lean' },
          'The last one is lesson 5’s claim, which was false in ℕ and in ℤ. In ℝ, as in ℚ, division is exact, so it is true.',
          'A false claim about real numbers is refused in the words lesson 5 read:',
          { code: lean`example : (2 : ℝ) + 2 = 5 := by
  norm_num`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
⊢ False` },
          { compare: 'Python has no type like ℝ. A `float` is an approximation, and `Fraction` is ℚ. A program can only test a claim on values it can hold, and it cannot hold most real numbers. That is one reason a claim about real numbers takes a proof.' },
        ],
      },
      {
        title: 'The rule: run on ℚ, prove on ℝ',
        body: [
          'You now have one type that can be run and another that the mathematics is about. The course uses each for what it is good at, by one rule: **run on ℚ, prove on ℝ**.',
          '**Run on ℚ.** Experiments, tables and checks of a value use `#eval` with `( … : ℚ)`. Arithmetic there is exact, and Lean can carry it out.',
          '**Prove on ℝ.** Claims are stated about real numbers, because those are the numbers a claim is meant for.',
          'The two halves fit together because every rational number is also a real number. So a result computed in ℚ tells you what to claim in ℝ. Here is the rule at work on one fact. Compute in ℚ:',
          { code: lean`#eval (1 / 2 + 1 / 3 + 1 / 7 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`41 / 42` },
          'Then state the result as a claim about real numbers, and prove it:',
          { code: lean`example : (1 / 2 + 1 / 3 + 1 / 7 : ℝ) = 41 / 42 := by
  norm_num`, name: 'Scratch.lean' },
          'That leaves `Float`, which lesson 2 set beside ℚ. It has one use in this course: **looking**. The fraction $\\tfrac{41}{42}$ is exact, and it does not show at a glance how big it is. A `Float` does, and an annotation can ask for one:',
          { code: lean`#eval (1 / 2 + 1 / 3 + 1 / 7 : Float)`, name: 'Scratch.lean' },
          { text: lean`0.976190` },
          'A little less than 1. That is a look, and a useful one. It is not evidence for anything. Lesson 2 showed a `Float` sum that printed as `0.300000` and was not three tenths, and another that printed 0 where the answer was 1. A `Float` rounds, and the display hides it.',
          { table: { head: ['Type', 'Use it to', 'Because'], rows: [
            ['ℚ', 'Run: `#eval`, tables, checking a value', 'It is exact, and Lean can compute with it.'],
            ['ℝ', 'Prove: the claims', 'It includes every point of the number line. The arithmetic rules apply even when an expression cannot run.'],
            ['`Float`', 'Look: roughly how big a number is', 'It rounds, so what it prints is never evidence.'],
          ] } },
          'ℕ and ℤ keep their place: a claim about a count still belongs in ℕ. What changes is the default. From here on, when a claim is about numbers with nothing more said, it is stated in ℝ.',
        ],
      },
      {
        title: 'Part 1, and what comes next',
        body: [
          'That is the end of Part 1. Here it is in one paragraph. You have a workbook that computes with fractions exactly (lessons 1 and 2). A number has a type, and the type decides what subtraction and division do (lesson 3). A result is something Lean prints, and a claim is something Lean checks, written with `example` and `by` and proved by `norm_num` (lesson 4). A false claim is refused with `⊢ False`, and is repaired by changing the claim or the type (lesson 5). And the numbers behind all of it are the real numbers, which you prove things about and never run (this lesson).',
          'Every claim so far has been about particular numbers: this fraction plus that one. Algebra begins when a claim is about a number that has not been chosen yet.',
          '**Part 2 adds letters.** Lesson 7 writes an expression with a letter in it, such as $2x + 3$, and treats it as a rule you can run on ℚ for any value of $x$. Lesson 8 then states a claim about every real number at once. No table of values can cover every number, and a proof can. That is where ℝ, and the rule of this lesson, start to earn their keep.',
        ],
      },
    ],
    takeaways: [
      'The real numbers, ℝ, are all the points of the number line. The length of the diagonal of a unit square is one example of a real number that is not a fraction.',
      'The number ladder is ℕ, ℤ, ℚ, ℝ: each kind of number contains the one before it.',
      'Mathlib defines division on ℝ as noncomputable, so `#eval (1 / 3 : ℝ)` fails. The same fraction in ℚ evaluates exactly.',
      '`norm_num` proves numerical facts in ℝ using the arithmetic rules for real numbers. Checking such a proof requires no decimal approximation.',
      'Run on ℚ, prove on ℝ. A `Float` is for a look at how big a number is, and is never evidence.',
    ],
    quiz: [
      {
        q: 'Why does `#eval (1 / 3 : ℝ)` fail?',
        options: [
          { t: 'Division of real numbers is noncomputable: Lean knows what it means, and has no program that carries it out.', ok: true, why: '`#eval` needs a program to run, and the message names real division as the part that has none. Facts about the number can still be proved.' },
          { t: 'One third has endless decimal places, so printing it would never finish.', why: 'Then `#eval (1 / 3 : ℚ)` would fail too, and it prints `1 / 3`. One third is a fraction, and ℚ holds it exactly. The trouble is the type ℝ, not this number.' },
          { t: 'ℝ is not part of Mathlib, so Lean does not know the type.', why: '`#check (1 / 3 : ℝ)` reports `1 / 3 : ℝ`. Lean knows the type. It cannot run it.' },
          { t: 'One third cannot be stored exactly in floating point.', why: 'That is true of a `Float`, and it is not what happened here. `#eval` on ℝ uses no floating point. It fails before any number is produced.' },
        ],
      },
      {
        q: 'You want to see the value of $\\tfrac{3}{4} - \\tfrac{2}{5}$ before you state a claim about it. Which line do you run?',
        options: [
          { t: '`#eval 3 / 4 - 2 / 5`', why: 'With no annotation the numbers are natural numbers. Both divisions round down to 0, and Lean prints `0`.' },
          { t: '`#eval (3 / 4 - 2 / 5 : ℝ)`', why: 'This asks Lean to run real division, which Mathlib defines as noncomputable.' },
          { t: '`#eval (3 / 4 - 2 / 5 : Float)`', why: 'A `Float` rounds, so this gives a look at the size of the answer and not its exact value. It is not what you would put in a claim.' },
          { t: '`#eval (3 / 4 - 2 / 5 : ℚ)`', ok: true, why: 'Run on ℚ: the arithmetic is exact, and Lean can carry it out. The result is what you then claim in ℝ.' },
        ],
      },
      {
        q: '`#eval` cannot compute `(1 / 3 + 1 / 6 : ℝ)`. Can `norm_num` prove that `(1 / 3 + 1 / 6 : ℝ) = 1 / 2`?',
        options: [
          { t: 'Yes, but only after the numbers are turned into `Float` values.', why: 'A `Float` rounds, and a rounded value proves nothing. `norm_num` works with the exact numbers, by rules.' },
          { t: 'No. What cannot be computed cannot be proved.', why: 'Computing and proving are different jobs. The lesson’s `example` in ℝ is accepted in silence.' },
          { t: 'Yes. The rules for adding fractions hold in ℝ, so Lean can check a proof using those rules.', ok: true, why: '`norm_num` never needs the value printed. It puts the fractions over a common denominator by rules that are as true in ℝ as in ℚ.' },
          { t: 'Yes, because Lean quietly proves it about ℚ and reports that.', why: 'The claim names ℝ, and the proof Lean checks is about real numbers. Nothing is swapped behind your back.' },
        ],
      },
      {
        q: 'What is a `Float` good for in this course?',
        options: [
          { t: 'A quick look at roughly how big a number is.', ok: true, why: '`0.976190` shows at a glance that $\\tfrac{41}{42}$ is a little less than 1. It is a look, and never evidence.' },
          { t: 'Stating claims, in place of ℝ.', why: 'Claims are about real numbers. A `Float` is an approximation to one, and arithmetic with it does not follow the rules a proof uses.' },
          { t: 'Evidence that two numbers are equal, when they print the same.', why: 'Two different numbers can print the same six decimal places. Lesson 2’s sum printed as `0.300000` and was not three tenths.' },
          { t: 'Exact computation, in place of ℚ.', why: 'A `Float` rounds. ℚ is the type for exact computation.' },
        ],
      },
      {
        q: 'Which list puts the four kinds of number in order, so that each contains the one before it?',
        options: [
          { t: 'ℕ, ℤ, ℝ, ℚ', why: 'ℚ does not contain ℝ: some points of the number line are not fractions. The real numbers come last.' },
          { t: 'ℤ, ℕ, ℚ, ℝ', why: 'ℕ does not contain ℤ: $-2$ is an integer and not a natural number. The natural numbers come first.' },
          { t: 'ℕ, ℤ, ℚ, ℝ', ok: true, why: 'Every natural number is an integer, every integer is a fraction, and every fraction is a point on the number line.' },
          { t: 'ℕ, ℚ, ℤ, ℝ', why: 'ℤ does not contain ℚ: a half is a fraction and not an integer. The integers come before the fractions.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-06-real-numbers', kind: 'lab', level: 'core', title: 'Run on ℚ, prove on ℝ',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('06'),
        'The file has three sections. **Again** is one repair of lesson 5’s kind: judge the claim with `norm_num`, look at its left side with `#eval`, repair the statement and prove it. **Prove** is this lesson’s rule, three times over: an `#eval` line that computes in ℚ, and under it the same fact as a claim about real numbers. **Stretch** is a claim that is true in ℝ and false in ℕ.',
        'In exercises 2 and 3 the claim is written out. In exercise 4 its right-hand side is a `sorry`: predict the result of the `#eval` line, run it, write the value into the statement, and then prove the claim.',
        'Exercise 5 has nothing to prove. In the notebook, write the course’s rule in your own words, in two or three sentences. Then compare what you wrote with this rubric.',
        { details: 'What a good statement of the rule mentions', body: [
          { steps: [
            'That computing is done in ℚ, because arithmetic there is exact and Lean can run it.',
            'That claims are stated about ℝ, because the real numbers are every point of the number line, and those are the numbers a claim is meant for.',
            'That `#eval` cannot run real division, while `norm_num` can prove a claim about the quotient by using the rules for fractions.',
            'That a `Float` shows roughly how big a number is, and is never evidence, because it rounds.',
          ] },
        ] },
        checkLab('06'),
        'You are done when the command prints the results of the three `#eval` lines and no errors, and any warning that a declaration uses `sorry` is in the Stretch section.',
        solution('06'),
      ],
      hints: [
        'Exercise 1: add an `#eval` line for the left side, in ℤ. There `6 / 4` is 1, so a half is lost before the multiplication. The sentence is about a division that loses nothing, and ℤ has no such division.',
        'Exercises 2 and 3 use the same rule for fractions in ℚ and ℝ. Try the command that checked a numerical equality in lesson 4.',
        'Exercise 4: work out the bracket first. $\\tfrac{1}{2} - \\tfrac{1}{3}$ is $\\tfrac{1}{6}$, and dividing by $\\tfrac{1}{4}$ is multiplying by 4. Write the right-hand side as Lean printed it.',
        'Exercise 6: you cannot `#eval` the left side in ℝ, so look at it in ℕ and in ℚ. In ℕ, `1 / 3` is 0. The first claim is the same statement with ℝ in place of ℕ. The second keeps ℕ, and its right-hand side is what the `#eval` in ℕ printed.',
      ],
      checks: [
        '`lake lean Lab06.lean` prints the results of the three `#eval` lines and no errors, and any `sorry` warnings are in the Stretch section.',
        'In exercise 1, `norm_num` left `⊢ False` on the claim as it was first written, before I repaired it.',
        'In exercises 2 to 4, I read the result in ℚ before I proved the claim in ℝ.',
        'I compared my statement of the rule with the rubric.',
      ],
      notes: [
        { label: 'Exercise 1: the repair', placeholder: 'What #eval printed for the left side, the repaired statement, and whether you changed the claim or the type.' },
        { label: 'Exercises 2 to 4: results in ℚ', placeholder: 'The three results Lean printed, and your prediction for exercise 4.' },
        { label: 'Exercise 5: the rule in my own words', placeholder: 'Two or three sentences: what you run and in which type, what you prove and about which type, and what a Float is for.' },
      ],
    }],
  });
})();
