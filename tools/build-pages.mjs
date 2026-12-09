// Builds every generated page of the site from one header/footer:
//   privacy.html, terms.html, accessibility.html, 404.html   (English text pages)
//   he/privacy.html, he/terms.html, he/accessibility.html    (Hebrew text pages, RTL)
//   games/<slug>/index.html                                  (one page per category, data from index.html)
//   sitemap.xml
// Run:  node tools/build-pages.mjs      (index.html stays hand-written; re-run after changing the game list)
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { loadSite, ROOT } from './site-data.mjs';
import { TEXT_PAGES } from './text-pages.mjs';

const SITE = 'https://bloxwisp.github.io/';
const TODAY = new Date().toISOString().slice(0, 10);
const CSS_V = '2026113002';
const site = loadSite();
const COPY = JSON.parse(readFileSync(join(ROOT, 'tools/categories.json'), 'utf8'));
const CATS = site.DATA.filter(c => COPY[c.cat]).map(c => ({ ...COPY[c.cat], cat: c.cat, games: c.games }));

/* every game once, with its category; its own page lives at /game/<slug>/ */
const CAT_LABEL = Object.fromEntries(site.DATA.map(s => [s.cat, (site.CATLABELS[s.cat] && site.CATLABELS[s.cat].en) || s.catLabel]));
const GAMES = [];
{ const seen = new Set();
  for (const sec of site.DATA) for (const g of sec.games) {
    const slug = site.slugify(g.name);
    if (seen.has(slug)) continue;
    seen.add(slug);
    GAMES.push({ ...g, slug, cat: sec.cat, catLabel: CAT_LABEL[sec.cat], catPage: COPY[sec.cat] ? COPY[sec.cat].slug : null });
  } }
const gameUrl = g => `/game/${site.slugify(g.name)}/`;

/* play-style lists (with friends, solo, 1v1), from each game's 'with' label */
const STYLE_COPY = JSON.parse(readFileSync(join(ROOT, 'tools/play-styles.json'), 'utf8'));
const STYLES = Object.entries(STYLE_COPY).filter(([k]) => !k.startsWith('_'))
  .map(([k, s]) => ({ ...s, cat: k, games: GAMES.filter(g => new RegExp(s.match).test(g.with)) }));
const LISTS = [...STYLES, ...CATS];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const firstSentence = d => { const m = d.match(/^.+?[.!?](\s|$)/); return (m ? m[0] : d).trim(); };
/* search snippets: titles up to ~60 characters, descriptions 120-160 */
const LEN_WARN = [];
const checkLen = (path, title, desc) => {
  if (title.length > 60) LEN_WARN.push(`${path}: title ${title.length} chars`);
  if (desc.length < 120 || desc.length > 160) LEN_WARN.push(`${path}: description ${desc.length} chars`);
};
const write = (rel, html) => { const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, html, 'utf8'); };

const UI = {
  en: { games: 'Games', start: 'Start here', rules: 'How we pick', faq: 'FAQ', browse: 'Browse the list →', all: 'All games', home: 'Home',
        legal: 'Legal', privacy: 'Privacy', terms: 'Terms', a11y: 'Accessibility', cats: 'Best games by category', skip: 'Skip to the text',
        credit: 'BloxWisp is a hand-picked list of Roblox games, updated over time.',
        disclaimer: 'BloxWisp is an independent fan list. It is not affiliated with or endorsed by Roblox Corporation. Game names and images belong to their creators.',
        onPage: 'On this page', updated: 'Last updated', other: 'עברית' },
  he: { games: 'משחקים', start: 'להתחיל כאן', rules: 'איך בוחרים', faq: 'שאלות נפוצות', browse: 'לרשימה ←', all: 'כל המשחקים', home: 'דף הבית',
        legal: 'משפטי', privacy: 'פרטיות', terms: 'תנאי שימוש', a11y: 'נגישות', cats: 'המשחקים הכי טובים לפי קטגוריה', skip: 'דילוג לטקסט',
        credit: 'BloxWisp היא רשימה של משחקי רובלוקס שנבחרו ביד, ומתעדכנת עם הזמן.',
        disclaimer: 'BloxWisp היא רשימה עצמאית של מעריצים. היא לא קשורה ל-Roblox Corporation ולא מאושרת על ידה. שמות המשחקים והתמונות שייכים ליוצרים שלהם.',
        onPage: 'בעמוד הזה', updated: 'עודכן לאחרונה', other: 'English' },
};

function head({ lang = 'en', title, desc, path, noindex = false, alt = null, extra = '', jsonld = null, gaming = false,
                ogImage = 'images/og/home.jpg', ogAlt = 'BloxWisp: skip the slop, play good Roblox games', ogSize = [1200, 630] }) {
  const url = SITE + path;
  const img = SITE + ogImage;
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}"${gaming ? ' data-type="software"' : ''}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${gaming ? '<meta name="page-type" content="software">\n<meta name="site-kind" content="gaming">\n' : ''}${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
${alt ? alt.map(a => `<link rel="alternate" hreflang="${a.lang}" href="${SITE + a.path}">`).join('\n') + '\n' : ''}<link rel="icon" href="/favicon.ico" sizes="48x48 96x96">
<link rel="icon" type="image/svg+xml" href="/images/logo-mark.svg">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<meta name="theme-color" content="#18191b">
<meta property="og:site_name" content="BloxWisp">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="${ogSize[0]}">
<meta property="og:image:height" content="${ogSize[1]}">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang === 'he' ? 'he_IL' : 'en_US'}">
<meta name="twitter:card" content="${ogSize[0] > ogSize[1] ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
<link href="/type/fonts.css" rel="stylesheet">
<link href="/site.css?v=${CSS_V}" rel="stylesheet">
<link href="/page.css?v=${CSS_V}" rel="stylesheet">
${jsonld ? `<script type="application/ld+json">\n${JSON.stringify(jsonld, null, 1)}\n</script>\n` : ''}<script src="/a11y.js" data-lang="${lang}" data-statement="/${lang === 'he' ? 'he/' : ''}accessibility.html"></script>
${extra}</head>`;
}

function nav(lang, skipTo = '#main') {
  const t = UI[lang];
  return `<body class="doc-page">
<a class="skip" href="${skipTo}">${t.skip}</a>
<header class="nav">
  <div class="wrap nav__bar">
    <a class="logo" href="/" aria-label="BloxWisp, ${t.home}">
      <img class="logo-mark" src="/images/logo-mark.svg" alt="" width="34" height="34">
      <span class="logo-name">Blox<span>Wisp</span></span>
    </a>
    <nav class="nav__links" aria-label="Main">
      <div class="nav__item"><a class="nav__link" href="/#games">${t.games}</a></div>
      <div class="nav__item"><a class="nav__link" href="/#picks">${t.start}</a></div>
      <div class="nav__item"><a class="nav__link" href="/#rules">${t.rules}</a></div>
      <div class="nav__item"><a class="nav__link" href="/#faq">${t.faq}</a></div>
    </nav>
    <div class="nav__actions">
      <a class="btn btn--primary" href="/#games">${t.browse}</a>
      <a class="btn btn--secondary nav__back" href="/#games">${t.all}</a>
    </div>
  </div>
</header>`;
}

/* the category links every generated page and the home page share (home has a hand-copied version) */
export function catLinks(current = null) {
  return LISTS.map(c => `<li><a href="/games/${c.slug}/"${c.slug === current ? ' aria-current="page"' : ''}>${esc(c.name)}</a></li>`).join('');
}

function footer(lang, path, current = null) {
  const t = UI[lang];
  const he = lang === 'he' ? 'he/' : '';
  const cur = f => path.endsWith(f) ? ' aria-current="page"' : '';
  return `<footer class="closing closing--doc" aria-labelledby="foot-h">
  <div class="wrap">
    <h2 class="vh" id="foot-h">${lang === 'he' ? 'קישורים באתר' : 'Site links'}</h2>
    <p class="close__word" aria-hidden="true">Blox<span>Wisp</span></p>
    <div class="closing__links">
      <div><p>${t.credit}</p></div>
      <div class="footer__col"><h3>${t.games}</h3><ul><li><a href="/#picks">${t.start}</a></li><li><a href="/#games">${t.all}</a></li></ul></div>
      <div class="footer__col"><h3>BloxWisp</h3><ul><li><a href="/#rules">${t.rules}</a></li><li><a href="/#faq">${t.faq}</a></li></ul></div>
      <div class="footer__col"><h3>${t.legal}</h3><ul><li><a href="/${he}privacy.html"${cur('privacy.html')}>${t.privacy}</a></li><li><a href="/${he}terms.html"${cur('terms.html')}>${t.terms}</a></li><li><a href="/${he}accessibility.html"${cur('accessibility.html')}>${t.a11y}</a></li></ul></div>
    </div>
    <nav class="footer__cats" aria-label="${t.cats}">
      <h3>${t.cats}</h3>
      <ul>${catLinks(current)}</ul>
    </nav>
    <div class="footer__legal">
      <span>© 2026 BloxWisp</span>
      <p>${t.disclaimer}</p>
    </div>
  </div>
</footer>
</body>
</html>
`;
}

/* ---------- text pages ---------- */
function textPage(p) {
  const t = UI[p.lang];
  const sections = p.sections;
  const n = i => String(i + 1).padStart(2, '0');
  const toc = sections.map((s, i) => `<li><a href="#${s.id}"><span class="doc__n">${n(i)}</span>${s.h}</a></li>`).join('\n          ');
  const secs = sections.map((s, i) => `      <section class="doc__sec" id="${s.id}" aria-labelledby="${s.id}-h">
        <h2 id="${s.id}-h"><span class="doc__n" aria-hidden="true">${n(i)}</span>${s.h}</h2>
${s.html.trim().split('\n').map(l => '        ' + l.trim()).join('\n')}
      </section>`).join('\n');
  const otherLang = p.lang === 'he' ? 'en' : 'he';
  const otherPath = p.lang === 'he' ? p.file : 'he/' + p.file;
  const path = (p.lang === 'he' ? 'he/' : '') + p.file;
  checkLen(path, `${p.title} | BloxWisp`, p.desc);
  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': SITE + path, url: SITE + path, name: p.title, description: p.desc, inLanguage: p.lang,
      dateModified: p.date, isPartOf: { '@id': SITE + '#website' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'BloxWisp', item: SITE },
      { '@type': 'ListItem', position: 2, name: p.crumb, item: SITE + path } ] } ] };
  return head({ lang: p.lang, title: `${p.title} | BloxWisp`, desc: p.desc, path, jsonld,
    alt: [{ lang: 'en', path: p.file }, { lang: 'he', path: 'he/' + p.file }] }) + '\n' + nav(p.lang) + `
<main id="main" class="doc">
  <div class="wrap">
    <div class="doc__head">
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">${t.home}</a></li><li aria-current="page">${p.crumb}</li></ol></nav>
      <h1>${p.title}</h1>
      <p class="doc__lead">${p.lead}</p>
      <p class="doc__meta">${t.updated} <time datetime="${p.date}">${p.dateText}</time> · <a href="/${otherPath}" hreflang="${otherLang}" lang="${otherLang}">${t.other}</a></p>
    </div>
    <div class="doc__body">
      <nav class="doc__toc" aria-label="${t.onPage}">
        <p>${t.onPage}</p>
        <ol>
          ${toc}
        </ol>
      </nav>
      <article class="doc__text">
${secs}
      </article>
    </div>
  </div>
</main>
` + footer(p.lang, path);
}

/* a game card on the generated pages: links to the game's own page */
function gameCard(g) {
  return `
        <a class="card" href="${gameUrl(g)}">
          <div class="card-thumb"><img ${site.thumbAttrs(g, '(max-width: 760px) 46vw, 300px', '/')} alt="${esc(g.name)}" width="320" height="320" loading="lazy"></div>
          <div class="card-body">
            <div class="card-top"><h3>${esc(g.name)}</h3></div>
            <p>${esc(firstSentence(g.desc))}</p>
            <div class="card-foot"><span class="best-with mono">${esc(g.with)}</span><span class="card-play mono">View →</span></div>
          </div>
        </a>`;
}

/* ---------- category and play-style pages ---------- */
function categoryPage(c) {
  const n = c.games.length;
  const path = `games/${c.slug}/`;
  const solo = c.games.filter(g => /solo|1\+/.test(g.with)).length;
  const withFriends = c.games.filter(g => !/^solo$|hardcore solo|chill solo/.test(g.with)).length;
  const base = `${c.title}: ${n} Picks`;
  const title = (base + ' | BloxWisp').length <= 60 ? base + ' | BloxWisp' : base;   // keep the brand only when it fits
  const desc = c.desc;
  checkLen(path, title, desc);

  // hero wall: seven columns of the category's own icons, each column twice for a seamless loop
  const COLS = 7, PER = 5;
  const pool = []; for (let i = 0; pool.length < COLS * PER; i++) pool.push(c.games[i % n]);
  const tile = (g, lazy) => `<span class="wall-tile"><img src="/${site.thumbFor(g)}" alt="" width="180" height="180"${lazy ? ' loading="lazy"' : ''}></span>`;
  let wall = '';
  for (let col = 0; col < COLS; col++) {
    const items = pool.filter((_, i) => i % COLS === col);
    wall += `<div class="wall-col" style="--t:${56 + col * 6}s">${items.map(g => tile(g, false)).join('')}${items.map(g => tile(g, true)).join('')}</div>`;
  }

  const cards = c.games.map(g => gameCard(g)).join('');

  const others = LISTS.filter(o => o.slug !== c.slug).map(o => `
        <a class="menu-card" href="/games/${o.slug}/"><span class="panel">${o.games.slice(0, 3).map(g => `<img src="/${site.thumbFor(g)}" alt="" width="160" height="160" loading="lazy">`).join('')}</span><b>${esc(o.name)}</b><span>${o.games.length} games</span></a>`).join('');

  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': SITE + path, url: SITE + path, name: c.h1, description: desc, inLanguage: 'en',
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}images/og/${c.slug}.jpg`, width: 1200, height: 630 },
      isPartOf: { '@id': SITE + '#website' }, mainEntity: { '@id': SITE + path + '#list' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'BloxWisp', item: SITE },
      { '@type': 'ListItem', position: 2, name: c.name, item: SITE + path } ] },
    { '@type': 'ItemList', '@id': SITE + path + '#list', name: c.h1, numberOfItems: n, itemListOrder: 'https://schema.org/ItemListUnordered',
      itemListElement: c.games.map((g, i) => ({ '@type': 'ListItem', position: i + 1,
        item: { '@type': 'VideoGame', name: g.name, description: firstSentence(g.desc), url: SITE + gameUrl(g).slice(1), sameAs: site.playUrl(g), image: SITE + site.iconFor(g), gamePlatform: 'Roblox' } })) },
  ] };

  const extra = `<script type="module" src="/kit/moments/moments.js"></script>\n`;
  return head({ title, desc, path, jsonld, extra, gaming: true, ogImage: `images/og/${c.slug}.jpg`, ogAlt: `${c.h1}: ${n} hand-picked games on BloxWisp` }) + '\n' + nav('en', '#list').replace('<body class="doc-page">', '<body class="cat-page">') + `
<main id="main">
  <section class="hero hero--cat" aria-labelledby="hero-h" data-enter>
    <div class="hero__bg" aria-hidden="true">${wall}</div>
    <button class="wall-pause" type="button" aria-pressed="false" aria-label="Pause the moving game wall"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg></button>
    <div class="wrap">
      <div class="hero__box">
        <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">${esc(c.name)}</li></ol></nav>
        <h1 id="hero-h">${esc(c.h1)}</h1>
        <p class="hero__lead">${esc(c.lead)}</p>
        <div class="btn-row">
          <a class="btn btn--primary" href="#list">See the ${n} games ↓</a>
          <a class="btn btn--secondary" href="/#games">All 320 games</a>
        </div>
      </div>
    </div>
  </section>

  <section class="block cat-list" id="list" aria-labelledby="list-h">
    <div class="wrap">
      <div class="section-head section-head--split cat-choose">
        <h2 id="list-h">${esc(c.chooseTitle)}</h2>
        <p>${esc(c.choose)}</p>
      </div>
      <div class="proof" data-moment="counter-rolls">
        <div><p class="t-stat">${n}</p><p class="t-small">${esc(c.noun)} on the list</p></div>
        <div><p class="t-stat">${solo}</p><p class="t-small">can be played solo</p></div>
        <div><p class="t-stat">${withFriends}</p><p class="t-small">can be played with friends</p></div>
      </div>
      <div class="cat-head">
        <span class="section-num">${n}</span>
        <p class="cat-title">All ${esc(c.noun)}</p>
        <span class="section-count mono">Opens on roblox.com</span>
      </div>
      <div class="grid">${cards}
      </div>
    </div>
  </section>

  <section class="block cat-more" id="more" aria-labelledby="more-h">
    <div class="wrap">
      <div class="section-head section-head--split">
        <h2 id="more-h">More lists</h2>
        <a class="btn btn--secondary" href="/#games">Browse all 320 games</a>
      </div>
      <div class="menu-cards cat-more__grid">${others}
      </div>
    </div>
  </section>
</main>
<script>
document.querySelectorAll('.wall-pause').forEach(b => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', on ? 'Play the moving game wall' : 'Pause the moving game wall');
  b.closest('.hero').classList.toggle('is-paused', on);
}));
</script>
` + footer('en', path, c.slug);
}

/* real numbers from Roblox's public API (tools/roblox-stats.mjs, refreshed weekly) */
const STATS_FILE = join(ROOT, 'tools/roblox-stats.json');
const STATS = existsSync(STATS_FILE) ? JSON.parse(readFileSync(STATS_FILE, 'utf8')) : { games: {} };
const compact = n => n == null ? null : n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, '') + 'B'
  : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M'
  : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K' : String(n);
const niceDate = iso => iso ? new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }) : null;
function statsBlock(g) {
  const s = STATS.games[g.slug];
  if (!s) return '';
  const likes = s.up != null && s.down != null && s.up + s.down > 0 ? Math.round(100 * s.up / (s.up + s.down)) + '%' : null;
  const items = [
    [compact(s.playing), 'playing when checked'],
    [compact(s.visits), 'visits'],
    [likes, 'of votes are likes'],
    [s.updated ? new Date(s.updated + 'T12:00:00Z').toLocaleDateString('en-US', s.updated.slice(0, 4) === s.checked.slice(0, 4)
      ? { month: 'short', day: 'numeric', timeZone: 'UTC' } : { month: 'short', year: 'numeric', timeZone: 'UTC' }) : null, 'last game update'],
  ].filter(([v]) => v != null);
  const extra = [
    s.maxPlayers ? `Servers hold up to ${s.maxPlayers} players` : null,
    s.favorites ? `${compact(s.favorites)} favorites` : null,
    s.created ? `on Roblox since ${niceDate(s.created)}` : null,
  ].filter(Boolean).join(' · ');
  return `
    <section class="game__stats" aria-labelledby="stats-h">
      <h2 id="stats-h" class="vh">${esc(g.name)} on Roblox in numbers</h2>
      <div class="proof">${items.map(([v, l]) => `<div><p class="t-stat">${esc(v)}</p><p class="t-small">${l}</p></div>`).join('')}</div>
      <p class="game__stats-note">${esc(extra)}${extra ? '. ' : ''}Numbers from Roblox, checked ${esc(niceDate(s.checked))}.</p>
    </section>`;
}

/* ---------- one page per game: /game/<slug>/ ---------- */
function gamePage(g) {
  const path = `game/${g.slug}/`;
  const cat = CATS.find(c => c.cat === g.cat);
  const styles = STYLES.filter(s => s.games.some(x => x.slug === g.slug));
  // the description, cut at a sentence so it stays under 160 characters
  let desc = '';
  for (const s of g.desc.match(/[^.!?]+[.!?]+(\s|$)/g) || [g.desc]) { if ((desc + s).trim().length > 160) break; desc += s; }
  desc = (desc || g.desc.slice(0, 157) + '…').trim();
  if (desc.length < 120) desc = `${desc} Hand-picked on BloxWisp: ${g.catLabel}, ${g.with}.`.slice(0, 160);
  const base = `${g.name}: Roblox ${g.catLabel.split(' / ')[0]} Game`;
  const title = (base + ' | BloxWisp').length <= 60 ? base + ' | BloxWisp' : base;
  checkLen(path, title, desc);

  // similar games: same category, those that share the play style first
  const pool = (cat ? cat.games : GAMES.filter(x => x.cat === g.cat)).filter(x => site.slugify(x.name) !== g.slug);
  const sameWith = pool.filter(x => x.with === g.with);
  const similar = [...sameWith, ...pool.filter(x => x.with !== g.with)].slice(0, 8);
  const mode = /1v1|group|friend|squad|crew|players|server|large/.test(g.with) ? (/solo|1\+/.test(g.with) ? ['SinglePlayer', 'MultiPlayer'] : ['MultiPlayer']) : ['SinglePlayer'];

  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'VideoGame', '@id': SITE + path + '#game', name: g.name, description: g.desc, url: SITE + path, sameAs: site.playUrl(g),
      image: SITE + site.iconFor(g), genre: g.catLabel, gamePlatform: 'Roblox', playMode: mode, applicationCategory: 'Game' },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'BloxWisp', item: SITE },
      ...(cat ? [{ '@type': 'ListItem', position: 2, name: cat.name, item: `${SITE}games/${cat.slug}/` }] : []),
      { '@type': 'ListItem', position: cat ? 3 : 2, name: g.name, item: SITE + path } ] } ] };

  return head({ title, desc, path, jsonld, gaming: true, ogImage: site.iconFor(g), ogAlt: `${g.name} on Roblox`, ogSize: [512, 512] }) + '\n'
    + nav('en').replace('<body class="doc-page">', '<body class="game-page">') + `
<main id="main" class="game">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${cat ? `<li><a href="/games/${cat.slug}/">${esc(cat.name)}</a></li>` : ''}<li aria-current="page">${esc(g.name)}</li></ol></nav>
    <article class="game__main" data-enter>
      <div class="game__art"><img src="/${site.iconFor(g)}" alt="${esc(g.name)}" width="512" height="512"></div>
      <div class="game__text">
        <p class="hero__eyebrow">${esc(g.catLabel)} · Roblox</p>
        <h1>${esc(g.name)}</h1>
        <p class="game__desc">${esc(g.desc)}</p>
        <dl class="game__facts">
          <div><dt>Best with</dt><dd>${esc(g.with)}</dd></div>
          <div><dt>Category</dt><dd>${cat ? `<a href="/games/${cat.slug}/">${esc(g.catLabel)}</a>` : esc(g.catLabel)}</dd></div>
          ${styles.length ? `<div><dt>Lists</dt><dd>${styles.map(s => `<a href="/games/${s.slug}/">${esc(s.name)}</a>`).join(', ')}</dd></div>` : ''}
        </dl>
        <div class="btn-row">
          <a class="btn btn--primary" href="${esc(site.playUrl(g))}" target="_blank" rel="noopener">Play ${esc(g.name)} on Roblox ↗</a>
          ${cat ? `<a class="btn btn--secondary" href="/games/${cat.slug}/">More ${esc(cat.name.toLowerCase())} games</a>` : ''}
        </div>
      </div>
    </article>
    ${statsBlock(g)}
  </div>
  ${similar.length ? `<section class="block game__more" aria-labelledby="more-h">
    <div class="wrap">
      <div class="section-head"><h2 id="more-h">If you like ${esc(g.name)}, try these</h2></div>
      <div class="grid">${similar.map(gameCard).join('')}
      </div>
    </div>
  </section>` : ''}
</main>
` + footer('en', path);
}

/* ---------- 404 (served at any path, so every link is absolute) ---------- */
function notFound() {
  return head({ title: 'Page not found | BloxWisp', desc: 'This page does not exist on BloxWisp.', path: '404.html', noindex: true }) + '\n' + nav('en') + `
<main id="main" class="doc doc--404">
  <div class="wrap">
    <div class="doc__head">
      <p class="doc__code" aria-hidden="true">404</p>
      <h1>This page does not exist</h1>
      <p class="doc__lead">The link may be old or mistyped. The full list of games is one click away.</p>
      <div class="btn-row">
        <a class="btn btn--primary" href="/#games">Browse the games →</a>
        <a class="btn btn--secondary" href="/#picks">Start here</a>
      </div>
    </div>
  </div>
</main>
` + footer('en', '404.html');
}

/* ---------- home page: write the English render into index.html so crawlers get it without JavaScript.
   The page's own script renders the same markup again on load (and in other languages). ---------- */
function prerenderHome() {
  const EN = site.EN;
  const fs1 = d => { const m = String(d).match(/^.+?[.!?。！？](?=\s|$)/); return m ? m[0] : d; };
  const label = sec => (site.CATLABELS[sec.cat] && site.CATLABELS[sec.cat].en) || sec.catLabel;
  const total = site.DATA.reduce((a, s) => a + s.games.length, 0);
  const CAT_PAGES = Object.fromEntries(CATS.map(c => [c.cat, c.slug]));

  const stats = `
    <div><p class="t-stat">${total}</p><p class="t-small">${EN.statGames}</p></div>
    <div><p class="t-stat">${site.DATA.length}</p><p class="t-small">${EN.statCats}</p></div>
    <div><p class="t-stat">100%</p><p class="t-small">${EN.statBrainrot}</p></div>
  `;
  const picks = site.DATA.slice(0, 5).map((sec, i) => ({ sec, g: sec.games[0] })).filter(p => p.g).map(({ sec, g }, i) => {
    const icon = site.iconFor(g);
    return `<button class="pick" type="button" data-cat="${sec.cat}" data-idx="0">
      <span class="pick__art">${icon ? `<img ${site.thumbAttrs(g, '(max-width: 760px) 70vw, 240px')} alt="" width="320" height="320" loading="lazy">` : ''}<span class="pick-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span></span>
      <span class="pick-body"><span class="pick-cat">${label(sec)}</span><b>${esc(g.name)}</b><span class="pick-desc">${esc(fs1(g.desc))}</span></span>
    </button>`;
  }).join('');
  const sections = site.DATA.map((sec, si) => `<div class="section" data-cat="${sec.cat}">
      <div class="cat-head">
        <span class="section-num">${String(si + 1).padStart(2, '0')}</span>
        <h3 class="cat-title">${label(sec)}</h3>
        <span class="section-count mono">${sec.games.length} ${EN.games}</span>
        ${CAT_PAGES[sec.cat] ? `<a class="cat-page-link" href="/games/${CAT_PAGES[sec.cat]}/">See the page →</a>` : ''}
      </div>
      <div class="grid">${sec.games.map((g, gi) => {
        const icon = site.iconFor(g);
        return `
          <a class="card" href="${gameUrl(g)}" style="--accent:#ffc93c" data-cat="${sec.cat}" data-idx="${gi}">
            <div class="card-thumb${icon ? '' : ' no-img'}" data-game-slug="${site.slugify(g.name)}" data-cat="${sec.cat}" data-idx="${gi}">${icon ? `<img ${site.thumbAttrs(g, '(max-width: 760px) 46vw, 300px')} alt="${esc(g.name)}" width="320" height="320" loading="lazy" decoding="async">` : esc(g.name)}</div>
            <div class="card-body">
              <div class="card-top"><h3>${esc(g.name)}</h3></div>
              <p>${esc(fs1(g.desc))}</p>
              <div class="card-foot"><span class="tag mono">${label(sec)}</span><span class="best-with mono">${esc(g.with)}</span></div>
            </div>
          </a>`; }).join('')}
      </div>
    </div>`).join('\n');
  const faq = site.FAQ.en.items.map(([q, a]) => `<div class="faq__item"><h3>${q}</h3><p>${a}</p></div>`).join('');

  const all = site.DATA.flatMap(s => s.games);
  const itemList = { '@context': 'https://schema.org', '@type': 'ItemList', '@id': SITE + '#gamelist',
    name: 'Actually good Roblox games, hand-picked', description: 'A hand-picked list of Roblox games worth playing.', url: SITE,
    numberOfItems: all.length, itemListOrder: 'https://schema.org/ItemListUnordered',
    itemListElement: all.map((g, i) => ({ '@type': 'ListItem', position: i + 1,
      item: { '@type': 'VideoGame', name: g.name, description: g.desc, url: site.playUrl(g), applicationCategory: 'Game', gamePlatform: 'Roblox' } })) };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: site.FAQ.en.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) };
  const schema = `<script type="application/ld+json" id="gamesSchema">${JSON.stringify(itemList)}</script>\n<script type="application/ld+json" id="faqSchema">${JSON.stringify(faqLd)}</script>`;

  let html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const fill = (name, body) => {
    const re = new RegExp(`(<!--prerender:${name}-->)[\\s\\S]*?(<!--/prerender:${name}-->)`);
    if (!re.test(html)) throw new Error('index.html is missing the prerender:' + name + ' markers');
    html = html.replace(re, (_, a, b) => a + body + b);
  };
  fill('stats', stats); fill('picks', picks); fill('sections', sections); fill('faq', faq); fill('schema', schema);
  writeFileSync(join(ROOT, 'index.html'), html, 'utf8');
}

/* ---------- build ---------- */
prerenderHome();
for (const p of TEXT_PAGES) write((p.lang === 'he' ? 'he/' : '') + p.file, textPage(p));
write('404.html', notFound());
for (const c of LISTS) write(`games/${c.slug}/index.html`, categoryPage(c));
for (const g of GAMES) write(`game/${g.slug}/index.html`, gamePage(g));

const url = (loc, lastmod, freq, pri, alts) => `  <url>
    <loc>${SITE + loc}</loc>
${alts ? alts.map(a => `    <xhtml:link rel="alternate" hreflang="${a.lang}" href="${SITE + a.path}"/>`).join('\n') + '\n' : ''}    <lastmod>${lastmod}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${pri}</priority>
  </url>`;
const textAlts = f => [{ lang: 'en', path: f }, { lang: 'he', path: 'he/' + f }];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[
  url('', TODAY, 'weekly', '1.0'),
  ...LISTS.map(c => url(`games/${c.slug}/`, TODAY, 'weekly', '0.8')),
  ...GAMES.map(g => url(`game/${g.slug}/`, TODAY, 'monthly', '0.6')),
  ...['privacy.html', 'terms.html', 'accessibility.html'].flatMap(f => [url(f, TODAY, 'yearly', '0.3', textAlts(f)), url('he/' + f, TODAY, 'yearly', '0.3', textAlts(f))]),
].join('\n')}
</urlset>
`);
console.log(`built ${TEXT_PAGES.length} text pages, 404, ${CATS.length} category pages (${CATS.reduce((a, c) => a + c.games.length, 0)} games), sitemap`);
if (LEN_WARN.length) console.log('LENGTH WARNINGS:\n  ' + LEN_WARN.join('\n  ')); else console.log('titles and descriptions: all within length');
