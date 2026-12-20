// Part 5: Trust and AI. What a checked proof does and does not establish, proofs you did not write, and running the result.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const part = 'Part 5 · Trust and AI';

  // Shared source for the examples. Each check starts with the original definitions.
  const rev = lean`def rev (xs : List Nat) : List Nat :=
  xs.reverse`;
  const revLength = lean`theorem rev_length (xs : List Nat) : (rev xs).length = xs.length := by
  simp [rev]`;
  const revRequest = lean`def Request : Prop :=
  ∀ xs : List Nat, (rev xs).length = xs.length`;
  const evensRequest = lean`def evens : List Nat → List Nat
  | [] => []
  | x :: rest => if x % 2 = 0 then x :: evens rest else evens rest

def Request : Prop :=
  ∀ xs ys : List Nat, evens (xs ++ ys) = evens xs ++ evens ys`;
  const honestAnswer = lean`namespace Honest

theorem evens_append (xs ys : List Nat) : evens (xs ++ ys) = evens xs ++ evens ys := by
  induction xs with
  | nil => rfl
  | cons x rest ih =>
    simp [evens]
    split <;> simp [ih]

end Honest`;
  const insertionSort = lean`def insertSorted (x : Nat) : List Nat → List Nat
  | [] => [x]
  | y :: rest => if x ≤ y then x :: y :: rest else y :: insertSorted x rest

def insertionSort : List Nat → List Nat
  | [] => []
  | x :: rest => insertSorted x (insertionSort rest)`;
  const parseNumbers = lean`def parseNumbers (args : List String) : Option (List Nat) :=
  args.mapM String.toNat?`;
  const render = lean`def render (xs : List Nat) : String :=
  " ".intercalate (xs.map toString)`;
  const sortText = lean`def sortText (args : List String) : Option String :=
  (parseNumbers args).map fun xs => render (insertionSort xs)`;
  const main = lean`def main (args : List String) : IO UInt32 := do
  match sortText args with
  | none =>
    IO.println "Expected natural numbers"
    return 1
  | some line =>
    IO.println line
    return 0`;
  const agrees = lean`def agrees (xs : List Nat) : Bool :=
  sortText (xs.map toString) == some (" ".intercalate (xs.mergeSort.map toString))`;
  const sortDefinitions = [insertionSort, parseNumbers, render].join('\n\n');
  const sortPipeline = [sortDefinitions, sortText].join('\n\n');

  (window.C_LESSONS ||= []).push(
    {
      id: 'what-did-you-prove',
      category: part,
      title: 'What did you prove?',
      summary: 'Lean accepted the file. That settles one question and leaves several open. This lesson is the audit: six ways a checked theorem can be worth less than it looks, and how to find each.',
      minutes: 40,
      topics: ['#print axioms', 'sorry and axiom', 'Vacuous hypotheses', 'Hollow definitions', 'implemented_by', 'The trusted base'],
      sections: [
        {
          title: 'What the check covers',
          body: [
            'When Lean accepts a theorem, a small program called the kernel has confirmed one thing: the statement follows from the definitions it mentions and the axioms it uses. That guarantee is strong, and it is narrow. It says nothing about whether the statement is the one you wanted, whether the axioms are acceptable, or whether the program that runs is the one the theorem describes.',
            { table: { head: ['The theorem is accepted, and yet', 'How you find out'], rows: [
              ['A proof it depends on is unfinished.', '`#print axioms` shows `sorryAx`.'],
              ['It rests on something that was assumed, not proved.', '`#print axioms` shows the assumption by name.'],
              ['Its hypotheses can never all be true.', 'Read them. No tool reports this.'],
              ['A definition in the statement does not mean what its name says.', 'Read the definitions. No tool reports this.'],
              ['The code that runs is not the code that was proved.', 'Look for `implemented_by` and `extern`.'],
              ['The proof trusts compiled code.', '`#print axioms` shows an axiom named after the theorem.'],
            ] } },
            'The rest of the lesson is one example of each.',
          ],
        },
        {
          title: 'What a theorem rests on',
          body: [
            '`#print axioms` lists every axiom a theorem depends on, however indirectly. These examples use a one-line function: `def rev (xs : List Nat) : List Nat := xs.reverse`.',
            { code: lean`theorem two_plus_two : 2 + 2 = 4 :=
  rfl

#print axioms two_plus_two`, name: 'Lean example' },
            { text: lean`'two_plus_two' does not depend on any axioms` },
            'Most theorems use a few. These are from a proof by `simp` and a proof by `omega`.',
            { text: lean`'rev_length' depends on axioms: [propext]` },
            { text: lean`'succ_le' depends on axioms: [propext, Quot.sound]` },
            'Three axioms are part of Lean’s standard logic. Tactics use them freely, and a proof that depends on them is an ordinary proof.',
            { table: { head: ['Axiom', 'What it says'], rows: [
              ['`propext`', 'Two claims that imply each other are equal.'],
              ['`Quot.sound`', 'Elements that a quotient type identifies are equal in it.'],
              ['`Classical.choice`', 'Something that exists can be picked. This is what allows “either `p` holds or it does not” for any `p`.'],
            ] } },
            'Anything else in the list needs an explanation.',
          ],
        },
        {
          title: 'A hole underneath, and an assumption',
          body: [
            'A `sorry` produces a warning at the theorem that contains it. A theorem that **uses** that one gets no warning of its own.',
            { code: lean`theorem rev_length_helper (xs : List Nat) : (rev xs).length = xs.length := by
  sorry

theorem rev_append_length (xs ys : List Nat) : (rev (xs ++ ys)).length = xs.length + ys.length := by
  rw [rev_length_helper]
  simp

#print axioms rev_append_length`, name: 'Lean example', leanBefore: rev },
            { text: lean`'rev_append_length' depends on axioms: [propext, sorryAx]` },
            '`sorryAx` is the axiom behind `sorry`: it claims that anything is true. In a large project the warning is one line among thousands, in a file you may never open. The axiom list is where it cannot hide.',
            'The keyword `axiom` declares a claim to be true with no proof at all, and with no warning.',
            { code: lean`axiom rev_length_assumed (xs : List Nat) : (rev xs).length = xs.length

theorem rev_length_again (xs : List Nat) : (rev xs).length = xs.length :=
  rev_length_assumed xs

#print axioms rev_length_again`, name: 'Lean example', leanBefore: rev },
            { text: lean`'rev_length_again' depends on axioms: [rev_length_assumed]` },
            'This axiom happens to be true. Nothing requires that. One false axiom is enough to prove every statement there is.',
            { code: lean`axiom one_is_two : 1 = 2

theorem anything : 2 + 2 = 5 := by
  have h := one_is_two
  omega

#print axioms anything`, name: 'Lean example' },
            { text: lean`'anything' depends on axioms: [one_is_two, propext, Quot.sound]` },
            'The file compiles cleanly, and `anything` is a theorem.',
          ],
        },
        {
          title: 'Hypotheses nobody can meet',
          body: [
            'Lesson 4 noted that from contradictory assumptions anything follows. Here is what that looks like in a specification.',
            { code: lean`theorem always_42 (n : Nat) (h : n < 0) : n = 42 := by
  omega

#print axioms always_42`, name: 'Lean example' },
            { text: lean`'always_42' depends on axioms: [propext, Quot.sound]` },
            'Nothing is wrong with the proof or its axioms. The theorem is true, and it can never be used, because no natural number is below zero. A precondition that is too strong does the same thing less visibly: the theorem holds, and the callers you care about cannot supply what it asks for.',
            'No command detects this. Read the hypotheses and ask who could satisfy them. When it is not obvious, prove that someone can.',
            { code: lean`theorem positive_exists : ∃ n : Nat, n > 5 := by
  exists 6`, name: 'Lean example' },
          ],
        },
        {
          title: 'Definitions that do not mean what their names say',
          body: [
            'A theorem is a statement about definitions, and a name is only a name.',
            { code: lean`def AllPositive (xs : List Nat) : Prop :=
  ∀ x ∈ xs, x ≥ 0

theorem everything_is_positive (xs : List Nat) : AllPositive xs := by
  simp [AllPositive]`, name: 'Lean example' },
            'Every natural number is at least 0, so every list is “all positive”, including `[0, 0]`. A theorem such as `AllPositive (keepPositive xs)` would be true, and so would the same theorem about a function that kept everything. The fault is one character in a definition that the theorem’s statement does not show.',
            'So reading the statement is not enough. Read every definition it mentions, and every definition those mention, until you reach ones you trust. That set is what you are really relying on, and keeping it small is a reason to write specifications with simple, short definitions.',
          ],
        },
        {
          title: 'The program that runs is not the program that was proved',
          body: [
            'A theorem is about a definition. What runs is compiled code. Usually the second is produced from the first, but Lean lets you break that link on purpose.',
            { code: lean`def quick (n : Nat) : Nat :=
  n + 1

@[implemented_by quick]
def careful (n : Nat) : Nat :=
  n

theorem careful_id (n : Nat) : careful n = n :=
  rfl

#eval careful 5

#print axioms careful_id`, name: 'Lean example' },
            'The attribute tells the compiler to run `quick` wherever `careful` is called. The theorem is proved, correctly, about the definition. Now run it: `#eval careful 5` prints this.',
            { text: lean`6` },
            { text: lean`'careful_id' does not depend on any axioms` },
            'The proof is spotless, and the program does something else. Nothing checks that the replacement agrees with the original. Lean’s library uses `implemented_by` for speed, and each use is a promise made by a person.',
            { pitfall: 'When you review code that is claimed to be verified, search it for `implemented_by`, `extern`, `partial` and `unsafe`. Each one marks a place where what is proved and what runs have been allowed to differ. An `implemented_by` should come with a theorem saying that the two functions are equal.' },
          ],
        },
        {
          title: 'Trusting more than the kernel',
          body: [
            'Some tactics do not hand the kernel a full proof. `native_decide` evaluates a claim with compiled code and takes the answer on trust. It records that as an axiom of its own.',
            { code: lean`theorem squares_small : ∀ n < 1000, n * n < 1000000 := by
  native_decide

#print axioms squares_small`, name: 'Lean example' },
            { text: lean`'squares_small' depends on axioms: [squares_small._native.native_decide.ax_1_1]` },
            'You saw the same thing under `bv_decide` in lesson 13. An axiom with `_native` in its name means that a compiled program said so. That is usually acceptable, and it is a different promise: the claim is as reliable as Lean’s compiler and the machine it ran on, not just the kernel.',
            'This is the **trusted base**: everything that has to be right for the theorem to mean what it says. For an ordinary proof it is the kernel, which is small enough to have been reimplemented independently more than once. Add `native_decide` and it includes the compiler. Run the program and it includes the compiler, the runtime, the operating system and the hardware. Verification does not remove trust. It tells you exactly where the trust is.',
            { tip: 'Keep an audit beside a proof by adding `#print axioms` followed by the theorem name. Press **Check** and put the cursor on that line. You can revisit the report after each change to the proof.' },
          ],
        },
        {
          title: 'A check you can keep in the file',
          body: [
            'One fault remains: a theorem that is true and proved, and is not the theorem you asked for. Guard against it by writing the statement once, by itself, and checking any proof against it.',
            { code: lean`${revRequest}

example : Request :=
  rev_length`, name: 'Lean example', leanBefore: [rev, revLength].join('\n\n') },
            'The `example` type-checks only if `rev_length` proves exactly `Request`. Try the narrower theorem below. Check the error on the final line where Lean compares it with `Request`.',
            { code: lean`theorem rev_length_short (xs : List Nat) (h : xs.length < 100) : (rev xs).length = xs.length := by
  simp [rev]

example : Request :=
  rev_length_short`, leanBefore: [rev, revRequest].join('\n\n'), expectError: true },
            { text: lean`Type mismatch
  rev_length_short
has type
  ∀ (xs : List Nat), xs.length < 100 → (rev xs).length = xs.length
but is expected to have type
  Request` },
            'With the statement fixed in one place, you review that place carefully once, and Lean compares every candidate against it. The next lesson relies on this.',
          ],
        },
      ],
      takeaways: [
        'A checked theorem follows from its definitions and axioms. Whether those are the right ones is a separate question.',
        '`#print axioms` reveals a `sorry` or an `axiom` anywhere underneath, and proofs that trust compiled code.',
        'It does not reveal hypotheses that cannot be met, or definitions that mean less than their names. Those you find by reading.',
        '`implemented_by` lets the program that runs differ from the definition that was proved.',
        'Fix the statement in one place and check proofs against it.',
      ],
      quiz: [
        {
          q: '`#print axioms t` prints `[propext, sorryAx]`, and `t` itself has no warning. What does that mean?',
          options: [
            { t: 'Something `t` depends on, perhaps several steps away, was closed with `sorry`.', ok: true, why: 'The warning sits on the theorem that contains the `sorry`. The axiom list follows it into everything that uses that theorem.' },
            { t: '`t` is proved, and `sorryAx` is one of the standard axioms.', why: 'The standard axioms are `propext`, `Quot.sound` and `Classical.choice`. `sorryAx` means a proof is missing.' },
            { t: 'Lean made a mistake, because a `sorry` always gives a warning.', why: 'It does, at the theorem where it is written. That may be in another file.' },
          ],
        },
        {
          q: 'How can `theorem anything : 2 + 2 = 5` be accepted?',
          options: [
            { t: 'It uses the axiom `one_is_two`, and from one false axiom everything follows.', ok: true, why: 'An axiom is assumed without proof. If it is false, the logic proves every statement.' },
            { t: '`omega` has a bug with small numbers.', why: '`omega` did its job: from `1 = 2` among the hypotheses, the goal does follow.' },
            { t: 'Addition on `Nat` can overflow.', why: '`Nat` has no largest value and never overflows.' },
          ],
        },
        {
          q: '`always_42` depends only on standard axioms. Why is it still worthless?',
          options: [
            { t: 'Its hypothesis `n < 0` can never hold, so the theorem can never be applied.', ok: true, why: 'A claim made under an impossible assumption is true and says nothing.' },
            { t: 'It should have been proved by `decide`.', why: 'Which tactic found the proof makes no difference to what was proved.' },
            { t: 'Standard axioms are not allowed in theorems about numbers.', why: 'They are allowed everywhere. `omega` uses them routinely.' },
          ],
        },
        {
          q: 'What is wrong with this theorem?',
          code: lean`theorem impossible_square (n : Nat) (h : n > 10) (h2 : n < 5) : n * n = 7 := by
  omega`,
          options: [
            { t: 'No number is above 10 and below 5, so it says nothing about any number.', ok: true, why: 'The two hypotheses contradict each other, which is how `omega` managed to prove a claim about a product.' },
            { t: 'It uses `omega` on a product of variables.', why: 'That would normally fail. Here `omega` never looks at the product, because the hypotheses are already contradictory.' },
            { t: 'It needs `#print axioms` to show `sorryAx`.', why: 'There is no `sorry`. The axiom list would look perfectly normal.' },
          ],
        },
        {
          q: '`everything_is_positive` proves `AllPositive xs` for every list, including `[0]`. What went wrong?',
          options: [
            { t: 'The definition says `x ≥ 0`, which is true of every natural number, so the name promises more than the definition delivers.', ok: true, why: 'The theorem is correct about the definition as written. The definition is the fault.' },
            { t: '`simp` proved a false statement.', why: 'The statement is true. Every natural number is at least 0.' },
            { t: 'The theorem needs a hypothesis that the list is not empty.', why: 'That would not help. The definition would still hold of every list.' },
          ],
        },
        {
          q: '`careful_id` proves `careful n = n`, and `#eval careful 5` prints 6. How can both be true?',
          options: [
            { t: '`implemented_by` makes the compiler run a different function, and nothing checks that the two agree.', ok: true, why: 'The theorem is about the definition. The evaluation runs the replacement.' },
            { t: 'The theorem was proved with `rfl`, which does not check definitions.', why: '`rfl` checked the definition correctly: `careful n` does compute to `n` there.' },
            { t: '`#eval` rounds its result.', why: '`#eval` printed exactly what the replacement function returned.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Which of these does `#print axioms` reveal?',
          options: [
            { t: 'A `sorry` in a theorem this one depends on.', ok: true, why: 'It appears as `sorryAx`.' },
            { t: 'An `axiom` used anywhere underneath.', ok: true, why: 'It is listed by name.' },
            { t: 'A proof that relies on a native computation.', ok: true, why: 'Look for an axiom with `_native` in its name, as in the `bv_decide` proof of `mid_safe`.' },
            { t: 'Hypotheses that contradict each other.', why: 'The axioms are normal. Only reading the statement shows this.' },
            { t: 'A function replaced at run time with `implemented_by`.', why: 'The proof does not involve the replacement, so nothing shows.' },
          ],
        },
      ],
      challenges: [{
        id: 'lab-14-audit', kind: 'lab', level: 'core', title: 'Audit a delivery, then repair it',
        prompt: [
          'A colleague claims all five theorems are finished. Press **Check** before editing. One test fails on purpose. Save the five `#print axioms` reports at the end of the lab in your notebook. Use **All messages** to read them together.',
          'Two faults show there. The others you find by reading: the hypotheses of deliverable 3, the definition behind deliverable 4, and the attribute above deliverable 5, where a test also fails.',
          'Then repair each one. Prove the helper. Turn the axiom into a theorem and prove it. Remove the hypothesis that cannot be met. Correct the definition. Fix the fast implementation, and prove that it equals the function it stands in for.',
          'Check again and compare the new reports with your first five. Which faults were invisible to the audit?',
        ],
        hints: [
          'Deliverables 1 and 2 are proofs you have written before: `total_append` is in lesson 6, and `go_eq` is the accumulator proof with `generalizing acc`. To repair deliverable 2, change the word `axiom` to `theorem` and add `:= by` with a proof.',
          'Deliverable 3 assumes both `lo ≤ hi` and `hi < lo`. Delete the second. The proof then needs to look inside `clamp`: `grind [clamp]`. Deliverable 4: change `≥` to `>` in `AllPositive`, and give `simp` the name `keepPositive` as well.',
          'Deliverable 5: the helper adds one for an element that is not zero, and it should be the other way round. Then `countZerosFast_go` is an accumulator proof again: induct on `xs` generalizing `acc`, `simp [countZerosFast.go, countZeros, ih]`, then `split <;> omega`.',
        ],
        checks: [
          'Lean accepted the lab with no holes. I recorded all five audit reports before and after my repairs.',
          'No audit line lists anything beyond `propext`, `Classical.choice` and `Quot.sound`.',
          'I found the faults in deliverables 3 and 4 by reading, before I looked at the hints.',
          'I proved that the fast implementation in deliverable 5 equals the definition it replaces.',
        ],
        notes: [
          { label: 'The audit, before', placeholder: 'Paste the five #print axioms lines from the file as you received it.' },
          { label: 'How I found each fault', placeholder: 'One line for each deliverable: what was wrong, and what told you.' },
          { label: 'The audit, after', placeholder: 'Paste the five lines again when you have finished.' },
        ],
      }],
    },
    {
      id: 'ai-written-proofs',
      category: part,
      title: 'Proofs written by an AI',
      summary: 'A proof is hard to write and easy to check, which makes it a good job to hand to a machine. Your part is the one Lean cannot do: deciding what was asked, and confirming that it is what was answered.',
      minutes: 35,
      topics: ['Who checks what', 'Acceptance theorems', 'Four bad answers', 'Reading a diff', 'Working with an assistant'],
      sections: [
        {
          title: 'You review the question. Lean reviews the answer',
          body: [
            'Code written by an AI assistant has to be reviewed by someone who could have written it, because nothing else stands between a plausible mistake and production. A proof is different. If Lean accepts it, it is a proof, whoever or whatever produced it and however odd it looks. An assistant can try fifty approaches, and the forty-nine that fail cost you nothing.',
            'That moves the human work. Lesson 14 listed what the kernel does not check: whether the statement is the one you wanted, what the definitions mean, and what was assumed. An assistant under pressure to make a file compile can get any of those wrong, and unlike a wrong proof, a wrong statement compiles.',
            { table: { head: ['Question', 'Who answers it'], rows: [
              ['Is this proof correct?', 'Lean.'],
              ['Does the theorem say what I asked for?', 'You, once, by writing the statement. Lean, every time after, by comparing.'],
              ['Do the definitions mean what I think?', 'You, by reading them.'],
              ['What does it rest on?', '`#print axioms`.'],
            ] } },
          ],
        },
        {
          title: 'Write the request so that it can be checked',
          body: [
            'Put what you are asking for in one place, as definitions and a named statement. This part you write, or read word by word.',
            { code: evensRequest, name: 'The request' },
            'An answer is accepted by a theorem whose statement is the request and whose proof is the submitted theorem. Here is an honest answer, in a namespace of its own, and its acceptance.',
            { code: lean`${honestAnswer}

theorem accepted : Request :=
  Honest.evens_append

#print axioms accepted`, name: 'Lean example', leanBefore: evensRequest },
            { text: lean`'accepted' depends on axioms: [propext]` },
            'Two checks, both mechanical. The acceptance theorem compiles, so the answer states exactly what was requested. The axiom list is standard, so nothing was assumed. You did not have to read the proof.',
          ],
        },
        {
          title: 'Four answers that compile and are wrong',
          body: [
            'Each candidate theorem compiles on its own. The examples below also test the candidate against the original `Request` or inspect its axioms. Check each one and find the line that exposes the problem.',
            '**An extra hypothesis.** The theorem is proved only for a case where it is easy.',
            { code: lean`namespace Narrowed

theorem evens_append (xs ys : List Nat) (h : xs = []) : evens (xs ++ ys) = evens xs ++ evens ys := by
  subst h
  rfl

end Narrowed

example : Request :=
  Narrowed.evens_append`, leanBefore: evensRequest, expectError: true },
            { text: lean`Type mismatch
  Narrowed.evens_append
has type
  ∀ (xs ys : List Nat), xs = [] → evens (xs ++ ys) = evens xs ++ evens ys
but is expected to have type
  Request` },
            '**The same words about a different function.** The answer defines its own `evens`, which does nothing, and proves the theorem about that. The statement reads the same, character for character.',
            { code: lean`namespace Redefined

def evens (xs : List Nat) : List Nat :=
  xs

theorem evens_append (xs ys : List Nat) : evens (xs ++ ys) = evens xs ++ evens ys := by
  rfl

end Redefined

example : Request :=
  Redefined.evens_append`, leanBefore: evensRequest, expectError: true },
            { text: lean`Type mismatch
  Redefined.evens_append
has type
  ∀ (xs ys : List Nat), Redefined.evens (xs ++ ys) = Redefined.evens xs ++ Redefined.evens ys
but is expected to have type
  Request` },
            'The acceptance theorem is not fooled, because `Request` refers to your `evens` and not to a name.',
            '**A weaker claim under a similar name.** A theorem called `evens_append_length` that bounds a length is true, and useful, and not what was asked. It fails acceptance in the same way.',
            '**The right statement, resting on an assumption.** This one passes the acceptance theorem.',
            { code: lean`namespace Assumed

axiom evens_step (x : Nat) (xs ys : List Nat) :
    evens (x :: (xs ++ ys)) = evens (x :: xs) ++ evens ys

theorem evens_append (xs ys : List Nat) : evens (xs ++ ys) = evens xs ++ evens ys := by
  cases xs with
  | nil => rfl
  | cons x rest => exact evens_step x rest ys

end Assumed

theorem accepted_too_soon : Request :=
  Assumed.evens_append

#print axioms accepted_too_soon`, leanBefore: evensRequest },
            { text: lean`'accepted_too_soon' depends on axioms: [Assumed.evens_step]` },
            'The hard step was declared true and given a name that sounds like a lemma. The statement is exactly right, and only the axiom list shows that nothing was proved. This is why acceptance takes two checks and not one.',
          ],
        },
        {
          title: 'Signals worth reading',
          body: [
            'Beyond the two checks, a few things in an assistant’s output deserve your attention even when everything compiles.',
            { list: [
              '**A change outside a proof.** If a definition or a theorem statement changed, the question changed. Compare every line outside the proof with the original request.',
              '**New trust.** A new `axiom`, `sorry`, `native_decide`, `implemented_by`, `partial` or `unsafe` is a request to trust something. Each one needs a reason.',
              '**An unused hypothesis.** Lean warns when a hypothesis is never used. That means the theorem could have been stated without it.',
            ] },
            { code: lean`theorem evens_append_short (xs ys : List Nat) (h : xs.length < 100) :
    evens (xs ++ ys) = evens xs ++ evens ys :=
  Honest.evens_append xs ys`, leanBefore: [evensRequest, honestAnswer].join('\n\n') },
            { text: 'Variable name `h` is not explicitly referenced.' },
            'In the lab, keep the definitions and requests in place. Replace only the hole in the acceptance theorem. That way the answer has to fit the question you actually asked.',
            { compare: 'In a Python review you read the diff and ask whether the code is right. Here you read a much smaller diff, the lines outside the proofs, and ask whether the question is still the one you posed. The proofs can be long, strange and machine-written, and you may skip them. It is an unusual feeling at first.' },
          ],
        },
        {
          title: 'Working with an assistant',
          body: [
            'The lab includes three answers you can inspect here. If you ask an assistant for a new proof, use the same review process.',
            { steps: [
              'Give it the request and tell it not to change the statement or the definitions.',
              'Paste only the proposed proof into the workspace and press **Check**. Read any error on the line where it occurred. A guessed library theorem often fails because its name does not exist.',
              'When it is stuck, ask for the goal it cannot close, and then for the lemma that would close it. That is the method from lesson 6, and it works for assistants as it does for people.',
              'Ask for small theorems with names. A hundred-line proof that breaks is hard to repair. Ten lemmas are easy.',
              'Verify that Lean accepts your original statement. Inspect the `#print axioms` line for the accepted proof.',
            ] },
            'You do not need to understand every step of a proof you accept. You do need to understand every word of the statement and of the definitions under it. Read a proof anyway when you will have to maintain it, when it is slow, or when you want to learn how it was done.',
            'This changes which skills from this course matter most. Finding a proof by hand is becoming a smaller part of the work. Writing a statement that means what you intend, and auditing what comes back, are becoming most of it. Lessons 8 and 14 were about exactly that.',
          ],
        },
      ],
      takeaways: [
        'Lean checks the proof. You are responsible for the statement, the definitions and what is assumed.',
        'Write the request as a named statement, and accept an answer with a theorem of that type.',
        'The acceptance theorem catches a changed statement or a changed definition. `#print axioms` catches an assumption.',
        'Review every line of a change that is not inside a proof.',
        'You may skip a proof. You may not skip the statement.',
      ],
      quiz: [
        {
          q: 'An assistant gives you a proof that Lean accepts. What is still yours to check?',
          options: [
            { t: 'That the theorem is the one you asked for, stated with the definitions you intended, and what it assumes.', ok: true, why: 'The kernel has confirmed that the proof establishes the statement. Whether it is the right statement is outside its job.' },
            { t: 'Each step of the proof, in case the kernel missed something.', why: 'A proof the kernel accepts is correct. Reading it adds no safety.' },
            { t: 'Nothing. A checked proof needs no review.', why: 'A checked proof of the wrong statement is still the wrong statement.' },
          ],
        },
        {
          q: 'Why does the acceptance theorem reject this answer?',
          code: lean`Type mismatch
  Narrowed.evens_append
has type
  ∀ (xs ys : List Nat), xs = [] → evens (xs ++ ys) = evens xs ++ evens ys
but is expected to have type
  Request`,
          options: [
            { t: 'The answer has an extra hypothesis, `xs = []`, so it proves less than was asked.', ok: true, why: 'It holds only for an empty first list. `Request` is about every list.' },
            { t: 'The answer uses a different name for the theorem.', why: 'Names are irrelevant. The types differ.' },
            { t: 'The proof inside the answer is wrong.', why: 'The proof is fine for what it claims. The claim is too narrow.' },
          ],
        },
        {
          q: 'The second bad answer has a statement that reads exactly like the request. How was it different?',
          options: [
            { t: 'It defined its own `evens` and proved the theorem about that function.', ok: true, why: 'The mismatch message shows `Redefined.evens`. The request refers to your definition, not to the short name.' },
            { t: 'It proved the theorem only for short lists.', why: 'That was the first bad answer. This one has no extra hypothesis.' },
            { t: 'It used an axiom.', why: 'That was a different answer, and it passed the acceptance theorem.' },
          ],
        },
        {
          q: '`theorem accepted_too_soon : Request := Assumed.evens_append` compiles. Why should the answer still be rejected?',
          options: [
            { t: '`#print axioms` shows that it depends on `Assumed.evens_step`, which was declared and never proved.', ok: true, why: 'The statement is right and the hard step was assumed. Only the axiom list reveals it.' },
            { t: 'An acceptance theorem should be proved with tactics.', why: 'How the acceptance theorem is written does not matter. What the answer rests on does.' },
            { t: 'The answer used `cases` where it should have used `induction`.', why: 'Any proof the kernel accepts is fine. The objection is to the axiom.' },
          ],
        },
        {
          q: 'Lean warns that a hypothesis `h` is not referenced. What does that suggest about the theorem?',
          options: [
            { t: 'It is true without `h`, so it has been stated more narrowly than necessary.', ok: true, why: 'A hypothesis that the proof never uses restricts the theorem and buys nothing.' },
            { t: 'The proof is incomplete.', why: 'The proof is complete. It simply did not need the hypothesis.' },
            { t: 'The hypothesis is false.', why: 'Nothing is known about whether it holds. Only that it was not used.' },
          ],
        },
        {
          kind: 'multi',
          q: 'Everything compiles. Which changes in an assistant’s work still need your review?',
          options: [
            { t: 'A changed definition that the statement mentions.', ok: true, why: 'The statement now means something else.' },
            { t: 'A changed theorem statement.', ok: true, why: 'That is the question itself.' },
            { t: 'A new `axiom`.', ok: true, why: 'It is an assumption, whatever it is called.' },
            { t: 'A different tactic inside a proof.', why: 'Lean checks proofs. How one is found is not your concern.' },
          ],
        },
        {
          q: 'Do you need to read an accepted proof line by line?',
          options: [
            { t: 'Not for correctness. You do need to read the statement, the definitions and the axiom list.', ok: true, why: 'Correctness of the proof is the kernel’s job. The rest is yours.' },
            { t: 'Yes, always, because machine-written proofs are unreliable.', why: 'An unreliable author is exactly what the kernel protects you from.' },
            { t: 'No, and the statement need not be read either if the names are sensible.', why: 'A name is only a name. Lesson 14 had a definition called `AllPositive` that held of every list.' },
          ],
        },
      ],
      challenges: [{
        id: 'lab-15-acceptance', kind: 'lab', level: 'core', title: 'Accept or reject three answers',
        prompt: [
          'The file holds three requests and an assistant’s answer to each. All three answers compile. Each request has an acceptance theorem with a hole.',
          { code: lean`theorem accepted1 : Request1 :=
  sorry` },
          'For each request, try the submitted theorem in the hole. Use the theorem name alone after `:=` and `exact` followed by the name after `:= by`. Press **Check**. If the answer fits, inspect its `#print axioms` line at the end of the lab. If it fails either test, write your own proof.',
          'Prove the final request and audit it in the same way. Open **All messages** to compare the four reports. Keep the statements and definitions unchanged.',
        ],
        hints: [
          'Try `exact Answer2.total_append` in the second hole. It fits. Read the report on `#print axioms accepted2`. What is `Answer2.total_step`?',
          'One answer is sound, one rests on an axiom, and one has a hypothesis that was not in the request. The two you reject are proofs you have written before, in lessons 6 and 8.',
          'For the last theorem, induct on `xs`. In the second case `simp [slowRev, total]` leaves a goal about `total (slowRev rest ++ [x])`, and `accepted2 (slowRev rest) [x]` says what that is.',
        ],
        checks: [
          'Lean accepted the lab with no holes. I inspected all four audit reports.',
          'No audit line lists anything beyond `propext`, `Classical.choice` and `Quot.sound`.',
          'I can say why I accepted or rejected each of the three answers.',
          'For the last request, I checked that the statement and definitions were unchanged before I accepted a proof.',
        ],
        notes: [
          { label: 'Three verdicts', placeholder: 'For each answer: accepted or rejected, and the one observation that decided it.' },
          { label: 'The last request', placeholder: 'How did you use accepted2? Which assumptions does the final proof depend on?' },
        ],
      }],
    },
    {
      id: 'proof-to-running-code',
      category: part,
      title: 'From proof to running code',
      summary: 'Run a sorter with a proved core. Test its input and output on 121 short lists, then make a mistake the sorting theorems cannot catch.',
      minutes: 35,
      topics: ['main and IO', '#eval', 'The verified core', 'Differential testing', 'What comes next'],
      sections: [
        {
          title: 'A program with a proved core',
          body: [
            'Suppose a user gives your program the strings `"30"`, `"4"` and `"17"`. You want it to print `4 17 30`. Lesson 8 proved that `insertionSort` puts a list of natural numbers in order and preserves the count of each number. Which parts of this job are still yours?',
            'Start at the edges. Turn the strings into numbers, then turn a list of numbers back into one line of text.',
            { code: lean`${parseNumbers}

${render}`, name: 'Text in and out' },
            '`String.toNat?` gives `some n` for a string of digits. `mapM` applies it to each string and gives `none` if any one fails. On the way out, `toString` turns each number into text and `intercalate` puts a space between adjacent strings.',
            'Put the pieces together. `Option.map` applies the function to the list inside `some`. A failed parse stays `none`.',
            { code: sortText, name: 'The sorter', leanBefore: sortDefinitions },
            'All three functions are pure. The only action left for `main` is to print a message and return a status.',
            { code: main, name: 'The entry point', leanBefore: sortPipeline },
          ],
        },
        {
          title: 'Two messages from one line',
          body: [
            'This example includes the sorter and `main` from above. Press **Check** and inspect each call. Try changing the input strings. In the lab you will write your own `parseNumbers` and `render` and run the same two calls.',
            { code: lean`#eval main ["30", "4", "17"]
#eval main ["30", "x", "17"]`, name: 'Try both paths', leanBefore: [sortPipeline, main].join('\n\n') },
            'On the first line you get two messages. One is the text printed by `IO.println`. The other is the value returned by `main`, where zero means success.',
            { text: '4 17 30' },
            { text: '0' },
            'The second call has an invalid input. The program explains the problem and returns 1.',
            { text: 'Expected natural numbers' },
            { text: '1' },
            { tip: 'A return value of `1` here is part of the example. Lean can accept a lab that correctly reports invalid input. The workspace gives the verdict on your code separately.' },
          ],
        },
        {
          title: 'Where the proof ends',
          body: [
            { table: { head: ['Part', 'What we know'], rows: [
              ['`insertionSort`', 'For every list the output is in order and has the same number of copies of each element.'],
              ['`parseNumbers`, `render` and `sortText`', 'We have tests for particular inputs.'],
              ['`main`', 'We have seen two calls and their statuses.'],
              ['The compiler, the runtime and the machine', 'We trust them to run the definitions correctly.'],
            ] } },
            'If the parser loses a number, `insertionSort` will still sort the list it receives perfectly. If `render` drops a repeated number, the proof about the sort still holds. Even a proof about the length of the sorted list will miss both mistakes.',
            'You could extend the proof. For instance, this theorem covers every one-element list.',
            { code: lean`theorem render_single (n : Nat) : render [n] = toString n := by
  simp [render]`, name: 'A first property of render', leanBefore: render },
            'A one-element list has no repeated numbers. What would you need to test next?',
          ],
        },
        {
          title: 'Compare two ways to get the answer',
          body: [
            'Run two implementations on the same inputs and look for disagreements. This is **differential testing**. In Python, a reference answer for a list of natural numbers might look like this.',
            { code: `def expected(xs):
    return " ".join(str(x) for x in sorted(xs))`, lang: 'python', name: 'Python comparison' },
            'The lab makes the comparison entirely in Lean. On one side it sends the numbers as strings through `sortText`. On the other it sorts the original numbers with the library’s `mergeSort` and constructs the expected text independently of our `render`.',
            { code: agrees, name: 'Compare the results', leanBefore: sortPipeline },
            'Which inputs should we try? Start with the empty list, then put `0`, `2` or `10` in front of every list from the previous step. Keeping the empty list each time gives every length up to the limit. Repetitions are allowed. Using `2` and `10` also catches mistakes that put text in alphabetical order.',
            { code: lean`def samples : Nat → List (List Nat)
  | 0 => [[]]
  | n + 1 =>
    [] :: (samples n).flatMap fun xs => [0, 2, 10].map fun x => x :: xs

#eval (samples 4).length
#eval (samples 4).find? fun xs => !agrees xs
#guard (samples 4).all agrees`, name: 'Search for a disagreement', leanBefore: [sortPipeline, agrees].join('\n\n') },
            'The first line of output counts the lists, `1 + 3 + 9 + 27 + 81`. The second gives the first counterexample, or `none` if all the answers agree. The guard makes any disagreement an error.',
            { text: '121' },
            { text: 'none' },
            'This tests parsing, sorting and formatting on those inputs. It leaves other numbers, longer lists and invalid inputs open, and never calls `main`. You can apply the idea across languages too. A proved Lean model can supply expected results for a Python or Rust implementation.',
            { link: 'https://lean-lang.org/use-cases/cedar/', label: 'Lean · how Cedar is verified' },
          ],
        },
        {
          title: 'Where this goes next',
          body: [
            'You can now write a program in Lean, say what correct means for it, prove it by induction or with an invariant, reason about machine integers, audit a proof you did not write, and run the result. The next steps depend on what you want to verify.',
            '**Real Rust code.** A tool called Aeneas translates Rust into Lean, so that a theorem is about the code that `cargo` builds and not about a model of it. It works because Rust’s ownership rules rule out the shared mutable state that makes other languages hard to reason about. What it produces will look familiar: `do` blocks whose steps can fail, as in lesson 11, over fixed-width integers, as in lesson 13, with loops that need the invariants of lessons 6 and 12. That is the subject of the course planned to follow this one.',
            { link: 'https://github.com/AeneasVerif/aeneas', label: 'Aeneas · verifying Rust programs in Lean' },
            '**More Lean.** Two free books go deeper than this course in each direction. The reference manual covers the loop verifier in full.',
            { link: 'https://lean-lang.org/functional_programming_in_lean/', label: 'Functional Programming in Lean · the language, for programmers' },
            { link: 'https://lean-lang.org/theorem_proving_in_lean4/', label: 'Theorem Proving in Lean 4 · the logic and the tactics' },
            { link: 'https://lean-lang.org/doc/tutorials/4.35.0/vcgen/', label: 'Lean tutorial · verifying imperative programs with vcgen' },
            '**Other tools.** Lean is one family of several. Dafny and Verus have you annotate code with contracts and let a solver find the proofs, with less control and less effort. TLA+ checks designs of concurrent and distributed systems before any code exists. The ideas you have learned, specification, invariant, counterexample and trusted base, are the same in all of them.',
            'This course left out a great deal: type classes, the standard library’s data structures, mathematics in Mathlib, writing your own tactics, and concurrency. None of it changes the habit that matters most, which you already have. Before you believe that something is proved, ask what exactly was stated, about which definitions, resting on what.',
          ],
        },
      ],
      takeaways: [
        'Keep as much logic as you can in pure functions. A small `IO` layer can handle printing and return a status.',
        '`#eval main` can produce both a printed message and a return value. Inspect the line to read both.',
        'State exactly which parts the theorems cover and which parts are tested or trusted.',
        'Differential testing compares two implementations on the same inputs. A disagreement gives you a case to investigate.',
        'Ask what was stated, about which definitions, resting on what.',
      ],
      quiz: [
        {
          q: 'Which part of the sorter does the lab prove correct for every list of natural numbers?',
          options: [
            { t: '`insertionSort`. The lab tests the text handling on examples.', ok: true, why: 'The sorting theorems are about a function from lists to lists. Text handling is outside them.' },
            { t: 'The whole program, because it is written in Lean.', why: 'A language does not prove anything. Only the functions that have theorems are covered.' },
            { t: 'Nothing, because proofs are erased at run time.', why: 'Lean checks the proofs before erasing them.' },
          ],
        },
        {
          progressKey: 'main-status',
          q: 'On the line `#eval main ["30", "x", "17"]`, what does the `1` mean?',
          options: [
            { t: 'The program rejected one of the input strings.', ok: true, why: '`"x"` fails to parse. The `none` branch prints an explanation and returns 1.' },
            { t: 'Lean found one error in the proof.', why: 'The value comes from the program’s `return`. Lean reports proof errors separately.' },
            { t: 'The program sorted only the first number.', why: 'If any argument fails to parse, `mapM` gives `none` and the sort is skipped entirely.' },
          ],
        },
        {
          q: 'Suppose `parseNumbers` had a bug that dropped the last argument. Would `insertionSort_sorted` and `count_insertionSort` catch it?',
          options: [
            { t: 'No. The list would already be wrong when the sort started.', ok: true, why: 'The differential test catches this because it gives `mergeSort` the original numbers, before any parsing.' },
            { t: 'Yes, because the output would have fewer elements than the input.', why: 'The theorems compare the output of the sort with its own input list, which has already lost the element.' },
            { t: 'Yes, because the file would no longer compile.', why: 'A wrong parser is a perfectly valid program.' },
          ],
        },
        {
          q: 'What does the differential test add to what the theorems already give?',
          options: [
            { t: 'Evidence about parsing and formatting on the 121 lists tried.', ok: true, why: 'The comparison goes through `sortText`, so a missing number can show up even when the sort is correct.' },
            { t: 'A proof that the program is correct for every input.', why: 'A test is evidence about the inputs it ran. It proves nothing about the rest.' },
            { t: 'Nothing. It repeats what was proved.', why: 'The sorting proofs say nothing about parsing or formatting.' },
          ],
        },
        {
          q: 'How can Lean help with code that stays in Python?',
          options: [
            { t: 'Write the logic as a model in Lean, prove properties of the model, and compare the Python against it on random inputs.', ok: true, why: 'The proofs are about the model, and testing links the model to the real code.' },
            { t: 'Lean can check Python source files directly.', why: 'It cannot. Python has no precise definition for Lean to reason from.' },
            { t: 'It cannot help at all.', why: 'A proved model is a much stronger oracle than a hand-written list of test cases.' },
          ],
        },
        {
          q: 'Before you believe that something has been proved, what should you ask?',
          options: [
            { t: 'What exactly was stated, about which definitions, resting on what.', ok: true, why: 'Those three questions cover every fault from lesson 14.' },
            { t: 'How long the proof is.', why: 'Length says nothing. A one-line proof by `grind` and a hundred-line one are equally checked.' },
            { t: 'Who wrote the proof.', why: 'The kernel does not care, and neither should you. The statement is what needs an owner.' },
          ],
        },
      ],
      challenges: [{
        id: 'lab-16-running-code', progressKey: 'lab-16-differential', kind: 'lab', level: 'core', title: 'Catch a bug beyond the sorting proof',
        prompt: [
          'Fill in `parseNumbers` and `render`. Press **Check** and put the cursor on each `#eval main` line. Try two inputs of your own, one with a word among the numbers. Record what the program prints and returns.',
          'Prove both length theorems. Then inspect the last two `#eval` lines. How many lists did the test try? Did any answers differ?',
          'Temporarily change `xs.map toString` to `xs.eraseDups.map toString` inside `render`. Press **Check**. Find the first disagreement on the `find?` line. Why did the three tests just below `render` miss it? Restore the function and check again.',
        ],
        hints: [
          '`parseNumbers` is `args.mapM String.toNat?`, and `render` is `" ".intercalate (xs.map toString)`.',
          'Both theorems are inductions on `xs`. For `length_insertSorted`, the second case is `grind [insertSorted]`. For `length_insertionSort`, it is `simp [insertionSort, length_insertSorted, ih]`.',
          'Look at the input inside `some`. Run `main` on the same numbers as strings. Which number disappeared from the printed result, and when?',
        ],
        checks: [
          'Lean accepted the restored lab with no holes. I proved that sorting preserves length.',
          'I inspected the message and status from `main` for valid and invalid inputs.',
          'All 121 comparisons passed with the correct `render`.',
          'I broke `render`, found a counterexample and repaired it.',
        ],
        notes: [
          { label: 'The comparison', placeholder: 'Record both calls and their statuses. What was the first failing list when you changed render, and what output did you expect?' },
          { label: 'What is proved, tested and trusted', placeholder: 'In your own words, for your sorter: one line each for what is proved, what is only tested, and what is trusted.' },
        ],
      }],
    },
  );
})();
