module

public import Mathlib

/-!
# Lesson 1 · Set up the workbook

Every piece of Lean that lesson 1 quotes, with the output it shows, in reading order. The lesson's
first file, `Scratch.lean`, is this file's three header lines and its first `#eval`.
-/

public section

namespace L01

/-! ## 5. A first file -/

/-- info: 4 -/
#guard_msgs in
#eval 2 + 2

/-- info: 5 -/
#guard_msgs in
#eval 2 + 3

/-! ## The lab -/

/-- info: 8760 -/
#guard_msgs in
#eval 365 * 24

end L01
