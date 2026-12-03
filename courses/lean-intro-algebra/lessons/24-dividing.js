// Lesson 24 · The zero that hides
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'dividing', category: parts[5],
    title: "The zero that hides",
    summary: "Find the divisor hidden in a cancellation. Use its nonzero condition to explain exactly where a proof of 1 = 2 goes wrong.",
    minutes: 25, topics: ["Division by zero", "Nonzero hypotheses", "Cancellation", "Ledger of conventions"],
    sections: [
      {
        title: "Three quotients to predict",
        body: [
          "Lesson 23 used a square to find a lower bound. Another familiar move with a hidden condition is cancelling a factor. Start with the rule “a number divided by itself gives one”. Pick three inputs for it: 5, −3 and 0. Write your predictions before trying the line.",
          { code: lean`#eval [(5 / 5 : ℚ), (-3) / (-3), 0 / 0]`, name: 'Scratch.lean' },
          { text: "[1, 1, 0]" },
          "For the first quotient, ask what number you multiply 5 by to get 5. There is exactly one answer. The same reasoning works with −3. With zero that question becomes “what do you multiply zero by to get zero?” Every number answers it. It no longer singles out a quotient.",
          "In lesson 3 you recorded how Lean handles division by zero. Predict all three entries here. Which zero occurs in a numerator, which in a denominator, and which in both?",
          { code: lean`#eval [(7 / 0 : ℚ), 0 / 7, 0 / 0]`, name: 'Scratch.lean' },
          { text: "[0, 0, 0]" },
          "The outputs happen to look alike. Their explanations differ. Zero divided by seven is forced to be zero because seven times zero is zero. The value Lean assigns to a quotient with denominator zero is a convention.",
        ],
      },
      {
        title: "Put the condition where the claim begins",
        body: [
          "To find the missing assumption, try rewriting a quotient with the Mathlib theorem `div_self`. Start with a real number about which you know nothing. Look at the new goal.",
          { code: lean`example (x : ℝ) : x / x = 1 := by
  rw [div_self]`, name: 'Scratch.lean' },
          { text: "error: unsolved goals\nx : ℝ\n⊢ x ≠ 0" },
          "Read the last line as “x is different from zero”. The symbol `≠` says that equality to the value on its right would be impossible. You can type it in the Lean editor with `\\ne` followed by a space. The new goal is the price of this rewrite. Look above it: there is a number called x, but nothing excludes the troublesome input.",
          "Repair the statement itself. Put `(hx : x ≠ 0)` beside the input. In words: for every real x **that is nonzero**, its quotient by itself is one.",
          { math: "x\\ne0\\ \\Longrightarrow\\ x/x=1", theorem: "self_quotient" },
          { code: lean`theorem self_quotient (x : ℝ) (hx : x ≠ 0) : x / x = 1 := by
  exact div_self hx`, name: 'Scratch.lean' },
          "The proof `div_self hx` uses the evidence carried by `hx`. Try renaming the hypothesis to `hn` in both places. Lean cares about the fact it proves; you choose the name. A test at five would only justify the claim for five.",
        ],
      },
      {
        title: "Locate the first bad line",
        body: [
          "Suppose two numbers a and b both equal 1. Multiplying their equality by a gives $a^2=ab$. Subtracting the same $b^2$ on each side and factoring gives the following chain.",
          { math: "a^2-b^2=ab-b^2,\\qquad (a-b)(a+b)=(a-b)b." },
          "Now someone strikes out the matching factors and writes $a+b=b$. Substituting the values produces $2=1$. Work backwards just one line. In the factored equation the two sides are $0\\cdot2$ and $0\\cdot1$. The equality is true. How much does it tell you about 2 and 1?",
          { code: lean`#eval [(2 * (1 - 1) : ℚ), 1 * (1 - 1)]`, name: 'Scratch.lean' },
          { text: "[0, 0]" },
          "Imagine carrying out the proposed division in Lean as an actual calculation. What value will the left side have after the division? What about the right?",
          { code: lean`#eval [(2 * (1 - 1) / (1 - 1) : ℚ), 1 * (1 - 1) / (1 - 1)]`, name: 'Scratch.lean' },
          { text: "[0, 0]" },
          "The result is still zero on both sides. It was the claim that dividing would **recover the original factors** that needed justification. Here is that cancellation rule with its premise visible. The final character in the library name `mul_div_cancel_right₀` is a subscript zero; you can copy the name from the example.",
          { code: lean`theorem erase_factor (a d : ℝ) (hd : d ≠ 0) : a * d / d = a := by
  exact mul_div_cancel_right₀ a hd`, name: 'Scratch.lean' },
        ],
      },
      {
        title: "A domain belongs beside a formula",
        body: [
          "Think of reducing the width of a drawing by a scale d and then undoing it. A nonzero scale preserves enough information to recover the width. A zero scale takes every width to the same point. Multiplying the result by any one number cannot put every original width back.",
          { compare: "Python raises `ZeroDivisionError` for a zero divisor with ordinary fractions. In this workbook `/` on ℚ and ℝ always denotes a value. The condition appears in rules for cancelling or reversing division. Carry it with the rule whenever you rewrite." },
          "Add an entry to the ledger you began in lesson 3. Write the general rule with its domain, then give the input where dropping the condition changes the answer. That pair makes a better reminder than simply writing “beware of zero”.",
          "In the lab you get three statements to repair. Changing the answer from 1 to 0 would fix one input and break the others. Keep the intended conclusion and change which inputs the statement admits. Lesson 25 shows how to prove the necessary conditions when nobody has handed them to you.",
        ],
      },
    ],
    takeaways: [
      "Check what you are dividing by before cancelling.",
      "A proof of `x ≠ 0` is an input to `div_self`.",
      "In a zero product two different factors can give the same result.",
    ],
    quiz: [
      {
        q: "In the argument with $a=b=1$, which step first needs a fact that fails?",
        options: [
          { t: "Subtracting $b^2$ on both sides.", why: "Equal quantities remain equal when you subtract the same quantity." },
          { t: "Cancelling the factor $a-b$.", ok: true, why: "Its value is zero, so multiplication by it erased the difference between the other two factors." },
          { t: "Factoring $a^2-b^2$.", why: "Expanding the brackets recovers the left side for every a and b." },
        ],
      },
      {
        q: "In Lean’s rationals, what does $x/x$ evaluate to when $x=0$?",
        options: [
          { t: "1", why: "The rule giving one requires x to be nonzero." },
          { t: "An exception.", why: "That resembles Python’s convention. Lean’s rational division returns a rational." },
          { t: "0", ok: true, why: "The denominator is zero, so Lean’s quotient has its specified value zero." },
        ],
      },
      {
        q: "To justify $ud/d=u$ for every real u, what condition on d suffices?",
        options: [
          { t: "d is nonnegative.", why: "This still admits d equal to zero, which fails already at u equal to one." },
          { t: "d is nonzero.", ok: true, why: "Then division by d reverses multiplication by d." },
          { t: "u is nonzero.", why: "Take u equal to one and d equal to zero. The quotient is zero." },
        ],
      },
      {
        q: "Why does setting $7/0=0$ in Lean not let you conclude $7=0$?",
        options: [
          { t: "The rule for recovering 7 by multiplying the quotient by its divisor has an unmet premise.", ok: true, why: "The recovery rule needs a nonzero divisor. At zero its left side is zero regardless of the original numerator." },
          { t: "Lean always rejects division by zero before it runs.", why: "You have just evaluated three expressions with zero inputs." },
          { t: "Seven and zero count as the same real number in Lean.", why: "Their inequality is an ordinary numerical fact. The special definition concerns a quotient." },
        ],
      },
      {
        q: "Which fact will finish a goal `(t - 2) / (t - 2) = 1` with `div_self`?",
        options: [
          { t: "`t ≠ 0`", why: "Two is nonzero but makes this denominator zero." },
          { t: "`t - 2 = 0`", why: "This makes the quotient zero." },
          { t: "`t - 2 ≠ 0`", ok: true, why: "The theorem asks about the entire divisor, here t minus two." },
        ],
      },
    ],
    challenges: [{
      id: 'lab-24-dividing', kind: 'lab', level: 'core',
      title: "Find the zero before you cancel",
      prompt: [
        ...fetchLab('24'),
        "Save the starter in `maths_workbook`. Exercise 1 recalls how to use a square as a bound. For exercises 2 and 3 use the fact supplied in the statement. In exercises 4 to 6, edit the binders before filling in the proof.",
        "Exercise 7 is a written audit. Number the lines, substitute $a=b=1$ on both sides of the disputed step and record the first step you would refuse.",
        checkLab('24'),
        { details: "Compare your explanation with the rubric", body: ["Your account should point to the transition from a zero product to an equality of the other factors. Give the actual number being cancelled and show the true equality on the preceding line."] },
        solution('24'),
      ],
      hints: [
        "Exercise 1: expand $(x-3)^2$ and compare its constant with the expression in the goal.",
        "For exercises 4 and 5, test the original statement at $a=7,d=0$. Which input do you need to exclude?",
        "In exercise 6 first copy the factor you intend to cancel, including its brackets. Use it as the subject of the nonzero hypothesis.",
      ],
      checks: [
        "Lean accepted the two quotient proofs and all three repaired statements.",
        "I recorded a counterexample to a statement before I repaired it.",
        "I identified the factor in the false argument and checked its value.",
      ],
      reviewNotes: true,
      notes: [
        { label: "Ledger of conventions", placeholder: "Keep the entry from lesson 3. Add the value of x/x at zero and the condition that gives one." },
        { label: "The first bad line", placeholder: "Which line failed, what factor was cancelled, and what were the two sides immediately before and after?" },
      ],
    }],
  });
})();
