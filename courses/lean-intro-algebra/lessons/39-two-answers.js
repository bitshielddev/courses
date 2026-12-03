// Lesson 39: When does x² = a have two answers?
(() => {
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;
  (window.C_LESSONS ||= []).push({
    id: "two-answers",
    category: parts[8],
    title: "When does x² = a have two answers?",
    summary: "Solve a square equation by accounting for the sign of its input. Decide when two candidate answers coincide or disappear.",
    minutes: 20,
    topics: ["Difference of squares", "Distinct real roots", "Squaring"],
    sections: [
      {
        title: "Two inputs give four",
        body: [
          "In lesson 15 an attempted proof started from $x^2=4$ and tried to conclude $x=2$. The tactic could not close the goal. Lesson 38 now gives you a way to find exactly what the hypothesis entails. First run three inputs.",
          { code: "#eval [(-2 : ℚ)^2, (0 : ℚ)^2, (2 : ℚ)^2]", name: "Scratch.lean" },
          { text: "[4, 0, 4]" },
          "There are two copies of four in the output. The first one belongs to a negative input. A single such input disproves the claim that every solution is positive two. You can still use squaring in the forward direction. If someone hands you $x=2$, replacing x by two shows that $x^2=4$. The lost information is the sign of the original input.",
        ],
      },
      {
        title: "Factor the difference",
        body: [
          "To use the zero-product rule you need a zero on one side. Subtract four. Since four is itself a square, the left side now has the difference-of-squares form from lesson 10.",
          { math: "x^2-2^2=(x-2)(x+2)" },
          "The first factor vanishes at two; the second at minus two. Read the two branches of the proof as those two linear equations. In the converse, substitution checks the original square, including the parentheses around the negative input.",
          {
            code: String.raw`theorem square_four (x : ℝ) : x^2 = 4 ↔ x = 2 ∨ x = -2 := by
  constructor
  · intro h
    have hp : (x - 2) * (x + 2) = 0 := by
      calc
        (x - 2) * (x + 2) = x^2 - 4 := by ring
        _ = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with h₁ | h₂
    · rw [h₁]
      norm_num
    · rw [h₂]
      norm_num`,
            name: "Scratch.lean",
          },
        ],
      },
      {
        title: "When the two answers meet",
        body: [
          "Try replacing four by zero. The factorization is $x\\cdot x=0$. There are still two factor positions, but their equations are identical. Counting branches of a proof would give the wrong count of distinct solutions. Count the input values at the end of the branches.",
          {
            code: String.raw`theorem square_zero (x : ℝ) : x^2 = 0 ↔ x = 0 := by
  constructor
  · intro h
    have hp : x * x = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · exact h₁
    · exact h₂
  · intro h
    rw [h]
    norm_num`,
            name: "Scratch.lean",
          },
          "Now move the target below zero. The nonnegativity fact from lesson 22 applies to every real input. An input whose square is minus one would have to give an output both nonnegative and strictly negative.",
          {
            code: String.raw`theorem no_negative_square (x : ℝ) : x^2 ≠ -1 := by
  have h := sq_nonneg x
  linarith`,
            name: "Scratch.lean",
          },
          "For a positive real target a, its positive square root and its negative give two distinct inputs. For zero the inputs coincide and for a negative target there is no real input. In Lean `Real.sqrt` returns one chosen nonnegative value. Solving a square equation asks for all inputs.",
        ],
      },
      {
        title: "Move the centre",
        body: [
          "What changes when the square is $(x-2)^2$? Start by calling the entire bracket the input to the squaring operation. For its square to be one, that input must be one or minus one. Write the two linear equations separately before solving for x. They give $x=3$ and $x=1$.",
          {
            code: String.raw`theorem shifted_square (x : ℝ) : (x - 2)^2 = 1 ↔ x = 3 ∨ x = 1 := by
  constructor
  · intro h
    have hp : (x - 3) * (x - 1) = 0 := by
      calc
        (x - 3) * (x - 1) = (x - 2)^2 - 1 := by ring
        _ = 0 := by linarith
    rw [mul_eq_zero] at hp
    rcases hp with h₁ | h₂
    · left
      linarith
    · right
      linarith
  · intro h
    rcases h with h₁ | h₂
    · rw [h₁]
      norm_num
    · rw [h₂]
      norm_num`,
            name: "Scratch.lean",
          },
          "Seen on the number line, the two answers sit one unit either side of two. Try checking $x=2$ itself. The bracket vanishes and its square is zero, so the midpoint is not one of the answers. The same observation will locate the centre of a general quadratic in lesson 40.",
          {
            pitfall: "If you take square roots of both sides, the square root of a square is the magnitude of its input. Replacing it by the input silently assumes the input is nonnegative. The factorization above works for both signs.",
          },
        ],
      },
    ],
    takeaways: [
      "Squaring preserves an equality in the forward direction and can merge opposite inputs.",
      "A positive target gives two real square roots, zero gives one distinct root, and a negative target gives none.",
      "Treat the whole shifted bracket as the quantity being squared.",
    ],
    quiz: [
      {
        q: "Which list gives every real solution of $x^2=9$?",
        options: [
          { t: "$3$ only.", why: "The principal square root is three, but minus three also squares to nine." },
          { t: "$3$ and $-3$.", why: "Factoring $(x-3)(x+3)=0$ gives these two and nothing else.", ok: true },
          { t: "$9$ and $-9$.", why: "Both of those numbers square to 81." },
        ],
      },
      {
        q: "Why could `linarith` not justify `x = 2` from `x ^ 2 = 4` in lesson 15?",
        options: [
          { t: "The coefficient four is too large.", why: "Four presents no arithmetic difficulty." },
          { t: "A stronger tactic could prove the statement.", why: "A sound tactic cannot prove a statement with a counterexample." },
          { t: "The conclusion misses a permitted value, minus two.", why: "That input makes the hypothesis true and the conclusion false.", ok: true },
        ],
      },
      {
        q: "How many distinct real solutions does $x^2=-1$ have?",
        options: [
          { t: "Zero.", why: "A real square is at least zero for every input.", ok: true },
          { t: "One, minus one.", why: "The square of minus one is positive one." },
          { t: "Two, one of each sign.", why: "Opposite inputs give the same nonnegative square." },
        ],
      },
      {
        q: "Which implication holds for every real x?",
        options: [
          { t: "If $x^2=4$, then $x=2$.", why: "Minus two is a counterexample." },
          { t: "If $x=2$, then $x^2=4$.", why: "Substitution gives four immediately.", ok: true },
          { t: "Both of these implications hold.", why: "The implication that recovers a sign by squaring is false." },
        ],
      },
      {
        q: "Which two inputs have $(x-2)^2=1$?",
        options: [
          { t: "$-1$ and $1$.", why: "Those are the values of the bracket, so you still have to add two." },
          { t: "$2$ and $-2$.", why: "At two the bracket is zero." },
          { t: "$1$ and $3$.", why: "The bracket is minus one or one at these inputs.", ok: true },
        ],
      },
    ],
    challenges: [
      {
        id: "lab-39-two-answers",
        kind: "lab",
        level: "core",
        title: "Keep both signs",
        prompt: [
          "Save Lab39.lean in your maths_workbook project, then work through the numbered exercises in order.",
          ...fetchLab('39'),
          "In exercises 1 and 2 write your list of roots before you prove it. The negative-target exercise uses the sign of a square. For exercise 4, enter a counterexample in your notebook and change the false statement in the file itself.",
          "Before checking the shifted square, place its two answers on the number line. The stretch asks what happens if a number equals its own square.",
          {
            details: "Compare your explanation",
            body: [
              "State whether you are moving from an input to its square or recovering all possible inputs. Include the sign that the false argument omitted.",
            ],
          },
          checkLab('39'),
          solution('39'),
        ],
        hints: [
          "Subtract the target to form a difference of squares.",
          "In the one-way repair, put a specified input in the hypothesis and its square in the conclusion.",
          "For the stretch, bring x to the same side as its square and extract the common factor.",
        ],
        checks: [
          "My two-root statements pass with both substitutions checked.",
          "I tested a counterexample before repairing the one-way implication.",
          "I can account for the two answers either side of the shifted centre.",
        ],
        notes: [
          { label: "Roots and checks", placeholder: "Record each pair and substitute each value." },
          { label: "The missing implication", placeholder: "Give the counterexample and explain why squaring was valid only in the forward direction." },
        ],
        reviewNotes: true,
      },
    ],
  });
})();
