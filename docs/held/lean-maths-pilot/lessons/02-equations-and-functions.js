// Part 1, lessons 3 and 4: solving an equation as a proof in two directions, then functions you can run and reason about.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const part = 'Part 1 · A first climb';
  const { fetchLab, checkLab, solution } = window.LEAN_MATHS;

  // Lesson 4's second figure: the intervals [a, b] and the average rate of change of x² + 1 over
  // each, as Lean printed them (lean/Reading/L04.lean, section 7).
  const intervals = [[-2, 0, -2], [-1, 1, 0], [0, 1, 1], [1, 2, 3], [1, 3, 4], [2, 3, 5]];

  (window.C_LESSONS ||= []).push(
    {
      id: 'equations',
      category: part,
      title: 'Solving is proving',
      summary: 'Solving 2x + 3 = 11 makes two claims: 4 works, and nothing else does. Write each claim as a Lean statement with a hypothesis, prove it step by step with calc and then in one line with linarith, and join the two with if and only if.',
      minutes: 40,
      topics: ['Hypotheses', 'The goal panel', 'calc', 'linarith', '↔, constructor, intro'],
      sections: [
        {
          title: 'What “solve” claims',
          body: [
            'At school, “solve $2x + 3 = 11$” means: subtract 3 from both sides, divide by 2, write $x = 4$, and stop. This lesson slows that down. The answer $x = 4$ is really two claims, and many mistakes in algebra come from proving one of them and believing both.',
            'Start, as always, by computing. Try a handful of values of $x$, two of them not whole numbers, and watch the left side.',
            { code: lean`#eval ([2 * 3 + 3, 2 * (7 / 2) + 3, 2 * 4 + 3, 2 * (9 / 2) + 3, 2 * 5 + 3] : List ℚ)`, name: 'Scratch.lean' },
            { text: lean`[9, 10, 11, 12, 13]` },
            'The candidates were $3$, $\\tfrac{7}{2}$, $4$, $\\tfrac{9}{2}$ and $5$. The `: List ℚ` makes every number in the list rational, so $\\tfrac{7}{2}$ stays $\\tfrac{7}{2}$ instead of being cut down to 3 by natural-number division, as lesson 1 warned. Only $x = 4$ gives 11, and the left side climbs by 1 for every half step, so it looks as if nothing else could. But a table covers only the rows you wrote. It says nothing about $x = 4.0001$, or $x = \\sqrt{2}$, or the infinitely many other real numbers you did not try.',
            'Checking the number 4 by itself is plain arithmetic, the kind lesson 1 proved with `norm_num`:',
            { code: lean`example : (2 * 4 + 3 : ℝ) = 11 := by
  norm_num`, name: 'Scratch.lean' },
            'The claim “the solution is 4” says more than that. Said in full, it is two claims:',
            { list: [
              '**4 works.** If $x = 4$, then $2x + 3 = 11$. This is checking the answer: put it back in and do the arithmetic.',
              '**Nothing else works.** If $2x + 3 = 11$, then $x = 4$. This is solving: any number that satisfies the equation must be 4.',
            ] },
            'Neither claim follows from the other. The first is about one number. The second is about every real number at once, and it is the one the table could not establish. In Lean each becomes a statement, and the part after “if” becomes a **hypothesis**, written in brackets before the colon with a name of its own:',
            { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  sorry

example (x : ℝ) (h : x = 4) : 2 * x + 3 = 11 := by
  sorry`, name: 'Scratch.lean' },
            'Read the first one aloud: for any real number `x`, given a fact named `h` that says $2x + 3 = 11$, prove $x = 4$. The second swaps the roles of the equation and the answer. Both end in `sorry`, the hole from lesson 2, so Lean accepts them for now and warns that each declaration uses `sorry`. The rest of this lesson fills both holes, and then joins the two claims into one statement.',
            { compare: ['In Python you would check an answer with an `assert`. That is the first claim, for one number. A solver such as SymPy makes the second claim on your behalf: `solve` returns every solution, so a result of `[4]` means 4 and nothing else.', { code: `from sympy import Eq, solve, symbols

x = symbols('x')
assert 2 * 4 + 3 == 11               # 4 works
print(solve(Eq(2 * x + 3, 11), x))   # [4]: and nothing else does`, lang: 'python' }, 'In both cases you trust the library. In Lean you write both claims yourself, and Lean checks every step of each.'] },
          ],
        },
        {
          title: 'Hypotheses and the goal panel',
          body: [
            'Take the easier claim first: 4 works. Here is a finished proof.',
            { code: lean`theorem four_works (x : ℝ) (h : x = 4) : 2 * x + 3 = 11 := by
  rw [h]
  norm_num`, name: 'Scratch.lean' },
            'Put the cursor just after `by` and look at the goal panel. Lean shows the **proof state**: what you have, and what you still have to prove.',
            { text: lean`x : ℝ
h : x = 4
⊢ 2 * x + 3 = 11` },
            'Everything above the turnstile `⊢` is available to you: `x` is a real number, and `h` is a proof that `x = 4`. Below it is the **goal**, the one thing left to prove. Lesson 1 met `⊢ False`, a goal with no proof at all; this one does have a proof. Each tactic changes the proof state, and the panel follows the cursor, so you can step through a proof one line at a time and watch it change.',
            'The hypothesis says that `x` and `4` are equal, so one may replace the other. That is `rw [h]`, from lesson 2: it rewrites every `x` in the goal as `4`. Here is the state after it:',
            { text: lean`x : ℝ
h : x = 4
⊢ 2 * 4 + 3 = 11` },
            'The variable has gone, and what is left is arithmetic on numbers, which `norm_num` closes. With the cursor after `norm_num`, the panel reports that there are no goals: the proof is finished. Checking an answer always goes like this. Substitute, then compute.',
            'Now the other claim, that nothing else works. At the start its state is',
            { text: lean`x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4` },
            'The same move fails. `rw [h]` looks for the left side of `h`, which is `2 * x + 3`, inside the goal, and the goal `x = 4` does not contain it:',
            { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  rw [h]`, name: 'Scratch.lean' },
            { text: `error: Tactic \`rewrite\` failed: Did not find an occurrence of the pattern
  2 * x + 3
in the target expression
  x = 4

x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4` },
            'Read the message as directions. Lean says what it tried (`rewrite`), what it looked for (the pattern `2 * x + 3`), where it looked (the target, which is the goal), and then shows the state it was in. Before the hypothesis can be used, the goal has to be rearranged until `2 * x + 3` appears in it. That rearranging is what solving on paper does, and the next section writes it out.',
            { native: 'Click at the end of any tactic line and the goal panel shows the state after that line; click just after `by` to see the state before the first tactic. With the cursor on a `sorry`, it shows the goal you still owe. The terminal check, `lake lean`, prints only messages, not the states in between. The goal states on this page were printed by Lean itself: the tactic `trace_state` prints the current state as a message, which is a way to see it in the terminal too.' },
          ],
        },
        {
          title: 'One step per line with calc',
          body: [
            'On paper you would write: subtract 3 from both sides to get $2x = 8$, then divide both sides by 2 to get $x = 4$. To prove the goal `x = 4` directly, run the same idea as a chain of equalities that starts at $x$ and ends at 4:',
            { math: tex`x = \frac{(2x + 3) - 3}{2} = \frac{11 - 3}{2} = 4`, theorem: 'only_four_calc' },
            'Each equals sign has its own reason, and the three reasons are of three different kinds:',
            { steps: [
              '$x = \\frac{(2x + 3) - 3}{2}$ is **algebra**. It holds for every real number $x$, whatever the equation says: take 3 away from $2x + 3$, halve what is left, and you are back at $x$.',
              '$\\frac{(2x + 3) - 3}{2} = \\frac{11 - 3}{2}$ **uses the hypothesis**. It replaces $2x + 3$ with 11, which is allowed only because $2x + 3 = 11$.',
              '$\\frac{11 - 3}{2} = 4$ is **arithmetic** on numbers.',
            ] },
            'The first step is the trick worth learning. It writes $x$ in terms of the left side of the equation by undoing what the equation did to $x$. The equation doubles $x$ and then adds 3, so undo the steps in reverse order: subtract 3, then halve. Once the left side appears, the hypothesis can replace it with 11.',
            'Lean writes the chain with `calc`, one step per line, each with its reason after `:= by`:',
            { code: lean`theorem only_four_calc (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by rw [h]
    _ = 4 := by norm_num`, name: 'Scratch.lean' },
            '`calc` starts the chain with its first step. Each later line begins with `_`, which stands for the right side of the line above, so the second line means `((2 * x + 3) - 3) / 2 = (11 - 3) / 2`. Lean checks that the chain starts with the left side of the goal and ends with its right side, and that each step has a valid reason. The reasons are the three kinds above: `ring` for algebra that holds for every $x$, `rw [h]` for the step that uses the hypothesis, `norm_num` for arithmetic.',
            'Each step is a small goal of its own. Here is the goal panel with the cursor in the first, second and third step:',
            { text: lean`x : ℝ
h : 2 * x + 3 = 11
⊢ x = (2 * x + 3 - 3) / 2` },
            { text: lean`x : ℝ
h : 2 * x + 3 = 11
⊢ (2 * x + 3 - 3) / 2 = (11 - 3) / 2` },
            { text: lean`x : ℝ
h : 2 * x + 3 = 11
⊢ (11 - 3) / 2 = 4` },
            'Lean prints `2 * x + 3 - 3` without the inner brackets, because subtraction groups from the left anyway. In the second step, `rw [h]` turns the left side into `(11 - 3) / 2`, and then both sides are the same expression. `rw` always finishes by trying to close a goal whose two sides are identical, so nothing more is needed there.',
            'The point of writing the chain is that Lean checks each reason separately, and objects to exactly the step whose reason is wrong. Justify the middle step with `ring`, as if it were algebra:',
            { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by ring
    _ = 4 := by norm_num`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4` },
            'Lesson 2 said that `ring` does not read hypotheses, and this is what that looks like. `ring` simplified both sides of the middle step as far as algebra allows, reached $x$ on the left and 4 on the right, and stopped, because $x = 4$ is not algebra. It is the very claim you are proving. The leftover goal tells you that this step needs a fact, not a calculation. Lean also prints a suggestion to try `ring_nf`. That tactic would only show the same leftover goal, so ignore it.',
            { tip: 'Not sure which reason a step needs? Ask whether the step would still be true if the equation said something else. If it would, it is algebra (`ring`) or arithmetic (`norm_num`). If it is true only because of the equation, it needs the hypothesis.' },
          ],
        },
        {
          title: 'linarith: linear arithmetic, all at once',
          body: [
            'Writing every step is how you understand a proof. Once you do, there is a tactic that finds steps of this kind by itself:',
            { code: lean`theorem only_four (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  linarith`, name: 'Scratch.lean' },
            '`linarith` proves a goal that follows from the hypotheses by **linear arithmetic**: adding hypotheses together, multiplying them by numbers, and comparing the results. Here it halves `h` and rearranges, which is what the `calc` chain did. It proves inequalities as well as equations, and it combines as many hypotheses as it needs:',
            { code: lean`example (x : ℝ) (h : 3 * x - 7 = 2 * x + 5) : x = 12 := by
  linarith

example (x : ℝ) (h : x / 4 + 1 = 3) : x = 8 := by
  linarith

example (x : ℝ) (h : 2 * x + 3 = 11) : x < 5 := by
  linarith

example (x y : ℝ) (h1 : x ≤ 3) (h2 : y ≤ 2) : x + y ≤ 5 := by
  linarith`, name: 'Scratch.lean' },
            'What does **linear** mean? Each side is a sum of terms, and each term is a number, or a number times a single variable. Dividing by a number counts, because $\\tfrac{x}{4}$ is $\\tfrac{1}{4} \\cdot x$. Multiplying two variables together, or dividing by a variable, does not.',
            { table: { head: ['Expression', 'Linear?', 'Why'], rows: [
              ['$3x - 7$', 'Yes', 'A number times $x$, plus a number'],
              ['$\\tfrac{x}{4} + 1$', 'Yes', 'Dividing by 4 is multiplying by $\\tfrac{1}{4}$'],
              ['$x + y - 10$', 'Yes', 'Each variable appears alone, times a number'],
              ['$x \\cdot y$', 'No', 'Two variables multiplied together'],
              ['$x^2$', 'No', '$x$ multiplied by itself'],
              ['$\\tfrac{1}{x}$', 'No', 'Dividing by a variable'],
            ] } },
            'A nonlinear term does not stop `linarith`. It treats the term as one more unknown. Given $x^2 = 4$, it proves $x^2 + 1 = 5$, because if you call $x^2$ by a new name, say $u$, then $u + 1 = 5$ follows from $u = 4$ linearly:',
            { code: lean`example (x : ℝ) (h : x ^ 2 = 4) : x ^ 2 + 1 = 5 := by
  linarith`, name: 'Scratch.lean' },
            'What it cannot do is look inside such a term. From $x \\cdot y = 6$ and $x = 2$ you can see that $y = 3$: substitute 2 for $x$, then divide by 2. `linarith` does neither. To it, `x * y` is an unknown with no connection to `x` or to `y`:',
            { code: lean`example (x y : ℝ) (h1 : x * y = 6) (h2 : x = 2) : y = 3 := by
  linarith`, name: 'Scratch.lean' },
            { text: lean`error: linarith failed to find a contradiction
case h1
x y : ℝ
h1 : x * y = 6
h2 : x = 2
a✝ : y < 3
⊢ False
failed` },
            'The message reflects how `linarith` works. To prove $y = 3$ it proves $y \\ge 3$ and $y \\le 3$ separately. For each one it assumes the opposite, here `a✝ : y < 3`, and looks for a way to combine the hypotheses into a contradiction such as $0 < 0$. (The `✝` marks a hypothesis that Lean added and you cannot refer to by name.) When no combination works, it reports the state it was stuck in. Section 7 is about what such a failure does and does not tell you.',
            'If `linarith` can do all this, why write the `calc` at all? For three reasons. First, to see the reasons: in this course the first proof of anything is written step by step, so that the paper argument and the Lean one say the same thing. Second, to find a mistake: when `linarith` fails, a chain shows which step is wrong. Third, for steps that are not linear: `ring` justifies algebra with squares and products, which `linarith` cannot see into.',
            { aside: 'How does `linarith` find a combination? It collects the hypotheses, and the opposite of the goal, as inequalities between linear expressions. Then it looks for numbers, none negative, to multiply each one by, so that adding them up gives something plainly false. For `h : 2 * x + 3 = 11` and the assumed opposite `x < 4`: doubling the second gives $2x < 8$, adding 3 gives $2x + 3 < 11$, and `h` says the left side is 11, so $11 < 11$. Finding the multipliers is a standard problem in linear programming. The multipliers it finds are then checked by Lean like any other proof, so `linarith` cannot prove something false.' },
          ],
        },
        {
          title: 'If and only if',
          body: [
            'The two claims from the first section are halves of one statement: for every real number $x$, $2x + 3 = 11$ **if and only if** $x = 4$. “If and only if” means each side implies the other, and it is exactly what “the solution set is $\\{4\\}$” means. Lean writes it `↔` (type `\\iff`):',
            { math: tex`2x + 3 = 11 \iff x = 4`, theorem: 'solution_set' },
            { code: lean`theorem solution_set (x : ℝ) : 2 * x + 3 = 11 ↔ x = 4 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num`, name: 'Scratch.lean' },
            'Three things are new. First, `constructor` splits the `↔` into its two directions, each a goal of its own:',
            { text: lean`case mp
x : ℝ
⊢ 2 * x + 3 = 11 → x = 4

case mpr
x : ℝ
⊢ x = 4 → 2 * x + 3 = 11` },
            'The arrow `→` (type `\\to`) reads “implies”. Lean names the two directions `mp` and `mpr`, forwards and backwards; the names come from modus ponens, the old name for using an implication. Second, `intro h`. Each goal is an implication, and the way to prove “if A then B” is to assume A and prove B. `intro h` makes the assumption: it moves the left side of the arrow above the line and names it `h`. In the first goal that gives',
            { text: lean`case mp
x : ℝ
h : 2 * x + 3 = 11
⊢ x = 4` },
            'This is exactly the state of the “nothing else works” claim, and `linarith` finishes it as before. The second goal, after its own `intro h`, is the “4 works” claim, and `rw [h]` then `norm_num` finish it. So the `mp` direction is solving and the `mpr` direction is checking.',
            'Third, the dots. After `constructor` there are two goals, and `·` (type `\\.`) focuses on one of them: the lines indented under a dot work on that goal alone, and must finish it before the next dot begins. A tactic without a dot works on the first goal, so the proof would still go through, but Mathlib’s style linter would warn you to focus, and a long proof with several open goals is hard to read.',
            { pitfall: ['Why insist on both directions? Because each can hold without the other. Take an equation with no solution at all, $x + 1 = x + 2$. The forward direction can be proved with any answer you like:', { code: lean`example (x : ℝ) (h : x + 1 = x + 2) : x = 4 := by
  linarith

example (x : ℝ) (h : x + 1 = x + 2) : x = 5 := by
  linarith`, name: 'Scratch.lean' }, '`linarith` notices that the hypothesis is impossible (take $x$ from both sides and it says $1 = 2$), and from an impossible hypothesis anything follows. So “if $x + 1 = x + 2$ then $x = 4$” is true, and tells you nothing. The backward direction catches it. Put $x = 4$ back in and the claim becomes $5 = 6$, which `norm_num` reduces to `False`:', { code: lean`example (x : ℝ) : x + 1 = x + 2 ↔ x = 4 := by
  constructor
  · intro h
    linarith
  · intro h
    rw [h]
    norm_num`, name: 'Scratch.lean' }, { text: lean`error: unsolved goals
case mpr
x : ℝ
h : x = 4
⊢ False` }, 'Solving without checking can produce answers to an equation that has none. Checking without solving can miss answers, as section 7 shows.'] },
          ],
        },
        {
          title: 'Two equations, two unknowns',
          body: [
            'A system of equations asks for values that satisfy all of its equations at once. Take $x + y = 10$ and $x - y = 2$. Compute first: try the pair $x = 6$, $y = 4$ in both left sides.',
            { code: lean`#eval (6 + 4, 6 - 4)`, name: 'Scratch.lean' },
            { text: lean`(10, 2)` },
            'Both equations hold, so the pair works. The solving claim is that it is the only pair: if $x + y = 10$ and $x - y = 2$, then $x = 6$ **and** $y = 4$. “And” is written `∧` (type `\\and`), and `constructor` splits it into two goals, just as it split `↔`:',
            { code: lean`theorem system (x y : ℝ) (h1 : x + y = 10) (h2 : x - y = 2) : x = 6 ∧ y = 4 := by
  constructor
  · linarith
  · linarith`, name: 'Scratch.lean' },
            { text: lean`case left
x y : ℝ
h1 : x + y = 10
h2 : x - y = 2
⊢ x = 6

case right
x y : ℝ
h1 : x + y = 10
h2 : x - y = 2
⊢ y = 4` },
            'There is no `intro` this time: an “and” is not an implication, so there is nothing to assume. Each goal has both hypotheses available, and `linarith` combines them. For $x$ it adds the two equations; for $y$ it subtracts one from the other. The checking direction would assume $x = 6$ and $y = 4$ and substitute both, as the `#eval` line did with numbers. Lesson 8 returns to “and”, and lesson 9 introduces “or”.',
            { aside: ['Elimination, in one line. On paper you solve this system by adding the equations to eliminate $y$: $2x = 12$, so $x = 6$. Written as a single chain, the same idea is', { math: tex`x = \frac{(x + y) + (x - y)}{2} = \frac{10 + 2}{2} = 6`, theorem: 'eliminate' }, { code: lean`theorem eliminate (x y : ℝ) (h1 : x + y = 10) (h2 : x - y = 2) : x = 6 := by
  calc x = ((x + y) + (x - y)) / 2 := by ring
    _ = (10 + 2) / 2 := by rw [h1, h2]
    _ = 6 := by norm_num`, name: 'Scratch.lean' }, '`rw [h1, h2]` rewrites with each hypothesis in turn. Choosing what to add or subtract is the whole art of elimination, and it is exactly what `linarith` searches for: a number to multiply each hypothesis by so that the sum gives the goal. Here both numbers are $\\tfrac{1}{2}$.'] },
          ],
        },
        {
          title: 'When it rightly fails',
          body: [
            'A tactic that fails is giving you information. Sometimes it means the claim is false. Sometimes it means the tactic is the wrong tool for a true claim. Telling the two apart is a large part of using Lean well.',
            'First, a false claim. Change the answer to 5:',
            { code: lean`example (x : ℝ) (h : 2 * x + 3 = 11) : x = 5 := by
  linarith`, name: 'Scratch.lean' },
            { text: lean`error: linarith failed to find a contradiction
case h1
x : ℝ
h : 2 * x + 3 = 11
a✝ : x < 5
⊢ False
failed` },
            '`linarith` split the goal into $x \\ge 5$ and $x \\le 5$, assumed the opposite of the first, `x < 5`, and found no contradiction. There is none to find: $x = 4$ satisfies both `h` and `x < 5`. The failure is correct.',
            'Now a claim that looks like the same kind: if $x^2 = 4$, then $x = 2$.',
            { code: lean`example (x : ℝ) (h : x ^ 2 = 4) : x = 2 := by
  linarith`, name: 'Scratch.lean' },
            { text: lean`error: linarith failed to find a contradiction
case h1
x : ℝ
h : x ^ 2 = 4
a✝ : x < 2
⊢ False
failed` },
            'Ask which kind of failure this is. Is the claim false, or is $x^2$ simply too much for a linear tactic? Lesson 2’s `plausible` answers the first question by searching for a counterexample. It needs numbers it can generate, so state the claim over ℚ. The `config` fixes the random seed so that you see the same run as this page; without it, `plausible` tries fresh values each time.',
            { code: lean`example (x : ℚ) (h : x ^ 2 = 4) : x = 2 := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
            { text: lean`===================
Found a counter-example!
x := -2
guard: 4 = 4
issue: -2 = 2 does not hold
(0 shrinks)
-------------------` },
            'The counterexample is $x = -2$. The `guard` line says the hypothesis holds there, since $(-2)^2$ is 4, and the `issue` line says the conclusion fails. Confirm it by computing both squares:',
            { code: lean`#eval ((-2 : ℚ) ^ 2, (2 : ℚ) ^ 2)`, name: 'Scratch.lean' },
            { text: lean`(4, 4)` },
            'So the claim is false and the failure is correct. Squaring loses the sign of the number squared, so $x^2 = 4$ has two solutions, 2 and $-2$. The true statement is $x^2 = 4 \\iff x = 2 \\lor x = -2$, where $\\lor$ means “or”, and lesson 11 proves it. Notice that checking alone would never have caught this: $x = 2$ passes the check perfectly. It was the solving direction that was false.',
            'Here is the trap. Add the hypothesis that $x$ is positive, and the claim becomes true. `linarith` still fails:',
            { code: lean`example (x : ℝ) (h : x ^ 2 = 4) (hx : x > 0) : x = 2 := by
  linarith`, name: 'Scratch.lean' },
            { text: lean`error: linarith failed to find a contradiction
case h1
x : ℝ
h : x ^ 2 = 4
hx : x > 0
a✝ : x < 2
⊢ False
failed` },
            'So “linarith failed” does not mean “false”. It means that no linear combination of the hypotheses reaches the goal. Getting from $x^2 = 4$ and $x > 0$ to $x = 2$ needs a step that multiplies, through $(x - 2)(x + 2) = 0$, and multiplying is not linear. Lesson 8 introduces `nlinarith`, which can multiply hypotheses together, and lesson 11 solves quadratic equations properly.',
            { table: { head: ['Claim', 'True?', 'Why linarith failed'], rows: [
              ['$2x + 3 = 11 \\implies x = 5$', 'No: $x = 4$', 'There is nothing to find'],
              ['$x^2 = 4 \\implies x = 2$', 'No: $x = -2$', 'There is nothing to find'],
              ['$xy = 6,\\ x = 2 \\implies y = 3$', 'Yes', 'Substituting into $xy$ is not linear'],
              ['$x^2 = 4,\\ x > 0 \\implies x = 2$', 'Yes', 'It needs a multiplication'],
            ] } },
            'When `linarith` fails, test the claim before you blame the tactic: `plausible` over ℚ, or an `#eval` at a value you suspect. If you find a counterexample, the claim needs repairing. If you do not, look for the step that is not linear.',
            { native: ['You may have noticed `x ^ 2`, with spaces, in the hypotheses on this page. Mathlib’s style linter, which your workbook runs, accepts `x^2` after the colon but asks for spaces round `^` inside a hypothesis:', { code: lean`example (x : ℝ) (h : x^2 = 4) : x^2 + 1 = 5 := by
  linarith`, name: 'Scratch.lean' }, { text: lean`warning: missing space in the source

This part of the code
  'x^2 = 4)'
should be written as
  'x ^ 2'` }, 'It is only a style warning and changes nothing about the proof. Write `x ^ 2` in hypotheses and it goes away.'] },
          ],
        },
      ],
      takeaways: [
        'Solving an equation makes two claims: the answer works (checking), and nothing else works (solving). Neither follows from the other.',
        'Hypotheses sit above the `⊢` in the goal panel and the goal below it. `rw [h]` substitutes using a hypothesis, and `intro h` assumes the left side of an implication.',
        '`calc` writes a proof as a chain of equalities with one reason per step: `ring` for algebra, `rw [h]` for a hypothesis, `norm_num` for arithmetic.',
        '`linarith` proves whatever follows from the hypotheses by adding them and multiplying by numbers. It treats `x ^ 2` and `x * y` as unknowns it cannot see inside.',
        '`A ↔ B` is two implications. `constructor` splits it into the goals `mp` and `mpr`, and `·` works on one goal at a time.',
        'A failed tactic is evidence, not a verdict. Test the claim with `plausible` or `#eval` to tell a false claim from a step the tactic cannot take.',
      ],
      quiz: [
        {
          q: 'Lean shows this goal state. What does it say?',
          code: lean`x y : ℝ
h1 : x + y = 10
h2 : x - y = 2
⊢ y = 4`,
          options: [
            { t: 'You may use `h1` and `h2`, and you must prove `y = 4`.', ok: true, why: 'Everything above `⊢` is available to you. The line below it is the goal, the one thing left to prove.' },
            { t: 'You must prove `h1`, `h2` and `y = 4`.', why: 'The lines above the turnstile are hypotheses: they are given, not owed. Only the line after `⊢` has to be proved.' },
            { t: 'Lean has proved `y = 4` from `h1` and `h2`.', why: 'A goal state lists what remains to be done. When a proof is finished, the panel shows no goals at all.' },
            { t: 'Nothing can be proved until `x` and `y` are given values.', why: '`x y : ℝ` means x and y stand for any real numbers. The proof has to work for every x and y that satisfy `h1` and `h2`, and `linarith` gives one.' },
          ],
        },
        {
          q: 'You “check the answer” to $2x + 3 = 11$ by substituting 4. Which claim does that establish?',
          options: [
            { t: '`x = 4 → 2 * x + 3 = 11`', ok: true, why: 'Checking assumes the answer and confirms the equation. In the `↔` proof it is the `mpr` direction, proved by `rw [h]` and `norm_num`.' },
            { t: '`2 * x + 3 = 11 → x = 4`', why: 'That is the solving direction: every solution is 4. Substituting 4 cannot establish it, because it says nothing about other numbers, and the `x ^ 2 = 4` example shows how that goes wrong.' },
            { t: '`2 * x + 3 = 11 ↔ x = 4`', why: 'That is both directions together. Substituting establishes only one of them.' },
          ],
        },
        {
          q: 'In this chain, which justification would Lean reject if you used it for the middle step?',
          code: lean`theorem only_four_calc (x : ℝ) (h : 2 * x + 3 = 11) : x = 4 := by
  calc x = ((2 * x + 3) - 3) / 2 := by ring
    _ = (11 - 3) / 2 := by rw [h]
    _ = 4 := by norm_num`,
          options: [
            { t: '`by ring`', ok: true, why: '`ring` does not use hypotheses. It reduces the step to `x = 4`, which is not algebra but the claim being proved, and leaves that as an unsolved goal.' },
            { t: '`by rw [h]`', why: 'This is the justification the proof uses. It replaces `2 * x + 3` with `11`, after which both sides are identical and `rw` closes the goal.' },
            { t: '`by linarith`', why: 'The step is a linear consequence of `h`, so `linarith` proves it too. It just hides the reason that `rw [h]` makes visible.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these can `linarith` prove from the hypothesis or hypotheses given?',
          options: [
            { t: '`x < 5`, from `h : 2 * x + 3 = 11`', ok: true, why: 'Linear: `h` forces x = 4, and 4 < 5. `linarith` proves inequalities as well as equations.' },
            { t: '`x = 8`, from `h : x / 4 + 1 = 3`', ok: true, why: 'Dividing by the number 4 is multiplying by 1/4, which is linear.' },
            { t: '`x ^ 2 + 1 = 5`, from `h : x ^ 2 = 4`', ok: true, why: '`linarith` treats `x ^ 2` as one unknown, and the goal follows from `h` linearly.' },
            { t: '`y = 3`, from `h1 : x * y = 6` and `h2 : x = 2`', why: 'True, but it needs substituting 2 into `x * y`, which is not a linear step. To `linarith`, `x * y` is an unknown with no link to `x` or `y`.' },
            { t: '`x = 2`, from `h : x ^ 2 = 4`', why: 'False: x = −2 satisfies the hypothesis. No tactic can prove it.' },
          ],
        },
        {
          q: 'Why does $x^2 = 4$ not give $x = 2$?',
          options: [
            { t: 'Because $x = -2$ satisfies it too: squaring loses the sign.', ok: true, why: '`plausible` finds exactly this counterexample. The true statement is that x = 2 or x = −2.' },
            { t: 'Because `linarith` cannot handle squares.', why: '`linarith` does fail here, but that is not the reason the claim fails. No tactic could prove it, because it is false. With x > 0 added the claim is true, and `linarith` still fails.' },
            { t: 'Because 4 has no square root in ℚ.', why: '2 is a rational square root of 4. The trouble is that −2 is another one.' },
            { t: 'Because real numbers cannot be computed in Lean.', why: 'That limits `#eval`, not proof. The claim is false over ℚ and over ℝ alike.' },
          ],
        },
        {
          q: 'This is the goal state. What is the goal after `rw [h]`?',
          code: lean`x : ℝ
h : x = 4
⊢ 2 * x + 3 = 11`,
          options: [
            { t: '`⊢ 2 * 4 + 3 = 11`', ok: true, why: '`rw [h]` replaces every `x` in the goal with `4`, the right side of `h`. The arithmetic is left for `norm_num`.' },
            { t: '`⊢ 11 = 11`', why: '`rw` substitutes and does no arithmetic. Working out `2 * 4 + 3` is the job of `norm_num`.' },
            { t: '`⊢ x = 4`', why: 'Rewriting does not solve for x. It replaces x with 4 inside the goal.' },
            { t: 'No goals: `rw [h]` finishes the proof.', why: '`rw` closes a goal only when its two sides become the same expression. `2 * 4 + 3` and `11` are equal numbers but different expressions, so the goal stays.' },
          ],
        },
        {
          q: 'What does `constructor` do to the goal `2 * x + 3 = 11 ↔ x = 4`?',
          options: [
            { t: 'It replaces it with two goals, `2 * x + 3 = 11 → x = 4` and `x = 4 → 2 * x + 3 = 11`.', ok: true, why: 'An `↔` is two implications, and `constructor` asks for each in turn, named `mp` and `mpr`.' },
            { t: 'It proves it.', why: '`constructor` only splits the goal. Each half still needs its own proof.' },
            { t: 'It moves `2 * x + 3 = 11` above the line as a hypothesis.', why: 'That is what `intro h` does, after `constructor`, to the goal `2 * x + 3 = 11 → x = 4`.' },
            { t: 'It replaces it with the single goal `x = 4`.', why: 'That would throw away the checking direction. Both directions remain, as two goals.' },
          ],
        },
      ],
      challenges: [{
        id: 'lab-03-equations', kind: 'lab', level: 'core', title: 'Three equations, a system and a broken solution',
        prompt: [
          'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
          ...fetchLab('03'),
          'The file has three parts. **Part A** computes: before you run each `#eval` line, write in the notebook which candidate you expect to solve its equation. **Part B** proves: three equations, each as a `calc` chain and then with `linarith`, then a statement with `↔`, a system, a word problem, and a wrong answer to repair. **Part C** is a stretch about an equation with a parameter.',
          'Exercises 2 to 4 take away more of the chain each time: one reason missing, then all three, then the whole chain. In exercise 4, start the chain by undoing what the equation does to `x`, as the lesson did for $2x + 3$.',
          'Exercise 7 has two `sorry`s inside the statement itself. Replace them with the fare equation and the distance, then prove the statement. Exercise 8 is a false statement: do not try to prove it as it stands. Run the `#eval` line above it, find the student’s mistake, correct the answer in the statement, and prove it.',
          'Exercises 7, 8 and 9 each ask for a short note. Write them in the notebook below.',
          checkLab('03'),
          'You are done when the command prints the results of the `#eval` lines and no errors, and any warning that a declaration uses `sorry` is in Part C.',
          solution('03'),
        ],
        hints: [
          'Exercise 3: ask of each step whether it would still be true if the equation said something else. The first step holds for every x, the second only because of `h`, and the third is about numbers alone. Exercise 4: the equation divides x by 4 and then adds 1, so undo it in reverse: subtract 1, then multiply by 4.',
          'Exercise 6: after `constructor` there are two goals, each with both hypotheses, and `linarith` can finish each one. Exercise 7: the fare for d kilometres is the fixed charge plus 2 for each kilometre. The proof has the same shape as exercise 5.',
          'Exercise 8: the pair Lean prints is the two sides at x = 7/2, and they differ. Multiply out 4(x − 1) with care: both terms in the bracket are multiplied by 4. If you write the student’s second line as a `calc` step justified by `ring`, the goal `ring` leaves shows the mistake. Exercise 9: at a = 0 the left side is 3, whatever x is.',
        ],
        checks: [
          '`lake lean Lab03.lean` prints the results of the `#eval` lines and no errors, and any `sorry` warnings are in Part C.',
          'In Part A, the candidate I predicted for each equation was the one that gave the right side.',
          'In exercise 4, I wrote the chain myself, and each of its steps is justified by `ring`, `rw [h]` or `norm_num`.',
          'In exercise 8, I saw the two sides disagree at the student’s answer, and Lean accepted my corrected statement.',
        ],
        notes: [
          { label: 'Part A: the candidates that worked', placeholder: 'For each equation, the candidate you predicted and the one that gave the right side.' },
          { label: 'Exercise 7: the taxi fare', placeholder: 'What d stands for, the equation you wrote, and which direction of your statement says 7 km costs 17 and which says no other distance does.' },
          { label: 'Exercise 8: the student’s mistake', placeholder: 'Which line of the working is wrong, what it should say, and the correct answer.' },
          { label: 'Exercise 9: the parameter', placeholder: 'For which values of a does a·x + 3 = 11 have exactly one solution? What goes wrong at a = 0, and what does Lean give for 8 / 0?' },
        ],
      }],
    },
    {
      id: 'functions',
      category: part,
      title: 'Functions you can run and reason about',
      summary: 'Define a function, run it on rational inputs to see its table and its graph, then prove facts about every real input it can take: a value, a symmetry, a lower bound. Along the way, functions without names, functions Lean cannot run, and the average rate of change.',
      minutes: 35,
      topics: ['def and unfold', 'Run on ℚ, prove on ℝ', 'have and exact', 'fun', 'noncomputable', 'Average rate of change'],
      sections: [
        {
          title: 'A function is a rule',
          body: [
            'A function takes an input and gives back an output, by a rule. Lesson 3’s equations were about one unknown number. A function is about all of its inputs at once, and most of the rest of this course is about functions. Here is the first one the course keeps coming back to, $x \\mapsto x^2 + 1$, defined in Lean:',
            { code: lean`def fq (x : ℚ) : ℚ := x^2 + 1`, name: 'Scratch.lean' },
            'Read it left to right: define (`def`) a function called `fq`, whose input `x` is a rational number, whose output is a rational number (the `: ℚ` after the bracket), and whose rule is $x^2 + 1$. The `q` in the name is a reminder that this copy works in ℚ. The next section explains why there will be a second copy.',
            'Running it is the compute step. To apply a function, write the input after it, separated by a space:',
            { code: lean`#eval [fq (-2), fq (-1), fq 0, fq 1, fq 2]`, name: 'Scratch.lean' },
            { text: lean`[5, 2, 1, 2, 5]` },
            { code: lean`#eval [fq (1 / 2), fq (3 / 2), fq 3]`, name: 'Scratch.lean' },
            { text: lean`[5 / 4, 13 / 4, 10]` },
            'Each input and its output make a point $(x, x^2 + 1)$, and the **graph** of a function is the set of all its points. Here are the points you have computed, on the curve they lie on:',
            {
              widget: 'plot',
              title: 'The graph of y = x² + 1, with points from the table',
              x: [-2.6, 2.6], y: [-0.5, 7], xStep: 1, yStep: 1,
              curves: [{ f: x => x * x + 1, label: 'y = x² + 1', labelAt: -1.6 }],
              points: [
                { x: -2, y: 5, label: '(−2, 5)' }, { x: -1, y: 2, label: '(−1, 2)' }, { x: 0, y: 1, label: '(0, 1)' },
                { x: 1, y: 2, label: '(1, 2)' }, { x: 1.5, y: 3.25 }, { x: 2, y: 5, label: '(2, 5)' },
              ],
              caption: 'Each dot is a value Lean printed above; the unlabelled one is x = 3/2. The curve joins them up, and it is drawn by sampling, so it is a picture of the function, not a proof about it.',
            },
            'Two things stand out, and they are worth writing down as conjectures, because section 4 proves both. The values are **symmetric**: $-2$ and $2$ give the same output, and so do $-1$ and $1$. And the smallest output is 1, at $x = 0$; nothing in the table is lower.',
            { pitfall: ['Write `fq (-2)`, with brackets. Without them, `fq -2` means `fq` minus 2. Subtracting 2 from a function gives another function, the one that sends x to `fq x - 2`, and `#eval` cannot print a function:', { code: lean`#eval fq -2`, name: 'Scratch.lean' }, { text: `error: Could not synthesize a \`ToExpr\`, \`Repr\`, or \`ToString\` instance for type
  ℚ → ℚ` }, 'Fractions need brackets for the same reason. Applying a function binds more tightly than any arithmetic, so `fq 1 / 2` is `fq 1` divided by 2:', { code: lean`#eval fq 1 / 2`, name: 'Scratch.lean' }, { text: lean`1` }] },
            { compare: ['In Python with type hints, the same function would be', { code: `from fractions import Fraction

def fq(x: Fraction) -> Fraction:
    return x ** 2 + 1

print([fq(Fraction(n)) for n in (-2, -1, 0, 1, 2)])`, lang: 'python' }, 'Lean writes `fq 2` where Python writes `fq(2)`, and brackets appear only for grouping. The types are not hints either: Lean checks them, and the next section shows `fq` refusing a real number.'] },
          ],
        },
        {
          title: 'Two copies: one to run, one to reason about',
          body: [
            'Lesson 1 drew a line between two kinds of number. ℚ can be computed exactly; ℝ is the one the mathematics is about. Functions inherit the split. The claims in this lesson are about every real number, so the function they describe has to take real inputs:',
            { code: lean`def f (x : ℝ) : ℝ := x^2 + 1`, name: 'Scratch.lean' },
            'The rule is the same; the number type is not. Why not use `fq` for everything? Because a theorem about `fq` covers only rational inputs, and many numbers that matter are not rational. $\\sqrt{2}$ is the first you will meet, and `fq` will not even accept it:',
            { code: lean`#eval fq (Real.sqrt 2)`, name: 'Scratch.lean' },
            { text: lean`error: Application type mismatch: The argument
  √2
has type
  ℝ
but is expected to have type
  ℚ
in the application
  fq √2` },
            'The real copy takes it, and Lean proves that $f(\\sqrt{2}) = 3$:',
            { code: lean`example : f (Real.sqrt 2) = 3 := by
  norm_num [f]`, name: 'Scratch.lean' },
            'So the working rule for the whole course is **run on ℚ, prove on ℝ**. Experiments use the ℚ copy, because `#eval` computes it exactly. Theorems are about the ℝ copy. The two copies have the same rule, so what a table shows about one is evidence about the other.',
            'What happens if you run the real copy?',
            { code: lean`#eval f 2`, name: 'Scratch.lean' },
            { text: lean`Real.ofCauchy (sorry /- 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, ... -/)` },
            'The answer, 5, is in there, but not in a form you would want to rely on. With a division in the rule it is worse: section 6 shows a real function that Lean refuses to run at all.',
            { aside: 'What is that printout? In Mathlib a real number is built from rationals, as a sequence of rational approximations that get closer and closer together (a Cauchy sequence), where two sequences count as the same number when the gap between them shrinks to 0. `Real.ofCauchy` wraps such a sequence up as a real number. `#eval` cannot write a real number as a Lean expression, so it prints `sorry` in its place, followed by a comment (`/- … -/`) listing the first ten approximations. For $f(2)$ every approximation is exactly 5. For $\\sqrt{2}$ you would see fractions closing in on it forever, and no finite part of that list can tell you whether a real number is, say, exactly zero. That is why equality of real numbers cannot be settled by running a program, and why this course proves facts about ℝ instead of evaluating them.' },
          ],
        },
        {
          title: 'Proving one value',
          body: [
            'The table says that `fq 2` is 5. Over ℝ that becomes a claim to prove, and the tool is lesson 1’s `norm_num`, with one addition:',
            { code: lean`theorem f_two : f 2 = 5 := by
  norm_num [f]`, name: 'Scratch.lean' },
            'The `[f]` gives `norm_num` permission to **unfold** `f`: to replace `f 2` with the body of the definition, $2^2 + 1$. Without it, `norm_num` treats `f` as a name it knows nothing about, and gets nowhere:',
            { code: lean`example : f 2 = 5 := by
  norm_num`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
⊢ f 2 = 5` },
            'You can also do the two jobs one at a time. `unfold f` replaces `f` with its definition everywhere in the goal, with the argument put in for the input. Then `norm_num` does the arithmetic. Here is the goal between the two lines:',
            { code: lean`example : f 2 = 5 := by
  unfold f
  norm_num`, name: 'Scratch.lean' },
            { text: lean`⊢ 2 ^ 2 + 1 = 5` },
            'Two other tactics look as if they should work, and do not. `rfl` claims that both sides become the same by unfolding definitions:',
            { code: lean`example : f 2 = 5 := by
  rfl`, name: 'Scratch.lean' },
            { text: `error: Tactic \`rfl\` failed: The left-hand side
  f 2
is not definitionally equal to the right-hand side
  5

⊢ f 2 = 5` },
            'As lesson 1 found, `rfl` is the wrong tool for arithmetic. Lean would have to unfold the definitions of the number system itself, which for ℝ is impossible, and even the rational copy fails the same way: `rfl` cannot prove `fq 2 = 5` either. `norm_num` succeeds because it proves arithmetic by rules, not by unfolding.',
            '`simp [f]` unfolds `f` and tidies up, but stops before the arithmetic:',
            { code: lean`example : f 2 = 5 := by
  simp [f]`, name: 'Scratch.lean' },
            { text: lean`error: unsolved goals
⊢ 2 ^ 2 + 1 = 5` },
            '`simp` is a general-purpose simplifier. This course holds it back until lesson 16, because it hides the steps it takes. Here you can see what it did and what it did not do: it unfolded `f`, and it never worked out that $2^2 + 1$ is 5.',
            { table: { head: ['Tactic', 'What happens to f 2 = 5'], rows: [
              ['`norm_num [f]`', 'Unfolds `f`, computes, done'],
              ['`unfold f`, then `norm_num`', 'The same, one step at a time'],
              ['`norm_num`', 'Stuck: it may not look inside `f`'],
              ['`rfl`', 'Fails: arithmetic is not proved by unfolding'],
              ['`simp [f]`', 'Unfolds `f`, then stops at `2 ^ 2 + 1 = 5`'],
            ] } },
          ],
        },
        {
          title: 'Something true of every input',
          body: [
            'One value is one point of the graph. The conjectures from section 1 are about every point: $f(-x) = f(x)$ for every real $x$, and $f(x) \\ge 1$ for every real $x$. A function with the first property is called **even**, and its graph is symmetric about the vertical axis.',
            'Why is $f$ even? Because $(-x)^2 = x^2$: a negative times a negative is positive, so squaring forgets the sign. That is algebra, true for every $x$, so once the definition is unfolded `ring` proves it:',
            { math: tex`f(-x) = (-x)^2 + 1 = x^2 + 1 = f(x)`, theorem: 'f_even' },
            { code: lean`theorem f_even (x : ℝ) : f (-x) = f x := by
  unfold f
  ring`, name: 'Scratch.lean' },
            { text: lean`x : ℝ
⊢ (-x) ^ 2 + 1 = x ^ 2 + 1` },
            'That is the goal after `unfold f`. Both uses of `f` have been replaced, with `-x` put in for the input on the left. The `x` before the colon makes this a claim about every real number, as in lesson 2.',
            'The lower bound needs a fact rather than algebra. On paper: a square is never negative, so $x^2 \\ge 0$, and adding 1 to both sides gives $x^2 + 1 \\ge 1$. The second step is linear, a job for `linarith`. Try it straight away and it fails:',
            { code: lean`example (x : ℝ) : f x ≥ 1 := by
  unfold f
  linarith`, name: 'Scratch.lean' },
            { text: lean`error: linarith failed to find a contradiction
x : ℝ
a✝ : x ^ 2 + 1 < 1
⊢ False
failed` },
            '`linarith` assumed the opposite, $x^2 + 1 < 1$, and found nothing wrong with it. To `linarith`, `x ^ 2` is just an unknown, as lesson 3 showed, and an unknown might be negative. The missing fact is that squares are never negative. Mathlib has it, as a theorem called `sq_nonneg`:',
            { code: lean`#check sq_nonneg (3 : ℝ)`, name: 'Scratch.lean' },
            { text: lean`sq_nonneg 3 : 0 ≤ 3 ^ 2` },
            'You use `sq_nonneg` like a function: give it a number $a$ and it returns a proof that $0 \\le a^2$. Give it `x`, put the result on the table with `have`, and `linarith` can use it:',
            { math: tex`x^2 \ge 0 \implies x^2 + 1 \ge 1`, theorem: 'f_ge_one' },
            { code: lean`theorem f_ge_one (x : ℝ) : f x ≥ 1 := by
  unfold f
  have h : 0 ≤ x^2 := sq_nonneg x
  linarith`, name: 'Scratch.lean' },
            { text: lean`x : ℝ
h : 0 ≤ x ^ 2
⊢ x ^ 2 + 1 ≥ 1` },
            '`have h : 0 ≤ x^2 := sq_nonneg x` states a new fact, names it `h`, and proves it on the spot. From then on `h` sits above the line like a hypothesis, as the state above shows, and `linarith` combines it with the goal. This is how the course uses automation: you choose the fact that matters, and the tactic does the bookkeeping.',
            'When a fact matches the goal exactly, you do not need `linarith` at all. `exact` closes a goal with a proof of exactly that statement:',
            { code: lean`example (x : ℝ) : 0 ≤ x^2 := by
  exact sq_nonneg x`, name: 'Scratch.lean' },
            'It is exact in the strict sense. Ask it to prove $1 \\le x^2 + 1$ with the same fact and it refuses, saying what it had and what was wanted:',
            { code: lean`example (x : ℝ) : 1 ≤ x^2 + 1 := by
  exact sq_nonneg x`, name: 'Scratch.lean' },
            { text: lean`error: Type mismatch
  sq_nonneg x
has type
  0 ≤ x ^ 2
but is expected to have type
  1 ≤ x ^ 2 + 1` },
            'Lean also adds a note about definitions it did not unfold; you can ignore it. Last, check that the bound is the best one. Could $f(x)$ be strictly greater than 1 everywhere? `plausible`, run on the ℚ copy with a fixed seed, finds the counterexample:',
            { code: lean`example (x : ℚ) : fq x > 1 := by
  plausible (config := { randomSeed := some 42 })`, name: 'Scratch.lean' },
            { text: lean`===================
Found a counter-example!
x := 0
issue: 1 < 1 does not hold
(0 shrinks)
-------------------` },
            'At $x = 0$ the value is exactly 1. So 1 is the least value of $f$: the table suggested it, `f_ge_one` proves that nothing goes lower, and the counterexample shows that nothing stronger is true.',
            { tip: 'Mathlib’s names describe their statements: `sq_nonneg` is “square, nonnegative”. Lesson 9 shows how to search for a theorem you need. Until then, every theorem a lab needs is named in the lab file.' },
          ],
        },
        {
          title: 'Functions without names',
          body: [
            'A function does not need a name. Lean writes the function that doubles and adds one as `fun x => 2 * x + 1`: take an input `x`, give back `2 * x + 1`. Apply it like any other function:',
            { code: lean`#eval (fun x : ℚ => 2 * x + 1) 3`, name: 'Scratch.lean' },
            { text: lean`7` },
            'Lean prints an anonymous function back with the arrow `↦`, the usual mathematical notation, and `#check` shows its type. A function from ℝ to ℝ has the type `ℝ → ℝ`. You may type either arrow: `=>` as two characters, or `↦` as `\\mapsto`.',
            { code: lean`#check fun x : ℝ => 2 * x + 1`, name: 'Scratch.lean' },
            { text: lean`fun x ↦ 2 * x + 1 : ℝ → ℝ` },
            'The commonest use of an anonymous function is to hand it to another function. `List.map` applies a function to every element of a list, so a table becomes one line, whether the function has a name or not:',
            { code: lean`#eval [0, 1, 2, 3].map (fun x : ℚ => 2 * x + 1)

#eval [-2, -1, 0, 1, 2].map fq`, name: 'Scratch.lean' },
            { text: lean`[1, 3, 5, 7]` },
            { text: lean`[5, 2, 1, 2, 5]` },
            'Proofs can take anonymous functions too. `norm_num` applies the function to its argument by itself:',
            { code: lean`example : (fun x : ℝ => 2 * x + 1) 3 = 7 := by
  norm_num`, name: 'Scratch.lean' },
            'A definition is just a function with a name. Here is the straight line $2x + 1$, the second function this course keeps returning to, with its two copies. Proofs about it go as before. A line with a positive slope goes uphill: if $a < b$, then $g(a) < g(b)$.',
            { code: lean`def gq (x : ℚ) : ℚ := 2 * x + 1

def g (x : ℝ) : ℝ := 2 * x + 1

theorem g_increasing (a b : ℝ) (h : a < b) : g a < g b := by
  unfold g
  linarith`, name: 'Scratch.lean' },
            'After `unfold g` the goal compares $2a + 1$ with $2b + 1$, which is linear, and `h` is all `linarith` needs. This is a statement about every pair of inputs at once, with a hypothesis that relates them.',
            { compare: 'An anonymous function is Python’s `lambda`: `fun x => 2 * x + 1` is `lambda x: 2 * x + 1`, and `[0, 1, 2, 3].map (fun …)` is `list(map(lambda x: 2 * x + 1, [0, 1, 2, 3]))`, or a list comprehension. A function type such as `ℚ → ℚ` is what Python’s type hints write as `Callable[[Fraction], Fraction]`, except that Lean checks it.' },
          ],
        },
        {
          title: 'noncomputable: functions Lean cannot run',
          body: [
            'The third kind of function the course needs is one that divides. Try the reciprocal, $x \\mapsto \\frac{1}{x}$, on ℝ:',
            { code: lean`def recip (x : ℝ) : ℝ := 1 / x`, name: 'Scratch.lean' },
            { text: lean`error: failed to compile definition, consider marking it as 'noncomputable' because it depends on 'Real.instDivInvMonoid', which is 'noncomputable'` },
            'Lean compiles every `def` into a program it can run, and here it cannot. Mathlib does define division of real numbers (`Real.instDivInvMonoid` is the definition that provides it), but in a way that cannot be run. The message also says what to do: mark the definition `noncomputable`, which tells Lean not to try to compile it.',
            { code: lean`noncomputable def recip (x : ℝ) : ℝ := 1 / x`, name: 'Scratch.lean' },
            'Nothing about the mathematics has changed. You can prove what `recip` gives, exactly as for `f`:',
            { code: lean`example : recip 2 = 1 / 2 := by
  norm_num [recip]

example : recip 0 = 0 := by
  norm_num [recip]`, name: 'Scratch.lean' },
            'The second example is lesson 1’s convention again: dividing by zero gives 0, so `recip 0` is 0. Lean proves it because that is how division is defined, but it is a junk value, not a fact about reciprocals. It is the ledger entry `x / 0 = 0` from lesson 1, now inside a function.',
            'What `noncomputable` stops is running. `#eval` needs a program, so it fails, and anything built from `recip` would be noncomputable too:',
            { code: lean`#eval recip 2`, name: 'Scratch.lean' },
            { text: lean`error: failed to compile definition, consider marking it as 'noncomputable' because it depends on 'recip', which is 'noncomputable'` },
            'So for division, the rule from section 2 is not a preference. To see numbers, you need the ℚ copy:',
            { code: lean`def recipq (x : ℚ) : ℚ := 1 / x

#eval [recipq 4, recipq 0]`, name: 'Scratch.lean' },
            { text: lean`[1 / 4, 0]` },
            { aside: 'Why can real division not be run? To compute $\\frac{1}{x}$, a program has to know whether $x$ is zero, because zero is treated differently. A real number is an endless sequence of approximations, and a program reading 0, 0, 0, … can never be sure that the next term will not move away from 0. No program can decide whether a real number is zero, so Mathlib defines the reciprocal using classical logic, which asserts that $x$ is either zero or not without saying how to find out. Proofs can use that; programs cannot. Addition and multiplication never have to make such a decision, which is why `f` compiled and `recip` did not.' },
          ],
        },
        {
          title: 'Change over an interval',
          body: [
            'Back to $f(x) = x^2 + 1$ and its table. From $x = 1$ to $x = 2$ the output goes from 2 to 5: up by 3, for an input change of 1. The **average rate of change** of a function between two inputs $a$ and $b$ is the change in output divided by the change in input:',
            { math: tex`\frac{f(b) - f(a)}{b - a}` },
            'On the graph it is the slope of the straight line through the two points $(a, f(a))$ and $(b, f(b))$: how far that line rises for each step to the right. It is an **average** because the function itself need not climb steadily in between. It can speed up, slow down or turn back, and only the two ends count.',
            'To compute it for any function, the function has to be an input. `averageRate` takes a function `p` from ℚ to ℚ, and two numbers:',
            { code: lean`def averageRate (p : ℚ → ℚ) (a b : ℚ) : ℚ :=
  (p b - p a) / (b - a)`, name: 'Scratch.lean' },
            { code: lean`#eval [averageRate fq 0 1, averageRate fq 1 2, averageRate fq 2 3]`, name: 'Scratch.lean' },
            { text: lean`[1, 3, 5]` },
            'Over $[0, 1]$, $[1, 2]$ and $[2, 3]$ the rates are 1, 3 and 5. The curve gets steeper as it goes right, by 2 more for each step. That pattern has a reason, $f(x + 1) - f(x) = 2x + 1$, and the stretch exercise of the lab proves it. Intervals elsewhere show the rest of the shape:',
            { code: lean`#eval [averageRate fq (-2) 0, averageRate fq (-1) 1, averageRate fq 1 3]`, name: 'Scratch.lean' },
            { text: lean`[-2, 0, 4]` },
            'From $-2$ to 0 the rate is negative, because the curve falls there. From $-1$ to 1 it is 0, because $f(-1) = f(1)$: the function is even, so the two ends are level, although the curve dips in between. That is exactly what an average hides. Move the slider to see each interval.',
            {
              widget: 'plot',
              title: 'Average rates of change of y = x² + 1',
              x: [-2.6, 3.4], y: [-1, 11], xStep: 1, yStep: 2,
              curves: [{ f: x => x * x + 1, label: 'y = x² + 1', labelAt: -2.2 }],
              slider: { label: 'from a to b', values: [0, 1, 2, 3, 4, 5], names: ['−2 to 0', '−1 to 1', '0 to 1', '1 to 2', '1 to 3', '2 to 3'], start: 3 },
              points: i => intervals[i].slice(0, 2).map(x => ({ x, y: x * x + 1 })),
              segments: i => { const [a, b] = intervals[i]; return [{ from: [a, a * a + 1], to: [b, b * b + 1], extend: true }]; },
              readout: i => { const [a, b, rate] = intervals[i]; return `From $${a}$ to $${b}$: $f(${a}) = ${a * a + 1}$ and $f(${b}) = ${b * b + 1}$, so the average rate of change is $(${b * b + 1} - ${a * a + 1}) / (${b} - ${a < 0 ? `(${a})` : a}) = ${rate}$.`; },
              caption: 'The orange line passes through the two marked points of the curve, at a and at b, and its slope is the average rate of change over that interval. The rates are the ones Lean printed above. Where the curve falls the slope is negative, and over −1 to 1 the line is level although the curve is not.',
            },
            'Now the line $g(x) = 2x + 1$:',
            { code: lean`#eval [averageRate gq 0 1, averageRate gq (-3) 2, averageRate gq 5 (21 / 4)]`, name: 'Scratch.lean' },
            { text: lean`[2, 2, 2]` },
            'Every interval gives 2, however long or short and wherever it is. That is what makes a line a line: its average rate of change is the same everywhere, and that number is its slope. Lesson 14 turns this into a theorem. For $x^2 + 1$ the rate depends on the interval, and lesson 5 asks the obvious next question: what happens to the rate as the interval shrinks towards a single point?',
            'One interval is not allowed. From 1 to 1 the input does not change, and the formula divides by zero:',
            { code: lean`#eval averageRate fq 1 1`, name: 'Scratch.lean' },
            { text: lean`0` },
            'Lean returns its junk value 0, which is not the rate of anything. Lesson 5 meets this problem when it shrinks the interval, and deals with it by stating, as a hypothesis, that the length of the interval is not zero.',
            'Over ℝ, average rates are proved rather than run. `realRate` is the same definition on real numbers. It divides real numbers, so it is `noncomputable`:',
            { code: lean`noncomputable def realRate (p : ℝ → ℝ) (a b : ℝ) : ℝ :=
  (p b - p a) / (b - a)

theorem rate_one_two : realRate f 1 2 = 3 := by
  norm_num [realRate, f]`, name: 'Scratch.lean' },
            '`norm_num [realRate, f]` unfolds both definitions and does the arithmetic, $\\frac{5 - 2}{2 - 1} = 3$. The lab proves more average rates this way, and records the ones you compute so that lesson 5 can pick them up.',
          ],
        },
      ],
      takeaways: [
        'A function is a rule. `def fq (x : ℚ) : ℚ := x^2 + 1` names it, gives the types of its input and output, and states the rule; `fq 2` applies it, and `fq (-2)` needs its brackets.',
        'Run on ℚ, prove on ℝ: keep a ℚ copy for `#eval` and an ℝ copy for theorems. A theorem about the ℚ copy says nothing about inputs such as √2.',
        '`norm_num [f]` proves a value by unfolding `f` and computing, and `unfold f` does just the unfolding. `rfl` and `simp [f]` do not finish the arithmetic.',
        'For a claim about every input, put the variable before the colon. `have` puts a fact such as `sq_nonneg x` on the table for `linarith`, and `exact` closes a goal with a fact that matches it exactly.',
        '`fun x => 2 * x + 1` is a function without a name, printed back as `fun x ↦ 2 * x + 1`. Functions can be passed to other functions, as `List.map` and `averageRate` show.',
        'A definition that divides real numbers must be marked `noncomputable`. You can prove things about it, but not run it.',
        'The average rate of change from a to b is (f(b) − f(a)) / (b − a). For a line it is the same on every interval; for x² + 1 it depends on the interval.',
      ],
      quiz: [
        {
          q: 'A function p has $p(0) = 1$, $p(1) = 2$, $p(2) = 5$ and $p(3) = 10$. Which rule is it?',
          options: [
            { t: '$x^2 + 1$', ok: true, why: 'Check every row: 0 + 1, 1 + 1, 4 + 1, 9 + 1.' },
            { t: '$2x + 1$', why: 'That gives 1, 3, 5, 7. Its outputs rise by the same amount at each step; these rise by 1, then 3, then 5.' },
            { t: '$3x - 1$', why: 'It fits the rows for 1 and 2, but gives −1 at 0 and 8 at 3. Two points are enough to fix a line, not a curve, so check every row.' },
            { t: '$x + 1$', why: 'Right at 0 and 1, wrong from 2 on, where it gives 3 instead of 5. A rule has to match every row of the table.' },
          ],
        },
        {
          q: 'Why does the lesson keep two copies of each function, one on ℚ and one on ℝ?',
          options: [
            { t: 'The ℚ copy can be run exactly with `#eval`, and theorems are stated for the ℝ copy so that they cover every real input.', ok: true, why: 'Run on ℚ, prove on ℝ. The rule is the same, so the table is evidence about the function the theorems describe.' },
            { t: 'Real numbers are less precise than rationals, so results must be checked in ℚ.', why: 'ℝ is not imprecise: it contains every rational and more. The trouble is that real arithmetic cannot be run, not that it is inexact. Floats are inexact, and neither copy uses them.' },
            { t: 'Lean cannot prove theorems about ℚ.', why: 'It can, and `norm_num` works in ℚ. But a theorem about ℚ says nothing about an input such as √2, which `fq` cannot even accept.' },
            { t: 'The ℝ copy runs faster.', why: 'The ℝ copy does not run usefully at all: `#eval f 2` prints a sequence of approximations, and a real function that divides cannot be run.' },
          ],
        },
        {
          q: 'With `def f (x : ℝ) : ℝ := x^2 + 1`, the goal is `⊢ f (-x) = f x`. What is the goal after `unfold f`?',
          options: [
            { t: '`⊢ (-x) ^ 2 + 1 = x ^ 2 + 1`', ok: true, why: '`unfold f` replaces every use of `f` with its body, putting the argument in for the input: `-x` on the left, `x` on the right.' },
            { t: '`⊢ x ^ 2 + 1 = x ^ 2 + 1`', why: '`unfold` puts in the argument as it is, and does not simplify `(-x) ^ 2`. That step is algebra, which `ring` does next.' },
            { t: 'No goals: unfolding proves it.', why: 'Unfolding only rewrites the goal using the definition. The algebra is still to do.' },
            { t: '`⊢ f (-x) = x ^ 2 + 1`', why: '`unfold f` replaces every occurrence of `f` in the goal, not just one of them.' },
          ],
        },
        {
          q: 'Which of these is a claim about every real input of f?',
          options: [
            { t: '`theorem f_ge_one (x : ℝ) : f x ≥ 1`', ok: true, why: 'The variable `x` before the colon means the statement holds for every real x, and the proof has to work for all of them.' },
            { t: '`theorem f_two : f 2 = 5`', why: 'This is about one input, 2.' },
            { t: '`#eval [-2, -1, 0, 1, 2].map fq`', why: 'This computes five values of the ℚ copy. It is evidence, not a claim, and it covers five inputs.' },
            { t: '`example : f (Real.sqrt 2) = 3`', why: 'This is one input again, even though it is an irrational one.' },
          ],
        },
        {
          q: 'What does marking a definition `noncomputable` stop you doing?',
          options: [
            { t: 'Running it with `#eval`.', ok: true, why: 'Lean does not compile it into a program, so `#eval recip 2` fails. Anything defined from it cannot be run either.' },
            { t: 'Proving facts about it.', why: '`norm_num [recip]` proves `recip 2 = 1 / 2` and `recip 0 = 0`. A proof does not need to run anything.' },
            { t: 'Using it in another definition.', why: 'You can. The new definition must also be marked `noncomputable`, as `realRate` is.' },
            { t: 'Dividing by zero.', why: 'Division by zero is still defined, as 0, and `recip 0 = 0` is provable. `noncomputable` is about running, not about which inputs are allowed.' },
          ],
        },
        {
          q: 'What does this print?',
          code: lean`#eval (fun x : ℚ => x^3 - 3 * x) 2`,
          options: [
            { t: '`2`', ok: true, why: 'The function is applied to 2: 2³ − 3 × 2 = 8 − 6 = 2.' },
            { t: '`14`', why: 'That would be 8 + 6. The rule subtracts 3x.' },
            { t: '`-2`', why: 'That is the value at −2: (−2)³ − 3 × (−2) = −8 + 6. This function is odd, so its values at 2 and −2 differ only in sign.' },
            { t: '`fun x ↦ x ^ 3 - 3 * x`', why: 'The function is followed by 2, which applies it, so `#eval` prints the value. It could not print the function itself.' },
          ],
        },
        {
          q: 'A table has $p(1) = 2$ and $p(3) = 10$. What is the average rate of change of p from 1 to 3?',
          options: [
            { t: '4', ok: true, why: 'The change in output divided by the change in input: (10 − 2) / (3 − 1) = 8 / 2 = 4. For p = x² + 1 this is `averageRate fq 1 3`, which Lean prints as 4.' },
            { t: '8', why: 'That is the change in output. The rate divides it by the change in input, which is 2.' },
            { t: '6', why: 'That is the average of the two outputs, not the rate at which the output changes.' },
            { t: '1/4', why: 'That is the change in input divided by the change in output: the fraction upside down.' },
          ],
        },
      ],
      challenges: [{
        id: 'lab-04-functions', kind: 'lab', level: 'core', title: 'Three functions, their tables and their facts',
        prompt: [
          'Put the lab file in your `maths_workbook` folder and open it in VS Code.',
          ...fetchLab('04'),
          'The file has three parts. **Part A** computes: you write the rules of two functions, each in a ℚ copy and an ℝ copy, then predict and run their tables and a set of average rates. **Part B** proves values, two symmetries and a lower bound. **Part C** is a stretch that explains a pattern from Part A.',
          'Do exercise 1 first. Until `gq`, `g`, `kq` and `k` have bodies, the `#eval` lines that use them report errors about `sorry`, and the proofs about `g` and `k` cannot be finished.',
          'Exercise 2 asks you to record three lists of average rates in the notebook. The notebook in lesson 5’s lab lists them again, under earlier observations, so copy them exactly as Lean prints them.',
          checkLab('04'),
          'You are done when the command prints the results of the `#eval` lines and no errors, and any warning that a declaration uses `sorry` is in Part C.',
          solution('04'),
        ],
        hints: [
          'Exercise 1: copy the shape of `fq` and `f` and change only the rule; x³ is written `x^3`. Exercise 3: after `unfold f` the goal is arithmetic. Exercise 4: `norm_num [k]` unfolds and computes in one step.',
          'Exercise 5: `norm_num` needs permission to unfold both definitions, `realRate` and `f`. Exercise 6: unfold, then `ring`. Exercise 7: `rw [f_even, k_odd]` turns `f (-x)` into `f x` and `k (-x)` into `-k x`, and `ring` finishes; or unfold both functions and use `ring`.',
          'Exercise 8: the line prints 4, 1, 0, 1, 4 at x = −1, 0, 1, 2, 3, the square of the distance from 1. So use `have h : 0 ≤ (x - 1)^2 := sq_nonneg (x - 1)`, then `linarith`, which multiplies out brackets before it looks for a combination. Exercise 9: the first proof is `unfold f` then `ring`; in the second, `rw [f_step]` replaces the numerator.',
        ],
        checks: [
          '`lake lean Lab04.lean` prints the results of the `#eval` lines and no errors, and any `sorry` warnings are in Part C.',
          'My predicted tables in exercise 1 matched what Lean printed, and the table for k showed k(−x) = −k(x) before I proved it.',
          'In exercise 2, the average rates of 2x + 1 were the same on all three intervals, and those of x² + 1 were not.',
          'In exercise 8, I found the square to use from the `#eval` line before I wrote the proof.',
        ],
        notes: [
          { label: 'Exercise 1: three tables', placeholder: 'Paste the three tables. Which function is even, which is odd, and which is neither? How can you tell from a table?' },
          { label: 'Exercise 2: average rates of change', placeholder: 'Paste the three lists exactly as Lean printed them. What pattern does the first list show? What number does the second list seem to close in on? Why is every rate of 2x + 1 the same?' },
        ],
      }],
    },
  );
})();
