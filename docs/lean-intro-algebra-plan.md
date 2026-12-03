# Plan: Algebra / Field Manual, an introduction to algebra with Lean

Content plan and syllabus for a course that teaches algebra from arithmetic to the quadratic formula, with Lean 4 and Mathlib as the workbook. Every lesson moves through **compute, explain, prove**: run examples and look for a pattern, say why it holds in ordinary language, then complete a Lean proof that it holds for every input the claim covers. The plan follows the `create-course` skill (`.claude/skills/create-course/SKILL.md`) as far as its step 1: the brief and the outline.

**Status, 2026-12-03.** All eight parts are published, from the first workbook calculation to the independent quadratic capstone in lesson 44. [Open the course](https://lean-intro-algebra.courses.bitshield.dev/). The six-lesson pilot, which reached derivatives too early, is preserved in [the pilot archive](held/lean-maths-pilot/).

Contents: [Decisions](#1-decisions) · [Brief](#2-brief) · [What was tested](#3-what-was-tested-before-planning) · [Teaching approach](#4-teaching-approach) · [Running threads](#5-running-threads) · [Syllabus at a glance](#6-syllabus-at-a-glance) · [Lesson plans](#7-lesson-plans) · [Delivery](#8-delivery) · [Sources](#9-sources) · [Risks](#10-risks) · [Out of scope](#11-out-of-scope-for-this-course) · [Later courses](#12-later-courses) · [Appendix: the first plan's later lessons](#appendix-the-first-plans-later-lessons)

## 1. Decisions

| # | Decision | Recommendation | Status |
| --- | --- | --- | --- |
| 1 | Where learners practise | **A local install, the same way as `lean-intro`.** The course is in lab mode. Lesson 1 installs elan and VS Code with the Lean 4 extension and creates one Mathlib project; each lab is a file the learner downloads into it and checks with `lake lean`. The cost is about 10.8 GB of disk and a download of a few minutes (section 3), and lesson 1 says so before the learner starts. The same project serves the later courses, which keep the same pin | **Confirmed 2026-12-01** |
| 2 | Size and scope | **One course now: an introduction to algebra, 44 short lessons in 8 parts, built and released a part at a time.** It starts at exact arithmetic and ends at the quadratic formula. It contains no limits and no derivatives. The rest of the first plan's material moves to later courses (section 12), which are outlined and not built | **Changed 2026-12-02** after the pilot review. The first plan was 30 lessons to calculus |
| 3 | Relationship to `lean-intro` | **Stands alone.** No Lean is assumed. `lean-intro` proves programs correct with core Lean; this course proves mathematics with Mathlib's tactics. Neither is a prerequisite for the other. Sidebar links run both ways | Stands at the recommendation |
| 4 | Id and brand | **`lean-intro-algebra`**, brand "Algebra / Field Manual", catalog title "Introduction to Algebra with Lean". The id is the folder, the Worker and `https://lean-intro-algebra.courses.bitshield.dev`, and is hard to change after a deploy. It follows the library's other first courses (`c-intro`, `rust-intro`, `lean-intro`). The later course is to be `lean-advanced-algebra`, "Advanced Algebra / Field Manual" (section 12) | **Confirmed 2026-12-02**, and renamed that day from `lean-maths`, which was never deployed |
| 5 | Lean dialect | **Standard Mathlib tactics only, and no course library.** Every lab is one file whose only import is Mathlib, so it runs in any Mathlib project. This differs from Macbeth's book, which has tactics of its own and needs an appendix on moving to mainstream Lean | Stands at the recommendation |
| 6 | Typeset mathematics | **In the engine.** Built on 2026-12-01 as `engine/math/`: `$…$` in prose and a `{ math }` block, bundled so pages still open from disk | Done |
| 7 | Versions | **Lean 4.36.0 with Mathlib `v4.36.0`**, the toolchain `lean-intro` already pins, so one elan toolchain serves both. The pin moves only on purpose (section 8) | Stands at the recommendation |
| 8 | Spelling | **"maths"** in prose and "mathematics" in titles, with the house `-ize` endings. Lesson ids avoid the word | Stands at the recommendation |
| 9 | Pace | **One mathematical idea a lesson, and at most one new proof command.** Allow 20 to 25 minutes for a lesson’s reading and questions, or 30 for the capstone. Each lesson has 5 questions and a lab of about 7 exercises. The course teaches 17 proof commands in 44 lessons, where the pilot taught 12 in 5, and 29 of the 44 lessons introduce none. Labs begin with work from the previous lesson, except for setup and the final independent investigation. The rules are in section 4 | **From the review of 2026-12-02.** This applies to the maths courses only; the other courses keep their density |

## 2. Brief

| Item | Value |
| --- | --- |
| Id | `lean-intro-algebra`: folder `courses/lean-intro-algebra/`, Worker `lean-intro-algebra` |
| Audience | Experienced programmers who know Python and want to learn or relearn algebra properly. They can read a function definition and a type annotation. They have not used Lean or any proof assistant |
| Prerequisites | Arithmetic with fractions and negative numbers. No proofs, no Lean. The course does not assume `lean-intro` |
| Subject | Algebra as a first course teaches it: kinds of number, expressions and identities, linear equations, inequalities, division and fractions, powers and roots, functions and lines, and quadratics. Each is something the learner computes, explains and proves |
| Angle | Lean is the workbook, not the subject. A lesson starts from something the learner can run and ends with a theorem Lean has checked. The mathematics and the Lean never get harder in the same lesson |
| Versions | Lean 4.36.0, Mathlib `v4.36.0` |
| Mode | Lab mode: reading and questions in the page, the workbook in a local Lean project with Mathlib, edited in VS Code |
| Size | 44 lessons in 8 parts, 220 questions and 44 labs holding 294 exercises. About 17 hours of reading and questions, and roughly as long again in the labs |
| Presentation | Brand "Algebra / Field Manual", subtitle "An introduction, with Lean as the workbook", version tag "Lean 4 · Mathlib", lab tab "Lean workbook", `compare` callouts headed "Coming from Python", finished note "Course complete", sidebar links both ways with `lean-intro` |
| Storage key | `lean-intro-algebra-v1` |

## 3. What was tested before planning

The subsections dated 2026-12-01 are from the first plan and are kept whole. Their rows on sums, exponentials, trigonometry, derivatives, limits, integrals and analysis now belong to the later courses of section 12. The last subsection was run for this plan.

### Run on this machine, 2026-12-01

Lean 4.36.0 (the toolchain installed for `lean-intro`) in a scratch project outside the repository that required Mathlib at tag `v4.36.0`. Seven files holding about 280 commands were run with `lake env lean`. The scratch build has been deleted; the files are kept in the session's scratch folder until it is cleared.

**The sample lesson from the discussion runs unchanged.** `#eval [averageSlope 3 1, averageSlope 3 (1 / 10), averageSlope 3 (1 / 100)]` prints `[7, 61 / 10, 601 / 100]`, and `ring` proves `(x + h)^2 - x^2 = h * (2 * x + h)` over ℝ.

**What the local route costs.**

| Measured | Result |
| --- | --- |
| `lake update` for a new project (clone Mathlib, download and unpack the prebuilt cache) | 79 s on this connection; 9,117 cache files |
| Disk for the project's `.lake` | 7.3 GB, of which Mathlib is 6.9 GB |
| Disk for the Lean toolchain | 3.0 GB |
| Download cache left in `~/.cache/mathlib` | 457 MB |
| Total for a learner who installs locally | About 10.8 GB |
| First `lean` run of a file that imports Mathlib | 37 s |
| Later runs: a file that only says `import Mathlib` | 6.9 s |
| Later runs: `import Mathlib.Tactic` and one `ring` | 3.9 s |
| Later runs: files of 23 to 59 commands | 11 to 35 s |

**What Lean does with the material of each part.** Every row was run. "Fails" rows are the ones a lesson can teach from.

| Stage | Input | Result |
| --- | --- | --- |
| Numbers | `#eval (1/3 + 1/6 : ℚ)` | `1 / 2`. Rationals are exact |
| | `#eval 0.1 + 0.2` | `0.300000`. Floats round, and the display hides it |
| | `#eval 7 / 2`, `#eval 3 - 5`, `#eval (-7 : ℤ) / 2` | `3`, `0`, `-4`. Natural-number division and subtraction truncate, and `-7 / 2` in ℤ is `-4`, not `-3` |
| | `#eval (1 : ℚ) / 0` | `0`. Division by zero is defined, and theorems carry the `≠ 0` |
| | `#eval (1/3 : ℝ)` | An error: it "depends on `Real.instDivInvMonoid`, which is noncomputable". Real numbers cannot be run |
| | `example : (2 : ℝ) + 2 = 5 := by norm_num` | Fails with `unsolved goals ⊢ False` |
| | `decide` and `rfl` on `(1/3 + 1/6 : ℚ) = 1/2` | Both fail. `norm_num` is the tool for numeric facts |
| Identities | `ring` on a false identity, `(a + b)^2 = a^2 + b^2` | Fails and leaves `a * b * 2 + a ^ 2 + b ^ 2 = a ^ 2 + b ^ 2`: the missing term is visible |
| | `plausible` on the same claim over ℚ | "Found a counter-example!" with `a := 1/2`, `b := 1` on this run. The search is random, so a lesson that quotes a run must fix the seed or say it is one run; settle which in Phase B |
| | `plausible` on a claim over ℝ | Cannot run: ℝ has no sample generator. Test over ℚ, prove over ℝ |
| | `ring` on a goal that needs a hypothesis | Fails. `rw [h]` first, then `ring` |
| Equations | `linarith` from `2*x + 3 = 11` to `x = 4`; a `calc` chain for the same; the `↔` with `constructor` and `intro` | All pass |
| | `linarith` from `x^2 = 4` to `x = 2` | Fails with "linarith failed to find a contradiction", as it should: the claim is false |
| Division | `((x + h)^2 - x^2) / h = 2*x + h` with `h ≠ 0` | `field_simp` then `ring` proves it |
| | The same without `h ≠ 0` | `field_simp` leaves it unsolved. In Lean the left side is 0 at `h = 0`, so the claim is false there for every x but 0 |
| Inequalities | `2*a*b ≤ a^2 + b^2` | Passes as a `calc` through `(a - b)^2 ≥ 0`, and with `nlinarith [sq_nonneg (a - b)]` |
| | `positivity` on `x^2 + 6*x + 10 > 0` | Fails. `nlinarith [sq_nonneg (x + 3)]` proves it, after completing the square |
| | `abs_add x y` | Unknown identifier. The triangle inequality is `abs_add_le`, and `exact?` finds it |
| Powers | `#eval (2 : ℚ)^(1/2)` | `1`, because `1/2` is 0 in ℕ |
| | `√4 = 2` by `norm_num`; `Real.sqrt (-1) = 0`; `√(x^2) = abs x` | All pass. The square root of a negative number is 0 |
| Quadratics | `x^2 - 5*x + 6 = 0 ↔ x = 2 ∨ x = 3` by `mul_eq_zero` and cases | Passes. `quadratic_eq_zero_iff` and `discrim` exist |
| Functions | `def f (x : ℝ) : ℝ := x^2 + 1` | Compiles. `def g (x : ℝ) : ℝ := 1 / x` needs `noncomputable` |
| | `#eval f 2` over ℝ | `Real.ofCauchy (sorry /- 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, ... -/)` |
| | `f 2 = 5` | `norm_num [f]` proves it; `rfl` fails; `simp [f]` stops at `2 ^ 2 + 1 = 5` |
| | Injective, surjective, strictly increasing and inverse for `2*x + 1`; `x^2` not injective | All pass in three to five lines |
| Sums | `#eval ∑ i ∈ Finset.range 101, i` | `5050` |
| | Closed forms for the sums of `i` and of `i^2` by induction | Both pass with `Finset.sum_range_succ`, `push_cast` and `ring` |
| Exp, log, trig | `Real.exp_add`, `Real.exp_log` (needs `0 < x`), `Real.log_mul` (needs both `≠ 0`) | Pass. `Real.log 0 = 0` and `Real.log (-1) = 0` also hold |
| | `(1 + 1/n)^n` for n = 1, 10, 100, 1000, in ℚ and shown as floats | `[2.000000, 2.593742, 2.704814, 2.716924]` |
| | `(sin x + cos x)^2 = 1 + sin (2*x)` | `linear_combination Real.sin_sq_add_cos_sq x` after one rewrite |
| | `Real.tan (π / 2) = 0` | Passes by `simp` |
| Derivatives | `HasDerivAt (fun x : ℝ => x^2) 6 3` from `hasDerivAt_pow` | Passes |
| | `deriv` by `simp` | Works for `x^2`, `sin (x^2)` and `sin x * exp x`. Makes no progress on `x^3 + 2*x` or `exp (3*x)` |
| | The rules as theorems: `.fun_add`, `.fun_mul`, `.const_mul`, `.exp`, `.sin`, then `convert … using 1` and `ring` | Pass for `x^3 + 2*x`, `x^2 * sin x`, `exp (3*x)` and `sin (x^2)` |
| | `.add` in place of `.fun_add`; `HasDerivAt.comp` used directly | Type mismatch: they state the rule for `f + g` and `f ∘ g`, not for `fun x => …` |
| | The derivative of `abs` at 0 | `deriv` returns 0 where no derivative exists |
| Limits | The average slope of `x^2` at 3 tends to 6 along `𝓝[≠] 0` | Passes in six lines with a helper lemma ("agreeing away from the point is enough") that was also proved |
| Integrals | `∫ x in (0:ℝ)..1, x^2 = 1/3` | `norm_num [integral_pow]` proves it. `simp [integral_pow]` stops at `2 + 1 = 3` |
| | `∫ x in (0:ℝ)..2, (3*x^2 + 1) = 10` through the fundamental theorem | Passes. `fun_prop` cannot prove the `IntervalIntegrable` side goal; `Continuous.intervalIntegrable (by fun_prop) _ _` can |
| | `∫ x in (0:ℝ)..π, sin x = 2`; the derivative of `fun u => ∫ x in 0..u, x^2` | Pass with `integral_sin` and `Continuous.deriv_integral` |
| | Left Riemann sums of `x^2` on [0, 1] in ℚ, n = 10, 100, 1000 | `[57/200, 6567/20000, 665667/2000000]`, which is 0.285, 0.32835, 0.332834 |
| Analysis | `1 / (n + 1)` tends to 0 from an ε–N definition | Passes in ten lines |
| | `abs (x^2 - 9) < ε` when `abs (x - 3) < min 1 (ε/7)` | Passes in thirteen lines |
| | The slope of `x^2` at 3 is 6, from an ε–δ definition with nothing borrowed | Passes with δ = ε |
| | Newton's method for √2 in ℚ, `newton^[n] 1` | `[1, 3/2, 17/12, 577/408, 665857/470832]` |

**What this says about writing the course.** The first drafts of those files were written from memory, as a lesson would be. Three lemma names did not exist (`abs_add`, `Real.sqrt_two_mul_self`, `tendsto_inverse_atTop_nhds_zero_nat`), Lean reported `push_neg` as deprecated in favour of `push Not`, and several proofs failed on the first try for the reasons in the table. So the rule `lean-intro` works by applies here with more force: no Lean reaches a lesson unless Lean accepted it (section 8).

### Read from primary sources by research agents, 2026-12-01

Not rerun here. Each is re-checked when the part that depends on it is built.

- **The web editor.** `live.lean-lang.org` runs lean4web. The Lean server runs on their machine, not in the browser. A link can preload code: `#code=` (plain, percent-encoded), `#codez=` (LZ-string, `compressToBase64` with the trailing `=` removed), `#url=` (a file the visitor's browser fetches, so its host needs CORS headers) and `#project=`. The project `mathlib-stable` is "Stable Release (v4.36.0 with mathlib, cslib)" and follows Lean's stable release, which moved on 2026-10-12 and 2026-11-16. Fixed versions exist only where the maintainers have added one (`mathlib-v4.28.0`). Its sandbox has no network.
- **Its limits.** The repository gives its scope as demonstrating code in talks and lectures and "doodling around with Lean before installing it"; larger projects are out of scope. No rate limit or policy on linking from courses is stated. The Lean FRO's terms forbid access by "any robot, spider, scraper or other automated means", and say the services are not intended for anyone under 18. There is no documented interface for another site to check code.
- **Other zero-install routes.** GitHub Codespaces needs a GitHub account and a 4-core machine with 16 GB for Mathlib; the free allowance is 120 core-hours a month, which is 30 hours at that size. Gitpod, which Macbeth's book uses, has been renamed and its old plan ended in October 2025.
- **Lean in the browser.** The lean4web maintainer wrote in October 2025 that a WebAssembly build of Lean with Mathlib would be infeasible. One experiment (QED64, 2026) runs Lean 4.36.0 with 2,462 of Mathlib's 8,712 modules, needs about 2.5 GB per tab and does not run in Safari.
- **Precedents.** Macbeth's *The Mechanics of Proof* pairs every proof in prose and in Lean and restricts itself to 21 tactics. Four are marked as its own and a fifth, `rel`, is a weakened form of Mathlib's `gcongr`. It assumes school algebra and uses no calculus. It is all rights reserved, and its repository is pinned to Lean 4.3.0 and was last changed in December 2024. The NUS calculus game is an unfinished prototype on lean4game with 11 derivative levels, four of them unwritten, and 3 written limit levels, hosted on the university's network only. Tao's Lean companion to *Analysis I* covers chapters 2 to 11 with `sorry` exercises and no solutions, on Lean 4.36.0. Nothing was found that teaches fractions, equations, inequalities, functions or trigonometry at pre-university level with Lean; the community's course list has no calculus or precalculus course.
- **Education research.** Optional Lean beside a first-year course had 18 of about 300 students still using it by week 3 (Iannone). Students who persist write more precise mathematics and show goals and sub-goals more clearly (Thoma and Iannone 2021). Tactic proofs transfer poorly to paper unless the course works at it (Massot 2024). Error messages are "generally not usable by students", and point-and-click interfaces invite clicking without thought (survey, 2025). Missing theorem names were a common blocker in a Zurich pilot (2025). Section 4 answers each of these.

### Not tested

- **The web editor in a browser**, before decision 1 settled on a local install. Its terms rule out an automated visit. This link opens the discussion's sample in the stable Mathlib project; it should show `[7, 61 / 10, 601 / 100]` and no errors: [open the sample in the Lean web editor](https://live.lean-lang.org/#project=mathlib-stable&code=import%20Mathlib%0A%0Adef%20averageSlope%20%28x%20h%20%3A%20%E2%84%9A%29%20%3A%20%E2%84%9A%20%3A%3D%0A%20%20%28%28x%20%2B%20h%29%5E2%20-%20x%5E2%29%20%2F%20h%0A%0A%23eval%20%5BaverageSlope%203%201%2C%20averageSlope%203%20%281%20%2F%2010%29%2C%20averageSlope%203%20%281%20%2F%20100%29%5D%0A%0Aexample%20%28x%20h%20%3A%20%E2%84%9D%29%20%3A%0A%20%20%20%20%28x%20%2B%20h%29%5E2%20-%20x%5E2%20%3D%20h%20*%20%282%20*%20x%20%2B%20h%29%20%3A%3D%20by%0A%20%20ring%0A). How long the editor takes to respond, and how it behaves on a phone, are unknown.
- **The `goals` figure** in section 8. Typeset mathematics and the `plot` figure were built on 2026-12-01; the pilot's lesson 3 shows goal states as text blocks instead.

### Found while building the pilot, 2026-12-01

- **Every lab and reading file starts with `module`, `public import Mathlib` and `public section`.** Without `module`, Lake warns on every check that Mathlib is designed for the module system, and for a file outside a library no setting turns that off. With a plain `import`, public statements cannot mention ℝ. Details in `courses/lean-intro-algebra/README.md`.
- **Learners check files with `lake lean`,** which applies the `[leanOptions]` that Lake's `math` template writes (Mathlib's style linters, `fun x ↦ …`), as VS Code does. `lake env lean` does not, and plain `lean` cannot find Mathlib. The checking project copies those options.

### Run on this machine for the re-plan, 2026-12-02

One file of 47 statements, run with `lake lean` in the course's own Mathlib project. Every one passed. They are the Lean that the new lessons of section 7 rely on and the pilot did not already contain.

| Lesson | Input | Result |
| --- | --- | --- |
| 16 | `2 * x + 1 = 2 * x + 3` as a hypothesis, goal `False` | `linarith` proves it: the equation has no solution |
| 20 | `c < 0` and `a < b` give `c * b < c * a` | `exact mul_lt_mul_of_neg_left h hc`. The positive case is `mul_lt_mul_of_pos_left` |
| 21 | From `1 < x ∧ x < 3` to `2 < 2 * x ∧ 2 * x < 6` | `obtain ⟨h1, h2⟩ := h`, `constructor`, then `linarith` twice |
| 23 | `2 * a * b ≤ a ^ 2 + b ^ 2` | `have h : 0 ≤ (a - b) ^ 2 := sq_nonneg (a - b)` and then `linarith`. No `nlinarith` is needed, so this course does not teach it |
| 23, 41 | `x ^ 2 - 4 * x + 5 ≥ 1` and `x ^ 2 - 4 * x + 3 ≥ -1` | The same two lines, with `(x - 2) ^ 2` |
| 24 to 26 | `x / x = 1` from `x ≠ 0`; `x ≠ 0` from `0 < x`; `1 / a + 1 / b = (a + b) / (a * b)`; `(x ^ 2 + x) / x = x + 1` | `exact div_self h`; `positivity` or `exact ne_of_gt h`; `field_simp` then `ring`; `field_simp` |
| 27 | From `6 / x = 3` and `x ≠ 0` to `x = 2` | `field_simp at e`, then `linarith` |
| 28, 29 | `x ^ m * x ^ n = x ^ (m + n)`; `x ^ 0 = 1`; `#eval (2 : ℚ) ^ (-1 : ℤ)`; `#eval (2 : ℚ) ^ (1 / 2)` | `rw [pow_add]`; `norm_num`; `1 / 2`; `1` |
| 30, 31 | `√(x ^ 2) = x` and `(√x) ^ 2 = x`, each from `0 ≤ x`; `√((-3) ^ 2) = 3`; `irrational_sqrt_two` | `Real.sqrt_sq`, `Real.sq_sqrt`; passes; the theorem exists and states `Irrational √2` |
| 35 | The rate of change of `m * x + c` between `a` and `b` is `m`, from `a ≠ b` | `unfold`, `have hne : b - a ≠ 0 := sub_ne_zero.mpr (Ne.symm h)`, `field_simp`, `ring` |
| 36 | From `y = 2 * x + 1` and `y = -x + 7` to `x = 2 ∧ y = 5` | `constructor`, then `linarith` twice |
| 38 | `x ^ 2 - 4 * x + 3 = 0 ↔ x = 1 ∨ x = 3` | Factor with `ring` inside a `calc`, `rw [mul_eq_zero] at e`, `rcases`, `left` and `right`, `linarith`. The converse is `rw` and `norm_num` in each case |
| 39 | `x ^ 2 = 4 ↔ x = 2 ∨ x = -2` | The same shape, through `(x - 2) * (x + 2) = 0` |
| 42, 43 | `x ^ 2 + 2 * x + 5 ≠ 0`; `quadratic_eq_zero_iff`; `discrim` | `intro h`, `sq_nonneg (x + 1)`, `linarith`. The formula needs `a ≠ 0` and a number `s` with `discrim a b c = s * s` |
| 44 | The rate of change of `x ^ 2 - 4 * x + 3` between `a` and `b` is `a + b - 4`, from `a ≠ b` | The same four lines as lesson 35 |

**Checked in the completed lesson sources:** `#eval (3 / 7 : ℚ) < 4 / 9` (lesson 19), an equation whose only candidate answer makes a denominator zero (lesson 27), and `quadratic_eq_zero_iff` applied to a particular quadratic (lesson 42).

## 4. Teaching approach

### The through-line

Mathematics is usually taught as rules to apply. This course teaches each rule as a claim with a reason, and uses a proof checker so the learner never has to take the reason on trust. Three things hold in every lesson:

1. **Compute first.** The lesson opens with something the learner runs: values of an expression, a table, both sides of a claim at five inputs. The pattern is seen before it is named.
2. **Explain in words.** The pattern is stated as a sentence and justified the way a textbook would, on paper, with the assumptions said aloud.
3. **Prove in Lean.** The same statement is written in Lean and proved. The Lean proof follows the paper one line for line, and Lean objects at exactly the step a careless argument skips.

The discussion's test still applies: the learner can explain the mathematics, change the example, and prove the new result. Each part ends with a lab that asks for exactly that, without help.

### The pace (decision 9)

The pilot review found the pilot too fast. These rules are the answer, and section 6 shows the syllabus keeps them.

- **One mathematical idea a lesson.** The title names it. If a lesson plan needs "and" to state its goal, it is two lessons.
- **At most one new proof command a lesson.** A pair counts as one where a single idea needs both, as `left` and `right` do for "or". 29 of the 44 lessons introduce none: they use what the learner has on new mathematics.
- **The mathematics and the Lean are never new together.** A lesson that introduces a proof command uses it on mathematics from an earlier lesson. A lesson with new mathematics uses commands the learner already has.
- **Short lessons.** 20 to 25 minutes of reading and questions (30 for lesson 44), four or five sections, 5 questions.
- **Practice before moving on.** A lab has about 7 exercises. After setup, the first one or two revisit the previous lesson, marked "again". The independent capstone opens with a new table. A new proof command is used in at least three exercises of its own lab and appears in the next lab too.
- **Nothing is borrowed from a later course.** No limits, no derivatives and no statement the learner cannot read in full. The one borrowed theorem is that √2 is irrational (lesson 31), which is stated in terms the course has taught.
- **A part ends with the learner working alone.** The last lab of each part is the whole cycle on an example the course has not worked.

### Principles every lesson keeps

- **Run on ℚ, prove on ℝ.** Rational arithmetic is exact and can be evaluated; real numbers cannot be run at all (section 3). So experiments use ℚ and theorems are about ℝ. `Float` is allowed for looking at square roots, and is never evidence.
- **Testing is not proof.** `plausible` plays the part Hypothesis plays in Python: it searches for a counterexample. The course uses it to kill false conjectures quickly and says each time that surviving it proves nothing.
- **Every step that needs an assumption says so.** Multiplying an inequality needs a sign. Dividing needs `≠ 0`. Taking a square root needs `0 ≤ x`. Lean refuses the step until the assumption is given, and the lesson makes that refusal the teaching moment.
- **Paper and Lean side by side.** Each proof is shown twice: as a chain of sentences, and as a `calc` block or tactic script with the same steps. This is Macbeth's method, and it is the mitigation the research gives for proofs that do not transfer to paper.
- **Automation closes steps; the learner chooses them.** `linarith`, `positivity` and `norm_num` finish a step once the right fact is on the table. Core exercises give the proof's skeleton and ask for the fact, so a proof cannot be found by trying tactics in turn.
- **Lean's messages are read, not feared.** A lesson that meets a new message quotes the real one, from the pinned version, and says what to do about it.
- **Conventions are named.** `3 - 5 = 0` in ℕ, `x / 0 = 0`, `(2 : ℚ) ^ (1 / 2) = 1`, `√(-1) = 0`. Each is introduced in the lesson where it first bites and added to a ledger the learner keeps (section 5).
- **Names are given, not memorized.** Every theorem a lab needs by name is given in the lab file with a sentence saying what it states.

### The Lean the course uses

Standard Mathlib only (decision 5). The order below is fixed, because a lab may not use a proof command before its lesson, and a check enforces it (section 8).

| Part | Lessons | Proof commands introduced | Other Lean introduced |
| --- | --- | --- | --- |
| 1 · Numbers and claims | 1 to 6 | `norm_num` (4) | `#eval` (1), `( … : ℚ)` (2), `#check`, ℕ, ℤ (3), `example`, `by`, `sorry` as a hole (4), ℝ (6) |
| 2 · Expressions and identities | 7 to 12 | `ring` (8), `plausible` (11) | `def` on ℚ, for running (7), `theorem` (8) |
| 3 · Linear equations | 13 to 18 | `rw` (13), `calc` (14), `linarith` (15), `constructor` and `intro` (17) | Hypotheses and the goal panel (13), `↔` (17) |
| 4 · Inequalities | 19 to 23 | `exact` (20), `obtain` (21), `positivity` (22), `have` (23) | `∧` (21) |
| 5 · Division and fractions | 24 to 27 | `field_simp` (26) | `≠` (24), `at h` (27) |
| 6 · Powers and roots | 28 to 31 | None | `√` (30) |
| 7 · Functions and lines | 32 to 36 | `unfold` (32) | `def` on ℝ, for proving (32) |
| 8 · Quadratics | 37 to 44 | `rcases` (37), `left` and `right` (38) | `∨` (37) |

Left for the later courses on purpose: `simp`, `nlinarith`, `gcongr`, `use`, `specialize`, `induction` and everything about quantifiers. Section 3 shows this course's inequalities need only `have` and `linarith`.

### How the work is evidenced

Lab mode has no grader in the page. Lean is the grader, and the page records what the learner saw.

- **The lab file.** One file per lesson, with `sorry` where the learner writes. It has four sections: Again (the lesson before), Compute (`#eval` lines to predict and then run), Prove (theorems with holes) and Stretch. A lab is finished when `lake lean LabNN.lean` prints the `#eval` results and no errors, and any `sorry` warning left is in the Stretch section. The stretch is optional in every lab.
- **Three shapes of hole**, which are the three levels. Warm-up: the proof is written and one justification is missing. Core: the skeleton is given and a step is missing. Stretch: the statement is given and nothing else.
- **Statements to repair.** Some exercises give a false statement. The learner finds a counterexample, adds the missing assumption and proves the repaired claim.
- **Checks to tick** are facts the learner observed: "Lean shows no errors above the Stretch line", "my table matches the one in the lesson", "`plausible` found a counterexample to exercise 4 before I repaired it".
- **Notes** hold the computed values, the finished proofs and a written explanation of two or three sentences. Earlier notes reappear in later labs: the table of the course's quadratic from lesson 7 comes back in lessons 33, 38 and 41.
- **Explanations have a rubric.** A collapsed block lists what a good explanation mentions, and one check asks the learner to compare.

### House rules for writing the lessons

- **Nothing claims what it doesn't show.** Write the Lean first, in the course's checked sources, and copy code, messages and outputs from there. A check compares the lesson with the sources.
- **A displayed formula that states a result names its theorem.** The typeset statement and the Lean statement are a pair, and a check confirms the theorem exists (section 8).
- **One notation per idea.** `x^2` in Lean, x² in prose. The lesson where a Lean spelling first differs from the paper one says so.
- **Callouts.** `compare` relates Lean to Python: `fractions.Fraction`, integer division, floats, `def`, Hypothesis. `pitfall` covers the mistakes people make, in the mathematics and in Lean. `aside` covers what is underneath: how ℝ is built, what `ring` normalizes to, functions without names. `native` covers VS Code, the goal panel and the terminal on the learner's machine.
- **A lesson says which earlier lesson it builds on**, in its first section, and what the next one adds, in its last.
- **Borrowed results are labelled.** This course has one (lesson 31).
- **No text or exercise is copied** from Macbeth's book, which is all rights reserved. The method is credited to her.
- **Ids are final once deployed.** Questions are appended, never inserted.

### What each lesson may assume

| By the start of | The learner has |
| --- | --- |
| Part 2, lesson 7 | A local Lean project with Mathlib, VS Code and the goal panel. `#eval` on ℕ, ℤ and ℚ, and what each does with subtraction and division. The difference between a result and a claim. `norm_num` on numeric facts, and what Lean says about a false one. ℝ as the type theorems are about |
| Part 3, lesson 13 | `def` on ℚ and tables of values. Statements about every real number. `ring`, expanding and factoring. `plausible`, and the three words evidence, counterexample and proof. The cycle done once without help |
| Part 4, lesson 19 | Hypotheses and the goal panel. `rw`, `calc`, `linarith`. Solving as a proof in two directions, and `↔`. Equations with one answer, none, or every number. Word problems |
| Part 5, lesson 24 | Order on the number line. When an inequality's sign turns round, and `exact` with a named theorem. `∧`, intervals and `obtain`. Squares are never negative, `positivity`, and `have` |
| Part 6, lesson 28 | Why dividing needs `≠ 0`, and four ways to show a number is not zero. `field_simp`. Equations with fractions, and an answer that does not work |
| Part 7, lesson 32 | The exponent laws, zero and negative exponents, square roots and their two assumptions, and why √2 is not a fraction |
| Part 8, lesson 37 | Functions on ℝ, `unfold`, graphs as statements, lines, the slope of a line proved for every interval, and two lines crossing |

## 5. Running threads

The course has no story the way the repair café runs through the Gherkin course. It has five threads that return, and each lesson plan says which it advances.

**One quadratic, $x^2 - 4x + 3$.** The course meets the same expression eight times, each time with one more tool, and the capstone repeats the journey on a new one.

| Lesson | What happens to it |
| --- | --- |
| 7 | Run as a rule on ℚ. The learner keeps its table |
| 10 | Factored: (x − 1)(x − 3) |
| 23 | Bounded below: it is never less than −1, from (x − 2)² ≥ 0 |
| 33 | Graphed. It crosses the axis at 1 and 3 and its lowest point is (2, −1) |
| 38 | Solved: it is 0 exactly when x = 1 or x = 3 |
| 40 | Written as (x − 2)² − 1, by a method |
| 41 | Its least value and its line of symmetry, proved |
| 44 | Its rate of change between a and b is a + b − 4, which depends on the interval. A line's does not. The question that opens the calculus course |

**Solving is proving, in two directions.** Lesson 14 proves "any solution is 4". Lesson 16 proves "4 is a solution", and meets equations with no solution and with every number as a solution. Lesson 17 joins them with `↔`. Lesson 27 shows an argument that produces an answer which does not work. Lessons 38 and 39 do both directions with two answers.

**The assumption a step needs.** Lesson 20: the sign of what you multiply an inequality by. Lesson 24: `≠ 0` to divide. Lesson 30: `0 ≤ x` under a square root. Lesson 35: `a ≠ b` for a rate of change. Lesson 42: `a ≠ 0` in the quadratic formula.

**The number ladder.** ℕ, ℤ, ℚ, ℝ, and `Float` standing beside them. Lesson 3 sets it up, lesson 6 adds ℝ with a promise, lesson 29 shows the exponent has a type too, and lesson 31 keeps the promise: ℚ has a gap where √2 is.

**The ledger of conventions.** A note the learner keeps and later labs show. Entries by lesson: 3 (ℕ subtraction and division, `x / 0`), 24 (`x / x` at 0), 29 (the type of an exponent, `0⁻¹`), 30 (`√` of a negative number).

## 6. Syllabus at a glance

"Min" is reading and questions. A lab takes 20 to 40 minutes more. Every lesson has 5 questions. "New proof command" is empty for the 29 lessons that introduce none. "Lab" is the number of exercises in the lesson's one lab.

| # | Id | Title | Min | New proof command | Lab |
| --- | --- | --- | --- | --- | --- |
| | | **Part 1 · Numbers and claims** | | | |
| 1 | `setup` | Set up the workbook | 25 |  | 4 |
| 2 | `exact-fractions` | A calculator that never rounds | 20 |  | 6 |
| 3 | `kinds-of-number` | A number has a type | 25 |  | 7 |
| 4 | `first-proof` | From a result to a claim | 20 | `norm_num` | 7 |
| 5 | `false-claims` | When the claim is false | 20 |  | 6 |
| 6 | `real-numbers` | The numbers the maths is about | 20 |  | 6 |
| | | **Part 2 · Expressions and identities** | | | |
| 7 | `expressions` | Letters, and rules you can run | 20 |  | 6 |
| 8 | `identities` | True for every number | 25 | `ring` | 7 |
| 9 | `expanding` | Expanding brackets | 25 |  | 8 |
| 10 | `factoring` | Factoring: expanding in reverse | 25 |  | 8 |
| 11 | `false-identities` | Tests are not proofs | 25 | `plausible` | 7 |
| 12 | `your-identity` | Your turn: find an identity | 25 |  | 6 |
| | | **Part 3 · Linear equations** | | | |
| 13 | `hypotheses` | Using what you are given | 20 | `rw` | 7 |
| 14 | `one-step-at-a-time` | An equation, one step at a time | 25 | `calc` | 6 |
| 15 | `linear-arithmetic` | Linear steps, all at once | 20 | `linarith` | 8 |
| 16 | `the-other-direction` | Checking the answer is half the proof | 20 |  | 7 |
| 17 | `if-and-only-if` | If and only if | 25 | `constructor`, `intro` | 6 |
| 18 | `word-problems` | From words to an equation | 25 |  | 6 |
| | | **Part 4 · Inequalities** | | | |
| 19 | `order` | Less than, on the number line | 20 |  | 7 |
| 20 | `sign-flips` | When the sign turns round | 25 | `exact` | 7 |
| 21 | `intervals` | Two conditions at once | 25 | `obtain` | 7 |
| 22 | `squares` | Squares are never negative | 20 | `positivity` | 7 |
| 23 | `bounds-from-squares` | An inequality from a square | 25 | `have` | 7 |
| | | **Part 5 · Division and fractions** | | | |
| 24 | `dividing` | The zero that hides | 25 |  | 7 |
| 25 | `nonzero` | Showing a number is not zero | 20 |  | 7 |
| 26 | `algebraic-fractions` | Fractions with letters | 25 | `field_simp` | 7 |
| 27 | `fraction-equations` | Equations with fractions | 25 |  | 6 |
| | | **Part 6 · Powers and roots** | | | |
| 28 | `exponent-laws` | Powers and their laws | 25 |  | 8 |
| 29 | `negative-exponents` | Zero and negative exponents | 25 |  | 7 |
| 30 | `square-roots` | Square roots | 25 |  | 7 |
| 31 | `irrational-numbers` | A number that is not a fraction | 20 |  | 5 |
| | | **Part 7 · Functions and lines** | | | |
| 32 | `functions` | Functions you can reason about | 25 | `unfold` | 7 |
| 33 | `graphs` | A graph is a table with every row | 20 |  | 6 |
| 34 | `lines` | Lines | 25 |  | 7 |
| 35 | `slope` | The slope of a line | 25 |  | 7 |
| 36 | `two-lines` | Where two lines cross | 25 |  | 7 |
| | | **Part 8 · Quadratics** | | | |
| 37 | `zero-products` | When a product is zero | 25 | `rcases` | 7 |
| 38 | `solving-by-factoring` | Solving by factoring | 25 | `left`, `right` | 7 |
| 39 | `two-answers` | When does x² = a have two answers? | 20 |  | 6 |
| 40 | `completing-the-square` | Completing the square | 25 |  | 7 |
| 41 | `least-value` | The least value of a quadratic | 20 |  | 6 |
| 42 | `quadratic-formula` | The quadratic formula | 25 |  | 6 |
| 43 | `how-many-solutions` | Two, one or none | 20 |  | 6 |
| 44 | `capstone` | One quadratic, the whole way | 30 |  | 8 |
| | | **Total: 44 lessons, 220 questions** | **1,025** | **17 commands** | **294** |

| Part | Lessons | Count | Minutes | Lab exercises |
| --- | --- | --- | --- | --- |
| Part 1 · Numbers and claims | 1 to 6 | 6 | 130 | 36 |
| Part 2 · Expressions and identities | 7 to 12 | 6 | 145 | 42 |
| Part 3 · Linear equations | 13 to 18 | 6 | 135 | 40 |
| Part 4 · Inequalities | 19 to 23 | 5 | 115 | 35 |
| Part 5 · Division and fractions | 24 to 27 | 4 | 95 | 27 |
| Part 6 · Powers and roots | 28 to 31 | 4 | 95 | 27 |
| Part 7 · Functions and lines | 32 to 36 | 5 | 120 | 34 |
| Part 8 · Quadratics | 37 to 44 | 8 | 190 | 53 |

**Why this order.** It is the order a first algebra course uses, with one change: the kinds of number come first, because Lean makes the learner choose one in the first line they type. Each part then needs only the parts before it. Identities come before equations, because solving an equation is a chain of identities and given facts. Inequalities come before division, because the usual way to show a number is not zero is to show it is positive. Division comes before lines, because a slope is a quotient. Lines come before quadratics, so that the course ends on its hardest and most complete result and the capstone can draw on every part.

**How this differs from the pilot.** The pilot's first four lessons covered what is now lessons 1 to 18 and part of Part 7. Its lessons 5 and 6, the slope of x² and x³, are not in this course at all.

| | The pilot | This plan |
| --- | --- | --- |
| Lessons from arithmetic to `↔` | 3 | 17 |
| Reading time for the same ground | 115 minutes | 385 minutes |
| Proof commands in those lessons | 8 | 8 |
| Most new proof commands in one lesson | 4 | 2, as a pair |
| First derivative | Lesson 5 | None in this course |

**The first release** is Parts 1 to 3: 18 lessons, 410 minutes of reading, 90 questions and 118 lab exercises.

## 7. Lesson plans

Every lesson has 5 questions. Lab levels: **w** warm-up, **c** core, **s** stretch. Lab exercise kinds: **E** evaluate and record, **P** prove, **R** repair a false statement, **X** explain in the notebook. "Again" exercises practise the lesson before. Lab ids are `lab-NN-` followed by the lesson id. "From the pilot" names the pilot lesson whose prose, Lean and figures the lesson starts from; a lesson without that line is new. Section 3 records the planning checks and the three examples verified in the completed lesson sources.

### Part 1 · Numbers and claims

Six lessons. The learner installs the workbook, uses it as an exact calculator, and learns the difference between a result and a claim. The pilot did this in one lesson.

#### 1. `setup` · Set up the workbook · 25 min

**Goal.** A working Lean project with Mathlib, and one line run in it.

1. How this manual works: three tabs, the workbook, and the cycle of compute, explain, prove
2. What you are about to install: its size and the time it takes, before any command
3. elan, then VS Code with the Lean 4 extension
4. One project for the whole course, made by one command
5. A first file: `#eval 2 + 2`, the result in the editor, and the same file checked in the terminal with `lake lean`

**Lean introduced.** `#eval`. **From the pilot.** Lesson 1, sections 1 and 2.
**Questions.** Where a result appears in the editor. Which command checks a file in the terminal. What the project's one large download is. What to do when `lake` is not found. What the three lines at the top of every lab file are for.
**Lab (4).** Install (w). Create the project (w). Run the first file in the editor and in the terminal (w, E). Record the versions and how long the download took (w, X).

#### 2. `exact-fractions` · A calculator that never rounds · 20 min

**Goal.** Compute with fractions exactly, and say which kind of number an expression uses.

1. `#eval (1/3 + 1/6 : ℚ)` prints `1 / 2`. The `( … : ℚ)` says which numbers are meant
2. The same sum in floating point: `0.1 + 0.2` prints `0.300000`, and what that display hides
3. Brackets, negative numbers and the order of operations, as Lean reads them
4. Predict, then run: the habit every lab's Compute section uses

**Lean introduced.** The annotation `( … : ℚ)`. **From the pilot.** Lesson 1, section 3. **Threads.** Number ladder.
**Questions.** What a sum of two fractions prints. Which of two lines is exact. Where the brackets go. What the annotation changes. Select all: true statements about `Float` and ℚ.
**Lab (6).** Again: run one line in the workbook (w, E). Four expressions to predict and then evaluate (w, E). One sentence on why ℚ and not `Float` (c, X).

#### 3. `kinds-of-number` · A number has a type · 25 min

**Goal.** Know what ℕ, ℤ and ℚ each do with subtraction and division.

1. Three kinds of number, and what each was invented to allow: counting, owing, sharing
2. A number with no annotation is a natural number: `7 / 2` is 3 and `3 - 5` is 0
3. In ℤ, `3 - 5` is −2, and `-7 / 2` is −4
4. `#check`: asking Lean which kind of number an expression is
5. Every operation gives an answer: `1 / 0` is 0. A convention, not a claim, and the first entry in the ledger

**Lean introduced.** `#check`, ℕ, ℤ. **From the pilot.** Lesson 1, sections 4 and 8. **Threads.** Number ladder, ledger.
**Questions.** What `#eval 7 / 2` prints. What `#eval 3 - 5` prints. Which type an unannotated number gets. The smallest type in which 3 − 5 is −2. What Lean says `1 / 0` is, and why that is not a contradiction.
**Lab (7).** Again: one fraction sum (w, E). The same expression in three types, twice (w, E). Choose the type that makes an expression come out right, twice (c, E). Start the ledger note (c, X). `-7 / 2` in Lean and `-7 // 2` in Python (s, E).

#### 4. `first-proof` · From a result to a claim · 20 min

**Goal.** Write a claim about numbers and have Lean accept its proof.

1. A result and a claim: `#eval` prints a value, `example : … = …` asserts something
2. `example : (1/3 + 1/6 : ℚ) = 1/2 := by norm_num`, read one symbol at a time
3. What Lean says when it accepts a proof: nothing
4. `sorry`: a hole, with a warning. How every lab uses it
5. What `norm_num` can prove: facts about particular numbers, with `=`, `<`, `≤` and `≠`

**Lean introduced.** `example`, `by`, `norm_num`, `sorry`. **From the pilot.** Lesson 1, section 6.
**Questions.** Which of four lines is a claim. What silence from Lean means. What `sorry` does. Select all: facts `norm_num` can prove. Where the type goes in a claim.
**Lab (7).** Again: two expressions across types (w, E). Four numeric facts (2 w, 2 c, P). One fact with `<` (s, P).

#### 5. `false-claims` · When the claim is false · 20 min

**Goal.** Recognize a claim Lean will not accept, and repair it.

1. `2 + 2 = 5`: the message "unsolved goals ⊢ False", and how to read it
2. No command proves a false claim. Why `decide` and `rfl` are not the tools here, in an `aside`
3. True in one type and false in another: `3 - 5 + 5 = 3` and `7 / 2 * 2 = 7`
4. Repairing a statement: change the claim or the type, then prove it

**Lean introduced.** None. **From the pilot.** Lesson 1, section 7.
**Questions.** What `⊢ False` tells you. Which of four claims is false. Why a claim false in ℕ is true in ℚ. What to check first when a proof fails. Select all: honest repairs of a false claim.
**Lab (6).** Again: two numeric facts (w, P). Three claims to judge, then prove or repair (c, R). A subtraction that is true in ℤ and false in ℕ (s, R).

#### 6. `real-numbers` · The numbers the maths is about · 20 min

**Goal.** Know why theorems are about ℝ and experiments are in ℚ.

1. The number line has points that are not fractions. A promise: lesson 31 shows one
2. `#eval (1/3 : ℝ)` fails with "noncomputable": a real number cannot be printed
3. Facts about real numbers can still be proved: the lesson 4 claim again, in ℝ
4. The course's rule: run on ℚ, prove on ℝ. `Float` is for looking, never for evidence
5. Part 1 in one paragraph, and what Part 2 adds: letters

**Lean introduced.** ℝ. **From the pilot.** Lesson 1, section 5. **Threads.** Number ladder.
**Questions.** Why `#eval` fails on a real number. Which type to compute in. Whether `norm_num` works on ℝ. What `Float` is good for. Put the four kinds of number in order.
**Lab (6).** Again: one repair (c, R). Three facts, each evaluated in ℚ and then proved in ℝ (w, c, E and P). The rule in the learner's own words (c, X). A claim that is true in ℝ and false in ℕ (s, R).

### Part 2 · Expressions and identities

Six lessons. Letters arrive, as rules a programmer can run. An identity is a claim that two rules agree on every number. The pilot did this in one lesson.

#### 7. `expressions` · Letters, and rules you can run · 20 min

**Goal.** Read an expression with a letter in it as a rule, and tabulate it.

1. A letter stands for a number not yet chosen. Substituting a value
2. A programmer already has this: `def cost (x : ℚ) : ℚ := 2 * x + 3`, and `#eval cost 4`
3. A table of values, and the table drawn as points
4. Two rules with the same table: `2 * (x + 3)` and `2 * x + 6`. Evidence, and not yet proof
5. The course's quadratic, `x^2 - 4*x + 3`, tabulated. Keep the table

**Lean introduced.** `def`, on ℚ, for running. **Figures.** `plot`: a table as points. **From the pilot.** Lesson 4, section 1. **Threads.** The quadratic.
**Questions.** The value of an expression at a number. What each part of a `def` is. Predict a row of a table. Whether two rules that agree on five inputs must agree everywhere. How Lean writes 2x.
**Lab (6).** Again: one fact proved in ℝ (w, P). Define and tabulate two rules (w, E). Find a rule that fits a table (c, E). The quadratic's table, kept as a note (c, E). Two different rules that agree at 0, 1 and 2 (s, E).

#### 8. `identities` · True for every number · 25 min

**Goal.** State a claim about every real number and prove it with `ring`.

1. A claim about every number: `example (a b : ℝ) : a + b = b + a`
2. The variables before the colon are "for every a and b"
3. `ring` proves an equation that follows from the laws of arithmetic. The laws by name: commutative, associative, distributive
4. `2 * (x + 3) = 2 * x + 6`: lesson 7's evidence becomes a theorem
5. `theorem` gives a proved claim a name

**Lean introduced.** `ring`, `theorem`. **From the pilot.** Lesson 2, sections 2 and 3.
**Questions.** Where "for every" is written in a Lean statement. Select all: which of five equations are identities. Which law a step uses. `norm_num` or `ring`: which for which claim. Read a theorem's name and statement.
**Lab (7).** Again: tabulate one rule (w, E). Five identities (2 w, 3 c, P). One with three variables (s, P).

#### 9. `expanding` · Expanding brackets · 25 min

**Goal.** Expand a product of two brackets, and explain why the expansion is right.

1. The distributive law, used once: a(b + c)
2. Used twice: (a + b)(c + d) has four products. The rectangle cut into four
3. (a + b)² = a² + 2ab + b²: numbers first, then the picture, the paper proof and the Lean proof. The cycle in full
4. (a − b)² and (a + b)(a − b)
5. Paper beside Lean: the paper proof has steps and `ring` has one. What you still owe on paper

**Lean introduced.** None. **Figures.** `plot`: the area model. **From the pilot.** Lesson 2, sections 1 and 4.
**Questions.** Expand a product. The missing middle term. The area of one rectangle in the picture. Which law a paper step used. The sign in (a − b)².
**Lab (8).** Again: one identity (w, P). A table for one identity (w, E). Four products: write the expansion, then prove it (2 w, 2 c, P). One paper proof explained (c, X). (a + b)³ (s, P).

#### 10. `factoring` · Factoring: expanding in reverse · 25 min

**Goal.** Write a sum as a product, and check the result.

1. Factoring undoes expanding. Why a product is worth having: lesson 37 needs one
2. A common factor: 6x + 9 = 3(2x + 3)
3. A difference of two squares: a² − b² = (a − b)(a + b), and 99 × 101 in your head
4. A quadratic as a product: x² − 4x + 3 = (x − 1)(x − 3). Two numbers with sum −4 and product 3
5. Lean checks a factorization in one `ring`. Finding it is the learner's job

**Lean introduced.** None. **Threads.** The quadratic.
**Questions.** Take out a common factor. Factor a difference of squares. Choose the pair of numbers. Which of four factorizations is wrong. What `ring` reports for a wrong guess.
**Lab (8).** Again: two expansions (w, P). Two common factors (w, P). One difference of squares (c, P). Two quadratics, where the learner supplies the factors (c, P). x⁴ − 1 (s, P).

#### 11. `false-identities` · Tests are not proofs · 25 min

**Goal.** Catch a false identity, and say why passing tests is not a proof.

1. A tempting claim: (a + b)² = a² + b². It even works when a is 0
2. `ring` fails, and the goal it leaves shows the missing 2ab
3. `plausible` searches for a counterexample. It runs on ℚ and not on ℝ
4. One counterexample settles a claim. A thousand passing tests settle nothing: lab 7's two rules agreed at three inputs
5. Three words for the rest of the course: evidence, counterexample, proof

**Lean introduced.** `plausible`. **From the pilot.** Lesson 2, sections 5, 6 and 8.
**Questions.** Predict what `plausible` reports. Tested on a thousand values: is it proved? What a leftover `ring` goal means. How many counterexamples a refutation needs. Why `plausible` is run on ℚ.
**Lab (7).** Again: two factorizations (w, P). Three claims to test, then prove or refute (c, P and R). Two false identities to repair and prove (c, R).

#### 12. `your-identity` · Your turn: find an identity · 25 min

**Goal.** Do the whole cycle without help: compute, conjecture, explain, prove.

1. The brief: the differences between consecutive squares, (n + 1)² − n²
2. From a table to a conjecture
3. Lean's objections as directions: what a leftover goal says about a wrong guess
4. What a good explanation mentions
5. What Part 3 adds: facts you are given

**Lean introduced.** None. **From the pilot.** Lesson 6, sections 1, 3 and 4, with a new example.
**Questions.** Put the steps of the cycle in order. What a leftover goal says about a wrong guess. Select all: what an explanation should mention. Which of four pieces of evidence is a proof. Predict the next row of the table.
**Lab (6).** The table (c, E). The conjecture, in words (c, X). The proof (c, P). The explanation, compared with the rubric (c, X). The same for consecutive cubes (c, E and P). The product of two consecutive odd numbers, plus one (s, P).

### Part 3 · Linear equations

Six lessons. Solving an equation is a proof in two directions. The pilot did this in one lesson that introduced six pieces of Lean; here each has its own.

#### 13. `hypotheses` · Using what you are given · 20 min

**Goal.** Use a given fact to prove a claim.

1. A fact you are given: "if x = 3 then 2x + 1 = 7", written with `(h : x = 3)`
2. The goal panel: what you have above the line, what you must show below it
3. `rw [h]` replaces x by 3 in the goal. Then `norm_num`
4. `ring` does not read hypotheses: it fails until `rw` has used the fact

**Lean introduced.** Hypotheses, `rw`. **From the pilot.** Lesson 3, section 2, and lesson 2, section 7.
**Questions.** Read a goal state. The goal after `rw [h]`. Why `ring` fails here. Which name is the hypothesis. What is above the line.
**Lab (7).** Again: one conjecture proved (c, P). Four facts from a given value (2 w, 2 c, P). One that needs `rw` and then `ring` (c, P). Two hypotheses (s, P).

#### 14. `one-step-at-a-time` · An equation, one step at a time · 25 min

**Goal.** Prove that any solution of 2x + 3 = 11 is 4, one line at a time.

1. What "solve 2x + 3 = 11" claims: any x that satisfies it is 4
2. On paper: subtract 3, divide by 2. Each line has a reason
3. `calc`: one step a line, each with its reason. The paper chain and the Lean chain match line for line
4. Stepping through the proof in the goal panel
5. When a step is wrong, the message points at its line

**Lean introduced.** `calc`. **From the pilot.** Lesson 3, sections 1 and 3. **Threads.** Solving is proving.
**Questions.** What "solve" claims. The reason for one `calc` step. Which line of a wrong chain fails. Put the paper steps in order. What `_` stands for.
**Lab (6).** Again: two facts by `rw` (w, P). Three equations as `calc`: one reason missing (w), one step missing (c), the whole chain (c). A wrong chain to repair (c, R).

#### 15. `linear-arithmetic` · Linear steps, all at once · 20 min

**Goal.** Use `linarith` for linear steps, and know what it cannot do.

1. `linarith` goes from the hypotheses to the goal by adding equations and scaling them
2. What "linear" means: no x², no x times y
3. `calc` or `linarith`: write the chain when the reader should see the steps
4. When it rightly fails: from x² = 4 it cannot prove x = 2, because that is false. Lesson 39 returns to it

**Lean introduced.** `linarith`. **From the pilot.** Lesson 3, sections 4 and 7.
**Questions.** Select all: linear facts. Why x² = 4 does not give x = 2. Which tool for which proof. What `linarith` is allowed to use. Predict: succeeds or fails.
**Lab (8).** Again: two `calc` chains (w, c, P). Five equations (2 w, 3 c, P). One false claim to diagnose and repair (c, R).

#### 16. `the-other-direction` · Checking the answer is half the proof · 20 min

**Goal.** Prove that the answer works, and meet equations with no answer and with every answer.

1. "Any solution is 4" does not say 4 is a solution. The other direction: if x = 4 then 2x + 3 = 11
2. Why both are needed: an argument can produce an answer that does not work. Lesson 27 has one
3. An equation with no solution: from 2x + 1 = 2x + 3, Lean proves `False`
4. An equation every number solves is an identity
5. Three outcomes: one answer, none, every number

**Lean introduced.** None. **Threads.** Solving is proving.
**Questions.** Which direction is "checking the answer". Sort three equations into the three outcomes. What proving `False` from a hypothesis means. Name the direction a given proof establishes. Select all: true statements about 2x + 3 = 11.
**Lab (7).** Again: one equation by `linarith` (w, P). Three answers checked (w, P). An equation with no solution (c, P). An equation that is an identity (c, P). ax = a: for which a is x = 1 the only answer? (s, X).

#### 17. `if-and-only-if` · If and only if · 25 min

**Goal.** State and prove both directions as one theorem.

1. Both directions in one statement: `2*x + 3 = 11 ↔ x = 4`
2. `constructor` splits it into two goals. `intro h` names what a direction assumes
3. The whole proof, with one bullet for each direction
4. Reading `↔` aloud, and a statement where only one direction is true: x = 2 and x² = 4
5. The equation's solutions are exactly: 4

**Lean introduced.** `↔`, `constructor`, `intro`. **From the pilot.** Lesson 3, section 5. **Threads.** Solving is proving.
**Questions.** What `constructor` produces for an `↔`. What `intro` does. Which goal is which direction. Read an `↔` aloud. Which of four `↔` statements is false.
**Lab (6).** Again: one answer checked, one equation solved (w, P). Three `↔` statements (w, c, c, P). A false `↔` to repair into the direction that holds (c, R).

#### 18. `word-problems` · From words to an equation · 25 min

**Goal.** Turn a problem in words into an equation, solve it, and judge the answer.

1. Choose the unknown, write the equation, and say what is being claimed
2. Solve it, and prove both directions
3. Does the answer make sense? A count has to be a whole number: an answer of 7/2 buses
4. Your turn: three problems, no skeletons
5. What Part 4 adds: less than

**Lean introduced.** None.
**Questions.** Choose the equation for a story. What the unknown stands for. Whether an answer is admissible. Which direction shows nothing else works. Put the steps in order.
**Lab (6).** Again: one `↔` (c, P). Three word problems: the equation, the proof and a sentence (c, P and X). A problem whose equation has an answer the story cannot accept (c, X). An explanation compared with the rubric (c, X).

### Part 4 · Inequalities

Five lessons. The first step that needs an assumption: the sign of what you multiply by.

#### 19. `order` · Less than, on the number line · 20 min

**Goal.** Compare numbers and solve a linear inequality.

1. Which is bigger, 3/7 or 4/9? Compute, then prove with `norm_num`
2. `<`, `≤`, `>` and `≥`, and the number line
3. Adding the same number to both sides keeps an inequality. `linarith` proves linear inequalities too
4. Solving 2x + 1 < 7: both directions, `↔ x < 3`
5. Chains: from a < b and b < c

**Lean introduced.** None. **Figures.** `plot`: a number line.
**Questions.** Compare two fractions. `≤` against `<`. Solve a linear inequality. What stays true after adding to both sides. Read a number line.
**Lab (7).** Again: one word problem (c, P). Two comparisons (w, P). Three linear inequalities (w, c, c, P). One `↔` (c, P).

#### 20. `sign-flips` · When the sign turns round · 25 min

**Goal.** Know what multiplying does to an inequality, and use a theorem by name.

1. Compute: multiply 2 < 5 by 3, and by −3
2. Why: on the number line, multiplying by −1 is a mirror
3. The rule is a theorem with a name. `exact` hands Lean a named theorem and the facts it needs
4. Solving −3x ≤ 6
5. The first step in the course that needs an assumption. There will be four more

**Lean introduced.** `exact`. **Threads.** The assumption a step needs.
**Questions.** The result of multiplying an inequality by a negative number. Which of two theorems applies. What `exact` does. Solve an inequality with a negative coefficient. The illegal step in a wrong solution.
**Lab (7).** Again: two linear inequalities (w, P). Three uses of the two theorems (w, c, c, P). A solution with the sign not turned, to repair (c, R). The rule for dividing (s, P).

#### 21. `intervals` · Two conditions at once · 25 min

**Goal.** Work with a number known to lie between two others.

1. `1 < x ∧ x < 3`: an interval, drawn on the number line
2. Proving an "and": `constructor`, as for `↔`
3. Using an "and": `obtain ⟨h1, h2⟩ := h` gives each half a name
4. From one interval to another: if 1 < x < 3 then 2 < 2x < 6

**Lean introduced.** `∧`, `obtain`. **Figures.** `plot`: a number line with a shaded interval.
**Questions.** Which numbers an interval contains. What `obtain` gives you. What `constructor` gives you here. The interval 2x lies in. Read `∧` aloud.
**Lab (7).** Again: one sign flip (c, P). Two "and" statements to prove (w, P). Two to use (c, P). Two intervals mapped to intervals (c, s, P).

#### 22. `squares` · Squares are never negative · 20 min

**Goal.** Know that x² ≥ 0 for every real x, and let Lean see it.

1. Compute: the squares of a negative number, zero and a positive number
2. Why: the sign rules, and lesson 20's mirror used twice
3. `sq_nonneg x` is the theorem. `positivity` finds such facts for itself
4. What `positivity` can see and what it cannot: x² + 1 > 0 yes, x² − 4x + 5 > 0 no, though it is true

**Lean introduced.** `positivity`.
**Questions.** The sign of a square. Which of four expressions `positivity` can handle. Why the sign rules give x² ≥ 0. What `sq_nonneg x` states. Whether x² > 0 for every x.
**Lab (7).** Again: one interval (c, P). Four positivity facts (2 w, 2 c, P). One that `positivity` cannot prove, noted for lesson 23 (c, X). x² + y² ≥ 0 (s, P).

#### 23. `bounds-from-squares` · An inequality from a square · 25 min

**Goal.** Prove an inequality by finding the square behind it.

1. `have`: state a fact in the middle of a proof, prove it, and then use it
2. 2ab ≤ a² + b², from (a − b)² ≥ 0. On paper, then in Lean
3. A lower bound: x² − 4x + 5 ≥ 1, through (x − 2)². What `positivity` could not see in lesson 22
4. The course's quadratic is never less than −1, and where it equals −1
5. Your turn: a bound with the square for the learner to find

**Lean introduced.** `have`. **Threads.** The quadratic.
**Questions.** What `have` adds to the goal panel. Which square proves a given bound. Where a bound is met exactly. Why `linarith` succeeds once the square is stated. Select all: expressions that are never negative.
**Lab (7).** Again: one positivity fact (w, P). 2ab ≤ a² + b² with the skeleton given (c, P). Two lower bounds with the square given (c, P). One with the square to find (c, P). An explanation (c, X). a² + b² ≥ 2a + 2b − 2 (s, P).

### Part 5 · Division and fractions

Four lessons. The second assumption: you may only divide by what is not zero.

#### 24. `dividing` · The zero that hides · 25 min

**Goal.** Know which step of an argument divides, and what it needs.

1. Compute x / x at 5 and at 0. In Lean the second is 0
2. `x / x = 1` needs `x ≠ 0`. The theorem is `div_self`, and Lean refuses the claim without the assumption
3. A "proof" that 1 = 2, and the line where Lean stops it
4. Lean's choice, `x / 0 = 0`: a function defined everywhere, with the care moved into the theorems. The same mathematics

**Lean introduced.** `≠`. **From the pilot.** Lesson 1, section 8, and the first plan's lesson 7. **Threads.** The assumption a step needs, ledger.
**Questions.** Which step of the 1 = 2 argument is illegal. What `x / x` is at 0 in Lean. Which hypothesis a cancellation needs. Why `x / 0 = 0` proves nothing false. What `div_self` asks for.
**Lab (7).** Again: one bound from a square (c, P). Two divisions with the hypothesis given (w, P). Three cancellations, each missing its hypothesis (c, R). The 1 = 2 file: mark the failing line and say why (c, X).

#### 25. `nonzero` · Showing a number is not zero · 20 min

**Goal.** Prove `≠ 0` in the four ways the rest of the course needs.

1. A particular number: `norm_num`
2. A positive number: `positivity`, or `ne_of_gt`
3. x² + 1 is never zero
4. A difference: `x - a ≠ 0` from `x ≠ a`, by `sub_ne_zero`
5. A product: `mul_ne_zero`

**Lean introduced.** None.
**Questions.** Select all: ways to prove `x ≠ 0`. Which way fits a given expression. Why x² + 1 ≠ 0. What `sub_ne_zero` connects. Whether a sum of nonzero numbers is nonzero.
**Lab (7).** Again: one cancellation to repair (c, R). Five facts, covering the four ways (2 w, 3 c, P). A sum of two nonzero numbers that is zero (s, R).

#### 26. `algebraic-fractions` · Fractions with letters · 25 min

**Goal.** Add and simplify fractions that contain letters, and say where the result holds.

1. Adding two fractions with numbers: a common denominator
2. With letters: 1/a + 1/b = (a + b)/(ab), which needs both a and b nonzero
3. `field_simp` clears denominators, using the `≠ 0` facts it can see. Then `ring`
4. Cancelling: (x² + x)/x = x + 1 needs x ≠ 0
5. What `field_simp` leaves when a hypothesis is missing

**Lean introduced.** `field_simp`. **From the pilot.** Lesson 5, section 3.
**Questions.** The common denominator. Which hypotheses a sum needs. What `field_simp` leaves when one is missing. Where a simplified expression differs from the original. The order: `field_simp`, then what?
**Lab (7).** Again: two `≠ 0` facts (w, P). Two fraction sums (w, c, P). Two simplifications (c, P). One with its hypothesis missing (c, R).

#### 27. `fraction-equations` · Equations with fractions · 25 min

**Goal.** Solve an equation with the unknown in a denominator, and catch an answer that does not work.

1. 6/x = 3: clear the denominator in the hypothesis, with `field_simp at h`
2. Both directions, with x ≠ 0 stated
3. An answer that does not work: an equation whose only candidate makes a denominator zero. Lesson 16's warning, kept
4. Your turn: two equations, one with a candidate to reject

**Lean introduced.** `at h`. **Threads.** Solving is proving, the assumption a step needs.
**Questions.** What `at h` changes. Which candidate answer must be rejected. Why checking the answer is not optional here. The hypothesis the equation needs. Put the steps in order.
**Lab (6).** Again: one fraction sum (c, P). Two equations with fractions, both directions (c, P). One whose candidate fails: prove there is no solution (c, P). An explanation of where the extra answer came from (c, X). An equation with two fractions (s, P).

### Part 6 · Powers and roots

Four lessons with no new proof commands. The third assumption: a square root needs a number that is not negative.

#### 28. `exponent-laws` · Powers and their laws · 25 min

**Goal.** Use the three exponent laws, and avoid the two common mistakes.

1. A power is repeated multiplication. Compute some
2. x^m · x^n = x^(m+n): count the factors. `ring` for particular exponents, `pow_add` for every m and n
3. (x^m)^n = x^(mn) and (xy)^n = x^n y^n: `pow_mul`, `mul_pow`
4. Two false laws, each refuted with `plausible`: (a + b)^n and x^m + x^n
5. The exponent here is a natural number

**Lean introduced.** None.
**Questions.** Simplify a product of powers. A power of a power. Which of four "laws" is false. Why the count of factors gives m + n. The type of the exponent.
**Lab (8).** Again: one equation with a fraction (c, P). A table of powers (w, E). Four laws applied (2 w, 2 c, P). Two false laws to refute (c, R).

#### 29. `negative-exponents` · Zero and negative exponents · 25 min

**Goal.** Say what x⁰ and x⁻¹ are and why, and know that an exponent has a type.

1. A pattern: 8, 4, 2, 1, 1/2. Each step divides by 2
2. So x⁰ is 1 and x⁻¹ is 1/x: the laws force it
3. The exponent has a type too: `(2 : ℚ) ^ (1 / 2)` is 1, because `1 / 2` is 0 in ℕ
4. Negative exponents and zero: the laws need x ≠ 0, and Lean's `0⁻¹` is 0

**Lean introduced.** None. **Threads.** Number ladder, ledger.
**Questions.** The next term of the pattern. The value of x⁰. Why `(2 : ℚ) ^ (1 / 2)` is 1. What x⁻² is as a fraction. Which law needs x ≠ 0.
**Lab (7).** Again: one exponent law (w, P). Two evaluations with integer exponents (w, E). Two facts about negative exponents (c, P). One ledger entry (c, X). One law with its hypothesis missing (s, R).

#### 30. `square-roots` · Square roots · 25 min

**Goal.** Know what √x is, and which two facts about it need x not to be negative.

1. The question backwards: which number squared gives 9? Two do, and √ means the one that is not negative
2. A square root cannot be run. Look with `Float`, prove with `norm_num`: `√4 = 2`
3. (√x)² = x needs 0 ≤ x. √(x²) = x needs 0 ≤ x, and −3 shows why
4. `√(-1) = 0` in Lean. The rule that follows: read the hypotheses of the theorem you apply

**Lean introduced.** `√`. **Threads.** The assumption a step needs, ledger.
**Questions.** The value of √9. What √(x²) is at x = −3. Which hypothesis `Real.sq_sqrt` asks for. What Lean says √(−1) is. Whether a `Float` result is evidence.
**Lab (7).** Again: one evaluation with an exponent (w, E). Two square roots of particular numbers (w, P). Two uses of the theorems (c, P). One claim missing 0 ≤ x (c, R). A ledger entry (c, X).

#### 31. `irrational-numbers` · A number that is not a fraction · 20 min

**Goal.** See why no fraction squares to 2, and what that says about ℚ and ℝ.

1. Hunting for a fraction whose square is 2: 1, 3/2, 17/12, 577/408. The squares get close and never arrive
2. Why they never arrive: the argument on paper
3. Mathlib has the theorem: `irrational_sqrt_two`. Borrowed, and labelled as borrowed
4. So ℚ has gaps and ℝ does not. Lesson 6's promise kept

**Lean introduced.** None. **Threads.** Number ladder.
**Questions.** The next fraction in the hunt. Whether its square is 2. What "irrational" says. Which step of the paper argument uses "lowest terms". Why this is the reason for ℝ.
**Lab (5).** Again: one square root fact (w, P). Four steps of the hunt and their squares, as one exercise (c, E). The theorem read with `#check` and written in words (c, X). The explanation (c, X). The hunt for √3 (s, E).

### Part 7 · Functions and lines

Five lessons. The rules of lesson 7 become objects to prove things about. The fourth assumption: a rate of change needs two different inputs.

#### 32. `functions` · Functions you can reason about · 25 min

**Goal.** Prove facts about every value a function takes.

1. A function is a rule with a name. You have used `def` on ℚ since lesson 7
2. Two copies: one on ℚ to run, one on ℝ to reason about
3. Proving one value: `norm_num [f]`
4. Something true of every input: `unfold f`, and then the tools you have. f(−x) = f(x), and f(x) ≥ 1
5. In an `aside`: functions without names, and "noncomputable"

**Lean introduced.** `unfold`. **From the pilot.** Lesson 4, sections 2 to 6.
**Questions.** Why two copies. What `unfold` changes in the goal. Which of four claims is about every input. Evaluate a function. What `norm_num [f]` is told.
**Lab (7).** Again: one step of a hunt (w, E). Two values proved (w, P). Two symmetries (c, P). A lower bound (c, P). f(x + 1) − f(x) (s, P).

#### 33. `graphs` · A graph is a table with every row · 20 min

**Goal.** Read a graph as a set of statements, each of which can be proved.

1. From a table to points to a curve
2. A point is on the graph: the statement `f a = b`
3. Where a graph crosses the axes: f(0), and the solutions of f(x) = 0
4. The course's quadratic, drawn: it crosses at 1 and 3, lesson 10's factors, and its lowest point is (2, −1), lesson 23's bound
5. What a picture suggests and what it cannot prove

**Lean introduced.** None. **Figures.** `plot`: the quadratic with its marked points. **Threads.** The quadratic.
**Questions.** Read a value off a graph. Which statement says a point is on the graph. Where a graph crosses the vertical axis. What the crossings at 1 and 3 correspond to. Whether a picture is a proof.
**Lab (6).** Again: one value of a function (w, P). Four points: on the graph or not, each proved or refuted (c, P and R). One paragraph tying the picture to lessons 10 and 23 (c, X).

#### 34. `lines` · Lines · 25 min

**Goal.** Read m and c off a line, and find the line through two points.

1. y = mx + c: a table whose rows go up by the same amount
2. c is the value at 0. m is the change for one step
3. The line through two points: find m and c, and prove both points are on it
4. Is a third point on the line? Prove it or refute it
5. Parallel lines have the same m

**Lean introduced.** None. **Figures.** `plot`: a line with a slider for m.
**Questions.** Read c from a table. Read m from a table. The line through two given points. Whether a point is on a line. Which lines are parallel.
**Lab (7).** Again: one point on a graph (w, P). Two tables: find the rule (w, E). Two lines through pairs of points (c, P). A third point, twice (c, P and R).

#### 35. `slope` · The slope of a line · 25 min

**Goal.** Prove that a line's rate of change is the same over every interval.

1. The rate of change between two inputs: the change in output over the change in input. Compute it for one line over four intervals
2. It is always m. Why, on paper
3. Prove it for every a and b that differ: lesson 25's `sub_ne_zero`, then `field_simp` and `ring`
4. Why a and b must differ: at a = b the formula gives 0 in Lean, and nothing on paper
5. A rate has units: "per"

**Lean introduced.** None. **Figures.** `plot`: a line with two movable points. **From the pilot.** Lesson 4, section 7, and lesson 5, section 3. **Threads.** The assumption a step needs.
**Questions.** A rate of change from two rows of a table. Which step uses a ≠ b. What Lean gives at a = b. The units of a rate. Whether the rate depends on the interval, for a line.
**Lab (7).** Again: one line through two points (c, P). Rates over four intervals, as one exercise (w, E). The theorem for two particular lines (c, P). The same without the hypothesis: find where it fails (c, R). The general theorem, for every m and c (c, P). Three sentences on why a ≠ b is needed (c, X).

#### 36. `two-lines` · Where two lines cross · 25 min

**Goal.** Solve two equations in two unknowns, and see the three things that can happen.

1. Two lines in one picture. The crossing point satisfies both equations
2. Substitution, and the answer as an "and": `x = 2 ∧ y = 5`
3. Elimination: on paper as two steps, in Lean as `linarith`
4. Parallel lines: no solution. The same line twice: every point
5. Your turn: a word problem with two unknowns

**Lean introduced.** None. **Figures.** `plot`: two lines with their crossing marked. **From the pilot.** Lesson 3, section 6.
**Questions.** Read a crossing point. Which pair of equations has no solution. What the "and" in the answer says. One elimination step. The three outcomes, matched to pictures.
**Lab (7).** Again: one rate of change (w, E). Three systems (w, c, c, P). A pair with no solution (c, P). A word problem (c, P and X). An explanation compared with the rubric (c, X).

### Part 8 · Quadratics

Eight lessons. Everything before is used here, on equations with two answers. The pilot's plan gave quadratics one lesson.

#### 37. `zero-products` · When a product is zero · 25 min

**Goal.** Use the fact that a product is zero only when a factor is.

1. Compute products. When is the result 0?
2. ab = 0 exactly when a = 0 or b = 0: `mul_eq_zero`, and the word "or", written `∨`
3. Using an "or": two cases. `rcases h with h1 | h2`
4. If (x − 1)(x − 3) = 0 then x is positive: each case in turn
5. Why zero is special: ab = 6 tells you almost nothing

**Lean introduced.** `∨`, `rcases`.
**Questions.** When a product is zero. What `rcases` produces. How many goals an "or" hypothesis gives. Why ab = 6 does not split. Read `∨` aloud.
**Lab (7).** Again: one system (c, P). Two products evaluated (w, E). Three proofs by cases (w, c, c, P). One false claim about ab = 6 (c, R).

#### 38. `solving-by-factoring` · Solving by factoring · 25 min

**Goal.** Solve a quadratic equation by factoring, in both directions.

1. x² − 4x + 3 = 0: factor it (lesson 10), then use the zero product (lesson 37)
2. Proving an "or": `left` and `right` choose which side
3. The whole `↔`: any solution is 1 or 3, and both work
4. On the graph: lesson 33's crossings, now proved

**Lean introduced.** `left`, `right`. **Threads.** The quadratic, solving is proving.
**Questions.** The solutions of a factored equation. What `left` commits you to. Which direction uses `rcases` and which uses `left`. The factors of a given quadratic. How the solutions appear on the graph.
**Lab (7).** Again: one proof by cases (c, P). Two "or" statements to prove (w, P). The course's quadratic, forwards (c, P), backwards (c, P) and as an `↔` (c, P). A second quadratic (c, P).

#### 39. `two-answers` · When does x² = a have two answers? · 20 min

**Goal.** Solve x² = a, and know why squaring cannot be undone.

1. x² = 4: x is 2 or −2. Lesson 15's failure, explained
2. The proof, through a difference of two squares
3. x² = 0 has one answer, and x² = −1 has none
4. Squaring both sides loses information: x = 2 gives x² = 4, and not the other way
5. (x − 2)² = 1, solved

**Lean introduced.** None. **Threads.** Solving is proving.
**Questions.** The solutions of x² = 9. Why `linarith` failed in lesson 15. How many solutions x² = −1 has. Which direction of "x = 2 and x² = 4" holds. The solutions of (x − 2)² = 1.
**Lab (6).** Again: one quadratic by factoring (c, P). x² = 9 as an `↔` (c, P). x² = −1 has no solution (c, P). A wrong "proof" that squares both sides (c, R). (x − 2)² = 1 (c, P). x² = x (s, P).

#### 40. `completing-the-square` · Completing the square · 25 min

**Goal.** Rewrite any quadratic as a square plus a number.

1. Not every quadratic factors with whole numbers: x² − 4x + 1
2. x² − 4x + 3 = (x − 2)² − 1: halve the middle number. The area picture again, with a corner missing
3. The identity is one `ring`. Finding it is the learner's job
4. Solving with it: (x − 2)² = 1 is lesson 39. For x² − 4x + 1 the answers are 2 ± √3

**Lean introduced.** None. **Figures.** `plot`: the area model with the missing corner. **Threads.** The quadratic.
**Questions.** The number to halve. Complete a given square. The constant left over. Which lesson solves the completed form. Whether every quadratic can be completed.
**Lab (7).** Again: one equation x² = a (c, P). Four squares to complete and prove (2 w, 2 c, P). One equation solved through its completed square (c, P). A quadratic with a leading 2 (s, P).

#### 41. `least-value` · The least value of a quadratic · 20 min

**Goal.** Find a quadratic's least value and where it happens.

1. From the completed square: x² − 4x + 3 ≥ −1, with equality at x = 2. Lesson 23's bound, now with a method
2. The mirror line: f(2 + t) = f(2 − t), proved
3. The graph with a slider for the constant term
4. A quadratic that opens downwards has a greatest value

**Lean introduced.** None. **Figures.** `plot`: a parabola with a slider. **Threads.** The quadratic.
**Questions.** The least value from a completed square. Where it happens. What the mirror line is. What changing the constant term does to the graph. Least or greatest, from the sign of the x² term.
**Lab (6).** Again: one square completed (w, P). Two least values (c, P). One symmetry (c, P). One greatest value (c, P). An explanation tying lessons 23, 33 and 40 together (c, X).

#### 42. `quadratic-formula` · The quadratic formula · 25 min

**Goal.** Know where the formula comes from, and what its two conditions ask for.

1. Complete the square on ax² + bx + c, on paper. The formula appears
2. The formula as a theorem: `quadratic_eq_zero_iff`, read aloud
3. Its two conditions: a ≠ 0, and a number whose square is b² − 4ac
4. Used on two quadratics, one of them the course's
5. Why a ≠ 0: without it there is no quadratic

**Lean introduced.** None. **Threads.** The assumption a step needs.
**Questions.** Which step of the derivation divides. What the theorem's two conditions are. The value of b² − 4ac for a given quadratic. The solutions from the formula. What the equation is when a = 0.
**Lab (6).** Again: one least value (c, P). b² − 4ac for three quadratics, as one exercise (w, E). Two quadratics solved with the theorem (c, P). One checked against lesson 38's factoring (c, X). The derivation's first two steps as identities (s, P).

#### 43. `how-many-solutions` · Two, one or none · 20 min

**Goal.** Tell from b² − 4ac how many solutions a quadratic has, and prove there are none.

1. Three quadratics, three graphs, three values of b² − 4ac
2. None: x² + 2x + 5 is never zero. A completed square and `sq_nonneg`
3. One: x² − 4x + 4 = 0 exactly when x = 2
4. Two: the formula, again

**Lean introduced.** None. **Figures.** `plot`: three parabolas.
**Questions.** The number of solutions from b² − 4ac. Which graph matches which value. Why a completed square shows there is no solution. The one solution of a perfect square. Select all: quadratics with no real solution.
**Lab (6).** Again: one use of the formula (c, P). Sort four quadratics, as one exercise (w, E). Two proofs of "no solution" (c, P). One proof of "exactly one" (c, P). An explanation (c, X).

#### 44. `capstone` · One quadratic, the whole way · 30 min

**Goal.** Take a quadratic the course has not worked through every step, alone.

1. The brief: x² − 2x − 8. A table, a graph read, the factors, the solutions as an `↔`, the completed square, the least value, the formula as a check, and an explanation
2. What a good account mentions
3. One more question to end on. The rate of change of x² − 4x + 3 between a and b is a + b − 4. Unlike a line's, it depends on the interval
4. What you can now do, and where the later courses go

**Lean introduced.** None. **Threads.** All five.
**Questions.** Put the steps of the brief in order. Which earlier lesson each step comes from. The rate of change of the course's quadratic between 1 and 3. Why that rate needs a ≠ b. Select all: what the account should mention.
**Lab (8).** The table (c, E). The factors (c, P). The solutions (c, P). The completed square (c, P). The least value (c, P). The formula as a check (c, P). The rate of change between a and b (c, P). The account, compared with the rubric (c, X).

## 8. Delivery

### The course's checked sources

The pattern is `lean-intro`'s, with Mathlib added. It was built for the pilot and does not change. Under the course's `lean/` folder, not published:

- `Reading/LNN.lean`: every piece of Lean lesson NN quotes, with each message, `#eval` result and goal pinned by `#guard_msgs`.
- `Labs/LabNN.lean`: lab NN complete and proved, with markers round each part the learner writes. `tools/lean/labs.cjs` writes the published starter and solution from it.
- `lakefile.toml` requiring Mathlib at the pinned tag, and a `.gitignore` for `.lake/`, which is 7.3 GB.

`checks.cjs` enforces the five rules the two Lean courses share, through `tools/lean/checks.cjs` (sources build with no warnings; `lab/` is exactly what the generator produces and `course.json` publishes it; each starter reports only its holes and each solution no warning or error; every `code` and `text` block and every question's `code` appears in the sources; each lesson links its own lab and solution), and five course-specific rules:

6. A lab file starts with the three header lines, imports only Mathlib, and declares no axiom. This is what lets it run in any learner's project.
7. A lab uses only proof commands introduced by its lesson or an earlier one, from a table kept with the course. The table follows section 4 and reserves `nlinarith`, `gcongr`, `simp` and `use` for later courses.
8. A displayed formula that carries a theorem name refers to a theorem in that lesson's reading file.

9. A lesson's reading file and lab introduce at most the proof commands the table gives that lesson. This is rule 7's table read the other way: a command may not appear early, and a lesson may not bring in one the table does not list.
10. A lesson has 5 questions and no more than 25 minutes (30 for the independent capstone), and a lab has between 4 and 8 exercises.

Not built, from the first plan: a rule that the answer of a "what does this print" question is the pinned output of the question's code.

**Check time.** On 2 December 2026, the full verifier passed against the LAN preview in 6 minutes 31 seconds with Mathlib installed. It checked 44 lessons, 693 quoted blocks and all 44 pairs of starter and solution downloads. The same machine took 3 minutes 33 seconds for the first 18 lessons and 85 seconds for the six-lesson pilot.

### Engine work

Done on 2026-12-01 and unchanged by this plan: typeset mathematics (`engine/math/`), the `plot` figure with its slider, and the shared Lean tools in `tools/lean/`.

- Lessons 19 and 21 use the `plot` figure for number lines. Hollow and filled endpoints distinguish strict and inclusive bounds, and a slider tests points against the interval.
- **A `goals` figure** (a proof stepped through one line at a time, with Lean's goal after each step) is still not built. Lessons 13 and 14 show goals as text blocks, as the pilot did. It remains optional.

### Where the pilot's lessons go

The pilot is six lessons in three files, with twelve Lean sources. Nothing is thrown away.

| Pilot lesson | Goes to |
| --- | --- |
| 1 · Numbers you can trust | Lessons 1 to 6, one section or two each. Section 8 (dividing by zero) is split between lessons 3 and 24 |
| 2 · Expressions that are always equal | Lessons 8, 9 and 11. Its section on `rw` moves to lesson 13 |
| 3 · Solving is proving | Lessons 13, 14, 15 and 17. Its section on two unknowns moves to lesson 36 |
| 4 · Functions you can run and reason about | Lesson 7 (the rule and its table) and lesson 32 (proofs about a function). Its section on change over an interval moves to lesson 35 |
| 5 · The slope of x² | Out of this course. The division step (`field_simp` with `h ≠ 0`) is reused in lessons 26 and 35. The rest is held for the calculus course |
| 6 · Your turn: the slope of x³ | Out of this course. Its shape (a brief, objections as directions, a rubric) is reused in lesson 12 and the last lab of each part. The rest is held for the calculus course |

The [pilot archive](held/lean-maths-pilot/) keeps all six original lessons and their Lean sources, including both secant figures. The active course builds only its own lesson and lab folders.

Twenty-four lessons have no pilot source and are new writing: 10, 16, 18 to 23, 25, 27 to 31, 33, 34 and 37 to 44. The first plan's lessons 7, 8, 10 and 11 (in the appendix) are their outlines.

### Phases

| Phase | Work | Done when |
| --- | --- | --- |
| A · Engine and tooling | Done 2026-12-01 | `npm run check` passes for every course |
| B · The first pilot | Done 2026-12-01. Six lessons, reviewed 2026-12-02: the format is good, the pace is too fast and derivatives come too early | This plan |
| C · Re-cut, Parts 1 to 3 | Implemented lessons 1–18 under the confirmed id, archived the pilot and added the pace checks. Lesson 9 is the worked example for writers | The course checks passed and the learner approved continuing at this pace |
| D · Parts 4 and 5 | Implemented lessons 19 to 27 | The check passes; every sentence that names another lesson has been checked against it |
| E · Parts 6 and 7 | Implemented lessons 28 to 36 | As for D |
| F · Part 8 | Implemented lessons 37 to 44, including the final independent investigation | As for D, and the quadratic's eight appearances read as one argument |

All six phases are complete. The first 18 lessons keep their identifiers and notebook fields so learners can carry their work into the capstone. The public release is listed in the [course catalog](https://courses.bitshield.dev/).

### Keeping the versions together

The course pins Lean and Mathlib, and learners' projects are pinned by lesson 1's commands, so nothing moves under a learner. To move to a newer release: change `lean-toolchain` and the Mathlib tag, run `lake update`, and run the check. Rule 1 reports every quoted message whose wording changed and every proof that broke, and a person decides each one. Then redeploy and record the version in the course README. The later courses use the same pin, so a learner's one project serves all of them.

## 9. Sources

Read on 2026-12-01 by research agents unless marked. Prose cannot carry links, so lessons cite these in `link` blocks.

**Lean and Mathlib**

- Installing Lean: https://lean-lang.org/install/ and https://lean-lang.org/install/manual/
- Using Mathlib in a project, and pinning a release: https://github.com/leanprover-community/mathlib4/wiki/Using-mathlib4-as-a-dependency
- Lean releases: https://github.com/leanprover/lean4/releases
- The web editor: https://live.lean-lang.org/ · its source and documentation: https://github.com/leanprover-community/lean4web (`doc/Usage.md`, `doc/Projects.md`, `README.md`)
- Lean FRO terms of use: https://lean-lang.org/terms/
- lean4game, for comparison: https://github.com/leanprover-community/lean4game
- Division by zero in type theory: https://xenaproject.wordpress.com/2020/07/05/division-by-zero-in-type-theory-a-faq/

**Precedents**

- Heather Macbeth, *The Mechanics of Proof*: https://hrmacbeth.github.io/math2001/ · its tactic index: https://hrmacbeth.github.io/math2001/Index_of_Tactics.html · moving to mainstream Lean: https://hrmacbeth.github.io/math2001/Mainstream_Lean.html
- The NUS Calculus Game: https://github.com/NUS-Math-Formalization/CalculusSkeleton · background: https://blog.nus.edu.sg/teachingconnections/2025/10/27/2025-baohc/
- Terence Tao, a Lean companion to *Analysis I*: https://github.com/teorth/analysis · https://terrytao.wordpress.com/2025/05/31/a-lean-companion-to-analysis-i/
- Avigad and Massot, *Mathematics in Lean*: https://leanprover-community.github.io/mathematics_in_lean/
- Alex Kontorovich, Real Analysis, The Game: https://github.com/AlexKontorovich/RealAnalysisGame
- The Natural Number Game: https://adam.math.hhu.de/#/g/leanprover-community/nng4
- Patrick Massot, Glimpse of Lean: https://github.com/PatrickMassot/GlimpseOfLean · Verbose Lean: https://github.com/PatrickMassot/verbose-lean4
- Daniel Velleman, *How To Prove It with Lean*: https://djvelleman.github.io/HTPIwL/
- Courses the Lean community lists: https://leanprover-community.github.io/teaching/courses.html

**Teaching with a proof assistant**

- Athina Thoma and Paola Iannone, "Learning about Proof with the Theorem Prover Lean" (2021): https://doi.org/10.1007/s40753-021-00140-1
- Paola Iannone, plenary slides on Lean at Imperial: https://yess13.unican.es/wp-content/uploads/2024/09/YESS_plenary2.pdf
- Patrick Massot, on teaching with Lean and controlled natural language (ITP 2024): https://doi.org/10.4230/LIPIcs.ITP.2024.27
- A survey of proof assistants in teaching (2025): https://arxiv.org/abs/2505.13472
- The Zurich pilot (2025): https://arxiv.org/abs/2501.03352
- Jeremy Avigad, "Learning Logic and Proof with an Interactive Theorem Prover": https://www.andrew.cmu.edu/user/avigad/Papers/learning_logic_and_proof.pdf
- Hanna and Yan, in CMS Notes: https://notes.math.ca/en/?p=12909

**Checked and not found, or not read.** A course or book that teaches school-level algebra, functions or trigonometry with Lean: none was found. Any measured study of learners trying tactics without understanding: none was found by that description. Bartzia, Meyer and Narboux (HAL hal-03648357) and Iannone and Thoma 2023 (doi 10.1080/0020739X.2023.2178981) could not be opened, so they are not to be quoted. Whether the Gitpod button in Macbeth's repository still works was not tested.

## 10. Risks

| Risk | Handling |
| --- | --- |
| The course is still too fast | Decision 9's rules, two of them enforced by checks (rules 9 and 10 in section 8). The review after Parts 1 to 3 asks this question again before the other 26 lessons are written |
| The course is now too slow, or too long to finish | Lessons are 20 to 25 minutes and each part ends with a result. If the review finds it slow, these merges lose the least: 2 into 1, 5 into 4, 25 into 24, 29 into 28, 43 into 42. That gives 39 lessons |
| The learner fights Lean and learns no mathematics. This is the main finding of the research | At most one new proof command a lesson, never in the same lesson as new mathematics; a check on the vocabulary; a paper proof beside every Lean proof; real messages explained; skeletons with one missing step in core exercises |
| Proofs found by trying tactics | Core exercises ask for the fact, not the finisher. Every part ends with an explanation in words, kept and shown again later |
| Forty-four lessons is the largest course in the library, by count | It is about 17 hours of reading, against 21 for the first plan. Built and released by part, with a review after 18 lessons |
| Installing is the first hurdle, before any mathematics | Lesson 1 is only the install. It gives the exact commands, measured in section 3, states the size and time first, and has a troubleshooting block for the three failures people meet: `lake` not on the path, the cache download interrupted, and VS Code opened on the wrong folder |
| A learner's machine is slow, so each check takes many seconds | Labs are short files, and the goal panel updates line by line in VS Code. The terminal command is for a final check |
| The local install is 10.8 GB | Lesson 1 states the size before the learner starts, and says how to remove it afterwards |
| Conventions teach false mathematics (`1 / 0 = 0`) | Introduced in lesson 3 as a convention, with the reason, and tracked in the ledger. Lesson 24 shows the hypothesis that keeps theorems honest |
| A model writes plausible Lean that is wrong | It happened while planning: three names and several proofs out of about 280 commands. Nothing is copied into a lesson except from a file Lean accepted, and rule 4 compares them |
| Typeset formulas drift from the Lean statements | Rule 8 ties a displayed result to a theorem by name |
| The pilot's calculus lessons are lost | They are held in `docs/held/lean-maths-pilot/`, with the first plan's lesson plans in the appendix |
| The check needs 7.3 GB and a one-time download on any machine that runs it | Documented in the course README; `.lake/` is ignored by git and outside the publish list |

## 11. Out of scope for this course

- **Limits, derivatives and integrals.** The review moved them out. They are the third course in section 12.
- **Absolute value, quantifiers, polynomials beyond quadratics, sums and induction, exponentials, logarithms and trigonometry.** They are the second course in section 12.
- **Functions as objects**: composition, inverses, injective and surjective. Lesson 32 proves facts about one function at a time and goes no further.
- **Linear algebra, discrete mathematics, geometry and probability.**
- **Running Lean inside the page**, and any grading by the page. Lean in the editor is the grader.
- **The Lean web editor, a server of our own for Lean, and Lean compiled to WebAssembly.** Decision 1 chose a local install; these remain fallbacks if it proves a burden.
- **A course library or custom tactics** (decision 5).
- **Labs on a phone.** Reading and questions work at phone width, as the verifier checks. Writing proofs needs a keyboard.

## 12. Later courses

Outlines only. Neither is planned in detail or built now. Each would get its own plan, at this course's pace (decision 9), when this course has been used. The first plan's lesson plans for this material are in the appendix; they were written for the faster pace, so each of those lessons becomes a part of about five.

### Advanced algebra with Lean (`lean-advanced-algebra`)

It assumes this course. It ends where calculus needs to begin, and still contains no limit.

| Part | Subject | From the first plan |
| --- | --- | --- |
| 1 | Absolute value as distance: cases, `abs x < r` as an interval, the triangle inequality | Lesson 9 |
| 2 | Statements and quantifiers: for all, there exists, not, counterexamples, the order of quantifiers. `use`, `specialize`, `push Not`, `exact?` | Lesson 12 |
| 3 | Harder inequalities: `gcongr`, `nlinarith`, the mean inequality | The rest of lesson 8 |
| 4 | Polynomials: degree, division, the factor theorem, cubics | Lesson 15 |
| 5 | Functions as objects: composition, inverses, injective, surjective, monotone, piecewise | Lesson 13 |
| 6 | Sums and induction: `∑` notation, closed forms, proof by induction | Lesson 16 |
| 7 | Exponentials and logarithms | Lesson 17 |
| 8 | Trigonometry | Lesson 18 |
| 9 | Rates of change of curves: the average rate over a shrinking interval, computed and explained, and what "approaches" would have to mean. The end of the course, and the door to the next | Lesson 14, and the computing half of the pilot's lesson 5 |

About 45 lessons at this pace.

### Calculus with Lean (`lean-calculus`)

It assumes both algebra courses.

| Part | Subject | From the first plan |
| --- | --- | --- |
| 1 | Limits | Lesson 19 |
| 2 | The derivative, starting from the slope of x² | The pilot's lessons 5 and 6, and lesson 20 |
| 3 | Rules of differentiation, and the derivatives of exp, log, sin and cos | Lessons 21 and 22 |
| 4 | What a derivative tells you about a graph | Lesson 23 |
| 5 | Area by sums, the integral and the fundamental theorem | Lessons 24 to 27 |
| 6 | Where the rigour comes from: ε and N, ε and δ, and the slope of x² proved with nothing borrowed | Lessons 28 to 30 |

About 40 lessons at this pace. Section 3's tests of derivatives, limits, integrals and analysis were run for it and still stand.

**The second course is `lean-advanced-algebra`**, named on 2026-12-02 and not started. Whether calculus is a third course or the end of that one is open. The tables above keep it separate, because the two together would be about 85 lessons.

## Appendix: the first plan's later lessons

Kept as written on 2026-12-01, for the later courses of section 12. Lesson numbers and cross-references are the first plan's, and the pace is the one the review found too fast. This course absorbed lessons 7, 8, 10 and 11 from this list, re-cut into Parts 4 to 6 and Part 8; the others are untouched.

### First plan, Part 1 · A first climb (lessons 5 and 6 only)

#### First plan, lesson 5. `slope-of-a-square` · The slope of x² · 45 min

**Goal.** Find how steep x² is at a point: compute it, explain it with an identity, and prove every step, including the one that needs `h ≠ 0`.

1. The question, and a first answer by computing: `[7, 61 / 10, 601 / 100]` as h goes 1, 1/10, 1/100
2. The pattern is 6 + h. The identity behind it, proved for every x and h
3. Dividing needs an assumption: with `h ≠ 0`, `field_simp` then `ring`. Without it Lean refuses, and at h = 0 the claim is false, because `averageSlope 3 0` is 0
4. Letting h shrink: 2x + h gets as close to 2x as we like. What "approaches" will have to mean
5. What Mathlib says: `HasDerivAt (fun x => x^2) 6 3`, read aloud, and checked with a borrowed theorem
6. Every point at once: the slope at x is 2x, so the slope is itself a function
7. What was computed, what was explained, what was proved, and the one step that was borrowed

**Lean introduced.** `field_simp`, `≠`, reading `HasDerivAt`. **Figures.** `plot`: x² with a secant and a slider for h. **Threads.** Slope of x² (the first full pass), ledger.
**Questions (7).** Predict `averageSlope 3 (1/1000)`. Which step uses `h ≠ 0`. What Lean gives for the slope at h = 0, and why that is not the answer. Select all: statements that are true for every h. What `HasDerivAt f 6 3` says in words. Which part of the argument was borrowed. The slope at x = −2.
**Lab (9).** The table at x = 3 and at x = 5 (w, E). The identity (w, P). The division step (c, P). The same without the hypothesis: find where it fails (c, R). The general statement (c, P). Check Mathlib's theorem at 5 (c, P). Three sentences on why h cannot be 0 and why that does not matter (c, X). The slope of x² + x (s, P).

#### First plan, lesson 6. `change-the-example` · Your turn: the slope of x³ · 45 min

**Goal.** Do the whole cycle on a function the course has not worked, with the scaffolding removed. This is the pilot's test.

1. The brief: x³ at x = 2. What to produce: a table, a conjecture, an identity, the division step, the check against Mathlib, an explanation
2. Finding the identity: expand on paper, or guess and let `plausible` and the leftover `ring` goal correct you
3. Reading Lean's objections as directions
4. What a good explanation mentions
5. Two variations: a sum, x² + 3x, and a quotient, 1/x, whose average slope needs three nonzero assumptions in general (h, x and x + h; at a given point such as 2, `field_simp` proves the point's own one)
6. What you can now do, and what Part 2 adds

**Questions (6).** The right identity for (x + h)³ − x³. Which assumptions 1/x needs. What a leftover goal says about a wrong guess. Order the steps of the cycle. Select all: what an explanation of the x³ result should mention. Which of four claims could be false at h = 0.
**Lab (7).** x³ in four exercises: table, identity, division step, Mathlib check (c, E and P). x² + 3x (c, P). The written explanation, compared with the rubric and with the lesson 5 note (c, X). 1/x (s, P).

### First plan, Part 2 · Algebra, with its assumptions

#### First plan, lesson 7. `fractions-and-division` · Fractions and the zero that hides · 40 min

**Goal.** Add, cancel and clear fractions, and know which steps are only allowed away from zero.

1. Adding fractions is a theorem with two assumptions: `div_add_div`
2. Lean's choice: `x / 0 = 0`. Why a function defined everywhere, with the care moved into the theorems, is the same mathematics
3. Cancelling: `(x^2 + x) / x = x + 1` needs `x ≠ 0`. A "proof" that 1 = 2, and the line where Lean stops it
4. Proving something is not zero: from `0 < x`, by `positivity`, by `norm_num`
5. Equations with fractions: clear the denominators, then check each answer against them
6. Simplifying a rational expression, and saying where the simplification holds
7. Moving between ℚ and ℝ: the `↑` in a goal and `push_cast`, in brief

**Lean introduced.** `positivity`, `div_self`, `div_zero`. **Threads.** Ledger, number ladder.
**Questions (7).** Which step of the 1 = 2 argument is illegal. What `x / x` is when x = 0 in Lean. Select all: ways to prove `x ≠ 0`. Which hypothesis a cancellation needs. An extraneous root. What `field_simp` leaves when a hypothesis is missing. Where a simplified expression differs from the original.
**Lab (9).** Two fraction sums (w, P). Three cancellations, each missing its hypothesis (c, R). The 1 = 2 file: mark the failing line (c, X). Two equations with fractions (c, P). A complex fraction (s, P).

#### First plan, lesson 8. `inequalities` · Inequalities and order · 40 min

**Goal.** Solve and prove inequalities, and know when the sign turns round.

1. Adding to both sides, and multiplying by a positive number
2. Multiplying by a negative number reverses the sign: computed, then proved
3. Linear inequalities with `linarith`; solving `2x + 1 < 7`
4. Squares are never negative: `sq_nonneg` and `positivity`
5. From that one fact: 2ab ≤ a² + b², as a `calc` through (a − b)²
6. "Do the same to both sides" as a tactic: `gcongr` and the side goals it leaves
7. `nlinarith` when given the right square, and why to give it
8. Two conditions at once: `1 < x ∧ x < 3`, `constructor`, `obtain ⟨h1, h2⟩`

**Lean introduced.** `gcongr`, `nlinarith`, `∧`, `obtain`. **Questions (7).** **Lab (10).** Four linear (w, c, P). A sign-flip repair (c, R). 2ab ≤ a² + b² with the skeleton given (c, P). Two `gcongr` steps (c, P). An interval (c, P). The two-number mean inequality (s, P).

#### First plan, lesson 9. `absolute-value` · Absolute value and distance · 35 min

**Goal.** Treat `abs (x − a)` as a distance, and move between it and a pair of inequalities.

1. Distance from zero, distance between two numbers, on a number line
2. Two cases: `abs_of_nonneg` and `abs_of_neg`. Proof by cases, and `∨`
3. `abs x < r` is `-r < x ∧ x < r`: `abs_lt`. An interval around a point
4. The triangle inequality, `abs_add_le`
5. Products: `abs_mul`, and bounding `abs (x − 3) * abs (x + 3)` near 3
6. Finding the name of a theorem: `exact?`, `#check`, and how Mathlib names things
7. Why this lesson exists: "close to" is the language limits are written in

**Lean introduced.** `rcases`, `left`, `right`, `exact?`. **Figures.** A number line with a shaded interval, as a `plot`. **Questions (7).** **Lab (8).** Including the bound on `abs (x + 3)` that lesson 29 reuses (c, P), and one theorem the learner must find by name (c, P).

#### First plan, lesson 10. `powers-and-roots` · Powers, roots and the exponent's type · 40 min

**Goal.** Use the exponent laws, know what a root is, and avoid three traps Lean sets.

1. The exponent laws for whole-number exponents, proved by `ring`
2. The exponent has a type too: `(2 : ℚ)^(1/2)` evaluates to 1. Negative exponents and real exponents
3. Square roots: `√4 = 2`, `(√x)^2 = x` needs `0 ≤ x`, and `√(x^2)` is `abs x`, not x
4. `√(-1) = 0`: another ledger entry, and the rule that follows from it, read the hypotheses of the theorem you apply
5. x² = a has two solutions. Squaring both sides cannot be undone
6. √2 is not a fraction: `irrational_sqrt_two`, and Newton's method in ℚ getting closer and never arriving
7. Cube roots and fractional exponents on positive numbers

**Lean introduced.** `Real.sqrt`, `use`. **Threads.** Ledger, number ladder. **Questions (7).** **Lab (9).**

#### First plan, lesson 11. `quadratics` · Quadratics three ways · 45 min

**Goal.** Solve a quadratic by factoring, by completing the square and by the formula, and say what each proves.

1. A product is zero only if a factor is: `mul_eq_zero`, and solving `x^2 - 5*x + 6 = 0`
2. Both directions again: each root works, and nothing else does
3. Completing the square: `x^2 + 6*x + 10 = (x + 3)^2 + 1`, the least value, and why `positivity` cannot see it
4. The formula as a theorem: `quadratic_eq_zero_iff` and what its two hypotheses ask for
5. The discriminant: two roots, one or none, and a proof that there are none
6. The vertex and the picture: the algebra and the graph say the same thing
7. Sum and product of the roots

**Lean introduced.** `rintro` patterns, `linear_combination`. **Figures.** `plot`: a parabola with a slider for the constant term. **Threads.** Recurring functions. **Questions (7).** **Lab (9).**

#### First plan, lesson 12. `statements-and-quantifiers` · For all, there exists, and counterexamples · 40 min

**Goal.** Read and write the logic the rest of the course is stated in.

1. A statement is a thing: `Prop`, and the difference between a claim and its proof
2. "There exists": a witness and `use`. A square root of 2 exists in ℝ
3. "For all", written out: `intro` to prove it, applying it to use it
4. "Not", and a proper counterexample: `¬ ∀ x : ℝ, x^2 ≥ x`, `push Not`, the witness 1/2
5. If against if and only if: which steps of a solution can be run backwards
6. The order of quantifiers: "every x has a bigger y" against "some y is bigger than every x"
7. Reading a Mathlib theorem: explicit and implicit arguments, hypotheses, and what `#check` prints

**Lean introduced.** `∃`, `¬`, `push Not`, `specialize`. **Questions (7).** **Lab (8).**

### First plan, Part 3 · Functions

#### First plan, lesson 13. `composition-and-inverses` · Composition, inverses and graphs · 40 min

**Goal.** Treat functions as objects: combine them, compare them and undo them.

1. Shifting, stretching and reflecting a graph, each as a statement about values
2. Composition, and why the order matters
3. Two functions are equal when they agree everywhere: `funext`
4. Injective: `2*x + 1` is, `x^2` is not
5. Surjective, and what it says about solving `f x = y`
6. Inverses: solving `y = 2*x + 1` for x is finding one
7. Restricting the domain: `x^2` on the non-negative numbers, and the square root as its inverse

**Lean introduced.** `funext`, `dsimp only`, `Function.Injective`, `Function.Surjective`, `Function.LeftInverse`. **Figures.** `plot` with sliders for a shift and a stretch. **Threads.** Recurring functions. **Questions (7).** **Lab (9).**

#### First plan, lesson 14. `lines-and-rates` · Lines and rates of change · 35 min

**Goal.** Know a line as the function whose rate of change never varies, and compare other functions with it.

1. The line through two points, computed in ℚ
2. The average rate of change of `m*x + c` is m on every interval, which needs `a ≠ b`
3. Increasing and decreasing: `StrictMono`, and the sign of m
4. x² again: the rate depends on the interval. Secants
5. Piecewise functions: `if`, `split_ifs`, and `abs` as a piecewise function
6. Where two lines meet: lesson 3's system as a picture
7. Rates with units: reading a slope as a speed

**Lean introduced.** `StrictMono`, `split_ifs`. **Threads.** Slope of x². **Questions (7).** **Lab (8).**

#### First plan, lesson 15. `polynomials` · Polynomials · 40 min

**Goal.** Factor, divide and count the roots of polynomials.

1. Evaluating a polynomial, and searching a list of candidates for roots with `#eval`
2. A root gives a factor: `x^3 - 6*x^2 + 11*x - 6 = (x - 1)*(x - 2)*(x - 3)`
3. Division with a remainder, as an identity. The remainder is the value at the point
4. A polynomial of degree n has at most n roots: stated, and what it rules out
5. Signs between the roots, and solving a polynomial inequality
6. Powers of a sum: small cases by `ring`, Pascal's triangle by `#eval`, and `add_pow` as a statement
7. The polynomial as an object, `ℝ[X]`, in an `aside`

**Questions (7).** **Lab (9).** **Threads.** Recurring functions: `x^3 - 3*x` appears and is factored.

#### First plan, lesson 16. `sums-and-induction` · Sums and induction · 45 min

**Goal.** Read and write `∑`, guess a closed form, and prove it for every n.

1. `∑ i ∈ Finset.range n, f i`: the sum to 100 is 5050. `range n` stops before n, as in Python
2. Guess from a table: `[0, 1, 5, 14, 30, 55]`
3. Induction: a base case, a step, and why that covers every n. The `induction` tactic and the hypothesis `ih`
4. The step that matters: `Finset.sum_range_succ`
5. Numbers that change type inside a sum: the `↑`, `push_cast`, and why `n*(n+1)/2` is dangerous in ℕ
6. Geometric sums and the hypothesis `x ≠ 1`
7. `simp`: what it is, when the course uses it, and why not sooner
8. Why induction is a proof and not a very long test

**Lean introduced.** `∑`, `induction`, `push_cast`, `simp`. **Threads.** Number ladder. **Questions (7).** **Lab (8).** Including the sum of squares, which lesson 24 uses.

#### First plan, lesson 17. `exponentials-and-logarithms` · Exponentials and logarithms · 40 min

**Goal.** Know `exp` and `log` by their laws and by the assumptions those laws need.

1. Growth by a constant factor: compound interest in ℚ, and `(1 + 1/n)^n` creeping up on 2.718
2. `Real.exp`: sums become products, and it is never zero or negative
3. Exploring with `Float.exp`, proving with `Real.exp`
4. The logarithm undoes it, for positive numbers
5. The laws of logarithms and their hypotheses. `log 0 = 0` and `log (-1) = 0` go in the ledger
6. Solving an exponential equation; doubling time
7. Any positive base: `a^x` as `exp (x * log a)`, which finishes lesson 10's real exponents

**Threads.** Ledger, number ladder. **Questions (7).** **Lab (8).**

#### First plan, lesson 18. `trigonometry` · Trigonometry · 45 min

**Goal.** Know sine and cosine as coordinates on a circle, and prove identities from one fact.

1. Radians and the unit circle
2. Sampling with `Float.sin`; exact values such as `sin (π/6) = 1/2`
3. sin² + cos² = 1, and what it bounds
4. Proving an identity from that one fact: `linear_combination`
5. The addition and double-angle formulas
6. Graphs: amplitude, period and shift, with lesson 13's transformations
7. The tangent, and `tan (π/2) = 0` for the ledger

**Figures.** `plot`: the unit circle with a slider for the angle, beside the graph of sine. **Threads.** Ledger. **Questions (7).** **Lab (9).**

### First plan, Part 4 · Derivatives

#### First plan, lesson 19. `limits` · Limits: what "approaches" means · 45 min

**Goal.** Say what a limit is, read Mathlib's statement of one, and prove limits by continuity and by algebra.

1. Tables that close in: `(x^2 - 9)/(x - 3)` near 3 in ℚ, a function with no value at the point it approaches
2. The idea in words, with its two "as close as" clauses. The exact definition waits for lesson 29
3. Mathlib's statement: `Tendsto f (𝓝[≠] a) (𝓝 L)`, read as vocabulary. `𝓝 a`, `𝓝[≠] a` and `atTop` are three ways of approaching
4. A continuous function's limit is its value: `fun_prop` proves continuity
5. Cancel first, then use continuity: the average slope of x² at 3 tends to 6. The lab supplies the lemma that agreeing away from the point is enough
6. The limit laws are theorems: `Tendsto.add`, `Tendsto.mul`
7. Limits at infinity: `1/n` tends to 0
8. No limit: `1/x` at 0, and a jump

**Lean introduced.** `Tendsto`, `fun_prop`, `apply`. **Threads.** Slope of x². **Questions (7).** **Lab (8).**

#### First plan, lesson 20. `the-derivative` · The derivative · 45 min

**Goal.** Define the derivative as a limit and pay half of lesson 5's debt.

1. The definition: the limit of the average slope. `hasDerivAt_iff_tendsto_slope`
2. Lesson 19's limit becomes `HasDerivAt (fun x => x^2) 6 3`. The lesson 5 note is shown beside it
3. A fact and a function: `HasDerivAt` against `deriv`
4. Where there is no derivative: `abs` at 0, and `deriv` returning 0. The ledger
5. The tangent line, and how good it is as an approximation: computed in ℚ
6. The graph of f beside the graph of its derivative
7. A function with a derivative is continuous: `HasDerivAt.continuousAt`

**Lean introduced.** `HasDerivAt`, `deriv`, `slope`. **Figures.** `plot`: a curve, its tangent at a movable point, and the derivative below. **Threads.** Slope of x², ledger. **Questions (7).** **Lab (8).**

#### First plan, lesson 21. `differentiation-rules` · Rules of differentiation · 45 min

**Goal.** Build the derivative of a formula from the derivatives of its parts, one theorem per rule.

1. A rule is a theorem that turns derivative facts into a derivative fact
2. Constants, x and powers: `hasDerivAt_pow`, `hasDerivAt_id'`, `.const_mul`
3. The sum rule, and the pattern the rest of the part uses: apply the rule, `convert … using 1`, finish with `ring`
4. The product rule, derived on paper from the definition and then applied
5. Quotients and `1/x`, with the hypothesis that the denominator is not zero
6. The chain rule, through `.exp`, `.sin` and the like
7. What automation can and cannot do: `simp` differentiates x² and not x³ + 2x. `fun_prop` proves that a derivative exists but does not find it

**Lean introduced.** `convert … using 1`, `simpa`. **Questions (7).** **Lab (9).** Each rule once with the skeleton given, then three formulas without it.

#### First plan, lesson 22. `derivatives-of-functions` · Derivatives of exp, log, sin and cos · 40 min

**Goal.** Know the derivatives of the elementary functions and combine them with the rules.

1. `exp` is its own derivative: slopes computed with floats, then `Real.hasDerivAt_exp`
2. Sine and cosine, and the limit of `sin h / h` seen in a table
3. The logarithm, away from zero
4. Combining: `x^2 * sin x`, `exp (3*x)`, `sin (x^2)`
5. Second derivatives: sine comes back with its sign changed
6. A table of derivatives in which every row names its theorem

**Questions (7).** **Lab (8).**

#### First plan, lesson 23. `shape-of-a-graph` · What a derivative tells you · 45 min

**Goal.** Read increase, decrease, peaks and troughs from a derivative, and use the mean value theorem.

1. A positive derivative means increasing: `strictMonoOn_of_deriv_pos` and its hypotheses
2. At a peak or trough the derivative is zero: `IsLocalMin.deriv_eq_zero`. The converse fails for x³
3. One optimization, start to finish: a table, the derivative set to zero, and the maximum proved twice
4. The mean value theorem: `exists_deriv_eq_slope`, as a statement about average and instantaneous speed
5. What follows: a zero derivative everywhere means a constant function
6. The second derivative and which way a curve bends
7. Derivatives used to compute: Newton's method

**Threads.** Recurring functions: the turning points of `x^3 - 3*x`. **Questions (7).** **Lab (8).**

### First plan, Part 5 · Integrals

#### First plan, lesson 24. `area-by-sums` · Area by sums · 40 min

**Goal.** Approximate an area by rectangles, find the exact sum, and take its limit.

1. The area under x² from 0 to 1: 0.285, 0.32835, 0.332834 with 10, 100 and 1000 rectangles
2. Left and right sums trap the area between them
3. The exact left sum, from lesson 16's formula for the sum of squares
4. Its limit as n grows is 1/3
5. Area below the axis counts as negative. Distance from a speed
6. What a definition of area has to settle

**Figures.** `plot`: rectangles under a curve with a slider for n. **Threads.** Slope of x² (the reverse question). **Questions (7).** **Lab (8).**

#### First plan, lesson 25. `the-integral` · The definite integral · 40 min

**Goal.** Read and use Mathlib's integral, with its side conditions.

1. `∫ x in a..b, f x`: the notation, and what swapping a and b does
2. First values: `integral_id` and `integral_pow`, finished by `norm_num`
3. Sums and constants come out: `intervalIntegral.integral_add` and the `IntervalIntegrable` goals it asks for
4. Splitting an interval: `intervalIntegral.integral_add_adjacent_intervals`
5. A bigger function has a bigger integral: `intervalIntegral.integral_mono_on`
6. The integral of a function that has none is 0: `intervalIntegral.integral_undef`. The last ledger entry
7. The average value of a function

**Threads.** Ledger. **Questions (7).** **Lab (8).**

#### First plan, lesson 26. `fundamental-theorem` · The fundamental theorem of calculus · 45 min

**Goal.** See that slope and area undo each other, and prove both halves for particular functions.

1. An experiment: the area under x² up to u, sampled by sums, has average slope close to u²
2. First half: the derivative of the area function is the function. `Continuous.deriv_integral`
3. Second half: an integral is a difference of an antiderivative. `intervalIntegral.integral_eq_sub_of_hasDerivAt`
4. Finding an antiderivative by running the rules backwards, and checking it with a Part 4 proof
5. `integral_sin` and `integral_exp`; the area under one arch of sine is 2
6. Why antiderivatives differ only by a constant: lesson 23's corollary
7. The hypotheses matter: where the theorem does not apply

**Threads.** Slope of x² (1/3, a second way). **Questions (7).** **Lab (8).**

#### First plan, lesson 27. `integration-techniques` · Techniques and uses · 45 min

**Goal.** Recognize the two main techniques as rules of differentiation run backwards, and use integrals for areas and totals.

1. Substitution is the chain rule backwards: `intervalIntegral.integral_comp_mul_deriv`
2. Integration by parts is the product rule backwards: `intervalIntegral.integral_mul_deriv_eq_deriv_mul`
3. Two worked integrals, each checked by differentiating
4. The area between two curves
5. Totals from rates
6. When there is no formula: sums in ℚ for `exp (-x^2)`, and how far off they can be

**Questions (7).** **Lab (7).**

### First plan, Part 6 · Where the rigour comes from

#### First plan, lesson 28. `epsilon-and-n` · Sequences and ε · 45 min

**Goal.** Replace "approaches" with a definition and prove a limit from it.

1. The definition as a game: you name ε, I must find N
2. Playing it with numbers: `1/(n + 1)` and ε = 1/100
3. The proof: `1/(n + 1)` tends to 0, using the fact that some whole number exceeds any real number
4. The moves: `intro ε hε`, `obtain`, `use`, and moving between ℕ and ℝ with `exact_mod_cast`
5. A limit is unique
6. A sequence with no limit
7. The same thing Mathlib says: the definition is equivalent to `Tendsto a atTop (𝓝 L)`

**Lean introduced.** `refine`, `exact_mod_cast`. **Questions (7).** **Lab (7).**

#### First plan, lesson 29. `epsilon-and-delta` · Functions and δ · 50 min

**Goal.** Prove limits of functions from the definition, and with them the result lesson 5 borrowed.

1. The definition for functions, as the same game
2. A line: δ = ε/2
3. A square: δ = min 1 (ε/7), and where the 7 comes from. Lesson 9's bound returns
4. The slope of x² at 3 is 6, from the definition, with nothing borrowed. Lesson 5's debt is paid
5. Continuity in the same terms, and the match with Mathlib's
6. Why the limit laws needed proving: the sum law with ε/2
7. What the real numbers supply that the fractions lack: the intermediate value theorem, and √2

**Threads.** Slope of x² (the last pass). **Questions (7).** **Lab (7).**

#### First plan, lesson 30. `capstone` · Capstone: one function, the whole way · 60 min

**Goal.** Take `x^3 - 3*x` through everything the course taught.

1. The brief and what to hand in
2. Compute: a table, a graph, roots by search
3. Algebra: factor it, and solve where it is positive
4. Slope: the identity, the derivative by the rules, and the slope at one point from the ε–δ definition
5. Shape: where it rises and falls, and its two turning points
6. Area: from −2 to 2 by sums, then by the fundamental theorem, and why the answer is 0
7. Where next: linear algebra, discrete mathematics, Tao's *Analysis I* companion, *Mathematics in Lean*, *The Mechanics of Proof*, and `lean-intro` for programs

**Questions (5).** Which hypothesis each of four steps needs. Which results were proved from definitions and which from Mathlib's theorems. Select all: claims that hold for every cubic. What the zero area does and does not say. What to change to do the same for `x^3 + x`.
**Lab (8).** Eight exercises in one file of six sections, each `c` except the ε–δ step (s). The last note is a page-long explanation of the function, which shows every earlier explanation above it.
