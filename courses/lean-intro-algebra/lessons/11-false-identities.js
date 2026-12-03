// Lesson 11: tests are not proofs. One false identity, the square of a sum with its middle term
// lost, is tested, refuted and repaired. The lesson introduces `plausible` and fixes three words
// for the rest of the course: evidence, counterexample, proof.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'false-identities',
    category: parts[2],
    title: 'Tests are not proofs',
    summary: 'A claim can pass every test you happen to run and still be false. This lesson takes the most common slip in algebra, catches it three ways, and fixes three words for the rest of the course: evidence, counterexample and proof.',
    minutes: 25,
    topics: ['A false identity', 'Leftover goals', 'plausible', 'Counterexamples', 'Evidence and proof'],
    sections: [
      {
        title: 'A tempting claim',
        body: [
          'Lesson 9 expanded the square of a sum, $(a + b)^2 = a^2 + 2ab + b^2$, and warned that the middle term is the one people lose. This lesson is about the claim you get when you lose it:',
          { math: tex`(a + b)^2 \stackrel{?}{=} a^2 + b^2` },
          'It is tempting because it looks like rules that are true. Doubling a sum can be done one term at a time, and so can squaring a product:',
          { code: lean`#eval [[(2 * (3 + 4) : ℚ), 2 * 3 + 2 * 4], [((3 * 4)^2 : ℚ), 3^2 * 4^2]]`, name: 'Scratch.lean' },
          { text: lean`[[14, 14], [144, 144]]` },
          'So test the new claim the way lesson 9 tested the true one: compute both sides for a few pairs of numbers. Suppose the first three pairs you try each have a zero in them.',
          { code: lean`#eval [[(0 + 7 : ℚ)^2, 0^2 + 7^2],
  [(0 + 1 / 2 : ℚ)^2, 0^2 + (1 / 2)^2],
  [(5 + 0 : ℚ)^2, 5^2 + 0^2]]`, name: 'Scratch.lean' },
          { text: lean`[[49, 49], [1 / 4, 1 / 4], [25, 25]]` },
          'Three tests, and the two sides agree in all three. Now try the three pairs that lesson 9 used:',
          { code: lean`#eval [[(3 + 2 : ℚ)^2, 3^2 + 2^2],
  [(4 + 1 : ℚ)^2, 4^2 + 1^2],
  [(5 / 2 + 3 / 2 : ℚ)^2, (5 / 2)^2 + (3 / 2)^2]]`, name: 'Scratch.lean' },
          { text: lean`[[25, 13], [25, 17], [16, 17 / 2]]` },
          'All three disagree. The claim is false, and the first three tests could not show it.',
          'Lesson 9’s picture says why a zero hides the mistake. A square of side $a + b$ is made of a square $a^2$, a square $b^2$ and two rectangles of area $ab$. The claim leaves out the rectangles. When $a$ or $b$ is 0, the rectangles have no area, and nothing is lost.',
          { pitfall: 'Squaring is not like multiplying by a number. $3(a + b) = 3a + 3b$, but $(a + b)^2$ is not $a^2 + b^2$. The distributive law spreads a single factor over a sum. A square multiplies the whole sum by the whole sum, and the products $ab$ and $ba$ come with it.' },
          { compare: 'You have written this test. `assert f(0) == expected` passes, the suite is green, and the bug is still there. 0 and 1 are the first inputs anyone tries, and they are the worst ones for arithmetic: adding 0 and multiplying by 1 change nothing, so a formula with a term missing often gives the right answer for them.' },
        ],
      },
      {
        title: 'What ring says',
        body: [
          'The tests gave two different answers, depending on which numbers were tried. Ask `ring`, which tries no numbers at all. It multiplies out both sides for every $a$ and $b$ at once.',
          { code: lean`example (a b : ℝ) : (a + b)^2 = a^2 + b^2 := by
  ring`, name: 'Scratch.lean' },
          { text: lean`error: unsolved goals
a b : ℝ
⊢ a * b * 2 + a ^ 2 + b ^ 2 = a ^ 2 + b ^ 2` },
          'This is the message that lesson 9 taught you to read. `ring` has multiplied out each side and written the terms in its own order, and the line starting `⊢` is what it could not prove. On the left is the true expansion of $(a + b)^2$. On the right is what was claimed. Compare them term by term, as you would read a diff.',
          { table: { head: ['Term in the goal', 'As maths', 'Left side', 'Right side'], rows: [
            ['`a ^ 2`', '$a^2$', 'yes', 'yes'],
            ['`b ^ 2`', '$b^2$', 'yes', 'yes'],
            ['`a * b * 2`', '$2ab$', 'yes', '**missing**'],
          ] } },
          'The claim is short by exactly $2ab$, which `ring` writes with the number last. Those are the two rectangles. Above the error Lean again offers “Try this: ring_nf”, and as in lesson 9 the answer is to read the goal and leave the suggestion alone.',
          'The leftover goal says more than the tests did. It says that the two sides differ by $2ab$ for every pair of numbers, and that can be checked against the pairs already tried. Each inner list below is the left side less the right side, and then $2ab$, for one pair.',
          { code: lean`#eval [[(3 + 2 : ℚ)^2 - (3^2 + 2^2), 2 * 3 * 2],
  [(4 + 1 : ℚ)^2 - (4^2 + 1^2), 2 * 4 * 1],
  [(5 / 2 + 3 / 2 : ℚ)^2 - ((5 / 2)^2 + (3 / 2)^2), 2 * (5 / 2) * (3 / 2)],
  [(0 + 7 : ℚ)^2 - (0^2 + 7^2), 2 * 0 * 7]]`, name: 'Scratch.lean' },
          { text: lean`[[12, 12], [8, 8], [15 / 2, 15 / 2], [0, 0]]` },
          'The last pair is 0 and 7. The shortfall there is $2 \\cdot 0 \\cdot 7$, which is 0. That is why the test with a zero in it passed.',
          'What does a goal left by `ring` tell you in general? In this part of the course every claim is an equation between expressions built from letters and numbers by adding, subtracting, multiplying and raising to whole-number powers. For claims like that, `ring` multiplies out completely. If the two sides still differ, the claim is not an identity: some numbers break it.',
          'The goal does not say which numbers. It is not a refutation yet. The claim says “for every $a$ and $b$”, and to refute it you produce one $a$ and one $b$ for which it fails. You could take a pair from the table above. Lean can also search for one.',
        ],
      },
      {
        title: 'A search for a counterexample',
        body: [
          '`plausible` is a proof command of a new kind. It does not try to prove the claim. It tests it: it picks values for the variables at random, works out both sides for each choice, and stops at the first choice for which the claim fails. Values that break a claim are called a **counterexample**.',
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
          'Read the report from the top. “Found a counter-example!” means the search succeeded, so the claim is false. The next two lines are the values: $a$ is 1 and $b$ is $-1$. The line beginning “issue” is the claim with those values put in. The left side is $(1 + (-1))^2 = 0$, the right side is $1^2 + (-1)^2 = 2$, and 0 = 2 does not hold. The last line counts how many times `plausible` managed to make its counterexample simpler before reporting it, which it calls shrinking. This one was simple already.',
          'Do not take the report on trust. It names numbers, so compute:',
          { code: lean`#eval [(1 + -1 : ℚ)^2, 1^2 + (-1)^2]`, name: 'Scratch.lean' },
          { text: lean`[0, 2]` },
          'Two things in that example are new. The first is `(config := { randomSeed := some 42 })`. It fixes where the random search starts, so that your run reports what this page shows. Without it, `plausible` starts somewhere new each time. Here is the same claim with a different seed:',
          { code: lean`example (a b : ℚ) : (a + b)^2 = a^2 + b^2 := by
  plausible (config := { randomSeed := some 2 })`, name: 'Scratch.lean' },
          { text: lean`error:
===================
Found a counter-example!
a := (-1 : Rat)/2
b := 2
issue: (9 : Rat)/4 = (17 : Rat)/4 does not hold
(0 shrinks)
-------------------` },
          'The numbers are different and the verdict is the same. `plausible` prints a fraction in a long form: `(-1 : Rat)/2` is $-\\tfrac{1}{2}$, and `Rat` is Lean’s own name for ℚ. Checked by hand, the two sides are $\\tfrac{9}{4}$ and $\\tfrac{17}{4}$:',
          { code: lean`#eval [(-1 / 2 + 2 : ℚ)^2, (-1 / 2)^2 + 2^2]`, name: 'Scratch.lean' },
          { text: lean`[9 / 4, 17 / 4]` },
          'In the labs you write plain `plausible`, with no `config` part, and your counterexample will probably not be the one in the reference solution or in anyone else’s file.',
          'The second new thing is the type of the variables. We use ℚ because `plausible` can generate rational inputs and check exactly whether the two results agree.',
          { code: lean`example (a b : ℝ) : (a + b)^2 = a^2 + b^2 := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
          'Lean answers this with a long error that begins “Failed to create a `testable` instance”. It means that `plausible` has no way to pick a real number to test with. Nothing is lost by testing over ℚ. Every fraction is a real number, so a counterexample found in ℚ refutes the claim over ℝ too.',
          'Now aim `plausible` at the true identity.',
          { code: lean`example (a b : ℚ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
          { text: lean`Unable to find a counter-example` },
          { text: 'warning: declaration uses `sorry`' },
          'Read the second message with care. `plausible` tried a hundred pairs and found nothing wrong. Then it closed the goal with `sorry`, the hole from lesson 4, and Lean warns about it as it does about every hole, because nothing has been proved. **Surviving `plausible` proves nothing.** Its job is to kill a false claim quickly, before you spend time trying to prove it.',
          { compare: ['`plausible` does what Hypothesis does in Python, which is property-based testing: generate inputs, look for one that breaks the property, and report it made as small as possible. Hypothesis finds a counterexample to the same claim, and a passing Hypothesis run proves no more than a passing `plausible` run.', { code: `from hypothesis import given, strategies as st

@given(st.fractions(), st.fractions())
def test_square_of_sum(a, b):
    assert (a + b) ** 2 == a ** 2 + b ** 2   # Hypothesis reports a falsifying example`, lang: 'python' }] },
        ],
      },
      {
        title: 'One counterexample, or a thousand passing tests',
        body: [
          'A test can come out two ways, and the two are not worth the same.',
          'The claim says “for every $a$ and $b$”. **One pair that fails settles it**: the claim is false. No number of passing pairs can outvote that pair, and no second counterexample is needed.',
          'A pair that passes says the claim is true of that pair. A thousand passing pairs say it is true of a thousand pairs. There are infinitely many pairs, and the tests say nothing about the next one.',
          'You have met this already. Lab 7’s stretch had two rules, `cubed` and `rival`, that agree at 0, 1 and 2:',
          { code: lean`def cubed (x : ℚ) : ℚ := x^3

def rival (x : ℚ) : ℚ := 3 * x^2 - 2 * x

#eval [[cubed 0, rival 0], [cubed 1, rival 1], [cubed 2, rival 2]]`, name: 'Scratch.lean' },
          { text: lean`[[0, 0], [1, 1], [8, 8]]` },
          'Three tests pass. As a claim, $x^3 = 3x^2 - 2x$ looks fine so far. The next input tells the rules apart:',
          { code: lean`#eval [cubed 3, rival 3]`, name: 'Scratch.lean' },
          { text: lean`[27, 21]` },
          'So do 4, a half and $-1$:',
          { code: lean`#eval [[cubed 4, rival 4], [cubed (1 / 2), rival (1 / 2)], [cubed (-1), rival (-1)]]`, name: 'Scratch.lean' },
          { text: lean`[[64, 40], [1 / 8, -1 / 4], [-1, 5]]` },
          'Factoring, from lesson 10, shows why the first three inputs agree. The difference between the two rules is a product of three factors:',
          { math: tex`x^3 - (3x^2 - 2x) = x(x - 1)(x - 2)`, theorem: 'rival_gap' },
          { code: lean`theorem rival_gap (x : ℝ) : x^3 - (3 * x^2 - 2 * x) = x * (x - 1) * (x - 2) := by
  ring`, name: 'Scratch.lean' },
          'At 0, at 1 and at 2, one of the three factors is 0, so the product is 0 and the rules agree. At 3 the factors are 3, 2 and 1. Their product is 6, which is $27 - 21$.',
          'The same construction defeats any number of tests. Take a product with a thousand factors, $(x - 1)(x - 2) \\cdots (x - 1000)$. It is 0 at each of 1, 2, 3 and so on up to 1000, because one factor is 0 there. Add it to one side of any true identity. The new claim passes a thousand tests, at 1 to 1000, and fails at 1001, where every factor is positive.',
          'Nobody writes that claim by accident. Most false identities are false almost everywhere: $(a + b)^2 = a^2 + b^2$ fails whenever neither number is 0, so nearly any random pair exposes it, and `plausible` refutes $x^3 = 3x^2 - 2x$ at once as well. That is why random testing is worth doing, and why a claim that survives it is probably true. The word “probably” is the whole difference between a test and a proof.',
        ],
      },
      {
        title: 'Three words',
        body: [
          'From here on the course uses three words with fixed meanings. Knowing which of the three you are holding is most of the skill.',
          { table: { head: ['Word', 'What it is', 'What it settles'], rows: [
            ['**Evidence**', 'The claim was checked for particular values, and it held', 'Nothing. It is a reason to look for a proof'],
            ['**Counterexample**', 'Particular values for which the claim fails', 'The claim is false. One is enough'],
            ['**Proof**', 'An argument that covers every value at once', 'The claim is true'],
          ] } },
          'You have three tools, and each can hand you one or two of these.',
          { table: { head: ['Tool', 'What it does', 'When the claim survives', 'When it does not'], rows: [
            ['`#eval` in ℚ', 'Computes both sides for values you choose', 'Evidence, for those values', 'A counterexample: the values where the sides differ'],
            ['`plausible` in ℚ', 'Tries a hundred random choices of values', 'Evidence. Lean records a `sorry`', 'A counterexample, with its values'],
            ['`ring` in ℝ', 'Multiplies out both sides, for every value', 'A proof', 'A goal that shows how the sides differ. Find the counterexample with `plausible`'],
          ] } },
          'So here is the routine for an identity you are not sure of.',
          { steps: [
            'Compute both sides for a few values, and not only 0 and 1.',
            'State the claim over ℚ and let `plausible` hunt.',
            'If it finds a counterexample, the claim is false. Give the claim to `ring` to see what is missing or extra, and repair the statement.',
            'When no counterexample turns up, state the claim over ℝ and prove it with `ring`.',
          ] },
          'This lesson’s claim went through all four steps. The tests disagreed. `plausible` refuted it at $a = 1$, $b = -1$. The leftover goal said the right side was short by $2ab$. The repaired claim is lesson 9’s theorem, and `ring` proves it:',
          { math: tex`(a + b)^2 = a^2 + 2ab + b^2`, theorem: 'square_of_sum' },
          { code: lean`theorem square_of_sum (a b : ℝ) : (a + b)^2 = a^2 + 2 * a * b + b^2 := by
  ring`, name: 'Scratch.lean' },
          'The lab takes five more claims through the routine. Lesson 12 then introduces nothing new. It gives you an expression that no lesson has worked and asks you to run the whole cycle on it yourself: a table, a claim of your own, a proof and an explanation.',
        ],
      },
    ],
    takeaways: [
      '$(a + b)^2$ is not $a^2 + b^2$. The claim is short by $2ab$, and it passes any test in which $a$ or $b$ is 0.',
      'For the polynomial identities here, compare the expanded sides of a goal left by `ring`. A missing or extra term points to a way to break the proposed identity.',
      '`plausible` searches for a counterexample at random. It runs on ℚ and not on ℝ. When it finds nothing, it leaves a `sorry`, because nothing is proved.',
      'One counterexample settles a claim about every number: it is false. Passing tests, however many, cover only the values tried.',
      'Evidence is a claim that held where it was checked. A counterexample is values for which it fails. A proof covers every value.',
    ],
    quiz: [
      {
        q: 'What does Lean report for this example?',
        code: lean`example (a b : ℚ) : (a - b)^2 = a^2 - 2 * a * b + b^2 := by
  plausible (config := { randomSeed := some 42 })`,
        options: [
          { t: '“Unable to find a counter-example”, and then a warning that the declaration uses `sorry`.', ok: true, why: 'The claim is lesson 9’s square of a difference, an identity, so no values break it. `plausible` then closes the goal with `sorry`, because finding nothing is not a proof.' },
          { t: '“Found a counter-example!”, with values for a and b.', why: 'There are none to find. $(a - b)^2 = a^2 - 2ab + b^2$ for every pair of numbers, as lesson 9 proved.' },
          { t: 'Nothing: the example is proved, as it would be by `ring`.', why: '`plausible` never proves anything. After a hundred passing tests it still leaves a `sorry`, and Lean warns about it.' },
          { t: 'An error, because `plausible` cannot pick numbers to test with.', why: 'It can, in ℚ. It is ℝ that it cannot pick numbers from.' },
        ],
      },
      {
        q: 'A script checks $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$ for a thousand random pairs of fractions and finds no failure. Is the identity proved?',
        options: [
          { t: 'Yes: after a thousand random tests there is no room left for a counterexample.', why: 'A claim can hold for a thousand values and fail for the next. The lesson built one from $(x - 1)(x - 2) \\cdots (x - 1000)$, which is 0 at 1 to 1000 and not at 1001.' },
          { t: 'Yes, as long as the pairs were chosen at random and not by hand.', why: 'Random choice finds common counterexamples quickly. It cannot rule out rare ones, and it cannot cover infinitely many pairs.' },
          { t: 'No, because fractions are not real numbers.', why: 'Every fraction is a real number. The trouble is not the kind of number tested but how many cases a test can cover.' },
          { t: 'No. A thousand pairs are a thousand cases of a claim about infinitely many, and the tests say nothing about the next pair.', ok: true, why: 'This is evidence, and good evidence. The claim happens to be an identity, and `ring` proves it in one line. The tests alone could not.' },
        ],
      },
      {
        q: '`ring` is asked to prove $(x + 3)^2 = x^2 + 9$ for every real $x$, and stops with this goal. What does it tell you?',
        code: lean`x : ℝ
⊢ 9 + x * 6 + x ^ 2 = 9 + x ^ 2`,
        options: [
          { t: 'Lean has proved the claim, and this is a tidier form of it.', why: 'What follows `⊢` is what is still to be proved. A goal that is left means the proof failed.' },
          { t: 'The claim is not an identity: the true expansion, on the left, has a term $6x$ that the claim, on the right, leaves out.', ok: true, why: 'Both sides are multiplied out and they do not match. `x * 6` is on the left only, and it is the middle term $2 \\cdot x \\cdot 3$.' },
          { t: '`ring` stopped too early, and running it again might finish the proof.', why: '`ring` is not random. It multiplied out both sides, found that they differ, and will stop at the same place every time.' },
          { t: 'The claim fails when $x$ is 9 and when $x$ is 6.', why: 'The 9 and the 6 are a term and a multiple of $x$, not values of $x$. A leftover goal names no values. For those, pick a number that is not 0, or ask `plausible`: at $x = 1$ the sides are 16 and 10.' },
        ],
      },
      {
        q: 'A claim says that an equation holds for every pair of real numbers $a$ and $b$. How many counterexamples does it take to refute it?',
        options: [
          { t: 'Two: a value of $a$ that fails and a value of $b$ that fails.', why: 'A counterexample is one choice of values for all the variables together. $a = 1$ with $b = -1$ is one counterexample, not two.' },
          { t: 'More counterexamples than passing tests.', why: 'It is not a vote. A thousand passing pairs do not outweigh one failing pair, because the claim said “every”.' },
          { t: 'One: a single pair for which the equation fails.', ok: true, why: 'The claim was about every pair. One pair that fails is enough to make it false, whatever happens for all the others.' },
          { t: 'It cannot be refuted by examples: that takes a proof for every pair.', why: 'That is what it takes to show the claim is true. To show it is false, one pair is the whole argument.' },
        ],
      },
      {
        q: 'Why is a claim stated over ℚ when it is tested with `plausible`?',
        options: [
          { t: '`plausible` can generate rational numbers and check equality of the two outputs exactly.', ok: true, why: 'These polynomials use the same arithmetic on rational inputs in ℚ and ℝ. A rational pair that breaks the equality is therefore a real counterexample too.' },
          { t: 'The two inputs have to be non-integer fractions for the identity to fail.', why: 'The counterexample $a = 1$, $b = -1$ uses two integers. Both can also be written as fractions with denominator 1.' },
          { t: 'A claim that passes its tests over ℚ is thereby proved over ℝ.', why: 'Passing tests prove nothing, over any kind of number. After testing, the claim is restated over ℝ and proved with `ring`.' },
          { t: '`ring` works only on ℝ, so `plausible` is given ℚ to keep the two apart.', why: '`ring` works on ℚ as well. Theorems are stated over ℝ because those are the numbers the maths is about.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-11-false-identities', kind: 'lab', level: 'core', title: 'Test, refute, repair, prove',
      prompt: [
        'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
        ...fetchLab('11'),
        'The file has two sections. **Again** is two factorizations of the kind lesson 10 asked for: find the factors on paper, replace each `sorry` in the statement with a number, and prove it. **Prove** is the work of this lesson: five claims, each stated over ℚ so that `plausible` can test it.',
        'Exercises 3 to 5 are three claims, and you are not told which of them are true. For each one, replace `sorry` with plain `plausible` and check the file. If it reports a counterexample, write it in the notebook, work out both sides for those values by hand, and correct the right-hand side of the claim. Then, whether the claim was true or you have repaired it, change ℚ to ℝ and replace `plausible` with `ring`.',
        'Exercises 6 and 7 are false as written, and this time you are told so. Refute each with `plausible` and record the counterexample. Then change ℚ to ℝ and `plausible` to `ring`, and read the goal that `ring` leaves: its left side is the true expansion and its right side is the claim. Add what the claim is missing, and `ring` goes quiet.',
        'A random search may find a different counterexample from one run to the next. Check the particular values from your run. `plausible` writes a fraction such as $-\\tfrac{1}{2}$ as `(-1 : Rat)/2`.',
        checkLab('11'),
        'This lab has no `#eval` lines and no Stretch section. You are done when the command prints nothing at all: no errors, and no warning that a declaration uses `sorry`.',
        solution('11'),
      ],
      hints: [
        'Exercise 1: 49 is $7^2$, so this is $x^2 - 7^2$. Exercise 2: the pairs of whole numbers with product 20 are 1 and 20, 2 and 10, 4 and 5. Which pair has sum 9?',
        'Exercises 3 to 5: `plausible` goes where the proof goes, on the line after `:= by`. If it reports “Unable to find a counter-example”, the claim has survived, and the next step is ℝ and `ring`. Exactly one of the three claims is false.',
        'Exercise 4: the square applies to the 2 as well as to the $x$. Exercise 6: multiply $(a-b)(a-b)$ and look at the middle products and the sign of the final square.',
        'Exercise 7: after `ring`, the left side of the leftover goal has three terms that the right side lacks: `a * b * 2`, `a * c * 2` and `b * c * 2`. There is one for each pair of letters.',
      ],
      checks: [
        '`lake lean Lab11.lean` prints nothing: no errors and no warnings.',
        'In each of exercises 3 to 7, I ran `plausible` on the claim as first written, before I changed anything else.',
        'For every claim that `plausible` refuted, I worked out both sides for the reported values by hand.',
        'In exercises 6 and 7, I read what the claim was missing from the goal that `ring` left.',
        'Every finished statement is about ℝ and is proved by `ring`.',
      ],
      notes: [
        { label: 'Exercises 3 to 5: true or false', placeholder: 'For each claim, what plausible reported. For a false one: the counterexample, both sides worked out by hand for those values, and your corrected right-hand side.' },
        { label: 'Exercises 6 and 7: counterexamples and leftover goals', placeholder: 'For each claim: the counterexample plausible reported, the goal ring left, and which terms the claim was missing.' },
        { label: 'Evidence, counterexample, proof', placeholder: 'One sentence for each of the three words, in your own words. Which of the three did each exercise give you?' },
      ],
    }],
  });
})();
