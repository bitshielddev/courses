// Lesson 2: exact arithmetic with fractions. It introduces the annotation `( … : ℚ)`, and uses
// `Float` only as the thing ℚ is compared with. No `#check` and no ℕ or ℤ: those are lesson 3.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'exact-fractions',
    category: parts[1],
    title: 'A calculator that never rounds',
    summary: 'Add, subtract, multiply and divide fractions in Lean, and get exact answers. See what floating point does to the same sums, learn where the brackets go, and pick up the habit every lab uses: predict, then run.',
    minutes: 20,
    topics: ['Rational numbers', 'The annotation', 'Float against ℚ', 'Order of operations', 'Predict, then run'],
    sections: [
      {
        title: 'A sum of two fractions',
        body: [
          'Lesson 1 left you with a workbook, and one line in `Scratch.lean`: `#eval 2 + 2`. That was arithmetic with whole numbers. This lesson is about fractions, and about the thing a calculator usually gets wrong with them, which is rounding.',
          'Replace the last line of `Scratch.lean` with this one, and put the cursor on it.',
          { code: lean`#eval (1 / 3 + 1 / 6 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`1 / 2` },
          'A third and a sixth make a half, and Lean says so with a fraction, not with 0.5 or with 0.4999. You can check it on paper, over a common denominator:',
          { math: tex`\frac{1}{3} + \frac{1}{6} = \frac{2}{6} + \frac{1}{6} = \frac{3}{6} = \frac{1}{2}` },
          'The new piece of Lean is `( … : ℚ)`. ℚ is the mathematician’s letter for the **rational numbers**: the numbers that can be written as a fraction, a whole number over a whole number that is not zero. The Q is for quotient. Inside the brackets, write the expression, a colon and ℚ. This course calls it an **annotation**. It tells Lean which kind of number the expression is made of, and you can read the line aloud as “evaluate a third plus a sixth, as rational numbers”.',
          { tip: 'To type ℚ in VS Code, type `\\Q` and then a space. Hover over any symbol in a Lean file, and the editor tells you how to type it.' },
          'An answer in ℚ always comes back in lowest terms, and a whole number comes back with no denominator.',
          { code: lean`#eval (6 / 4 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`3 / 2` },
          { code: lean`#eval (4 / 2 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`2` },
          'Lean prints a fraction with a space on each side of the stroke, and this course types them that way too. Nothing is rounded at any stage, however awkward the denominators become.',
          'The annotation is not decoration. Leave it out, and Lean reads `1 / 3 + 1 / 6` as a different kind of number and prints a different answer. Lesson 3 is about what happens then. Until that lesson, every fraction you compute carries its `: ℚ`.',
          { compare: ['Python has the same numbers in its standard library, as `fractions.Fraction`:', { code: `from fractions import Fraction

print(Fraction(1, 3) + Fraction(1, 6))   # 1/2
print(Fraction(6, 4))                    # 3/2`, lang: 'python' }, 'The annotation looks like a type hint, as in `x: Fraction`. Python ignores a hint when it runs. Lean acts on the annotation: it decides which arithmetic is done.'] },
        ],
      },
      {
        title: 'The same sum with a decimal point',
        body: [
          'One tenth and two tenths make three tenths. In ℚ:',
          { code: lean`#eval (1 / 10 + 2 / 10 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`3 / 10` },
          'Now write the same sum the way most programs would, with decimal points and no annotation.',
          { code: lean`#eval 0.1 + 0.2`, name: 'Scratch.lean' },
          { text: lean`0.300000` },
          'A number with a decimal point and no annotation is a `Float`: the 64-bit floating-point number of nearly every programming language. The answer looks right. Take 0.3 away from it, and what is left looks like nothing:',
          { code: lean`#eval 0.1 + 0.2 - 0.3`, name: 'Scratch.lean' },
          { text: lean`0.000000` },
          'It is not nothing. Lean prints a `Float` to six decimal places, and the error is further along than that. Multiply by $10^{16}$, which is written `1e16` as it is in Python, and the error comes into view.',
          { code: lean`#eval (0.1 + 0.2 - 0.3) * 1e16`, name: 'Scratch.lean' },
          { text: lean`0.555112` },
          'So in floating point, 0.1 + 0.2 is not 0.3. The difference is small enough for the six-place display to hide it. An annotation works on decimals as well. With `: ℚ`, Lean reads `0.1` as exactly one tenth, and what is left after the subtraction is exactly zero.',
          { code: lean`#eval (0.1 + 0.2 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`3 / 10` },
          { code: lean`#eval ((0.1 + 0.2 - 0.3) * 1e16 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`0` },
          'An error in the seventeenth decimal place may not seem worth a lesson. But rounding does not stay small. A `Float` holds about 16 significant digits, so adding 1 to $10^{16}$ changes nothing, and taking $10^{16}$ away again leaves 0 where the answer is 1.',
          { code: lean`#eval 1e16 + 1 - 1e16`, name: 'Scratch.lean' },
          { text: lean`0.000000` },
          { code: lean`#eval (1e16 + 1 - 1e16 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`1` },
          'An answer of 0 where the truth is 1, printed with no warning. That is why this course computes in ℚ. What a `Float` prints is never evidence.',
          { aside: 'Why floats round. A `Float` stores a number as 53 binary digits and an exponent. One tenth has no finite binary expansion, just as one third has no finite decimal one, so `0.1` is stored as the nearest number that fits, which is slightly more than one tenth. A rational is stored as two whole numbers, a numerator and a denominator, and they grow as large as they need to. The price is speed: exact arithmetic slows down as the numbers grow. In this course that price is always worth paying.' },
          { compare: ['Python’s floats are the same 64-bit numbers. Python prints more digits, so there the error shows:', { code: `print(0.1 + 0.2)         # 0.30000000000000004
print(1e16 + 1 - 1e16)   # 0.0`, lang: 'python' }, 'Lean’s `Float` makes exactly the same errors. It only prints fewer digits.'] },
        ],
      },
      {
        title: 'Brackets, minus signs and the order of operations',
        body: [
          'Lean reads an expression the way Python does, and the way you were taught at school. Powers come first, then multiplying and dividing, then adding and subtracting. Read a chain of multiplications and divisions from left to right. Do the same for additions and subtractions. Brackets tell Lean which piece to work out first.',
          { code: lean`#eval (1 + 2 * 3 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`7` },
          { code: lean`#eval ((1 + 2) * 3 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`9` },
          'Fractions need more care, because the bar of a fraction on paper does two jobs. It divides, and it groups: everything above the bar is worked out before the division, and so is everything below it. Lean’s `/` only divides. So a bar with a sum above it or below it turns into brackets.',
          { math: tex`\frac{1 + 2}{3 + 4}` },
          { code: lean`#eval ((1 + 2) / (3 + 4) : ℚ)`, name: 'Scratch.lean' },
          { text: lean`3 / 7` },
          { pitfall: ['Leave the brackets out, and the division is done first, on the two numbers beside the stroke:', { code: lean`#eval (1 + 2 / 3 + 4 : ℚ)`, name: 'Scratch.lean' }, { text: lean`17 / 3` }, 'That is $1 + \\tfrac{2}{3} + 4$. Lean gave no warning, because it is a perfectly good expression. It is not the one you meant.'] },
          'Left to right matters when two divisions stand side by side, or a division and a multiplication.',
          { table: { head: ['You type', 'Lean reads it as', 'Result'], rows: [
            ['`1 / 2 + 1 / 3`', '$\\tfrac{1}{2} + \\tfrac{1}{3}$', '`5 / 6`'],
            ['`1 / 2 / 3`', '$(1 \\div 2) \\div 3$', '`1 / 6`'],
            ['`1 / 2 * 3`', '$(1 \\div 2) \\times 3$', '`3 / 2`'],
            ['`1 / (2 * 3)`', '$1 \\div (2 \\times 3)$', '`1 / 6`'],
          ] } },
          'The third row is the one that catches people: `1 / 2 * 3` is three halves, and not a sixth. To put a product under the stroke, bracket it, as in the fourth row.',
          'Negative numbers need nothing new. A subtraction can go below zero, and a minus sign can start an expression.',
          { code: lean`#eval (1 / 4 - 1 / 3 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`-1 / 12` },
          { code: lean`#eval (-1 / 2 + 1 / 3 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`-1 / 6` },
          'Lean prints a negative fraction with its sign in front: `-1 / 12` is the number $-\\tfrac{1}{12}$. Where a minus sign follows another operation, put the negative number in brackets, as you would on paper. Taking away a negative number adds it:',
          { code: lean`#eval (1 / 2 - (-1 / 3) : ℚ)`, name: 'Scratch.lean' },
          { text: lean`5 / 6` },
          'Powers are written with `^`, where Python has `**`. They are done before anything else, and that includes a minus sign in front.',
          { code: lean`#eval (-3^2 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`-9` },
          { code: lean`#eval ((-3)^2 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`9` },
          'The first line squares 3 and then makes the result negative. The second squares −3. Python reads `-3 ** 2` in the same way.',
        ],
      },
      {
        title: 'Predict, then run',
        body: [
          'One habit will carry you through the labs of this course: **predict, then run**. Before you put the cursor on an `#eval` line, write down what you expect it to print. Then look. If the two agree, you have confirmed that you read the expression as Lean does. If they differ, you have found something worth knowing, and you find out why before you go on.',
          'The habit matters because Lean cannot tell what you meant. The pitfall in the last section printed `17 / 3` without complaint. Only a prediction of `3 / 7`, written down first, turns that answer into a surprise.',
          'Try it now. Decide what this line prints before you read on.',
          { code: lean`#eval (1 / 2 + 1 / 2 * 3 : ℚ)`, name: 'Scratch.lean' },
          'There are three tempting readings.',
          { table: { head: ['Reading', 'On paper', 'Value'], rows: [
            ['Add the halves first, then multiply', '$(\\tfrac{1}{2} + \\tfrac{1}{2}) \\times 3$', '3'],
            ['Put the product under the second stroke', '$\\tfrac{1}{2} + \\tfrac{1}{2 \\times 3}$', '$\\tfrac{2}{3}$'],
            ['Divide and multiply first, from left to right', '$\\tfrac{1}{2} + (\\tfrac{1}{2} \\times 3)$', '2'],
          ] } },
          'Lean prints:',
          { text: lean`2` },
          'The third reading is Lean’s. Dividing and multiplying come before adding, so `1 / 2 * 3` is worked out first, from left to right: a half, times 3, is three halves. Then a half and three halves make 2. The other two readings are honest expressions as well, and each needs brackets to say it.',
          { code: lean`#eval ((1 / 2 + 1 / 2) * 3 : ℚ)`, name: 'Scratch.lean' },
          { text: lean`3` },
          { code: lean`#eval (1 / 2 + 1 / (2 * 3) : ℚ)`, name: 'Scratch.lean' },
          { text: lean`2 / 3` },
          'In later labs, use the same habit whenever you see a calculation. The notebook gives you space to put your prediction beside Lean’s result. The predictions you get wrong are the valuable ones, so write them down as they were.',
          'So far every fraction has carried its `: ℚ`. Lesson 3 asks what Lean does when the annotation is missing, or names another kind of number, and it explains why a line as plain as `#eval 7 / 2` does not print what you would predict.',
        ],
      },
    ],
    takeaways: [
      '`#eval ( … : ℚ)` computes with rational numbers. The answer is exact and in lowest terms, and nothing is rounded on the way.',
      'The annotation `( … : ℚ)` says which kind of number an expression is made of, and Lean acts on it.',
      'A number with a decimal point and no annotation is a `Float`. A `Float` rounds, and Lean prints it to six decimal places, which hides the rounding.',
      'Powers first, then `*` and `/` from left to right, then `+` and `-`. A fraction bar with a sum above or below it needs brackets.',
      'Predict, then run. Write the prediction down before you look.',
    ],
    quiz: [
      {
        q: 'What does `#eval (1 / 4 + 1 / 4 : ℚ)` print?',
        options: [
          { t: '`2 / 8`', why: 'That adds the tops and adds the bottoms. Fractions with the same denominator add by their tops alone: a quarter and a quarter are two quarters.' },
          { t: '`2 / 4`', why: 'That is the right number, but Lean reduces a fraction to lowest terms before it prints it.' },
          { t: '`1 / 2`', ok: true, why: 'Two quarters are a half, and an answer in ℚ always comes back in lowest terms.' },
          { t: '`0.500000`', why: 'That is how a `Float` would be printed. With `: ℚ` the numbers are rationals, and the answer is a fraction.' },
        ],
      },
      {
        q: 'Which of these two lines computes its answer exactly?',
        code: lean`#eval 0.1 + 0.2

#eval (0.1 + 0.2 : ℚ)`,
        options: [
          { t: 'Both: they print the same number.', why: '`0.300000` and `3 / 10` look like the same number, but the first is a rounded display of a value that is not 0.3. Subtract 0.3 and multiply by `1e16`: the first line leaves `0.555112`, and the second leaves `0`.' },
          { t: 'Neither: a decimal such as 0.1 can never be stored exactly.', why: 'It cannot be stored exactly as a `Float`. As a rational it is 1 over 10, two whole numbers, and that is exact.' },
          { t: 'Only the first.', why: 'The first line is a `Float` sum. It prints `0.300000`, which looks exact, but the value behind it is slightly more than 0.3.' },
          { t: 'Only the second.', ok: true, why: 'With `: ℚ`, Lean reads 0.1 and 0.2 as exactly one tenth and two tenths, and prints `3 / 10`. The first line is floating-point arithmetic, which rounds.' },
        ],
      },
      {
        q: 'You want the fraction with $1 + 2$ above the bar and $3 + 4$ below it. Which line computes it?',
        options: [
          { t: '`#eval ((1 + 2) / (3 + 4) : ℚ)`', ok: true, why: 'A fraction bar groups what is above it and what is below it. Lean’s `/` does not, so each sum needs its brackets. The line prints `3 / 7`.' },
          { t: '`#eval ((1 + 2) / 3 + 4 : ℚ)`', why: 'The top is grouped and the bottom is not. This divides 3 by 3 and then adds 4, and it prints `5`.' },
          { t: '`#eval (1 + 2 / 3 + 4 : ℚ)`', why: 'Division comes before addition, so this is $1 + \\tfrac{2}{3} + 4$, and it prints `17 / 3`.' },
          { t: '`#eval (1 + 2 / (3 + 4) : ℚ)`', why: 'The bottom is grouped and the top is not. This is $1 + \\tfrac{2}{7}$, and it prints `9 / 7`.' },
        ],
      },
      {
        q: 'What does the annotation change in `#eval (0.1 + 0.2 : ℚ)`, compared with `#eval 0.1 + 0.2`?',
        options: [
          { t: 'It rounds the answer to the nearest simple fraction.', why: 'Nothing in ℚ is rounded. Three tenths is the exact sum of one tenth and two tenths.' },
          { t: 'Only the display: the sum is computed in floating point, and the result is then shown as a fraction.', why: 'Then the rounding error would still be there, turned into a fraction. In ℚ, what is left after subtracting 0.3 is exactly `0`, so the error was never made.' },
          { t: 'Nothing that Lean acts on. Like a type hint in Python, it is a note for the reader.', why: 'Lean acts on it. The two lines print different things, `3 / 10` and `0.300000`, and they behave differently once 0.3 is subtracted.' },
          { t: 'The kind of number the whole calculation is done with: rationals, which are exact, in place of floating-point numbers.', ok: true, why: 'The annotation is read before anything is computed. 0.1 becomes one tenth, the sum is done in ℚ, and the line prints `3 / 10`.' },
        ],
      },
      {
        kind: 'multi',
        q: 'Which of these statements about `Float` and ℚ are true? Select all that apply.',
        options: [
          { t: 'A `Float` holds about 16 significant digits, so it can lose a whole 1 beside a number as large as `1e16`.', ok: true, why: '`1e16 + 1 - 1e16` prints `0.000000` as a `Float`, and `1` in ℚ.' },
          { t: 'Lean prints a `Float` to six decimal places, so a printed `0.000000` need not be zero.', ok: true, why: '`0.1 + 0.2 - 0.3` prints `0.000000`, and multiplying it by `1e16` shows `0.555112`.' },
          { t: 'ℚ begins to round once the denominators get large.', why: 'It never rounds. Large denominators make exact arithmetic slower, not less exact.' },
          { t: 'Arithmetic in ℚ is exact: no step rounds.', ok: true, why: 'A rational is kept as two whole numbers, which grow as large as they need to.' },
          { t: 'In `Float`, `0.1 + 0.2` is exactly 0.3.', why: 'It is slightly more than 0.3. The six-place display hides the difference.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-02-exact-fractions', kind: 'lab', level: 'core', title: 'Predict, then run',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('02'),
        'The file has two sections, and nothing in it needs proving. **Again** is one line of the kind lesson 1 ran. **Compute** is four exercises in exact arithmetic, and then one question to answer in words.',
        'In exercises 2 to 5, predict before you run. Write what you expect each line to print in the notebook. Then put the cursor on the line, or check the file, and write Lean’s answer beside your own. Exercises 4 and 5 have two lines each. In exercise 5 the first line is floating-point arithmetic, and for that one you predict only whether it prints zero.',
        'Exercise 6 has nothing to run. In the notebook, write one sentence on why this course computes in ℚ and not in `Float`, and point to one line as your evidence. Then compare your sentence with this rubric.',
        { details: 'What a good answer to exercise 6 mentions', body: [
          { steps: [
            'That arithmetic in ℚ is exact, and arithmetic in `Float` rounds.',
            'That the rounding is hidden: Lean prints a `Float` to six decimal places, so a wrong answer can look right.',
            'One line as evidence, with what it printed in each kind of number: exercise 5, or a line from section 2 of the lesson.',
          ] },
        ] },
        checkLab('02'),
        'You are done when the command prints the results of the seven `#eval` lines, and no errors or warnings.',
        solution('02'),
      ],
      hints: [
        'Exercises 2 and 3: put the fractions over a common denominator, 6 in exercise 2 and 12 in exercise 3. The answer to exercise 3 is below zero.',
        'Exercise 4, first line: multiplying and dividing come before adding, from left to right, so `3 / 4 * 2` is worked out first, and it is three quarters times 2. Second line: the brackets are worked out first, and then there is one division.',
        'Exercise 5: in ℚ, seven tenths and one tenth are exactly eight tenths, so the bracket is 0. In floating point, none of 0.7, 0.1 and 0.8 is stored exactly.',
      ],
      checks: [
        '`lake lean Lab02.lean` prints the results of the seven `#eval` lines, and no errors or warnings.',
        'I wrote my predictions for exercises 2 to 5 in the notebook before I looked at what Lean printed.',
        'For each prediction that was wrong, I worked out which rule I had misread.',
        'I compared my sentence for exercise 6 with the rubric.',
      ],
      notes: [
        { label: 'Exercise 1: one line', placeholder: 'What the goal panel showed for the line, and the first thing lake lean printed.' },
        { label: 'Exercises 2 to 5: predictions and results', placeholder: 'For each line, your prediction and then what Lean printed. Mark the ones you got wrong, and say which rule explains Lean’s answer.' },
        { label: 'Exercise 6: why ℚ and not Float', placeholder: 'One sentence, and one line of evidence with what it printed in each kind of number.' },
      ],
    }],
  });
})();
