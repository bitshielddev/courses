// Part 1. A sample lesson from tools/new-course.mjs --language python: a feature that runs, one
// that is meant to fail, the question kinds and a graded challenge. It passes the checks.
// Replace it with the course's own lessons. The files every run starts from are in projects/,
// packed into lessons/00-projects.js by `node tools/python-projects.mjs <id>`.
(() => {
  const g = String.raw; // g`…` keeps backslashes as written
  const part = 'Part 1 · Getting started';

  (window.C_LESSONS ||= []).push(
    {
      id: 'getting-started',
      title: 'Sample lesson',
      category: part,
      minutes: 10,
      summary: 'A placeholder that shows the lesson format. Replace it.',
      topics: ['Sample'],
      sections: [
        {
          title: 'A feature you can run',
          body: [
            'Prose is a plain string. It supports `code` and **bold**, nothing else. A run cell is a feature file; Run gives it to behave, beside the files of the course\'s project.',
            { run: g`Feature: Basket
  Scenario: Adding one item
    Given an empty basket
    When I add a lamp
    Then the basket holds 1 items
`, name: 'features/basket.feature', expect: `Feature: Basket

  Scenario: Adding one item
    Given an empty basket ... passed
    When I add a lamp ... passed
    Then the basket holds 1 items ... passed

1 feature passed, 0 failed, 0 skipped
1 scenario passed, 0 failed, 0 skipped
3 steps passed, 0 failed, 0 skipped
` },
            { compare: 'How this differs from pytest.' },
          ],
        },
        {
          title: 'A feature that fails',
          body: [
            'A cell with `exits: 1` is meant to fail. The page shows the output recorded when the course was checked, before anyone presses Run.',
            { run: g`Feature: Basket
  Scenario: Counting wrongly
    Given an empty basket
    When I add a lamp
    Then the basket holds 2 items
`, name: 'features/basket.feature', exits: 1 },
          ],
        },
      ],
      takeaways: ['The one thing to remember from this lesson.'],
      quiz: [
        {
          q: 'Which keyword starts the steps that describe the outcome?',
          options: [
            { t: '`Then`', ok: true, why: 'Outcomes come after the action, under `Then`.' },
            { t: '`Given`', why: '`Given` sets up the state before the action.' },
          ],
        },
        {
          kind: 'predict',
          q: 'What line does behave print to count the scenarios?',
          name: 'features/basket.feature',
          format: 'scenarios',
          code: g`Feature: Basket
  Scenario: One
    Given an empty basket
    Then the basket holds 0 items

  Scenario: Two
    Given an empty basket
    When I add a lamp
    Then the basket holds 2 items
`,
          exits: 1,
          answer: '1 scenario passed, 1 failed, 0 skipped',
          explain: 'The second scenario expects 2 items after adding one, so it fails.',
        },
        {
          kind: 'multi',
          q: 'Which of these are step keywords?',
          options: [
            { t: '`Given`', ok: true },
            { t: '`And`', ok: true },
            { t: '`Feature`', why: 'It names the file\'s subject. It is followed by a colon, not a step.' },
          ],
          hint: 'There are two.',
        },
      ],
      challenges: [
        {
          id: 'finish-the-scenario',
          title: 'Finish the scenario',
          level: 'warm-up',
          file: 'features/basket.feature',
          prompt: [
            'Add the `Then` step that checks the basket holds 2 items after two are added.',
          ],
          starter: g`Feature: Basket
  Scenario: Adding two items
    Given an empty basket
    When I add a lamp
    And I add a kettle
`,
          solution: g`Feature: Basket
  Scenario: Adding two items
    Given an empty basket
    When I add a lamp
    And I add a kettle
    Then the basket holds 2 items
`,
          hints: ['The step catalogue has `the basket holds {count:d} items`.', 'Add `    Then the basket holds 2 items` as the last line.'],
          tests: [
            { label: 'The feature passes', body: g`run = behave()
assert run.ok, run.why()` },
            { label: 'It checks the count', body: g`steps = [step["text"] for pickle in pickles("features/basket.feature") for step in pickle["steps"]]
assert "the basket holds 2 items" in steps, "no step checks that the basket holds 2 items"` },
            { label: 'There is one scenario', body: g`assert len(pickles("features/basket.feature")) == 1, "keep it to one scenario"` },
          ],
        },
      ],
    },
  );
})();
