// Browser checks shared by both Lean courses. The verifier has pointed the page at lean-local.cjs.
module.exports = async function checkWorkspace({ browser, cdp, until, fail, screenshot, course }) {
  const expect = (ok, reason) => { if (!ok) fail('Lean workspace', reason); };
  const click = selector => browser(selector => document.querySelector(selector).click(), selector);
  const read = selector => browser(selector => document.querySelector(selector)?.textContent, selector);
  const check = async (scope = '') => {
    const run = scope + '.lean-card .button-primary';
    await click(run);
    await until(() => browser(run => !document.querySelector(run).disabled, run), 'Lean check', 4000);
  };
  const move = async (part, scope = '') => {
    await browser((part, scope) => {
      const input = document.querySelector(scope + '.lean-card textarea');
      const offset = input.value.indexOf(part);
      if (offset < 0) throw new Error('Missing line: ' + part);
      input.focus({ preventScroll: true });
      input.setSelectionRange(offset, offset);
    }, part, scope);
    await until(() => browser(scope => {
      const input = document.querySelector(scope + '.lean-card textarea');
      const line = input.value.slice(0, input.selectionStart).split('\n').length;
      return document.querySelector(scope + '.lean-modes button[aria-pressed=true]')?.textContent === 'Line ' + line;
    }, scope), 'line at cursor');
  };

  const algebra = course.id === 'lean-intro-algebra';
  // Pick a reading example by its visible source so these checks also exercise real
  // lesson dependencies, in particular the invisible Mathlib header and theorem setup.
  async function example(number, part) {
    const found = await browser((number, part) => {
      document.querySelectorAll('.chapter-item')[number - 1].click();
      document.querySelector('#reading-test')?.removeAttribute('id');
      const block = [...document.querySelectorAll('.lean-example')].find(card => card.querySelector('textarea').value.includes(part));
      if (!block) return false;
      block.id = 'reading-test';
      block.scrollIntoView({ block: 'center' });
      return true;
    }, number, part);
    if (!found) throw new Error('Missing reading example: ' + part);
  }

  const reading = '#reading-test ';
  await example(algebra ? 4 : 1, algebra ? 'example : (1 / 3 + 1 / 6 : ℚ) = 1 / 2' : 'theorem double_eq');
  await screenshot('reading-example');
  await move(algebra ? 'norm_num' : 'unfold double', reading);
  await check(reading);
  expect(await browser(() => !!document.querySelector('#reading-test .lean-panel .is-success')), 'reading proof failed');
  await click(reading + '.lean-goals button');
  await until(() => browser(() => !document.querySelector('#reading-test .lean-goals button').disabled), 'reading proof goals', 4000);
  const goal = await read(reading + '.lean-message-text');
  expect(goal?.includes(algebra ? '⊢ 1 / 3 + 1 / 6 = 1 / 2' : '⊢ double n = n + n'), 'wrong goal in the excerpt: ' + goal);
  if (!algebra) {
    await move('omega', reading);
    expect((await read(reading + '.lean-message-text'))?.includes('⊢ n * 2 = n + n'), 'goal did not follow cursor after unfold');
  }
  await browser(() => document.querySelector('#reading-test').scrollIntoView({ block: 'center' }));
  await screenshot('reading-goals');
  await click(reading + '.lean-expand');
  expect(await browser(() => !!document.querySelector('#reading-test dialog[open] textarea')), 'reading example failed to expand');
  await click(reading + '.lean-expand');
  await until(() => browser(() => !!document.querySelector('#reading-test > .lean-card')), 'restore reading example');
  await click(reading + '.lean-dismiss');
  expect(await browser(() => document.querySelector('#reading-test .lean-panel').hidden), 'could not close reading results');

  await example(algebra ? 7 : 1, algebra ? '#eval cost 4' : '#check double 21 = 42');
  await click(reading + '.lean-context summary');
  expect((await read(reading + '.lean-context')).includes(algebra ? 'def cost' : 'def double'), 'missing included definition');
  await check(reading);
  expect(await read(reading + '.lean-message-where') === 'Line 1' &&
    (await read(reading + '.lean-message-text'))?.includes(algebra ? '11' : 'double 21 = 42 : Prop'), 'dependent example failed or shifted its line numbers');
  expect(await read(reading + '.lean-total') === '1', 'unexpected diagnostic in a one-line example');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 760, deviceScaleFactor: 1, mobile: true });
  await browser(() => document.querySelector('#reading-test').scrollIntoView({ block: 'center' }));
  await screenshot('reading-mobile');
  expect(await browser(() => {
    const card = document.querySelector('#reading-test');
    return document.documentElement.scrollWidth <= 320 &&
      card.querySelector('.lean-panel').getBoundingClientRect().top >= card.querySelector('textarea').getBoundingClientRect().bottom - 1;
  }), 'example overflowed on mobile');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 960, deviceScaleFactor: 1, mobile: false });

  await example(algebra ? 5 : 1, algebra ? 'example : (2 : ℚ) + 2 = 5' : 'theorem double_21_wrong');
  await check(reading);
  expect(await browser(() => !!document.querySelector('#reading-test .lean-expected:not([hidden])') &&
    !!document.querySelector('#reading-test .lean-message.is-error') &&
    document.querySelector('#reading-test .lean-panel .runtime-status').textContent.includes('demonstrates')), 'intentional error not identified');
  const fixed = await browser(algebra => {
    const input = document.querySelector('#reading-test textarea');
    input.value = algebra ? input.value.replace('= 5', '= 4') : input.value.replace('= 43', '= 42');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return input.value;
  }, algebra);
  expect(await browser(() => document.querySelector('#reading-test .lean-expected').hidden &&
    !document.querySelector('#reading-test .lean-message')), 'edited example kept old errors or expected-error label');
  await check(reading);
  await click('#tab-quiz');
  await click('#tab-learn');
  expect(await browser(fixed => document.querySelector('#reading-test textarea')?.value === fixed &&
    !!document.querySelector('#reading-test .lean-panel .is-success'), fixed), 'correction or check lost on tab change');
  await click(reading + '.code-card-actions button');
  expect(await browser(fixed => document.querySelector('#reading-test textarea').value !== fixed &&
    !document.querySelector('#reading-test .lean-expected').hidden, fixed), 'reset failed to restore original example');

  await click('.chapter-item');
  await click('#tab-challenge');
  const first = await browser(() => {
    const input = document.querySelector('.lean-card textarea');
    if (!input) return false;
    return input.value === window.C_LAB_FILES['Lab01.lean'] && !!document.querySelector('.lean-solution:not([open])');
  });
  if (!first) return fail('Lean workspace', 'missing first lab or collapsed reference solution');
  await click('.lean-solution summary');
  await until(() => browser(() => !!document.querySelector('.lean-solution .code-view')), 'reference solution');
  expect(await browser(() => [...document.querySelectorAll('.lean-solution .source-text')].map(s => s.textContent).join('\n') === window.C_LAB_SOLUTIONS['Lab01.lean']), 'wrong solution shown');
  await click('.lean-solution summary');

  await move(algebra ? '#eval 2 + 3 * 4' : '#eval double 21');
  await check();
  const messages = '.lean-messages';
  const printed = '.lean-message-text';
  expect(await read(printed) === (algebra ? '14' : '42'), 'wrong result for the selected evaluation');
  expect(await browser(() => document.querySelectorAll('.lean-message').length === 1), 'unrelated diagnostics visible');
  expect(await browser(() => {
    const editor = document.querySelector('.lean-card textarea').getBoundingClientRect();
    const panel = document.querySelector('.lean-panel').getBoundingClientRect();
    return panel.left >= editor.right - 1 && panel.top === editor.top;
  }), 'desktop results must sit to the right of the editor');
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
  await until(async () => (await read(printed))?.includes(algebra ? '20' : 'double (n : Nat)'), 'next result via keyboard');
  await browser(() => document.querySelector('.lean-workspace').scrollIntoView({ block: 'center' }));
  await screenshot('lean-line');
  await click('.lean-modes button:last-child');
  expect(await browser(() => document.querySelectorAll('.lean-message').length === Number(document.querySelector('.lean-total').textContent) && document.querySelectorAll('.lean-message').length > 1), 'All messages omitted diagnostics');
  await click('.lean-message-where');
  expect(await browser(() => {
    const input = document.querySelector('.lean-card textarea');
    return input === document.activeElement && input.value.slice(input.selectionStart).startsWith('#eval') && document.querySelectorAll('.lean-message').length === 1;
  }), 'message location did not return to the source line');
  await move('Lab 01');
  expect(!await read(messages), 'blank line view retained an earlier result');

  // Lean counts characters, whereas textarea offsets count UTF-16 code units. A range
  // ending at column zero should include the preceding line and exclude the next one.
  expect(await browser(() => {
    const editor = window.CUI.createEditor({ value: '𝒜 x\n  y\nz', label: 'Range test', lang: 'lean' });
    editor.input.setSelectionRange(0, 0);
    const panel = window.CLeanPanel.create(editor);
    panel.update({ messages: [
      { line: 1, column: 2, endLine: 3, endColumn: 0, severity: 'error', text: 'first' },
      { line: 2, column: 2, severity: 'warning', text: 'second' },
    ] }, 'error', 'Two messages');
    const at = offset => {
      editor.input.setSelectionRange(offset, offset);
      editor.input.dispatchEvent(new Event('selectionchange'));
      return [...panel.node.querySelectorAll('.lean-message-text')].map(node => node.textContent).join(' ');
    };
    panel.node.querySelector('.lean-message-where').click();
    return editor.input.selectionStart === 3 && at(7) === 'first second' && at(9) === '';
  }), 'incorrect Unicode column or overlapping diagnostic ranges');

  // Explicit goal inspection should work on a valid proof as well as a term with a hole.
  const source = (algebra ? 'module\n\npublic import Mathlib\n\npublic section\n\n' : '/- Notes -/\nimport Std\n\n')
    + 'def unfinished : Nat :=\n  sorry\n\nexample (n : Nat) : n = n ∧ True := by\n  trace_state\n  constructor\n  · rfl\n  · exact True.intro\n';
  await browser(source => {
    const input = document.querySelector('.lean-card textarea');
    input.value = source;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, source);
  expect(await browser(() => !document.querySelector('.lean-mark') && document.querySelector('.lean-panel .runtime-status').textContent.includes('changed')), 'stale results after editing');
  await move('· rfl');
  await check();
  const status = await read('.lean-panel .runtime-status');
  await click('.lean-goals button');
  await until(() => browser(() => !document.querySelector('.lean-goals button').disabled), 'Lean goals', 4000);
  const goals = await read(messages);
  expect(goals.includes('⊢ n = n') && goals.includes('⊢ True'), 'both proof goals should be visible before the first bullet: ' + goals);
  expect(await browser(source => document.querySelector('.lean-card textarea').value === source, source) && status === await read('.lean-panel .runtime-status'), 'inspecting goals changed draft or verdict');
  await screenshot('lean-goals');
  await click('#tab-learn');
  await click('#tab-challenge');
  expect(await read(messages) === goals, 'returning from the lesson lost the checked goal');
  await click('.lean-expand');
  expect(await browser(() => !!document.querySelector('dialog[open] .lean-card')), 'editor did not expand');
  await click('.lean-expand');
  await until(() => browser(() => !!document.querySelector('.lean-workspace > .lean-card')), 'closing expanded editor');
  await move('trace_state');
  expect(await browser(() => document.querySelectorAll('.lean-message').length === 1), 'duplicate trace and goal');
  await move('  sorry');
  expect(await read(printed) === (algebra ? 'ℕ' : 'Nat'), 'missing expected type at the hole');
  await click('.lean-goals button');
  expect(!await read(messages), 'goals were not hidden');

  await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 760, deviceScaleFactor: 1, mobile: true });
  await click('.lean-modes button:last-child');
  await click('.lean-symbols summary');
  expect(await browser(() => {
    const input = document.querySelector('.lean-card textarea');
    const panel = document.querySelector('.lean-panel');
    return document.documentElement.scrollWidth <= 320 && panel.getBoundingClientRect().top >= input.getBoundingClientRect().bottom - 1;
  }), 'mobile panel did not stack or page overflowed');
  await browser(() => {
    const input = document.querySelector('.lean-card textarea');
    input.focus();
    input.setSelectionRange(0, 0);
  });
  await cdp('Input.insertText', { text: '\\iff' });
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', text: ' ' });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space' });
  expect(await browser(() => document.querySelector('.lean-card textarea').value.startsWith('↔')), 'Lean shortcut did not insert ↔');
  await click('.lean-keys button');
  expect(await browser(() => document.querySelector('.lean-card textarea').value.startsWith('↔ℕ')), 'symbol button lost cursor position');
  await click('.lean-card .code-card-actions button');
  expect(await browser(() => document.querySelector('.lean-card textarea').value === window.C_LAB_FILES['Lab01.lean'] && !document.querySelector('.lean-message')), 'reset did not restore the starter');
  await click('.lean-card .code-card-actions button');
  expect(await browser(() => document.querySelector('.lean-card textarea').value.startsWith('↔ℕ')), 'undo reset lost draft');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 960, deviceScaleFactor: 1, mobile: false });

  // Simulate the saved answers of a returning learner before the lab was replaced.
  const revised = await browser(() => {
    const index = window.C_LESSONS.findIndex(lesson => lesson.challenges[0].progressKey);
    if (index < 0) return false;
    document.querySelectorAll('.chapter-item')[index].click();
    document.querySelector('#tab-challenge').click();
    const lesson = window.C_LESSONS[index];
    const key = document.body.dataset.storageKey;
    const saved = JSON.parse(localStorage.getItem(key));
    saved.lessons[lesson.id] = {
      quiz: Object.fromEntries(lesson.quiz.map((_, i) => [i, { passed: true }])),
      challenges: { [lesson.challenges[0].id]: { passed: true, checks: [true], draft: '-- earlier draft', notes: ['earlier note'] } },
    };
    localStorage.setItem(key, JSON.stringify(saved));
    return true;
  });
  if (revised) {
    await cdp('Page.reload');
    await until(() => browser(() => !!document.querySelector('.lean-archive')), 'previous lab work');
    expect(await browser(() => {
      const archive = document.querySelector('.lean-archive').textContent;
      const lesson = window.C_LESSONS.find(lesson => lesson.challenges[0].progressKey);
      const count = lesson.quiz.filter(question => !question.progressKey).length;
      const file = document.querySelector('.lean-card .code-filename').textContent;
      return archive.includes('-- earlier draft') && archive.includes('earlier note')
        && document.querySelector('.lean-card textarea').value === window.C_LAB_FILES[file]
        && !document.querySelector('.lab-check input:checked')
        && document.querySelector('#tab-quiz').getAttribute('aria-label').includes(count + ' of ' + lesson.quiz.length);
    }), 'old answers were lost or applied to replacement exercises');
  }
};
