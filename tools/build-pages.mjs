// Builds every generated page of the site from one header/footer:
//   privacy.html, terms.html, accessibility.html, 404.html   (English text pages)
//   he/privacy.html, he/terms.html, he/accessibility.html    (Hebrew text pages, RTL)
//   games/<slug>/index.html                                  (one page per category, data from index.html)
//   sitemap.xml
// Run:  node tools/build-pages.mjs      (index.html stays hand-written; re-run after changing the game list)
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { loadSite, ROOT } from './site-data.mjs';
import { TEXT_PAGES } from './text-pages.mjs';

const SITE = 'https://bloxwisp.github.io/';
const TODAY = new Date().toISOString().slice(0, 10);
const CSS_V = '2026113002';
const site = loadSite();
const COPY = JSON.parse(readFileSync(join(ROOT, 'tools/categories.json'), 'utf8'));
const CATS = site.DATA.filter(c => COPY[c.cat]).map(c => ({ ...COPY[c.cat], cat: c.cat, games: c.games }));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const firstSentence = d => { const m = d.match(/^.+?[.!?](\s|$)/); return (m ? m[0] : d).trim(); };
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

function head({ lang = 'en', title, desc, path, noindex = false, alt = null, extra = '', jsonld = null, gaming = false }) {
  const url = SITE + path;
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
<meta property="og:image" content="${SITE}images/og-image.png">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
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
  return CATS.map(c => `<li><a href="/games/${c.slug}/"${c.slug === current ? ' aria-current="page"' : ''}>${esc(c.name)}</a></li>`).join('');
}

function footer(lang, path, current = null) {
  const t = UI[lang];
  const he = lang === 'he' ? 'he/' : '';
  const cur = f => path.endsWith(f) ? ' aria-current="page"' : '';
  return `<footer class="closing closing--doc">
  <div class="wrap">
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
  return head({ lang: p.lang, title: `${p.title} | BloxWisp`, desc: p.desc, path,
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

/* ---------- category pages ---------- */
function categoryPage(c) {
  const n = c.games.length;
  const path = `games/${c.slug}/`;
  const solo = c.games.filter(g => /solo|1\+/.test(g.with)).length;
  const withFriends = c.games.filter(g => !/^solo$|hardcore solo|chill solo/.test(g.with)).length;
  const title = `${c.title} (${n} hand-picked) | BloxWisp`;
  const desc = `${n} ${c.noun} on Roblox worth playing, each one played before it was added. ${c.lead.split('. ')[0].replace(/\.$/, '')}.`;

  // hero wall: seven columns of the category's own icons, each column twice for a seamless loop
  const COLS = 7, PER = 5;
  const pool = []; for (let i = 0; pool.length < COLS * PER; i++) pool.push(c.games[i % n]);
  const tile = (g, lazy) => `<span class="wall-tile"><img src="/${site.iconFor(g)}" alt="" width="180" height="180"${lazy ? ' loading="lazy"' : ''}></span>`;
  let wall = '';
  for (let col = 0; col < COLS; col++) {
    const items = pool.filter((_, i) => i % COLS === col);
    wall += `<div class="wall-col" style="--t:${56 + col * 6}s">${items.map(g => tile(g, false)).join('')}${items.map(g => tile(g, true)).join('')}</div>`;
  }

  const cards = c.games.map(g => `
        <a class="card" href="${esc(site.playUrl(g))}" target="_blank" rel="noopener">
          <div class="card-thumb"><img src="/${site.iconFor(g)}" alt="${esc(g.name)}" width="320" height="320" loading="lazy"></div>
          <div class="card-body">
            <div class="card-top"><h3>${esc(g.name)}</h3></div>
            <p>${esc(firstSentence(g.desc))}</p>
            <div class="card-foot"><span class="best-with mono">${esc(g.with)}</span><span class="card-play mono">Roblox ↗</span></div>
          </div>
        </a>`).join('');

  const others = CATS.filter(o => o.slug !== c.slug).map(o => `
        <a class="menu-card" href="/games/${o.slug}/"><span class="panel">${o.games.slice(0, 3).map(g => `<img src="/${site.iconFor(g)}" alt="" width="160" height="160" loading="lazy">`).join('')}</span><b>${esc(o.name)}</b><span>${o.games.length} games</span></a>`).join('');

  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': SITE + path, url: SITE + path, name: c.h1, description: desc, inLanguage: 'en',
      isPartOf: { '@id': SITE + '#website' }, mainEntity: { '@id': SITE + path + '#list' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'BloxWisp', item: SITE },
      { '@type': 'ListItem', position: 2, name: c.name, item: SITE + path } ] },
    { '@type': 'ItemList', '@id': SITE + path + '#list', name: c.h1, numberOfItems: n, itemListOrder: 'https://schema.org/ItemListUnordered',
      itemListElement: c.games.map((g, i) => ({ '@type': 'ListItem', position: i + 1,
        item: { '@type': 'VideoGame', name: g.name, description: firstSentence(g.desc), url: site.playUrl(g), image: SITE + site.iconFor(g), gamePlatform: 'Roblox' } })) },
  ] };

  const extra = `<script type="module" src="/kit/moments/moments.js"></script>\n`;
  return head({ title, desc, path, jsonld, extra, gaming: true }) + '\n' + nav('en', '#list').replace('<body class="doc-page">', '<body class="cat-page">') + `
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
        <h2 id="more-h">More categories</h2>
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

/* ---------- build ---------- */
for (const p of TEXT_PAGES) write((p.lang === 'he' ? 'he/' : '') + p.file, textPage(p));
write('404.html', notFound());
for (const c of CATS) write(`games/${c.slug}/index.html`, categoryPage(c));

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
  ...CATS.map(c => url(`games/${c.slug}/`, TODAY, 'weekly', '0.8')),
  ...['privacy.html', 'terms.html', 'accessibility.html'].flatMap(f => [url(f, TODAY, 'yearly', '0.3', textAlts(f)), url('he/' + f, TODAY, 'yearly', '0.3', textAlts(f))]),
].join('\n')}
</urlset>
`);
console.log(`built ${TEXT_PAGES.length} text pages, 404, ${CATS.length} category pages (${CATS.reduce((a, c) => a + c.games.length, 0)} games), sitemap`);
console.log('home footer categories:\n' + catLinks());
