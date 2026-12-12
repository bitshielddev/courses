// What every lesson in this course shares: the names of the parts, and the blocks each lab uses,
// so that all 44 lessons state them one way.
window.ALGEBRA = (() => {
  // A lesson's `category`. The sidebar groups lessons by it.
  const parts = [
    null,
    'Part 1 · Numbers and claims',
    'Part 2 · Expressions and identities',
    'Part 3 · Linear equations',
    'Part 4 · Inequalities',
    'Part 5 · Division and fractions',
    'Part 6 · Powers and roots',
    'Part 7 · Functions and lines',
    'Part 8 · Quadratics',
  ];

  // How to get lab NN ('01', '02', …) into the workbook project, and how to check it.
  function fetchLab(number) {
    const file = `Lab${number}.lean`;
    const link = `lab/${file}`;
    // Use the same copy as the download link, including in a LAN preview or on disk.
    const url = new URL(window.location.href.startsWith('file:') ? link : '/' + link, window.location.href).href.replaceAll("'", '%27');
    return [
      { link, label: `Download ${file}`, download: file },
      { shell: `curl -fLO '${url}'`, name: 'Terminal · or fetch it from inside the maths_workbook folder' },
    ];
  }
  const checkLab = number => ({ shell: `lake lean Lab${number}.lean`, name: 'Terminal · check the lab from the maths_workbook folder' });
  const solution = number => ({
    details: 'Compare with a reference solution',
    body: [
      'Try the exercises first and use the hints if you get stuck. Compare your calculations and explanations with the worked file. Where a proof is required, check that your statement answers the exercise and that Lean accepts your completed proof.',
      { link: `lab/solutions/Lab${number}.lean`, label: `Download the solutions to lab ${number}`, download: `Lab${number}-solutions.lean` },
    ],
  });

  return { parts, fetchLab, checkLab, solution };
})();
