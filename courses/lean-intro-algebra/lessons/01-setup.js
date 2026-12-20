// Keep the original link. The new exercises use separate progress keys from the old setup lab.
(() => {
  const { parts } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'setup',
    category: parts[1],
    title: 'One order, two prices',
    summary: 'Four tickets cost £3 each. There is a £2 booking fee. Use Lean to price the order two ways, then work out which calculation matches the bill.',
    minutes: 15,
    topics: ['Expressions', 'Brackets', '#eval', 'The Lean workspace', 'Evidence and proof'],
    sections: [
      {
        title: 'Where does the fee go?',
        body: [
          'You are buying four tickets for a film. Each ticket costs £3. At the checkout the cinema adds a £2 booking fee **once per order**. Your friend expects to pay £20. You expect £14. Both of you used the same three numbers.',
          'Which calculation did each of you make? Before you read on, work out the two totals and circle the part of each expression that gets multiplied by four.',
          { math: '2 + 3 \\times 4 \\qquad (2 + 3) \\times 4' },
          'An **expression** is a way of writing a calculation. In the first expression multiplication comes first, so you pay for four tickets and add the fee once. Brackets in the second expression group the fee with a ticket. The whole group is repeated four times.',
          { compare: 'Python writes multiplication as `*` and gives it priority over `+`. Lean uses the same symbols and the same rule. You can predict both totals before running a line.' },
        ],
      },
      {
        title: 'Ask Lean for the two totals',
        body: [
          'Lean is a language for writing calculations and proofs. The **Lean workbook** tab holds a workspace with the exercises already in it. It includes Mathlib, a library of mathematics we will draw on throughout the course.',
          'In Lean, `#eval` asks for the value of the expression that follows it. Start with `#eval 2 + 2` and you get `4`. Here are the two ways to price the cinema order.',
          { code: '#eval 2 + 3 * 4\n#eval (2 + 3) * 4', name: 'Lean example' },
          { steps: [
            'Open **Lean workbook**. Find those two lines in exercise 2. Leave the lines starting `module` and `public import Mathlib` at the top of the lab in place.',
            'Press **Check**. This sends the whole lab to the course checker. The first check can take a minute or so while Lean starts.',
            'Put the cursor on the first `#eval` in exercise 2. Read its value in the panel for that line. Move down to the next `#eval` to read the other value. Both results came from the same check.',
            'Open **All messages** to review the results together. After an edit, press **Check** again to get fresh results.',
          ] },
          'The first expression gives the total you expected.',
          { text: '14' },
          'The second gives your friend’s total.',
          { text: '20' },
          'Lean evaluated both expressions successfully. Only one matches the words “once per order”. Your friend counted the £2 fee three extra times. That explains all £6 of the difference.',
          { tip: 'To try another example from the reading, use **Copy** and paste it on a new line in the workspace just before `end Lab01`. Each lesson has its own lab number. Keep any definitions the example uses above it. If the lab already uses a name, reuse its definition or give your example a fresh name. Remove the experiment when you finish.' },
        ],
      },
      {
        title: 'A test that misses the mistake',
        body: [
          'Suppose you had tested the checkout with just one ticket. What would each version have charged? In exercise 3, change the final `4` in both expressions to `1` and predict the two results before you check.',
          { code: '#eval 2 + 3 * 1\n#eval (2 + 3) * 1', name: 'Lean example' },
          { text: '5' },
          'That is the result on **both** lines. A fee per order and a fee per ticket agree when the order contains one ticket. A useful test has to give the two rules a chance to disagree.',
          'Now add one more ticket. In the first version the bill grows by £3. In the second it grows by £5. The next ticket after that will do the same. You can explain the difference for an order of any size by counting how many times the fee is charged.',
          { aside: 'A single pair of different totals settles the question “do these rules always agree?” A pair of equal totals only tells you about that order. This distinction comes back when you test algebraic identities.' },
        ],
      },
      {
        title: 'From a calculation to a proof',
        body: [
          'Throughout this course you will **compute**, **explain** and **prove**. You have already done the first two. Next you will use exact fractions, learn how the kind of number affects a calculation and, in lesson 4, ask Lean to check your first proof.',
          { table: { head: ['Part', 'Lessons', 'What you will investigate'], rows: [
            ['Numbers and claims', '1 to 6', 'Exact arithmetic and the difference between a result and a claim'],
            ['Expressions and identities', '7 to 12', 'Why two rules agree for every number'],
            ['Linear equations', '13 to 18', 'How to prove that an answer works and that nothing else does'],
            ['Inequalities', '19 to 23', 'Order and when the sign reverses'],
            ['Division and fractions', '24 to 27', 'Why a denominator needs to be nonzero'],
            ['Powers and roots', '28 to 31', 'Exponents and a number that is not a fraction'],
            ['Functions and lines', '32 to 36', 'Graphs, lines and slopes'],
            ['Quadratics', '37 to 44', 'Factoring, completing the square and the quadratic formula'],
          ] } },
          'Use **Questions** to test your reasoning, then finish the exercises in **Lean workbook**. Record your predictions and explanations in the **Lab notebook** and tick off what you verified. Lean can evaluate an expression, but it cannot tell whether you meant to charge a fee per order.',
          'Your drafts, answers and notes are saved in this browser. Later labs let you look back at earlier observations. Use the hints if you get stuck and compare your work with the reference solution after your own attempt.',
        ],
      },
    ],
    takeaways: [
      '`#eval` asks Lean to evaluate an expression. Multiplication comes before addition unless you group the addition in brackets.',
      'Press **Check** to check the whole lab. Move the cursor to see the result for one line. Check again after editing.',
      'An expression can have a perfectly good value and still answer the wrong question.',
      'One disagreement rules out a claim that two calculations always agree. Agreement on one input leaves the other inputs open.',
    ],
    quiz: [
      {
        progressKey: 'cinema-1',
        q: 'You checked a lab that has several `#eval` lines. How can you see the value of just the second one?',
        options: [
          { t: 'Delete the other lines.', why: 'The cursor lets you inspect each result while keeping the other calculations.' },
          { t: 'Put the cursor on the second `#eval` line.', ok: true, why: 'The line panel shows the result of that calculation from the last check.' },
          { t: 'Move to any blank line below the second calculation.', why: 'The result belongs to the line that starts with `#eval`.' },
          { t: 'Press Check twice.', why: 'Each check evaluates the whole lab. Repeating it does not select the next result.' },
        ],
      },
      {
        progressKey: 'cinema-2',
        q: 'A café charges £2 for delivery and £3 per sandwich. Which expression prices four sandwiches delivered together?',
        options: [
          { t: '`(2 + 3) * 4`', why: 'The brackets put delivery inside the amount you pay four times.' },
          { t: '`2 * 4 + 3`', why: 'This charges delivery four times and pays for one sandwich.' },
          { t: '`2 + 3 + 4`', why: 'Four is a count of sandwiches. Each costs £3.' },
          { t: '`2 + 3 * 4`', ok: true, why: 'Four sandwiches cost £12. Delivery adds £2 to the order.' },
        ],
      },
      {
        progressKey: 'cinema-3',
        q: 'You change the ticket count in the workspace. How do you get the new total?',
        options: [
          { t: 'Move the cursor down a line and back.', why: 'Moving the cursor only changes which result you are inspecting.' },
          { t: 'Write the new count in the notebook.', why: 'The notebook stores your observations. Lean reads the code in the workspace.' },
          { t: 'Open All messages.', why: 'That shows messages from a check. It does not start a fresh calculation.' },
          { t: 'Press Check and read the edited line’s result.', ok: true, why: 'Check sends the edited lab to Lean for a fresh evaluation.' },
        ],
      },
      {
        progressKey: 'cinema-4',
        q: 'Which order would fail to reveal that the checkout charges the fee once per ticket?',
        options: [
          { t: 'One ticket.', ok: true, why: 'There is one ticket and one order. Each rule charges the fee once.' },
          { t: 'Two tickets.', why: 'The fee would be charged twice instead of once, adding £2 too much.' },
          { t: 'Four tickets.', why: 'One rule charges £14 and the other £20.' },
          { t: 'Ten tickets.', why: 'Nine extra fees make the mistake especially clear.' },
        ],
      },
      {
        progressKey: 'cinema-5',
        q: 'Two price rules give different answers for five tickets. What have you established?',
        options: [
          { t: 'They disagree on every order.', why: 'The rules in this lesson agree for one ticket even though they differ for five.' },
          { t: 'They cannot agree for every order.', ok: true, why: 'The five-ticket order is enough to disprove a claim of agreement on every order.' },
          { t: 'The smaller bill must be correct.', why: 'The wording of the price rule determines which amount is due.' },
          { t: 'Lean made an arithmetic error.', why: 'Different expressions can give different totals even when every calculation is correct.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-01-setup', progressKey: 'lab-01-cinema', kind: 'lab', level: 'core', title: 'Find the extra fees',
      prompt: [
        'For exercises 1 and 2, put your predictions in the notebook before you press **Check**. Move the cursor between the `#eval` lines to compare each value with your prediction.',
        'In exercise 3, edit the number of tickets in both lines and check again. In exercise 4, find a different order that exposes the mistake. Explain the difference in pounds and in extra fees.',
        'A successful check tells you Lean could evaluate your expressions. Use the checklist below to verify that you answered the cinema’s question.',
      ],
      hints: [
        'If you see no result for a line, check that you have pressed **Check** since your last edit. Put the cursor on the code line itself, outside the instructions.',
        'In exercise 3, keep the price and fee fixed. Change only the number after `*` on each line.',
        'In exercise 4, count how many £2 fees each rule includes. Subtract the smaller count from the larger one.',
      ],
      checks: [
        'I predicted the results and inspected individual `#eval` lines after one check.',
        'I identified which calculation charges one fee for the whole order.',
        'I changed both ticket counts to one, checked again and compared the results.',
        'I found a different order on which the two rules disagree.',
        'I explained the difference by counting extra fees.',
      ],
      notes: [
        { label: 'Exercises 1 and 2 · Predictions and totals', placeholder: 'What did you expect? What did Lean show? Which total matches the cinema’s rule?' },
        { label: 'Exercises 3 and 4 · Testing the two rules', placeholder: 'Both totals for one ticket, then the number of tickets you chose, the two bills and the extra fees.' },
      ],
    }],
  });
})();
