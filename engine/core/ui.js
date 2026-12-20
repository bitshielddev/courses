// Shared DOM helpers, the syntax highlighter (C, Lean, Python, Rust, Gherkin and TOML), the code
// editor, and file bundles: several files written as one string (splitFiles).
window.CUI = (() => {
  'use strict';

  const paths = {
    book: '<path d="M12 5v15M12 5C8 3 5 3 2 4v14c3-1 6-1 10 1 4-2 7-2 10-1V4c-3-1-6-1-10 1Z"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    play: '<path d="m8 5 11 7-11 7Z"/>',
    terminal: '<path d="m4 6 6 6-6 6m9 0h7"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    reset: '<path d="M3 11a9 9 0 1 1 3 8m-3-8V5m0 6h6"/>',
    cross: '<path d="m6 6 12 12M18 6 6 18"/>',
    alert: '<path d="M12 4 2.5 20h19L12 4Zm0 6v4.5m0 2.5v.5"/>',
    swap: '<path d="M4 8h14m-4-4 4 4-4 4M20 16H6m4-4-4 4 4 4"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
    bulb: '<path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-.7.7-1 1.4-1 2H9c0-.6-.3-1.3-1-2Z"/>',
    laptop: '<path d="M5 6h14v10H5zM2 19h20"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.400l6.1-.8L12 3Z"/>',
    bug: '<path d="M8 8a4 4 0 0 1 8 0v7a4 4 0 0 1-8 0V8Zm0 3H4m4 4H4m16-4h-4m4 4h-4M9 4 7.500 2.500M15 4l1.500-1.500M12 12v7"/>',
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Inline markup: `code` and **strong**, and $formulas$ on a page that loads engine/math/.
  // Everything else is literal text.
  function inline(node, text) {
    // Text that may hold formulas, appended to `target`.
    // Punctuation right after a formula stays on the formula's line.
    const formulas = (target, part) => {
      if (!window.CMath) {
        target.append(document.createTextNode(part));
        return;
      }
      const pieces = window.CMath.split(part);
      pieces.forEach((piece, index) => {
        if (piece.math === undefined) {
          if (piece.text) target.append(document.createTextNode(piece.text));
          return;
        }
        const formula = window.CMath.render(piece.math);
        const next = pieces[index + 1];
        const stuck = next?.math === undefined && next?.text.match(/^[,.;:!?)\]’”]+/);
        if (!stuck) {
          target.append(formula);
          return;
        }
        const keep = element('span', 'math-nowrap');
        keep.append(formula, document.createTextNode(stuck[0]));
        target.append(keep);
        next.text = next.text.slice(stuck[0].length);
      });
    };
    String(text).split(/`([^`]+)`/).forEach((part, index) => {
      if (!part) return;
      if (index % 2) {
        node.append(element('code', '', part));
        return;
      }
      part.split(/\*\*([^*]+)\*\*/).forEach((piece, position) => {
        if (!piece) return;
        if (position % 2) {
          const strong = element('strong');
          formulas(strong, piece);
          node.append(strong);
        } else {
          formulas(node, piece);
        }
      });
    });
    return node;
  }

  function prose(tag, className, text) {
    return inline(element(tag, className), text);
  }

  function icon(name, className = 'button-icon') {
    const wrapper = element('span', className);
    wrapper.setAttribute('aria-hidden', 'true');
    wrapper.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">${paths[name]}</svg>`;
    return wrapper;
  }

  function button(label, variant, handler, iconName, iconPosition = 'start') {
    const node = element('button', `button button-${variant}`);
    node.type = 'button';
    if (iconName && iconPosition === 'start') node.append(icon(iconName));
    node.append(element('span', 'button-label', label));
    if (iconName && iconPosition === 'end') node.append(icon(iconName));
    if (handler) node.addEventListener('click', handler);
    return node;
  }

  // One grammar per language: alternatives tried in order, each naming the token class it produces.
  // Code is highlighted as C unless the page's <body data-language> or a block's `lang` says otherwise.
  // An unknown language, such as `lang: 'text'`, is shown without highlighting.
  function grammar(rules) {
    return {
      pattern: new RegExp(rules.map(([, source]) => `(${source})`).join('|'), 'gm'),
      classes: rules.map(([name]) => name),
    };
  }

  const cKeywords = [
    'auto', 'break', 'case', 'char', 'const', 'continue', 'default', 'do', 'double', 'else', 'enum', 'extern',
    'float', 'for', 'goto', 'if', 'inline', 'int', 'long', 'register', 'restrict', 'return', 'short', 'signed',
    'sizeof', 'static', 'struct', 'switch', 'typedef', 'union', 'unsigned', 'void', 'volatile', 'while',
    '_Bool', '_Static_assert', '_Generic', '_Alignof', 'bool', 'true', 'false', 'NULL', 'size_t', 'ptrdiff_t',
    'int8_t', 'int16_t', 'int32_t', 'int64_t', 'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t', 'uintptr_t',
  ];
  // Lean: declaration and term keywords, then the tactics the lessons use. Names that are also
  // ordinary identifiers (left, right, next, first) are left out, so a tree's fields stay plain.
  const leanKeywords = [
    'abbrev', 'at', 'attribute', 'axiom', 'break', 'by', 'calc', 'catch', 'class', 'continue', 'decreasing_by',
    'def', 'deriving', 'do', 'else', 'end', 'example', 'extends', 'finally', 'for', 'from', 'fun', 'generalizing',
    'have', 'if', 'import', 'in', 'inductive', 'instance', 'invariants', 'let', 'match', 'mut', 'mutual',
    'namespace', 'noncomputable', 'opaque', 'open', 'partial', 'private', 'protected', 'public', 'return',
    'section', 'set_option', 'show', 'structure', 'termination_by', 'then', 'theorem', 'throw', 'try', 'universe',
    'unless', 'unsafe', 'using', 'variable', 'where', 'while', 'with',
    'all_goals', 'apply', 'assumption', 'bv_decide', 'case', 'cases', 'constructor', 'contradiction', 'decide',
    'exact', 'exfalso', 'exists', 'fun_induction', 'generalize', 'grind', 'induction', 'intro', 'lia', 'obtain',
    'omega', 'rcases', 'refine', 'repeat', 'rfl', 'rw', 'simp', 'simp_all', 'specialize', 'subst', 'trace_state',
    'trivial', 'unfold', 'vcgen',
  ];
  const leanDeclares = ['abbrev', 'axiom', 'class', 'def', 'inductive', 'instance', 'namespace', 'structure', 'theorem'];
  const pythonKeywords = [
    'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except',
    'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass',
    'raise', 'return', 'try', 'while', 'with', 'yield', 'True', 'False', 'None',
  ];
  // Rust: the keywords and the built-in types, as the C list has both.
  const rustKeywords = [
    'as', 'async', 'await', 'break', 'const', 'continue', 'crate', 'dyn', 'else', 'enum', 'extern', 'false', 'fn',
    'for', 'if', 'impl', 'in', 'let', 'loop', 'match', 'mod', 'move', 'mut', 'pub', 'ref', 'return', 'self', 'Self',
    'static', 'struct', 'super', 'trait', 'true', 'type', 'unsafe', 'use', 'where', 'while',
    'bool', 'char', 'str', 'f32', 'f64', 'i8', 'i16', 'i32', 'i64', 'i128', 'isize', 'u8', 'u16', 'u32', 'u64', 'u128', 'usize',
  ];

  // Gherkin: title keywords take a colon and step keywords a space, both at the start of a line.
  // English and the French the lessons show. A doc string is one token, so its text stays plain.
  const gherkinTitles = ['Feature', 'Rule', 'Background', 'Scenario Outline', 'Scenario Template', 'Scenario', 'Examples', 'Example', 'Scenarios',
    'Fonctionnalité', 'Règle', 'Contexte', 'Plan du scénario', 'Plan du Scénario', 'Scénario', 'Exemples', 'Exemple'];
  const gherkinSteps = ['Given', 'When', 'Then', 'And', 'But', 'Soit', 'Sachant que', 'Étant donné', 'Quand', 'Lorsque', 'Alors', 'Donc', 'Et', 'Mais'];

  const grammars = {
    gherkin: grammar([
      ['comment', String.raw`^[\t ]*#[^\n]*`],
      ['string', String.raw`^[\t ]*"""[^\n]*\n[\s\S]*?^[\t ]*"""|^[\t ]*\`\`\`[^\n]*\n[\s\S]*?^[\t ]*\`\`\`|"(?:\\.|[^"\\\n])*"`],
      ['preprocessor', String.raw`(?<![^\s])@[^\s@#]+`],
      ['keyword', String.raw`^[\t ]*(?:${gherkinTitles.join('|')})(?=:)`],
      ['function', String.raw`^[\t ]*(?:${gherkinSteps.join('|')})(?= )|^[\t ]*\*(?= )`],
      ['lifetime', String.raw`<[^<>\n]+>`],
      ['comment', String.raw`\|`],
      ['number', String.raw`(?<![\w.])\d+(?:[.:]\d+)?(?![\w.])`],
    ]),
    toml: grammar([
      ['comment', String.raw`#[^\n]*`],
      ['keyword', String.raw`^[\t ]*\[\[?[^\]\n]*\]\]?`],
      ['string', String.raw`"(?:\\.|[^"\\\n])*"|'[^'\n]*'`],
      ['number', String.raw`\b(?:true|false|\d+(?:\.\d+)?)\b`],
      ['function', String.raw`^[\t ]*[A-Za-z0-9_.-]+(?=[\t ]*=)`],
    ]),
    c: grammar([
      ['preprocessor', String.raw`^[\t ]*#[^\n]*`],
      ['comment', String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`],
      ['string', String.raw`"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`],
      ['number', String.raw`\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)[uUlLfF]*\b`],
      ['keyword', String.raw`\b(?:${cKeywords.join('|')})\b`],
      ['function', String.raw`\b[A-Za-z_]\w*(?=[\t ]*\()`],
    ]),
    lean: grammar([
      ['comment', String.raw`--[^\n]*|\/-[\s\S]*?-\/`],
      // A quote can end an identifier (h', xs'), so a character literal may not follow one.
      ['string', String.raw`"(?:\\.|[^"\\])*"|(?<![\w'])'(?:\\.|[^'\\\n])'`],
      ['preprocessor', String.raw`#[a-z_]+\b|@\[[^\]\n]*\]`],
      ['number', String.raw`\b(?:\d+#\d+|0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?)\b`],
      ['hole', String.raw`\bsorry\b`],
      ['function', String.raw`(?<=\b(?:${leanDeclares.join('|')})[\t ]+)[A-Za-z_][\w.']*`],
      ['keyword', String.raw`(?<![\w.'])(?:${leanKeywords.join('|')})(?![\w'])`],
    ]),
    python: grammar([
      ['comment', String.raw`#[^\n]*`],
      ['string', String.raw`"""[\s\S]*?"""|'''[\s\S]*?'''|[fFrRbB]{0,2}"(?:\\.|[^"\\\n])*"|[fFrRbB]{0,2}'(?:\\.|[^'\\\n])*'`],
      ['number', String.raw`\b(?:0[xX][0-9a-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b`],
      ['function', String.raw`(?<=\b(?:def|class)[\t ]+)[A-Za-z_]\w*`],
      ['keyword', String.raw`\b(?:${pythonKeywords.join('|')})\b`],
    ]),
    rust: grammar([
      ['comment', String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`],
      // A character literal closes after one character or escape. A lifetime ('a) never closes.
      ['string', String.raw`b?r#"[\s\S]*?"#|b?r"[^"]*"|b?"(?:\\[\s\S]|[^"\\])*"|b?'(?:\\(?:u\{[^}\n]*\}|x[0-9a-fA-F]{2}|[^\n])|[^'\\\n])'`],
      ['lifetime', String.raw`'[A-Za-z_]\w*`],
      ['preprocessor', String.raw`#!?\[[^\]\n]*\]`],
      ['number', String.raw`\b(?:0x[0-9a-fA-F_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)(?:[iu](?:8|16|32|64|128|size)|f32|f64)?\b`],
      ['keyword', String.raw`\b(?:${rustKeywords.join('|')})\b`],
      // Macros (println!, vec!) and calls.
      ['function', String.raw`\b[A-Za-z_]\w*!(?=[\s(\[{])|\b[A-Za-z_]\w*(?=[\t ]*\()`],
    ]),
  };

  // Calls emit(text, tokenClass) for each run of source text, in order.
  function tokenize(source, emit, lang) {
    const chosen = grammars[lang || document.body.dataset.language || 'c'];
    if (!chosen) {
      emit(source);
      return;
    }
    let cursor = 0;
    for (const match of source.matchAll(chosen.pattern)) {
      if (match.index > cursor) emit(source.slice(cursor, match.index));
      emit(match[0], chosen.classes[match.slice(1).findIndex(value => value !== undefined)]);
      cursor = match.index + match[0].length;
    }
    if (cursor < source.length) emit(source.slice(cursor));
  }

  // A file bundle is several files in one string, each after a line `=== path ===` (or
  // `=== path (read-only) ===`). Lessons write multi-file programs this way, the editor shows
  // them as tabs, and engine/python/ writes them to disk. A string without a first marker line
  // is one file, named `fallback`.
  const marker = /^=== (.+?)( \(read-only\))? ===$/;
  function splitFiles(source, fallback = 'main') {
    const text = String(source);
    const lines = text.split('\n');
    if (!marker.test(lines[0])) return [{ name: fallback, text, readonly: false }];
    const files = [];
    for (const line of lines) {
      const found = marker.exec(line);
      if (found) files.push({ name: found[1], readonly: Boolean(found[2]), lines: [] });
      else files[files.length - 1].lines.push(line);
    }
    return files.map(({ name, readonly, lines: body }) => ({ name, readonly, text: body.join('\n') }));
  }
  function joinFiles(files) {
    return files.map(file => `=== ${file.name}${file.readonly ? ' (read-only)' : ''} ===\n${file.text}`).join('\n');
  }
  const isBundle = source => marker.test(String(source).split('\n')[0]);
  // The grammar for a file name, or undefined to use the page's language.
  function langFor(name) {
    const extension = /\.([A-Za-z0-9]+)$/.exec(String(name || ''))?.[1]?.toLowerCase();
    return { feature: 'gherkin', py: 'python', toml: 'toml', ini: 'toml', cfg: 'toml', c: 'c', h: 'c', rs: 'rust', lean: 'lean', txt: 'text', json: 'text', xml: 'text', md: 'text' }[extension];
  }

  function codeView(source, { numbered = false, block = false, lang } = {}) {
    const pre = element('pre', numbered || block ? 'code-view' : 'inline-code-block');
    if (numbered) pre.classList.add('has-line-numbers');
    const code = element('code');
    pre.append(code);
    const rows = [];
    let sourceText;

    function startLine() {
      const row = element('span', 'source-line');
      if (numbered) {
        const number = element('span', 'line-number', String(rows.length + 1));
        number.setAttribute('aria-hidden', 'true');
        row.append(number);
      }
      sourceText = element('span', 'source-text');
      row.append(sourceText);
      code.append(row);
      rows.push(row);
    }

    startLine();
    tokenize(source, (fragment, token) => {
      fragment.split('\n').forEach((part, index) => {
        if (index > 0) {
          code.append(document.createTextNode('\n'));
          startLine();
        }
        if (part) sourceText.append(token ? element('span', `token-${token}`, part) : document.createTextNode(part));
      });
    }, lang);
    pre.tabIndex = 0;
    pre.rows = rows;
    return pre;
  }

  // A textarea layered over a highlighted copy of its text.
  function createEditor({ value, label, describedBy, onInput, onRun, minRows = 3, maxRows = 30, lang, readOnly = false }) {
    const wrap = element('div', 'editor-wrap');
    const gutter = element('pre', 'editor-gutter');
    gutter.setAttribute('aria-hidden', 'true');
    const surface = element('div', 'editor-surface');
    const highlight = element('pre', 'editor-highlight');
    highlight.setAttribute('aria-hidden', 'true');
    const input = element('textarea', 'editor-input');
    input.setAttribute('aria-label', label);
    if (describedBy) input.setAttribute('aria-describedby', describedBy);
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocorrect', 'off');
    input.spellcheck = false;
    input.wrap = 'off';
    input.readOnly = readOnly;
    input.value = value;
    surface.append(highlight, input);
    wrap.append(gutter, surface);
    let releaseTab = false;

    function sync() {
      highlight.scrollTop = input.scrollTop;
      highlight.scrollLeft = input.scrollLeft;
      gutter.scrollTop = input.scrollTop;
    }

    function refresh() {
      const text = input.value;
      highlight.replaceChildren();
      tokenize(text, (fragment, token) => {
        highlight.append(token ? element('span', `token-${token}`, fragment) : document.createTextNode(fragment));
      }, lang);
      highlight.append(document.createTextNode('\n'));
      const lines = text.split('\n').length;
      gutter.textContent = Array.from({ length: lines }, (_, index) => index + 1).join('\n');
      wrap.style.setProperty('--rows', Math.min(Math.max(lines, minRows), maxRows));
      sync();
    }

    function replace(start, end, text, selectStart, selectEnd) {
      input.focus();
      input.setSelectionRange(start, end);
      // insertText keeps the browser's undo history intact.
      let done = false;
      try {
        done = document.execCommand('insertText', false, text);
      } catch {
        done = false;
      }
      if (!done) {
        input.setRangeText(text, start, end, 'end');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (selectStart !== undefined) input.setSelectionRange(selectStart, selectEnd ?? selectStart);
    }

    function indentSelection(outdent) {
      const text = input.value;
      const { selectionStart: start, selectionEnd: end } = input;
      if (start === end && !outdent) {
        const column = start - (text.lastIndexOf('\n', start - 1) + 1);
        replace(start, end, ' '.repeat(4 - column % 4));
        return;
      }
      const from = text.lastIndexOf('\n', start - 1) + 1;
      const until = end > start && text[end - 1] === '\n' ? end - 1 : end;
      const to = text.indexOf('\n', until) === -1 ? text.length : text.indexOf('\n', until);
      const lines = text.slice(from, to).split('\n');
      let firstShift = 0;
      const changed = lines.map((line, index) => {
        const next = outdent ? line.replace(/^( {1,4}|\t)/, '') : line.trim() ? `    ${line}` : line;
        if (index === 0) firstShift = next.length - line.length;
        return next;
      }).join('\n');
      const delta = changed.length - (to - from);
      replace(from, to, changed, Math.max(from, start + firstShift), start === end ? Math.max(from, start + firstShift) : end + delta);
    }

    function newline() {
      const text = input.value;
      const { selectionStart: start, selectionEnd: end } = input;
      const lineStart = text.lastIndexOf('\n', start - 1) + 1;
      const indent = text.slice(lineStart, start).match(/^[\t ]*/)[0];
      const opens = /[{(\[]\s*$/.test(text.slice(lineStart, start));
      const closes = opens && /^\s*[})\]]/.test(text.slice(end));
      const inner = opens ? `${indent}    ` : indent;
      if (closes) replace(start, end, `\n${inner}\n${indent}`, start + 1 + inner.length);
      else replace(start, end, `\n${inner}`);
    }

    input.addEventListener('scroll', sync);
    input.addEventListener('input', () => {
      refresh();
      onInput?.(input.value);
    });
    input.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        onRun?.();
        return;
      }
      if (event.key === 'Escape') {
        releaseTab = true;
        return;
      }
      if (input.readOnly) return;
      if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (releaseTab) return;
        event.preventDefault();
        indentSelection(event.shiftKey);
      } else if (event.key === 'Enter' && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        newline();
      } else if (event.key === '}' && input.selectionStart === input.selectionEnd) {
        const text = input.value;
        const start = input.selectionStart;
        const lineStart = text.lastIndexOf('\n', start - 1) + 1;
        const before = text.slice(lineStart, start);
        if (before.length >= 4 && !before.trim()) {
          event.preventDefault();
          replace(start - 4, start, '}');
        }
      }
      if (!['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) releaseTab = false;
    });
    input.addEventListener('blur', () => { releaseTab = false; });

    refresh();
    return {
      node: wrap,
      input,
      replace,
      get value() { return input.value; },
      set value(text) {
        input.value = text;
        refresh();
      },
      // Switch the file shown: its text, grammar and whether it may be edited.
      show(text, options = {}) {
        lang = options.lang;
        input.readOnly = Boolean(options.readOnly);
        wrap.classList.toggle('is-readonly', input.readOnly);
        input.value = text;
        input.scrollTop = 0;
        input.scrollLeft = 0;
        refresh();
      },
      focus() { input.focus(); },
    };
  }

  // An editor for a file bundle: a tab per file above one editor. Its value is the whole bundle.
  // A plain string (one file) gets a plain editor, highlighted for the file `name`.
  function createFilesEditor({ value, name, label, onInput, ...options }) {
    if (!isBundle(value)) {
      const single = createEditor({ value, label, onInput, lang: langFor(name), ...options });
      single.files = false;
      return single;
    }
    let files = splitFiles(value);
    let current = Math.max(0, files.findIndex(file => !file.readonly));
    const node = element('div', 'files-editor');
    const bar = element('div', 'file-tabs');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'Files');
    const editor = createEditor({
      value: files[current].text,
      label: `${label}: ${files[current].name}`,
      lang: langFor(files[current].name),
      readOnly: files[current].readonly,
      onInput(text) {
        files[current].text = text;
        onInput?.(joinFiles(files));
      },
      ...options,
    });
    editor.node.classList.toggle('is-readonly', files[current].readonly);
    node.append(bar, editor.node);

    function choose(index) {
      current = index;
      const file = files[index];
      editor.show(file.text, { lang: langFor(file.name), readOnly: file.readonly });
      editor.input.setAttribute('aria-label', `${label}: ${file.name}${file.readonly ? ' (read-only)' : ''}`);
      tabs();
    }

    function tabs() {
      bar.replaceChildren(...files.map((file, index) => {
        const tab = element('button', 'file-tab');
        tab.type = 'button';
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(index === current));
        tab.append(element('span', '', file.name.split('/').pop()));
        tab.title = file.name;
        if (file.readonly) tab.append(element('span', 'file-tab-note', 'read-only'));
        tab.addEventListener('click', () => {
          if (index !== current) choose(index);
        });
        return tab;
      }));
    }

    tabs();
    return {
      node,
      input: editor.input,
      files: true,
      get value() { return joinFiles(files); },
      set value(text) {
        const name = files[current]?.name;
        files = splitFiles(text);
        const same = files.findIndex(file => file.name === name);
        choose(same >= 0 ? same : Math.max(0, files.findIndex(file => !file.readonly)));
      },
      focus() { editor.focus(); },
    };
  }

  // A read-only view of a file bundle: each file under its name. One file is a plain code view.
  function filesView(source, { name, numbered = false } = {}) {
    if (!isBundle(source)) return codeView(source, { numbered, lang: langFor(name) });
    const box = element('div', 'files-view');
    for (const file of splitFiles(source)) {
      const part = element('div', 'named-code');
      part.append(element('p', 'named-code-label', file.name), codeView(file.text, { numbered, lang: langFor(file.name) }));
      box.append(part);
    }
    return box;
  }

  async function copyText(source, control) {
    const label = control.querySelector('.button-label');
    const original = label.textContent;
    try {
      await navigator.clipboard.writeText(source);
    } catch {
      const text = element('textarea');
      text.value = source;
      text.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
      document.body.append(text);
      text.select();
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {
        // Leave the source selectable when the browser blocks clipboard writes.
      } finally {
        text.remove();
        if (control.isConnected) control.focus();
      }
      if (!copied) {
        label.textContent = 'Copy unavailable';
        return;
      }
    }
    label.textContent = 'Copied';
    setTimeout(() => { label.textContent = original; }, 1500);
  }

  return { element, inline, prose, icon, button, tokenize, codeView, createEditor, createFilesEditor, filesView, splitFiles, joinFiles, isBundle, langFor, copyText };
})();
