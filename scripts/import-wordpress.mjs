// Imports posts and projects from WordPress into Hugo page bundles.
// Usage: npm run import            (or: npm run import -- https://caffearch.com)
// Review the result with `git diff` before committing.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import TurndownService from 'turndown';
import { parse, stringify } from 'yaml';

const site = (process.argv[2] ?? 'https://caffearch.com').replace(/\/$/, '');
const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
turndown.remove(['style', 'script', 'form', 'noscript']);

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res;
}

async function all(base) {
  const items = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await get(`${site}/wp-json/wp/v2/${base}?per_page=50&page=${page}&_embed=1`);
    pages = Number(res.headers.get('x-wp-totalpages') ?? 1);
    items.push(...await res.json());
  }
  return items;
}

const decode = (html) => turndown.turndown(html).replace(/\\(?=[\[\]_*.#-])/g, '');

async function download(url, dir) {
  const name = decodeURIComponent(path.basename(new URL(url, site).pathname))
    .replace(/[^\w.-]+/g, '-').slice(-80).toLowerCase();
  try {
    const res = await get(new URL(url, site));
    await writeFile(path.join(dir, name), Buffer.from(await res.arrayBuffer()));
    return name;
  } catch (error) {
    console.warn(`  image skipped: ${error.message}`);
    return null;
  }
}

const used = new Set();

async function save(section, item) {
  let slug = decodeURIComponent(item.slug).replace(/[^a-z0-9-]+/gi, '').replace(/-+$/, '');
  // Two posts can end up with the same clean slug
  if (used.has(`${section}/${slug}`)) slug += `-${item.date.slice(0, 4)}`;
  used.add(`${section}/${slug}`);
  const dir = path.join('content', section, slug);
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, 'index.md');

  let front = {};
  try { front = parse((await readFile(file, 'utf8')).split('---\n')[1]) ?? {}; } catch {}

  let html = item.content?.rendered ?? '';
  const urls = new Set([...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]));
  const images = [];
  for (const url of urls) {
    const name = await download(url, dir);
    if (!name) continue;
    html = html.split(url).join(name);
    images.push(name);
  }

  const featured = item._embedded?.['wp:featuredmedia']?.[0]?.source_url;
  const cover = featured ? await download(featured, dir) : null;
  const terms = (item._embedded?.['wp:term'] ?? []).flat();

  front.title = decode(item.title.rendered);
  front.date = item.date.slice(0, 10);
  if (cover) front.cover = cover;
  if (section === 'projects' && images.length) front.gallery = images;
  const tags = terms.filter((t) => t.taxonomy.includes('tag')).map((t) => t.name);
  if (tags.length) front.tags = tags;
  const old = new URL(item.link).pathname;
  if (!old.includes('%')) front.aliases = [old];

  // Project images go to the gallery, so drop them from the text
  const body = section === 'projects' ? html.replace(/<img[^>]*>/g, '') : html;
  await writeFile(file, `---\n${stringify(front)}---\n${turndown.turndown(body)}\n`);
  console.log(`${section}/${slug}: ${images.length} images in text${cover ? ', cover' : ''}`);
}

const types = await (await get(`${site}/wp-json/wp/v2/types`)).json();
const portfolio = Object.values(types).find((t) => /portfolio|project/i.test(`${t.slug} ${t.rest_base}`));

for (const item of await all('posts')) await save('blog', item);
if (portfolio) for (const item of await all(portfolio.rest_base)) await save('projects', item);
else console.warn('No portfolio type in the REST API. Export projects from WordPress (Tools > Export) instead.');
