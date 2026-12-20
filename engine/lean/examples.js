// A reading example is a separate Lean file. Only the excerpt is editable. Supply the
// same surrounding code for both requests, then return positions in the visible excerpt.
window.CLeanExamples = (() => {
  'use strict';

  const { element, codeView } = window.CUI;
  const drafts = new Map();
  // Keep editor state, including the current proof goal, when switching lesson tabs.
  // When moving on, retain only the text of changed examples until the page reloads.
  let currentLesson;
  const cards = new Map();

  function prefix(item) {
    const header = window.CLean.profile === 'lean-intro-algebra' ? 'module\n\npublic import Mathlib\n\npublic section\n\n' : '';
    return header + (item.leanBefore ? item.leanBefore + '\n' : '');
  }

  function source(item, code = item.code) {
    const file = prefix(item) + code + (item.leanAfter ? '\n' + item.leanAfter : '');
    // Mathlib checks the position of the end-of-file token as well as each command.
    return file.endsWith('\n') ? file : file + '\n';
  }

  function excerpt(item, code, messages) {
    const offset = prefix(item).split('\n').length - 1;
    const last = code.split('\n').length;
    const visible = [];
    for (const message of messages) {
      const line = message.line - offset;
      if (line < 1 || line > last) {
        // An edit can break the supplied proof after the excerpt. Keep such errors
        // reachable at the nearest boundary, without showing unrelated output or goals.
        if (message.severity === 'error') {
          const where = line < 1 ? 'before' : 'after';
          visible.push({ ...message, line: line < 1 ? 1 : last, column: 0, endLine: null, endColumn: null,
            text: `In the included code ${where} the example:\n${message.text}` });
        }
        continue;
      }
      visible.push({ ...message, line, endLine: message.endLine == null ? null : message.endLine - offset });
    }
    return visible;
  }

  function context(item) {
    const details = element('details', 'lean-context');
    details.append(element('summary', '', 'Included code'));
    for (const [where, text] of [['before', item.leanBefore], ['after', item.leanAfter]]) {
      if (!text) continue;
      details.append(element('p', '', `Lean checks this ${where} the example.`), codeView(text, { block: true, lang: 'lean' }));
    }
    return details;
  }

  function create(item, key, lesson) {
    if (currentLesson !== lesson) {
      cards.clear();
      currentLesson = lesson;
    }
    if (cards.has(key)) return cards.get(key);
    const state = { draft: drafts.get(key) };
    const example = {
      expectError: item.expectError,
      check(code) {
        return window.CLean.check(source(item, code), messages => excerpt(item, code, messages));
      },
      async readGoals(code) {
        const result = await window.CLeanGoals.read(source(item, code));
        const goals = excerpt(item, code, result.goals);
        if (!goals.length) throw new Error('No proof steps or holes to inspect in this example.');
        return { ...result, goals };
      },
    };
    const { card, dialog } = window.CLeanWorkspace.createCard({
      file: item.name || 'Lean example', starter: item.code, state, example,
      persist() {
        if (state.draft === undefined) drafts.delete(key);
        else drafts.set(key, state.draft);
      },
    });
    if (item.leanBefore || item.leanAfter) card.append(context(item));
    const node = element('div', 'lean-example');
    node.append(card, dialog);
    cards.set(key, node);
    return node;
  }

  return { create, source };
})();
