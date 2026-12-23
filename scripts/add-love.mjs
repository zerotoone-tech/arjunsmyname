#!/usr/bin/env node
// Add one entry to the wall of love.
// Usage:
//   node scripts/add-love.mjs --quote "Funniest show I've seen!" --name "Priya" \
//     --handle "@priya" --source instagram --url "https://instagram.com/p/..." --featured
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const SOURCES = ['instagram', 'youtube', 'facebook', 'show', 'email', 'whatsapp', 'other'];
const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'love.json');

const args = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const key = argv[i].replace(/^--/, '');
  const next = argv[i + 1];
  if (next === undefined || next.startsWith('--')) args[key] = true;
  else { args[key] = next; i++; }
}

if (!args.quote) {
  console.error('Missing --quote. Example: node scripts/add-love.mjs --quote "So funny!" --name "Priya" --source instagram');
  process.exit(1);
}
const source = (args.source || 'other').toLowerCase();
if (!SOURCES.includes(source)) {
  console.error(`--source must be one of: ${SOURCES.join(', ')}`);
  process.exit(1);
}

const entry = {
  quote: String(args.quote).trim(),
  name: args.name || '',
  handle: args.handle || '',
  source,
  url: args.url || '',
  date: args.date || new Date().toISOString().slice(0, 10),
  featured: Boolean(args.featured)
};

const love = JSON.parse(readFileSync(file, 'utf8'));
love.push(entry);
writeFileSync(file, JSON.stringify(love, null, 2) + '\n');
console.log(`Added to the wall of love (${love.length} total):`, entry.quote);

await import('./build.mjs'); // re-render index.html
