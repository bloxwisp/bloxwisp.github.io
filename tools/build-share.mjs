// Share images (og:image, 1200x630) for every category page: the category's game wall behind a solid box
// with the logo, the title and the count, in the site's own fonts and colours. Rendered with headless Chrome.
// Run:  node tools/build-share.mjs      -> images/og/<slug>.jpg   (needs Chrome and ffmpeg; re-run when categories change)
import { writeFileSync, mkdirSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { loadSite, ROOT } from './site-data.mjs';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .find(p => existsSync(p));
if (!CHROME) throw new Error('no Chrome/Edge found');
const site = loadSite();
const COPY = JSON.parse(readFileSync(join(ROOT, 'tools/categories.json'), 'utf8'));
const tmp = join(tmpdir(), 'bloxwisp-share');
mkdirSync(tmp, { recursive: true });
mkdirSync(join(ROOT, 'images/og'), { recursive: true });
const url = rel => pathToFileURL(join(ROOT, rel)).href;

// one image: the game wall behind the box with the logo, a headline (h1 HTML) and a mono line
function render(slug, tiles, h1, line, boxWidth = 640) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="${url('type/fonts.css')}">
<style>
  html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#18191b}
  .wall{position:absolute;inset:-40px -20px;display:grid;grid-template-columns:repeat(8,1fr);gap:12px;transform:rotate(-4deg)}
  .wall img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;display:block}
  .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(24,25,27,.92) 0%,rgba(24,25,27,.55) 55%,rgba(24,25,27,.1) 100%)}
  .box{position:absolute;left:56px;top:50%;transform:translateY(-50%);width:${boxWidth}px;background:#18191b;border-radius:8px;padding:44px 48px;box-shadow:0 0 0 1px rgba(239,240,241,.12)}
  .logo{display:flex;align-items:center;gap:12px;font:600 26px/1 "Anybody",sans-serif;font-stretch:115%;color:#eff0f1;margin-bottom:28px}
  .logo img{width:44px;height:44px}.logo span{color:#ffc93c}
  h1{margin:0 0 20px;font:500 52px/1.02 "Anybody",sans-serif;font-stretch:115%;letter-spacing:-.02em;color:#eff0f1}
  h1 em{font-style:normal;color:#ffc93c}
  p{margin:0;font:500 22px/1.3 "Martian Mono",monospace;color:#ffc93c}
</style></head><body>
<div class="wall">${tiles.map(g => `<img src="${url(site.thumbFor(g))}">`).join('')}</div>
<div class="shade"></div>
<div class="box"><div class="logo"><img src="${url('images/logo-mark.svg')}"><div>Blox<span>Wisp</span></div></div>
<h1>${h1}</h1><p>${line}</p></div>
</body></html>`;
  const page = join(tmp, slug + '.html'), png = join(tmp, slug + '.png');
  writeFileSync(page, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1',
    '--window-size=1200,630', '--virtual-time-budget=4000', `--screenshot=${png}`, pathToFileURL(page).href], { stdio: 'ignore' });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', 'crop=1200:630:0:0', '-q:v', '3', join(ROOT, 'images/og', slug + '.jpg')]);
  console.log('images/og/' + slug + '.jpg');
}

// the home page (and the text pages): a wall mixed from every category, the home headline, the real counts
const mixed = [];
for (let round = 0; mixed.length < 40; round++) for (const sec of site.DATA) if (sec.games[round] && mixed.length < 40) mixed.push(sec.games[round]);
const total = site.DATA.reduce((a, s) => a + s.games.length, 0);
render('home', mixed, 'Skip the <em>slop.</em><br>Play good Roblox games.', `${total} hand-picked games · ${site.DATA.length} categories`, 790);

// play-style lists (tools/play-styles.json): the games whose 'with' label matches
const STYLES = JSON.parse(readFileSync(join(ROOT, 'tools/play-styles.json'), 'utf8'));
const allGames = [...new Map(site.DATA.flatMap(s => s.games).map(g => [g.name, g])).values()];
for (const [k, s] of Object.entries(STYLES)) {
  if (k.startsWith('_')) continue;
  const games = allGames.filter(g => new RegExp(s.match).test(g.with));
  const tiles = []; for (let i = 0; tiles.length < 40; i++) tiles.push(games[i % games.length]);
  render(s.slug, tiles, s.h1, `${games.length} hand-picked games`);
}

for (const sec of site.DATA) {
  const c = COPY[sec.cat];
  if (!c) continue;
  const tiles = []; for (let i = 0; tiles.length < 40; i++) tiles.push(sec.games[i % sec.games.length]);
  render(c.slug, tiles, c.h1, `${sec.games.length} hand-picked games`);
}
rmSync(tmp, { recursive: true, force: true });
