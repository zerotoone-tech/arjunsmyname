// Small browser-side touches. The content itself is rendered into index.html
// by scripts/build.mjs, so the page also works without JavaScript.

document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Hide shows that have passed since the last build ---------- */
const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
const shows = [...document.querySelectorAll('.show')];
for (const show of shows) show.hidden = Boolean(show.dataset.date) && show.dataset.date < today;
if (shows.length && shows.every((show) => show.hidden)) {
  document.getElementById('shows-list').append(document.getElementById('shows-empty').content.cloneNode(true));
}

/* ---------- Wall of love filters (only with 2+ sources) ---------- */
const cards = [...document.querySelectorAll('.love[data-source]')];
const sources = new Map(cards.map((card) => [card.dataset.source, card.querySelector('.tag').textContent]));
if (sources.size > 1) {
  const wrap = document.getElementById('love-filters');
  for (const [source, label] of [['all', `All (${cards.length})`], ...sources]) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = label;
    chip.setAttribute('aria-pressed', String(source === 'all'));
    chip.addEventListener('click', () => {
      for (const other of wrap.children) other.setAttribute('aria-pressed', String(other === chip));
      for (const card of cards) card.hidden = source !== 'all' && card.dataset.source !== source;
    });
    wrap.append(chip);
  }
}

/* ---------- City map cards: hover, tap or keyboard focus; Escape closes ---------- */
const cities = [...document.querySelectorAll('.city')];
function openCity(current) {
  for (const city of cities) {
    const open = city === current;
    city.classList.toggle('open', open);
    city.querySelector('.city-card').hidden = !open;
    city.querySelector('button').setAttribute('aria-expanded', String(open));
  }
}
for (const city of cities) {
  city.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') openCity(city); });
  city.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') openCity(null); });
  city.addEventListener('focusin', () => openCity(city));
  city.addEventListener('focusout', (event) => { if (event.relatedTarget && !city.contains(event.relatedTarget)) openCity(null); });
  city.querySelector('button').addEventListener('click', () => openCity(city));
}
document.addEventListener('pointerdown', (event) => { if (!event.target.closest('.city')) openCity(null); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') openCity(null); });
