// The line view and the full diagnostic list share one answer. Moving the caret is local.
window.CLeanPanel = (() => {
  'use strict';

  const { element, button, tokenize } = window.CUI;

  // A diagnostic range is half open. Single positions and zero-width ranges still mark a line.
  function covers(message, line) {
    if (message.line === line) return true;
    return line > message.line && (line < message.endLine || (line === message.endLine && message.endColumn !== 0));
  }

  // Lean counts Unicode code points. A textarea's selection counts UTF-16 code units.
  function offsetOf(text, { line, column }) {
    const lines = text.split('\n');
    const before = lines.slice(0, line - 1).reduce((total, item) => total + item.length + 1, 0);
    const within = [...(lines[line - 1] ?? '')].slice(0, column).join('').length;
    return Math.min(before + within, text.length);
  }

  function hasProof(source) {
    let found = false;
    tokenize(source, (text, token) => {
      if (token === 'hole' || (token === 'keyword' && text === 'by')) found = true;
    }, 'lean');
    return found;
  }

  function create(editor, { readGoals = window.CLeanGoals.read, dismiss } = {}) {
    const { input } = editor;
    let line = 1;
    let all = false;
    let answer;
    let goals;
    let showGoals = false;
    let loading = false;

    // One layer behind the shared editor, aligned with the unwrapped source and its gutter.
    const marks = element('div', 'lean-marks');
    const current = element('div', 'lean-current');
    const track = element('div', 'lean-track');
    track.setAttribute('aria-hidden', 'true');
    track.append(current, marks);
    editor.node.prepend(track);
    const sync = () => { track.style.transform = `translateY(${-input.scrollTop}px)`; };
    input.addEventListener('scroll', sync);

    const node = element('section', 'lean-panel');
    node.setAttribute('aria-label', 'Lean results');
    const modes = element('div', 'lean-modes');
    const here = button('Line 1', 'quiet', () => display(false));
    const every = button('All messages', 'quiet', () => display(true));
    const total = element('span', 'lean-total');
    every.append(total);
    modes.append(here, every);
    const close = dismiss && button('', 'quiet', dismiss, 'cross');
    if (close) {
      close.classList.add('lean-dismiss');
      close.setAttribute('aria-label', 'Close results');
      close.title = 'Close results';
      modes.append(close);
    }
    const status = element('p', 'runtime-status');
    status.setAttribute('role', 'status');
    const body = element('div', 'lean-panel-body');
    const list = element('ol', 'lean-messages');
    list.setAttribute('aria-live', 'polite');
    const output = element('pre', 'lean-output');
    output.tabIndex = 0;
    output.setAttribute('aria-label', 'Other output from Lean');
    const hint = element('p', 'lean-hint');
    const next = button('', 'quiet', () => jump(nextMessage()));
    body.append(list, output, hint, next);

    const footer = element('div', 'lean-goals');
    const toggle = button('Show goals', 'secondary', loadGoals, 'layers');
    const note = element('p', 'lean-hint');
    note.setAttribute('role', 'status');
    footer.append(toggle, note);
    node.append(modes, status, body, footer);

    function jump(message, focus = true) {
      const offset = offsetOf(input.value, message);
      if (focus) editor.focus();
      input.setSelectionRange(offset, offset);
      follow();
      // setSelectionRange alone does not scroll the textarea to the new position.
      const height = parseFloat(getComputedStyle(input).lineHeight);
      const top = (line - 1) * height;
      if (top < input.scrollTop || top + 2 * height > input.scrollTop + input.clientHeight) {
        input.scrollTop = Math.max(0, top - input.clientHeight / 3);
      }
    }

    // A reader checking a fresh example may not have touched the editor. Reveal
    // the first result without opening the on-screen keyboard or moving a selection.
    function reveal(messages) {
      if (dismiss && messages.length && input.selectionEnd === 0 && !messages.some(m => covers(m, line))) {
        jump(messages[0], false);
      }
    }

    function item(message) {
      const severity = ['error', 'warning'].includes(message.severity) ? message.severity : 'information';
      const row = element('li', `lean-message is-${severity}`);
      const where = element('button', 'lean-message-where', `Line ${message.line}`);
      where.type = 'button';
      where.addEventListener('click', () => jump(message));
      const trace = message.kind === 'trace' && /^\s*trace_state\b/.test(input.value.split('\n')[message.line - 1]);
      const label = message.kind === 'lab.goals' ? 'Goals before this step'
        : message.kind === 'lab.expected' ? 'Expected type for sorry'
        : trace ? 'Proof state' : severity === 'error' ? 'Error' : severity === 'warning' ? 'Warning' : 'Result';
      const text = trace && !message.text.trim() ? 'No goals remaining' : message.text;
      row.append(where, element('span', 'lean-message-label', label), element('pre', 'lean-message-text', text));
      return row;
    }

    function entries() {
      return showGoals ? goals.concat(answer.messages) : answer.messages;
    }

    function nextMessage() {
      const byLine = entries().slice().sort((a, b) => a.line - b.line);
      return byLine.find(message => message.line > line) ?? byLine[0];
    }

    function display(expanded) {
      all = expanded;
      here.querySelector('.button-label').textContent = `Line ${line}`;
      here.setAttribute('aria-pressed', String(!all));
      every.setAttribute('aria-pressed', String(all));
      list.setAttribute('aria-live', all ? 'off' : 'polite');
      body.scrollTop = 0;
      if (!answer) return;
      const visible = all ? answer.messages : entries().filter(message => covers(message, line));
      list.replaceChildren(...visible.map(item));
      output.hidden = !all || !answer.output;
      hint.hidden = visible.length > 0 || !output.hidden;
      hint.textContent = all ? 'Lean returned no messages.' : 'No message on this line.';
      if (!all && !entries().length) {
        if (!footer.hidden) hint.textContent = 'Choose Show goals to follow the proof.';
        else if (answer.output) hint.textContent = 'Open All messages to read the output.';
        else if (dismiss && answer.status === 'accepted') hint.textContent = 'Add #eval to print a value or #check to see a type.';
      }
      next.hidden = all || hint.hidden || !entries().length;
      if (!next.hidden) next.querySelector('.button-label').textContent = `Next message · line ${nextMessage().line} →`;
    }

    function follow() {
      const offset = input.selectionDirection === 'backward' ? input.selectionStart : input.selectionEnd;
      const selected = input.value.slice(0, offset).split('\n').length;
      if (selected === line && !all) return;
      line = selected;
      current.style.setProperty('--line', line - 1);
      display(false);
    }
    // selectionchange includes keyboard navigation, touch handles and programmatic selections.
    // The other events cover browsers without textarea selectionchange.
    for (const event of ['selectionchange', 'click', 'keyup', 'select']) input.addEventListener(event, follow);

    function markLines() {
      const ranks = ['goal', 'information', 'warning', 'error'];
      const lines = new Map();
      for (const message of entries()) {
        const rank = Math.max(0, ranks.indexOf(message.severity));
        lines.set(message.line, Math.max(lines.get(message.line) ?? 0, rank));
      }
      marks.replaceChildren(...Array.from(lines, ([number, rank]) => {
        const mark = element('span', `lean-mark is-${ranks[rank]}`);
        mark.style.setProperty('--line', number - 1);
        return mark;
      }));
    }

    async function loadGoals() {
      if (goals) {
        showGoals = !showGoals;
      } else {
        const checked = answer;
        loading = true;
        toggle.disabled = true;
        note.textContent = 'Looking up proof goals…';
        try {
          const response = await readGoals(input.value);
          // An edit, reset or a newer check invalidates the old line numbers.
          if (answer !== checked) return;
          // An explicit trace_state can report the same goal during the ordinary check.
          goals = response.goals.filter(goal => !answer.messages.some(message =>
            message.kind === 'trace' && message.line === goal.line && message.text.trim() === goal.text));
          showGoals = true;
          reveal(goals);
          note.textContent = response.truncated ? 'Some goals were cut off.' : 'Place the cursor on a tactic or hole.';
        } catch (error) {
          if (answer !== checked) return;
          note.textContent = error.message;
        } finally {
          loading = false;
          toggle.disabled = false;
        }
      }
      toggle.querySelector('.button-label').textContent = showGoals ? 'Hide goals' : 'Show goals';
      note.hidden = Boolean(goals) && !showGoals;
      markLines();
      display(false);
    }

    function update(result, kind, text) {
      if (close) close.hidden = kind === 'running';
      status.className = `runtime-status${kind ? ' is-' + kind : ''}`;
      if (status.textContent !== text) status.textContent = text;
      if (!result) hint.hidden = Boolean(text);
      follow();
      sync();
      if (result === answer) return;
      answer = result;
      showGoals = false;
      goals = undefined;
      marks.replaceChildren();
      list.replaceChildren();
      output.textContent = answer?.output ?? '';
      output.hidden = next.hidden = true;
      total.textContent = answer ? String(answer.messages.length) : '';
      here.disabled = every.disabled = !answer;
      hint.hidden = Boolean(text);
      hint.textContent = 'Press Check, then move the cursor to see results for each line.';
      footer.hidden = !answer || answer.status === 'timeout' || !hasProof(input.value);
      toggle.disabled = loading;
      toggle.querySelector('.button-label').textContent = 'Show goals';
      note.hidden = false;
      note.textContent = 'Send a copy to Lean to inspect the proof steps.';
      if (answer) {
        markLines();
        reveal(answer.messages);
      }
      display(false);
    }

    return { node, update };
  }

  return { create };
})();
