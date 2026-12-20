// The Lean workspace in a lab tab: an editor holding the lab file, whether Lean is ready, a Check
// button, and what Lean reported. engine/lab/notebook.js shows it when the page names a checking service, which
// engine/lean/runtime.js talks to. The starters come from lab/starters.js.
window.CLeanWorkspace = (() => {
  'use strict';

  const { element, icon, button, createEditor } = window.CUI;
  const count = (number, noun) => `${number} ${noun}${number === 1 ? '' : 's'}`;

  // What the bar above the editor says about the service, by CLean.state: a state, as
  // engine/core/styles.css names them, and its text. It says nothing when the state is not known.
  const readinessOf = {
    starting: ['running', 'Lean is starting…'],
    ready: ['success', 'Lean is ready'],
    unavailable: ['error', 'Lean is unavailable'],
  };

  // The status line for an answer from CLean.check(): its state, as engine/core/styles.css
  // names them, and its text.
  function describe({ status, counts, exitCode }) {
    if (status === 'timeout') return ['error', 'Stopped: the check ran past the time limit.'];
    if (status === 'rejected') return ['error', counts.errors ? `Lean reported ${count(counts.errors, 'error')}.` : `Lean stopped unexpectedly (exit status ${exitCode}).`];
    if (status === 'incomplete') return ['warning', `No errors. ${count(counts.holes, 'hole')} left to fill.`];
    return ['success', `Lean accepted this file: no errors and no holes left.${counts.warnings ? ` It reported ${count(counts.warnings, 'warning')}.` : ''}`];
  }

  // Where a message points, as an offset into `text`. Lean counts a column in characters, and a
  // JavaScript string counts some characters (such as 𝕜) as two.
  function offsetOf(text, { line, column }) {
    const lines = text.split('\n');
    const before = lines.slice(0, line - 1).reduce((total, item) => total + item.length + 1, 0);
    const within = [...(lines[line - 1] ?? '')].slice(0, column).join('').length;
    return Math.min(before + within, text.length);
  }

  function create({ lab, state, persist }) {
    const number = lab.id.match(/^lab-(\d\d)-/)?.[1];
    const file = `Lab${number}.lean`;
    const starter = window.C_LAB_FILES?.[file];
    if (!window.CLean?.available || !number || typeof starter !== 'string') return null;

    let checking = false;
    let result = null; // { source, state, message, answer? }
    let warmed = 0;
    let tick = 0;

    const editor = createEditor({
      value: state.draft ?? starter,
      label: `Edit ${file}`,
      lang: 'lean',
      minRows: 12,
      maxRows: 34,
      onInput(value) {
        if (value === starter) delete state.draft;
        else state.draft = value;
        persist();
        // Keeps the service awake for someone who is still working. Not on every keystroke: while
        // the service is down, each call would be a request.
        if (Date.now() - warmed > 30000) warm();
        update();
      },
      onRun: () => check.click(),
    });

    function warm() {
      warmed = Date.now();
      window.CLean.warm();
    }

    const reset = button('Reset', 'quiet', () => {
      editor.value = starter;
      delete state.draft;
      result = null;
      persist();
      update();
    }, 'reset');

    const download = button('Download', 'quiet', () => {
      const url = URL.createObjectURL(new Blob([editor.value], { type: 'text/plain' }));
      const link = element('a');
      link.href = url;
      link.download = file;
      document.body.append(link);
      link.click();
      link.remove();
      // Some browsers read the address after the click returns.
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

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
        showMessages();
        update();
      }
    }, 'play');

    const filename = element('span', 'code-filename');
    filename.append(icon('code'), element('span', '', file));
    const readiness = element('p');
    readiness.setAttribute('role', 'status');
    // Beside the status and not in it, so that a screen reader does not read out every second.
    const waited = element('span', 'lean-waited');
    waited.setAttribute('aria-hidden', 'true');
    const service = element('div', 'lean-service');
    service.append(readiness, waited);
    const actions = element('div', 'code-card-actions');
    actions.append(reset, download, check);
    const bar = element('div', 'code-card-bar');
    bar.append(filename, service, actions);

    const status = element('p', 'runtime-status');
    status.setAttribute('role', 'status');
    const list = element('ol', 'lean-messages');
    const output = element('pre', 'lean-output');
    output.tabIndex = 0;
    output.setAttribute('aria-label', 'Other output from Lean');
    const results = element('div', 'lean-results');
    results.append(status, list, output);

    const card = element('div', 'code-card lean-card');
    card.append(bar, editor.node, results);
    const workspace = element('section', 'lean-workspace');
    workspace.append(
      element('h2', 'section-title', 'Lean workspace'),
      element('p', 'workspace-note', `Edit ${file} here and press Check. Checking sends the file to this course's Lean checker and shows what Lean reports. Nothing needs installing.`),
      card,
    );

    function showMessages() {
      const answer = result?.answer;
      list.replaceChildren(...(answer?.messages ?? []).map(message => {
        const severity = ['error', 'warning'].includes(message.severity) ? message.severity : 'information';
        const item = element('li', `lean-message is-${severity}`);
        const where = element('button', 'lean-message-where', `line ${message.line}`);
        where.type = 'button';
        where.addEventListener('click', () => {
          const { input } = editor;
          const offset = offsetOf(editor.value, message);
          editor.focus();
          input.setSelectionRange(offset, offset);
          // Moving the cursor does not scroll the editor to it.
          const height = parseFloat(getComputedStyle(input).lineHeight);
          const top = (input.value.slice(0, offset).split('\n').length - 1) * height;
          if (top < input.scrollTop || top + 2 * height > input.scrollTop + input.clientHeight) input.scrollTop = Math.max(0, top - input.clientHeight / 3);
        });
        item.append(where, element('pre', 'lean-message-text', message.text));
        return item;
      }));
      if (answer?.truncated) list.append(element('li', 'lean-message', 'Some output was left out because there was too much of it.'));
      output.textContent = answer?.output ?? '';
    }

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
        : result ? `${result.message}${stale ? ' (before your latest edit)' : ''}` : '';
      status.className = `runtime-status${checking ? ' is-running' : result ? ` is-${result.state}` : ''}`;
      if (status.textContent !== message) status.textContent = message;
      list.hidden = !result || !list.children.length;
      output.hidden = !result || !output.textContent;
      results.hidden = !checking && !result;
      check.disabled = checking;
      check.querySelector('.button-label').textContent = checking ? 'Checking…' : 'Check';
      reset.hidden = editor.value === starter && !result;
    }

    update();
    showReadiness();
    // Lasts until the learner leaves this lab.
    const unsubscribe = window.CLean.subscribe(() => {
      if (!workspace.isConnected) return unsubscribe();
      showReadiness();
      if (checking) update();
    });
    // Opening a lab is the clearest sign that a check is coming.
    warm();
    return workspace;
  }

  return { create };
})();
