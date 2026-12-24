import { readFile, writeFile } from 'node:fs/promises';

const SITE = 'https://newworldcomicraw.github.io';
const ALIASES = {
  "kingdom-raw-engraw-891": "kingdom-eng-891",
  "one-piece-raw-jap-1196": "one-piece-jap-raw-1196",
  "one-piece-raw-eng-1196": "one-piece-eng-raw-1196",
  "one-piece-raw-jap-1197": "one-piece-jap-raw-1197"
};
const STATIC_CHAPTERS = new Set([
  "kingdom-raw-jap-891",
  "kingdom-eng-891",
  "one-piece-jap-raw-1196",
  "one-piece-eng-raw-1196",
  "days-raw-279-jap",
  "Kagurabacjp-raw-jp-135",
  "Kagurabacjp-raw-eng-135",
  "days-raw-279",
  "days-raw-jap-280",
  "one-piece-jap-raw-1197"
]);
const manual = JSON.parse(await readFile('data/manual-chapters.json', 'utf8'));
const content = JSON.parse(await readFile('data/content.json', 'utf8'));
const urls = new Map();
const escapeXml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
const dateOnly = value => {
  const n = Date.parse(value || '');
  return Number.isFinite(n) ? new Date(n).toISOString().slice(0, 10) : '';
};
const imageUrl = value => typeof value === 'string' ? value : value?.url || value?.src || value?.path || '';
const validImages = images => [...new Set(images.map(imageUrl).filter(x => /^https?:\/\//i.test(x) && !x.endsWith('/chapter-kingdom-raw-jap-894/.upload-1795021300573/0009-download_8_.png')))];
const add = (loc, lastmod = '', images = []) => {
  urls.set(loc, { lastmod: dateOnly(lastmod), images: validImages(images) });
};
for (const path of ['/', '/latest-chapters.html', '/blog.html', '/japan-blog.html', '/france-blog.html']) add(SITE + path);
for (const manga of content.mangas || []) {
  const slug = manga.slug || manga.id;
  if (slug) add(SITE + '/manga.html?slug=' + encodeURIComponent(slug), manga.updated_at || manga.created_at);
}
// Resolve duplicate records consistently with the reader: manual data first,
// taking the first record for each slug. Keep distinct language editions.
const chapters = new Map();
for (const c of [...(manual.chapters || []), ...(content.chapters || [])]) {
  if (c?.slug && !chapters.has(String(c.slug).toLowerCase())) chapters.set(String(c.slug).toLowerCase(), c);
}
for (const chapter of chapters.values()) {
  const normalized = ALIASES[chapter.slug] || chapter.slug;
  if (STATIC_CHAPTERS.has(normalized)) continue;
  const images = Array.isArray(chapter.pages) ? chapter.pages : chapter.images || [];
  // Do not advertise a placeholder as a complete chapter.
  if (!images.length) continue;
  add(SITE + '/chapter.html?slug=' + encodeURIComponent(chapter.slug),
    chapter.updatedAt || chapter.updated_at || chapter.createdAt || chapter.created_at, images);
}
for (const slug of STATIC_CHAPTERS) {
  // Use the images actually present in the canonical static page, not stale
  // or conflicting image lists from an alternate dynamic URL.
  const html = await readFile('chapter/' + slug + '/index.html', 'utf8');
  const images = [...html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(m => m[1].replaceAll('&amp;', '&'));
  const schema = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => { try { return JSON.parse(m[1]); } catch { return {}; } }).find(x => x['@type'] === 'Article') || {};
  add(SITE + '/chapter/' + slug + '/', schema.dateModified || schema.datePublished, images);
}
const body = [...urls].map(([loc, data]) => {
  const lastmod = data.lastmod ? '<lastmod>' + data.lastmod + '</lastmod>' : '';
  const images = data.images.map(url => '<image:image><image:loc>' + escapeXml(url) + '</image:loc></image:image>').join('');
  return '  <url><loc>' + escapeXml(loc) + '</loc>' + lastmod + images + '</url>';
}).join('\n');
await writeFile('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + body + '\n</urlset>\n');
console.log('Generated sitemap with ' + urls.size + ' canonical URLs.');
