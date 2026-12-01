// Tells IndexNow (Bing, Yandex, Seznam, Naver...) which public pages changed, so they recrawl them soon.
// Usage:  node tools/indexnow.mjs <changed file paths...>     (the GitHub Action passes the files a push changed)
//         node tools/indexnow.mjs --all                        (every URL in sitemap.xml)
//         add --dry to print the request without sending it
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './site-data.mjs';

const SITE = 'https://bloxwisp.github.io/';
const KEY = 'a7f3c91e4b2d8056f1e6a3c7d9b40e52';   // the key file at the site root: /<KEY>.txt
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const files = args.filter(a => !a.startsWith('--'));

const sitemap = readFileSync(join(ROOT, 'sitemap.xml'), 'utf8');
const known = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));

// a changed file -> its public URL (only pages listed in the sitemap count)
const toUrl = f => {
  f = f.replace(/\\/g, '/').replace(/^\.\//, '');
  if (!f.endsWith('.html')) return null;
  const u = SITE + f.replace(/(^|\/)index\.html$/, '$1');
  return known.has(u) ? u : null;
};
const urls = args.includes('--all') ? [...known] : [...new Set(files.map(toUrl).filter(Boolean))];
if (!urls.length) { console.log('IndexNow: no public page changed, nothing sent'); process.exit(0); }

const body = { host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}${KEY}.txt`, urlList: urls };
console.log(`IndexNow: ${urls.length} URL(s)\n  ` + urls.join('\n  '));
if (dry) process.exit(0);
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body),
});
console.log('IndexNow response:', r.status, r.statusText);   // 200/202 = accepted
if (r.status >= 400) process.exit(1);
