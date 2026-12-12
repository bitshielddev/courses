import type { APIRoute } from 'astro';
import { lessons, lessonHref } from '../data/lessons';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', ...lessons.map(lesson => lessonHref(lesson.slug)), '/cheat-sheet/', '/workshop/'];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
