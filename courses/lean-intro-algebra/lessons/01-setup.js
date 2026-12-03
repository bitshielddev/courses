// Lesson 1: set up the workbook. Only the install and one line run. It introduces `#eval`, and
// says how the course works. The sizes and timings are the measured ones in section 3 of the plan.
(() => {
  const lean = String.raw; // lean`…` keeps backslashes as written
  const tex = String.raw;  // tex`…` for displayed formulas
  const { parts, fetchLab, checkLab, solution } = window.ALGEBRA;

  (window.C_LESSONS ||= []).push({
    id: 'setup',
    category: parts[1],
    title: 'Set up the workbook',
    summary: 'Install Lean, create the one project this course uses, and run one line in it. There is no mathematics yet. You finish with a workbook that checks your work, and you see how every lab will reach you.',
    minutes: 25,
    topics: ['How the course works', 'What the install costs', 'elan and VS Code', 'One project', '#eval'],
    sections: [
      {
        title: 'How this manual works',
        body: [
          'This course is an introduction to algebra for people who program. You need only arithmetic with fractions to begin. Across eight parts you will learn to prove identities, solve equations, and explain why a quadratic can have two real roots, one, or none. You do not need to have written a proof, or to have seen Lean.',
          'Algebra is usually taught as rules to apply. Here every rule is a claim with a reason, and a program checks the reasons, so you never have to take one on trust. The program is **Lean**, a programming language whose type checker is strict enough to check proofs, together with **Mathlib**, its library of mathematics. Lean is the workbook and not the subject: you learn only as much of it as the mathematics needs, a little at a time.',
          { table: { head: ['Part', 'Lessons', 'What it is about'], rows: [
            ['1 · Numbers and claims', '1 to 6', 'Lean as an exact calculator, and the difference between a result and a claim'],
            ['2 · Expressions and identities', '7 to 12', 'Letters, and claims that hold for every number'],
            ['3 · Linear equations', '13 to 18', 'Solving an equation, as a proof'],
            ['4 · Inequalities', '19 to 23', 'Less than, and when the sign turns round'],
            ['5 · Division and fractions', '24 to 27', 'Why dividing needs a number that is not zero'],
            ['6 · Powers and roots', '28 to 31', 'Exponents, square roots, and a number that is not a fraction'],
            ['7 · Functions and lines', '32 to 36', 'Graphs, lines and slopes'],
            ['8 · Quadratics', '37 to 44', 'Factoring, completing the square and the quadratic formula'],
          ] } },
          'Most lessons take 20 to 25 minutes for the reading and questions. Allow 30 for the final capstone and extra time for each local lab. The course works through each idea in a cycle of three steps: **compute, explain, prove**.',
          { steps: [
            '**Compute.** Run examples and look at the results. You see the pattern before it has a name.',
            '**Explain.** Say in words why the pattern holds, the way a textbook would, with every assumption said aloud.',
            '**Prove.** State the claim in Lean and prove it. Lean checks the proof for every number the claim covers, and objects at exactly the step a careless argument skips.',
          ] },
          'Here is the cycle at its smallest. Compute: ask Lean for $\\tfrac{1}{3} + \\tfrac{1}{6}$, and it answers with one half, exactly. Explain: over a common denominator,',
          { math: tex`\frac{1}{3} + \frac{1}{6} = \frac{2}{6} + \frac{1}{6} = \frac{3}{6} = \frac{1}{2}` },
          'Prove: one line of Lean states that the sum is a half, and Lean checks it. You will run the first step in lesson 2 and write the last in lesson 4. The first three lessons only compute.',
          'Each lesson has three tabs. **Learn** is this reading. **Questions** has five questions, and every wrong answer says why it is wrong. **Lean workbook** is the lab: a Lean file that you download into a project on your own machine, and a notebook on the page where you record what Lean printed and what you concluded. The notebook is saved in this browser, and later labs show your earlier notes back to you.',
          'A lab begins with an exercise or two on the lesson before, so that nothing is used once and dropped. Then it computes, and from lesson 4 on it proves. Some labs end with a stretch exercise, which is always optional. Lean checks the code. Use the checklist in the workbook tab to record what you verified, including any answers you wrote in the notebook.',
          { compare: 'You have probably used Python as a calculator, and written tests that check a function on a handful of inputs. In this course Lean does both jobs, with one difference: a proof is not a sample. A test of a claim about every number checks the numbers you thought of. A proof covers all of them, including the ones nobody tried.' },
        ],
      },
      {
        title: 'What you are about to install',
        body: [
          'You will use the same local Lean project for every lab. Here is how much space to set aside before you start the download.',
          { table: { head: ['What', 'Where', 'Size'], rows: [
            ['Mathlib, compiled in advance', 'Inside the project folder', 'about 7.3 GB'],
            ['Lean 4.36.0', '`~/.elan`, shared by every project on that version', '3.0 GB'],
            ['A cache of the Mathlib download, which you may delete once the project works', '`~/.cache/mathlib`', 'about 0.5 GB'],
            ['In all', '', 'about 10.8 GB'],
          ] } },
          'You also need VS Code, its Lean 4 extension, and Git so Lake can fetch Mathlib. If `git --version` prints a version in your terminal, Git is ready.',
          'Mathlib is the large part. It holds far more mathematics than this course uses, and it arrives as about nine thousand files that were compiled in advance, so nothing has to be compiled on your machine.',
          'As for time: when this lesson was checked, creating the project took 79 seconds on a fast connection, nearly all of it spent fetching and unpacking Mathlib. Allow several minutes, and longer on a slow connection. If you have taken the Lean / Field Manual course, you already have elan and Lean 4.36.0, and only the project is new.',
          'All of it can be removed afterwards.',
          { list: [
            'Delete the `maths_workbook` folder, which frees the 7.3 GB. Your lab files are in it, so copy out any you want to keep.',
            'Delete the folder `~/.cache/mathlib`.',
            'Run `elan toolchain uninstall leanprover/lean4:v4.36.0` to remove that version of Lean, or `elan self uninstall` to remove elan and every version of Lean it installed.',
            'Remove the Lean 4 extension from the Extensions panel of VS Code.',
          ] },
        ],
      },
      {
        title: 'elan, then VS Code',
        body: [
          'There are two things to install. **elan** is a small tool that downloads whichever version of Lean a project asks for, so a project made today behaves the same next year. It plays the part that `pyenv` plays for Python. With Lean comes **Lake**, Lean’s build tool and package manager, which plays the part of `pip` and a virtual environment together. **VS Code** with the **Lean 4** extension is the editor, and it runs Lean on a file as you type.',
          'On macOS or Linux, install elan from a terminal. It shows what it is about to do and waits for you: accept the default.',
          { shell: 'curl https://elan.lean-lang.org/elan-init.sh -sSf | sh', name: 'Terminal · install elan (macOS or Linux)' },
          'elan puts its commands, `lake` among them, in the folder `~/.elan/bin`, and adds that folder to your shell’s path. A terminal that was already open does not know about the change. **Open a new terminal**, and check that elan is found:',
          { shell: 'elan --version', name: 'Terminal · a new one: is elan on the path?' },
          'It prints a version number. When this lesson was checked it printed the line below, and yours may be later.',
          { text: 'elan 4.4.0 (3cc76985a 2026-11-18)', unchecked: true },
          { pitfall: [
            'If the terminal says that `elan` is not found, or says it later about `lake`, the folder `~/.elan/bin` is not on your path. In zsh, the shell of a Mac’s Terminal, the message is:',
            { text: 'zsh: command not found: lake', unchecked: true },
            'First open a new terminal, because a terminal reads the path when it starts. If that does not help, add the folder yourself. Put this line in your shell’s startup file, which is `~/.zshrc` for zsh and `~/.bashrc` for bash, and open a new terminal once more. In fish, run `fish_add_path ~/.elan/bin` once.',
            { shell: 'export PATH="$HOME/.elan/bin:$PATH"', name: 'Shell startup file · put elan’s folder on the path' },
          ] },
          'Now the editor. Install VS Code if you do not have it. Open its Extensions panel, search for **Lean 4**, and install the extension published by leanprover.',
          'The extension has a setup guide of its own, which can also install elan for you. On Windows, or if the terminal command above does not suit your machine, follow the official guide and then come back here.',
          { link: 'https://lean-lang.org/install/', label: 'Lean · the official install guide' },
        ],
      },
      {
        title: 'One project for the whole course',
        body: [
          'The workbook is a single project, and every lab file in the course goes into it. Go to the folder where you keep your code, and run the command below. This is the step with the large download.',
          { shell: 'lake +leanprover/lean4:v4.36.0 new maths_workbook math', name: 'Terminal · create the workbook (the large download)' },
          'One line does all the work. Read it in three pieces.',
          { table: { head: ['Piece', 'Meaning'], rows: [
            ['`+leanprover/lean4:v4.36.0`', 'Use Lean 4.36.0, the version these lessons were checked against. elan downloads it if you do not have it.'],
            ['`new maths_workbook`', 'Make a project in a new folder called `maths_workbook`.'],
            ['`math`', 'Start from Lake’s template for mathematics. The template depends on Mathlib at the matching release, `v4.36.0`, and downloads Mathlib’s compiled files.'],
          ] } },
          'When the command returns, the new folder holds a `lakefile.toml`, which says that the project depends on Mathlib, a `lean-toolchain` file, which names the version of Lean, and a hidden `.lake` folder with Mathlib inside. Lake also creates a `MathsWorkbook` folder and a `README.md`, which this course never uses. Leave them where they are.',
          'Both versions are now pinned in the project, so nothing moves under you. A new release of Lean or of Mathlib next month does not change what your workbook does, or what these lessons say it prints.',
          { pitfall: [
            'If the download is interrupted, by a closed laptop or a dropped connection, the folder is there but some of Mathlib’s compiled files are not. The sign comes in the next section: a check that should take half a minute does not finish, because Lake has started to compile Mathlib itself, one file at a time, with a count that runs into the thousands. Stop it with Ctrl+C. There is no need to create the project again. Go into the folder and ask for the compiled files once more:',
            { shell: 'cd maths_workbook\nlake exe cache get', name: 'Terminal · fetch Mathlib’s compiled files again' },
            'Files that did arrive are kept in `~/.cache/mathlib`, so the second attempt does not start from nothing.',
          ] },
        ],
      },
      {
        title: 'A first file',
        body: [
          'Open the project in VS Code. The folder to open is `maths_workbook` itself, the one that holds `lakefile.toml`, because that file is how Lean finds Mathlib.',
          { shell: 'cd maths_workbook\ncode .', name: 'Terminal · open the workbook in VS Code' },
          'If `code` is not found, choose File, then Open Folder, in VS Code, and pick `maths_workbook`. Now create a file called `Scratch.lean` in that folder, beside `lakefile.toml`, and type this into it. It is the file where you will try the code of every lesson.',
          { code: lean`module

public import Mathlib

public section

#eval 2 + 2`, name: 'Scratch.lean' },
          'The three header commands appear in every Lean file in this course, including the labs. `module` says that the file uses Lean’s module system, as Mathlib does. `public import Mathlib` loads Mathlib. `public section` makes what follows visible outside the file. They are housekeeping and not mathematics: copy them, and stop thinking about them. If you leave out `module` the file still works, but every check of it begins with a warning:',
          { text: 'warning: Scratch.lean: imports `Mathlib` from package `mathlib`, which is designed for use with the module system; consider adding `module` to the start of this file', unchecked: true },
          'The last line is the one that does something. `#eval` evaluates the expression after it and shows the result. Put the cursor on that line. At the side of the window is a panel that VS Code calls the **Lean InfoView**. This course calls it the **goal panel**, after what it shows once you start proving. For now it shows the result:',
          { text: lean`4` },
          { tip: 'The first time, the panel may take half a minute while Mathlib loads. After that it keeps up with your typing. If there is no panel at all, open the command palette and search for **Lean Infoview**, and choose the command to toggle the Infoview.' },
          'The editor checks the file as you type. Change the line to `#eval 2 + 3` and the panel shows `5`. Change it back, and save the file. At the start of each lesson, keep the header through `public section` and clear the examples below it. When a lesson asks you to repair a line, edit the original so the earlier error disappears. Keep your downloaded lab files separately.',
          'The same file can be checked from a terminal. Run this from inside the `maths_workbook` folder:',
          { shell: 'lake lean Scratch.lean', name: 'Terminal · check one file, from the maths_workbook folder' },
          'It prints the result, and nothing else:',
          { text: lean`4` },
          'The first check takes about 30 seconds while Mathlib loads, and later ones about 6. This is how every lab is checked. What `lake lean` prints for your lab file is the evidence that the lab is done.',
          { pitfall: [
            'If VS Code underlines the `import` line in red, or the terminal check fails at once, look for these words in the message:',
            { text: "unknown module prefix 'Mathlib'", unchecked: true },
            'They mean that Lean is running outside the project, where it cannot find Mathlib. In VS Code, either a different folder is open or `Scratch.lean` was saved somewhere else: open the `maths_workbook` folder itself, and keep the file beside `lakefile.toml`. In the terminal, the cause is plain `lean Scratch.lean`. Use `lake lean Scratch.lean`, which runs Lean with the project’s settings and its copy of Mathlib, as VS Code does, and run it from inside `maths_workbook`.',
          ] },
          'That is the whole setup. In the lab you fetch a file the way every later lab arrives, and check it. Lesson 2 puts the workbook to its first use: fractions, added and multiplied with nothing rounded.',
        ],
      },
    ],
    takeaways: [
      'The 44 lessons take you from exact arithmetic to a quadratic you can factor, solve and explain. Each has reading, five questions and a local lab.',
      'The workbook is one Lake project, `maths_workbook`, pinned to Lean 4.36.0 and Mathlib `v4.36.0`. The install takes about 10.8 GB, most of it Mathlib’s compiled files.',
      'Every Lean file in the course starts with `module`, `public import Mathlib` and `public section`.',
      '`#eval` shows the value of an expression: in the goal panel when the cursor is on its line, and in the terminal from `lake lean File.lean`, run inside the project folder.',
      'Three things go wrong. `lake` is not found: open a new terminal, or put `~/.elan/bin` on the path. The download was interrupted: run `lake exe cache get` in the project folder. Lean cannot find Mathlib: open the `maths_workbook` folder itself, and use `lake lean`.',
    ],
    quiz: [
      {
        q: 'In VS Code, where does the result of `#eval 2 + 2` appear?',
        options: [
          { t: 'In VS Code’s terminal, as soon as the file is saved.', why: 'Saving runs nothing in the terminal. The terminal shows the result only when you run `lake lean Scratch.lean` there yourself.' },
          { t: 'In the goal panel at the side, which VS Code calls the Lean InfoView, when the cursor is on the `#eval` line.', ok: true, why: 'The panel shows what Lean has to say about the line the cursor is on. For an `#eval` line that is the value, `4`.' },
          { t: 'In the file itself: Lean writes `4` at the end of the line.', why: 'Lean never edits your file. The result is shown beside the file, in the panel.' },
          { t: 'In a new file, `Scratch.out`, beside `Scratch.lean`.', why: 'No output file is written. The editor shows the result in the goal panel, and the terminal prints it.' },
        ],
      },
      {
        q: 'Which command checks `Scratch.lean` from a terminal that is in the `maths_workbook` folder?',
        options: [
          { t: '`lean Scratch.lean`', why: 'Plain `lean` does not know where the project keeps Mathlib. It stops at the import, with a message about an unknown module prefix.' },
          { t: '`lake new Scratch.lean math`', why: 'That would create another project, with a large download of its own. `new` was for making the workbook, once.' },
          { t: '`lake exe cache get`', why: 'That fetches Mathlib’s compiled files. It is the repair for an interrupted download, and it checks nothing of yours.' },
          { t: '`lake lean Scratch.lean`', ok: true, why: 'Lake runs Lean with the project’s settings and its copy of Mathlib, as VS Code does.' },
        ],
      },
      {
        q: 'Creating the project takes one large download, about 7.3 GB once it is on disk. What is it?',
        options: [
          { t: 'All the course’s lab files.', why: 'A lab file is a few kilobytes. You fetch them one at a time, as you reach each lesson.' },
          { t: 'elan.', why: 'elan is a small tool that fetches versions of Lean. Lean 4.36.0 is 3.0 GB, and it is a separate download from Mathlib.' },
          { t: 'VS Code and its Lean 4 extension.', why: 'Those are installed separately, before the project exists, and they are far smaller.' },
          { t: 'Mathlib, compiled in advance, so that nothing has to be compiled on your machine.', ok: true, why: 'Mathlib is the library of mathematics the course uses. It arrives as about nine thousand compiled files, inside the project’s `.lake` folder.' },
        ],
      },
      {
        q: 'You have just installed elan, and the terminal answers `command not found: lake`. What do you try first?',
        options: [
          { t: 'Open a new terminal. If `lake` is still not found, add `~/.elan/bin` to the path in the shell’s startup file.', ok: true, why: 'elan puts `lake` in `~/.elan/bin` and adds that folder to the path, but a terminal reads the path when it starts. One that was already open has the old path.' },
          { t: 'Install Lake by itself, with `pip install lake`.', why: 'Lake is not a Python package. It comes with Lean, and elan has already put it in `~/.elan/bin`.' },
          { t: 'Run the install command again, with `sudo`.', why: 'elan installs into your home folder and needs no administrator rights. Installing it twice does not change the path of a terminal that is already open.' },
          { t: 'Skip Lake: make a folder called `maths_workbook` by hand and put `Scratch.lean` in it.', why: 'A folder is not a project. Without the `lakefile.toml` and the Mathlib files that `lake new` sets up, Lean cannot find Mathlib.' },
        ],
      },
      {
        q: 'Every Lean file in this course starts with `module`, `public import Mathlib` and `public section`. What are those three lines for?',
        options: [
          { t: 'They download Mathlib each time the file is checked.', why: 'Mathlib was downloaded once, when the project was created. The import reads files that are already on your disk.' },
          { t: 'They load Mathlib in the way Mathlib expects, so that the file can use it and is checked without a warning.', ok: true, why: '`public import Mathlib` loads the library, `module` puts the file in Lean’s module system, where Mathlib is, and `public section` makes what follows visible. It is housekeeping, the same in every file.' },
          { t: 'They tell Lean which version of Lean to use.', why: 'The version is named in the project’s `lean-toolchain` file, not in each Lean file.' },
          { t: 'They are comments, and Lean ignores them.', why: 'Lean acts on all three. Without the import, nothing from Mathlib is available. Without `module`, every check begins with a warning.' },
        ],
      },
    ],
    challenges: [{
      id: 'lab-01-setup', kind: 'lab', level: 'core', title: 'Fetch a lab and check it',
      prompt: [
        'This lab tests your setup, and it is a rehearsal: every later lab reaches you, and is checked, in exactly this way. It has four exercises, and you may have done the first two already.',
        '**Exercise 1** is the install of section 3: elan, then VS Code with the Lean 4 extension. **Exercise 2** is the project of section 4. They are done when `elan --version` prints a version number in a new terminal, and VS Code has the `maths_workbook` folder open, with `lakefile.toml` and your `Scratch.lean` in it.',
        '**Exercise 3.** Put the lab file in the `maths_workbook` folder, beside `Scratch.lean`. Use the download link, or fetch the file from a terminal that is in that folder.',
        ...fetchLab('01'),
        'Open `Lab01.lean` in VS Code and read its opening comment. Put the cursor on each of its two `#eval` lines in turn, and read the result in the goal panel. Then check the same file from the terminal.',
        checkLab('01'),
        'It prints the same two results and nothing else. Write both pairs in the notebook.',
        '**Exercise 4.** Record what you installed. Run this in the `maths_workbook` folder, and paste what it prints into the notebook.',
        { shell: 'lake --version', name: 'Terminal · the versions of Lake and Lean' },
        'It names Lean version 4.36.0. When this lab was checked it printed:',
        { text: 'Lake version 5.0.0-src+611c117 (Lean version 4.36.0)', unchecked: true },
        'Mathlib’s version is recorded in the project’s `lake-manifest.json`: find the entry whose name is `mathlib`, and note its `inputRev`, which should be `v4.36.0`. Add how long the download took, and how long `Lab01.lean` took to check the first time and the second.',
        { details: 'If something went wrong', body: [
          { table: { head: ['What you see', 'Cause', 'What to do'], rows: [
            ['`command not found: lake`', 'The folder `~/.elan/bin` is not on the path.', 'Open a new terminal. If that does not help, add the folder to the path, as section 3 shows.'],
            ['A check that does not finish, and a count of Mathlib files being compiled', 'The download of Mathlib’s compiled files was interrupted.', 'Stop it with Ctrl+C, and run `lake exe cache get` in the `maths_workbook` folder, as section 4 shows.'],
            ['`unknown module prefix \'Mathlib\'`', 'Lean is running outside the project.', 'Open the `maths_workbook` folder itself in VS Code. In the terminal, use `lake lean`, from inside that folder.'],
          ] } },
        ] },
        'You are done when the command prints the two results of exercise 3, and no errors or warnings.',
        solution('01'),
      ],
      hints: [
        'Exercise 3: if the file was saved somewhere else, such as your Downloads folder, move it into `maths_workbook`. Run `ls` in the terminal: it should list `Lab01.lean`, `Scratch.lean` and `lakefile.toml` together.',
        'If the goal panel shows nothing for an `#eval` line, wait. The first time a file is opened, Mathlib takes about half a minute to load. Then click on the line again.',
        'If the terminal check fails at once, you ran plain `lean`, or the terminal is in another folder. Run `pwd` to see where it is, and use `lake lean Lab01.lean` from inside `maths_workbook`.',
      ],
      checks: [
        '`elan --version` prints a version number in a new terminal, and VS Code has the Lean 4 extension.',
        'The `maths_workbook` folder holds `lakefile.toml`, `Scratch.lean` and `Lab01.lean` side by side.',
        'The goal panel showed a result for each of the two `#eval` lines of `Lab01.lean`.',
        '`lake lean Lab01.lean` prints the same two results, and no errors or warnings.',
        '`lake --version` names Lean version 4.36.0, and what it printed is in the notebook.',
      ],
      notes: [
        { label: 'Exercise 3: what Lean printed', placeholder: 'The two results from the goal panel, and what lake lean printed in the terminal.' },
        { label: 'Exercise 4: versions and times', placeholder: 'What lake --version printed, the inputRev of mathlib in lake-manifest.json, how long the download took, and how long Lab01.lean took to check the first and second time.' },
      ],
    }],
  });
})();
