import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import coursePage from '../engine/core/pages.js';
import { escape, lessonContent } from './lesson-content.mjs';
import analytics from '../shared/analytics.json' with { type: 'json' };

// Run just the course's local lesson definitions in their original script order.
function loadLessons(course) {
  const context = vm.createContext({ URL, window: { location: { href: course.url } } });
  for (const [, file] of course.html.matchAll(/<script defer src="(lessons\/[^"]+\.js)"/g)) {
    const filename = path.join(course.dir, file);
    vm.runInContext(readFileSync(filename, 'utf8'), context, { filename });
  }
  const lessons = context.window.C_LESSONS;
  const ids = lessons?.map(lesson => lesson.id);
  if (!ids?.length || ids.some(id => !/^[a-z0-9-]+$/.test(id)) || new Set(ids).size !== ids.length) {
    throw new Error(`${course.id} needs lessons with unique URL-safe ids`);
  }
  return lessons;
}

const twoDigits = n => String(n).padStart(2, '0');
const json = data => JSON.stringify(data).replaceAll('<', '\\u003c');

export function publishPages(course, dist) {
  const lessons = loadLessons(course);
  const host = new URL(course.url).hostname;
  const id = analytics[host];
  // A newly scaffolded course can be previewed before a GA property exists.
  const tag = id ? `<script defer src="/analytics.js" data-measurement-id="${id}" data-host="${host}"></script>` : '';
  if (id) copyFileSync(new URL('../shared/analytics.js', import.meta.url), path.join(dist, 'analytics.js'));
  const info = {
    url: course.url, name: course.title, title: course.title, heading: course.title,
    description: course.summary, overview: course.summary, ...course.seo,
  };
  const pages = lessons.map((lesson, index) => coursePage(info, lesson, index));
  const contents = lessons.map((lesson, i) => {
    const group = lessons[i - 1]?.category !== lesson.category
      ? `<p class="chapter-group-label">${escape(lesson.category)}</p>` : '';
    return `${group}<a class="chapter-item" href="${pages[i].path}"><span class="chapter-index">${twoDigits(i + 1)}</span>
      <span class="chapter-copy"><span class="chapter-title">${escape(lesson.title)}</span></span><span class="chapter-status"></span></a>`;
  }).join('\n');

  // Keep the file:// sources self-contained. Hosted assets always resolve from
  // the root, even when a learner opens a nested page from search.
  const template = course.html
    .replaceAll('"../../engine/', '"/engine/')
    .replaceAll('src="lessons/', 'src="/lessons/')
    .replaceAll('src="lab/', 'src="/lab/')
    .replace(/href="[^"]*" data-published-href="([^"]+)"/g, 'href="$1"')
    .replace('class="brand" href="#"', 'class="brand" href="/"')
    .replace('<script defer src="/engine/core/app.js">', '<script defer src="/engine/core/pages.js"></script>\n    $&')
    .replace('</head>', () => `  <script type="application/json" id="course-info">${json(info)}</script>
    ${tag}
  </head>`)
    .replace('id="lesson-count" class="sidebar-eyebrow"></span>', `id="lesson-count" class="sidebar-eyebrow">${lessons.length} lessons</span>`)
    .replace('aria-labelledby="contents-title"></nav>', () => `aria-labelledby="contents-title">${contents}</nav>`)
    .replace('<div class="lesson-breadcrumb">', '$&\n            <a href="https://courses.bitshield.dev/">All courses</a><span aria-hidden="true">/</span>');

  for (const [i, lesson] of lessons.entries()) {
    const page = pages[i];
    const title = escape(page.title);
    const description = escape(page.description);
    const links = [i - 1, i + 1].filter(j => pages[j]).map(j =>
      `<a href="${pages[j].path}">${j < i ? 'Previous' : 'Next'} · ${escape(lessons[j].title)}</a>`).join(' ');
    const html = template
      .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
      .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${description}">`)
      .replace(/<link rel="canonical"[^>]*>/, () => `<link rel="canonical" href="${page.url}">`)
      .replace(/<meta property="og:title"[^>]*>/, () => `<meta property="og:title" content="${title}">`)
      .replace(/<meta property="og:description"[^>]*>/, () => `<meta property="og:description" content="${description}">`)
      .replace(/<meta property="og:url"[^>]*>/, () => `<meta property="og:url" content="${page.url}">
    <meta property="og:site_name" content="Bitshield Courses">
    <script type="application/ld+json" id="page-schema">${json(page.schema)}</script>`)
      .replace('<span id="lesson-category"></span>', () => `<span id="lesson-category">${escape(lesson.category)}</span>`)
      .replace('id="lesson-kicker" class="lesson-kicker"></span>', `id="lesson-kicker" class="lesson-kicker">Lesson ${twoDigits(i + 1)}</span>`)
      .replace(/<h1 [^>]*id="lesson-title">.*?<\/h1>/, () => `<h1 class="lesson-title"><span id="course-heading">${i ? '' : escape(info.heading)}</span> <span id="lesson-title" tabindex="-1">${escape(lesson.title)}</span></h1>`)
      .replace('<p id="lesson-summary" class="lesson-summary"></p>', () => `<p id="lesson-summary" class="lesson-summary">${escape(lesson.summary)}</p>
          <div id="course-intro"${i ? ' hidden' : ''}>${i ? '' : escape(info.overview)}</div>`)
      .replace(/<div id="lesson-stage"[^>]*><\/div>/, () => `<div id="lesson-stage" class="lesson-layout is-learn" tabindex="-1">${lessonContent(lesson)}</div>`)
      .replace('<footer id="lesson-footer" class="lesson-footer"></footer>', () => `<footer id="lesson-footer" class="lesson-footer">${links}</footer>`);
    const folder = path.join(dist, page.path);
    mkdirSync(folder, { recursive: true });
    writeFileSync(path.join(folder, 'index.html'), html);
  }

  const urls = pages.map(page => `  <url><loc>${page.url}</loc></url>`).join('\n');
  writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>\n`);
  const robots = path.join(dist, 'robots.txt');
  writeFileSync(robots, `${readFileSync(robots, 'utf8').trim()}\nSitemap: ${course.url}sitemap.xml\n`);
}
