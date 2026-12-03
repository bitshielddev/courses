// Lesson 30. Square roots.
(() => {
  const lean = String.raw;
  const tex = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "square-roots",
    category: parts[6],
    title: "Square roots",
    summary: "Choose the nonnegative square root, distinguish the two orders of squaring and taking a root, and identify the sign hypothesis in each proof.",
    minutes: 25,
    topics: ["Principal root", "Real.sq_sqrt", "Real.sqrt_sq", "Nonnegative inputs"],
    sections: [
      {
        title: "Which square root?",
        body: [
          "Lesson 29 showed why typing a division into an unlabelled exponent can produce an unexpected answer. For a real square root Lean has a separate operation. Start with the two numbers whose square is 9.",
          { code: lean`#eval [(-3 : ℚ)^2, (3 : ℚ)^2]`, name: "Scratch.lean" },
          { text: lean`[9, 9]` },
          "Both $3$ and $-3$ answer “which numbers square to 9?” A function must return one value for one input. The **principal square root** chooses the nonnegative answer. The mark $\\sqrt{9}$ means that particular number. To type `√` in the Lean editor, enter `\\sqrt` followed by a space.",
          { code: lean`theorem root_nine : √(9 : ℝ) = 3 := by
  norm_num`, name: "Scratch.lean" },
          "Check the statement against the calculation: three is nonnegative and its square is nine. The negative candidate passes the second check but fails the first.",
        ],
      },
      {
        title: "See an approximation and prove an exact value",
        body: [
          { code: lean`#eval Float.sqrt 2`, name: "Scratch.lean" },
          { text: lean`1.414214` },
          "This is a machine calculation on `Float`. Try squaring the printed decimal on paper: any rounded display has lost information. It can locate the square root of 2 near 1.4, but a displayed decimal cannot certify an exact equality in ℝ.",
          { code: lean`example : √(4 : ℝ) = 2 := by
  norm_num`, name: "Scratch.lean" },
          "Here Lean proves a statement about real numbers. The numeral 4 is exactly the square of the nonnegative integer 2, and `norm_num` knows how to check that. There is no requirement that the real-number square root be an executable algorithm on arbitrary real inputs. The real theorem and the machine calculation do different jobs.",
          { compare: "Python’s math.sqrt returns a floating-point value that you can print immediately. In this workbook choose Float when the task asks for an estimate, and state a real equality when the task asks for a proof." },
        ],
      },
      {
        title: "Which operation is on the outside?",
        body: [
          "In $(\\sqrt{x})^2$, you first ask for a number whose square is $x$. Squaring it gives back $x$ provided the original question had a nonnegative real input.",
          { math: tex`(\sqrt{x})^2=x\qquad(0\le x)`, theorem: "square_after_root" },
          { code: lean`theorem square_after_root (x : ℝ) (hx : 0 ≤ x) : (√x)^2 = x := by
  exact Real.sq_sqrt hx`, name: "Scratch.lean" },
          "In $\\sqrt{x^2}$, you first square $x$. The square is always nonnegative. The sign issue comes **afterwards**. The root chooses the nonnegative number whose square you supplied. For $x=-3$ it therefore returns 3. To claim that it recovers $x$ itself, you need $x$ nonnegative.",
          { math: tex`\sqrt{x^2}=x\qquad(0\le x)`, theorem: "root_after_square" },
          { code: lean`theorem root_after_square (x : ℝ) (hx : 0 ≤ x) : √(x^2) = x := by
  exact Real.sqrt_sq hx`, name: "Scratch.lean" },
          { code: lean`example : √((-3 : ℝ)^2) = 3 := by
  norm_num`, name: "Scratch.lean" },
          "Read Mathlib’s two names from the outside in. `Real.sqrt_sq` has a root on the outside. `Real.sq_sqrt` has a square on the outside. Write the expression before you pick the theorem; the same hypothesis belongs to both statements for different reasons.",
        ],
      },
      {
        title: "What Lean does at a negative input",
        body: [
          "There is no real number with square $-1$: lesson 22 proved that every real square is nonnegative. Lean still needs a value for its real square-root function at every real input. It assigns zero to all nonpositive inputs.",
          { code: lean`theorem root_at_negative : √(-1 : ℝ) = 0 := by
  exact Real.sqrt_eq_zero_of_nonpos (by norm_num)`, name: "Scratch.lean" },
          "The last proof supplies the inequality $-1\\le 0$ to the named theorem. Square Lean’s returned value: the result is zero. You cannot now rewrite it to $-1$ with `Real.sq_sqrt`, because that would require $0\\le-1$. This is one more entry for the ledger. In lesson 31 the input is positive, so a real root does exist. The question there is whether a fraction can name it exactly.",
        ],
      },
    ],
    takeaways: [
      "The principal square root chooses the nonnegative square root of a nonnegative real.",
      "Squaring a root and taking the root of a square put the sign condition in different places in the argument.",
      "At a negative input Lean returns zero; the theorem for recovering the input by squaring needs its sign hypothesis.",
    ],
    quiz: [
      {
        q: "What is $\\sqrt{9}$?",
        options: [
          { t: "3 and −3", why: "Those are the two solutions of the square equation. The root symbol chooses one value." },
          { t: "3", ok: true, why: "Three is the nonnegative number whose square is 9." },
          { t: "−3", why: "Its square is right but its sign fails the principal-root convention." },
          { t: "81", why: "That is the square of 9." },
        ],
      },
      {
        q: "If $x=-3$, what is $\\sqrt{x^2}$?",
        options: [
          { t: "−3", why: "Squaring loses the sign. The root chooses the nonnegative candidate." },
          { t: "9", why: "Nine is the result after the first operation only." },
          { t: "0", why: "The quantity under the root is 9, which is positive." },
          { t: "3", ok: true, why: "First square −3, then take the principal square root of 9." },
        ],
      },
      {
        q: "Which hypothesis does `Real.sq_sqrt` need to prove $(\\sqrt{x})^2=x$?",
        options: [
          { t: "$0\\le x$", ok: true, why: "The input under the square root must be nonnegative. Zero is allowed." },
          { t: "$x\\ne0$", why: "A negative nonzero number still fails the sign requirement." },
          { t: "$0<x$ only", why: "Strict positivity is sufficient, but the theorem also applies at zero." },
          { t: "$x\\le0$", why: "At a strictly negative input the square of the real root cannot equal that input." },
        ],
      },
      {
        q: "What does Lean’s real square-root function return at −1?",
        options: [
          { t: "−1", why: "Squaring −1 gives 1, not −1." },
          { t: "An error at the function call", why: "The function has a defined value at every real input." },
          { t: "0", ok: true, why: "The real function uses zero on nonpositive inputs." },
          { t: "1", why: "The root function does not discard the sign of its input before taking a root." },
        ],
      },
      {
        q: "What can the displayed `Float.sqrt 2` result support?",
        options: [
          { t: "An exact equation saying the printed decimal squares to 2.", why: "The printed decimal is rounded." },
          { t: "A numerical estimate that helps you choose where to look.", ok: true, why: "An estimate locates the answer; a proof of an exact real statement uses mathematical properties." },
          { t: "A proof that there is no rational number with square 2.", why: "Finite precision gives no information about all fractions." },
          { t: "A certificate that every nearby real has square 2.", why: "Squaring changes with the input even when two values print similarly." },
        ],
      },
    ],
    challenges: [{
      id: "lab-30-square-roots", kind: "lab", level: "core", title: "Check which operation comes last",
      prompt: [
        "Download the lab and open it in your maths_workbook project.",
        ...fetchLab("30"),
        "Start with the power table, then prove the roots of two particular squares. For exercises 4 and 5 draw a box around the outermost operation before choosing the theorem.",
        "The sixth claim needs repair in the statement as well as a proof. In the last exercise extend your ledger from lesson 29 and record exactly which rewrite is blocked at a negative input.",
        { details: "Compare your explanation", body: ["For a square outside a root you need a nonnegative radicand. For a root outside a square you need a nonnegative original input to get its original sign back. Test each explanation with −4."] },
        checkLab("30"),
        solution("30"),
      ],
      hints: [
        "For exercise 3, square the proposed numerator and denominator separately.",
        "For exercise 5 write down the lower bound on x + 1 that follows from the given hypothesis, then give that proof to Real.sqrt_sq.",
        "Exercise 6 has a counterexample at −4. Change the domain condition so that regaining the original sign is justified.",
      ],
      checks: [
        "I checked two exact numerical roots and both orders of the two operations.",
        "I repaired the unrestricted claim and tested its old conclusion on a negative number.",
        "My ledger explains both the value at a negative input and the failed sign condition.",
      ],
      notes: [
        { label: "Two orders", placeholder: "Write the outer operation in each goal, the theorem you chose and the sign fact you supplied." },
        { label: "Ledger of conventions", placeholder: "Record the assigned real root of −4, its square, and the hypothesis that fails." },
      ],
    }],
  });
})();
