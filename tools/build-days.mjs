// "Today on TikTok": copies the posted and scheduled days of the BloxWisp Day-N series into days.json,
// which the home page reads to show the current day's game. The source lives outside this repo
// (Videos\BloxWisp Days\progress.txt), so this runs on the PC, not in the GitHub Action.
// Run:  node tools/build-days.mjs [path to progress.txt]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { loadSite, ROOT } from './site-data.mjs';

const src = process.argv[2] || join(homedir(), 'Videos', 'BloxWisp Days', 'progress.txt');
const site = loadSite();
const known = new Set(site.DATA.flatMap(s => s.games).map(g => site.slugify(g.name)));

const days = [];
for (const line of readFileSync(src, 'utf8').split(/\r?\n/)) {
  // 2026-12-04 17:00  7  SQUID GAME  scheduled
  const m = line.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})\s+(\d+)\s+(.+?)\s+(posted|scheduled)\s*$/);
  if (!m) continue;
  const slug = site.slugify(m[4]);
  if (!known.has(slug)) { console.warn(`skipped day ${m[3]}: "${m[4]}" is not on the site`); continue; }
  days.push({ day: +m[3], date: m[1], time: m[2], game: m[4], slug });
}
writeFileSync(join(ROOT, 'days.json'), JSON.stringify({ tiktok: 'https://www.tiktok.com/@bloxwisp', days }, null, 1) + '\n');
console.log(`days.json: ${days.length} days (${days[0]?.date} to ${days.at(-1)?.date})`);
