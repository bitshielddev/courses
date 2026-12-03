// Lesson 23 · An inequality from a square
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "bounds-from-squares",
    category: parts[4],
    title: "An inequality from a square",
    minutes: 25,
    summary: "Turn a square into a lower bound. Name the sign fact that a proof needs and show when an input attains the bound.",
    topics: [
      "Intermediate facts",
      "Lower bounds",
      "Equality cases",
      "The course quadratic",
    ],
    sections: [
      {
        title: "Put a fact in the middle of a proof",
        body: [
          "Lesson 22 ended with a positive expression whose expanded form hid the reason for its sign. Rather than ask a tactic to guess which expression should be squared, you can supply that choice. Start with a smaller claim. If $x^2$ is always at least zero, what can you say about it compared with $-1$?",
          {
            code: lean`theorem with_a_fact (x : ℝ) : -1 ≤ x^2 := by
  have hs : 0 ≤ x^2 := sq_nonneg x
  linarith`,
            name: "Scratch.lean",
          },
          "Read the indented proof as two sentences. First, “I know $0\\le x^2$.” The word `have` gives that fact a local name, `hs`. After the colon comes its precise statement, and after `:=` comes the proof of that statement. Here the proof is the familiar `sq_nonneg x`. Second, “therefore $-1\\le x^2$.” The final `linarith` can use the new fact as well as any hypotheses from the declaration.",
          "In the goal panel, put the cursor after the `have` line. The goal is still the original inequality. What has changed above the line? Move the cursor to the start of the proof and back to compare. A fact named this way is available in the remaining proof; choosing a different local name changes none of the mathematics.",
        ],
      },
      {
        title: "Two numbers and a product",
        body: [
          "Look at two quantities, $a^2+b^2$ and $2ab$. If you want to prove the first is at least the second, investigate their difference. In each of the next pairs, the first entry computes that difference and the second computes the square of the difference $a-b$. Predict the second row when the inputs coincide.",
          {
            code: lean`#eval [[(1 : ℚ)^2 + 4^2 - 2 * 1 * 4, (1 - 4)^2],
  [3^2 + 3^2 - 2 * 3 * 3, (3 - 3)^2]]`,
            name: "Scratch.lean",
          },
          { text: lean`[[9, 9], [0, 0]]` },
          "For $a=1$, $b=4$, the gap is 9. For $a=b=3$ the gap closes. Expanding $(a-b)^2$ explains both rows at once. Its terms are $a^2$, $-ab$, $-ba$ and $b^2$. Collect them and you get exactly $a^2+b^2-2ab$. Since the left side of that identity is a square, the gap is nonnegative for every pair of real numbers.",
          { math: "2ab\\le a^2+b^2", theorem: "product_bound" },
          {
            code: lean`theorem product_bound (a b : ℝ) : 2 * a * b ≤ a^2 + b^2 := by
  have hs : 0 ≤ (a - b)^2 := sq_nonneg (a - b)
  linarith`,
            name: "Scratch.lean",
          },
          "There is a nonlinear choice here, and it is visible in the proof. You chose $a-b$ as the base and applied `sq_nonneg` to it. When checking the final arithmetic, Lean can normalize the products in the given inequality. Once they are in matching terms, moving $2ab$ to the other side is a linear rearrangement. A call to `linarith` by itself does not invent the nonnegative square.",
          {
            tip: "To look for a square on paper, subtract the proposed lower quantity from the upper quantity. Check whether the cross term in the result matches the expansion of a familiar square.",
          },
        ],
      },
      {
        title: "Finish the unfinished claim",
        body: [
          "Open your notes from lesson 22. The numerical example gave $x^2-4x+5$ a value of 1 at $x=2$. To prove that every value is at least 1, subtract 1 from the expression. The leftover terms are $x^2-4x+4$. Which square has middle term $-4x$ and last term 4?",
          {
            code: lean`theorem expose_square (x : ℝ) : x^2 - 4 * x + 5 = (x - 2)^2 + 1 := by
  ring`,
            name: "Scratch.lean",
          },
          "The identity tells you something the three visible signs did not. The expression is a square plus 1. Even if the square vanishes, there is still a whole unit left. You can use this on paper to establish the more precise lower bound, and hence the strict positivity asked for in lesson 22.",
          { math: "1\\le x^2-4x+5", theorem: "bound_by_one" },
          {
            code: lean`theorem bound_by_one (x : ℝ) : 1 ≤ x^2 - 4 * x + 5 := by
  have hs : 0 ≤ (x - 2)^2 := sq_nonneg (x - 2)
  linarith`,
            name: "Scratch.lean",
          },
          "Identify the different jobs of `ring` and `linarith` here. The identity in the first block is true by expansion alone. A lower bound also needs order information. The second block supplies exactly that with the square fact. At $x=2$ the square becomes zero, so an attempted bound larger than 1 would fail there.",
        ],
      },
      {
        title: "Return to the course quadratic",
        body: [
          "Look back at the table of $x^2-4x+3$ from lesson 7 and its factors from lesson 10. The factors explain why it takes value zero at 1 and 3. What happens between those inputs? Recheck the three entries at 1, 2 and 3.",
          { code: lean`#eval [(1 : ℚ)^2 - 4 * 1 + 3, 2^2 - 4 * 2 + 3, 3^2 - 4 * 3 + 3]`, name: "Scratch.lean" },
          { text: lean`[0, -1, 0]` },
          "Compare this quadratic with the one in the previous section. Only the constant term has changed, from 5 to 3. Every output goes down by 2, so try lowering the bound by 2 as well. The square is still $(x-2)^2$.",
          { math: "-1\\le x^2-4x+3", theorem: "quadratic_lower" },
          {
            code: lean`theorem quadratic_lower (x : ℝ) : -1 ≤ x^2 - 4 * x + 3 := by
  have hs : 0 ≤ (x - 2)^2 := sq_nonneg (x - 2)
  linarith`,
            name: "Scratch.lean",
          },
          "One more statement completes the claim that $-1$ is the least value. A lower bound alone need never be attained; even $-100$ is a lower bound for this quadratic. Give an input that actually produces $-1$.",
          {
            code: lean`theorem quadratic_at_two : (2 : ℝ)^2 - 4 * 2 + 3 = -1 := by
  norm_num`,
            name: "Scratch.lean",
          },
          "Keep those two pieces of evidence together in your notebook. One concerns an arbitrary $x$. The other concerns one chosen input. Together they rule out all lower values and show that the proposed least value occurs. You will see both facts again when you draw the graph in lesson 33.",
        ],
      },
      {
        title: "Choose the centre yourself",
        body: [
          "Try $x^2+6x+5$. First seek a square with the same first two terms. The middle term in $(x+d)^2$ is $2dx$, so here you need $d=3$. The square has constant term 9, four more than the 5 you want. Subtract 4. Which input makes this square zero?",
          {
            code: lean`theorem shifted_bound (x : ℝ) : -4 ≤ x^2 + 6 * x + 5 := by
  have hs : 0 ≤ (x + 3)^2 := sq_nonneg (x + 3)
  linarith`,
            name: "Scratch.lean",
          },
          "The new bound is attained at $x=-3$. Check it by substitution. The sign of the base is easy to reverse accidentally: if you use $x-3$ as the base, expansion gives the wrong middle term. Comparing that term is quicker than trying several whole proofs.",
          "In the lab you will choose the square for another expression and explain why your bound is the best one possible. That finishes Part 4. In lesson 24 you will inspect a different hidden assumption when an argument cancels the same factor on both sides.",
        ],
      },
    ],
    takeaways: [
      "A local fact introduced by `have` can carry the sign information that the final arithmetic needs.",
      "A square behind the difference of two expressions can prove the order between them.",
      "To identify a least value, give a lower bound for all inputs and a particular input that attains it.",
    ],
    quiz: [
      {
        q: "After `have hs : 0 ≤ (x - 2)^2 := sq_nonneg (x - 2)`, what has changed?",
        options: [
          { t: "There is a proved fact called hs available for the rest of this proof.", ok: true, why: "The original target is still the target." },
          { t: "The input x is now equal to 2.", why: "The square fact applies to every x." },
          { t: "The whole theorem is proved.", why: "The intermediate fact may leave further work for the goal." },
          { t: "A new assumption has been added without proof.", why: "The expression after the assignment supplies its proof." },
        ],
      },
      {
        q: "Which square explains $x^2-10x+26\\ge1$?",
        options: [
          { t: "$(x+5)^2$", why: "This has middle term +10x." },
          { t: "$(x-10)^2$", why: "Its middle term would be −20x." },
          { t: "$(x-5)^2$", ok: true, why: "Subtracting 1 leaves the expansion of this square." },
          { t: "$(x-1)^2$", why: "Its middle term is −2x." },
        ],
      },
      {
        q: "At which input is the lower bound −1 for the course quadratic attained?",
        options: [
          { t: "$x=-2$", why: "The base x − 2 would be −4, whose square is 16." },
          { t: "$x=2$", ok: true, why: "This makes its expression as a square minus one equal to −1." },
          { t: "$x=1$", why: "The quadratic has value zero there." },
          { t: "$x=3$", why: "This is the other zero, above the least value." },
        ],
      },
      {
        q: "Why can `linarith` finish the product bound after you give it the square fact?",
        options: [
          { t: "It tries every real value of a and b.", why: "There are infinitely many pairs, and this proof does not sample them." },
          { t: "Every product of two real numbers is positive.", why: "A product of opposite signs is negative." },
          { t: "It assumes that a equals b.", why: "Equality is allowed, but the proof covers every pair." },
          {
            t: "After expansion, the square fact supplies the terms needed for the rearrangement.",
            ok: true,
            why: "Nonnegativity came from the chosen square. The remaining arithmetic moves terms between the sides.",
          },
        ],
      },
      {
        kind: "multi",
        q: "Which expressions are nonnegative for every real x? Select all that qualify.",
        options: [
          { t: "$x^2+4x+4$", ok: true, why: "It equals the square of x + 2." },
          { t: "$x^2-4$", why: "At x = 0 it is −4." },
          { t: "$(x-1)^2+2$", ok: true, why: "A nonnegative square plus two stays positive." },
          { t: "$x^2-4x+3$", why: "At x = 2 the value is −1." },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-23-bounds-from-squares",
        kind: "lab",
        level: "core",
        title: "Find a sharp bound and defend it",
        prompt: [
          "Open Lab23.lean in your maths_workbook project.",
          ...fetchLab('23'),
          "Use the square that is supplied in exercises 2 to 4. For exercise 5 choose your own square, expand it, and work out on paper the difference between that square and the expression in the file. Fill in the bound before you ask Lean to prove it.",
          "For exercise 6, close Scratch.lean and explain the new bound to someone who has not seen your proof. Then read the rubric. Save a separate note about the course quadratic for its later graph. Exercise 7 is an optional two-square variation.",
          {
            details: "Compare your explanation",
            body: [
              "Your explanation for exercise 6 should name your square, check its expansion, use its sign to cover every input, and give an input attaining the bound. The last point explains why raising this particular bound is impossible.",
            ],
          },
          checkLab('23'),
          solution('23'),
        ],
        hints: [
          "For exercise 2, the theorem giving the sign asks for the base of the square. The goal after that fact is a rearrangement.",
          "For exercise 4, expand the given square before comparing constants. Check the bound where the square vanishes.",
          "For exercise 5, twice the shift supplies the coefficient of x. In the stretch, complete one square in a and another in b.",
        ],
        checks: [
          "The core proofs check with every required hole filled.",
          "My explanation names the square, justifies the bound for every input, and tests the input that attains it.",
          "I have retained the lower bound and its equality input for the quadratic from lesson 7.",
        ],
        notes: [
          { label: "My independent bound", placeholder: "State your expression as a square plus a constant, explain the inequality, and give an input attaining equality." },
          { label: "A lower bound for x² − 4x + 3", placeholder: "Record the general bound, the square that proves it, and the input and output that show it is attained." },
        ],
      },
    ],
  });
})();
