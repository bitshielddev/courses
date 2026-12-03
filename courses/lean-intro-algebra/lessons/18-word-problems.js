// Lesson 18: word problems. The last lesson of Part 3: find the equation in a story, solve it by
// proving both directions, and judge the answer against the story. It introduces no Lean.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'word-problems',
    category: parts[3],
    title: 'From words to an equation',
    summary: 'Equations come from somewhere. Take a problem in words, choose the unknown, write the equation, and solve it by proving both directions. Then judge the answer against the story: a correct solution of the equation is not always an acceptable answer to the problem.',
    minutes: 25,
    topics: ['Choosing the unknown', 'Words to an equation', 'Both directions', 'Judging the answer', 'The routine'],
    sections: [
      {
        title: 'From the story to a claim',
        body: [
          'Lesson 17 ended with a routine: to solve an equation, state its solutions as an `↔` and prove both directions. Every equation so far has arrived ready-made. Outside a textbook they arrive as words, and the first job is to find the equation. Here is a problem of a kind you might meet at work.',
          '**The problem.** Your team’s build service charges a fixed 20 a month, plus 3 for every hour of build time. Last month’s bill was 95. How many hours of builds were there?',
          'A story like this describes a rule, in lesson 7’s sense: put in the hours, and out comes the bill. So before any algebra, write the rule down and run it. That is the **compute** step, and it shows whether you have understood the story.',
          { code: lean`def bill (t : ℚ) : ℚ := 20 + 3 * t

#eval [bill 10, bill 20, bill 30]`, name: 'Scratch.lean' },
          { text: lean`[50, 80, 110]` },
          'The real bill, 95, lies between the bills for 20 and for 30 hours, so the answer should lie between 20 and 30. Now there is something to hold the algebra against.',
          { compare: 'You have a function and its return value, and you want the argument. A word problem asks you to run a function backwards, and algebra is the general way to do that.' },
          'Three steps turn the story into a claim.',
          '**Choose the unknown.** It is the number the question asks for. Give it a letter, and say exactly what the letter stands for, with its unit: let $t$ be the number of hours of build time last month. “Let $t$ be the builds” will not do, because $t$ has to be a number, and a reader has to know what it measures. This course keeps `h` for hypotheses, so the hours are $t$, for time.',
          '**Write the equation.** Go through the story a phrase at a time.',
          { table: { head: ['The story says', 'In symbols'], rows: [
            ['a fixed 20 a month', '$20$'],
            ['plus 3 for every hour of build time', '$+ 3t$'],
            ['last month’s bill was', '$=$'],
            ['95', '$95$'],
          ] } },
          'Together: $20 + 3t = 95$. The word “was” became the equals sign. The two sides are the same amount of money described twice, once by the price list and once by the bill.',
          '**Say what is being claimed.** Section 2 solves the equation, and the answer is 25. But the claim is more than “25”. It is lesson 17’s kind of claim: a number of hours fits the story exactly when it is 25.',
          { math: tex`20 + 3t = 95 \iff t = 25`, theorem: 'build_hours' },
          { code: lean`example (t : ℝ) : 20 + 3 * t = 95 ↔ t = 25 := by
  sorry`, name: 'Scratch.lean' },
        ],
      },
      {
        title: 'Solve it, and prove both directions',
        body: [
          'On paper first, in lesson 17’s two parts. The first is written as lesson 14 wrote a chain: start from $t$, and undo what the price list does to it.',
          { list: [
            '**Any answer is 25.** Suppose $20 + 3t = 95$. The price list multiplies $t$ by 3 and adds 20, so subtracting 20 and dividing by 3 gives $t$ back: $t = ((20 + 3t) - 20) / 3$. The bracket is the bill, 95. So $t = (95 - 20) / 3$, which is 25.',
            '**25 is an answer.** Suppose $t = 25$. Then $20 + 3t = 20 + 3 \\cdot 25$, which is 95.',
          ] },
          'In Lean the two parts are the two bullets. The first is the chain, one step a line, and the second is the check.',
          { code: lean`theorem build_hours (t : ℝ) : 20 + 3 * t = 95 ↔ t = 25 := by
  constructor
  · intro h
    calc t = ((20 + 3 * t) - 20) / 3 := by ring
      _ = (95 - 20) / 3 := by rw [h]
      _ = 25 := by norm_num
  · intro h
    rw [h]
    norm_num`, name: 'Scratch.lean' },
          { table: { head: ['On paper', 'In Lean'], rows: [
            ['There are two things to prove', '`constructor`'],
            ['Suppose $20 + 3t = 95$', '`· intro h`'],
            ['Subtracting 20 and dividing by 3 gives $t$ back', '`calc t = ((20 + 3 * t) - 20) / 3 := by ring`'],
            ['The bracket is the bill, 95', '`_ = (95 - 20) / 3 := by rw [h]`'],
            ['75 divided by 3 is 25', '`_ = 25 := by norm_num`'],
            ['Suppose $t = 25$', '`· intro h`'],
            ['Write 25 in place of $t$', '`rw [h]`'],
            ['$20 + 3 \\cdot 25$ is 95', '`norm_num`'],
          ] } },
          'Every proof command of Part 3 is in this proof but one. Lesson 15’s `linarith` would do the work of the three lines of the chain, and the rest of this lesson uses it, because you have now seen steps of this kind many times.',
          'Last, run the rule at the answer. This check uses none of the algebra:',
          { code: lean`#eval bill 25`, name: 'Scratch.lean' },
          { text: lean`95` },
          'Then answer the question that was asked, in a sentence, with its unit: **there were 25 hours of builds last month.** And 25 lies between 20 and 30, where the table said the answer would be.',
        ],
      },
      {
        title: 'Does the answer make sense?',
        body: [
          'Lean has checked the proof. It has not checked the story, and it cannot: to Lean, `t`, 20 and 3 are a letter and two numbers. Two judgements are left to you.',
          '**Is this kind of number allowed?** Here is a second problem. 175 people have to travel from their hotel to a conference, and each bus seats 50. What is the smallest number of buses the organizer can hire to give everyone a seat?',
          'Let $b$ be the number of buses. Try the equation $50b = 175$. It says there are exactly as many seats as passengers. Compute its solution, then state the claim and prove it:',
          { code: lean`#eval (175 / 50 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`7 / 2` },
          { math: tex`50b = 175 \iff b = \tfrac{7}{2}`, theorem: 'full_buses' },
          { code: lean`theorem full_buses (b : ℝ) : 50 * b = 175 ↔ b = 7 / 2 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num`, name: 'Scratch.lean' },
          'Lean accepts it, and it is a true theorem. But nobody can hire three and a half buses. The unknown in this story is a **count**, and a count is a whole number. The statement was about `(b : ℝ)`, and among the real numbers the equation has a solution. Among the whole numbers it has none:',
          { code: lean`#eval [(50 * 3 : ℚ), 50 * 4]`, name: 'Scratch.lean' },
          { text: lean`[150, 200]` },
          'Three buses seat 150 and four seat 200, and there is no whole number between 3 and 4. So no number of full buses carries exactly 175 people. What the organizer needs is four buses, with 25 seats to spare, because three would leave 25 people at the hotel.',
          'The equation tells you how much capacity 175 people use, measured in busloads. Hiring buses adds two conditions. You hire a whole number of buses, and empty seats are allowed. Four is the smallest count that gives everyone a seat.',
          { pitfall: ['Do not let Lean’s types do the rounding for you. With no annotation these are natural numbers, and lesson 3 showed what division does there:', { code: lean`#eval 175 / 50`, name: 'Scratch.lean' }, { text: lean`3` }, 'The remainder has gone without a word, and nothing on the screen says that 25 people are still at the hotel. Compute in ℚ, see the $\\tfrac{7}{2}$, and decide for yourself what the story needs.'] },
          '**Does the equation say what the story says?** Suppose you had read the build service’s price list the wrong way round: 20 for every hour, and a fixed 3. The equation would be $20t + 3 = 95$, and Lean will prove that its solutions are exactly $\\tfrac{23}{5}$, without complaint, because that is true of that equation. Substituting $\\tfrac{23}{5}$ into your own equation would pass too, since the mistake is in the equation. What catches it is a check against the story. Run the rule from section 1:',
          { code: lean`#eval bill (23 / 5)`, name: 'Scratch.lean' },
          { text: lean`169 / 5` },
          'That is not the 95 of the story. So the last step of every word problem is to read the story again with the answer in your hand.',
        ],
      },
      {
        title: 'Your turn: three problems, no skeletons',
        body: [
          'The lab gives you three stories and no skeleton: no statement to complete, and no proof with gaps. This is the routine to follow. It is the cycle of the whole course, compute, explain, prove, with a judgement at the end.',
          { steps: [
            '**Choose the unknown.** A letter, what it stands for, and its unit.',
            '**Write the equation.** A phrase at a time. Where the story describes a rule, write it as a `def` and run it at two or three values first.',
            '**Solve it on paper.** One step a line.',
            '**Prove both directions.** State the result as an `↔` about a real number: any answer is this one, and this one is an answer.',
            '**Judge the answer.** Is it a kind of number the story allows? Does it fit when you read the story again? Then answer the question in a sentence, with its unit.',
          ] },
          'Here is one more example, done briskly, of a shape the lab uses: the unknown on both sides.',
          '**The problem.** Storage plan A costs 30 a month, plus 2 for each gigabyte. Plan B costs 10 a month, plus 4 for each gigabyte. For how many gigabytes do the two plans cost the same?',
          'Let $g$ be the number of gigabytes stored in a month. Plan A costs $30 + 2g$ and plan B costs $10 + 4g$, and “cost the same” is the equals sign. Compute both at 5, 10 and 15 gigabytes. Each inner list holds plan A’s cost and then plan B’s.',
          { code: lean`#eval [[(30 + 2 * 5 : ℚ), 10 + 4 * 5], [30 + 2 * 10, 10 + 4 * 10], [30 + 2 * 15, 10 + 4 * 15]]`, name: 'Scratch.lean' },
          { text: lean`[[40, 30], [50, 50], [60, 70]]` },
          'On paper: suppose $30 + 2g = 10 + 4g$. Subtract $2g$ from both sides to get $30 = 10 + 2g$, subtract 10 to get $20 = 2g$, and divide by 2 to get $g = 10$. And 10 is an answer, because both sides are then 50.',
          { math: tex`30 + 2g = 10 + 4g \iff g = 10`, theorem: 'same_cost' },
          { code: lean`theorem same_cost (g : ℝ) : 30 + 2 * g = 10 + 4 * g ↔ g = 10 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num`, name: 'Scratch.lean' },
          'Judge it. An amount of storage can be any number that is not negative, and 10 is one. Read the story again: at 10 gigabytes plan A costs $30 + 20$ and plan B costs $10 + 40$. **The two plans cost the same at 10 gigabytes.**',
        ],
      },
      {
        title: 'What Part 4 adds: less than',
        body: [
          'That is the end of Part 3. It began with a fact you were given, `(h : x = 3)`, and one command to use it, `rw`. It added `calc` for a chain of steps, and `linarith` for the linear ones. Then it took the word “solve” apart: nothing else works, the answer works, and the two outcomes where there is no single answer to give. Lesson 17 joined the two directions with `↔`, and this lesson found the equation in a story and judged the answer against it.',
          'With Parts 1 to 3 you can take a piece of algebra the whole way: read a problem, write its equation, solve it, prove that the solution is right and is the only one, and say what it means.',
          'Now look back at two things in this lesson that did not end neatly. The bus story never said the buses were full. It said that everyone needs a seat, which is “50 times the number of buses is **at least** 175”. And the table for the storage plans says more than the question asked: below 10 gigabytes plan B is the cheaper one, which is “$10 + 4g$ is **less than** $30 + 2g$”. Neither is an equation. Real constraints seldom are: a budget is at most, a deadline is no later than, a queue must hold fewer than.',
          'After the three problems in this lab, lesson 19 takes you to the number line, using $<$ and $\\le$ to write conditions like “cheaper than” and “at most”.',
        ],
      },
    ],
    takeaways: [
      'A word problem describes a rule and tells you its output. Choose the unknown, say what it stands for with its unit, and write the equation a phrase at a time.',
      'For an equation with a unique real solution, state the result as an `↔`. One direction rules out other values and the other checks the proposed value.',
      'Lean checks the proof. It cannot check that the equation says what the story says, so read the story again with the answer in your hand.',
      'A count has to be a whole number. The calculation gives $\\tfrac{7}{2}$ busloads of passengers. The organizer needs four buses.',
      'Finish with a sentence that answers the question, with its unit.',
    ],
    quiz: [
      {
        q: 'A taxi charges a fixed 8, plus 5 for each kilometre. A ride cost 43, and the question is how far it went. With $d$ for the distance in kilometres, which equation does the story give?',
        options: [
          { t: '$8d + 5 = 43$', why: 'That charges 8 for each kilometre and a fixed 5: the two prices have changed places. Lean would prove the solutions of this equation too, and the answer would not fit the story.' },
          { t: '$8 + 5d = 43$', ok: true, why: 'The fixed 8 is paid once, the 5 is paid for each of the $d$ kilometres, and together they are the fare. Its solutions are exactly: 7.' },
          { t: '$(8 + 5)d = 43$', why: 'That charges 13 for every kilometre. The 8 is fixed: it is paid once, however long the ride.' },
          { t: '$8 + 5 + d = 43$', why: '“5 for each kilometre” is 5 times the number of kilometres, not 5 added to it.' },
        ],
      },
      {
        q: 'The taxi problem asks how far the ride went. Which is the best way to introduce the unknown?',
        options: [
          { t: 'Let $d$ be the length of the ride, in kilometres.', ok: true, why: 'It names a number, says what the number measures, and gives the unit. It is also what the question asks for.' },
          { t: 'Let $d$ be the taxi.', why: 'An unknown stands for a number. A taxi is not a number, and $5d$ would mean nothing.' },
          { t: 'Let $d$ be the fare.', why: 'The fare is known: it is 43. The unknown is the number the question asks for, which is the distance.' },
          { t: 'Let $d$ be the distance.', why: 'Nearly. Without the unit, a reader cannot tell whether $d = 7$ means 7 kilometres or 7 miles, and the price was given for each kilometre.' },
        ],
      },
      {
        q: 'A wedding has 150 guests, and each table seats 12. Someone writes $12n = 150$ for the number of tables, and proves that its solutions are exactly $\\tfrac{25}{2}$. What should you make of that answer?',
        options: [
          { t: 'The proof must contain a mistake, because the answer is not a whole number.', why: 'There is no mistake: $12 \\cdot \\tfrac{25}{2} = 150$, and no other real number works. The trouble is in what the story allows, not in the algebra.' },
          { t: 'Drop the fraction: 12 tables.', why: '12 tables seat 144, and 6 guests are left standing. Which whole number to take depends on the story, and here every guest needs a seat.' },
          { t: 'It is fine as it stands: order $\\tfrac{25}{2}$ tables.', why: 'Half a table cannot be hired. The answer to a word problem has to be something the story can use.' },
          { t: 'It solves the equation. Tables come in whole numbers and 12 tables seat only 144, so 13 are needed.', ok: true, why: 'The equation counts an exact fit. The guests need enough seats, and a table can have empty places. Thirteen tables seat 156 people, with 6 places to spare.' },
        ],
      },
      {
        q: 'In the proof of `20 + 3 * t = 95 ↔ t = 25`, which part shows that no number of hours other than 25 gives a bill of 95?',
        options: [
          { t: 'The second bullet: suppose $t = 25$, and show $20 + 3t = 95$.', why: 'That is the check: 25 hours do cost 95. It says nothing about other numbers of hours.' },
          { t: '`constructor`, which splits the statement.', why: '`constructor` only sets out the two goals. It proves neither of them.' },
          { t: 'The first bullet: suppose $20 + 3t = 95$, and show $t = 25$.', ok: true, why: 'It starts from any $t$ that fits the bill and shows that it is 25. That is “nothing else works”.' },
          { t: 'The line `#eval bill 25`, which prints 95.', why: 'That computes the bill for one value. It is a check of 25, in ℚ, and says nothing about any other value.' },
        ],
      },
      {
        q: 'In which order does this lesson do the work of a word problem?',
        options: [
          { t: 'Write the equation, choose the unknown, solve it, judge the answer, prove both directions.', why: 'An equation cannot be written before its letter has a meaning. And the judgement is made on an answer that has been proved, so the proof comes before it.' },
          { t: 'Choose the unknown, write the equation, solve it, prove both directions, judge the answer against the story.', ok: true, why: 'The unknown comes first, because the equation is written in terms of it. The judgement comes last, because it needs the answer.' },
          { t: 'Solve it, choose the unknown, write the equation, prove both directions, judge the answer.', why: 'There is nothing to solve until there is an equation, and no equation until the unknown is chosen.' },
          { t: 'Choose the unknown, write the equation, judge the answer, solve it, prove both directions.', why: 'An answer cannot be judged before it is found. The judgement comes last.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-18-word-problems', kind: 'lab', level: 'core', title: 'Three stories, start to finish',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('18'),
        'The file has two sections. **Again** is one `↔` of the kind lesson 17 proved. **Prove** is the work of this lesson, and of the whole of Part 3: three stories with nothing written for you, one story whose answer needs judging, and one explanation.',
        'For exercises 2 to 4, follow the routine of section 4. Write the unknown and what it stands for in the notebook first. If the story describes a rule, write it as a `def` in `Scratch.lean` and run it at two or three values. Then write a theorem of your own in the lab file, under the comment that marks its place, with the name the exercise gives, and prove both directions. Finish each one with a sentence in the notebook that answers the story’s question.',
        'Lean checks your proof. It does not check that your equation says what the story says, so read each story again with your answer in your hand.',
        'Exercises 5 and 6 have nothing for Lean to check. Exercise 5 is a story whose equation you can solve, and whose answer the story cannot accept. Say why, and say what you would tell the person who asked. For exercise 6, explain your solution of exercise 3 in the notebook. Then compare your explanation with the rubric. If you kept notes in lab 17, open **Read earlier observations** and compare the two goals you recorded there with the two directions of your own theorem.',
        { details: 'What a good explanation of exercise 3 mentions', body: [
          { steps: [
            'What the unknown stands for, with its unit, and the moment it is measured from.',
            'How each phrase of the story became part of the equation: the 120 GB already copied, 15 GB an hour for the first job, 25 GB an hour for the second, and “the same amount” as the equals sign.',
            'The paper steps, each with its reason.',
            'That the proof has two directions, and what each one establishes: any time at which the jobs are level is this one, and at this time they are level.',
            'A check against the story and not only against the equation: how much each job has copied at your answer.',
            'The answer as a sentence with its unit, and why the story can accept it.',
          ] },
        ] },
        checkLab('18'),
        'You are done when the file holds your theorems for exercises 2, 3 and 4, and the command prints no errors and no warning that a declaration uses `sorry`.',
        solution('18'),
      ],
      hints: [
        'Exercise 2: the unknown is the number of seats, and the invoice is the fixed charge plus 12 for each seat. Your statement has the shape `theorem seats (s : ℝ) : … ↔ s = …`, with your equation and your answer where the dots are.',
        'Exercise 3: after $t$ hours the first job has copied $120 + 15t$ GB and the second $25t$ GB. The unknown is on both sides, as it was for the lesson’s two storage plans.',
        'Exercise 4: let the first task take $a$ hours. Then the second takes $2a$ and the third takes $a + 4$, and the three add up to 24. Collect the like terms before you solve.',
        'Every proof here has the shape of lesson 17’s: `constructor`, and then a bullet for each direction, each starting with `intro h`. Exercise 5: the equation is $15 + 4p = 100$. Work out $15 + 4 \\cdot 21$ and $15 + 4 \\cdot 22$.',
      ],
      checks: [
        '`lake lean Lab18.lean` prints no errors and no `sorry` warnings, and the file holds my theorems `seats`, `catching_up` and `first_task`.',
        'For each of exercises 2 to 4, I wrote what the unknown stands for before I wrote the equation.',
        'For each of exercises 2 to 4, I read the story again with my answer, and it fitted.',
        'In exercise 5, I worked out the cost of the whole number of posters on each side of the equation’s answer.',
        'I compared my explanation of exercise 3 with the rubric.',
      ],
      notes: [
        { label: 'Exercise 2: seats', placeholder: 'What the unknown stands for, the equation, and a sentence that answers the question.' },
        { label: 'Exercise 3: catching up', placeholder: 'What the unknown stands for, the equation, and a sentence that answers the question.' },
        { label: 'Exercise 4: three tasks', placeholder: 'What the unknown stands for, the equation, and a sentence that answers the question.' },
        { label: 'Exercise 5: the posters', placeholder: 'The equation, its solution, why the story cannot accept it, the cost of the whole numbers on each side, and what you would tell the person who asked.' },
        { label: 'Exercise 6: why the answer to exercise 3 is right', placeholder: 'Five or six sentences, for someone who has not seen the problem.' },
      ],
    }],
  });
})();
