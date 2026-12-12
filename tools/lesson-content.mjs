// The reading is available before app.js starts and when scripting is disabled.
// Use the same lesson data and CSS as renderLearn, leaving controls, progress,
// answer keys and runnable editors to the browser.
import katex from '../engine/math/katex.min.js';

export function escape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

// Native MathML keeps the static copy small. The interactive course uses
// the same bundled KaTeX with its full visual rendering.
function formula(tex, displayMode = false) {
  return katex.renderToString(tex, { displayMode, output: 'mathml', trust: false, strict: 'error' });
}

function inline(text) {
  // As in CUI.inline, backticks protect code from other inline formatting.
  return String(text).split(/`([^`]+)`/).map((part, index) => {
    if (index % 2) return `<code>${escape(part)}</code>`;
    return part.split(/\*\*([^*]+)\*\*/).map((piece, position) => {
      const html = piece.split(/(?<!\\)\$([^$]+)\$/).map((part, i) =>
        i % 2 ? formula(part) : escape(part.replaceAll('\\$', '$'))).join('');
      return position % 2 ? `<strong>${html}</strong>` : html;
    }).join('');
  }).join('');
}

function list(items, tag = 'ul', className = 'section-list') {
  return `<${tag} class="${className}">${items.map(item => `<li>${inline(item)}</li>`).join('')}</${tag}>`;
}

function table({ head, rows }) {
  const row = (cells, tag) => `<tr>${cells.map(cell => `<${tag}>${inline(cell)}</${tag}>`).join('')}</tr>`;
  return `<div class="table-wrap" tabindex="0"><table class="section-table"><thead>${row(head, 'th')}</thead>
    <tbody>${rows.map(cells => row(cells, 'td')).join('')}</tbody></table></div>`;
}

function code(source, name) {
  const pre = `<pre class="inline-code-block" tabindex="0"><code><span class="source-text">${escape(source)}</span></code></pre>`;
  return name ? `<div class="named-code"><p class="named-code-label">${escape(name)}</p>${pre}</div>` : pre;
}

const callouts = {
  pitfall: 'Pitfall', compare: 'Comparison', aside: 'Under the hood',
  tip: 'Tip', native: 'On your machine', fromC: 'If you took the C course',
};

function block(item) {
  if (typeof item === 'string') return `<p class="section-body">${inline(item)}</p>`;
  if (item.details) return `<details class="hint-details"><summary>${escape(item.details)}</summary>${item.body.map(block).join('')}</details>`;
  if (item.link) {
    const url = new URL(item.link, 'https://courses.bitshield.dev/');
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error(`Unsupported lesson link: ${item.link}`);
    return `<p class="section-body"><a class="resource-link" href="${escape(item.link.startsWith('lab/') ? `/${item.link}` : item.link)}">${escape(item.label)}</a></p>`;
  }
  const source = item.code ?? item.run ?? item.shell ?? item.text;
  if (source !== undefined) return code(source, item.name);
  if (item.list) return list(item.list);
  if (item.steps) return list(item.steps, 'ol');
  if (item.table) return table(item.table);
  if (item.math !== undefined) {
    const theorem = item.theorem ? `<p class="math-lean">In Lean <code>${escape(item.theorem)}</code></p>` : '';
    const caption = item.caption ? `<p class="math-caption">${inline(item.caption)}</p>` : '';
    return `<div class="math-block"><div class="math-display">${formula(item.math, true)}</div>${theorem}${caption}</div>`;
  }
  for (const [kind, label] of Object.entries(callouts)) {
    if (item[kind] === undefined) continue;
    return `<aside class="callout is-${kind}"><p class="callout-label">${escape(item.title || label)}</p>
      ${[].concat(item[kind]).map(block).join('')}</aside>`;
  }
  // Keep the explanations that accompany the interactive diagrams.
  const figure = item.trace ?? item.borrows ?? item.memory ?? item.strip ?? (item.widget && item);
  if (figure) {
    const example = figure.code ? code(figure.code, figure.title) : '';
    const steps = item.trace ? list(item.trace.steps.map(step => step.say), 'ol') : '';
    const caption = figure.caption ? block(figure.caption) : '';
    return example + steps + caption;
  }
  throw new Error(`Unrecognised reading block: ${Object.keys(item).join(', ')}`);
}

export function lessonContent(lesson) {
  const sections = lesson.sections.map(({ title, body }, index) => `
    <section id="section-${index + 1}" class="section-block">
      <h2 class="section-title"><span class="section-number">${String(index + 1).padStart(2, '0')}</span><span>${inline(title)}</span></h2>
      ${body.map(block).join('\n')}
    </section>`).join('');
  return `<article class="lesson-panel reading">${sections}
    <aside class="takeaway"><h2 class="takeaway-label">Keep in mind</h2>${list(lesson.takeaways, 'ul', 'takeaway-list')}</aside>
  </article>`;
}
