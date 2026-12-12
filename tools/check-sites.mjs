// After building all sites: node tools/check-sites.mjs [--live]
// Always derive the expected URLs from disk so a truncated sitemap can't pass.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import courses from './courses.cjs';
import analytics from '../shared/analytics.json' with { type: 'json' };

const projects = [
  path.join(courses.root, 'catalog'),
  ...readdirSync(courses.coursesDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => path.join(courses.coursesDir, entry.name)),
];

function checkPage(html, url, id, seen) {
  const head = html.split('</head>')[0];
  function one(source, pattern, name) {
    const matches = [...source.matchAll(pattern)];
    const text = matches[0]?.[1].replace(/<[^>]+>/g, '').trim();
    assert(matches.length === 1 && text, url + ' needs one nonempty ' + name);
    return text;
  }
  one(html, /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, 'h1');
  const title = one(head, /<title>([\s\S]*?)<\/title>/gi, 'title');
  const description = one(head, /<meta\b(?=[^>]*\sname="description")[^>]*\scontent="([^"]*)"/gi, 'description');
  for (const [name, value] of Object.entries({ title, description })) {
    assert(!seen[name].has(value), url + ' reuses ' + name + ' from ' + seen[name].get(value));
    seen[name].set(value, url);
  }
  assert.equal(one(head, /<link\b(?=[^>]*\srel="canonical")[^>]*\shref="([^"]*)"/gi, 'canonical'), url);
  const tag = one(html, /<script\b([^>]*\sdata-measurement-id="[^"]*"[^>]*)>/gi, 'GA tag');
  assert(tag.includes('data-measurement-id="' + id + '"'), url + ' wrong GA ID');
  assert(tag.includes('data-host="' + new URL(url).hostname + '"'), url + ' wrong GA host');
  const scripts = [...html.matchAll(/<script\b[^>]*\stype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert(scripts.length, url + ' missing JSON-LD');
  for (const [, json] of scripts) assert.doesNotThrow(() => JSON.parse(json), url + ' invalid JSON-LD');
  assert.doesNotMatch(head, /<meta\b[^>]*\sname="robots"[^>]*noindex/i, url + ' has noindex');
}

async function checkSite(project, live) {
  const config = courses.readJsonc(path.join(project, 'wrangler.jsonc'));
  const host = config.routes.find(route => route.custom_domain).pattern;
  const origin = 'https://' + host;
  const dist = path.resolve(project, config.assets.directory);
  const id = analytics[host];
  assert(/^G-[A-Z0-9]+$/.test(id), host + ' missing GA ID');
  const pages = readdirSync(dist, { recursive: true })
    .filter(file => path.basename(file) === 'index.html')
    .map(file => '/' + file.replaceAll(path.sep, '/').replace(/index\.html$/, '')).sort();
  assert.equal(pages[0], '/', host + ' missing homepage');
  const engine = existsSync(path.join(project, 'course.json'));
  if (engine) assert(pages.slice(1).every(route => /^\/learn\/[a-z0-9-]+\/$/.test(route)), host + ' invalid lesson URL');

  async function read(route, status = 200) {
    if (!live) {
      const file = route.endsWith('/') ? route + 'index.html' : route;
      return readFileSync(path.join(dist, file), 'utf8');
    }
    const url = origin + route;
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15_000) });
    assert.equal(response.status, status, url + ' returned HTTP ' + response.status);
    return response.text();
  }

  const robots = await read('/robots.txt');
  const wildcard = robots.split(/^User-agent:/im).filter(group => /^\s*\*\s*$/m.test(group));
  assert(wildcard.some(group => /^Allow:\s*\/\s*$/im.test(group)), host + ' missing crawl permission');
  for (const group of wildcard) assert.doesNotMatch(group, /^Disallow:\s*\/\s*$/im, host + ' blocks crawlers');
  assert(robots.split(/\r?\n/).includes('Sitemap: ' + origin + '/sitemap.xml'), host + ' missing sitemap directive');
  const xml = await read('/sitemap.xml');
  assert.match(xml, /<urlset\b[^>]*>[\s\S]*<\/urlset>/, host + ' invalid sitemap');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url.trim()).sort();
  assert.deepEqual(urls, pages.map(route => origin + route));
  assert.equal((await read('/health')).trim(), 'ok', host + ' failed health check');
  const missing = await read(live ? '/__check-missing-page__/' : '/404.html', 404);
  assert.match(missing, /<meta\b[^>]*\sname="robots"[^>]*noindex/i, host + ' missing noindex on 404');

  const seen = { title: new Map(), description: new Map() };
  for (let i = 0; i < pages.length; i += 4) {
    await Promise.all(pages.slice(i, i + 4).map(async route => {
      const html = await read(route);
      checkPage(html, origin + route, id, seen);
      if (engine && route === '/') {
        const contents = [...html.matchAll(/<a class="chapter-item" href="([^"]+)"/g)].map(([, href]) => href);
        assert.deepEqual(contents.sort(), pages);
      }
    }));
  }
  console.log(live ? 'Live' : 'Built', host, pages.length, pages.length === 1 ? 'page' : 'pages');
  return pages.length;
}

for (const live of process.argv.includes('--live') ? [false, true] : [false]) {
  let total = 0;
  for (const project of projects) total += await checkSite(project, live);
  console.log('Verified', total, live ? 'live' : 'built', 'pages across', projects.length, 'sites.');
}
