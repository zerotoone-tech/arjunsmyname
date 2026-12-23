// Renders the data-driven sections: shows, wall of love and videos.
// Content lives in /data/*.json, so updates never touch this file.

const SOURCE_LABELS = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  facebook: 'Facebook',
  show: 'Show feedback',
  email: 'Email',
  whatsapp: 'WhatsApp',
  other: 'Other'
};

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

async function loadJSON(path) {
  try {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    return await res.json();
  } catch (err) {
    console.warn(`Could not load ${path}`, err);
    return [];
  }
}

// Only http(s) links are rendered, so data entries can't inject scripts.
function safeUrl(url) {
  if (!url) return null; // '' would resolve to this page
  try {
    const parsed = new URL(url, location.href);
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol) ? parsed.href : null;
  } catch { return null; }
}

/* ---------- Shows ---------- */
function renderShows(shows) {
  const list = document.getElementById('shows-list');
  // Local date, not UTC, so a show doesn't vanish on the afternoon of show day.
  const today = new Date().toLocaleDateString('en-CA');
  const upcoming = shows
    .filter((s) => !s.date || s.date >= today)
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  if (!upcoming.length) {
    list.append(emptyState('shows-empty'));
    return;
  }
  for (const show of upcoming) {
    const tickets = safeUrl(show.ticketsUrl);
    list.append(
      el('article', { class: 'show' },
        el('div', {},
          el('h3', { text: show.title }),
          show.with ? el('p', { class: 'with', text: show.with }) : null,
          el('p', { class: 'when', text: [show.dateLabel, show.venue].filter(Boolean).join(' · ') })
        ),
        tickets ? el('a', { class: 'btn btn-primary', href: tickets, text: 'Book tickets' }) : null
      )
    );
  }
}

/* ---------- Wall of love ---------- */
let loveItems = [];
let activeFilter = 'all';

function loveCard(item) {
  const link = safeUrl(item.url);
  const who = item.name && item.handle ? `${item.name} (${item.handle})` : (item.name || item.handle);
  return el('figure', { class: `love${item.featured ? ' featured' : ''}` },
    el('blockquote', { text: `“${item.quote}”` }),
    el('figcaption', {},
      who ? el('span', { text: `— ${who}` }) : null,
      el('span', { class: 'tag', text: SOURCE_LABELS[item.source] || SOURCE_LABELS.other }),
      link ? el('a', { href: link, target: '_blank', rel: 'noopener', text: 'See original' }) : null
    )
  );
}

// Empty-state copy lives in <template> tags in index.html.
function emptyState(id) {
  return document.getElementById(id).content.cloneNode(true);
}

function renderFilters() {
  const wrap = document.getElementById('love-filters');
  wrap.replaceChildren();
  const sources = [...new Set(loveItems.map((i) => i.source || 'other'))];
  if (sources.length < 2) return;
  const options = ['all', ...sources];
  for (const source of options) {
    const btn = el('button', {
      class: 'chip',
      type: 'button',
      'aria-pressed': String(source === activeFilter),
      text: source === 'all' ? `All (${loveItems.length})` : SOURCE_LABELS[source] || source
    });
    btn.addEventListener('click', () => {
      activeFilter = source;
      renderFilters();
      renderWall();
    });
    wrap.append(btn);
  }
}

function renderWall() {
  const wall = document.getElementById('love-wall');
  const items = loveItems.filter((i) => activeFilter === 'all' || (i.source || 'other') === activeFilter);
  wall.replaceChildren(...(loveItems.length ? items.map(loveCard) : [emptyState('love-empty')]));
}

/* ---------- Videos ---------- */
const PLAY_ICON = '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="rgba(14,13,12,.7)" stroke="#F2B33D" stroke-width="2"/><path d="M23 18l15 10-15 10z" fill="#F2B33D"/></svg>';

function renderVideos(videos) {
  const list = document.getElementById('videos-list');
  if (!videos.length) {
    list.replaceWith(emptyState('videos-empty'));
    return;
  }
  for (const video of videos) {
    const link = safeUrl(video.url);
    const thumb = el('div', { class: `thumb${video.thumbnail ? '' : ' poster'}` });
    const title = el('span', { text: video.title });
    if (video.thumbnail) thumb.append(el('img', { src: video.thumbnail, alt: '', loading: 'lazy' }));
    else {
      thumb.append(title);
      thumb.insertAdjacentHTML('beforeend', PLAY_ICON); // Instagram covers already have a play button
    }
    const card = el(link ? 'a' : 'div', { class: 'video', href: link, target: link ? '_blank' : null, rel: link ? 'noopener' : null },
      thumb,
      video.thumbnail ? title : null
    );
    list.append(card);
  }
}

/* ---------- Boot ---------- */
(async function init() {
  document.getElementById('year').textContent = new Date().getFullYear();
  const [shows, love, videos] = await Promise.all([
    loadJSON('data/shows.json'),
    loadJSON('data/love.json'),
    loadJSON('data/videos.json')
  ]);
  renderShows(shows);
  // Newest first; featured entries float to the top.
  loveItems = love
    .filter((i) => i && i.quote)
    .sort((a, b) => (b.featured === true) - (a.featured === true) || (b.date || '').localeCompare(a.date || ''));
  renderFilters();
  renderWall();
  renderVideos(videos);
})();
