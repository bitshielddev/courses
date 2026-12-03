// Typeset mathematics, for a course whose page loads engine/math/ (KaTeX 0.19.1, bundled with its
// fonts so the page still opens from disk and asks no other site for anything).
//
// With this module loaded, prose may hold inline formulas between dollar signs, `$x^2 + 1$`, and
// a lesson may use a displayed formula block, `{ math: '\\frac{a}{b}' }`. Write `\$` for a dollar
// sign that is not a formula. tools/verify.cjs typesets every formula with the same settings and
// fails on any that KaTeX rejects, so a page never shows a broken one.
window.CMath = (() => {
  'use strict';

  // The settings the checks use too. `strict: 'error'` turns KaTeX's warnings (a Unicode
  // character in math mode, for instance) into failures, so they are caught before publishing.
  const options = display => ({ displayMode: display, throwOnError: true, strict: 'error', trust: false, output: 'htmlAndMathml' });

  function render(tex, display = false) {
    const node = document.createElement(display ? 'div' : 'span');
    node.className = display ? 'math-display' : 'math-inline';
    try {
      window.katex.render(tex, node, options(display));
    } catch (error) {
      // The checks stop this reaching a learner; show the source rather than nothing.
      node.textContent = tex;
      node.classList.add('is-broken');
      node.title = error.message;
    }
    return node;
  }

  // Splits prose into text and formulas: [{ text }, { math }, …]. A formula is `$…$` with something
  // in it; `\$` is a literal dollar sign.
  function split(text) {
    const parts = [];
    let buffer = '';
    for (let index = 0; index < text.length; index++) {
      const char = text[index];
      if (char === '\\' && text[index + 1] === '$') {
        buffer += '$';
        index += 1;
      } else if (char === '$') {
        const end = text.indexOf('$', index + 1);
        if (end === -1) {
          buffer += text.slice(index);
          break;
        }
        if (buffer) parts.push({ text: buffer });
        buffer = '';
        parts.push({ math: text.slice(index + 1, end) });
        index = end;
      } else {
        buffer += char;
      }
    }
    if (buffer) parts.push({ text: buffer });
    return parts;
  }

  return { render, split, options };
})();
