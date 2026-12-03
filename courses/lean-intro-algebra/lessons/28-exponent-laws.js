// Lesson 28. Powers and their laws.
(() => {
  const lean = String.raw;
  const tex = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "exponent-laws",
    category: parts[6],
    title: "Powers and their laws",
    summary: "Count the factors to see why three exponent laws work. Use a small counterexample to decide when a familiar-looking shortcut fails.",
    minutes: 25,
    topics: ["Repeated multiplication", "pow_add", "pow_mul", "mul_pow", "Counterexamples"],
    sections: [
      {
        title: "Read a power as an instruction",
        body: [
          "Lesson 27 cleared denominators by keeping track of the factors you could cancel. This time, imagine writing out every factor before you do any arithmetic. A power is a compact way to keep count. In $3^2$ the base is 3 and the exponent is 2. You multiply two copies of 3 together.",
          { code: lean`#eval [(3 : ℚ)^2, 3^3, 3^2 * 3^3, 3^5]`, name: "Scratch.lean" },
          { text: lean`[9, 27, 243, 243]` },
          "Cover the last two entries. What product gave the third one? Two threes followed by three more threes make five threes. The common answer 243 tells you the arithmetic worked this time. Counting the copies tells you what will happen if you replace 3 with a fraction or a negative number.",
          { code: lean`#eval [(-2 : ℚ)^4, -(2^4), (-2)^3]`, name: "Scratch.lean" },
          { text: lean`[16, -16, -8]` },
          "Read the base before you count. In the first entry both minus signs in each pair of factors cancel. In the second the fourth power is taken before its sign is changed. On paper the distinction is $(-2)^4$ versus $-2^4$.",
        ],
      },
      {
        title: "Put two strings of factors together",
        body: [
          "Take $x^2x^3$. Write $x\\cdot x$ on one line, then $x\\cdot x\\cdot x$ on the next. Multiplication joins the strings end to end. Nobody multiplied their lengths. Their lengths add up to five.",
          { code: lean`example (x : ℝ) : x^2 * x^3 = x^5 := by
  ring`, name: "Scratch.lean" },
          "Now allow the two lengths to vary. An algebraic identity about exponents should work when one string has seventeen factors and when it has none. The letters $m$ and $n$ represent counts. In the theorem they therefore have type ℕ.",
          { math: tex`x^m x^n = x^{m+n}`, theorem: "join_powers" },
          { code: lean`theorem join_powers (x : ℝ) (m n : ℕ) : x^m * x^n = x^(m + n) := by
  rw [pow_add]`, name: "Scratch.lean" },
          "The name `pow_add` is the direction you find it in the library: a power with an exponent that is a sum expands to a product of powers. The rewrite finds that sum on the right of our goal. The goal then has the very same product on each side.",
        ],
      },
      {
        title: "Make groups, or rearrange a group",
        body: [
          "In $(x^2)^3$, each of three groups contains two copies of $x$. The string has six factors. If each group has $m$ factors and there are $n$ groups, it has $mn$ factors. This counts a different arrangement from two strings placed end to end.",
          { math: tex`(x^m)^n=x^{mn}`, theorem: "power_of_power" },
          { code: lean`theorem power_of_power (x : ℝ) (m n : ℕ) : (x^m)^n = x^(m * n) := by
  rw [pow_mul]`, name: "Scratch.lean" },
          "Look at $(ab)^3$ next. The three groups are $(ab)(ab)(ab)$. Real multiplication allows you to reorder factors. Move the three copies of $a$ together and the three copies of $b$ together. This time both letters inherit the same exponent.",
          { math: tex`(ab)^n=a^n b^n`, theorem: "power_of_product" },
          { code: lean`theorem power_of_product (a b : ℝ) (n : ℕ) : (a * b)^n = a^n * b^n := by
  exact mul_pow a b n`, name: "Scratch.lean" },
          "Try $a=2$, $b=-3$ and $n=2$ on paper. The square makes a negative product positive. Both individual squares are positive as well. The sign check is a useful way to catch a miscopied exponent.",
        ],
      },
      {
        title: "What if the operation is addition?",
        body: [
          "Read the operation where the two pieces meet. The product rule above groups factors. It gives no reason to split $(a+b)^2$ into two squares. Lesson 9 already drew the two rectangles that would disappear if you did. Here is lesson 11’s search for a failing input, run over the rationals.",
          { code: lean`example (a b : ℚ) : (a + b)^2 = a^2 + b^2 := by
  plausible (config := { randomSeed := some 42 })`, name: "Scratch.lean" },
          { text: lean`error:
===================
Found a counter-example!
a := 1
b := -1
issue: 0 = 2 does not hold
(0 shrinks)
-------------------` },
          "A different false move replaces $x^2+x^3$ by $x^5$. The exponents sit on powers with the same base, but the powers are being added. At $x=2$ the sum is 4 plus 8. Five factors of 2 give 32.",
          { code: lean`example (x : ℚ) : x^2 + x^3 = x^5 := by
  plausible (config := { randomSeed := some 42 })`, name: "Scratch.lean" },
          { text: lean`error:
===================
Found a counter-example!
x := 2
issue: 12 = 32 does not hold
(0 shrinks)
-------------------` },
          { code: lean`#eval [[(2 + 3 : ℚ)^2, 2^2 + 3^2], [(2 : ℚ)^2 + 2^3, 2^5]]`, name: "Scratch.lean" },
          { text: lean`[[25, 13], [12, 32]]` },
          "For either claim, one unequal pair settles the question. You can remove either failing example after inspecting its message in Scratch.lean.",
        ],
      },
      {
        title: "What the exponent counts",
        body: [
          { code: lean`#eval [(7 : ℚ)^0, 7^1, 7^2]`, name: "Scratch.lean" },
          { text: lean`[1, 7, 49]` },
          "A string of zero factors has product 1. That convention lets a string of length zero join any other string without changing its product. A length of one contributes the base itself. Both cases fit the counts in the three laws.",
          "A natural exponent tells you how many factors to write. You cannot write a negative number of factors. Lesson 29 starts on this last table and asks what continuing the pattern backwards would demand.",
        ],
      },
    ],
    takeaways: [
      "A natural exponent counts factors. Multiplying powers with the same base adds their lengths.",
      "A power of a power makes equal-sized groups. A power of a product lets you regroup the factors.",
      "A sum deserves a separate argument. One counterexample rules out a proposed law.",
    ],
    quiz: [
      {
        q: "Simplify $t^4t^3$ for a real number $t$.",
        options: [
          { t: "$t^{12}$", why: "Multiplying the lengths would count three groups of four. Here you join four factors and three factors." },
          { t: "$t^7$", ok: true, why: "There are seven copies of the same base in the product." },
          { t: "$2t^7$", why: "Joining two products introduces no coefficient. Each copy is already counted." },
          { t: "$t$", why: "Subtracting exponents would arise from a quotient with a cancellation condition." },
        ],
      },
      {
        q: "Which power has the same value as $(z^3)^4$?",
        options: [
          { t: "$z^7$", why: "Seven counts two strings laid end to end. Here there are four groups of three." },
          { t: "$4z^3$", why: "Four times a quantity adds four copies. A fourth power multiplies them." },
          { t: "$z^{81}$", why: "The expression repeats $z^3$ four times. It does not raise the count 3 to a power." },
          { t: "$z^{12}$", ok: true, why: "Four groups, each with three copies of $z$, contain twelve factors." },
        ],
      },
      {
        q: "Which claim has a counterexample among the real numbers?",
        options: [
          { t: "$(a+b)^2=a^2+b^2$", ok: true, why: "Taking $a=b=1$ gives 4 on the left and 2 on the right." },
          { t: "$(ab)^2=a^2b^2$", why: "Writing out $(ab)(ab)$ and rearranging the factors gives the right side." },
          { t: "$a^2a^3=a^5$", why: "Two copies followed by three copies give five." },
          { t: "$(a^2)^3=a^6$", why: "Three groups of two factors give six." },
        ],
      },
      {
        q: "Why does the exponent become $m+n$ in $x^m x^n$?",
        options: [
          { t: "The bases are added.", why: "The base stays $x$ in every factor." },
          { t: "The rule needs $x$ to be positive.", why: "Counting factors works for zero and negative bases too." },
          { t: "The product joins a string of $m$ factors to a string of $n$ factors.", ok: true, why: "The lengths add while every individual factor remains $x$." },
          { t: "Each of the $m$ factors is replaced by $n$ copies.", why: "That operation describes a power of a power." },
        ],
      },
      {
        q: "Which type should $m$ and $n$ have in the theorem about lengths of factor strings?",
        options: [
          { t: "ℚ", why: "Half a copy is not a length of a factor string." },
          { t: "ℕ", ok: true, why: "Zero and positive whole numbers count factors." },
          { t: "ℝ", why: "Real numbers are the type of the base in this theorem." },
          { t: "Float", why: "Machine approximations do not represent the counts used in the proof." },
        ],
      },
    ],
    challenges: [{
      id: "lab-28-exponent-laws", kind: "lab", level: "core", title: "Count, apply, and try to break the law",
      prompt: [
        "Download the lab and open it in your maths_workbook project.",
        ...fetchLab("28"),
        "Begin with the fraction equation from lesson 27. Predict the table of powers before you extend it. In exercises 3 to 6 write down which arrangement of factors the statement represents before picking a proof.",
        "In the last two exercises replace each false general statement by a true statement about a particular counterexample. A claim about all inputs falls as soon as one pair of outputs differs.",
        { details: "Compare your explanation", body: ["An exponent sum counts two strings joined end to end. A product of exponents counts equal-sized groups. A power splits across a product because its factors can be regrouped."] },
        checkLab("28"),
        solution("28"),
      ],
      hints: [
        "For exercise 1, clear the denominator in the hypothesis before using linear arithmetic.",
        "For exercise 5 try `mul_pow` with the two bases and the exponent. Exercise 6 has a sum in the exponent on the right where `pow_add` can rewrite.",
        "Choose two nonzero inputs for the first false law. For the second, 2 or 3 makes both powers easy to evaluate.",
      ],
      checks: [
        "The table includes my predicted next power, and I checked it as an exact fraction.",
        "My repaired statements give particular input values and unequal results for both false laws.",
        "The file has no required holes or errors.",
      ],
      notes: [
        { label: "The factor counts", placeholder: "Record your next table entry and explain why you added or multiplied the exponents in exercises 3 and 4." },
        { label: "Two counterexamples", placeholder: "Give each input, the two unequal results, and the operation that prevents the shortcut." },
      ],
    }],
  });
})();
