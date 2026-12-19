// TIOF: one world, nine stops. The scroll position (in viewport-heights) drives
// the 3D roll in world.js and the copy windows here.

const PRODUCTS = [
  { name: 'Papier hygiénique', cat: 'Papier', img: 'images/studio/papier.webp', desc: 'Ultra Doux Premium, le plus vendu de notre gamme. Doux comme du coton, résistant et économique, un essentiel du quotidien.', specs: ['2 épaisseurs ultra-résistantes', '100% cellulose pure', 'Gaufré pour plus de douceur', 'Disponible en rouleau simple et pack', 'Sans colorant ni parfum agressif'] },
  { name: 'Mouchoirs de poche', cat: 'Mouchoirs', img: 'images/studio/mouchoirs-poche.webp', desc: 'Fabriqués avec un papier ultra doux, idéal pour un usage quotidien. Discrets et pratiques, ils vous accompagnent partout.', specs: ['Lot de 10 mouchoirs par paquet', 'Papier 2 épaisseurs ultra doux', 'Format compact, tient dans une poche', 'Résistant et absorbant', 'Sans parfum ajouté'] },
  { name: 'Mouchoirs voiture', cat: 'Mouchoirs', img: 'images/studio/mouchoirs-voiture.webp', desc: 'Spécialement conçus pour rester dans votre habitacle. Format boîte pratique, ils se glissent parfaitement dans le vide-poche.', specs: ['Boîte spéciale voiture anti-glisse', 'Feuilles 2 épaisseurs résistantes', 'Format compact et discret', 'Distribution feuille à feuille', 'Parfum frais longue durée'] },
  { name: 'Essuie-tout', cat: 'Cuisine', img: 'images/studio/essuie-tout.webp', desc: 'Votre allié en cuisine. Double voile pour une absorption maximale des liquides et un nettoyage efficace de toutes les surfaces.', specs: ['Double voile haute résistance', '800 feuilles par rouleau', "Résistant à l'humidité", 'Idéal cuisine, salle de bain, voiture', 'Perforation régulière pour usage précis'] },
  { name: 'Serviettes de table', cat: 'Table', img: 'images/studio/serviettes.webp', desc: 'Elles apportent élégance et praticité à vos repas. Format généreux et texture douce pour une expérience agréable à chaque repas.', specs: ['100 serviettes par paquet', 'Format 33×33 cm', '1 épaisseur souple et absorbante', 'Design élégant avec motif floral', 'Idéales pour repas et réceptions'] },
  { name: 'Couches bébé', cat: 'Famille', img: 'images/studio/couches.webp', desc: "Notre gamme de couches accompagne la croissance de votre enfant. Plusieurs formats et tailles, adaptés à l'âge et à la morphologie de bébé.", specs: ["Tailles 1 à 6 selon l'âge et le poids", 'Standard, Jumbo, Mega Pack', 'Absorption ultra-rapide anti-fuite', 'Matière douce et aérée respectueuse de la peau'] },
  { name: 'Lingettes humides', cat: 'Famille', img: 'images/studio/lingettes.webp', desc: "Enrichies à l'Aloe Vera et à la Vitamine E pour une douceur maximale. Sans alcool, elles nettoient la peau et les surfaces du quotidien.", specs: ['80 lingettes par paquet', 'Sans alcool', 'Enrichi Aloe Vera et Vitamine E', 'Texture 3D Pearl ultra douce', 'Boîte refermable, reste humide'] },
  { name: 'Belle Tiof', cat: 'Hygiène féminine', img: 'images/studio/belle-tiof.webp', desc: 'La serviette hygiénique pensée pour la femme africaine active. Ultra-absorbante et discrète, elle vous protège toute la journée.', specs: ['Lot de 10+5 serviettes', 'Surface douce en coton', 'Absorption rapide et sécurisée', 'Ailettes anti-fuite', 'Parfum délicat aux fleurs'] },
  { name: 'Belle Tiof Lady Pants', cat: 'Hygiène féminine', img: 'images/studio/lady-pants.webp', desc: 'La culotte de protection conçue pour la femme active. Protection 360° anti-fuite et chip anti-bactérien, même les nuits les plus longues.', specs: ['Protection 360° contre les fuites', 'Anti-bacterial core chip intégré', '100% coton, doux et respirant', 'Fit confortable comme une culotte', 'Technologie No-leakage'] },
  { name: 'Tampons', cat: 'Hygiène féminine', img: 'images/studio/tampons.webp', desc: 'Les tampons Tiof avec applicateur offrent une insertion facile et un confort supérieur. Liberté totale de mouvement.', specs: ['Boîte de 20 tampons avec applicateur', 'Insertion facile et indolore', '3× plus confortable', 'Absorbance régulière et super', 'Emballage individuel hygiénique'] },
  { name: 'Facial & Hand Towel', cat: 'Soin', img: 'images/studio/facial-towel.webp', desc: "En 100% coton pur, sans produits chimiques. Compressées en pastilles, elles s'ouvrent instantanément au contact de l'eau.", specs: ['20 pastilles par sachet', '100% coton pur, sans produits chimiques', 'Biodégradable', "S'ouvre au contact de l'eau", 'Idéal voyage, bureau, maison'] },
  { name: 'Détergent en poudre', cat: 'Entretien', img: 'images/studio/detergent.webp', desc: "Élimine les taches tenaces tout en préservant l'éclat de vos vêtements. Mousse abondante et parfum frais pour un linge impeccable.", specs: ['Efficace même à basse température', 'Enlève les taches dès le premier lavage', 'Parfum floral de longue durée', 'Prend soin des fibres de vos vêtements', 'Idéal lavage main et machine'] },
];

// Stops along the track, in viewport-heights. `at` is where the nav lands.
const STOPS = [
  { id: 'rouleau', label: 'Le rouleau', at: 0 },
  { id: 'ouverture', label: "L'ouverture", at: 1.55 },
  { id: 'couches', label: 'Les couches', at: 4.3 },
  { id: 'usine', label: "L'usine", at: 5.75 },
  { id: 'histoire', label: 'Notre histoire', at: 7.0 },
  { id: 'gamme', label: 'La gamme', at: 8.0 },
  { id: 'engagements', label: 'Engagements', at: 10.25 },
  { id: 'confiance', label: 'Confiance', at: 11.4 },
  { id: 'contact', label: 'Contact', at: 12.9 },
];
const TRACK = 12.9;
const RING_FROM = 8.0, RING_TO = 9.25;

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mq = matchMedia('(max-width: 760px)');
const ss = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

const root = document.documentElement;
const spacer = document.getElementById('track');
const wins = [...document.querySelectorAll('[data-win]')].map((el) => {
  const [a, b] = el.dataset.win.split(',').map(Number);
  return { el, a, b, last: -1 };
});

let vh = innerHeight;
function layout() {
  vh = innerHeight;
  spacer.style.height = `${(TRACK + 1) * vh}px`;
}
layout();
addEventListener('resize', layout);

const tNow = () => Math.min(TRACK, Math.max(0, scrollY / vh));

// ── Copy windows: plateau ramps, small lift, no jumpy reveals.
function paintWindows(t) {
  for (const w of wins) {
    const ramp = reduced ? 0.0001 : 0.28;
    let o;
    if (w.b >= TRACK) o = ss((t - w.a) / ramp);
    else if (w.a <= 0) o = 1 - ss((t - (w.b - ramp)) / ramp);
    else o = ss((t - w.a) / ramp) * (1 - ss((t - (w.b - ramp)) / ramp));
    if (Math.abs(o - w.last) < 0.002) continue;
    w.last = o;
    const dir = t < (w.a + w.b) / 2 ? 1 : -1;
    w.el.style.opacity = o.toFixed(3);
    w.el.style.transform = reduced ? 'none' : `translate3d(0, ${((1 - o) * 3.2 * dir).toFixed(2)}vh, 0)`;
    w.el.classList.toggle('is-on', o > 0.6);
    w.el.toggleAttribute('data-off', o < 0.02);
  }
}

// Keyboard users: focusing something inside a window travels to its stop.
for (const w of wins) {
  w.el.addEventListener('focusin', () => {
    const t = tNow();
    if (t < w.a + 0.2 || t > w.b - 0.2) {
      const stop = Math.min(TRACK, (w.a + w.b) / 2);
      scrollTo({ top: stop * vh, behavior: 'instant' });
    }
  });
}

// ── Route map
const map = document.getElementById('route');
const mapFill = map.querySelector('.route-fill');
const mapNow = map.querySelector('.route-now');
const stopsEl = map.querySelector('.route-stops');
STOPS.forEach((s, i) => {
  const li = document.createElement('li');
  li.style.setProperty('--x', `${(s.at / TRACK) * 100}%`);
  const a = document.createElement('a');
  a.href = `#${s.id}`;
  a.innerHTML = `<span class="route-dot" aria-hidden="true"></span><span class="route-label">${s.label}</span>`;
  a.addEventListener('click', (e) => { e.preventDefault(); goTo(i); });
  li.append(a);
  stopsEl.append(li);
});
const stopLinks = [...stopsEl.querySelectorAll('a')];
let curStop = -1;

function goTo(i) {
  scrollTo({ top: STOPS[i].at * vh, behavior: reduced ? 'instant' : 'smooth' });
  history.replaceState(null, '', `#${STOPS[i].id}`);
}
document.querySelectorAll('[data-go]').forEach((el) => {
  el.addEventListener('click', (e) => {
    const i = STOPS.findIndex((s) => s.id === el.dataset.go);
    if (i >= 0) { e.preventDefault(); goTo(i); }
  });
});

function paintMap(t) {
  mapFill.style.transform = `scaleX(${(t / TRACK).toFixed(4)})`;
  let i = 0;
  for (let k = 0; k < STOPS.length; k++) {
    const mid = k === 0 ? 0 : (STOPS[k - 1].at + STOPS[k].at) / 2;
    if (t >= mid - 0.001) i = k;
  }
  if (i !== curStop) {
    curStop = i;
    stopLinks.forEach((a, k) => {
      a.classList.toggle('is-past', k < i);
      if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    mapNow.textContent = STOPS[i].label;
  }
}

// ── Range: the copy follows the product facing the visitor.
const gName = document.getElementById('g-name');
const gCat = document.getElementById('g-cat');
const gDesc = document.getElementById('g-desc');
const gCount = document.getElementById('g-count');
let curProd = -1;
function paintRange(t) {
  const n = PRODUCTS.length;
  const raw = Math.min(n - 1, Math.max(0, ((t - RING_FROM) / (RING_TO - RING_FROM)) * (n - 1)));
  const i = Math.round(raw);
  if (i === curProd) return;
  curProd = i;
  const p = PRODUCTS[i];
  const card = gName.closest('.g-current');
  card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
  gName.textContent = p.name;
  gCat.textContent = p.cat;
  gDesc.textContent = p.desc;
  gCount.textContent = `${i + 1} sur ${n}`;
}

// ── The film: the Higgsfield shot, scrubbed by the scroll, frame by frame.
const FILM_N = 121;
const FILM_KEYS = [[0, 0], [0.55, 0], [2.2, 64], [2.65, 64], [3.95, 120]];
const BG = '#060b1d';
const film = document.getElementById('film');
const fctx = film.getContext('2d');
const frames = new Array(FILM_N);
let framesReady = 0;
function loadFrame(i) {
  return new Promise((res) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { frames[i] = im; framesReady++; res(); };
    im.onerror = res;
    im.src = `film/f${String(i + 1).padStart(3, '0')}.webp`;
  });
}
// First frame now, then the rest in order of need.
loadFrame(0).then(() => { computeFit(tNow()); drawFilm(true); root.classList.add('film-ready'); });
(async () => {
  const order = [];
  for (let i = 1; i < FILM_N; i += 8) order.push(i);
  for (let i = 1; i < FILM_N; i++) if (!order.includes(i)) order.push(i);
  for (let k = 0; k < order.length; k += 6) await Promise.all(order.slice(k, k + 6).map(loadFrame));
})();

function filmFrameAt(t) {
  if (t <= FILM_KEYS[0][0]) return 0;
  for (let i = 1; i < FILM_KEYS.length; i++) {
    const [t0, f0] = FILM_KEYS[i - 1], [t1, f1] = FILM_KEYS[i];
    if (t <= t1) return f0 + (f1 - f0) * ((t - t0) / (t1 - t0));
  }
  return FILM_N - 1;
}

// Where the frame sits on screen: cover on landscape (easing back during the
// opened view to leave room for the words), a band in the upper half on portrait.
const fit = { s: 1, ox: 0, oy: 0, fw: 1280, fh: 720, key: '' };
let dprF = 1;
function layoutFilm() {
  dprF = Math.min(devicePixelRatio || 1, 2);
  film.width = Math.round(innerWidth * dprF); film.height = Math.round(innerHeight * dprF);
  fctx.setTransform(dprF, 0, 0, dprF, 0, 0);
  fit.key = '';
}
addEventListener('resize', layoutFilm);

function computeFit(t) {
  const W = innerWidth, H = innerHeight, { fw, fh } = fit;
  let s, ox, oy;
  if (W / H >= 1.15) {
    const z = 1 - 0.22 * ss((t - 2.6) / 1.2);
    const shift = ss((t - 2.6) / 1.2);
    const hero = 1 - ss((t - 0.5) / 1.3);
    s = Math.max(W / fw, H / fh) * z * (1 + hero * 0.04);
    ox = (W - fw * s) / 2 + shift * 0.08 * W + hero * 0.11 * W;
    oy = (H - fh * s) / 2 - shift * 0.04 * H;
  } else {
    const u = ss((t - 0.4) / 1.4);
    s = (W * (1.75 - 0.63 * u)) / fw;
    const c = 0.62 - 0.12 * u;
    ox = W / 2 - c * fw * s; oy = H * (0.3 - 0.02 * (1 - u)) - (fh * s) / 2;
  }
  fit.s = s; fit.ox = ox; fit.oy = oy;
  const key = `${s.toFixed(4)}|${ox.toFixed(1)}|${oy.toFixed(1)}`;
  const changed = key !== fit.key;
  fit.key = key;
  return changed;
}

let filmCur = 0, filmDrawn = -1;
function feather(x0, y0, x1, y1, w, h) {
  const g = fctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, BG); g.addColorStop(1, 'rgba(6,11,29,0)');
  return g;
}
function drawFilm(force) {
  let i = Math.round(filmCur);
  while (i > 0 && !frames[i]) i--;
  const im = frames[i];
  if (!im || (!force && i === filmDrawn)) return;
  filmDrawn = i;
  const W = innerWidth, H = innerHeight;
  const { s, ox, oy, fw, fh } = fit;
  const w = fw * s, h = fh * s;
  fctx.fillStyle = BG;
  fctx.fillRect(0, 0, W, H);
  fctx.drawImage(im, ox, oy, w, h);
  // Melt any frame edge that sits inside the viewport into the page.
  const bx = w * 0.14, by = h * 0.2;
  if (oy > 0.5) { fctx.fillStyle = feather(0, oy, 0, oy + by); fctx.fillRect(0, oy - 1, W, by + 1); }
  if (oy + h < H - 0.5) { fctx.fillStyle = feather(0, oy + h, 0, oy + h - by); fctx.fillRect(0, oy + h - by, W, by + 1); }
  if (ox > 0.5) { fctx.fillStyle = feather(ox, 0, ox + bx, 0); fctx.fillRect(ox - 1, 0, bx + 1, H); }
  if (ox + w < W - 0.5) { fctx.fillStyle = feather(ox + w, 0, ox + w - bx, 0); fctx.fillRect(ox + w - bx, 0, bx + 1, H); }
}

// Peak labels, pinned to points of the final frame (fractions of the frame).
const ANCHORS = {
  pli1: [0.2, 0.33], pli2: [0.385, 0.24], mandrin: [0.465, 0.46], couches: [0.6, 0.2], cellulose: [0.83, 0.62],
};
const OFFS = {
  desk: { pli1: [-40, -120], pli2: [10, -150], mandrin: [-30, 150], couches: [60, -120], cellulose: [-60, 120] },
  mob: { pli1: [14, -66], pli2: [20, -96], mandrin: [-30, 92], couches: [24, -60], cellulose: [-40, 84] },
};
const labelEls = [...document.querySelectorAll('[data-anchor]')];
function paintLabels(t) {
  const offs = mq.matches ? OFFS.mob : OFFS.desk;
  const { s, ox, oy, fw, fh } = fit;
  const out = 1 - ss((t - 4.5) / 0.2);
  labelEls.forEach((el, k) => {
    const id = el.dataset.anchor;
    const [fx, fy] = ANCHORS[id];
    const [dx, dy] = offs[id];
    const o = ss((filmCur - 110 - k * 1.6) / 6) * out;
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    el.style.setProperty('--ax', `${(ox + fx * fw * s).toFixed(1)}px`);
    el.style.setProperty('--ay', `${(oy + fy * fh * s).toFixed(1)}px`);
    el.style.setProperty('--dx', `${dx}px`);
    el.style.setProperty('--dy', `${dy}px`);
    el.style.setProperty('--len', `${Math.hypot(dx, dy).toFixed(1)}px`);
    el.style.setProperty('--ang', `${Math.atan2(dy, dx)}rad`);
    el.classList.toggle('to-left', dx < 0);
    el.classList.toggle('to-up', dy < 0);
  });
}

function paintFilm(t, dt) {
  const target = filmFrameAt(t);
  const k = reduced ? 1 : 1 - Math.pow(1 - 0.22, dt * 60);
  filmCur += (target - filmCur) * k;
  if (Math.abs(target - filmCur) < 0.02) filmCur = target;
  const o = 1 - ss((t - 4.65) / 0.45);
  film.style.opacity = o.toFixed(3);
  film.style.visibility = o < 0.005 ? 'hidden' : 'visible';
  const moved = computeFit(t);
  if (o > 0.005) drawFilm(moved);
  paintLabels(t);
}

// ── Factory footage: plays only while its window is on screen.
const usineVid = document.getElementById('usine-vid');
let vidOn = false;
function paintVideo(t) {
  const want = t > 4.95 && t < 6.25 && !reduced;
  if (want === vidOn) return;
  vidOn = want;
  if (want) usineVid.play().catch(() => {}); else usineVid.pause();
}

// ── Frame loop for the DOM layer.
let world = null;
let lastNow = performance.now();
function tick(now = performance.now()) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  const t = tNow();
  paintFilm(t, dt);
  root.style.setProperty('--t', t.toFixed(3));
  paintWindows(t);
  paintMap(t);
  paintRange(t);
  paintVideo(t);
  if (world) world.setTarget(t);
  requestAnimationFrame(tick);
}

// ── Dialogs
const prodDialog = document.getElementById('produits');
const grid = prodDialog.querySelector('.p-grid');
PRODUCTS.forEach((p) => {
  const art = document.createElement('article');
  art.className = 'p-card';
  art.innerHTML = `
    <div class="p-img"><img src="${p.img}" alt="${p.name}" loading="lazy" decoding="async"></div>
    <div class="p-body">
      <p class="p-cat">${p.cat}</p>
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      <ul>${p.specs.map((s) => `<li>${s}</li>`).join('')}</ul>
    </div>`;
  grid.append(art);
});
document.querySelectorAll('[data-open]').forEach((b) => {
  b.addEventListener('click', () => document.getElementById(b.dataset.open).showModal());
});
document.querySelectorAll('dialog').forEach((d) => {
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => d.close()));
});

// Message form: composes a WhatsApp message; the send button is a plain link.
const form = document.getElementById('msg-form');
const waLink = document.getElementById('wa-send');
function composeWa() {
  const f = new FormData(form);
  const lines = [
    `Bonjour TIOF, je suis ${f.get('nom') || '(nom)'}${f.get('ville') ? `, de ${f.get('ville')}` : ''}.`,
    f.get('profil') ? `Je vous écris en tant que ${f.get('profil').toLowerCase()}.` : '',
    '',
    f.get('message') || '',
  ].filter((l, i) => l !== '' || i === 2);
  waLink.href = `https://wa.me/237691899959?text=${encodeURIComponent(lines.join('\n').trim())}`;
}
form.addEventListener('input', composeWa);
form.addEventListener('submit', (e) => { e.preventDefault(); composeWa(); waLink.click(); });
composeWa();

// ── Boot
function setMode() { root.classList.toggle('is-mobile', mq.matches); }
setMode();
mq.addEventListener('change', setMode);
if (reduced) root.classList.add('is-reduced');

if (location.hash) {
  const i = STOPS.findIndex((s) => `#${s.id}` === location.hash);
  if (i >= 0) requestAnimationFrame(() => scrollTo({ top: STOPS[i].at * vh, behavior: 'instant' }));
}

layoutFilm();
requestAnimationFrame(tick);

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

(async () => {
  if (!hasWebGL()) { root.classList.add('no-webgl'); return; }
  try {
    const { createWorld } = await import('./world.js');
    world = await createWorld({
      canvas: document.getElementById('stage'),
      products: PRODUCTS,
      mobile: mq.matches,
      reduced,
    });
    world.jump(tNow());
    root.classList.add('world-ready');
  } catch (err) {
    console.error(err);
    root.classList.add('no-webgl');
  }
})();
