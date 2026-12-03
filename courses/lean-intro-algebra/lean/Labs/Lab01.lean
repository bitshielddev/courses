module

public import Mathlib

/-!
# Lab 01 · Set up the workbook

The first file you download into the workbook. If it checks, your setup works, and every later
lab arrives and is checked the same way. It has two sections: Set up, which you have already done
if you can read this in VS Code, and Compute. Check the file from the `maths_workbook` folder with

    lake lean Lab01.lean

You are done when it prints the results of the two `#eval` lines, and no errors or warnings.
-/

public section

namespace Lab01

/-! ## Set up

### 1. Install (warm-up)

Nothing to do in this file. By now these are true: in a new terminal, `elan --version` prints a
version number, and VS Code has the Lean 4 extension.

### 2. Create the project (warm-up)

Nothing to do in this file either. By now these are true: there is a folder called
`maths_workbook` with a `lakefile.toml` in it, this file is in that folder beside `lakefile.toml`,
and that folder is the one VS Code has open. -/

/-! ## Compute

### 3. Run this file, in the editor and in the terminal (warm-up)

Put the cursor on each `#eval` line in turn, and read its result in the goal panel. Then check the
file from a terminal in the `maths_workbook` folder, with the command at the top, and find the
same two results there. Write both pairs in the notebook. -/

#eval 2 + 2
--! begin solution
-- Lean prints 4.
--! starter
--! end solution

#eval 365 * 24
--! begin solution
-- Lean prints 8760, the number of hours in a year of 365 days.
--! starter
--! end solution

/-!
### 4. Record what you installed (warm-up)

Nothing to run in this file. In the terminal, still in the `maths_workbook` folder, run

    lake --version

and write what it prints in the notebook. It should name Lean version 4.36.0. Add how long the
project's download took, and how long this file took to check the first time and the second
time. -/

end Lab01
