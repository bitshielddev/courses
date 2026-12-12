import type { APIRoute } from 'astro';
import { topics, topicHref } from '../data/topics.js';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', ...topics.map(topic => topicHref(topic.key))];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
