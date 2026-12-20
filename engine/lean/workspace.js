// The Lean workspace in a lab tab. Drafts live in the notebook. Only an explicit Check or
// Show goals sends code to the checker. Cursor movement works from the last answer.
window.CLeanWorkspace = (() => {
  'use strict';

  const { element, icon, button, createEditor, codeView, copyText } = window.CUI;
  // Keep one editor, including its cursor and checked results, while the learner consults
  // the reading or questions. Only the draft and notebook are persisted across page loads.
  let recent;
  const count = (number, noun) => `${number} ${noun}${number === 1 ? '' : 's'}`;
  const readinessOf = {
    starting: ['running', 'Lean is starting…'],
    ready: ['success', 'Lean is ready'],
    unavailable: ['error', 'Lean is unavailable'],
  };

  function describe({ status, counts, exitCode, truncated }) {
    if (status === 'timeout') return ['error', 'Lean stopped at the time limit.'];
    if (truncated) return ['warning', 'Lean cut off some output. The results may be incomplete.'];
    if (status === 'rejected') return ['error', counts.errors ? `Lean reported ${count(counts.errors, 'error')}.` : `Lean stopped unexpectedly (exit status ${exitCode}).`];
    // Lean emits one hasSorry warning per declaration, even for several holes in one proof.
    if (status === 'incomplete') return ['warning', `No errors. ${count(counts.holes, 'declaration')} still ${counts.holes === 1 ? 'uses' : 'use'} sorry.`];
    return ['success', `Lean accepted this file. No errors or holes.${counts.warnings ? ` ${count(counts.warnings, 'warning')}.` : ''}`];
  }

  // Only the symbols needed in the courses. Keep this list and the insert buttons in sync.
  const symbols = {
    N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', a: 'α', b: 'β', sqrt: '√', le: '≤', ge: '≥', ne: '≠',
    in: '∈', to: '→', l: '←', iff: '↔', and: '∧', or: '∨', not: '¬', all: '∀', ex: '∃',
    '<': '⟨', '>': '⟩', '.': '·', _0: '₀', _1: '₁', _2: '₂', times: '×', notin: '∉', ulc: '⌜', urc: '⌝',
  };

  function symbolHelp(editor) {
    const { input } = editor;
    input.addEventListener('keydown', event => {
      if (event.key !== ' ' || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
      const end = input.selectionEnd;
      if (input.selectionStart !== end) return;
      const shortcut = input.value.slice(0, end).match(/\\(\w+|[<>.])$/);
      if (!shortcut || !Object.hasOwn(symbols, shortcut[1])) return;
      event.preventDefault();
      editor.replace(end - shortcut[0].length, end, symbols[shortcut[1]]);
    });
    const details = element('details', 'lean-symbols');
    const keys = element('div', 'lean-keys');
    details.append(element('summary', '', 'Lean symbols'), element('p', '', 'Choose a symbol to insert it, or type its shortcut and press Space.'), keys);
    for (const [key, symbol] of Object.entries(symbols)) {
      const insert = element('button');
      insert.type = 'button';
      insert.append(element('strong', '', symbol), element('span', '', '\\' + key));
      insert.addEventListener('click', () => editor.replace(input.selectionStart, input.selectionEnd, symbol));
      keys.append(insert);
    }
    return details;
  }

  function reference(source) {
    const details = element('details', 'hint-details lean-solution');
    details.append(element('summary', '', 'Compare with a reference solution'));
    details.addEventListener('toggle', () => {
      const card = element('div', 'code-card');
      const code = codeView(source, { numbered: true, lang: 'lean' });
      code.setAttribute('aria-label', 'Reference solution');
      card.append(code);
      details.append(element('p', '', 'Try the exercises first. Compare each step with your own approach. Different proofs can be correct.'), card);
    }, { once: true });
    return details;
  }

  function create({ lab, state, persist, previous }) {
    if (recent?.state === state) return recent.resume();
    recent?.dispose();
    const number = lab.id.match(/^lab-(\d\d)-/)?.[1];
    const file = `Lab${number}.lean`;
    const starter = window.C_LAB_FILES?.[file];
    const solution = window.C_LAB_SOLUTIONS?.[file];
    if (!window.CLean?.available || !number || typeof starter !== 'string') return null;

    let checking = false;
    let result = null;
    let warmed = 0;
    let tick = 0;
    let beforeReset;

    const editor = createEditor({
      value: state.draft ?? starter,
      label: `Edit ${file}`,
      lang: 'lean',
      minRows: 12,
      maxRows: 34,
      onInput(value) {
        beforeReset = undefined;
        if (value === starter) delete state.draft;
        else state.draft = value;
        persist();
        if (Date.now() - warmed > 30000) warm();
        update();
      },
      onRun: () => check.click(),
    });

    function warm() {
      warmed = Date.now();
      window.CLean.warm();
    }

    editor.input.setSelectionRange(0, 0);
    const panel = window.CLeanPanel.create(editor);
    const reset = button('Reset', 'quiet', () => {
      if (beforeReset !== undefined) {
        state.draft = beforeReset;
        beforeReset = undefined;
      } else {
        beforeReset = state.draft;
        delete state.draft;
      }
      editor.show(state.draft ?? starter, { lang: 'lean' });
      editor.input.setSelectionRange(0, 0);
      result = null;
      persist();
      update();
    }, 'reset');
    const copy = button('Copy', 'quiet', () => copyText(editor.value, copy), 'copy');
    const check = button('Check', 'primary', async () => {
      const source = editor.value;
      checking = true;
      result = null;
      update();
      try {
        const answer = await window.CLean.check(source);
        const [kind, message] = describe(answer);
        result = { source, state: kind, message, answer };
      } catch (error) {
        result = { source, state: 'error', message: error.message };
      } finally {
        checking = false;
        update();
      }
    }, 'play');
    check.title = 'Check the file (Ctrl or ⌘ + Enter)';

    const filename = element('span', 'code-filename');
    filename.append(icon('code'), element('span', '', file));
    const readiness = element('p');
    readiness.setAttribute('role', 'status');
    // Keep the changing count out of the screen reader's live region.
    const waited = element('span', 'lean-waited');
    waited.setAttribute('aria-hidden', 'true');
    const service = element('div', 'lean-service');
    service.append(readiness, waited);
    const actions = element('div', 'code-card-actions');
    // A full-width view for long lines, without cloning the draft or losing editor state.
    const dialog = element('dialog', 'lean-expanded');
    dialog.setAttribute('aria-label', 'Lean workspace');
    const expand = button('Expand', 'quiet', () => {
      if (dialog.open) return dialog.close();
      dialog.append(card);
      expand.querySelector('.button-label').textContent = 'Restore';
      dialog.showModal();
      editor.focus();
    });
    expand.classList.add('lean-expand');
    dialog.addEventListener('close', () => {
      dialog.before(card);
      expand.querySelector('.button-label').textContent = 'Expand';
      expand.focus();
    });
    actions.append(reset, expand, copy, check);
    const bar = element('div', 'code-card-bar');
    bar.append(filename, service, actions);

    const split = element('div', 'lean-split');
    split.append(editor.node, panel.node);
    const card = element('div', 'code-card lean-card');
    card.append(bar, split, symbolHelp(editor));
    const workspace = element('section', 'lean-workspace');
    const older = element('p', 'workspace-note', 'This is an earlier draft. Copy any edits you want to keep, then use Reset to open the updated exercises.');
    workspace.append(
      element('h2', 'section-title', 'Lean workspace'),
      element('p', 'workspace-note', 'Check sends your file to Lean. Move the cursor to inspect a line. Check again after edits (Ctrl + Enter or ⌘ + Enter).'),
      older, card, dialog,
    );
    // The cinema exercise and the sorting capstone replace different activities. Retain
    // the learner's earlier work separately from the new starter and notebook.
    const saved = [previous?.draft, ...(previous?.notes ?? [])].filter(value => value?.trim());
    if (saved.length) {
      const archive = element('details', 'hint-details lean-archive');
      archive.append(element('summary', '', 'Your work from the previous version of this lab'));
      for (const text of saved) archive.append(element('pre', 'notebook-entry', text));
      workspace.append(archive);
    }
    if (typeof solution === 'string') workspace.append(reference(solution));

    function showReadiness() {
      clearTimeout(tick);
      const [kind, message] = readinessOf[window.CLean.state] ?? ['', ''];
      readiness.className = `runtime-status${kind && ` is-${kind}`}`;
      if (readiness.textContent !== message) readiness.textContent = message;
      const starting = window.CLean.state === 'starting';
      const elapsed = Date.now() - window.CLean.since;
      waited.textContent = starting ? `${Math.floor(elapsed / 1000)} s` : '';
      if (starting) tick = setTimeout(() => workspace.isConnected && showReadiness(), 1000 - elapsed % 1000);
    }

    function update() {
      const stale = result && result.source !== editor.value;
      const message = checking
        ? window.CLean.state === 'starting' ? 'Lean is starting. The first check can take a minute or so.' : 'Lean is checking the file…'
        : stale ? 'File changed. Press Check to update the results.' : result?.message ?? '';
      panel.update(stale ? null : result?.answer ?? null, checking ? 'running' : stale ? 'warning' : result?.state, message);
      check.disabled = reset.disabled = checking;
      check.querySelector('.button-label').textContent = checking ? 'Checking…' : 'Check';
      reset.hidden = editor.value === starter && !result && beforeReset === undefined;
      reset.querySelector('.button-label').textContent = beforeReset !== undefined ? 'Undo reset' : 'Reset';
      older.hidden = !/\blean Lab\d\d\.lean\b/.test(state.draft ?? '');
    }

    update();
    const unsubscribe = window.CLean.subscribe(() => {
      if (!workspace.isConnected) return;
      showReadiness();
      if (checking) update();
    });
    recent = {
      state,
      resume() {
        showReadiness();
        if (checking) update();
        warm();
        return workspace;
      },
      dispose() {
        clearTimeout(tick);
        unsubscribe();
      },
    };
    return recent.resume();
  }

  return { create };
})();
