// Lesson 32. Functions you can reason about.
(() => {
  const lean = String.raw;
  const tex = String.raw;
  const { parts } = window.ALGEBRA;
  const sampleQ = lean`def sampleQ (x : ℚ) : ℚ := x^2 + 1`;
  const sampleR = lean`def sampleR (x : ℝ) : ℝ := x^2 + 1`;

  (window.C_LESSONS ||= []).push({
    id: "functions",
    category: parts[7],
    title: "Functions you can reason about",
    summary: "Turn a rule you can run into a rule you can reason about. Prove a value, a symmetry and a lower bound for the same function.",
    minutes: 25,
    topics: ["Function values", "Rational and real inputs", "unfold", "Symmetry", "Lower bounds"],
    sections: [
      {
        title: "Run a familiar rule",
        body: [
          "Lesson 31 gave a reason to use real numbers for mathematical statements, even though rational numbers are easier to run. In lesson 7 you gave a name to a rule and evaluated it at chosen inputs. This lesson asks for something about every output a rule can produce.",
          "Here is a rule that squares its input and adds one. For $x=-2$ it squares the whole negative number before adding, so its output is 5. Predict the outputs for the remaining four inputs and press **Check** on the table. Lean uses the definition of `sampleQ` shown here.",
          { code: sampleQ, name: "Lean example" },
          { code: lean`#eval [sampleQ (-2), sampleQ (-1), sampleQ 0, sampleQ 1, sampleQ 2]`, name: "Lean example", leanBefore: sampleQ },
          { text: lean`[5, 2, 1, 2, 5]` },
          "Check the outside pair and the inside pair. Equal distances from zero appear to give equal outputs. The centre entry seems to be the smallest. These observations give us two different questions: what happens under reflection, and how low can an output be?",
        ],
      },
      {
        title: "Give the rule a real domain",
        body: [
          { code: sampleR, name: "Lean example" },
          "On paper we will call the real rule $f$. Each definition has one input and one output. Both use the same algebraic formula; the annotations choose the numbers the rule accepts. The rational version is useful for experiments. The real version lets theorems cover irrational inputs too, including the number from lesson 31.",
          "The two names save an argument about types every time you ask for a value. Each example includes the rule it needs. Write `sampleR (1 / 2)` with parentheses: the fraction is the input. In `sampleR 1 / 2` you call the rule at 1 and then halve its output. On paper these are $5/4$ and 1 respectively.",
        ],
      },
      {
        title: "Prove one row exactly",
        body: [
          "Work out the row for $1/2$. Its square is $1/4$, and adding one gives $5/4$. The proof follows that calculation once Lean knows which rule the name refers to.",
          { code: lean`theorem sample_at_half : sampleR (1 / 2) = 5 / 4 := by
  norm_num [sampleR]`, name: "Lean example", leanBefore: sampleR },
          "The brackets in `norm_num [sampleR]` tell the tactic it may open this definition. Without its body, the left side looks like an application of an unknown function. With it, the whole goal is a statement about particular numbers.",
          "Try the calculation for $-1/2$ on paper before changing the input in the example. That gives another individual row. However many such rows you check, the input is still a number you chose.",
        ],
      },
      {
        title: "Open a named rule for every input",
        body: [
          "Fix any real number $x$. The left output at $-x$ is $(-x)^2+1$ and the right output is $x^2+1$. Two negative signs multiply to a positive, so the expressions agree. The argument used the formula and no particular value of $x$.",
          { math: tex`f(-x)=f(x)`, theorem: "sample_even" },
          { code: lean`theorem sample_even (x : ℝ) : sampleR (-x) = sampleR x := by
  unfold sampleR
  ring`, name: "Lean example", leanBefore: sampleR },
          "`unfold sampleR` replaces occurrences of this named function by its defining formula in the goal. After **Check**, choose **Show goals** and put the cursor on the following `ring` line. The function name has disappeared and the arbitrary real variable remains. Now the familiar `ring` can prove the polynomial identity. A rule satisfying this reflection identity is called **even**.",
          "The lower bound asks a different question. A square is nonnegative, even at inputs whose sign you do not know. Adding one lifts the bound from 0 to 1. The proof opens the same rule, then uses lesson 22’s fact about squares.",
          { code: lean`theorem sample_lower (x : ℝ) : 1 ≤ sampleR x := by
  unfold sampleR
  have h : 0 ≤ x^2 := sq_nonneg x
  linarith`, name: "Lean example", leanBefore: sampleR },
          { code: lean`example : sampleR 0 = 1 := by
  norm_num [sampleR]`, name: "Lean example", leanBefore: sampleR },
          "Together the two proofs establish a least output: every output is at least 1 and the value at zero is exactly 1. A lower bound alone would also be true of a smaller number such as 0.",
        ],
      },
      {
        title: "One formula, different jobs",
        body: [
          { aside: "Lean can also express a function without giving it a name. Naming ours lets the table, theorem and proof point to the same rule. The word `noncomputable` on a definition tells Lean you intend to reason about it even when its operations have no executable implementation." },
          { code: lean`noncomputable def realReciprocal (x : ℝ) : ℝ := 1 / x`, name: "Lean example" },
          "Division of arbitrary real numbers is one such operation. The mathematical meaning of the definition is precise, and it can appear in a theorem. When you need a runnable reciprocal table, write the corresponding formula on ℚ. Lesson 33 puts the rows of a function into a picture and asks which claims about that picture a calculation can establish.",
        ],
      },
    ],
    takeaways: [
      "Rational experiments suggest claims; a theorem about an arbitrary real input proves them across the domain.",
      "Unfolding turns a named function back into its formula. The next proof step depends on that formula and the goal.",
      "A least output needs both a bound and an input at which equality holds.",
    ],
    quiz: [
      {
        q: "Why make a rational and a real version of the same rule?",
        options: [
          { t: "The two versions must use different algebraic formulas.", why: "They deliberately share one formula. Their input and output types differ." },
          { t: "The rational one runs exact experiments; the real one lets a theorem cover all real inputs.", ok: true, why: "Both are useful when a function is the subject of an experiment and a general claim." },
          { t: "Functions on ℝ cannot appear in proofs.", why: "The universal theorem about this rule has real inputs." },
          { t: "Lean transfers a proof from a table to the real numbers automatically.", why: "A table only establishes its particular rows." },
        ],
      },
      {
        q: "What changes after `unfold sampleR` in the symmetry proof?",
        options: [
          { t: "The variable becomes 0.", why: "No particular input is chosen." },
          { t: "The goal is automatically proved.", why: "The resulting polynomial equality still needs a proof." },
          { t: "Applications of the name are replaced by its defining expression.", ok: true, why: "Lean then sees the squares and the additions that the name had hidden." },
          { t: "All real inputs become rational.", why: "Unfolding preserves their type." },
        ],
      },
      {
        q: "Which statement describes every input of this rule?",
        options: [
          { t: "For each real $x$, the outputs at $x$ and $-x$ agree.", ok: true, why: "The input is arbitrary and the claim relates its two reflected positions." },
          { t: "Its output at 0 is 1.", why: "This is the centre row only." },
          { t: "Its output at $1/2$ is $5/4$.", why: "This is one exact value." },
          { t: "The five printed outputs are symmetric.", why: "A five-row observation leaves other inputs unexamined." },
        ],
      },
      {
        q: "What is the value of $x^2+1$ at $x=-3/2$?",
        options: [
          { t: "$-5/4$", why: "The square of a negative fraction is positive." },
          { t: "$7/4$", why: "The square of $3/2$ is $9/4$, before adding one." },
          { t: "$5/2$", why: "Squaring multiplies the input by itself; it does not just remove the sign." },
          { t: "$13/4$", ok: true, why: "The square is $9/4$ and 1 contributes another $4/4$." },
        ],
      },
      {
        q: "What do the brackets in `norm_num [sampleR]` supply?",
        options: [
          { t: "A list of sample inputs.", why: "The list names a definition that can be expanded." },
          { t: "Permission to use the defining formula while normalizing the numbers.", ok: true, why: "Expanding the name turns a function value into an arithmetic expression." },
          { t: "A claim that the answer must be rational.", why: "The goal here is an equality in ℝ." },
          { t: "A proof that the function is even.", why: "This particular command establishes a numerical row." },
        ],
      },
    ],
    challenges: [{
      id: "lab-32-functions", kind: "lab", level: "core", title: "Open the rule and find what holds everywhere",
      prompt: [
        "Run one last step of the square-root hunt, then use the two definitions at the top of the file. For the numerical rows substitute the input on paper before opening the definition in Lean.",
        "For the two symmetries choose the pair of inputs deliberately. The second bowl is centred at 2. For its lower bound, identify the square that is guaranteed nonnegative. The final difference is optional.",
        { details: "Compare your explanation", body: ["Two inputs equally far from the centre leave opposite differences from that centre. Their squares agree. A nonnegative square gives a lower bound; an input that makes the square zero attains it."] },
      ],
      hints: [
        "For exercise 3 subtract 2 from 3/2 before squaring.",
        "For exercise 5 one partner lies d units to the right of 2; put the other d units to its left.",
        "For the lower bound, use `sq_nonneg` on the expression that is actually squared inside shiftedBowl.",
      ],
      checks: [
        "My two exact function values agree with my substitutions.",
        "I inspected the goal after unfolding each rule and supplied the reflected input myself.",
        "My lower-bound explanation identifies both the nonnegative square and an input that makes it zero.",
      ],
      notes: [
        { label: "Two values", placeholder: "Record the substitutions and results, including the fraction." },
        { label: "Two symmetries and a floor", placeholder: "Describe the centre of each bowl. Give the square behind the bound and the input that reaches it." },
      ],
    }],
  });
})();
