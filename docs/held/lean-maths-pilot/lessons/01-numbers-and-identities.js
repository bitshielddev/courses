// Part 1, lessons 1 and 2: exact arithmetic with Lean as a calculator, then identities that hold for every number.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const part = 'Part 1 · A first climb';
  const { fetchLab, checkLab, solution } = window.LEAN_MATHS;

  // Lesson 2's area model: the four pieces of a square of side a + b, and the two squares of the
  // false identity, for the three pairs whose values Lean printed (lean/Reading/L02.lean, sections
  // 1, 4 and 5).
  const areaPairs = [
    { a: 3, b: 2, left: tex`(3 + 2)^2 = 9 + 6 + 6 + 4 = 25`, right: tex`3^2 + 2^2 = 13` },
    { a: 4, b: 1, left: tex`(4 + 1)^2 = 16 + 4 + 4 + 1 = 25`, right: tex`4^2 + 1^2 = 17` },
    { a: 2.5, b: 1.5, left: tex`(\tfrac{5}{2} + \tfrac{3}{2})^2 = \tfrac{25}{4} + \tfrac{15}{4} + \tfrac{15}{4} + \tfrac{9}{4} = 16`, right: tex`(\tfrac{5}{2})^2 + (\tfrac{3}{2})^2 = \tfrac{17}{2}` },
  ];
  const gap = 6; // where the right-hand figure starts

  (window.C_LESSONS ||= []).push(
    {
      id: 'exact-arithmetic',
      category: part,
      title: 'Numbers you can trust',
      summary: 'Set up a Lean workbook with Mathlib, use it as a calculator that never rounds, and learn which kind of number you are working with. Then prove a first fact, and watch Lean refuse a false one.',
      minutes: 40,
      topics: ['Installing Lean and Mathlib', '#eval and #check', 'ℕ, ℤ, ℚ, ℝ and Float', 'example and norm_num', 'Division by zero'],
      sections: [
        {
          title: 'How this manual works',
          body: [
            'This course teaches mathematics from algebra to calculus. Every rule in it is treated as a claim with a reason, and the reasons are checked by a program, so you never have to take one on trust. The program is **Lean**, a programming language whose type checker is strict enough to check proofs, together with **Mathlib**, Lean’s library of mathematics.',
            'Each lesson moves through the same three steps.',
            { steps: [
              '**Compute.** Run examples and look at the results: values of an expression, a table, a slope. You see the pattern before it has a name.',
              '**Explain.** Say in words why the pattern holds, the way a textbook would, with every assumption said aloud.',
              '**Prove.** State the claim in Lean and prove it. Lean checks the proof for every input the claim covers, and objects at exactly the step a careless argument skips.',
            ] },
            'Here is the cycle at its smallest. Compute: ask Lean for $\\tfrac{1}{3} + \\tfrac{1}{6}$, and it prints `1 / 2`. Explain: over a common denominator,',
            { math: tex`\frac{1}{3} + \frac{1}{6} = \frac{2}{6} + \frac{1}{6} = \frac{3}{6} = \frac{1}{2}`, theorem: 'sixths' },
            'Prove: one line of Lean, which you will write later in this lesson. The name under the formula is the name of that Lean theorem. Every formula in this course that states a result is paired with the theorem that proves it.',
            'Each lesson has three tabs. **Learn** is this reading. **Questions** checks that the ideas landed, and every wrong answer explains why it is wrong. **Lean workbook** is the lab: a Lean file you download into your own project, with holes for you to fill, and a notebook on the page where you record what Lean printed and what you concluded. The notebook is saved in this browser, and later labs show your earlier notes back to you.',
            'Every lab file has three parts. Part A computes, Part B proves, and Part C is a stretch. A lab is finished when Lean prints the computed values and no errors or warnings, except `sorry` warnings in Part C if you leave the stretch for later.',
            { compare: 'You have probably used Python as a calculator, and written tests that check a function on a handful of inputs. In this course Lean does both jobs, with one difference: a proof is not a sample. A test of a claim about every number checks the numbers you thought of. A proof covers all of them, including the ones nobody tried.' },
          ],
        },
        {
          title: 'Set up the workbook',
          body: [
            'The workbook is one Lean project on your machine, used for every lab in the course. It needs disk space and a download, so check these first.',
            { table: { head: ['What', 'Size'], rows: [
              ['Mathlib’s prebuilt files, inside the project', 'about 7.3 GB'],
              ['The Lean toolchain, shared with any other project on Lean 4.36.0 (the Lean / Field Manual course uses the same one)', '3.0 GB'],
              ['A download cache in `~/.cache/mathlib`, which you may delete afterwards', 'about 0.5 GB'],
            ] } },
            'When this lesson was checked, the whole download took 79 seconds on a fast connection. Expect several minutes.',
            'Lean is installed through **elan**, a small tool that downloads whichever version of Lean a project asks for. It plays the part of `pyenv`. Lean comes with **Lake**, its build tool and package manager, which plays the part of `pip` and a virtual environment together.',
            'The supported route is VS Code with the **Lean 4** extension, which installs elan for you. Follow the official guide, then come back.',
            { link: 'https://lean-lang.org/install/', label: 'Lean · install guide' },
            'If you prefer a terminal, this installs elan on macOS or Linux. Open a new terminal afterwards, so that `lake` is on your path.',
            { shell: 'curl https://elan.lean-lang.org/elan-init.sh -sSf | sh', name: 'Terminal · install elan (macOS or Linux)' },
            'Now create the project. Run this from the folder where you keep your code.',
            { shell: 'lake +leanprover/lean4:v4.36.0 new maths_workbook math\ncd maths_workbook\ncode .', name: 'Terminal · create the workbook and open it in VS Code' },
            'The first line does all the work. `+leanprover/lean4:v4.36.0` selects Lean 4.36.0, the version these lessons were checked against. `new maths_workbook math` makes a project called `maths_workbook` from Lake’s template for mathematics. The template depends on Mathlib at the matching release, `v4.36.0`, and downloads Mathlib’s prebuilt files, so nothing has to be compiled on your machine. The last line opens the folder in VS Code.',
            { native: 'If `code .` says the command is not found, open VS Code and run **Shell Command: Install ‘code’ command in PATH** from the command palette (on macOS), or open the `maths_workbook` folder with File, Open Folder. Lake also creates a few files you will not need, such as a `MathsWorkbook` folder and a `README.md`. Leave them where they are.' },
            'Create a file called `Scratch.lean` in the `maths_workbook` folder, beside `lakefile.toml`, and type this into it:',
            { code: lean`module

public import Mathlib

public section

#eval (1 / 3 + 1 / 6 : ℚ)`, name: 'Scratch.lean' },
            'Every Lean file in this course starts with `module`, `public import Mathlib` and `public section`. Together they say that the file uses Lean’s module system, as Mathlib itself does. `public import Mathlib` loads all of Mathlib, and `public section` makes what follows visible from outside the file. Copy the lines, and stop thinking about them. If you leave out `module`, Lean still checks the file, but every check starts with this warning:',
            { text: 'warning: Scratch.lean: imports `Mathlib` from package `mathlib`, which is designed for use with the module system; consider adding `module` to the start of this file', unchecked: true },
            'The last line is the first piece of mathematics. `#eval` evaluates an expression and shows the result. Put the cursor on that line. The panel at the side, which VS Code calls the **Lean InfoView** and this course calls the **goal panel**, shows:',
            { text: lean`1 / 2` },
            { tip: 'The first time, the panel may take half a minute while Mathlib loads. If the panel is not there at all, open the command palette and run **Lean 4: Infoview: Toggle Infoview**.' },
            'You can check the same file from a terminal. Run this in the `maths_workbook` folder:',
            { shell: 'lake lean Scratch.lean', name: 'Terminal · check one file from the maths_workbook folder' },
            'It prints the same `1 / 2`. The first check takes about 30 seconds while Mathlib loads; later ones take about 6. Labs are checked this way, and what it prints is what you paste into the notebook.',
            { pitfall: ['Run `lake lean`, not plain `lean`. Plain `lean` does not know where the project keeps Mathlib, and fails at once:', { text: "Scratch.lean:1:0: error: unknown module prefix 'Mathlib'", unchecked: true }, '`lake lean` runs Lean with the project’s settings and its copy of Mathlib, exactly as VS Code does.'] },
            'The project also turns on Mathlib’s style checks, so Lean sometimes warns about layout: a line longer than 100 characters, a blank line inside a proof, or a missing space, as in `(x:ℝ)` where Mathlib writes `(x : ℝ)`. Here is the first of those. The terminal prints the file name and position in front of it.',
            { text: 'warning: This line exceeds the 100 character limit, please shorten it!\n\nNote: This linter can be disabled with `set_option linter.style.longLine false`', unchecked: true },
            'A style warning is about layout, not correctness: the mathematics was still checked. Fix the layout rather than turning the check off, because a finished lab prints no warnings outside the stretch.',
            { tip: 'Lean uses mathematical symbols, and VS Code types them for you. Type a backslash, a name and a space: `\\Q` gives ℚ, `\\R` gives ℝ, `\\N` gives ℕ and `\\Z` gives ℤ. Hover over any symbol in a file to see how to type it.' },
          ],
        },
        {
          title: 'Fractions that stay exact',
          body: [
            'ℚ is the type of the **rational numbers**: every value is a fraction, an integer divided by a nonzero integer. The `: ℚ` in the first file is a **type ascription**. It says that the numbers in the expression are rationals, and Lean then keeps them exact. Change the `#eval` line in `Scratch.lean` and try some more.',
            { code: lean`#eval (6 / 4 : ℚ)`, name: 'Scratch.lean' },
            { text: lean`3 / 2` },
            'Results always come back in lowest terms. `#eval (4 / 2 : ℚ)` shows `2`, and `#eval (2 / 3 - 3 / 4 : ℚ)` shows `-1 / 12`. Nothing is ever rounded.',
            'Now the same kind of sum written with decimal points. A number with a decimal point and no ascription is a `Float`, the 64-bit floating-point number of almost every programming language.',
            { code: lean`#eval 0.1 + 0.2`, name: 'Scratch.lean' },
            { text: lean`0.300000` },
            'That looks right. Ask whether it is right. `==` compares two values and answers `true` or `false`.',
            { code: lean`#eval 0.1 + 0.2 == 0.3`, name: 'Scratch.lean' },
            { text: lean`false` },
            'The sum is not 0.3, and the display was hiding it: Lean prints a `Float` to six decimal places. Subtract 0.3, and the error is still too small to show.',
            { code: lean`#eval 0.1 + 0.2 - 0.3`, name: 'Scratch.lean' },
            { text: lean`0.000000` },
            'The same sum in ℚ is exact, and the comparison agrees:',
            { code: lean`#eval (0.1 + 0.2 : ℚ)`, name: 'Scratch.lean' },
            { text: lean`3 / 10` },
            { code: lean`#eval (0.1 + 0.2 : ℚ) == 0.3`, name: 'Scratch.lean' },
            { text: lean`true` },
            'Rounding can also swallow a whole number. A `Float` holds about 16 significant digits, so adding 1 to $10^{16}$ changes nothing, and subtracting $10^{16}$ again leaves 0.',
            { code: lean`#eval (1e16 + 1 - 1e16 : Float)`, name: 'Scratch.lean' },
            { text: lean`0.000000` },
            { code: lean`#eval (10^16 + 1 - 10^16 : ℚ)`, name: 'Scratch.lean' },
            { text: lean`1` },
            'An answer of 0 where the truth is 1, printed with no warning. That is why this course computes in ℚ. A `Float` is fine for a quick look at something like a square root, but what it prints is never evidence.',
            { aside: 'Why floats round. A `Float` stores a number as 53 binary digits and an exponent. One tenth has no finite binary expansion, just as one third has no finite decimal one, so `0.1` is stored as the nearest number that fits, which is slightly more than one tenth. A rational is stored as two integers, a numerator and a denominator, which grow as large as they need to. The price is speed: exact arithmetic slows down as the numbers grow. In this course that price is always worth paying.' },
            { compare: ['Python’s floats are the same 64-bit numbers, and `fractions.Fraction` plays the part of ℚ. Python prints more digits, so there the error is visible:', { code: `from fractions import Fraction

print(0.1 + 0.2)                                             # 0.30000000000000004
print(0.1 + 0.2 == 0.3)                                      # False
print(Fraction(1, 10) + Fraction(2, 10) == Fraction(3, 10))  # True
print(1e16 + 1 - 1e16)                                       # 0.0`, lang: 'python' }, 'Lean’s `Float` makes exactly the same errors. It only prints fewer digits.'] },
          ],
        },
        {
          title: 'A number has a type, and the type decides the answer',
          body: [
            'Every expression in Lean has a type, and arithmetic means different things in different types. This course uses four kinds of number, each containing the one before it, with `Float` standing to one side. Call them the **number ladder**.',
            { table: { head: ['Type', 'Type it as', 'Holds', 'Long name'], rows: [
              ['ℕ', '`\\N`', 'the natural numbers 0, 1, 2, 3, …', '`Nat`'],
              ['ℤ', '`\\Z`', 'the integers …, −2, −1, 0, 1, 2, …', '`Int`'],
              ['ℚ', '`\\Q`', 'the rationals: fractions of integers', '`Rat`'],
              ['ℝ', '`\\R`', 'the real numbers: the whole number line', '`Real`'],
              ['Float', '', 'floating-point approximations', '`Float`'],
            ] } },
            '`#check` shows the type of an expression without evaluating it. Give Lean a bare number, with no ascription, and it chooses a type by itself:',
            { code: lean`#check 7`, name: 'Scratch.lean' },
            { text: lean`7 : ℕ` },
            'Read `7 : ℕ` as “7, of type ℕ”. In the same way, `#check -7` reports `-7 : ℤ` and `#check 0.5` reports `0.5 : Float`. A whole number on its own is a natural number, a negative one is an integer, and a decimal is a `Float`. These defaults matter, because the type decides what the operations do.',
            { code: lean`#eval 7 / 2`, name: 'Scratch.lean' },
            { text: lean`3` },
            'Both numbers are natural numbers, and there is no 3.5 in ℕ. So ℕ division rounds down, and the remainder is thrown away. The remainder has an operator of its own, `%`: `#eval 7 % 2` shows `1`.',
            { code: lean`#eval 3 - 5`, name: 'Scratch.lean' },
            { text: lean`0` },
            'There is no −2 in ℕ either. Every operation in Lean must return a value of its type, so ℕ subtraction stops at zero: a subtraction that would go below 0 gives 0. This is called **truncated subtraction**, and it causes most of the surprises with ℕ.',
            { code: lean`#eval (-7 : ℤ) / 2`, name: 'Scratch.lean' },
            { text: lean`-4` },
            'In ℤ, division still gives a whole number, chosen so that the remainder is never negative: $-7 = 2 \\times (-4) + 1$, and `#eval (-7 : ℤ) % 2` shows `1`. So the answer is −4, not the −3 you would get by chopping the decimal part off −3.5.',
            { code: lean`#eval (7 / 2 : ℚ)`, name: 'Scratch.lean' },
            { text: lean`7 / 2` },
            'In ℚ, division is exact.',
            { pitfall: ['An ascription applies where you write it. Here the division happens in ℕ, and only its result is turned into a rational:', { code: lean`#eval ((7 / 2 : ℕ) : ℚ)` }, { text: lean`3` }, 'Put the type on the whole expression, as in `(7 / 2 : ℚ)`, or on its first number, as in `(7 : ℚ) / 2`, and the whole calculation happens in ℚ.'] },
            { compare: ['Python’s `int` behaves like ℤ, and its `//` rounds down as Lean’s ℤ division does, as long as the divisor is positive. With a negative divisor they part company: Python rounds down, and Lean keeps the remainder from going negative.', { code: lean`#eval (7 : ℤ) / (-2)` }, { text: lean`-3` }, { code: `print(7 // 2, -7 // 2)   # 3 -4, as in Lean's ℤ
print(7 // -2)           # -4, where Lean's (7 : ℤ) / (-2) is -3
print(7 / 2)             # 3.5: Python's / switches to floats
print(3 - 5)             # -2: Python's int is ℤ, and there is no ℕ`, lang: 'python' }, 'Python has no ℕ. The nearest thing elsewhere is an unsigned integer in C, which wraps round to a huge number instead of stopping at 0. And Lean never changes type behind your back, as Python’s `/` does: if you want 7/2, you ask for ℚ.'] },
          ],
        },
        {
          title: 'The real numbers cannot be run',
          body: [
            'If ℚ is exact, why go any further? Because ℚ has gaps. No fraction squares to exactly 2, and no fraction equals π, yet both are lengths you can draw. Calculus needs a number line with no gaps at all, so that numbers closing in on a point always have a point to close in on. That number line is ℝ, the **real numbers**, and from here on the theorems in this course are about ℝ.',
            'Lean understands ℝ perfectly well as a type:',
            { code: lean`#check (1 / 3 : ℝ)`, name: 'Scratch.lean' },
            { text: lean`1 / 3 : ℝ` },
            'But it cannot compute with it:',
            { code: lean`#eval (1 / 3 : ℝ)`, name: 'Scratch.lean' },
            { text: lean`error: failed to compile definition, consider marking it as 'noncomputable' because it depends on 'Real.instDivInvMonoid', which is 'noncomputable'` },
            'Read the message from the end. `Real.instDivInvMonoid` is division of real numbers, and it is **noncomputable**: Lean knows what it means, but has no program that carries it out. A real number is an infinite object. One way to build one is as a sequence of rationals that close in on it, and no program can finish dividing one such object by another, or decide whether two of them are equal.',
            { aside: ['Without a division, `#eval` gets a little further, but not to a number you can use:', { code: lean`#eval (2 : ℝ) + 2` }, { text: lean`Real.ofCauchy (sorry /- 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, ... -/)` }, 'The comment holds the first ten terms of a sequence of rationals that closes in on the answer, and `sorry` stands where a number would be. It is a glimpse of how Mathlib builds ℝ, not a value. Lesson 4 comes back to it.'] },
            'So this course follows one rule throughout: **run on ℚ, prove on ℝ**. Experiments use ℚ, where arithmetic is exact and can be run. Theorems are stated about ℝ, the numbers the mathematics is about. Every rational is also a real number, so an experiment in ℚ is evidence about ℝ. The next section proves a first fact about real numbers, one that `#eval` cannot even compute.',
          ],
        },
        {
          title: 'From a result to a claim',
          body: [
            '`#eval` reports a value. A **claim** is something else: a statement that is either true or false. In Lean a claim is an expression too, and its type is `Prop`, short for proposition.',
            { code: lean`#check (1 / 3 + 1 / 6 : ℚ) = 1 / 2`, name: 'Scratch.lean' },
            { text: lean`1 / 3 + 1 / 6 = 1 / 2 : Prop` },
            { code: lean`#check 2 + 2 = 5`, name: 'Scratch.lean' },
            { text: lean`2 + 2 = 5 : Prop` },
            'A false claim is still a perfectly good claim. Writing it down is not proving it. Here is a proof of the first one:',
            { code: lean`example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  norm_num`, name: 'Scratch.lean' },
            'Read it piece by piece.',
            { table: { head: ['Piece', 'Meaning'], rows: [
              ['`example`', 'A claim for Lean to check, without a name.'],
              ['`:`', 'What follows is the claim.'],
              ['`(1 / 3 + 1 / 6 : ℚ) = 1 / 2`', 'The claim. The ascription says the numbers are rationals.'],
              ['`:=`', 'What follows is the proof.'],
              ['`by`', 'The proof is a list of **tactics**: commands that work on the claim until nothing is left to show.'],
              ['`norm_num`', 'A tactic that does arithmetic with numbers and checks the result. The name is short for “normalize numerals”.'],
            ] } },
            'Put the cursor at the end of the line with `by`. The goal panel shows what is left to prove:',
            { text: lean`⊢ 1 / 3 + 1 / 6 = 1 / 2` },
            'The `⊢` marks the **goal**. Move the cursor past `norm_num`, and the panel says there are no goals: the claim is proved, and Lean has checked the proof. A proof that works is silent. Checked in the terminal, the file prints nothing for it.',
            '`theorem` does the same job as `example`, and gives the result a name, so that later proofs can use it. Here is the same fact about real numbers:',
            { code: lean`theorem sixths : (1 / 3 + 1 / 6 : ℝ) = 1 / 2 := by
  norm_num`, name: 'Scratch.lean' },
            'This is the theorem the formula at the start of the lesson named, and it is about ℝ. `#eval` could not even compute $\\tfrac{1}{3}$ in ℝ, but `norm_num` does not need to run anything. It proves the claim from rules about numbers, which hold in ℝ just as in ℚ.',
            '`norm_num` also handles comparisons and powers, and it knows the rules of whichever type it is working in:',
            { code: lean`example : (2 : ℚ) / 3 < 7 / 10 := by
  norm_num

example : (2 : ℝ)^10 = 1024 := by
  norm_num

example : (7 : ℕ) / 2 = 3 := by
  norm_num`, name: 'Scratch.lean' },
            'In your files, write a power as `2^10`, with no spaces; Lean prints it back as `2 ^ 10`. The last example is true by ℕ’s rules, and `norm_num` proves it as readily as the others.',
            { aside: 'A tactic does not decide what is true. `norm_num` builds a proof out of small steps, each an instance of a rule of arithmetic, and Lean’s **kernel**, a small program at its core, checks every step. If `norm_num` had a bug and built nonsense, the kernel would reject it. That is why you can trust a proof Lean has checked without trusting the tactic that found it.' },
            { compare: '`assert Fraction(1, 3) + Fraction(1, 6) == Fraction(1, 2)` runs a computation and checks the answer, every time the test runs. A Lean proof is checked once, when the file is checked. It also works where Python has no exact arithmetic at all: `sixths` is a fact about real numbers.' },
          ],
        },
        {
          title: 'A false claim',
          body: [
            'Now ask for something false.',
            { code: lean`example : (2 : ℝ) + 2 = 5 := by
  norm_num`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
⊢ False` },
            '`norm_num` did the arithmetic, and the arithmetic turned the claim into `False`, the claim that has no proof. **When `norm_num` leaves `⊢ False`, the claim was false.** The error is Lean refusing the example, and VS Code underlines it in red. A false claim never becomes a theorem.',
            'Compare a claim `norm_num` is not built for. It works with numbers, not with letters standing for numbers, and it leaves this one as it found it:',
            { code: lean`example (a b : ℝ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  norm_num`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
a b : ℝ
⊢ (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2` },
            'The leftover goal is not `False`, so this failure means “not finished”, not “false”. The claim is true, and lesson 2 proves it with a different tactic. Read the leftover goal before you decide what a failure means.',
            'Two other tactics sound as if they should prove numeric facts, and you will meet them in other people’s Lean. `decide` asks Lean to work out whether the claim is true by computing. On this claim it gets stuck partway, and its message, which runs for several more lines, begins:',
            { code: lean`example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  decide`, name: 'Scratch.lean' },
            { text: 'error: Tactic `decide` failed to reduce\n  @decide (1 / 3 + 1 / 6 = 1 / 2) (instDecidableEqRat (1 / 3 + 1 / 6) (1 / 2))\nto `true` or `false`.' },
            '`rfl` asks whether the two sides are the same by definition, once everything is unfolded:',
            { code: lean`example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2 := by
  rfl`, name: 'Scratch.lean' },
            { text: 'error: Tactic `rfl` failed: The left-hand side\n  1 / 3 + 1 / 6\nis not definitionally equal to the right-hand side\n  1 / 2\n\n⊢ 1 / 3 + 1 / 6 = 1 / 2' },
            'Both try to settle the claim by computing inside Lean’s kernel, and the way ℚ is built does not compute well there; for ℝ there is nothing to compute at all. `norm_num` proves the fact from the rules of arithmetic instead, and works the same way in ℚ and ℝ. It is the tactic this course uses for numeric facts.',
          ],
        },
        {
          title: 'One convention to remember: dividing by zero',
          body: [
            'On paper, $1 / 0$ has no value. In Lean it has one:',
            { code: lean`#eval (1 : ℚ) / 0`, name: 'Scratch.lean' },
            { text: lean`0` },
            'Natural numbers do the same: `#eval 1 / 0` shows `0`. A `Float` follows the floating-point standard instead, and `#eval (1 : Float) / 0` shows `inf`.',
            'Why would Lean do this? Every function in Lean must return a value for every input of its type, 0 included, and Mathlib chose 0 as the value of $x / 0$. Values chosen like this, where mathematics has no answer, are called **junk values**. This one is not an accident or a bug. It is a theorem, named `div_zero`:',
            { code: lean`#check div_zero (1 : ℚ)`, name: 'Scratch.lean' },
            { text: lean`div_zero 1 : 1 / 0 = 0` },
            'Lean is not inconsistent because of this, and the reason is worth seeing. On paper, the rule that undoes a division is $\\tfrac{a}{b} \\times b = a$, and it has a condition: $b \\neq 0$. Mathlib’s version, `div_mul_cancel₀`, carries the same condition. Here it is with $a = 2$ and $b = 3$, where `(b := 3)` chooses the value of b:',
            { code: lean`#check div_mul_cancel₀ (2 : ℚ) (b := 3)`, name: 'Scratch.lean' },
            { text: lean`div_mul_cancel₀ 2 : 3 ≠ 0 → 2 / 3 * 3 = 2` },
            'Read `≠` as “is not equal to” and the arrow `→` as “implies”: if 3 ≠ 0, then $\\tfrac{2}{3} \\times 3 = 2$. Now choose $b = 0$:',
            { code: lean`#check div_mul_cancel₀ (1 : ℚ) (b := 0)`, name: 'Scratch.lean' },
            { text: lean`div_mul_cancel₀ 1 : 0 ≠ 0 → 1 / 0 * 0 = 1` },
            'The rule still applies, but only for someone who can prove `0 ≠ 0`, and nobody can. So the junk value can never be used to show that $1 = 0$. Ask `norm_num` for the rule at $b = 0$ without the condition, and you get the sign of a false claim:',
            { code: lean`example : (1 : ℚ) / 0 * 0 = 1 := by
  norm_num`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
⊢ False` },
            'The care moves out of the definition and into the theorems. A theorem whose truth depends on a divisor not being zero says so in a hypothesis, and when you divide by something that might be 0, Lean asks you for that hypothesis. Lesson 5 is the first place it asks.',
            { pitfall: 'A junk value is not an answer. `1 / 0 = 0` tells you nothing about $\\tfrac{1}{0}$ in mathematics, which stays undefined. It only tells you what Lean’s `/` returns when you go where mathematics does not.' },
            'You have now met three places where Lean gives an answer that paper mathematics would not. Start a **ledger of junk values** in the lab notebook with these three, and keep it for the whole course. Later lessons add entries as new operations arrive, square roots of negative numbers among them.',
            { table: { head: ['Expression', 'Lean gives', 'On paper', 'What protects you'], rows: [
              ['`3 - 5` in ℕ', '`0`', '−2, which is not in ℕ', 'Subtract in ℤ, or check that nothing goes below zero'],
              ['`7 / 2` in ℕ', '`3`', '3.5, which is not in ℕ', 'Divide in ℚ or ℝ'],
              ['`x / 0` in ℚ or ℝ', '`0`', 'undefined', 'Theorems that divide carry a hypothesis `≠ 0`'],
            ] } },
            { compare: 'Python raises `ZeroDivisionError` for `1 / 0`, for `1.0 / 0` and for `Fraction(1, 0)`. Lean cannot stop with an error in the middle of a claim: an expression must have a value for the claim to mean anything. So Lean gives it a value, and puts the condition on the theorems.' },
          ],
        },
      ],
      takeaways: [
        'Each lesson computes, explains, then proves. Lean checks a proof for every case the claim covers.',
        'The workbook is one Lean project. Every file starts with `module`, `public import Mathlib` and `public section`, and is checked with `lake lean File.lean` from the project folder.',
        'ℚ is exact and can be run. `Float` rounds and hides it. ℝ is what theorems are about, and cannot be run. Run on ℚ, prove on ℝ.',
        'The type decides the arithmetic: in ℕ, `7 / 2` is 3 and `3 - 5` is 0; in ℤ, `-7 / 2` is −4.',
        '`norm_num` proves numeric facts in any of these types. When it leaves `⊢ False`, the claim was false.',
        'In Lean, `x / 0 = 0`. Theorems that divide carry a hypothesis `≠ 0`, so the junk value proves nothing false.',
      ],
      quiz: [
        {
          q: 'What does `#eval 7 / 2` show?',
          options: [
            { t: '`3`', ok: true, why: 'With no ascription, 7 and 2 are natural numbers, and ℕ division rounds down and throws the remainder away.' },
            { t: '`3.5`', why: 'That is Python’s answer, because Python’s `/` switches to floats. Lean keeps the type it started with, and with no ascription that is ℕ.' },
            { t: '`7 / 2`', why: 'That is the answer in ℚ, from `#eval (7 / 2 : ℚ)`. Without an ascription the numbers are natural numbers.' },
            { t: '`4`', why: 'ℕ division does not round to the nearest whole number. It rounds down, so 3.5 becomes 3.' },
          ],
        },
        {
          q: 'What does `#eval 3 - 5` show?',
          options: [
            { t: '`0`', ok: true, why: 'The numbers are natural numbers, and ℕ subtraction stops at zero: a result below 0 becomes 0.' },
            { t: '`-2`', why: 'That is the answer in ℤ. With no ascription, 3 and 5 are natural numbers, and there is no −2 in ℕ.' },
            { t: 'An error, because the answer is not a natural number.', why: 'Lean does not raise errors for arithmetic. Every operation returns a value of its type, and for this ℕ subtraction that value is 0.' },
            { t: 'A huge number, because the subtraction wraps round.', why: 'That is what an unsigned integer does in C. Lean’s ℕ has no largest value to wrap round to; subtraction stops at 0 instead.' },
          ],
        },
        {
          q: 'You type `#check 0.5` and `#check 7`, with no ascriptions. Which types does Lean report?',
          options: [
            { t: '`Float` for `0.5` and ℕ for `7`', ok: true, why: 'A number with a decimal point defaults to `Float`, and a whole number defaults to a natural number.' },
            { t: 'ℚ for both', why: 'Lean never picks ℚ by itself. You get exact fractions only by asking, as in `(0.5 : ℚ)`.' },
            { t: 'ℝ for both, because they are real numbers', why: 'Mathematically they are, but Lean never chooses ℝ unless you write it. Its defaults are types it can compute with.' },
            { t: '`Float` for `0.5` and ℤ for `7`', why: 'A whole number with no minus sign defaults to ℕ. A negative one, such as `-7`, defaults to ℤ.' },
          ],
        },
        {
          q: 'Why does `#eval (1 / 3 : ℝ)` fail?',
          options: [
            { t: 'Division of real numbers is noncomputable: Lean knows what it means, but has no program that carries it out.', ok: true, why: 'A real number is an infinite object, and the message names real division, `Real.instDivInvMonoid`, as the part with no program. You can still prove facts about it with `norm_num`.' },
            { t: 'ℝ is not part of Mathlib, so Lean does not know the type.', why: '`#check (1 / 3 : ℝ)` works and reports `1 / 3 : ℝ`. Lean knows the type. It cannot run it.' },
            { t: 'One third has infinitely many decimal places, so printing it would never finish.', why: 'Then `#eval (1 / 3 : ℚ)` would fail too, and it shows `1 / 3`. The problem is computing the value, not printing it.' },
            { t: 'One third cannot be represented exactly in floating point.', why: '`#eval` on ℝ does not use floating point at all. It fails before any number is produced.' },
          ],
        },
        {
          q: 'You run `norm_num` on a claim about numbers, and Lean reports this. What does it tell you?',
          code: lean`error: unsolved goals
⊢ False`,
          options: [
            { t: 'The claim is false: `norm_num` did the arithmetic and was left with `False`, which has no proof.', ok: true, why: 'When the arithmetic reduces a claim to `False`, the claim was false. A true claim would have been closed, and nothing printed.' },
            { t: '`norm_num` needs more time, or a stronger tactic, to finish.', why: 'Nothing can prove `False`. A stronger tactic would fail at the same place, because the claim is false.' },
            { t: 'The claim is true, but Lean cannot check it.', why: 'Lean reduced the claim to `False`. If the claim were true, `norm_num` would have proved it, as it did for `sixths`.' },
            { t: 'The claim contains a typing mistake.', why: 'A typing mistake gives a different error, before any tactic runs. This claim was understood, computed, and found false.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these can `norm_num` prove on its own?',
          options: [
            { t: '`(1 / 3 + 1 / 6 : ℚ) = 1 / 2`', ok: true, why: 'Arithmetic with fractions, done exactly.' },
            { t: '`(2 : ℝ)^10 = 1024`', ok: true, why: 'Powers of numbers, in ℝ as in ℚ. It does not need `#eval` to work on ℝ.' },
            { t: '`(7 : ℕ) / 2 = 3`', ok: true, why: 'True by ℕ’s rules, and `norm_num` knows which type it is working in.' },
            { t: '`(2 : ℝ) + 2 = 5`', why: 'It is false. `norm_num` reduces it to `False` and stops.' },
            { t: '`(a + b)^2 = a^2 + 2 * a * b + b^2` for all real numbers a and b', why: '`norm_num` works with numbers, not letters, and leaves this goal unsolved. It is true, and lesson 2 proves it with `ring`.' },
          ],
        },
        {
          q: '`#eval (1 : ℚ) / 0` shows `0`. Why is that not a contradiction?',
          options: [
            { t: 'Lean defines x / 0 to be 0, and the rules that undo a division all need the divisor to be nonzero, so the value can never be used to prove something false.', ok: true, why: 'The rule a / b × b = a carries the condition b ≠ 0 in Mathlib, as on paper. Without the condition, `norm_num` shows the rule at b = 0 is false.' },
            { t: 'It is a contradiction, and a later version of Lean will fix it.', why: 'It is a deliberate choice, recorded as the theorem `div_zero`. Nothing false follows from it.' },
            { t: 'Lean rounds 1/0 to the nearest rational, which is 0.', why: 'There is no nearest rational to an undefined value, and ℚ arithmetic never rounds. The 0 is a convention.' },
            { t: 'It shows that 1 / 0 really is 0 in mathematics.', why: 'On paper, 1/0 is still undefined. Lean’s `/` has to return something, and 0 is its junk value.' },
          ],
        },
      ],
      challenges: [{
        id: 'lab-01-exact-arithmetic', kind: 'lab', level: 'core', title: 'Predict, compute, prove',
        prompt: [
          'Put the lab file in your `maths_workbook` folder, beside `Scratch.lean`, and open it in VS Code.',
          ...fetchLab('01'),
          'Each `sorry` in the file is a hole for you to fill. `sorry` stands in for a missing proof: Lean accepts it, and reports this warning so that the hole is not forgotten.',
          { text: 'warning: declaration uses `sorry`' },
          'The file has three parts. **Part A** computes. In exercise 2, write your prediction for every value in the notebook before you look at what Lean prints: the predictions you get wrong are the lesson. **Part B** proves four numeric facts, then repairs two claims that look true and are not. **Part C** is a stretch.',
          'In exercises 7 and 8, first replace `sorry` with `norm_num` and look at the goal it leaves. That `⊢ False` is the evidence that the claim, as written, is false. The `#eval` line above each one shows the culprit. Then change the type in the statement, and prove the repaired claim.',
          'Exercise 9 is written, not proved: put your sentences in the notebook. The notebook is also where your ledger of junk values starts.',
          checkLab('01'),
          'You are done when the command prints the results of the seven `#eval` lines and no errors, and any warning that a declaration uses `sorry` is in Part C. Part C is a stretch: leave it for later if you like.',
          solution('01'),
        ],
        hints: [
          'Exercise 2: in ℕ, division rounds down and subtraction stops at 0. In ℤ, division rounds so that the remainder is never negative. ℚ is exact. A `Float` prints six decimal places, and dividing a `Float` by 0 does not give 0.',
          'Exercises 3 to 6 are one tactic each: `norm_num`. In exercise 7, `(1 : ℕ)` makes every number in the claim a natural number, so each half is 0; change ℕ to ℚ. In exercise 8, the culprit is ℕ subtraction; change ℕ to ℤ.',
          'Exercise 10: in `3 + 5 - 5` the addition comes first, so nothing goes below zero, and the claim is true in ℕ. In `3 - 5 + 5` the subtraction comes first and stops at 0, and 0 + 5 is 5. State that one in ℤ, then add `example : (3 : ℕ) - 5 + 5 = 5` and prove it too.',
        ],
        checks: [
          '`lake lean Lab01.lean` prints the results of the seven `#eval` lines and no errors, and any `sorry` warnings are in Part C.',
          'I wrote all twenty predictions for exercise 2 in the notebook before I looked at what Lean printed.',
          'In exercises 7 and 8, `norm_num` left `⊢ False` on the claim as first written, before I changed its type.',
          'My ledger of junk values has its first three entries: ℕ subtraction, ℕ division and division by zero.',
        ],
        notes: [
          { label: 'Exercise 1: the first line', placeholder: 'Paste what the goal panel showed for the line, and what lake lean printed for it in the terminal.' },
          { label: 'Exercise 2: predictions and results', placeholder: 'For each type, your five predictions, then the list Lean printed. Mark each value you got wrong, and say in a few words why Lean was right.' },
          { label: 'Exercise 9: why ℚ and not Float', placeholder: 'One or two sentences, with one line of evidence from Part A or from the lesson.' },
          { label: 'Ledger of junk values', placeholder: 'One line per entry: the expression, what Lean gives, what it is on paper, and what protects a theorem from it. Start with ℕ subtraction, ℕ division and x / 0. Later lessons add more.' },
        ],
      }],
    },
    {
      id: 'identities',
      category: part,
      title: 'Expressions that are always equal',
      summary: 'Some equations hold for every number you could put in them. Test one on a few values, see on paper why it holds, and prove it for every real number with ring. Then catch a false one, and learn why surviving a thousand tests is not a proof.',
      minutes: 35,
      topics: ['Identities', 'For all', 'ring', 'plausible and counterexamples', 'Hypotheses and rw', 'sorry'],
      sections: [
        {
          title: 'Try numbers first',
          body: [
            'You probably learned at school that $(a + b)^2 = a^2 + 2ab + b^2$. Before trusting it, test it. This line computes both sides, left then right, for five pairs of numbers a and b, exactly, in ℚ. Each inner list is one pair of sides.',
            { code: lean`#eval [[(3 + 2 : ℚ)^2, 3^2 + 2 * 3 * 2 + 2^2],
  [(4 + 1 : ℚ)^2, 4^2 + 2 * 4 * 1 + 1^2],
  [(5 / 2 + 3 / 2 : ℚ)^2, (5 / 2)^2 + 2 * (5 / 2) * (3 / 2) + (3 / 2)^2],
  [(-3 + 5 : ℚ)^2, (-3)^2 + 2 * (-3) * 5 + 5^2],
  [(1 / 2 + (-1 / 3) : ℚ)^2, (1 / 2)^2 + 2 * (1 / 2) * (-1 / 3) + (-1 / 3)^2]]`, name: 'Scratch.lean' },
            { text: lean`[[25, 25], [25, 25], [16, 16], [4, 4], [1 / 36, 1 / 36]]` },
            'Five pairs, five agreements, including fractions and negative numbers. Is the equation proved?',
            'No. It claims something about **every** pair of numbers, and there are infinitely many. Five checks cover five pairs, and so would five thousand: a finite number of tests says nothing about the pairs nobody tried. Here is an equation that passes a thousand tests and is still false:',
            { math: tex`(x - 1)(x - 2)(x - 3)\cdots(x - 1000) = 0` },
            'It holds for $x = 1, 2, 3, \\ldots, 1000$, because each time one of the factors is zero. At $x = 1001$ every factor is at least 1, and the product is enormous. Tests drawn from 1 to 1000 would never find out.',
            'An equation that holds for every value of its variables is called an **identity**. This lesson is about telling identities apart from equations that merely survived some tests, and about proving the identities.',
            { compare: ['A test suite would check the five pairs with a loop, and Hypothesis would generate pairs at random. Either way the result is a sample.', { code: `from fractions import Fraction as F

pairs = [(F(3), F(2)), (F(4), F(1)), (F(5, 2), F(3, 2)), (F(-3), F(5)), (F(1, 2), F(-1, 3))]
for a, b in pairs:
    assert (a + b) ** 2 == a ** 2 + 2 * a * b + b ** 2`, lang: 'python' }, 'Passing tells you the equation held for those five pairs. It tells you nothing about the sixth.'] },
            { aside: 'There is a subtlety here for polynomials. A polynomial in one variable of degree n that is not zero everywhere has at most n roots, so two polynomials of degree at most n that agree at n + 1 points agree everywhere. That is why the example above needed degree 1000 to survive 1000 tests. But that rule is itself a theorem, and the tests count only because of it. The tactic in this lesson takes a more direct route: it does the algebra.' },
          ],
        },
        {
          title: 'For every a and b',
          body: [
            'Here is the identity as a Lean theorem.',
            { code: lean`theorem square_of_sum (a b : ℝ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  ring`, name: 'Scratch.lean' },
            'Read the statement first. `(a b : ℝ)` comes **before the colon**, and it means “for any real numbers a and b”. Whatever follows the colon is claimed for every choice of them. That is where “for all” lives in a Lean statement. Multiplication is `*`, as in Python, with spaces round it in Mathlib’s style, and a power is `^`.',
            'A theorem with variables works like a function: give it numbers, and you get the claim for those numbers.',
            { code: lean`#check square_of_sum 3 2`, name: 'Scratch.lean' },
            { text: lean`square_of_sum 3 2 : (3 + 2) ^ 2 = 3 ^ 2 + 2 * 3 * 2 + 2 ^ 2` },
            'That is the first pair from the table, now as a consequence of the theorem rather than a computation. The theorem also covers numbers no table in ℚ can hold, such as $\\sqrt{2}$, typed `\\sqrt`:',
            { code: lean`#check square_of_sum √2 1`, name: 'Scratch.lean' },
            { text: lean`square_of_sum (√2) 1 : (√2 + 1) ^ 2 = √2 ^ 2 + 2 * √2 * 1 + 1 ^ 2` },
            'This is why the statement is about ℝ. A claim about every real number covers every rational number, and every number that is not rational too. Lesson 1’s rule applies: run on ℚ, prove on ℝ.',
            'Lean can show you the “for all” itself. With `@` in front of the name, `#check` shows the statement in the form Lean stores it:',
            { code: lean`#check @square_of_sum`, name: 'Scratch.lean' },
            { text: lean`square_of_sum : ∀ (a b : ℝ), (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2` },
            '`∀` is read “for all”. Variables before the colon and a `∀` after it are two ways of writing the same claim. This course mostly writes the first.',
          ],
        },
        {
          title: 'What ring does',
          body: [
            '`ring` proves equations that follow from the rules of algebra for `+`, `-`, `*` and powers with whole-number exponents: the rules that let you change the order of a sum or a product, regroup it, and multiply out brackets.',
            'It works the way you would if you were very patient. It multiplies out both sides completely, collects like terms, and writes the terms in a fixed order. The result is called a **normal form**. If the two sides reach the same normal form, `ring` builds a proof that they are equal, step by step, and Lean checks it. If not, `ring` fails.',
            'It does not matter which side is multiplied out, so `ring` proves factorizations as readily as expansions:',
            { code: lean`theorem expand_product (x : ℝ) : (x + 2) * (x + 3) = x^2 + 5 * x + 6 := by
  ring

theorem difference_of_two_squares (a b : ℝ) : a^2 - b^2 = (a + b) * (a - b) := by
  ring

theorem cube_minus_one (x : ℝ) : (x - 1) * (x^2 + x + 1) = x^3 - 1 := by
  ring`, name: 'Scratch.lean' },
            'The second is the **difference of two squares**, which comes up again and again. `ring` works in ℕ too, as long as there is no subtraction:',
            { code: lean`theorem next_square (n : ℕ) : (n + 1)^2 = n^2 + 2 * n + 1 := by
  ring`, name: 'Scratch.lean' },
            'With subtraction in ℕ, the rules of algebra stop holding. Lesson 1 showed that ℕ subtraction stops at zero, so $a - b + b = a$ is false whenever b is bigger than a, and `ring` will not prove it:',
            { code: lean`example (a b : ℕ) : a - b + b = a := by
  ring`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
a b : ℕ
⊢ a - b + b = a` },
            { compare: '`ring` is close to asking SymPy whether `expand(lhs - rhs) == 0`. The difference is what you get back. SymPy gives you an answer that you trust. `ring` gives you a proof, and Lean checks it.' },
          ],
        },
        {
          title: 'Why it is true on paper',
          body: [
            '`ring` is convincing, but you should also be able to say why the identity holds. Here is the paper proof, with one rule of algebra per step.',
            { math: tex`\begin{aligned} (a + b)^2 &= (a + b)(a + b) \\ &= a(a + b) + b(a + b) \\ &= a^2 + ab + ba + b^2 \\ &= a^2 + 2ab + b^2 \end{aligned}`, theorem: 'square_of_sum' },
            { steps: [
              'A square is a number multiplied by itself.',
              'Multiply each term of the first bracket by the whole of the second. That is the **distributive law**: $(x + y)z = xz + yz$.',
              'Use the distributive law again inside each part: $a(a + b) = a^2 + ab$ and $b(a + b) = ba + b^2$.',
              'Multiplication does not care about order, so $ba = ab$, and the two middle terms add up to $2ab$.',
            ] },
            'The same proof has a picture. When a and b are lengths, $(a + b)^2$ is the area of a square of side $a + b$. Cut each side where a meets b, and the square falls into four pieces: a square of area $a^2$, a square of area $b^2$, and two rectangles of area $ab$ each. Move the slider to change a and b.',
            {
              widget: 'plot',
              title: 'The square of a + b, cut into four pieces',
              x: [0, 11], y: [0, 5.5], xStep: 1, yStep: 1, height: 293,
              curves: [],
              slider: { label: 'a, b', values: [0, 1, 2], names: ['3, 2', '4, 1', '5/2, 3/2'], start: 0 },
              boxes: i => {
                const { a, b } = areaPairs[i];
                return [
                  { x: 0, y: 0, w: a, h: a }, { x: a, y: 0, w: b, h: a }, { x: 0, y: a, w: a, h: b }, { x: a, y: a, w: b, h: b },
                  { x: gap, y: 0, w: a, h: a }, { x: gap + a, y: a, w: b, h: b },
                ];
              },
              points: i => {
                const { a, b } = areaPairs[i];
                return [
                  { x: a / 2, y: a / 2, label: 'a²', dot: false }, { x: a + b / 2, y: a / 2, label: 'ab', dot: false },
                  { x: a / 2, y: a + b / 2, label: 'ab', dot: false }, { x: a + b / 2, y: a + b / 2, label: 'b²', dot: false },
                  { x: gap + a / 2, y: a / 2, label: 'a²', dot: false }, { x: gap + a + b / 2, y: a + b / 2, label: 'b²', dot: false },
                ];
              },
              readout: i => `Left: $${areaPairs[i].left}$. Right: $${areaPairs[i].right}$.`,
              caption: 'Left: a square of side a + b, cut where a meets b into a square a², two rectangles ab and a square b². Right: a² and b² on their own, which is the right-hand side of the false identity in the next section; the two gaps are the rectangles it leaves out. Each grid square has area 1, and the areas are the values Lean prints below.',
            },
            'Lean computes the four pieces for each pair, in the order $a^2$, $ab$, $ba$, $b^2$:',
            { code: lean`#eval [[(3 : ℚ)^2, 3 * 2, 2 * 3, 2^2],
  [(4 : ℚ)^2, 4 * 1, 1 * 4, 1^2],
  [(5 / 2 : ℚ)^2, 5 / 2 * (3 / 2), 3 / 2 * (5 / 2), (3 / 2)^2]]`, name: 'Scratch.lean' },
            { text: lean`[[9, 6, 6, 4], [16, 4, 4, 1], [25 / 4, 15 / 4, 15 / 4, 9 / 4]]` },
            'Each list adds up to the left side from the first table: 25, 25 and 16. The picture explains the identity for positive lengths. The algebra covers every case, negative numbers and fractions included, and `ring` checks the algebra.',
          ],
        },
        {
          title: 'A false identity',
          body: [
            'The most common slip in algebra is to square a sum term by term: $(a + b)^2 = a^2 + b^2$. The right half of the figure shows what that loses, and numbers show it too. Here are both sides of the false identity for the three pairs in the figure, and for one more pair:',
            { code: lean`#eval [[(3 + 2 : ℚ)^2, 3^2 + 2^2],
  [(4 + 1 : ℚ)^2, 4^2 + 1^2],
  [(5 / 2 + 3 / 2 : ℚ)^2, (5 / 2)^2 + (3 / 2)^2],
  [(0 + 7 : ℚ)^2, 0^2 + 7^2]]`, name: 'Scratch.lean' },
            { text: lean`[[25, 13], [25, 17], [16, 17 / 2], [49, 49]]` },
            'The last pair agrees, because a is 0 and the missing rectangles have no area. A test suite that happened to use a zero would pass a false identity. Ask `ring` instead:',
            { code: lean`example (a b : ℝ) : (a + b)^2 = a^2 + b^2 := by
  ring`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
a b : ℝ
⊢ a * b * 2 + a ^ 2 + b ^ 2 = a ^ 2 + b ^ 2` },
            '`ring` put both sides into its normal form, found that they differ, and stopped with the normal forms as the goal. Read the leftover goal as a diff. The left side has an extra `a * b * 2`, which is $2ab$: the two rectangles. **A leftover `ring` goal shows exactly what is missing or extra.** It writes $2ab$ as `a * b * 2` because its normal form puts the number last.',
            'Above the error, Lean also prints a suggestion: “Try this: ring_nf”. `ring_nf` puts a goal into normal form and stops, without proving anything. You will not need it in this course; read the leftover goal instead.',
            'When `ring` fails, the equation is not an identity of algebra. Either some values of the variables break it, or it is true only given a fact that `ring` cannot see, which is the last section’s subject. To show that it is false you need values that break it, and the next section finds them for you.',
            { pitfall: 'Squaring is not like multiplying by a number. $3(a + b) = 3a + 3b$, but $(a + b)^2$ is not $a^2 + b^2$. The distributive law spreads a single factor over a sum. A square multiplies the whole sum by the whole sum, and the cross terms $ab$ come with it.' },
          ],
        },
        {
          title: 'Search for a counterexample',
          body: [
            '`plausible` is a tactic that tests a claim instead of proving it. It picks random values for the variables, checks the claim at each, and reports the first values that break it.',
            { code: lean`example (a b : ℚ) : (a + b)^2 = a^2 + b^2 := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
            { text: lean`error:
===================
Found a counter-example!
a := 1
b := -1
issue: 0 = 2 does not hold
(0 shrinks)
-------------------` },
            'At $a = 1$ and $b = -1$, the left side is $(1 + (-1))^2 = 0$ and the right side is $1 + 1 = 2$. One **counterexample** is enough to sink the claim: it said “for every a and b”, and here are an a and a b for which it fails. “0 shrinks” counts how many times `plausible` managed to simplify the counterexample it found; this one was already simple.',
            'The `config` part fixes the random seed, so that you see what this page shows. Without it, `plausible` picks fresh values each time, and will usually report a different counterexample. In the labs you write plain `plausible`.',
            '`plausible` needs a way to pick random values, and there is none for real numbers, which are infinite objects. On ℝ it cannot run at all. Its message is long, and begins:',
            { code: lean`example (a b : ℝ) : (a + b)^2 = a^2 + b^2 := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
            { text: 'error: Failed to create a `testable` instance for `∀ (a b : ℝ), (a + b) ^ 2 = a ^ 2 + b ^ 2`.' },
            'So the rule holds here too: test over ℚ, prove over ℝ. Now point `plausible` at the true identity:',
            { code: lean`example (a b : ℚ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
            { text: lean`Unable to find a counter-example` },
            { text: 'warning: declaration uses `sorry`' },
            'Read the second message carefully. `plausible` tried a hundred pairs, found nothing, and then closed the goal with `sorry`, a placeholder that means “proof missing”. Lean accepts a `sorry`, and marks every declaration that uses one with that warning, because nothing has been proved. **Surviving `plausible` proves nothing.** Its job is to kill false claims quickly, before you spend time trying to prove them.',
            'You can write `sorry` yourself, for a proof you have not written yet. Lean accepts it with the same warning, even when the claim is false:',
            { code: lean`example (a b : ℝ) : (a + b)^3 = a^3 + b^3 := by
  sorry`, name: 'Scratch.lean' },
            { text: 'warning: declaration uses `sorry`' },
            'That is why `sorry` marks the holes in every lab. The file still checks, and each warning points at a proof that is still missing. A lab is finished when no warning is left.',
            { compare: ['`plausible` plays the part that Hypothesis plays in Python: property-based testing. Hypothesis would find a counterexample to the same claim, and a passing Hypothesis run proves no more than a passing `plausible` run.', { code: `from hypothesis import given, strategies as st

@given(st.fractions(), st.fractions())
def test_square_of_sum(a, b):
    assert (a + b) ** 2 == a ** 2 + b ** 2   # Hypothesis reports a falsifying example`, lang: 'python' }] },
          ],
        },
        {
          title: 'ring does not read hypotheses',
          body: [
            'Some equations are true only under a condition. If $a = 2b$, then $a^2 = 4b^2$. In Lean the condition is a **hypothesis**, written before the colon with a name of its own, here `h`:',
            { code: lean`example (a b : ℝ) (h : a = 2 * b) : a^2 = 4 * b^2 := by
  ring`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
a b : ℝ
h : a = 2 * b
⊢ a ^ 2 = b ^ 2 * 4` },
            '`(h : a = 2 * b)` says the claim is made only for a and b with $a = 2b$, and inside the proof that fact is called `h`. The goal panel lists it above the `⊢` line, together with a and b. Everything above the line is something you may use.',
            '`ring` fails anyway. It proves identities, which hold for every a and b, and it never looks at `h`. Without `h` the claim is false: at $a = b = 1$ the two sides are 1 and 4.',
            'The fix is to use the hypothesis yourself. `rw [h]` **rewrites** the goal with `h`: it replaces every `a` in the goal with `2 * b`.',
            { code: lean`theorem square_of_double (a b : ℝ) (h : a = 2 * b) : a^2 = 4 * b^2 := by
  rw [h]
  ring`, name: 'Scratch.lean' },
            'With the cursor after `rw [h]`, the goal panel shows:',
            { text: lean`a b : ℝ
h : a = 2 * b
⊢ (2 * b) ^ 2 = 4 * b ^ 2` },
            'That is an identity in b alone, and `ring` proves it.',
            '`rw` works with any equation. It finds the equation’s left side in the goal and replaces it with the right side. If the left side is not there, it says so:',
            { code: lean`example (a b : ℝ) (h : a = 2 * b) : (2 * b)^2 = 4 * b^2 := by
  rw [h]`, name: 'Scratch.lean' },
            { text: lean`error: Tactic ` + '`rewrite`' + lean` failed: Did not find an occurrence of the pattern
  a
in the target expression
  (2 * b) ^ 2 = 4 * b ^ 2` },
            'To rewrite the other way, from right to left, put an arrow before the name: `rw [← h]` replaces `2 * b` with `a`. Type the arrow as `\\l`. After rewriting, `rw` checks whether the two sides of the goal have become identical, and if they have, it closes the goal by itself:',
            { code: lean`example (a b : ℝ) (h : a = 2 * b) : (2 * b)^2 = a^2 := by
  rw [← h]`, name: 'Scratch.lean' },
            'A theorem you have proved is an equation too, so `rw` accepts it as well, and fills in its variables by matching. Here `rw [square_of_sum]` finds $(x + 1)^2$ in the goal, takes a to be x and b to be 1, and multiplies it out:',
            { code: lean`example (x : ℝ) : (x + 1)^2 - 2 * x = x^2 + 1 := by
  rw [square_of_sum]
  ring`, name: 'Scratch.lean' },
            { text: lean`x : ℝ
⊢ x ^ 2 + 2 * x * 1 + 1 ^ 2 - 2 * x = x ^ 2 + 1` },
            '`ring` could have proved this one alone. The point is the mechanism, which the lab needs in exercise 9, where `ring` alone cannot finish.',
            { tip: '`rw [h1, h2]` rewrites with `h1`, then with `h2`. Put the cursor just after each name inside the brackets to see the goal at that point.' },
          ],
        },
        {
          title: 'Evidence, counterexamples and proofs',
          body: [
            'You now have three tools, and they answer different questions. Knowing which kind of answer you are holding is most of the skill.',
            { table: { head: ['Tool', 'What it does', 'If it succeeds', 'If it fails'], rows: [
              ['`#eval` in ℚ', 'Computes both sides at values you choose', 'Evidence, for those values only', 'A counterexample, if the sides differ'],
              ['`plausible`', 'Tries random values in ℚ', 'Nothing is proved, and Lean records a `sorry`', 'A counterexample: the claim is false'],
              ['`ring`', 'Puts both sides into normal form', 'A proof, for every value of the variables', 'Not an identity: false somewhere, or true only given a hypothesis'],
              ['`rw [h]`', 'Replaces the left side of `h` with its right side', 'A new goal, which may now be an identity', 'The left side of `h` is not in the goal'],
            ] } },
            'So the routine for a conjectured identity is: test it on a few values, let `plausible` hunt for a counterexample, and when none turns up, prove it with `ring`, rewriting first if the proof needs a fact.',
          ],
        },
      ],
      takeaways: [
        'An identity holds for every value of its variables. Tests, however many, cover only the values tried.',
        'Variables before the colon, as in `(a b : ℝ)`, mean “for all”. State identities over ℝ and test them over ℚ.',
        '`ring` proves identities by multiplying both sides out into a normal form. When it fails, the leftover goal shows the difference.',
        '`plausible` searches for a counterexample. Finding one disproves the claim; finding none proves nothing, and leaves a `sorry`.',
        '`ring` does not read hypotheses. `rw [h]` rewrites the goal with `h` first, and `rw` also rewrites with a proved theorem.',
      ],
      quiz: [
        {
          kind: 'multi',
          q: 'Which of these are identities, true for all real numbers a and b?',
          options: [
            { t: '$(a - b)^2 = a^2 - 2ab + b^2$', ok: true, why: 'Multiply out $(a - b)(a - b)$: the cross terms give $-2ab$.' },
            { t: '$(a + b)^2 = a^2 + b^2$', why: 'It loses the two rectangles, $2ab$. At a = b = 1 the sides are 4 and 2.' },
            { t: '$a^2 - b^2 = (a + b)(a - b)$', ok: true, why: 'The difference of two squares. Multiplying out, $ab$ and $-ab$ cancel.' },
            { t: '$(2a)^2 = 2a^2$', why: 'The square applies to the 2 as well: $(2a)^2 = 4a^2$. At a = 1 the sides are 4 and 2.' },
            { t: '$(a + 1)(a - 1) = a^2 - 1$', ok: true, why: 'The difference of two squares again, with b = 1.' },
          ],
        },
        {
          q: '`ring` is asked to prove $(a - b)^2 = a^2 - b^2$ for all real a and b. It stops with this goal. What does it tell you?',
          code: lean`a b : ℝ
⊢ -(a * b * 2) + a ^ 2 + b ^ 2 = a ^ 2 - b ^ 2`,
          options: [
            { t: 'The equation is not an identity: after multiplying out, the two sides still differ, with $-2ab + b^2$ on the left where the right has $-b^2$.', ok: true, why: 'Both sides are in normal form and they do not match. The goal shows exactly where they differ.' },
            { t: 'Lean proved the equation, and this is a simplified form of it.', why: 'What is below `⊢` is what is still to be proved. An unsolved goal means the proof failed.' },
            { t: '`ring` ran out of time, and might succeed if you run it again.', why: '`ring` is neither random nor slow here. It reached two normal forms that differ, and it will stop at the same place every time.' },
            { t: 'The equation is true, but `ring` needs a hypothesis.', why: 'No hypothesis could rescue it for all a and b: at a = 0, b = 1 the sides are 1 and −1.' },
          ],
        },
        {
          q: 'Which part of this statement says “for every a and b”?',
          code: lean`theorem square_of_sum (a b : ℝ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  ring`,
          options: [
            { t: '`(a b : ℝ)`, before the colon', ok: true, why: 'Variables named before the colon are “for all”: the claim after the colon is made for every choice of them.' },
            { t: 'The word `theorem`', why: '`theorem` only gives the result a name. The same claim written with `example` still says “for every a and b”.' },
            { t: '`by ring`', why: 'That is the proof. The claim is complete before `:=`.' },
            { t: 'Nowhere: a and b stand for particular numbers, chosen later.', why: 'There is no “later”. `#check square_of_sum 3 2` gives the claim for 3 and 2, and `#check @square_of_sum` shows the `∀` that was there all along.' },
          ],
        },
        {
          q: 'What does Lean report for this example?',
          code: lean`example (a b : ℚ) : (a - b)^2 = a^2 - 2 * a * b + b^2 := by
  plausible (config := { randomSeed := some 42 })`,
          options: [
            { t: '“Unable to find a counter-example”, then a warning that the declaration uses `sorry`.', ok: true, why: 'The claim is an identity, so no values break it. `plausible` then closes the goal with `sorry`, because finding nothing is not a proof.' },
            { t: '“Found a counter-example!”, with values of a and b.', why: 'There are none to find: $(a - b)^2 = a^2 - 2ab + b^2$ for every a and b.' },
            { t: 'Nothing: the example is proved, as if by `ring`.', why: '`plausible` never proves anything. Even after a hundred passing tests it leaves a `sorry`, and Lean warns about it.' },
            { t: 'An error, because `plausible` cannot pick random rationals.', why: 'It can, for ℚ. It is ℝ that it cannot sample.' },
          ],
        },
        {
          q: 'A script checks $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$ on a thousand random pairs of fractions and finds no failure. Is the identity proved?',
          options: [
            { t: 'No. A thousand pairs are a thousand cases of a claim about infinitely many, and the tests say nothing about the next pair.', ok: true, why: 'It happens to be an identity, and `ring` proves it in one line. The tests alone could not.' },
            { t: 'Yes: after a thousand random tests there is no room left for a counterexample.', why: 'An equation can hold at a thousand values and fail at the next, as $(x - 1)(x - 2)\\cdots(x - 1000) = 0$ does at 1001.' },
            { t: 'Yes, provided the pairs were chosen at random rather than by hand.', why: 'Random choice finds common counterexamples quickly. It cannot rule out rare ones, or cover infinitely many pairs.' },
            { t: 'No, because fractions are not real numbers.', why: 'Every fraction is a real number. The problem is not the type of the numbers but how many cases a test can cover.' },
          ],
        },
        {
          q: 'Why does `ring` fail here?',
          code: lean`example (a b : ℝ) (h : a = 2 * b) : a^2 = 4 * b^2 := by
  ring`,
          options: [
            { t: 'It proves only equations that hold for every a and b, and it never reads `h`. Without `h` the claim is false.', ok: true, why: 'At a = b = 1 the sides are 1 and 4. `rw [h]` first turns the goal into $(2b)^2 = 4b^2$, which `ring` proves.' },
            { t: 'The claim is false, even with `h`.', why: 'If a = 2b then $a^2 = 4b^2$. The claim is true; `ring` just cannot see why.' },
            { t: '`ring` cannot handle powers.', why: 'It handles whole-number powers, as in every identity in this lesson.' },
            { t: 'The hypothesis should come after the colon.', why: 'Before the colon is exactly where hypotheses go. The trouble is that `ring` ignores them.' },
          ],
        },
        {
          q: 'What is the expansion of $(a - b)^3$?',
          options: [
            { t: '$a^3 - 3a^2b + 3ab^2 - b^3$', ok: true, why: 'Write $(a - b)^3$ as $(a + (-b))^3$ and expand as for a sum: the terms with an odd power of b change sign. `ring` proves it.' },
            { t: '$a^3 - b^3$', why: 'A power does not pass through a difference, any more than $(a + b)^2$ is $a^2 + b^2$. At a = 2, b = 1 the left side is 1 and this is 7.' },
            { t: '$a^3 - 3a^2b - 3ab^2 - b^3$', why: 'The term $3ab^2$ contains $b$ squared, and $(-b)^2 = b^2$ is positive, so that term keeps its plus sign.' },
            { t: '$a^3 + 3a^2b + 3ab^2 + b^3$', why: 'That is $(a + b)^3$. With −b in place of b, the terms with an odd power of b change sign.' },
          ],
        },
      ],
      challenges: [{
        id: 'lab-02-identities', kind: 'lab', level: 'core', title: 'Identities, counterexamples and repairs',
        prompt: [
          'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
          ...fetchLab('02'),
          'The file has three parts. **Part A** computes a table and asks you to spot a pattern. **Part B** proves six identities, refutes and repairs two false ones, and uses hypotheses in a proof. **Part C** is a stretch.',
          'Exercises 4, 5 and 6 have a `sorry` inside the statement as well as one for the proof: a piece of the statement is missing, and finding it is the exercise. Write your guess in place of the first `sorry` and `ring` in place of the second. If `ring` fails, its leftover goal shows what your guess is missing or has too much of.',
          'Exercises 7 and 8 are false as written. Replace `sorry` with `plausible` first, check the file, and record the counterexample it reports. Then correct the claim, change ℚ to ℝ, and prove it with `ring`.',
          checkLab('02'),
          'You are done when the command prints the results of the four `#eval` lines and no errors, and any warning that a declaration uses `sorry` is in Part C. Part C is a stretch: leave it for later if you like.',
          solution('02'),
        ],
        hints: [
          'Exercises 2 and 3 are one tactic each. Exercise 4: the missing terms are the cross terms, one for each pair of letters, each doubled. Exercise 5: in the clue, $1 \\times 3 + 2 \\times 2 = 7$; try $ad + bc$.',
          'Exercise 6: the numbers in Part A are $5^2$, $11^2$, $19^2$, $29^2$ and $41^2$. Pair the outside factors and the inside ones: $n(n + 3) = n^2 + 3n$ and $(n + 1)(n + 2) = n^2 + 3n + 2$. The number halfway between them is the one being squared.',
          'Exercise 9: after `rw [sum_of_squares]` the goal is `(a + b) ^ 2 - 2 * (a * b) = 19`. `rw [hs, hp]` turns it into arithmetic, and `norm_num` finishes. Exercise 10: $x^4 + 4 = (x^2 + 2)^2 - (2x)^2$, and the difference of two squares does the rest.',
        ],
        checks: [
          '`lake lean Lab02.lean` prints the results of the four `#eval` lines and no errors, and any `sorry` warnings are in Part C.',
          'Before I proved exercise 6, I had written my rule for the numbers in Part A in the notebook.',
          'For exercises 7 and 8, `plausible` reported a counterexample to the claim as first written, and I checked both sides at those values by hand.',
          'In exercise 9, I read the goal after `rw [sum_of_squares]` and again after `rw [hs, hp]`.',
        ],
        notes: [
          { label: 'Exercise 1: the table and your rule', placeholder: 'Paste the five numbers Lean printed. Write each as something squared, then give your rule for the thing being squared, in terms of n.' },
          { label: 'Exercises 7 and 8: the counterexamples', placeholder: 'For each, paste what plausible reported, and work out both sides at those values by hand.' },
          { label: 'A guess that ring rejected', placeholder: 'If ring rejected a guess in exercises 4 to 6 or 10, paste the leftover goal and say what it told you. If every guess worked first time, say how you found them.' },
        ],
      }],
    },
  );
})();
