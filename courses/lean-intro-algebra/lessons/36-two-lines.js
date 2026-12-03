// Lesson 36. Where two lines cross.
(() => {
  const lean = String.raw;
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: "two-lines",
    category: parts[7],
    title: "Where two lines cross",
    summary: "Solve a pair of linear equations by finding the point they share. Explain what happens when there is one intersection, no intersection, or an entire line of solutions.",
    minutes: 25,
    topics: ["Systems of equations", "Substitution", "Elimination", "Parallel and coincident lines"],
    sections: [
      {
        title: "Two requirements for one point",
        body: [
          "In lesson 35 a single line supplied two readings. This time two different rules have to describe the **same** reading. Take $y=2x+1$ and $y=-x+7$. What pair of numbers makes both true at once? Instead of comparing slopes alone, compare the heights at the same input.",
          { code: lean`def routeA (x : ℚ) : ℚ := 2 * x + 1
def routeB (x : ℚ) : ℚ := -x + 7`, name: "Scratch.lean" },
          { code: lean`#eval [[routeA 1, routeB 1], [routeA 2, routeB 2], [routeA 3, routeB 3]]`, name: "Scratch.lean" },
          { text: lean`[[3, 6], [5, 5], [7, 4]]` },
          {
            widget: 'plot', title: 'The common point of the two lines', x: [-1, 5], y: [-1, 10],
            xStep: 1, yStep: 1, curves: [{ f: x => 2 * x + 1, label: 'y = 2x + 1', labelAt: 3.3 },
              { f: x => -x + 7, label: 'y = −x + 7', labelAt: 3.3 }],
            points: [{ x: 2, y: 5, label: '(2, 5)' }],
            caption: 'The rising line and the falling line have the same height at input 2.',
          },
          "At input 2 both readings are 5. At input 1 the first is lower, and at 3 it is higher. Substitution at the candidate checks both equations exactly.",
          { code: lean`example : (5 : ℝ) = 2 * 2 + 1 ∧ (5 : ℝ) = -2 + 7 := by
  constructor
  · norm_num
  · norm_num`, name: "Scratch.lean" },
          "The conjunction here establishes that the point works. Could there be another shared point? Choose an arbitrary pair meeting the requirements and find what the equations force. This is the other direction of the argument you learned in lesson 16.",
        ],
      },
      {
        title: "Substitute one rule into the other",
        body: [
          "In the second equation replace $y$ by the expression from the first. That makes $2x+1=-x+7$. Add $x$ and subtract 1 to obtain $3x=6$. Hence $x=2$. Return to either original rule: the first gives $y=2\\cdot2+1=5$.",
          { code: lean`theorem crossing_by_substitution (x y : ℝ) (ha : y = 2 * x + 1) (hb : y = -x + 7) :
    x = 2 ∧ y = 5 := by
  rw [ha] at hb
  have hx : x = 2 := by linarith
  constructor
  · exact hx
  · rw [ha, hx]
    norm_num`, name: "Scratch.lean" },
          "The first rewrite changes the second hypothesis. It leaves `ha` available for the final substitution. The temporary fact `hx` supplies the first part of the answer and lets you evaluate $y$ in the second. `constructor` asks for both coordinates; neither alone identifies the point.",
        ],
      },
      {
        title: "Eliminate a letter by combining equations",
        body: [
          "There is a second way to see the same paper arithmetic. Arrange the equations as $2x-y=-1$ and $x+y=7$. Add the left sides and the right sides. The two terms involving $y$ cancel, leaving $3x=6$. Choosing equations to add or subtract so that a letter disappears is called **elimination**.",
          { code: lean`theorem crossing_by_elimination (x y : ℝ) (ha : y = 2 * x + 1) (hb : y = -x + 7) :
    x = 2 ∧ y = 5 := by
  constructor
  · linarith
  · linarith`, name: "Scratch.lean" },
          "Compare the two proofs at the moment each uses both hypotheses. Substitution replaces the letter by a formula for its value. Elimination combines equations so its coefficient is zero. In the short proof `linarith` finds linear combinations of the facts you give it. On paper you can still say which combination gave you the first coordinate.",
        ],
      },
      {
        title: "Three possible pictures",
        body: [
          "What if the new line were $y=2x+4$? The same input would have to give both $2x+1$ and $2x+4$. Subtract $2x$ and you demand $1=4$. In Lean the hypotheses lead to `False`. Two parallel lines with different intercepts have no point in common.",
          { code: lean`example (x y : ℝ) (ha : y = 2 * x + 1) (hb : y = 2 * x + 4) : False := by
  linarith`, name: "Scratch.lean" },
          "What if the second equation were $2y=4x+2$? Dividing it by 2 recovers the first. Every point of the first line also satisfies the second; the two equations trace one coincident line.",
          { code: lean`example (x y : ℝ) (h : y = 2 * x + 1) : 2 * y = 4 * x + 2 := by
  linarith`, name: "Scratch.lean" },
          "“All points of the line” matters. For instance $(0,1)$ works in both coincident equations but $(0,0)$ fails both. Coincidence gives infinitely many solutions without making every pair a solution.",
        ],
      },
      {
        title: "Choose equations from a story",
        body: [
          "A venue sells two ticket types. A count of tickets gives one equation; a total amount of money gives another. Use letters for the two **counts**, record the price of each type as a coefficient, and put units beside both totals. The lab gives you the figures. Draw the distinction between “tickets of both types add up to the head count” and “their prices add up to the takings”.",
          "After solving, substitute both counts back into the original story. The formal proof works over ℝ, so the final check includes a question Lean has not been asked: are these nonnegative whole counts? The last notebook entry asks you to explain your elimination as if you were working at the ticket desk. In lesson 37 you return to the quadratic from lesson 33 and ask what a vanishing product tells you about its factors.",
        ],
      },
    ],
    takeaways: [
      "An intersection satisfies both equations. Proving the candidate works and proving it is the only one are separate claims.",
      "Substitution replaces a variable. Elimination combines equations to cancel a variable.",
      "Two lines can share one point, have no point in common, or coincide along their whole length.",
    ],
    quiz: [
      {
        q: "In the graph of $y=2x+1$ and $y=-x+7$, which point lies on both lines?",
        options: [
          { t: "$(5,2)$", why: "This reverses the coordinates. Input 5 gives different heights on the two lines." },
          { t: "$(2,5)$", ok: true, why: "At input 2 each rule gives the height 5." },
          { t: "$(0,1)$", why: "This is on the first line only. The second has height 7 at zero." },
          { t: "$(3,7)$", why: "The second height at 3 is 4." },
        ],
      },
      {
        q: "Which pair has no common solution?",
        options: [
          { t: "$y=x$ and $y=-x$", why: "They share the origin." },
          { t: "$y=x+1$ and $2y=2x+2$", why: "The second restates the first, so both describe one line." },
          { t: "$y=3x+1$ and $y=3x-2$", ok: true, why: "Equal slopes and different intercepts leave a fixed nonzero gap." },
          { t: "$y=2$ and $y=x$", why: "They meet at $(2,2)$." },
        ],
      },
      {
        q: "What does the target `x = 2 ∧ y = 5` require?",
        options: [
          { t: "Both coordinate equalities for the same solution.", ok: true, why: "The point is specified by the conjunction of its coordinates." },
          { t: "A choice between two candidate points.", why: "The symbol joins two requirements; it does not ask you to choose." },
          { t: "Only the value of $x$.", why: "That would leave the vertical coordinate unproved." },
          { t: "That every possible pair has these values.", why: "Here the target follows under the two original equation hypotheses." },
        ],
      },
      {
        q: "Given $x+y=8$ and $x-y=2$, which operation eliminates $y$?",
        options: [
          { t: "Subtract the equations.", why: "This eliminates $x$ and leaves $2y=6$." },
          { t: "Multiply the equations.", why: "Multiplication introduces new terms and does not cancel $y$." },
          { t: "Add the left sides and subtract the right sides.", why: "This fails to preserve the given equalities." },
          { t: "Add the equations on both sides.", ok: true, why: "The positive and negative occurrences of $y$ cancel and $2x=10$ remains." },
        ],
      },
      {
        q: "Match one crossing, distinct parallel lines and coincident lines to their solution counts.",
        options: [
          { t: "One, infinitely many, none.", why: "Parallel lines with a gap have no shared point." },
          { t: "One, none, infinitely many.", ok: true, why: "A shared point, no shared point, or the entire shared line give the three cases." },
          { t: "Two, none, one.", why: "Two coordinates specify one point. Coincidence gives every point of the line." },
          { t: "One, none, every pair of real numbers.", why: "Coincidence still imposes the equation of the shared line." },
        ],
      },
    ],
    challenges: [{
      id: "lab-36-two-lines", kind: "lab", level: "core", title: "Solve for two unknowns at the ticket desk",
      prompt: [
        "Download the lab and open it in your maths_workbook project.",
        ...fetchLab("36"),
        "Run the rate warm-up, then solve the three systems on paper before completing the conclusions in Lean. For each candidate check both original equations. Use exact fractions where needed.",
        "Read the ticket story twice: once for the count and once for the money. Write your own theorem and state what both letters measure. Your written explanation should make sense to a colleague who has never read a Lean proof.",
        { details: "Compare your explanation", body: ["Write the two quantities and units. Explain the count equation and the takings equation. Describe how charging the lower price for every ticket eliminates one unknown. Check both totals and that the two answers are admissible counts."] },
        checkLab("36"),
        solution("36"),
      ],
      hints: [
        "For exercise 3, adding the equations removes y. For exercise 4 substitute 2x for y in the second rule.",
        "If the two equal-slope equations in exercise 5 both held, subtracting the common term would make two different constants equal.",
        "For the tickets, charge the reduced price for all 16 first. Each full ticket makes up exactly the difference between the two prices.",
      ],
      checks: [
        "I substituted each candidate pair into both of its original equations.",
        "I exhibited the contradiction for the pair of parallel lines.",
        "My ticket theorem is in the file, and my notebook explanation checks the money, the number of tickets and their admissibility.",
      ],
      notes: [
        { label: "Three candidate pairs", placeholder: "Show the step eliminating one unknown and the two original numerical checks." },
        { label: "The ticket desk", placeholder: "Name each unknown, give both equations, and explain the counts, the elimination and the check against the story." },
      ],
    }],
  });
})();
