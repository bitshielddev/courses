// Lesson 25 · Showing a number is not zero
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'nonzero', category: parts[5],
    title: "Showing a number is not zero",
    summary: "Decide what makes a denominator safe. Build nonzero proofs from a sign, a difference or the factors of a product.",
    minutes: 20, topics: ["Strict positivity", "Differences", "Products", "Nonzero denominators"],
    sections: [
      {
        title: "Start with the denominator",
        body: [
          "In lesson 24 every cancellation came with a condition. A formula on paper might say “for $x\\ne3$”; the algebra in the next line might actually divide by $x-3$. You have to connect the condition you know to the condition the next step needs. Before looking for a tactic, copy the entire denominator onto a line by itself.",
          "Here are four candidates for denominators. Predict which one rules out the input being tested. Pay attention to the sign of the last entry.",
          { code: lean`#eval [(-4 : ℚ), (-2)^2 + 1, 2 - 2, (-4) * (1 / 2)]`, name: 'Scratch.lean' },
          { text: "[-4, 5, 0, -2]" },
          "The negative entries are safe divisors. The third entry is the only zero. For numerical expressions you can finish the question on the spot. Ask Lean for a proof rather than an evaluation when you need the fact inside a later argument.",
          { code: lean`example : (5 / 3 : ℝ) ≠ 0 := by
  norm_num`, name: 'Scratch.lean' },
          "In this example there are no unknowns. Lean checks the arithmetic with `norm_num`. If an unknown remains, examine the expression that produced it. The rest of the lesson is about three shapes you will repeatedly see.",
        ],
      },
      {
        title: "A positive margin",
        body: [
          "Suppose a measurement takes d seconds and someone guarantees that its duration is strictly positive. Zero cannot meet that guarantee. Mathlib calls this implication `ne_of_gt`. In `ne_of_gt h` the type of h tells Lean which value is greater and what it is greater than.",
          { code: lean`theorem positive_denominator (d : ℝ) (h : 0 < d) : d ≠ 0 := by
  exact ne_of_gt h`, name: 'Scratch.lean' },
          "What if the guarantee were only $0\\le d$? A duration of zero satisfies that condition. Trying a tactic will never supply the missing strictness. Write down a particular value first whenever you are unsure whether an assumption suffices.",
          "Now consider $x^2+1$. The input x can be positive, negative or zero. Yet $x^2$ is at least zero in every case, so adding one leaves a positive margin. Lesson 22’s `positivity` recognizes this combination.",
          { code: lean`theorem safe_denominator (x : ℝ) : x^2 + 1 ≠ 0 := by
  positivity`, name: 'Scratch.lean' },
          { code: lean`theorem safe_ratio (x : ℝ) : (x^2 + 1) / (x^2 + 1) = 1 := by
  exact div_self (safe_denominator x)`, name: 'Scratch.lean' },
          "Read the nested application from the inside out. First `safe_denominator x` proves a fact about this particular expression. The result has exactly the type `div_self` expects. You can pass a proof into another theorem much as you pass the result of one function into another.",
        ],
      },
      {
        title: "Two inputs that must differ",
        body: [
          "If you subtract two numbers, the result is zero exactly when they were the same number. This is the right argument for a denominator of the form $x-3$. You have no reason to claim it is positive: try $x=1$. You do have a reason to say it is nonzero when x differs from 3.",
          { code: lean`theorem shifted_denominator (x : ℝ) (hx : x ≠ 3) : x - 3 ≠ 0 := by
  exact sub_ne_zero.mpr hx`, name: 'Scratch.lean' },
          "The library gives an equivalence under the name `sub_ne_zero`. In this use its left side is `x - 3 ≠ 0` and its right side is `x ≠ 3`. The suffix `.mpr` takes the right side back to the left. Read the goal and the available hypothesis before choosing the direction. A different sign, for example $3-x$, would ask about the inputs in the opposite order.",
          { tip: "Keep the proof short by naming the condition that the problem actually states. A caller usually knows two inputs differ. Inside your proof convert that fact at the point where the denominator comes up." },
        ],
      },
      {
        title: "Check both factors",
        body: [
          "A combined denominator might be $(x-3)y$. A product of two nonzero reals is nonzero. If you know only that the first factor is nonzero, try setting the second one to zero. If you know both facts, `mul_ne_zero` takes them in the order the factors appear.",
          { code: lean`theorem safe_product (x y : ℝ) (hx : x ≠ 3) (hy : y ≠ 0) : (x - 3) * y ≠ 0 := by
  exact mul_ne_zero (sub_ne_zero.mpr hx) hy`, name: 'Scratch.lean' },
          "Trace the proof at $x=1,y=-2$. The first factor is $-2$, the second is $-2$, and the product is 4. The proof works equally well when the factors have opposite signs. It never needs to decide which possibility holds.",
          "Addition behaves differently. Predict the sum and product in the next line. Use the result to test the proposed rule “any two nonzero numbers have a nonzero sum”.",
          { code: lean`#eval [(3 + (-3) : ℚ), 3 * (-3)]`, name: 'Scratch.lean' },
          { text: "[0, -9]" },
          "When planning a cancellation, note which route you used: compute a known number, show a strict sign, use unequal inputs, or check both factors. In lesson 26 you will supply these facts to a command that clears several denominators in one step.",
        ],
      },
    ],
    takeaways: [
      "Strict positivity supplies a nonzero proof. A weak lower bound of zero leaves zero possible.",
      "`sub_ne_zero.mpr` converts unequal inputs into a nonzero difference.",
      "`mul_ne_zero` needs one nonzero proof for each factor.",
    ],
    quiz: [
      {
        q: "Select all the assumptions that individually guarantee $x\\ne0$.",
        kind: "multi",
        options: [
          { t: "$0<x$", ok: true, why: "A strictly positive number differs from zero." },
          { t: "$0\\le x$", why: "Zero itself satisfies this." },
          { t: "$x<0$", ok: true, why: "A strictly negative number differs from zero too." },
          { t: "$x\\ne1$", why: "Zero differs from one." },
        ],
      },
      {
        q: "You know `h : t ≠ 4` and need `t - 4 ≠ 0`. What matches the goal?",
        options: [
          { t: "`norm_num` alone", why: "The decision depends on the unknown input t." },
          { t: "`sub_ne_zero.mpr h`", ok: true, why: "The right side of the equivalence is the supplied inequality of inputs." },
          { t: "`ne_of_gt h`", why: "That theorem expects a strict order comparison." },
        ],
      },
      {
        q: "Why is $x^2+1$ a safe divisor at every real x?",
        options: [
          { t: "Every square is strictly positive.", why: "The square of zero equals zero." },
          { t: "Every polynomial with a positive coefficient stays away from zero.", why: "The polynomial x has a positive coefficient and is zero at the origin." },
          { t: "The square is nonnegative, so the sum is at least one.", ok: true, why: "This gives a strictly positive lower bound, including at zero." },
        ],
      },
      {
        q: "Which English statement says what `sub_ne_zero` connects?",
        options: [
          { t: "The difference is nonzero exactly when the two inputs differ.", ok: true, why: "Subtracting equal inputs gives zero. Conversely a zero difference means the inputs were equal." },
          { t: "The difference is positive exactly when the inputs differ.", why: "If the first input is smaller, the difference is negative." },
          { t: "A difference of two nonzero inputs is nonzero.", why: "Choosing the same nonzero input twice gives a zero difference." },
        ],
      },
      {
        q: "A proof uses `a ≠ 0` and `b ≠ 0` to claim `a + b ≠ 0`. Which pair settles whether those assumptions suffice?",
        options: [
          { t: "2 and 3", why: "Their nonzero sum agrees with the claim. One agreeing pair cannot settle a universal assertion." },
          { t: "2 and −2", ok: true, why: "Both meet the assumptions, but their sum is zero." },
          { t: "0 and 0", why: "Neither meets its stated assumption." },
        ],
      },
    ],
    challenges: [{
      id: 'lab-25-nonzero', kind: 'lab', level: 'core',
      title: "Supply the nonzero facts",
      prompt: [
        ...fetchLab('25'),
        "Save the starter and repair exercise 1 by changing the statement. For each later goal, put a short note beside the denominator saying which information you will use.",
        "Exercise 7 is optional. If you try it, keep your counterexample to the original assertion beside the proof of your replacement.",
        checkLab('25'),
        { details: "Compare your explanation with the rubric", body: ["A good explanation gives a reason for strictness when it uses a sign, or identifies the excluded input when it uses a difference. For a product, name both factors."] },
        solution('25'),
      ],
      hints: [
        "For exercises 2 and 3, ask whether the denominator is a particular number or a number with a sign.",
        "In exercise 4 write the least possible square, then add 2.",
        "In exercise 6, `mul_ne_zero` needs facts about a and about the whole difference. Read the type of each input before building the second proof.",
      ],
      checks: [
        "Lean accepted my repaired quotient and the five required nonzero facts.",
        "I can explain which factor could vanish if either assumption in exercise 6 were dropped.",
      ],
      reviewNotes: true,
      notes: [
        { label: "How I certified each denominator", placeholder: "List the denominator and the fact or calculation that ruled out zero." },
        { label: "A sum that vanishes", placeholder: "If you tried the stretch, record the two inputs and the stronger assumptions in your repair." },
      ],
    }],
  });
})();
