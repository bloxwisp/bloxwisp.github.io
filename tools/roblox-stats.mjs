// Real numbers for every game, from Roblox's public APIs (no key needed):
//   players right now, total visits, server size, likes/dislikes, favourites, created and last-updated dates.
// Writes tools/roblox-stats.json, which build-pages.mjs shows on each game page.
// Universe IDs (stable) are cached in tools/roblox-universes.json so later runs only call two batch endpoints.
// Run:  node tools/roblox-stats.mjs        (the GitHub Action runs it once a week)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadSite, ROOT } from './site-data.mjs';

const site = loadSite();
const UNI = join(ROOT, 'tools/roblox-universes.json');
const OUT = join(ROOT, 'tools/roblox-stats.json');
const universes = existsSync(UNI) ? JSON.parse(readFileSync(UNI, 'utf8')) : {};
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'BloxWisp site build (stats for game pages)' }, signal: AbortSignal.timeout(20000) });
      if (r.ok) return await r.json();
      if (r.status === 429 || r.status >= 500) { await sleep(2000 * (i + 1)); continue; }
      return null;
    } catch { await sleep(2000 * (i + 1)); }
  }
  return null;
}

// 1. place id -> universe id (only for games not cached yet)
const games = [...new Map(site.DATA.flatMap(s => s.games).map(g => [site.slugify(g.name), g])).entries()];
let resolved = 0;
for (const [slug, g] of games) {
  const place = site.placeId(g);
  if (!place || universes[slug]?.place === place) continue;
  const j = await getJson(`https://apis.roblox.com/universes/v1/places/${place}/universe`);
  if (j?.universeId) { universes[slug] = { place, universe: j.universeId }; resolved++; }
  await sleep(150);
}
writeFileSync(UNI, JSON.stringify(universes, null, 1) + '\n');

// 2. details + votes, 50 universes per call
const ids = [...new Set(games.map(([slug]) => universes[slug]?.universe).filter(Boolean))];
const details = {}, votes = {};
for (let i = 0; i < ids.length; i += 50) {
  const batch = ids.slice(i, i + 50).join(',');
  const d = await getJson(`https://games.roblox.com/v1/games?universeIds=${batch}`);
  for (const x of d?.data || []) details[x.id] = x;
  const v = await getJson(`https://games.roblox.com/v1/games/votes?universeIds=${batch}`);
  for (const x of v?.data || []) votes[x.id] = x;
  await sleep(500);
}

// 3. keep last week's numbers for any game the API did not answer this time
const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')).games || {} : {};
const today = new Date().toISOString().slice(0, 10);
const out = {};
let fresh = 0;
for (const [slug] of games) {
  const u = universes[slug]?.universe, d = details[u], v = votes[u];
  if (!d) { if (old[slug]) out[slug] = old[slug]; continue; }
  fresh++;
  out[slug] = {
    playing: d.playing ?? null, visits: d.visits ?? null, maxPlayers: d.maxPlayers ?? null,
    favorites: d.favoritedCount ?? null, created: d.created?.slice(0, 10) ?? null, updated: d.updated?.slice(0, 10) ?? null,
    up: v?.upVotes ?? null, down: v?.downVotes ?? null, checked: today,
  };
}
if (!fresh) { console.error('Roblox API answered nothing: stats file left unchanged'); process.exit(0); }
writeFileSync(OUT, JSON.stringify({ source: 'games.roblox.com public API', checked: today, games: out }, null, 1) + '\n');
console.log(`roblox-stats: ${fresh} games fresh, ${Object.keys(out).length - fresh} kept from last time, ${games.length - Object.keys(out).length} without data; ${resolved} new universe ids`);
