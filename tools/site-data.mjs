// Reads the game list straight out of index.html (the single source of truth),
// running the same tidy-up code the page runs, so generated pages always match the home page.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function loadSite() {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const start = html.indexOf('const DATA = [');
  const idsStart = html.indexOf('const GAME_PLACE_IDS = {');
  const idsEnd = html.indexOf('\n};', idsStart) + 3;
  if (start < 0 || idsStart < 0) throw new Error('index.html layout changed: DATA or GAME_PLACE_IDS not found');
  const code = html.slice(start, idsEnd) +
    '\n;globalThis.__out = { DATA, slugify, localIconUrl, GAME_PLACE_IDS };';
  const store = {};
  const ctx = { localStorage: { getItem: k => store[k] ?? null } };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  const { DATA, slugify, localIconUrl, GAME_PLACE_IDS } = ctx.__out;
  const placeId = g => g.robloxId || GAME_PLACE_IDS[slugify(g.name)] || null;
  const playUrl = g => {
    const id = placeId(g);
    return id ? `https://www.roblox.com/games/${id}/` : `https://www.roblox.com/discover?Keyword=${encodeURIComponent(g.name)}`;
  };
  // UI strings (I18N + I18N_EXTRA merged, CATLABELS) and the FAQ, for the prerendered home page
  const cut = (from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a); if (a < 0 || b < 0) throw new Error('index.html layout changed: ' + from); return html.slice(a, b); };
  const ctx2 = {};
  vm.createContext(ctx2);
  vm.runInContext(cut('const I18N = {', 'let CURRENT_LANG') + cut('const FAQ = {', 'function renderFaq') +
    ';globalThis.__ui = { I18N, CATLABELS, FAQ };', ctx2);
  const { I18N, CATLABELS, FAQ } = ctx2.__ui;
  const iconFor = g => localIconUrl(slugify(g.name));
  const thumbFor = g => iconFor(g) ? `images/t/${slugify(g.name)}.webp` : null;
  // <img> src + srcset: the 320px copy, the 512px icon for sharp screens; prefix '/' on pages outside the root
  const thumbAttrs = (g, sizes, pre = '') => iconFor(g) ? `src="${pre}${thumbFor(g)}" srcset="${pre}${thumbFor(g)} 320w, ${pre}${iconFor(g)} 512w" sizes="${sizes}"` : '';
  return { DATA, slugify, iconFor, thumbFor, thumbAttrs, placeId, playUrl, html, EN: I18N.en, CATLABELS, FAQ };
}
