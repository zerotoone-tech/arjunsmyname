#!/usr/bin/env node
// Renders data/*.json into index.html, between the <!-- build:x --> markers.
// Run after editing any data file:  node scripts/build.mjs
// Empty-state copy comes from the <template> tags in index.html.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const data = (name) => JSON.parse(read(`data/${name}.json`));

const SOURCE_LABELS = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  facebook: 'Facebook',
  show: 'Show feedback',
  email: 'Email',
  whatsapp: 'WhatsApp',
  other: 'Other'
};
const PLAY_ICON = '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="rgba(14,13,12,.7)" stroke="#F2B33D" stroke-width="2"/><path d="M23 18l15 10-15 10z" fill="#F2B33D"/></svg>';

const esc = (value) => String(value ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Only full http(s) links are rendered, so data entries can't inject scripts.
const safeUrl = (url) => (/^https?:\/\//i.test(url || '') ? esc(url) : '');

let html = read('index.html');

function emptyState(id) {
  const match = html.match(new RegExp(`<template id="${id}">([\\s\\S]*?)</template>`));
  if (!match) throw new Error(`index.html is missing <template id="${id}">`);
  return match[1].trim();
}

function fill(name, content) {
  const block = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!block.test(html)) throw new Error(`index.html is missing the build:${name} markers`);
  html = html.replace(block, (_, open, close) => `${open}\n${content}\n${close}`);
}

function showCard(show) {
  const tickets = safeUrl(show.ticketsUrl);
  return `<article class="show" data-date="${esc(show.date)}">
  <div>
    <h3>${esc(show.title)}</h3>
    ${show.with ? `<p class="with">${esc(show.with)}</p>` : ''}
    <p class="when">${esc([show.dateLabel, show.venue].filter(Boolean).join(' · '))}</p>
  </div>
  ${tickets ? `<a class="btn btn-primary" href="${tickets}">Book tickets</a>` : ''}
</article>`;
}

function loveCard(item) {
  const link = safeUrl(item.url);
  const who = item.name && item.handle ? `${item.name} (${item.handle})` : item.name || item.handle;
  const source = SOURCE_LABELS[item.source] ? item.source : 'other';
  return `<figure class="love${item.featured ? ' featured' : ''}" data-source="${source}">
  <blockquote>“${esc(item.quote)}”</blockquote>
  <figcaption>${who ? `<span>— ${esc(who)}</span>` : ''}<span class="tag">${SOURCE_LABELS[source]}</span>${link ? `<a href="${link}" target="_blank" rel="noopener">See original</a>` : ''}</figcaption>
</figure>`;
}

// Instagram covers already have a play button, so the icon is only added without a thumbnail.
function videoCard(video) {
  const link = safeUrl(video.url);
  const title = `<span>${esc(video.title)}</span>`;
  const body = video.thumbnail
    ? `<div class="thumb"><img src="${esc(video.thumbnail)}" alt="" loading="lazy"></div>${title}`
    : `<div class="thumb poster">${title}${PLAY_ICON}</div>`;
  return link
    ? `<a class="video" href="${link}" target="_blank" rel="noopener">${body}</a>`
    : `<div class="video">${body}</div>`;
}

const byDate = (a, b) => (a.date || '').localeCompare(b.date || '');
const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

const shows = data('shows').filter((s) => !s.date || s.date >= today).sort(byDate);
const love = data('love')
  .filter((i) => i && i.quote)
  .sort((a, b) => (b.featured === true) - (a.featured === true) || byDate(b, a));
const videos = data('videos');

const render = (items, card, empty) => (items.length ? items.map(card).join('\n') : emptyState(empty));
fill('shows', render(shows, showCard, 'shows-empty'));
fill('love', render(love, loveCard, 'love-empty'));
fill('videos', render(videos, videoCard, 'videos-empty'));

writeFileSync(fileURLToPath(new URL('index.html', root)), html);
console.log(`Built index.html: ${shows.length} shows, ${love.length} comments, ${videos.length} videos`);
