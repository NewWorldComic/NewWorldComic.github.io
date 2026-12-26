import { readFile, writeFile } from 'node:fs/promises';

// Only regenerate marked HTML links. Sitemap is the canonical URL source.
const SITE = 'https://newworldcomicraw.github.io';
const manual = JSON.parse(await readFile('data/manual-chapters.json', 'utf8'));
const content = JSON.parse(await readFile('data/content.json', 'utf8'));
const sitemap = await readFile('sitemap.xml', 'utf8');
const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const unxml = s => s.replace(/&(amp|lt|gt|quot|apos);/g, (_,k) => ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"})[k]);
const norm = v => String(v ?? '').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const time = c => {
  for (const k of ['updated_at','updatedAt','last_updated','lastUpdated','published_at','publishedAt','created_at','createdAt','posted_at','postedAt','date','timestamp']) {
    const n = Date.parse(c?.[k]);
    if (Number.isFinite(n)) return n;
  }
  return 0;
};
const records = new Map();
for (const c of [...(manual.chapters || []), ...(content.chapters || [])]) {
  const key = String(c?.slug || '').toLowerCase();
  if (key && !records.has(key)) records.set(key,c);
}
const legacy = {
  'kingdom-eng-891':'kingdom-raw-engraw-891',
  'one-piece-jap-raw-1196':'one-piece-raw-jap-1196',
  'one-piece-eng-raw-1196':'one-piece-raw-eng-1196',
  'one-piece-jap-raw-1197':'one-piece-raw-jap-1197'
};
const mangaMap = new Map();
for (const m of content.mangas || []) {
  for (const id of [m.id,m.slug,m.title]) if (id) mangaMap.set(norm(id),m);
}
const titleOf = c => c.title || ('Chapter ' + (c.number ?? ''));
const editionOf = c => {
  const v = String(c.title || '') + ' ' + String(c.slug || '');
  return /\bENG\b|\bENGLISH\b/i.test(v) ? 'ENG' :
    /\bJAP\b|\bJPN\b|\bJAPANESE\b/i.test(v) ? 'JAP' : 'CHAPTER';
};
const rows = [], seen = new Set();
for (const entry of sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)) {
  const loc = unxml(entry[1]);
  if (!loc.startsWith(SITE+'/')) throw new Error('Unexpected sitemap URL: '+loc);
  const href = loc.slice(SITE.length);
  const dynamic = href.match(/^\/chapter\.html\?slug=([^&#]+)$/);
  const staticPath = href.match(/^\/chapter\/([^/]+)\/$/);
  if (!dynamic && !staticPath) continue;
  if (seen.has(href)) continue;
  const slug = decodeURIComponent((dynamic || staticPath)[1]);
  let c = records.get(slug.toLowerCase()) || records.get(legacy[slug]?.toLowerCase());
  if (!c && staticPath) {
    // A still-published legacy static page may no longer have a data record.
    if (!/^[a-z0-9._-]+$/i.test(slug) || slug === '.' || slug === '..') throw Error('Unsafe static slug');
    const page = await readFile('chapter/'+slug+'/index.html','utf8');
    const title = page.match(/<h1\b[^>]*>([^<]+)<\/h1>/i)?.[1] || page.match(/<title>([^<]+)<\/title>/i)?.[1];
    if (!title) throw Error('Missing title for '+slug);
    c = {slug,title:unxml(title),number:''};
  }
  if (!c) throw Error('Missing record for '+href);
  if (dynamic && !(Array.isArray(c.pages) ? c.pages : c.images || []).length) throw Error('Empty release in sitemap: '+href);
  const manga = mangaMap.get(norm(c.mangaId || c.manga_id || c.seriesId || c.series_id || c.mangaTitle || c.manga || ''));
  const date = time(c) || Date.parse(entry[2].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || '') || 0;
  const japanese = manga && (/^(jp|jpn|japan)$/i.test(manga.country || manga.origin || manga.region || '') || /^(ja|jp|japanese)$/i.test(manga.language || manga.lang || ''));
  rows.push({href,c,manga,japanese,date,edition:editionOf(c)});
  seen.add(href);
}
if (!rows.length) throw Error('No canonical chapters; refusing to replace existing lists.');
rows.sort((a,b)=>b.date-a.date || Number(b.c.number||0)-Number(a.c.number||0) || a.href.localeCompare(b.href));
const latest = [], grouped = new Set();
for (const r of rows) {
  if (!r.japanese) continue;
  const key = norm(r.manga.id || r.manga.slug || r.manga.title)+'|'+r.edition;
  if (!grouped.has(key)) { grouped.add(key); latest.push(r); }
}
if (!latest.length) throw Error('No Japanese homepage releases found.');
const link = r => '<a href="'+esc(r.href)+'"><div><strong>'+esc(titleOf(r.c))+'</strong><span>Latest chapter · '+r.edition+'</span></div><b>Read →</b></a>';
const card = (r,i) => '<a class="home-card'+(i<2?' featured':'')+'" href="'+esc(r.href)+'"><div class="home-overlay"><small>Latest release</small><strong>'+esc(r.manga?.title || r.c.mangaTitle || titleOf(r.c))+'</strong><b>Chapter '+esc(r.c.number ?? '')+' · '+r.edition+'</b></div></a>';
function replaceBlock(html,name,markup) {
  const open = '<!-- BEGIN GENERATED '+name+' -->', close = '<!-- END GENERATED '+name+' -->';
  const a = html.indexOf(open), b = html.indexOf(close);
  if (a<0 || b<a || html.indexOf(open,a+open.length)!==-1 || html.indexOf(close,b+close.length)!==-1) throw Error('Invalid discovery markers: '+name);
  return html.slice(0,a+open.length)+'\n'+markup.join('\n')+'\n'+html.slice(b);
}
// Validate all markers before writing either file; failures stop the workflow.
const home = await readFile('index.html','utf8'), dir = await readFile('latest-chapters.html','utf8');
const nextHome = replaceBlock(replaceBlock(home,'HOME CARDS',latest.slice(0,6).map(card)),'HOME LINKS',latest.slice(0,18).map(link));
const nextDir = replaceBlock(dir,'CHAPTER DIRECTORY',rows.map(link));
if (nextHome!==home) await writeFile('index.html',nextHome,'utf8');
if (nextDir!==dir) await writeFile('latest-chapters.html',nextDir,'utf8');
console.log('Discovery: '+rows.length+' unique canonical chapters; '+latest.length+' latest Japanese editions.');
