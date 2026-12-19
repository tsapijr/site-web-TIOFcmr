/* ═══════════════════════════════════════════
   TIOF — Interactions
   ═══════════════════════════════════════════ */

(function(){

  // ─── Préloader
  const preloader = document.getElementById('preloader');
  if (preloader){
    const hide = () => preloader.classList.add('hidden');
    if (document.readyState === 'complete') setTimeout(hide, 1400);
    else window.addEventListener('load', () => setTimeout(hide, 1400));
    // Failsafe
    setTimeout(hide, 3500);
  }

  // ─── Curseur custom (desktop pointer only)
  const cdot = document.getElementById('cursorDot');
  const cring = document.getElementById('cursorRing');
  const isFinePointer = matchMedia('(pointer: fine)').matches;
  if (cdot && cring && isFinePointer){
    let tx = 0, ty = 0, dx = 0, dy = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add('cursor-active');
    });
    document.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-active');
    });
    function loop(){
      dx += (tx - dx) * 0.6;
      dy += (ty - dy) * 0.6;
      rx += (tx - rx) * 0.14;
      ry += (ty - ry) * 0.14;
      cdot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%,-50%)`;
      cring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    }
    loop();
    // Hover state on interactive elements
    const hoverSel = 'a, button, .prod-card, .partner-card, .slide, .val-arrow, .slider-btn, input, textarea, label.radio-opt';
    document.querySelectorAll(hoverSel).forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  // ─── Parallaxe sur éléments [data-parallax="0.X"]
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  if (parallaxEls.length){
    let scrollY = window.scrollY;
    let ticking = false;
    function updateParallax(){
      parallaxEls.forEach(el => {
        const speed = parseFloat(el.dataset.parallax) || 0.1;
        const rect = el.getBoundingClientRect();
        const winH = window.innerHeight;
        // only update when in/near viewport
        if (rect.bottom < -200 || rect.top > winH + 200) return;
        const offset = (rect.top + rect.height/2 - winH/2) * -speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      scrollY = window.scrollY;
      if (!ticking){ requestAnimationFrame(updateParallax); ticking = true; }
    }, { passive: true });
    updateParallax();
  }

  // ─── Graceful image fallback (so layout survives missing assets)
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      if (img.dataset.fallback === '1') return;
      img.dataset.fallback = '1';
      const w = img.parentElement;
      if (!w) return;
      const tag = (img.alt || '').slice(0, 28) || 'image';
      img.style.display = 'none';
      // Striped placeholder
      const ph = document.createElement('div');
      ph.style.cssText = `
        position:absolute; inset:0; display:grid; place-items:center;
        background:
          repeating-linear-gradient(135deg, #F3EEE5 0 16px, #E9E2D3 16px 32px);
        color:#0D2F6E; font-family:ui-monospace,Menlo,monospace; font-size:11px;
        text-transform:uppercase; letter-spacing:.14em; text-align:center; padding:12px;
      `;
      ph.textContent = tag;
      // ensure parent is positioned
      const cs = getComputedStyle(w);
      if (cs.position === 'static') w.style.position = 'relative';
      w.appendChild(ph);
    });
    // trigger error check for already-loaded broken images
    if (img.complete && img.naturalWidth === 0){
      img.dispatchEvent(new Event('error'));
    }

    // ─── Fade-in élégant des images lazy au chargement
    if (img.getAttribute('loading') === 'lazy'){
      const reveal = () => img.classList.add('img-in');
      if (img.complete && img.naturalWidth > 0){
        reveal();
      } else {
        img.addEventListener('load', reveal, { once: true });
        // si l'image casse, on la montre quand même (le placeholder gère le reste)
        img.addEventListener('error', reveal, { once: true });
      }
    }
  });

  // ─── Scroll: header state + scroll-top button
  const header = document.getElementById('header');
  const scrollTop = document.getElementById('scrollTop');
  function onScroll(){
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 30);
    if (scrollTop) scrollTop.classList.toggle('visible', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ─── Reveal on scroll (IntersectionObserver)
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting){
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // ─── Mobile menu
  const ham = document.getElementById('hamburger');
  const mob = document.getElementById('mobileMenu');
  window.toggleMenu = function(){
    if (!ham || !mob) return;
    const open = ham.classList.toggle('open');
    mob.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  window.closeMenu = function(){
    if (!ham || !mob) return;
    ham.classList.remove('open');
    mob.classList.remove('open');
    document.body.style.overflow = '';
  };

  // ─── Overlays (Produits / Concours / Contact-scroll)
  function openOverlay(id){
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
    el.scrollTop = 0;
    // Re-trigger reveals inside the overlay
    el.querySelectorAll('.reveal').forEach(node => { node.classList.remove('in'); io.observe(node); });
  }
  function closeOverlay(id){
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
    document.body.style.overflow = '';
  }
  window.openProduits  = () => openOverlay('produitsOverlay');
  window.closeProduits = () => closeOverlay('produitsOverlay');
  window.openConcours  = () => openOverlay('concoursOverlay');
  window.closeConcours = () => closeOverlay('concoursOverlay');
  window.openContact   = () => {
    const c = document.getElementById('contact');
    if (c) c.scrollIntoView({ behavior: 'smooth' });
  };

  // Close overlays with Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape'){
      document.querySelectorAll('.overlay.open').forEach(o => {
        o.classList.remove('open');
        document.body.style.overflow = '';
      });
    }
  });

  // ─── Product card toggle (accordion details, but open in a modal-like flow)
  window.toggleCard = function(card){
    // collapse siblings
    document.querySelectorAll('.prod-card.open').forEach(c => {
      if (c !== card) c.classList.remove('open');
    });
    card.classList.toggle('open');
  };

  // ─── Product filters
  document.querySelectorAll('#prodFilters .prod-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      document.querySelectorAll('#prodFilters .prod-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('#prodGrid .prod-card').forEach(card => {
        const match = (cat === 'all') || (card.dataset.cat || '').includes(cat);
        card.style.display = match ? '' : 'none';
        card.classList.remove('open');
      });
    });
  });

  // ─── Distributeurs filter by city
  function updateDistCount(){
    const visible = Array.from(document.querySelectorAll('#partnersGrid .partner-card'))
      .filter(c => c.style.display !== 'none').length;
    const el = document.getElementById('distCount');
    if (el) el.textContent = visible;
  }
  document.querySelectorAll('#distFilters .dist-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      const city = btn.dataset.city;
      document.querySelectorAll('#distFilters .dist-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('#partnersGrid .partner-card').forEach(card => {
        const cities = (card.dataset.city || '');
        const match = (city === 'all') || cities.includes(city) || cities.includes('all');
        card.style.display = match ? '' : 'none';
      });
      updateDistCount();
    });
  });
  updateDistCount();

  // ─── Animated counters
  function animateCount(el){
    const target = parseFloat(el.dataset.target);
    if (isNaN(target)) return;
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const start = performance.now();
    function step(t){
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = Math.round(target * eased);
      el.innerHTML = v + (suffix ? `<span class="unit">${suffix}</span>` : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const countIo = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting){
        animateCount(e.target);
        countIo.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-target]').forEach(el => countIo.observe(el));

  // ─── Lookbook slider
  const track = document.getElementById('sliderTrack');
  const progress = document.getElementById('sliderProgress');
  let slideIdx = 0;
  function slideCount(){ return track ? track.children.length : 0; }
  function slideStep(){
    if (!track || !track.children[0]) return 0;
    const s = track.children[0];
    const cs = getComputedStyle(track);
    const gap = parseFloat(cs.gap) || 20;
    return s.getBoundingClientRect().width + gap;
  }
  function maxSlideIdx(){
    if (!track) return 0;
    const wrapW = track.parentElement.getBoundingClientRect().width;
    const step = slideStep();
    const totalW = slideCount() * step;
    return Math.max(0, Math.ceil((totalW - wrapW) / step));
  }
  function slideRender(){
    if (!track) return;
    const x = -slideIdx * slideStep();
    track.style.transform = `translateX(${x}px)`;
    if (progress){
      const max = Math.max(1, maxSlideIdx());
      progress.style.width = ((slideIdx / max) * 100) + '%';
    }
  }
  window.slideMove = function(d){
    const max = maxSlideIdx();
    slideIdx = Math.max(0, Math.min(max, slideIdx + d));
    slideRender();
  };
  window.slideTo = function(i){
    slideIdx = Math.max(0, Math.min(maxSlideIdx(), i));
    slideRender();
  };
  window.addEventListener('resize', slideRender);
  slideRender();

  // Drag-to-scroll for lookbook
  if (track){
    let isDown = false, startX = 0, startIdx = 0;
    track.addEventListener('pointerdown', (e) => {
      isDown = true; startX = e.clientX; startIdx = slideIdx;
      track.style.transition = 'none';
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      const step = slideStep();
      const x = -startIdx * step + dx;
      track.style.transform = `translateX(${x}px)`;
    });
    function release(e){
      if (!isDown) return;
      isDown = false;
      track.style.transition = '';
      const dx = e.clientX - startX;
      const step = slideStep();
      const delta = Math.round(-dx / step);
      slideIdx = Math.max(0, Math.min(maxSlideIdx(), startIdx + delta));
      slideRender();
    }
    track.addEventListener('pointerup', release);
    track.addEventListener('pointercancel', release);
  }

  // ─── Valeurs slider (auto + manual)
  const valSlides = document.querySelectorAll('#valSlider .val-slide');
  const valDots = document.querySelectorAll('#valDots .val-dot');
  let valIdx = 0, valTimer = null;
  const VAL_DURATION = 8500;

  function valShow(i){
    valIdx = (i + valSlides.length) % valSlides.length;
    valSlides.forEach((s, idx) => s.classList.toggle('active', idx === valIdx));
    valDots.forEach((d, idx) => {
      d.classList.toggle('active', idx === valIdx);
      // restart progress animation
      if (idx === valIdx){
        const after = d.querySelector('::after');
        // forcing reflow on dot for animation restart
        d.style.animation = 'none';
        void d.offsetWidth;
        d.style.animation = '';
      }
    });
  }
  function valStart(){
    valStop();
    valTimer = setInterval(() => valShow(valIdx + 1), VAL_DURATION);
  }
  function valStop(){
    if (valTimer){ clearInterval(valTimer); valTimer = null; }
  }
  window.valMove = function(d){
    valShow(valIdx + d);
    valStart();
  };
  valDots.forEach(dot => {
    dot.addEventListener('click', () => {
      valShow(parseInt(dot.dataset.index, 10));
      valStart();
    });
  });
  // Pause on hover (desktop)
  const valWrap = document.querySelector('.val-slider-wrap');
  if (valWrap){
    valWrap.addEventListener('mouseenter', () => {
      valStop();
      valDots.forEach(d => d.classList.add('paused'));
    });
    valWrap.addEventListener('mouseleave', () => {
      valDots.forEach(d => d.classList.remove('paused'));
      valStart();
    });
  }
  // Only auto-start when valeurs section enters viewport
  const valSection = document.getElementById('valeurs');
  if (valSection){
    const valIo = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) valStart(); else valStop();
      });
    }, { threshold: 0.3 });
    valIo.observe(valSection);
  }

  // ─── Vidéo
  const video = document.getElementById('tiofVideo');
  const videoContainer = document.getElementById('videoContainer');
  window.toggleVideo = function(){
    if (!video || !videoContainer) return;
    if (video.paused){
      video.play();
      videoContainer.classList.add('playing');
      video.setAttribute('controls', '');
    } else {
      video.pause();
      videoContainer.classList.remove('playing');
    }
  };
  if (video){
    video.addEventListener('ended', () => videoContainer && videoContainer.classList.remove('playing'));
    // Persist playback position
    try{
      const saved = localStorage.getItem('tiof_video_time');
      if (saved) video.currentTime = parseFloat(saved) || 0;
      video.addEventListener('timeupdate', () => {
        localStorage.setItem('tiof_video_time', String(video.currentTime));
      });
    } catch(e){}
  }

  // ─── Vidéo Scroll Expand
  const vxTrack = document.getElementById('vexpandTrack');
  const vxSticky = document.getElementById('vexpandSticky');
  const vxSound = document.getElementById('vexpandSound');
  if (vxTrack && vxSticky){
    let vxTicking = false;
    function vxUpdate(){
      const rect = vxTrack.getBoundingClientRect();
      const total = vxTrack.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const p = Math.max(0, Math.min(1, -rect.top / total));
      vxSticky.style.setProperty('--p', p.toFixed(3));
      vxTicking = false;
    }
    window.addEventListener('scroll', () => {
      if (!vxTicking){ requestAnimationFrame(vxUpdate); vxTicking = true; }
    }, { passive: true });
    window.addEventListener('resize', vxUpdate);
    vxUpdate();
  }
  if (vxSound && video){
    vxSound.addEventListener('click', (e) => {
      e.stopPropagation();
      video.muted = !video.muted;
      vxSound.classList.toggle('on', !video.muted);
    });
  }

  // ─── Contact form
  // ─── Numéro WhatsApp officiel TIOF (réception des formulaires)
  const WA_NUMBER = '237691899959';

  window.sendContactForm = function(){
    const get = id => (document.getElementById(id)?.value || '').trim();
    const prenom = get('c-prenom'), nom = get('c-nom'), email = get('c-email'),
          objet = get('c-objet'), message = get('c-message');
    if (!prenom || !nom || !email || !message){
      alert('Merci de remplir au minimum prénom, nom, email et message.');
      return;
    }
    const txt =
`Bonjour TIOF 👋
Nouveau message depuis le site :

• Nom : ${prenom} ${nom}
• Email : ${email}${objet ? `\n• Objet : ${objet}` : ''}

${message}`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(txt)}`, '_blank');
    document.getElementById('contactFormContent').style.display = 'none';
    document.getElementById('contactSuccess').classList.add('show');
  };

  // ─── Contest form → WhatsApp
  window.submitForm = function(){
    const get = id => (document.getElementById(id)?.value || '').trim();
    const prenom = get('prenom'), nom = get('nom'), tel = get('tel'), email = get('email');
    if (!prenom || !nom || !tel){
      alert('Merci de remplir les champs obligatoires.');
      return;
    }
    const checked = document.querySelector('input[name="question"]:checked');
    if (!checked){
      alert('Merci de répondre à la question du concours.');
      return;
    }
    const answer = checked.closest('.radio-opt')?.querySelector('span')?.textContent?.trim() || checked.value;
    const txt =
`🎁 Participation au concours TIOF

• Nom : ${prenom} ${nom}
• WhatsApp : ${tel}${email ? `\n• Email : ${email}` : ''}
• Réponse : ${answer}`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(txt)}`, '_blank');
    document.getElementById('participantName').textContent = prenom + ' ' + nom;
    document.getElementById('modalOverlay').classList.add('show');
  };

  // ─── Countdown
  const target = new Date();
  target.setDate(target.getDate() + 30);
  function tick(){
    const now = new Date();
    let diff = Math.max(0, target - now);
    const d = Math.floor(diff / 86400000); diff -= d * 86400000;
    const h = Math.floor(diff / 3600000); diff -= h * 3600000;
    const m = Math.floor(diff / 60000); diff -= m * 60000;
    const s = Math.floor(diff / 1000);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v).padStart(2,'0'); };
    set('days', d); set('hours', h); set('mins', m); set('secs', s);
  }
  setInterval(tick, 1000); tick();

  // ─── Smooth scroll & close menu for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1){
        const t = document.querySelector(id);
        if (t){
          e.preventDefault();
          t.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  // ─── Parallax product overlay
  const pohOverlay = document.getElementById('produitsOverlay');
  const pohSections = document.querySelectorAll('.px-prod');
  const pohTopBtn = document.getElementById('pohTop');
  const pohCountEl = document.getElementById('pohCount');

  if (pohOverlay && pohSections.length){
    let pohTicking = false;
    function pohUpdate(){
      const winH = window.innerHeight;
      pohSections.forEach(sec => {
        if (sec.style.display === 'none') return;
        const rect = sec.getBoundingClientRect();
        // Progress 0→1 as section enters viewport: 0 when top is at bottom, 1 when top reaches center
        const center = winH * 0.55;
        const dist = rect.top;
        let p;
        if (dist > winH) p = 0;
        else if (dist < center - winH * 0.4) p = 1;
        else p = 1 - Math.max(0, (dist - (center - winH * 0.4)) / (winH - (center - winH * 0.4)));
        sec.style.setProperty('--p', p.toFixed(3));
      });
      pohTicking = false;
    }
    pohOverlay.addEventListener('scroll', () => {
      if (!pohTicking){ requestAnimationFrame(pohUpdate); pohTicking = true; }
    }, { passive: true });
    window.addEventListener('resize', pohUpdate);
    pohUpdate();

    // Re-run when overlay opens
    const origOpen = window.openProduits;
    window.openProduits = function(){
      if (origOpen) origOpen();
      setTimeout(pohUpdate, 100);
    };

    // Filters
    document.querySelectorAll('#pohFilters .poh-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.cat;
        document.querySelectorAll('#pohFilters .poh-filter').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        let count = 0;
        pohSections.forEach(sec => {
          const match = (cat === 'all') || sec.dataset.cat === cat;
          sec.style.display = match ? '' : 'none';
          if (match) count++;
        });
        if (pohCountEl) pohCountEl.textContent = count;
        pohOverlay.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(pohUpdate, 350);
      });
    });

    // Back to top
    if (pohTopBtn){
      pohTopBtn.addEventListener('click', () => {
        pohOverlay.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // ─── Lookbook — Photo stack carousel (stable 5-photo rotation)
  const lbFan = document.getElementById('lbFan');
  const lbPool = Array.from(document.querySelectorAll('.lb-pool img')).map(im => im.src);
  if (lbFan && lbPool.length){
    const slots = {
      '-1': { x: -920, y: 0,  z: 0,  rot: -9, o: 0, s: 0.78 },
      '0':  { x: -360, y: 26, z: 10, rot: -5, o: 1, s: 0.9 },
      '1':  { x: -188, y: 34, z: 20, rot: -2.5, o: 1, s: 0.97 },
      '2':  { x: 0,    y: 4,  z: 30, rot: 0,  o: 1, s: 1.05 },
      '3':  { x: 188,  y: 28, z: 20, rot: 2.5, o: 1, s: 0.97 },
      '4':  { x: 360,  y: 50, z: 10, rot: 5,  o: 1, s: 0.9 },
      '5':  { x: 920,  y: 0,  z: 0,  rot: 9,  o: 0, s: 0.78 }
    };

    function applySlot(p){
      const s = slots[String(p.slot)];
      if (!s) return;
      p.el.style.setProperty('--x', s.x + 'px');
      p.el.style.setProperty('--y', s.y + 'px');
      p.el.style.setProperty('--rot', s.rot + 'deg');
      p.el.style.setProperty('--s', s.s);
      p.el.style.zIndex = s.z;
      p.el.style.opacity = s.o;
    }

    let poolIdx = 0;
    const photos = [];

    function makePhoto(src, slot){
      const el = document.createElement('div');
      el.className = 'lb-photo';
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.draggable = false;
      el.appendChild(img);
      lbFan.appendChild(el);
      const p = { el, img, slot, src };
      el.style.transition = 'none';
      applySlot(p);
      void el.offsetHeight;
      el.style.transition = '';
      attachDrag(p);
      return p;
    }

    // Build 6 photos : 5 visibles (slots 0..4) + 1 en réserve hors-champ (slot 5)
    // → quand une carte sort à gauche, celle en réserve entre à droite EN MÊME TEMPS
    //   (plus de "trou" ni d'empilement en fin de boucle)
    for (let i = 0; i <= 5; i++){
      photos.push(makePhoto(lbPool[i % lbPool.length], i));
    }
    poolIdx = 6;

    let cycling = false;
    /*
     * Cycle conveyor :
     *  - carte slot 0  → -1  (sort à gauche, fondu)
     *  - cartes 1..4   → -1 chacune (décalage vers la gauche)
     *  - carte réserve slot 5 → 4  (entre à droite, fondu) — comble le trou instantanément
     *  - à la fin de l'animation, la carte sortie est reparkée en slot 5 (hors-champ)
     *    avec une nouvelle image. Synchronisé sur transitionend (fallback timer).
     */
    function cycle(){
      if (cycling) return;            // évite les chevauchements
      const leftmost = photos.find(p => p.slot === 0);
      const parked   = photos.find(p => p.slot === 5);
      if (!leftmost || !parked) return;
      cycling = true;

      photos.forEach(p => {
        if (p === leftmost)      p.slot = -1;   // sort à gauche
        else if (p === parked)   p.slot = 4;    // entre à droite
        else                     p.slot = p.slot - 1;
        applySlot(p);
      });

      // Une fois la sortie terminée, on repark la carte sortie en slot 5 (caché)
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        leftmost.el.removeEventListener('transitionend', onEnd);

        const newSrc = lbPool[poolIdx % lbPool.length];
        poolIdx++;
        leftmost.src = newSrc;
        leftmost.img.src = newSrc;

        leftmost.el.style.transition = 'none';
        leftmost.slot = 5;
        applySlot(leftmost);
        void leftmost.el.offsetHeight;
        leftmost.el.style.transition = '';

        cycling = false;
      };
      const onEnd = (e) => { if (e.propertyName === 'transform') finish(); };
      leftmost.el.addEventListener('transitionend', onEnd);
      setTimeout(finish, 1100);       // filet de sécurité si transitionend ne se déclenche pas
    }

    let cycleTimer = null;
    let paused = false;
    function startCycle(){
      stopCycle();
      cycleTimer = setInterval(() => { if (!paused) cycle(); }, 5000);
    }
    function stopCycle(){ if (cycleTimer){ clearInterval(cycleTimer); cycleTimer = null; } }

    lbFan.addEventListener('mouseenter', () => { paused = true; });
    lbFan.addEventListener('mouseleave', () => { paused = false; });

    const lbIo = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) startCycle();
        else stopCycle();
      });
    }, { threshold: 0.3 });
    lbIo.observe(lbFan);

    function attachDrag(p){
      let isDown = false;
      let startX = 0, startY = 0;
      let pauseTimer = null;

      p.el.addEventListener('pointerdown', (e) => {
        if (p.slot < 0 || p.slot > 4) return;
        isDown = true;
        startX = e.clientX; startY = e.clientY;
        p.el.classList.add('dragging');
        p.el.setPointerCapture(e.pointerId);
        paused = true;
        if (pauseTimer) clearTimeout(pauseTimer);
      });
      p.el.addEventListener('pointermove', (e) => {
        if (!isDown) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        p.el.style.setProperty('--dx', dx + 'px');
        p.el.style.setProperty('--dy', dy + 'px');
      });
      function release(){
        if (!isDown) return;
        isDown = false;
        p.el.classList.remove('dragging');
        p.el.style.setProperty('--dx', '0px');
        p.el.style.setProperty('--dy', '0px');
        pauseTimer = setTimeout(() => { paused = false; }, 6000);
      }
      p.el.addEventListener('pointerup', release);
      p.el.addEventListener('pointercancel', release);
      p.el.addEventListener('lostpointercapture', release);
    }
  }

  // ─── Avis clients — colonnes défilantes (vitesse par colonne + boucle continue)
  document.querySelectorAll('.testi-col').forEach(col => {
    const track = col.querySelector('.testi-track');
    if (!track) return;
    // Vitesse depuis data-speed (secondes)
    const speed = parseFloat(col.dataset.speed) || 32;
    track.style.setProperty('--testi-dur', speed + 's');
    // Duplique le set de cartes pour une boucle sans saut (keyframe va à -50%)
    Array.from(track.children).forEach(card => {
      track.appendChild(card.cloneNode(true));
    });
  });

})();
