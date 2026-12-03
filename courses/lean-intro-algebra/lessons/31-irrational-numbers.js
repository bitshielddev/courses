// Lesson 31. A number that is not a fraction.
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "irrational-numbers",
    category: parts[6],
    title: "A number that is not a fraction",
    summary: "Follow a sequence of exact fractions towards the square root of 2, then use a lowest-terms argument to explain why every fraction misses.",
    minutes: 20,
    topics: ["Exact estimates", "Parity", "Lowest terms", "Irrational numbers"],
    sections: [
      {
        title: "A hunt with exact fractions",
        body: [
          "Lesson 30 placed the square root of 2 between 1 and 2. Lesson 6 promised a reason why the real numbers were worth introducing. Can a fraction give the exact answer if you choose its denominator carefully enough?",
          "Start with a positive guess $q$. If $q$ were exact, $2/q$ would equal $q$. When $q$ is too small, $2/q$ is too large. Average the two to try another fraction. At $q=1$ the partners are 1 and 2, so the average is $3/2$.",
          { code: lean`def closer (q : ℚ) : ℚ := (q + 2 / q) / 2`, name: "Scratch.lean" },
          { code: lean`#eval [closer 1, closer (3 / 2), closer (17 / 12)]`, name: "Scratch.lean" },
          { text: lean`[3 / 2, 17 / 12, 577 / 408]` },
          { code: lean`#eval [(1 : ℚ)^2, (3 / 2)^2, (17 / 12)^2, (577 / 408)^2]`, name: "Scratch.lean" },
          { text: lean`[1, 9 / 4, 289 / 144, 332929 / 166464]` },
          "Look at the third square. Twice 144 is 288, just one below its numerator. Twice 166464 is 332928, also one below its numerator. Keep the differences as fractions instead of rounding them away.",
          { code: lean`#eval [(3 / 2 : ℚ)^2 - 2, (17 / 12)^2 - 2, (577 / 408)^2 - 2]`, name: "Scratch.lean" },
          { text: lean`[1 / 4, 1 / 144, 1 / 166464]` },
          "Each printed error after the first guess here is nonzero. That checks the four particular fractions. There are infinitely many more. To rule them all out we must reason about a fraction we have not chosen.",
        ],
      },
      {
        title: "Suppose a fraction did work",
        body: [
          "Write this hypothetical fraction as $p/q$ in **lowest terms**, with positive denominator. Every fraction can be reduced to this form. If its square equals 2 then $p^2=2q^2$. The right side is even, so $p^2$ is even. Can an odd integer have an even square?",
          { code: lean`theorem odd_square_shape (k : ℤ) : (2 * k + 1)^2 = 2 * (2 * k^2 + 2 * k) + 1 := by
  ring`, name: "Scratch.lean" },
          "Every odd integer has the form $2k+1$. The right side is twice an integer plus one, so the square of an odd integer is odd. An even square therefore requires an even original integer. Apply this to $p$ and write $p=2k$.",
          "Now substitute: $4k^2=2q^2$, hence $q^2=2k^2$. This time $q^2$ is even, so $q$ is even too. Both numerator and denominator have a factor of two. That contradicts the choice of a fraction in lowest terms. The contradiction came from supposing there was such a fraction at all.",
          { pitfall: "An unreduced fraction can have an even numerator and denominator without anything going wrong. The words “lowest terms” at the beginning are what turn two even numbers into a contradiction at the end." },
        ],
      },
      {
        title: "Read the library result",
        body: [
          { code: lean`#check irrational_sqrt_two`, name: "Scratch.lean" },
          { text: lean`irrational_sqrt_two : Irrational √2` },
          "Read the statement aloud: the principal real square root of 2 is irrational. An **irrational** real number is one that equals no rational number. The word describes exactly what the paper argument established. This theorem is **borrowed from Mathlib**; our file asks Lean to report its statement. The short algebraic proof above checks the odd-square identity. It does not by itself formalize the entire paper argument.",
          "Try explaining the distinction to someone looking only at the output in the first section. They can pick an arbitrary denominator bigger than 408 and say “perhaps this one works”. Point to the line in the paper argument that already includes their denominator.",
        ],
      },
      {
        title: "The gap lesson 6 asked about",
        body: [
          { code: lean`theorem real_root_two : (√(2 : ℝ))^2 = 2 := by
  exact Real.sq_sqrt (by norm_num)`, name: "Scratch.lean" },
          "Return to the unit square from lesson 6. Its diagonal is the hypotenuse of a right triangle with legs of length 1. By Pythagoras the square of the diagonal’s length is $1^2+1^2=2$. A length is positive here, so the diagonal has length $\\sqrt{2}$. The drawing gives you a real length; the lowest-terms argument tells you why no fraction measures it exactly.",
          "Read the two checked facts together. In ℝ there is a particular positive number whose square is exactly 2. In ℚ there is no fraction with that property. Printing ever longer decimals would not resolve the difference; the distinction is in which numbers the types contain.",
          "The real numbers fill gaps of this kind. In this example the exact real answer lies between rational estimates, however finely you choose to approximate it. This does not promise a real answer to every equation: the square of a real number still cannot be negative. In lesson 32 you will use ℚ and ℝ side by side again, this time naming a function on each.",
        ],
      },
    ],
    takeaways: [
      "A table can rule out its own rows. A contradiction about an arbitrary fraction in lowest terms rules out every fraction.",
      "The square root of 2 exists as a real number. The borrowed irrationality theorem says it cannot be a rational number.",
    ],
    quiz: [
      {
        q: "The update takes the average of $q$ and $2/q$. Which estimate follows $3/2$?",
        options: [
          { t: "$4/3$", why: "That is the partner $2/q$. You must average it with the current guess." },
          { t: "$7/5$", why: "This is close to the root, but it is not the average of $3/2$ and $4/3$." },
          { t: "$17/12$", ok: true, why: "The two inputs sum to $17/6$, which halves to $17/12$." },
          { t: "$9/4$", why: "That is the square of the current guess." },
        ],
      },
      {
        q: "Does $(17/12)^2$ equal 2?",
        options: [
          { t: "Yes, because its decimal rounds to 2.", why: "Rounding can conceal a difference between exact fractions." },
          { t: "No, it is $289/144=2+1/144$.", ok: true, why: "Comparing numerators over denominator 144 gives the exact error." },
          { t: "No, it is $2-1/144$.", why: "The numerator 289 is one above 288." },
          { t: "It depends on the precision chosen.", why: "These are rational calculations with an exact equality test." },
        ],
      },
      {
        q: "What does `Irrational √2` claim?",
        options: [
          { t: "The square root of 2 has no value.", why: "It has a value in ℝ and that value squares to 2." },
          { t: "No fraction comes close to the square root of 2.", why: "The table gives increasingly good rational estimates." },
          { t: "Its decimal expansion is too long for the current screen.", why: "Display length is unrelated to whether a ratio of integers represents the number." },
          { t: "No ratio of integers with nonzero denominator equals this real number.", ok: true, why: "This rules out every rational candidate at once." },
        ],
      },
      {
        q: "At which step do you need the fraction to be in lowest terms?",
        options: [
          { t: "When both $p$ and $q$ have been shown even.", ok: true, why: "A common factor of two then contradicts how the representative was chosen." },
          { t: "When multiplying both sides by $q^2$.", why: "That step uses a nonzero denominator." },
          { t: "When writing $p=2k$ for an even $p$.", why: "This is the meaning of being even." },
          { t: "When proving the square of an odd number odd.", why: "The identity holds independently of any fraction." },
        ],
      },
      {
        q: "How does this explain the introduction of ℝ?",
        options: [
          { t: "Real calculations always finish faster.", why: "The course actually runs its arithmetic on ℚ." },
          { t: "Rational arithmetic rounds the answer.", why: "Rational arithmetic is exact; the exact root is missing from its domain." },
          { t: "ℝ contains a number whose square is 2, and ℚ contains none.", ok: true, why: "A claim can have an exact solution in a larger number system." },
          { t: "ℝ proves that large enough fractions solve the equation.", why: "Irrationality rules out every fraction regardless of its size." },
        ],
      },
    ],
    challenges: [{
      id: "lab-31-irrational-numbers", kind: "lab", level: "core", title: "A table and a proof about every fraction",
      prompt: [
        "Download the lab and open it in your maths_workbook project.",
        ...fetchLab("31"),
        "Keep the four rows of the hunt in exact fractions. Your explanation is the central exercise in this lab. Write it without reading the model answer, then check which line uses the reduced form.",
        "Record the exact statement printed by the library. The final hunt for the square root of 3 is optional; build its update from the equation you want the answer to satisfy.",
        { details: "Compare your explanation", body: ["Give the hypothetical fraction a nonzero denominator and reduce it. After squaring, show the numerator even, substitute twice an integer for it, and show the denominator even. Say explicitly why their common factor contradicts the original choice."] },
        checkLab("31"),
        solution("31"),
      ],
      hints: [
        "For exercise 2 use common denominators when subtracting 2. Express the error as one fraction.",
        "If your parity argument jumps from even square to even input, explain what would happen to an odd input.",
        "For the optional update replace the target 2 by 3 in the partner of the current guess.",
      ],
      checks: [
        "My table gives the square and signed error at all four guesses.",
        "I can read the borrowed theorem in words and identify which algebraic step my Lean file checks directly.",
        "My argument names the common factor and the assumption it contradicts.",
      ],
      notes: [
        { label: "The hunt", placeholder: "Give the four fractions, their squares and their signed errors. Identify the closest one in this table." },
        { label: "Why the hunt cannot finish", placeholder: "Record the library statement and explain how the contradiction rules out every denominator, including ones outside your table." },
      ],
    }],
  });
})();
