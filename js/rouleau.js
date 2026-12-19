/* ═══════════════════════════════════════════
   TIOF — Rouleau : vidéo pilotée par le scroll
   200 images (images/kling/k001…k200.webp) dessinées sur un canvas
   selon la position du scroll dans la section.
   ═══════════════════════════════════════════ */
(function(){
  const section = document.getElementById('rouleau');
  const track = document.getElementById('rouleauTrack');
  const canvas = document.getElementById('rouleauCanvas');
  if (!section || !track || !canvas) return;

  const ctx = canvas.getContext('2d');
  const bar = document.getElementById('rouleauBar');
  const beats = Array.from(section.querySelectorAll('.rouleau-beat'));
  const COUNT = 200;
  const BG = '#08101f';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const src = (i) => 'images/kling/k' + String(i + 1).padStart(3, '0') + '.webp';

  const frames = new Array(COUNT);
  let started = false;
  let target = 0, current = 0, lastDrawn = -1, raf = 0;
  let W = 0, H = 0, DPR = 1, mobile = false;

  // ─── Chargement progressif : d'abord une image sur 8, puis le reste
  function load(i){
    if (frames[i]) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      img._ok = true;
      if (Math.abs(i - Math.round(current)) < 12) lastDrawn = -1;
      if (!section.classList.contains('is-ready') && i === 0) section.classList.add('is-ready');
      kick();
    };
    img.src = src(i);
    frames[i] = img;
  }
  function startLoading(){
    if (started) return;
    started = true;
    load(0);
    const order = [];
    for (let s = 8; s >= 1; s = s >> 1){
      for (let i = 0; i < COUNT; i += s) order.push(i);
    }
    let k = 0;
    (function next(){
      let n = 0;
      while (k < order.length && n < 6){ load(order[k++]); n++; }
      if (k < order.length) setTimeout(next, 60);
    })();
  }

  // ─── Image chargée la plus proche de l'index demandé
  function nearest(i){
    for (let d = 0; d < COUNT; d++){
      const a = frames[i - d], b = frames[i + d];
      if (a && a._ok) return a;
      if (b && b._ok) return b;
    }
    return null;
  }

  function resize(){
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    mobile = W < 861;
    lastDrawn = -1;
    kick();
  }

  function draw(idx){
    const img = nearest(idx);
    if (!img) return;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    let dw, dh, dx, dy;
    if (mobile){
      // Portrait : la vidéo occupe le haut de l'écran, légèrement recadrée
      dw = W * 1.45; dh = dw * ih / iw;
      dx = (W - dw) * 0.58; dy = H * 0.30 - dh / 2;
    } else {
      // Paysage : plein cadre, sujet décalé à droite du texte
      const s = Math.max(W / iw, H / ih);
      dw = iw * s; dh = ih * s;
      dx = (W - dw) * 0.5 + W * 0.08; dy = (H - dh) * 0.5;
      if (dx > 0) dx = 0;
    }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, dx, dy, dw, dh);
    // Fondu des bords de l'image dans le fond
    const f = Math.min(80, dh * 0.18);
    if (dy > -1){
      const g = ctx.createLinearGradient(0, dy, 0, dy + f);
      g.addColorStop(0, BG); g.addColorStop(1, 'rgba(8,16,31,0)');
      ctx.fillStyle = g; ctx.fillRect(0, dy - 1, W, f + 1);
    }
    if (dy + dh < H + 1){
      const g = ctx.createLinearGradient(0, dy + dh - f, 0, dy + dh);
      g.addColorStop(0, 'rgba(8,16,31,0)'); g.addColorStop(1, BG);
      ctx.fillStyle = g; ctx.fillRect(0, dy + dh - f, W, f + 1);
    }
    if (dx + dw < W + 1){
      const g = ctx.createLinearGradient(dx + dw - f, 0, dx + dw, 0);
      g.addColorStop(0, 'rgba(8,16,31,0)'); g.addColorStop(1, BG);
      ctx.fillStyle = g; ctx.fillRect(dx + dw - f, 0, f + 1, H);
    }
  }

  function progress(){
    const r = track.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    if (span <= 0) return 1;
    return Math.min(1, Math.max(0, -r.top / span));
  }

  function setBeats(p){
    beats.forEach((b) => {
      const from = parseFloat(b.dataset.from), to = parseFloat(b.dataset.to);
      const on = p >= from && p < to;
      b.classList.toggle('is-on', on);
      b.classList.toggle('is-past', p >= to);
    });
  }

  function tick(){
    raf = 0;
    const diff = target - current;
    current = Math.abs(diff) < 0.05 ? target : current + diff * 0.14;
    const idx = Math.round(current);
    if (idx !== lastDrawn){ draw(idx); lastDrawn = idx; }
    if (current !== target) kick();
  }
  function kick(){ if (!raf) raf = requestAnimationFrame(tick); }

  function onScroll(){
    const p = progress();
    target = p * (COUNT - 1);
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    setBeats(p);
    kick();
  }

  // ─── Mouvement réduit : une seule image fixe, dernier message
  if (reduced){
    beats.forEach((b, i) => b.classList.toggle('is-on', i === beats.length - 1));
    const still = new Image();
    still.onload = () => { still._ok = true; frames[150] = still; resize(); current = target = 150; draw(150); section.classList.add('is-ready'); };
    still.src = src(150);
    window.addEventListener('resize', () => { resize(); draw(150); });
    return;
  }

  // Charger les images quand la section approche
  if ('IntersectionObserver' in window){
    new IntersectionObserver((entries, obs) => {
      if (entries.some((e) => e.isIntersecting)){ startLoading(); obs.disconnect(); }
    }, { rootMargin: '150% 0px' }).observe(section);
  } else {
    startLoading();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { resize(); onScroll(); });
  resize();
  onScroll();
  current = target;
})();
