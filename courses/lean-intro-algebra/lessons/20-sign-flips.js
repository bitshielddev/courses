// Lesson 20 · When the sign turns round
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "sign-flips",
    category: parts[4],
    title: "When the sign turns round",
    minutes: 25,
    summary: "Track a pair of numbers under positive, negative and zero multipliers. Use the sign of the multiplier to select the right library theorem.",
    topics: [
      "Positive and negative multipliers",
      "Reflection",
      "Named theorems",
      "exact",
    ],
    sections: [
      {
        title: "Multiply the same pair three times",
        body: [
          "Lesson 19 moved two marks together along the number line. You could shift them to the other side of zero and their order stayed the same. Now keep the starting pair fixed at 2 and 5 and change the operation. Multiply both by 3, then by $-3$, then by 0. Before checking the numbers, predict which entry will be farther right in each pair.",
          { code: lean`#eval [[3 * (2 : ℚ), 3 * 5], [(-3) * 2, (-3) * 5], [0 * 2, 0 * 5]]`, name: "Scratch.lean" },
          { text: lean`[[6, 15], [-6, -15], [0, 0]]` },
          "Read each inner list in its original order. The first pair gives $6<15$. In the second pair the entry that came from 2 is $-6$, farther right than $-15$. In the last pair both marks land at zero. No strict comparison between those new marks can be true.",
          {
            table: {
              head: [
                "Multiplier",
                "Start",
                "Finish",
              ],
              rows: [
                [
                  "3",
                  "$2<5$",
                  "$6<15$",
                ],
                [
                  "−3",
                  "$2<5$",
                  "$-15<-6$",
                ],
                [
                  "0",
                  "$2<5$",
                  "$0=0$",
                ],
              ],
            },
          },
        ],
      },
      {
        title: "Reflect the number line",
        body: [
          "There is a way to predict the second row without memorizing an instruction to flip a symbol. Write $-3$ as $(-1)\\cdot3$. The factor 3 first takes the marks to 6 and 15. The factor $-1$ puts each mark the same distance from zero on the opposite side. The farther-right mark is now the farther-left one.",
          { code: lean`#eval [-(2 : ℚ), -5, -(2 + 3)]`, name: "Scratch.lean" },
          { text: lean`[-2, -5, -5]` },
          "These are $-2$, $-5$ and the negative of $2+3$. The original 5 is three units to the right of 2. After reflecting, $-5$ is three units to the left of $-2$. Draw an arrow from 2 to 5 on paper, and draw the image of its tail and head on the negative side. Its length gives the change in magnitude. Its direction tells you how to read the new comparison.",
          "Try a pair on opposite sides of zero, such as $-1<4$. Multiplying both by $-2$ gives 2 and $-8$. The same reversal occurs. The sign to inspect is the sign of the **multiplier**. The inputs can be positive, negative or on opposite sides.",
        ],
      },
      {
        title: "Give Lean a named theorem",
        body: [
          "We want a statement about every pair $a<b$, with the multiplier $c$ allowed to vary. Suppose first that $c$ is positive. Mathlib already proves that multiplying on the left by a positive number keeps a strict comparison. The name is long because it records the direction of the comparison, the sign, and the side on which the multiplier acts.",
          {
            code: lean`theorem positive_scale (a b c : ℝ) (h : a < b) (hc : 0 < c) : c * a < c * b := by
  exact mul_lt_mul_of_pos_left h hc`,
            name: "Scratch.lean",
          },
          "Read the last line from left to right. The command `exact` accepts a proof whose conclusion matches the current goal. The name `mul_lt_mul_of_pos_left` asks for two pieces of evidence. Give it `h`, the comparison of the inputs, and `hc`, the proof that the left multiplier is positive. Lean works out which numbers the names refer to from their types. Together the theorem and its two arguments form a proof of the whole goal.",
          {
            code: lean`theorem negative_scale (a b c : ℝ) (h : a < b) (hc : c < 0) : c * b < c * a := by
  exact mul_lt_mul_of_neg_left h hc`,
            name: "Scratch.lean",
          },
          "Cover the last line and compare the two declarations. The hypothesis about $c$ changed from $0<c$ to $c<0$. On the goal side, which product became the smaller one? The negative theorem puts $c\\cdot b$ there, even though the original smaller input was $a$. Read the target before you choose a theorem.",
          {
            compare: "Think of calling a Python function with two required arguments. Here each argument supplies a proved fact. Lean checks even the direction of the comparison in its type.",
          },
        ],
      },
      {
        title: "A solution that includes an endpoint",
        body: [
          "A cooling controller permits settings that satisfy $-3x\\le 6$. The number $-2$ gives equality. You still have to decide which side of that number belongs to the solution. Try $-3$, $-2$ and 0 as the inputs.",
          { code: lean`#eval [(-3) * (-3 : ℚ), (-3) * (-2), (-3) * 0]`, name: "Scratch.lean" },
          { text: lean`[9, 6, 0]` },
          "At $-3$ the reading is 9, which is too high. At the boundary it is 6, and at 0 it is 0. Draw a filled dot at $-2$ and a ray to the right. On paper you reach the same answer by dividing both sides by $-3$. Division by $-3$ multiplies by its negative reciprocal, so the choice of which side is smaller reverses. Equality is still allowed.",
          { math: "-3x\\le 6 \\iff -2\\le x", theorem: "negative_threshold" },
          {
            code: lean`theorem negative_threshold (x : ℝ) : -3 * x ≤ 6 ↔ -2 ≤ x := by
  constructor
  · intro h
    linarith
  · intro h
    linarith`,
            name: "Scratch.lean",
          },
          "The numerical coefficient lets `linarith` check each direction. Ask what would happen if the first bullet were written for $x\\le -2$. The permitted input 0 would make the conclusion false. A proof command cannot fix a solution set drawn on the wrong side of its boundary.",
        ],
      },
      {
        title: "Find the missing assumption",
        body: [
          "Compare “multiply by 3” and “multiply by the current reading”. You already know the sign of 3. You need information about a reading before you can tell what multiplying by it does. If a derivation silently treats every possible reading as positive, one negative input will overturn it.",
          "Try the positive theorem in a declaration where the only sign fact is negative. The following attempt is meant to fail. Read the two types in Lean’s response and then remove the failed declaration from Scratch.lean.",
          {
            code: lean`example (a b c : ℝ) (h : a < b) (hc : c < 0) : c * a < c * b := by
  exact mul_lt_mul_of_pos_left h hc`,
            name: "Scratch.lean",
          },
          {
            text: lean`error: Application type mismatch: The argument
  hc
has type
  c < 0
but is expected to have type
  0 < c
in the application
  mul_lt_mul_of_pos_left h hc

Note: The following definitions were not unfolded because their definition is not exposed:
  Real.instLT ↦ 4`,
          },
          "The useful lines are the type Lean has for `hc` and the type the theorem asks for. The order of 0 and $c$ is reversed. Replacing the theorem also requires replacing the goal with the reversed comparison, as in the working negative proof. Renaming the hypothesis cannot change what it proves.",
          "Keep the multiplier’s sign beside the step that uses it. Later steps involving division and roots will carry their own assumptions. Lesson 21 starts by keeping two pieces of information about a single number together.",
        ],
      },
    ],
    takeaways: [
      "Positive scaling preserves strict order, negative scaling reverses it, and scaling by zero collapses both values to zero.",
      "The sign of the multiplier determines which theorem applies.",
      "A named theorem with its hypotheses supplied can close the whole goal with `exact`.",
    ],
    quiz: [
      {
        q: "Start from $2<5$ and multiply both numbers by −4. Which comparison is true?",
        options: [
          { t: "$-8<-20$", why: "This keeps the original order even though the multiplier is negative." },
          { t: "$8<20$", why: "These are the products with positive 4." },
          { t: "$-20<-8$", ok: true, why: "−20 lies farther left on the number line." },
          { t: "$-20=-8$", why: "Only multiplying by zero would collapse these two distinct inputs." },
        ],
      },
      {
        q: "Given $a<b$ and $c<0$, which proof fits the goal $cb<ca$?",
        options: [
          {
            t: "`exact mul_lt_mul_of_neg_left h hc`",
            ok: true,
            why: "The sign hypothesis matches the negative left multiplier, and the conclusion has the larger original input first.",
          },
          { t: "`exact mul_lt_mul_of_pos_left h hc`", why: "This theorem asks for $0<c$." },
          { t: "`exact hc`", why: "The available sign fact speaks about c and zero. Its conclusion does not compare the products." },
          { t: "`exact h`", why: "The input comparison alone has a different conclusion from the product comparison." },
        ],
      },
      {
        q: "What does `exact` check in these proofs?",
        options: [
          { t: "It computes an example of the multiplier.", why: "The proof works with an arbitrary c satisfying its hypothesis." },
          { t: "It searches for a theorem with a similar name.", why: "You supply the proof, including the chosen theorem name." },
          { t: "It creates a missing sign assumption.", why: "The argument giving the sign must already be justified." },
          { t: "The proof you supply has the current goal as its conclusion.", ok: true, why: "That is why a sign argument of the wrong type prevents the application." },
        ],
      },
      {
        q: "Solve $-2x<8$.",
        options: [
          { t: "$x<-4$", why: "Try −5. The left side becomes 10." },
          { t: "$-4<x$", ok: true, why: "Dividing by −2 reverses the comparison; −4 itself gives equality." },
          { t: "$-4\\le x$", why: "The strict comparison excludes the boundary." },
          { t: "$x<4$", why: "At 5 the original inequality still holds, which this answer would exclude." },
        ],
      },
      {
        q: "A proof starts from $a<b$, multiplies by an unspecified $m$ and writes $ma<mb$. What is missing?",
        options: [
          { t: "An assumption that a and b are positive.", why: "Even two positive inputs reverse order when the multiplier is negative." },
          { t: "An assumption that a is nonzero.", why: "Zero as an input causes no problem with a positive multiplier." },
          { t: "A reason that $m$ is positive.", ok: true, why: "A negative multiplier reverses the comparison; a zero multiplier destroys strictness." },
          { t: "A reason that m is a whole number.", why: "Positive fractions preserve strict order too." },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-20-sign-flips",
        kind: "lab",
        level: "core",
        title: "Choose the multiplier’s sign",
        prompt: [
          "Open Lab20.lean in your maths_workbook project.",
          ...fetchLab('20'),
          "Work the two threshold problems first. In exercises 3 to 5, underline the part of the statement that says which number multiplies the comparison. Write its sign before choosing the library theorem.",
          "Exercise 6 contains a false equivalence. Find a number for which the two sides disagree, edit the statement and then prove it. The rule for quotients in exercise 7 is optional.",
          {
            details: "Compare your explanation",
            body: [
              "At x = 0, the proposed inequality on the right of the original exercise 6 fails although the left side holds. Both sides agree at −2. The corrected ray starts there and includes every larger x.",
            ],
          },
          checkLab('20'),
          solution('20'),
        ],
        hints: [
          "The two arguments to `mul_lt_mul_of_neg_left` are the original comparison and the negative sign fact, in that order.",
          "In exercise 5, read u + v as one multiplier. Its sign is supplied directly.",
          "To draw exercise 6, test the boundary and a nearby value on each side. In the stretch, the division theorem takes its sign argument first.",
        ],
        checks: [
          "I identified the multiplier and its sign for all three named-theorem proofs.",
          "I recorded an input that refutes the original exercise 6 and proved the corrected statement.",
          "Lean reports no errors, and any remaining hole is in the stretch.",
        ],
        notes: [
          { label: "The sign assumption", placeholder: "An example with the same two inputs and two multipliers of opposite signs." },
          { label: "The mistaken solution set", placeholder: "Your counterexample, the corrected interval, and why the boundary is included." },
        ],
      },
    ],
  });
})();
