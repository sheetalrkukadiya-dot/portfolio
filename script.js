(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- generative "paintings" ----------
     Placeholder artwork so the site looks finished before real images are added.
     To use your own image for any card, replace the .art div's contents with an <img>. */
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function paint(el, i) {
    // Acrylic look: opaque matte colour, dry-brush bristle streaks, thick impasto relief.
    const [seedStr, pal] = el.dataset.art.split('|');
    const colors = pal.split(',');
    const seed = parseInt(seedStr, 10);
    const r = rng(seed);
    const W = 400, H = 500, id = 'p' + i;
    const pick = () => colors[1 + Math.floor(r() * (colors.length - 1))];
    let s = '';

    // broad flat acrylic fields (opaque, rough knife edges)
    for (let n = 0; n < 8; n++) {
      const w = 150 + r() * 300, h = 100 + r() * 270;
      const x = r() * (W - w * .4) - w * .3, y = r() * (H - h * .4) - h * .3;
      const rot = (r() - .5) * 38;
      s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${pick()}" opacity="${(.93 + r() * .07).toFixed(2)}" transform="rotate(${rot.toFixed(1)} ${(x + w / 2).toFixed(1)} ${(y + h / 2).toFixed(1)})" filter="url(#${id}r)"/>`;
    }
    // focal disc, thickly laid
    const fc = colors[2 + Math.floor(r() * (colors.length - 2))] || colors[2];
    const fx = 110 + r() * 180, fy = 120 + r() * 160, fr = 46 + r() * 56;
    s += `<circle cx="${fx.toFixed(0)}" cy="${fy.toFixed(0)}" r="${fr.toFixed(0)}" fill="${fc}" filter="url(#${id}r)"/>`;

    // wide dry-brush strokes with bristle gaps
    for (let n = 0; n < 11; n++) {
      const c = colors[Math.floor(r() * colors.length)];
      const y0 = r() * H, sw = 14 + r() * 30, x0 = -30 + r() * 140, x1 = 240 + r() * 220;
      s += `<path d="M${x0.toFixed(0)} ${y0.toFixed(0)} C ${(x0 + 110).toFixed(0)} ${(y0 + (r() - .5) * 100).toFixed(0)}, ${(x1 - 110).toFixed(0)} ${(y0 + (r() - .5) * 100).toFixed(0)}, ${x1.toFixed(0)} ${(y0 + (r() - .5) * 50).toFixed(0)}" stroke="${c}" stroke-width="${sw.toFixed(0)}" stroke-linecap="round" fill="none" opacity="${(.8 + r() * .2).toFixed(2)}" filter="url(#${id}b)"/>`;
    }
    // palette-knife highlights
    for (let n = 0; n < 5; n++) {
      const y0 = r() * H, x0 = r() * 180, len = 120 + r() * 200;
      s += `<path d="M${x0.toFixed(0)} ${y0.toFixed(0)} L${(x0 + len).toFixed(0)} ${(y0 + (r() - .5) * 16).toFixed(0)}" stroke="${colors[colors.length - 1]}" stroke-width="${(3 + r() * 5).toFixed(0)}" stroke-linecap="round" opacity=".55" filter="url(#${id}b)"/>`;
    }
    const hy = 300 + r() * 80;
    s += `<rect x="0" y="${hy.toFixed(0)}" width="${W}" height="${H - hy}" fill="${colors[0]}" opacity=".4"/>`;

    const sd = seed;
    el.innerHTML =
      `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Abstract acrylic painting">
        <defs>
          <filter id="${id}r" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="${sd}" result="n"/>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="34"/>
          </filter>
          <filter id="${id}b" x="-15%" y="-40%" width="130%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency=".03 .5" numOctaves="2" seed="${sd + 3}" result="n"/>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="12" result="d"/>
            <feTurbulence type="fractalNoise" baseFrequency=".012 .65" numOctaves="2" seed="${sd + 8}" result="s"/>
            <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.2 0 0 0 -.8" result="m"/>
            <feComposite in="d" in2="m" operator="in"/>
          </filter>
          <filter id="${id}l" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".012 .14" numOctaves="4" seed="${sd + 5}" result="h"/>
            <feDiffuseLighting in="h" surfaceScale="6" diffuseConstant="1.15" lighting-color="#ffffff"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>
          </filter>
        </defs>
        <rect width="${W}" height="${H}" fill="${colors[0]}"/>
        ${s}
        <rect width="${W}" height="${H}" fill="#fff" filter="url(#${id}l)" opacity=".6" style="mix-blend-mode:overlay"/>
      </svg>`;
  }
  const arts = document.querySelectorAll('[data-art]');
  arts.forEach(paint);

  const doc = document.documentElement;

  /* ---------- footer landscape: a painted lake, cream banks, a painter at an easel ---------- */
  function buildFootLand(root) {
    if (!root) return;
    const W = 1600, H = 520, HG = 400, r = rng(31), wr = rng(77), C = '#1c3aa9', CR = '#f3e6c8', D = '#12297f';
    const rid = (x, base, amp, p) => base - amp * (.55 * Math.sin(x * .0045 + p[0]) + .3 * Math.sin(x * .0125 + p[1]) + .15 * Math.sin(x * .03 + p[2]));
    const hill = (base, amp, fillUrl) => {
      const p = [r() * 6, r() * 6, r() * 6]; let d = `M0 ${HG} L0 ${rid(0, base, amp, p).toFixed(1)}`;
      for (let x = 12; x <= W; x += 12) d += ` L${x} ${rid(x, base, amp, p).toFixed(1)}`;
      return `<path d="${d} L${W} ${HG} Z" fill="${fillUrl}" stroke="${C}" stroke-width="2.4"/>`;
    };
    let grass = '';
    for (let n = 0; n < 70; n++) {
      const x = r() * W, y = 250 + r() * 140, hgt = 14 + r() * 26, blades = 4 + Math.floor(r() * 4);
      for (let b = 0; b < blades; b++) grass += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${((b - blades / 2) * 3).toFixed(0)} ${(-hgt * .6).toFixed(0)} ${((b - blades / 2) * 5).toFixed(0)} ${(-hgt).toFixed(0)}" stroke="${C}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    }
    let hatch = '';
    for (let n = 0; n < 60; n++) {
      const y = 215 + n * 3.1, x0 = r() * 300 - 100, x1 = W - r() * 300 + 100;
      hatch += `<path d="M${x0.toFixed(0)} ${y.toFixed(1)} L${x1.toFixed(0)} ${(y + (r() - .5) * 4).toFixed(1)}" stroke="${C}" stroke-width="${(1 + r() * 1.4).toFixed(1)}" opacity="${(.12 + r() * .3).toFixed(2)}"/>`;
    }
    const px = 900, py = 262;
    const painter = `<g stroke="${C}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M${px - 52} ${py + 4} L${px - 36} ${py - 62} M${px - 16} ${py + 4} L${px - 28} ${py - 62} M${px - 34} ${py - 66} L${px - 34} ${py + 6}"/>
        <rect x="${px - 58}" y="${py - 100}" width="52" height="40" fill="${CR}"/>
        <path d="M${px - 52} ${py - 70} q10 -14 22 -4 q10 8 20 -10" stroke-width="2"/>
      </g>
      <g fill="#f2c9a0" stroke="${D}" stroke-width="2" stroke-linejoin="round"><circle cx="${px + 12}" cy="${py - 66}" r="7"/><path d="M${px + 4} ${py - 58} q8 -4 16 0 l4 36 l-26 0 z" fill="${CR}"/><path d="M${px + 6} ${py - 22} l-4 24 l6 0 l4 -22 M${px + 18} ${py - 22} l2 24 l7 0 l-4 -24" fill="none" stroke-width="5" stroke-linecap="round"/></g>
      <path d="M${px + 20} ${py - 48} L${px - 4} ${py - 62}" stroke="${D}" stroke-width="3" stroke-linecap="round"/>`;

    // ---- the lake ----
    const hor = 118, sx = 1060;
    let far = `M0 ${hor + 6}`;
    for (let x = 0; x <= W; x += 16) far += ` L${x} ${(hor - 14 * Math.abs(Math.sin(x * .004 + 1)) - 8 * Math.sin(x * .013 + 2) - 6 * wr()).toFixed(1)}`;
    far = `<path d="${far} L${W} ${hor + 6} Z" fill="${D}"/>`;
    const sun = `<circle cx="${sx}" cy="${hor - 46}" r="62" fill="#f2c9a0" opacity=".16"/><circle cx="${sx}" cy="${hor - 46}" r="40" fill="#f2c9a0" opacity=".3"/><circle cx="${sx}" cy="${hor - 46}" r="28" fill="${CR}"/>`;
    let glint = '';
    for (let n = 0; n < 17; n++) {
      const y = hor + 9 + n * 11, w = 22 + n * 6.5, x = sx + Math.sin(n * 1.7) * 9;
      glint += `<path d="M${(x - w / 2).toFixed(1)} ${y} q${(w / 4).toFixed(1)} -3 ${(w / 2).toFixed(1)} 0 t${(w / 2).toFixed(1)} 0" stroke="${n % 3 ? CR : '#f2c9a0'}" stroke-width="${(3 + n * .12).toFixed(1)}" fill="none" stroke-linecap="round" opacity="${(.9 - n * .035).toFixed(2)}"/>`;
    }
    const wcols = ['#6f8cf0', '#6f8cf0', '#6f8cf0', '#9fb3ff', '#9fb3ff', D, CR];
    let waves = '';
    for (let n = 0; n < 120; n++) {
      const y = hor + 8 + Math.pow(wr(), .95) * 190, k = (y - hor) / 190, len = 16 + k * 120 * (.35 + wr()), x = wr() * W;
      waves += `<path d="M${x.toFixed(0)} ${y.toFixed(1)} q${(len * .25).toFixed(1)} -3 ${(len * .5).toFixed(1)} 0 t${(len * .5).toFixed(1)} 0" stroke="${wcols[Math.floor(wr() * wcols.length)]}" stroke-width="${(1.2 + k * 3.6 * wr() + .6).toFixed(1)}" fill="none" stroke-linecap="round" opacity="${(.45 + .5 * wr()).toFixed(2)}"/>`;
    }
    const bx = 380, by = hor + 74;
    const boat = `<path d="M${bx - 2} ${by - 50} L${bx - 2} ${by - 6} L${bx - 32} ${by - 6} Z" fill="${CR}"/>
      <path d="M${bx + 3} ${by - 42} L${bx + 3} ${by - 6} L${bx + 26} ${by - 6} Z" fill="#f2c9a0"/>
      <path d="M${bx - 38} ${by - 4} L${bx + 34} ${by - 4} L${bx + 22} ${by + 8} L${bx - 26} ${by + 8} Z" fill="${D}" stroke="${CR}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M${bx - 30} ${by + 18} h56 M${bx - 18} ${by + 26} h34" stroke="${CR}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;

    root.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A painted lake at sunset, with a sailboat, and a painter at an easel on the bank">
      <defs>
        <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a70ea"/><stop offset=".55" stop-color="#2447c4"/><stop offset="1" stop-color="${C}"/></linearGradient>
        <pattern id="fh1" width="10" height="5" patternUnits="userSpaceOnUse"><rect width="10" height="5" fill="${CR}"/><path d="M0 2.5H10" stroke="${C}" stroke-width="1.5"/></pattern>
        <pattern id="fh2" width="10" height="7" patternUnits="userSpaceOnUse"><rect width="10" height="7" fill="${CR}"/><path d="M0 3.5H10" stroke="${C}" stroke-width="1.1" opacity=".85"/></pattern>
        <filter id="fw" x="-2%" y="-5%" width="104%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".02 .06" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
        <filter id="fl" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".01 .18" numOctaves="4" seed="9" result="h"/><feDiffuseLighting in="h" surfaceScale="5" diffuseConstant="1.1" lighting-color="#fff"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting></filter>
      </defs>
      <g filter="url(#fw)">
        ${sun}${far}
        <rect x="0" y="${hor}" width="${W}" height="${H - hor}" fill="url(#wg)"/>
        ${glint}${waves}${boat}
        <g transform="translate(0 ${H - HG})">
          ${hill(230, 70, 'url(#fh1)')}
          ${hill(285, 55, 'url(#fh2)')}
          <path d="M0 ${HG} L0 270 L${W} 270 L${W} ${HG} Z" fill="${CR}"/>
          ${hatch}${grass}${painter}
        </g>
      </g>
      <rect width="${W}" height="${H}" fill="#fff" filter="url(#fl)" opacity=".35" style="mix-blend-mode:overlay"/>
    </svg>`;
  }
  buildFootLand(document.getElementById('footLand'));

  /* ---------- hero sky: clouds, a balloon, birds and a paper plane that dodge the cursor ---------- */
  (function () {
    const sky = document.getElementById('heroSky'), hero = document.getElementById('top');
    if (!sky || !hero) return;
    const C = '#1c3aa9';
    const cloud = (w) => `<svg viewBox="0 0 160 84" width="${w}" fill="#fff" stroke="${C}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M30 70C8 70 6 44 28 41 26 20 55 12 69 28 77 8 112 10 116 33 138 25 156 44 141 61 137 70 129 70 122 70Z"/><path d="M44 57h52M52 49h30" fill="none" opacity=".4"/></svg>`;
    const balloon = (w) => `<svg viewBox="0 0 80 100" width="${w}" stroke="${C}" stroke-width="2.2" stroke-linejoin="round"><path d="M40 4C14 4 4 28 14 48 20 60 30 66 40 74 50 66 60 60 66 48 76 28 66 4 40 4Z" fill="#e2553a"/><path d="M40 4C28 20 28 56 40 74 52 56 52 20 40 4Z" fill="#fffdf8"/><path d="M40 4C34 24 34 52 40 74 46 52 46 24 40 4Z" fill="${C}"/><path d="M32 74l3 12M48 74l-3 12" fill="none"/><rect x="33" y="86" width="14" height="10" rx="2" fill="#f2c9a0"/></svg>`;
    const birds = (w) => `<svg viewBox="0 0 90 40" width="${w}" fill="none" stroke="${C}" stroke-width="2.4" stroke-linecap="round"><g class="fl"><path d="M2 14q8-10 16 0q8-10 16 0"/></g><g class="fl f2"><path d="M44 26q7-9 14 0q7-9 14 0"/></g><g class="fl f3"><path d="M60 8q5-7 10 0q5-7 10 0"/></g></svg>`;
    const plane = (w) => `<svg viewBox="0 0 70 44" width="${w}" fill="#fff" stroke="${C}" stroke-width="2.2" stroke-linejoin="round"><path d="M2 20L66 3 34 41 28 26Z"/><path d="M28 26L66 3" fill="none"/><path d="M28 26l-2 12 8-0" fill="none" opacity=".6"/></svg>`;
    // x/y are % of the hero; r = how far away the cursor starts to push; f = how hard; dx/dy = idle drift in px
    const items = [
      { t: '<i class="sunb"></i>', x: 1, y: 10, w: 78, r: 210, f: 1.1, dx: 0, dy: 5 },
      { t: cloud(200), x: 31, y: 9, w: 170, r: 200, f: 1, dx: 34, dy: 4 },
      { t: cloud(150), x: 87, y: 20, w: 150, r: 190, f: 1.2, dx: 26, dy: 5 },
      { t: cloud(170), x: 1, y: 82, w: 170, r: 190, f: 1, dx: 30, dy: 4 },
      { t: cloud(190), x: 49, y: 84, w: 190, r: 200, f: 1, dx: 36, dy: 4 },
      { t: cloud(140), x: 91, y: 82, w: 140, r: 180, f: 1.2, dx: 22, dy: 4 },
      { t: balloon(74), x: 52, y: 22, w: 74, r: 220, f: 1.4, dx: 10, dy: 12 },
      { t: birds(96), x: 40, y: 12, w: 96, r: 200, f: 1.8, dx: 16, dy: 7 },
      { t: birds(80), x: 70, y: 12, w: 80, r: 180, f: 1.8, dx: 14, dy: 6 },
      { t: plane(74), x: 90, y: 38, w: 74, r: 230, f: 2.2, dx: 8, dy: 8 }
    ];
    sky.innerHTML = items.map((o, n) => `<span class="sk${n < 1 ? ' sun' : ''}" style="left:${o.x}%;top:${o.y}%;width:${o.w}px">${o.t}</span>`).join('');
    const els = [...sky.children];
    const st = items.map((o, n) => Object.assign({ el: els[n], px: 0, py: 0, vx: 0, vy: 0, ph: Math.random() * 6.28, cx: 0, cy: 0 }, o));
    if (reduce) return;

    let mx = -9999, my = -9999, running = false, shown = true;
    const measure = () => { const r = hero.getBoundingClientRect(); st.forEach(o => { o.cx = o.el.offsetLeft + o.el.offsetWidth / 2; o.cy = o.el.offsetTop + o.el.offsetHeight / 2; }); return r; };
    measure(); addEventListener('resize', measure);
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; kick(); });
    hero.addEventListener('pointerleave', () => { mx = my = -9999; });
    const tick = (now) => {
      st.forEach((o) => {
        const x = o.cx + o.px, y = o.cy + o.py, dx = x - mx, dy = y - my, d = Math.hypot(dx, dy) || 1;
        if (d < o.r) { const k = Math.pow(1 - d / o.r, 2) * 2.4 * o.f; o.vx += dx / d * k; o.vy += dy / d * k; }
        o.vx += -o.px * .012; o.vy += -o.py * .012; o.vx *= .9; o.vy *= .9;
        o.px = Math.max(-300, Math.min(300, o.px + o.vx)); o.py = Math.max(-300, Math.min(300, o.py + o.vy));
        const t = now / 1000, ix = Math.sin(t * .35 + o.ph) * o.dx, iy = Math.cos(t * .5 + o.ph) * o.dy;
        o.el.style.transform = `translate3d(${(o.px + ix).toFixed(1)}px,${(o.py + iy).toFixed(1)}px,0) rotate(${(o.px * .05).toFixed(1)}deg)`;
      });
      if (shown) requestAnimationFrame(tick); else running = false;
    };
    const kick = () => { if (!running && shown) { running = true; requestAnimationFrame(tick); } };
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { shown = es[0].isIntersecting; kick(); }).observe(hero);
    kick();
  })();

  /* ---------- reveal on scroll ---------- */
  const rev = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(el => io.observe(el));
  } else rev.forEach(el => el.classList.add('in'));

  /* ---------- nav ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const btn = document.getElementById('menuBtn'), menu = document.getElementById('menu');
  const setMenu = (open) => { btn.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // which section am I in: a sliding marker follows the active link, and a thin line shows how far down the page I am
  const links = [...menu.querySelectorAll('a[href^="#"]')], ind = document.getElementById('navInd'), prog = document.getElementById('navProg');
  const linkFor = (id) => links.find(a => a.getAttribute('href') === '#' + id);
  const watch = [['work', 'work'], ['about', 'about'], ['process', 'process'], ['experience', 'experience'], ['education', 'education'], ['tools', 'tools'], ['gallery', 'gallery'], ['me', 'about'], ['contact', 'contact']]
    .map(([sec, lk]) => [document.getElementById(sec), linkFor(lk)]).filter(([el, a]) => el && a);
  let current = null;
  const place = () => {
    if (!current || current.classList.contains('cta') || getComputedStyle(ind).display === 'none') { ind.style.opacity = 0; return; }
    ind.style.setProperty('--x', current.offsetLeft + 'px'); ind.style.setProperty('--w', current.offsetWidth + 'px'); ind.style.opacity = 1;
  };
  const navSpy = () => {
    const line = innerHeight * .4; let hit = null;
    watch.forEach(([el, a]) => { const r = el.getBoundingClientRect(); if (r.top <= line && r.bottom > line) hit = a; });
    if (hit !== current) {
      links.forEach(a => { a.classList.toggle('active', a === hit); if (a === hit) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      current = hit; place();
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
  };
  let navQ = false;
  addEventListener('scroll', () => { if (!navQ) { navQ = true; requestAnimationFrame(() => { navQ = false; navSpy(); }); } }, { passive: true });
  addEventListener('resize', () => { place(); navSpy(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { place(); });
  navSpy();

  /* ---------- case study library ----------
   All text comes from the CV. To enrich a book, edit its entry here. */
  const BASE = 'https://www.behance.net/sheetalkukadiya1';
  const BOOKS = {
    evaro: {
      title: 'Evaro Labs', sub: 'Skincare Website UI Design', tag: 'Concept Project',
      art: '21|#1d2a22,#8fb5a0,#e9d5c2,#c97b63,#f4efe6',
      abstract: 'A concept website for a science-led skincare brand: modern, trustworthy and educational, built around science, transparency and inclusivity.',
      meta: [['Role', 'UI Designer · Figma'], ['Duration', '1 week, concept project'], ['My contribution', 'User research · Wireframing · UI design']],
      stats: [['1 week', 'Concept project, from research to prototype'], ['5', 'Process stages: research, define, ideate, design, test'], ['4', 'Key features, from science education to customer reviews']],
      sections: [
        `<p class="ch">01 · Overview</p><h4 class="title">A science-led skincare brand</h4>
<p class="para"><b>Evaro Labs</b> is a science-led skincare brand focused on clean, effective, research-based solutions. This website is a concept project, designed to practise my design skills, offer quality products that work on skin, and give people a seamless shopping experience.</p>
<p class="q"><b>The goal</b>Design a modern, trustworthy and educational skincare website that reflects the brand’s values of science, transparency and inclusivity.</p>`,        `<p class="ch">02 · Design process</p><h4 class="title">From research to testing</h4>
<div class="rows">
<div class="row"><b>Research</b><span>User needs and competitor analysis.</span></div>
<div class="row"><b>Define</b><span>User personas and information architecture.</span></div>
<div class="row"><b>Ideate</b><span>Wireframes and user flow.</span></div>
<div class="row"><b>Design</b><span>UI design and prototype.</span></div>
<div class="row"><b>Test</b><span>Usability testing and feedback.</span></div>
</div>`,        `<p class="ch">03 · Key features</p><h4 class="title">What the website offers</h4>
<ul class="bl">
<li><b>Science-backed skincare education</b>, so people understand what they are buying.</li>
<li><b>A clean, minimal and premium interface.</b></li>
<li><b>Easy product discovery and shopping.</b></li>
<li><b>Customer reviews and testimonials</b> to build trust.</li>
</ul>`,        `<p class="ch">04 · The design</p><h4 class="title">Four ideas on the homepage</h4>
<div class="tiles">
<div><i>Lead with the idea</i><b>“Science-led care for every skin”</b><span>A hero that states the brand promise, with a clear next step.</span></div>
<div><i>Make choosing easy</i><b>Our Bestsellers</b><span>Product cards with rating, price and an Add to cart action.</span></div>
<div><i>Build trust</i><b>Values and reviews</b><span>Cruelty free, natural ingredients, chemical free and vegan, followed by customer testimonials grouped by skin type.</span></div>
<div><i>Teach, not just sell</i><b>The Evaro Research Journal</b><span>Articles on ingredients such as Vitamin C and niacinamide, plus a newsletter sign-up.</span></div>
</div>`,        `<p class="ch">05 · Outcome</p><h4 class="title">A premium, trustworthy experience</h4>
<p class="para">The final design delivers a premium, trustworthy and user-friendly experience that aligns with the Evaro Labs brand identity.</p>
<p class="note">This was a one-week concept project, so there are no live usage numbers to report.</p>`
      ]
    },
    pigmenta: {
      title: 'Pigmenta', sub: 'Artist Community Platform', tag: 'Personal Project',
      art: '34|#1a0f1f,#e2553a,#d8a24a,#4b3fd1,#f1e4d0',
      meta: [['Type', 'Community platform'], ['Focus', 'Flows, navigation, wireframes'], ['Context', 'Personal project']],
      points: ['Designed a platform enabling artists to connect, collaborate and showcase their work.', 'Developed user flows, navigation and wireframes.', 'Focused on accessibility, engagement and community interaction.']
    },
    berrio: {
      title: 'Berrio Logistics', sub: 'Website Redesign', tag: 'UI Redesign',
      art: '47|#0f1b2d,#2f5fd0,#7fb3ff,#f2b134,#e8edf5',
      abstract: 'A redesign of the Berrio Logistics homepage to improve usability and visual hierarchy, while keeping the brand and business goals.',
      meta: [['Type', 'Website redesign'], ['Focus', 'Usability and visual hierarchy'], ['Context', 'UI redesign']],
      sections: [
        `<p class="ch">01 · Overview</p><h4 class="title">A homepage built for clarity</h4>
<p class="para"><b>Berrio Logistics</b> is an international freight and logistics company working across air, sea and road. I redesigned its existing website to improve usability and visual hierarchy.</p>
<p class="para">The aim was to simplify layouts while keeping the business objectives and brand consistent, and to apply modern UI principles so the site feels more professional.</p>`,        `<p class="ch">02 · The homepage</p><h4 class="title">Section by section</h4>
<div class="rows">
<div class="row"><b>Hero</b><span>“Global Logistics. Delivered With Precision.” with two clear actions: Track Shipment and Get a Quote.</span></div>
<div class="row"><b>Certifications</b><span>A “Certified by” row of logos to build credibility early.</span></div>
<div class="row"><b>About</b><span>Five short points on the company’s strengths, with a link to know more.</span></div>
<div class="row"><b>Services</b><span>Each service shown as an image card, with a link to explore more services.</span></div>
<div class="row"><b>Trusted by industry leaders</b><span>Client testimonials in a carousel.</span></div>
<div class="row"><b>Why partner with Berrio</b><span>Four reasons with icons: CSR activities, network, quality and milestones.</span></div>
<div class="row"><b>Contact</b><span>“Let’s move your business forward”, with email, phone and office details.</span></div>
<div class="row"><b>Footer</b><span>Grouped links, quick links to services, and logistics tools such as a currency converter and port list.</span></div>
</div>
<p class="note">This case study covers the homepage design. I do not have usage or business metrics for the redesign.</p>`
      ]
    },
    strava: {
      title: 'Strava', sub: 'UX Case Study', tag: 'UX Audit & Redesign',
      behance: 'https://www.behance.net/gallery/256258959/Strava-Case-Study', behanceId: '256258959',
      art: '71|#1b1b1f,#fc4c02,#ffd2bd,#2a2a30,#efe8da',
      abstract: 'A UX audit of the Strava app: five flows where hidden actions, unclear hierarchy and silent changes weaken trust, and design fixes for each that keep every monetised feature.',
      meta: [['Product', 'Strava iOS and Android app'], ['Type', 'UX audit and redesign proposal'], ['Method', 'Screen analysis, flow audit, review of public user feedback']],
      stats: [['5', 'Problem areas in the key user flows'], ['9', 'Screens summarised in the audit appendix'], ['4 → 1', 'Taps to leave an activity, in the example flow']],
      sections: [
        `<p class="ch">01 · Overview</p><h4 class="title">Trust is the product</h4>
<p class="para"><b>Strava</b> is a social fitness network, and its core promise is an accurate, trustworthy record of your activity. This audit looks at where the app weakens that promise: hidden primary actions, unclear visual hierarchy, flows that do not exit predictably, and changes that happen without telling the user.</p>
<p class="q"><b>The constraint</b>Every recommendation had to work without removing a monetised feature or changing business logic. The focus is repairing trust, not changing the product.</p>`,
        `<p class="ch">02 · Approach</p><h4 class="title">How I diagnosed it</h4>
<div class="rows">
<div class="row"><b>Screen audit</b><span>Captured screens across the key flows and annotated the problems directly on them.</span></div>
<div class="row"><b>Information architecture</b><span>Compared what users are trying to do with what each screen puts first.</span></div>
<div class="row"><b>Flow mapping</b><span>Traced whole journeys: record, pause, resume, finish, review, exit.</span></div>
<div class="row"><b>User feedback</b><span>Read App Store and Play Store reviews and Strava Community Hub threads for recurring themes.</span></div>
<div class="row"><b>Principles</b><span>Mapped each problem to the UX principle it breaks, such as Fitts’s law, visibility of system status and progressive disclosure.</span></div>
<div class="row"><b>Prioritising</b><span>Ranked by how often users meet the problem and how badly it hurts.</span></div>
</div>`,
        `<p class="ch">03 · Findings</p><h4 class="title">Five problem areas</h4>
<div class="tiles">
<div><i>Fitts’s law · hierarchy</i><b>Home: the main action is hidden</b><span>After a workout, people want to record again. The Record button sits in the bottom navigation, below a carousel, a feed and a map.</span></div>
<div><i>Feedback · safety</i><b>Recording: no sign GPS is working</b><span>No location dot, no GPS status, no start marker and no route line. Floating controls sit where the hand grips the phone.</span></div>
<div><i>System status · consistency</i><b>Exit: the back arrow is unpredictable</b><span>Sometimes it leaves the activity, sometimes it only scrolls to the top. From a notification, leaving can take four taps.</span></div>
<div><i>Progressive disclosure</i><b>Activity: photos are buried</b><span>The map takes half the screen and a stats panel covers the rest, while photos, the part people share, sit in a hidden panel.</span></div>
<div><i>Hierarchy · accessibility</i><b>Routes: orange everywhere</b><span>Routes, markers, labels and the Search Here button are all orange, so the main action disappears into the data.</span></div>
</div>`,
        `<p class="ch">04 · Evidence</p><h4 class="title">What users say</h4>
<p class="q"><b>Strava Community Hub</b>“Takes solid few seconds to find how to record.”</p>
<p class="q"><b>Play Store reviews</b>“App is visually cluttered.”</p>
<p class="q"><b>User feedback on the Feb 2025 activity redesign</b>“When I click on a photo, I want to see a photo. Not a cropped version with a slide-up panel taking half the screen.”</p>`,
        `<p class="ch">05 · Solutions</p><h4 class="title">Five fixes</h4>
<div class="rows">
<div class="row"><b>Home</b><span>Make “Start recording” the hero. Show only that for new users, and add recent activity and friends once there is data. One path to record instead of two.</span></div>
<div class="row"><b>Recording</b><span>Add a clear REC status, GPS strength and accuracy, a blue “you are here” dot, a green start marker and a live route line. Use a full map without the stats overlay, and move controls out of the grip zone.</span></div>
<div class="row"><b>Exit</b><span>A persistent, labelled “Back to feed” control that always does the same thing, announced properly by screen readers.</span></div>
<div class="row"><b>Activity</b><span>Tabs for Overview, Map and Stats. Photos lead on Overview, with kudos, comments and share next to them. The map gets its own full-size tab.</span></div>
<div class="row"><b>Colour</b><span>Give each role its own colour: orange for route data, red for markers, green for the start point and blue for actions, so “Search Here” stands out.</span></div>
</div>`,
        `<p class="ch">06 · Accessibility</p><h4 class="title">Contrast check</h4>
<p class="para">The orange Search Here button (#FF6633) sits on orange route lines (#FF9966). I calculated the contrast between them at about <b>1.4 : 1</b>, far below the 4.5 : 1 that WCAG AA asks for. People with colour-blindness cannot tell what is a button and what is data.</p>
<p class="para">The fix is a blue action colour. Its exact shade should be checked against the 4.5 : 1 minimum when it is built.</p>`,
        `<p class="ch">07 · Expected impact</p><h4 class="title">What I expect, not what I measured</h4>
<div class="rows">
<div class="row"><b>Record button</b><span>Faster start to the next activity, and more back-to-back activities.</span></div>
<div class="row"><b>GPS feedback</b><span>Fewer people abandoning a recording halfway.</span></div>
<div class="row"><b>Back navigation</b><span>Fewer “how do I get out?” support questions.</span></div>
<div class="row"><b>Photos first</b><span>More activities shared.</span></div>
<div class="row"><b>Colour system</b><span>More people finding and using route discovery.</span></div>
</div>
<p class="note">These are design hypotheses from an audit, not results. I did not run a test or have access to Strava’s data. They should be validated with an A/B test, one flow at a time.</p>`,
        `<p class="ch">08 · Learnings</p><h4 class="title">What I took from it</h4>
<ul class="bl">
<li><b>Show the next action first.</b> Recording should always be one or two taps away.</li>
<li><b>Safety comes first while recording.</b> Controls stay out of the grip zone, and the screen always shows where you are and whether GPS works.</li>
<li><b>Having every feature is not the same as a hierarchy.</b> Show what is needed now and put the rest one step away.</li>
<li><b>Colour is a language.</b> Actions must look different from data, and different enough to pass a contrast test.</li>
<li><b>Audit flows, not screens.</b> Counting taps and testing from every entry point, such as a notification, finds friction fast.</li>
<li><b>Silence erodes trust.</b> Telling people what changed, even when it is bad news, beats a silent change.</li>
</ul>`
      ]
    },
    slack: {
      title: 'Slack & Grammarly', sub: 'UI Recreation', tag: 'Design Practice',
      art: '58|#1c1328,#6a4bd8,#2eb67d,#ecb22e,#efe8da',
      meta: [['Type', 'Interface recreation'], ['Tools', 'Figma'], ['Focus', 'Auto Layout, components, systems']],
      points: ['Recreated industry-standard interfaces in Figma.', 'Practised Auto Layout, responsive design, reusable components and design systems.', 'Improved precision in layout construction and scalable UI workflows.']
    },
    fabric: {
      title: 'Fabric Art', sub: 'AAS Painting · Anjor', tag: '2025 – 2026',
      art: '72|#241012,#a8323a,#e2553a,#f0b97a,#efe8da',
      meta: [['Type', 'Hand-painted textiles'], ['Work', 'Canvas bags, sarees, textiles'], ['Studios', 'AAS Painting, Anjor']],
      points: ['Designed and hand-painted custom canvas bags and textile products.', 'Created floral artwork on sarees and textile products using fabric painting techniques.', 'Worked closely with the design team to refine product concepts.', 'Solved material and production challenges while maintaining design consistency.']
    },
    // Internship products: only the names are known so far. Add real details (role, process, outcomes) here.
    // GearUp: content from the case study PDF. Impact is described as observed design changes only (no measured metrics are claimed).
    gearup: {
      title: 'GearUp', sub: 'Making a complex learning platform easier to use.', tag: 'Product Design · UX Case Study',
      art: '111|#101214,#2d3440,#c8f03c,#ff7a2f,#e8ecef',
      spreads: [
        { l: () => `<div class="cover"><div class="art" data-art="${BOOKS.gearup.art}"></div><div class="cover-text"><p class="mono">Internship · Product design / UX</p><h3>GearUp</h3><p class="s2">Making a complex learning platform easier to use.</p></div></div>`,
          r: () => `<p class="ch mono">Product design / UX case study</p>
            <p class="lead">Improving how people navigate GearUp, manage assessments and understand information.</p>
            <dl class="meta">
              <div><dt>Product</dt><dd>GearUp, a learning &amp; assessment platform</dd></div>
              <div><dt>My part</dt><dd>Design direction · UX review · Interaction design · Design refinement</dd></div>
              <div><dt>Platform</dt><dd>Web application, multi-role product</dd></div>
            </dl>
            <ol class="toc sm">
              <li><button data-go="1">Overview <span>01</span></button></li>
              <li><button data-go="2">The problem <span>02</span></button></li>
              <li><button data-go="3">Review &amp; approach <span>03</span></button></li>
              <li><button data-go="4">Design direction <span>04</span></button></li>
              <li><button data-go="5">What became better <span>05</span></button></li>
              <li><button data-go="6">Key workflows <span>06</span></button></li>
              <li><button data-go="7">Resulting experience <span>07</span></button></li>
              <li><button data-go="8">Next steps <span>08</span></button></li>
            </ol>` },
        { l: () => `<p class="ch mono">01 · Overview</p><h4 class="title">The product and its challenge</h4>
            <p class="para"><b>GearUp</b> is a learning and assessment platform used by organisations to create question banks, build tests, assign assessments and review results.</p>
            <p class="para">The product supports learners, examiners and administrators, each with different needs. It also includes different assessment experiences, so the interface needs to help people understand where they are, what they can do and what happens next.</p>
            <p class="para">As the product grew, the experience needed more structure. The work focused on the visual system, navigation, dashboards, test management, scheduling, learner views, notifications and email communication.</p>`,
          r: () => `<p class="q"><b>Design question</b>How might the platform make complex learning and assessment tasks feel clearer, more predictable and easier to follow?</p>
            <p class="ch mono">My role and contribution</p>
            <p class="para">My contribution was primarily design direction and product critique: setting visual direction, gathering references, reviewing screens, identifying inconsistencies, choosing between alternatives and requesting changes when an idea did not improve the experience.</p>
            <p class="para">An AI coding assistant helped implement changes based on instructions and visual references. I am not presenting that implementation as code I personally wrote.</p>` },
        { l: () => `<p class="ch mono">02 · The problem</p><h4 class="title">A capable product that felt inconsistent</h4>
            <p class="para">The platform already supported many important tasks, but different parts of the interface did not always feel connected. The design review surfaced issues that could make the product harder to scan and understand.</p>
            <div class="rows">
              <div class="row"><b>Crowded navigation</b><span>Eleven links appeared together in a wrapping header row.</span><em><i>Why it mattered</i>People had to scan a long list to find the right area.</em></div>
              <div class="row"><b>Inconsistent visual styles</b><span>Screens used different colours, surfaces and component treatments.</span><em><i>Why it mattered</i>The product did not feel like one connected experience.</em></div>
              <div class="row"><b>Dashboard mismatches</b><span>Some summary cards did not match the detail lists they opened.</span><em><i>Why it mattered</i>It was harder to understand what a number represented and where to investigate it.</em></div>
            </div>`,
          r: () => `<div class="rows">
              <div class="row"><b>Different status labels</b><span>Cards, filters and tables used inconsistent wording.</span><em><i>Why it mattered</i>Similar states could appear to have different meanings.</em></div>
              <div class="row"><b>Limited topic visibility</b><span>A test could contain many questions across several topics.</span><em><i>Why it mattered</i>People needed a clearer view of what an assessment included.</em></div>
              <div class="row"><b>Unclear workflow controls</b><span>Scheduling, long lists and error messages needed refinement.</span><em><i>Why it mattered</i>People needed clearer choices and more useful next steps.</em></div>
            </div>
            <p class="note-sm">The earliest interface screenshots were not recovered. The initial-state description is based on the recorded interface review and decision history, rather than a complete before-and-after screenshot archive.</p>` },
        { l: () => `<p class="ch mono">03 · Review and approach</p><h4 class="title">How I evaluated the experience</h4>
            <p class="para">This was a design-led review and iterative refinement process, not a formal user-research study. I used the working product, documented decisions, screenshots, design references and test data to identify issues and assess proposed changes.</p>
            <ul class="bl">
              <li><b>Reviewed the interface:</b> checked pages and states for inconsistent patterns, unclear labels and confusing information.</li>
              <li><b>Collected references:</b> studied existing product patterns and examples of navigation, tables and content layouts.</li>
              <li><b>Explored alternatives:</b> used visual references and AI-assisted explorations to compare possible directions.</li>
              <li><b>Reviewed iterations:</b> checked changes in the running product, captured screenshots and gave specific feedback.</li>
              <li><b>Refined the details:</b> adjusted wording, component behaviour, spacing, colour and information hierarchy.</li>
            </ul>`,
          r: () => `<p class="ch mono">What this process did not include</p>
            <p class="para">The available project record does not contain documented user interviews, formal usability tests or an analytics review. I therefore do not claim that the changes increased conversion, reduced task time or improved satisfaction by a specific percentage. The impact described here is the direct, observable effect of the design changes on the product’s structure and interface.</p>
            <div class="plate"><div class="art" data-art="${altArt(BOOKS.gearup.art)}"></div><p class="label mono"><b>Plate I</b><br>Colour study for GearUp</p></div>` },
        { l: () => `<p class="ch mono">04 · Design direction</p><h4 class="title">Create one consistent experience</h4>
            <p class="para">I adapted the visual direction around a more consistent set of rules so GearUp could feel like one product rather than a collection of screens. The aim was to improve readability and hierarchy without adding unnecessary decoration.</p>
            <div class="rows">
              <div class="row"><b>Typography</b><span><i>What changed</i>Used Inter consistently across the interface.</span><em><i>Benefit</i>Made text styles feel more unified and predictable.</em></div>
              <div class="row"><b>Colour</b><span><i>What changed</i>Aligned accent colours, neutral surfaces and semantic states.</span><em><i>Benefit</i>Helped users recognise actions and information consistently.</em></div>
              <div class="row"><b>Tables and cards</b><span><i>What changed</i>Refined shared layouts, spacing and component styling.</span><em><i>Benefit</i>Made dense information easier to scan.</em></div>
            </div>`,
          r: () => `<div class="rows">
              <div class="row"><b>Light and dark themes</b><span><i>What changed</i>Established a light-first interface while retaining dark-mode support.</span><em><i>Benefit</i>Created a clear default reading experience and theme consistency.</em></div>
              <div class="row"><b>Status indicators</b><span><i>What changed</i>Standardised labels and their visual treatment.</span><em><i>Benefit</i>Made test progress easier to recognise across screens.</em></div>
            </div>
            <p class="para">The process also involved removing ideas that did not fit the workflow. For example, some navigation and question-bank approaches were explored and then revised. The aim was to keep the interface useful, not to add complexity for its own sake.</p>` },
        { l: () => `<p class="ch mono">05 · Design changes and impact</p><h4 class="title">What became better</h4>
            <p class="para">The most meaningful impact was making information easier to find, understand and act on. Each change addressed a specific point of friction in the product.</p>
            <div class="chg"><h5><i>01</i>Navigation became easier to scan</h5><p>I reorganised eleven separate header links into seven grouped destinations. Related areas were brought together, creating a clearer structure for moving around the platform.</p><p class="imp"><b>Impact:</b> the main sections are easier to recognise as groups instead of one long row of links.</p></div>
            <div class="chg"><h5><i>02</i>Dashboard information became more dependable</h5><p>I reviewed cases where dashboard cards did not match the detail pages they opened. Summary cards were refined and connected to relevant filtered lists, so people could move from a high-level number to the records behind it.</p><p class="imp"><b>Impact:</b> dashboard information has a clearer relationship with the details users see next. This addresses documented inconsistencies; it is not a claim of a measured accuracy percentage.</p></div>
            <div class="chg"><h5><i>03</i>Test statuses became consistent</h5><p>I standardised five statuses across the product: Live, In progress, Not started, Overdue and Done. The same language was applied to rows, filters and dashboard summaries.</p><p class="imp"><b>Impact:</b> users encounter the same status language in different parts of the product, rather than having to interpret several labels for similar states.</p></div>`,
          r: () => `<div class="chg"><h5><i>04</i>Assessment planning became more flexible</h5><p>I refined the assignment flow to support date and time scheduling, repeat frequency, an end date and a dedicated area to manage recurring tests. Actions such as Pause and Start repeating made the controls more descriptive.</p><p class="imp"><b>Impact:</b> people have clearer controls for planning tests ahead and managing repeated assignments.</p></div>
            <div class="chg"><h5><i>05</i>Test contents became more visible</h5><p>For multi-topic tests, I added topic selection and counts in the question picker, a Topics column and a Topics covered view. Learners could also see topic-level information in their assigned-test list.</p><p class="imp"><b>Impact:</b> people can better understand which topics an assessment includes before or while working with it.</p></div>
            <div class="chg"><h5><i>06</i>The overall interface became more consistent</h5><p>I refined typography, colours, tables, filters, buttons, spacing, role labels and Exam/Training indicators. Error states were improved to explain issues and provide a retry or reference ID where supported.</p><p class="imp"><b>Impact:</b> common patterns look and behave more alike, helping the product feel more coherent and reducing avoidable ambiguity.</p></div>
            <p class="note-sm">Important detail: topic-level information did not create separate sittings for each topic. The topics remained part of one assessment assignment and one sitting.</p>` },
        { l: () => `<p class="ch mono">06 · Key workflow examples</p><h4 class="title">Three changes in more detail</h4>
            <div class="chg"><h5>Navigation: from a long header to grouped destinations</h5><p>The earlier navigation placed eleven links together in a wrapping row. I explored a sidebar and different ways to expose account and people-related actions. The final direction grouped the product’s main areas in a sidebar and kept account-level actions in the profile menu.</p><p class="imp"><b>Why it mattered:</b> the navigation needed to support a growing product without turning the header into a crowded list.</p></div>
            <div class="chg"><h5>Scheduling: from a deadline to repeatable planning</h5><p>The assignment flow was expanded to include date and time controls, repeat frequency and an end date. I reviewed edge cases in the time picker and refined when past times should be disabled. Recurring tests received their own area with Edit, Pause and Delete actions.</p><p class="imp"><b>Why it mattered:</b> scheduling needed to feel predictable, and recurring assignments needed to be managed separately from one-off tests.</p></div>`,
          r: () => `<div class="chg"><h5>Multi-topic tests: showing what an assessment contains</h5><p>A single assessment could contain a large number of questions across multiple topics. I asked for topic filters and multi-selection in the question picker, a selected-topic summary, a Topics column and a topic breakdown for learners. A proposal to create a separate test per topic was tried and then removed.</p><p class="imp"><b>Why it mattered:</b> the design made assessment contents more visible without suggesting that each topic could be taken independently.</p></div>
            <div class="plate"><div class="art" data-art="${altArt(altArt(BOOKS.gearup.art))}"></div><p class="label mono"><b>Plate II</b><br>Grouped destinations, recurring plans, topic views</p></div>` },
        { l: () => `<p class="ch mono">07 · Resulting experience</p><h4 class="title">A more connected GearUp</h4>
            <p class="para">The resulting design direction brought key parts of GearUp into a more consistent experience:</p>
            <ul class="bl">
              <li><b>Grouped navigation</b> for the product’s main areas, with account and help actions placed more deliberately.</li>
              <li><b>Clearer dashboards</b> with summary cards connected to relevant details and filtered lists.</li>
              <li><b>Consistent statuses and tables</b> so lists, filters and actions follow shared patterns.</li>
              <li><b>More complete assessment planning</b> with scheduling, recurring assignments and clearer management controls.</li>
              <li><b>Topic-aware test views</b> that show what a multi-topic assessment contains.</li>
              <li><b>Clearer result and error states</b> that explain outcomes and provide useful next steps.</li>
              <li><b>Branded email layouts</b> with a clear call to action and readable deadline information.</li>
            </ul>`,
          r: () => `<p class="lead">The goal was not simply to make screens look better. It was to make the product feel more connected.</p>
            <div class="tiles">
              <div><i>Clearer</i><b>Navigation</b><span>Grouped separate links into easier-to-find sections.</span></div>
              <div><i>More consistent</i><b>Design system</b><span>Aligned colours, typography, tables and shared components.</span></div>
              <div><i>More dependable</i><b>Dashboard information</b><span>Addressed mismatches between summary cards and detail lists.</span></div>
              <div><i>Simpler</i><b>Assessment workflows</b><span>Improved scheduling, recurring tests and topic visibility.</span></div>
            </div>
            <p class="para">Overall, the changes improved the structure and consistency of the interface. They made the product easier to scan and gave important workflows clearer steps. Whether users completed tasks faster or felt more satisfied would need to be validated with research or product analytics.</p>` },
        { l: () => `<p class="ch mono">08 · Next steps</p><h4 class="title">How I would measure the improvement</h4>
            <p class="para">To understand whether these design changes improve usability in practice, I would test representative tasks with learners, examiners and administrators. I would measure:</p>
            <div class="rows">
              <div class="row"><b>Find a section in the product</b><span>Task success rate, time taken and wrong turns.</span></div>
              <div class="row"><b>Understand a dashboard card</b><span>Whether users can explain the card and find its matching records.</span></div>
              <div class="row"><b>Schedule or repeat an assessment</b><span>Completion rate, errors and points of hesitation.</span></div>
              <div class="row"><b>Understand topics in a test</b><span>Whether users can identify included topics and explain the assignment correctly.</span></div>
            </div>`,
          r: () => {
            const nextId = ORDER[(ORDER.indexOf('gearup') + 1) % ORDER.length];
            return `<p class="ch mono">What I learned</p>
            <ul class="bl">
              <li><b>Consistency is part of usability.</b> Some of the most valuable changes were not new features, but corrections that helped the product agree with itself across screens.</li>
              <li><b>Language is part of the interface.</b> Labels such as Done, Overdue and Pause shape how people understand a workflow. Clear wording matters as much as layout.</li>
              <li><b>Good design includes knowing what to remove.</b> Some ideas looked useful in isolation but did not fit the product’s actual workflow. Reversing those decisions was part of the design process.</li>
              <li><b>AI tools need clear direction.</b> The useful work was reviewing a real screen, exploring a direction, comparing it against the product’s design rules and giving specific feedback.</li>
            </ul>
            <div class="btns">
              
              <button class="btn line" data-next-book="${nextId}">Next book: ${BOOKS[nextId].title} →</button>
            </div>`;
          } }
      ]
    },
    siterix: {
      title: 'Siterix Pro', sub: 'Internship Product', tag: 'Internship · Current',
      art: '122|#0c1a1f,#0f6b78,#4fd1c5,#6a4bd8,#e6f4f1',
      meta: [['Type', 'Product design'], ['Context', 'Current internship'], ['Status', 'Work in progress']],
      points: ['Working on Siterix Pro as part of my current internship.', 'A fuller case study will be added soon.'],
      plain: true, noBehance: true
    }
  };
  // Reading order for "More case studies": current internship first.
  const ORDER = ['gearup', 'siterix', 'evaro', 'strava', 'pigmenta', 'berrio', 'slack', 'fabric'];
  const COLORS = { gearup: '#f6ee7b', siterix: '#c9a9f7', evaro: '#e4eec7', strava: '#ffc3a3', pigmenta: '#f39be8', berrio: '#a9caf6', slack: '#ffd0a6', fabric: '#f4ede0' };
  const altArt = (spec) => { const [s, p] = spec.split('|'); return (parseInt(s, 10) + 100) + '|' + p; };

  // Facts drawn only from the GearUp case study PDF (no measured outcomes are claimed).
  BOOKS.gearup.stats = [
    ['11 → 7', 'Header links regrouped into navigation destinations'],
    ['5', 'Test statuses standardised across the product'],
    ['3', 'User roles supported: learners, examiners, administrators']
  ];
  BOOKS.gearup.highlights = [['Clearer navigation', 'Eleven header links regrouped into seven navigation destinations.'], ['More consistent', 'Five test statuses standardised across the product.'], ['Built for three roles', 'Learners, examiners and administrators are all supported.']];
  BOOKS.evaro.highlights = [['Science-backed education', 'Skincare education, so people understand what they are buying.'], ['Easy product discovery', 'Product cards with rating, price and an Add to cart action.'], ['Trust built in', 'Customer reviews and testimonials grouped by skin type.']];
  BOOKS.berrio.highlights = [['A clear first screen', 'A hero with two actions: Track Shipment and Get a Quote.'], ['Credibility early', 'A “Certified by” row of logos near the top of the page.'], ['Easy to scan', 'Content sits in rounded cards, one idea per section.']];
  BOOKS.strava.highlights = [['Hidden main action', 'The Record button sits below a carousel, a feed and a map instead of leading the home screen.'], ['No sign GPS works', 'No location dot, GPS status or route line while recording.'], ['Colour as hierarchy', 'Orange routes, markers and the Search Here button blend together. The fix gives each role its own colour.']];
  BOOKS.gearup.before = [
    ['manage-tests', 'Manage tests', 'The list of tests with Ongoing, Completed and All tabs'],
    ['manage-tests-filters', 'Manage tests, with filters', 'The same list with status, department and person filters'],
    ['test-result', 'A test result', 'The result page for a training attempt'],
    ['certificates', 'Certificates', 'Certificates for passed exams'],
    ['performance', 'Performance analysis', 'Assignment details and training progression'],
    ['taking-a-test', 'Taking a test', 'A question on screen, with a timer and progress bar']
  ];
  BOOKS.gearup.after = [
    ['landing', 'Landing page', 'The public page, with a sample question beside the headline'],
    ['dashboard', 'Dashboard', 'Assignment totals, progress by type and training overview'],
    ['manage-tests', 'Manage tests', 'Tests with status, mode and subject filters'],
    ['users', 'Users', 'People with role, department and status'],
    ['assign-subject', 'Assign a test: subject and topics', 'The first step of assigning a test'],
    ['assign-candidates', 'Assign a test: candidates', 'Choosing departments and people, in a three-step flow'],
    ['team-performance', 'Team performance', 'Direct reports, who needs attention and who is overdue']
  ];
  BOOKS.fabric.photos = [
    { t: 'Trays and plates', items: [['trays', 'Red trays with gold detail'], ['plates', 'Round plates with a necklace motif']] },
    { t: 'Pouches', items: [['pouches-table', 'Mandala pouches, laid out'], ['pouches-cutouts', 'Pouches, with wooden cut-outs'], ['pouches-shoot', 'Mandala pouches']] },
    { t: 'Canvas bags', items: [['bags-deity', 'Deity-face bags'], ['anklet-bells', 'Painted anklet with brass bells'], ['anklet-feet', 'Painted feet and anklets'], ['anklet-bag-shoot', 'The anklet bag, finished']] }
  ];
  BOOKS.gearup.noBehance = true;   // internship work, not on Behance
  BOOKS.gearup.pdf = 'case-studies/gearup.pdf';
  BOOKS.evaro.pdf = ['case-studies/evaro.pdf', 'case-studies/Frame 1000006918.pdf'];
  BOOKS.berrio.pdf = ['case-studies/berrio.pdf', 'case-studies/Main Design.pdf'];
  BOOKS.gearup.abstract = 'Improving how people navigate GearUp, manage assessments and understand information: a design-led review of a multi-role learning and assessment platform.';
  BOOKS.gearup.meta = [['Product', 'GearUp, a multi-role web platform for training &amp; assessment'], ['My part', 'Design direction · UX review · Interaction design · Design refinement'], ['Live product', '<a href="https://gearup.softrix.in/" target="_blank" rel="noopener">gearup.softrix.in ↗</a>']];

  const esc = (s) => String(s).replace(/&(?!amp;)/g, '&amp;');

  // Turn a book's data into the sections of the paper (each section is plain HTML).
  function sections(b, id) {
    if (b.sections) return b.sections;
    if (b.spreads) {
      const f = (x) => (typeof x === 'function' ? x() : x);
      return b.spreads.slice(1).map((s) => (f(s.l) + f(s.r)).replace(/<div class="plate">[^]*?<\/p><\/div>/g, ''));
    }
    if (id === 'siterix') return [
      `<p class="ch">01 · Status</p><h4 class="title">Work in progress</h4>
       <p class="para">I’m working on Siterix Pro as part of my current internship, alongside GearUp.</p>
       <p class="note">A full case study will be added here once the work is ready to share.</p>`
    ];
    return [
      `<p class="ch">01 · What I did</p><h4 class="title">Approach</h4>
       <ol class="pts">${b.points.slice(1).map(p => `<li><span>${esc(p)}</span></li>`).join('')}</ol>`

    ];
  }

  // Draw every page of a PDF into the reader (pdf.js, loaded only when a PDF is opened).
  let pdfjsP;
  const loadPdfjs = () => pdfjsP || (pdfjsP = new Promise((res, rej) => {
    const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    const sc = document.createElement('script'); sc.src = CDN + 'pdf.min.js';
    sc.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = CDN + 'pdf.worker.min.js'; res(window.pdfjsLib); };
    sc.onerror = rej; document.head.appendChild(sc);
  }));
  async function renderPdf(box) {
    const srcs = box.dataset.pdf.split('|');
    const gone = () => {   // no PDF file found: drop the section quietly
      const sec = box.closest('.ps');
      if (sec) { spyItems = spyItems.filter(([x, btn]) => { if (x === sec) { btn.parentElement.remove(); return false; } return true; }); sec.remove(); }
    };
    try {
      const lib = await loadPdfjs();
      let pdf = null, used = '';
      for (const src of srcs) {
        try { pdf = await lib.getDocument(encodeURI(src)).promise; used = src; break; } catch (err) { /* try the next name */ }
      }
      if (!pdf) return gone();
      const open = box.parentElement.querySelector('.pdf-open'); if (open) open.href = encodeURI(used);
      box.textContent = '';
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (let n = 1; n <= pdf.numPages; n++) {
        if (!box.isConnected) return;
        const page = await pdf.getPage(n);
        const w = box.clientWidth || 720;
        const vp = page.getViewport({ scale: (w * dpr) / page.getViewport({ scale: 1 }).width });
        const cv = document.createElement('canvas');
        cv.width = vp.width; cv.height = vp.height;
        cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `Page ${n} of ${pdf.numPages}`);
        box.appendChild(cv);
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      }
    } catch (err) {
      gone();
    }
  }

  const paper = document.getElementById('paper');
  const pArticle = document.getElementById('pArticle');
  const pTitle = document.getElementById('pTitle');
  const pProg = document.getElementById('pProg');
  let spyItems = [];

  function build(id) {
    const b = BOOKS[id];
    const secs = sections(b, id);
    const shots = (list, dir) => `<div class="shots">${list.map(([f, t, d]) => `<figure><a href="${dir}/${f}.jpg" target="_blank" rel="noopener"><img src="${dir}/${f}.jpg" alt="${esc(t)}: ${esc(d)}" loading="lazy"></a><figcaption><b>${esc(t)}</b>${esc(d)}</figcaption></figure>`).join('')}</div>`;
    if (b.before) secs.push(`<p class="ch">${String(secs.length + 1).padStart(2, '0')} · Before</p><h4 class="title">GearUp, before the redesign</h4>
       <p class="para">These are screens from the product as it was before I started the redesign work. Hover a screen to see it larger, or select it to open it full size.</p>
       ${shots(b.before, 'case-studies/gearup-before')}`);
    if (b.after) secs.push(`<p class="ch">${String(secs.length + 1).padStart(2, '0')} · After</p><h4 class="title">GearUp, after the redesign</h4>
       <p class="para">The same product after the redesign. Names and email addresses in the lists are blurred.</p>
       ${shots(b.after, 'case-studies/gearup-after')}`);
    if (b.photos) secs.push(`<p class="ch">${String(secs.length + 1).padStart(2, '0')} · The work</p><h4 class="title">Selected pieces</h4>
       <p class="para">Select a photo to open it full size.</p>
       ${b.photos.map(g => `<h5 class="grp">${esc(g.t)}</h5><div class="shots pics">${g.items.map(([f, t]) => `<figure><a href="case-studies/fabric/${f}.jpg" target="_blank" rel="noopener"><img src="case-studies/fabric/${f}.jpg" alt="${esc(t)}" loading="lazy"></a></figure>`).join('')}</div>`).join('')}`);
    if (b.pdf) secs.push(`<p class="ch">${String(secs.length + 1).padStart(2, '0')} · The PDF</p><h4 class="title">The full case study</h4>
       <div class="pdf" data-pdf="${[].concat(b.pdf).join('|')}"><p class="pdf-load">Loading the PDF…</p></div>
       <div class="btns"><a class="btn pdf-open" href="${[].concat(b.pdf)[0]}" target="_blank" rel="noopener">Open the PDF in a new tab <span aria-hidden="true">↗</span></a></div>`);
    if (b.behanceId) secs.push(`<p class="ch">${String(secs.length + 1).padStart(2, '0')} · Presentation</p><h4 class="title">The Behance presentation</h4>
       <div class="bh-embed"><iframe src="https://www.behance.net/embed/project/${b.behanceId}?ilo0=1" title="${esc(b.title)} case study on Behance" loading="lazy" allowfullscreen allow="clipboard-write" frameborder="0"></iframe></div>`);
    // Behance link: right after the Approach section everywhere, and also at the top when the case study is long
    const bhHref = b.behance || BASE, bhText = b.behance ? 'View this case study on Behance' : 'View my work on Behance';
    const long = secs.length >= 5;
    if (!b.noBehance && !b.plain && secs.length) {
      let ai = secs.findIndex(h => /<h4 class="title">\s*Approach/.test(h)); if (ai < 0) ai = 0;
      secs[ai] += `<div class="btns bh-row"><a class="btn" href="${bhHref}" target="_blank" rel="noopener">${bhText} <span aria-hidden="true">↗</span></a></div>`;
    }
    const topBh = (!b.noBehance && !b.plain && long) ? `<p class="sh-bh"><a href="${bhHref}" target="_blank" rel="noopener">${bhText} <span aria-hidden="true">↗</span></a></p>` : '';
    const icons = [
      '<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="#2c2c30" stroke-width="2.2" stroke-linejoin="round"><rect x="6" y="28" width="8" height="14"/><rect x="19" y="18" width="8" height="24"/><rect x="32" y="8" width="8" height="34"/></svg>',
      '<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="#2c2c30" stroke-width="2.2" stroke-linecap="round"><circle cx="22" cy="26" r="16"/><circle cx="22" cy="26" r="9"/><circle cx="22" cy="26" r="2.6" fill="#2c2c30"/><path d="M22 26 L40 8 M34 8 h6 v6"/></svg>',
      '<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="#2c2c30" stroke-width="2.2" stroke-linejoin="round"><path d="M14 8 h20 l9 12 -19 21 -19 -21 z M5 20 h38 M17 20 l7 21 7 -21 M24 8 l-7 12 M24 8 l7 12"/></svg>'
    ];
    const rings = '<div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>';
    const foot = `<p class="sh-foot"><i></i>Sheetal Kukadiya · ${esc(b.title)}</p>`;
    const abstract = b.abstract || b.points[0];
    const hls = (b.highlights || b.points.slice(0, 3).map((p, i) => ['0' + (i + 1), p])).slice(0, 3);
    const head = `<header><b>${esc(b.title)}</b><span class="pill">${esc(b.tag)}</span></header>`;
    const card = b.stats
      ? `<div class="sh-card">${head}<div class="sh-tiles">${b.stats.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div></div>`
      : `<div class="sh-card">${head}<dl class="sh-rows">${b.meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`;
    const cover = `<section class="sheet cover">${rings}
        <header class="sh-top"><span class="sh-brand">Sheetal Kukadiya</span>
          <div class="sh-meta">${b.meta.slice(0, 3).map(([k, v]) => `<span><b>${k}</b>${v}</span>`).join('')}</div></header>
        <p class="sh-kicker"><i></i>Case study</p>
        <h1>${esc(b.title)}<small>${esc(b.sub)}</small></h1>
        ${topBh}
        <div class="sh-ov"><div><h2 class="sh-h">Overview</h2><p>${esc(abstract)}</p></div>${card}</div>
        ${b.plain ? `<p class="note sh-note">I’m working on ${esc(b.title)} as part of my current internship, alongside GearUp. A full case study will be added here once the work is ready to share.</p>` : `<h2 class="sh-h hl-h">Highlights</h2>
        <div class="sh-hl">${hls.map(([l, t], n) => `<article><h3>${esc(l)}</h3>${icons[n]}<p>${esc(t)}</p></article>`).join('')}</div>`}
        ${foot}</section>`;
    if (b.plain) secs.length = 0;
    const next3 = Array.from({ length: 3 }, (_, n) => ORDER[(ORDER.indexOf(id) + 1 + n) % ORDER.length]);

    pArticle.innerHTML = `
      <div class="binder${b.plain ? ' solo' : ''}">
        <nav class="p-toc" aria-label="Contents"${b.plain ? ' hidden' : ''}><h6>Contents</h6><ol id="pToc"></ol></nav>
        <div class="sheets">${cover}${secs.map((h, n) => `<section class="ps sheet" id="ps${n}">${rings}${h}${foot}</section>`).join('')}</div>
      </div>
      <section class="p-related">
        <div>
          ${b.noBehance ? '' : `<div class="p-bh"><p>${b.behance ? 'The full case study, with every visual, lives on Behance.' : 'More of my work lives on Behance.'}</p><a class="btn" href="${b.behance || BASE}" target="_blank" rel="noopener">${b.behance ? 'View this case study on Behance' : 'More on Behance'} <span aria-hidden="true">↗</span></a></div>`}
          <h3>More case studies</h3>
          <div class="p-cards">${next3.map(k => `<button class="p-card" type="button" data-open="${k}" style="--c:${COLORS[k]}"><div><b>${esc(BOOKS[k].title)}</b><span>${esc(BOOKS[k].sub)}</span></div></button>`).join('')}</div>
          <div class="p-end"><span>© ${new Date().getFullYear()} Sheetal Kukadiya</span></div>
        </div>
      </section>`;

    // contents list from each section's label + title
    const toc = document.getElementById('pToc');
    spyItems = [];
    pArticle.querySelectorAll('.ps').forEach((sec) => {
      const label = (sec.querySelector('.ch') || {}).textContent || '';
      const t = sec.querySelector('h4.title');
      const text = (t ? t.textContent : label).trim();
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button'; btn.textContent = label.replace(/\s*·\s*/, '  ').trim() ? label.split('·').pop().trim() : text;
      btn.addEventListener('click', () => sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
      li.appendChild(btn); toc.appendChild(li);
      spyItems.push([sec, btn]);
    });
    pArticle.querySelectorAll('[data-art]').forEach(el => paint(el, 'v' + (uid++)));
    pArticle.querySelectorAll('[data-pdf]').forEach(renderPdf);
    // the Behance embed is laid out for 404x316: scale that frame up to the column instead of letting it crop
    pArticle.querySelectorAll('.bh-embed').forEach((el) => { const fit = () => el.style.setProperty('--s', (el.clientWidth / 404).toFixed(4)); fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(el); });
    pTitle.textContent = b.title;
    paper.setAttribute('aria-label', `Case study: ${b.title}`);
  }
  let uid = 0;

  // hover (or focus) a screenshot to see it big, floating over the page
  const peek = document.createElement('div');
  peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true'); peek.innerHTML = '<img alt="">';
  paper.appendChild(peek);
  const peekImg = peek.firstChild;
  const peekShow = (e) => {
    const a = e.target.closest && e.target.closest('.shots a'); if (!a) return;
    const im = a.querySelector('img'); peekImg.src = im.currentSrc || im.src; peek.classList.add('on');
  };
  const peekHide = (e) => { if (e.target.closest && e.target.closest('.shots a')) peek.classList.remove('on'); };
  if (matchMedia('(hover:hover)').matches) {
    pArticle.addEventListener('mouseover', peekShow); pArticle.addEventListener('mouseout', peekHide);
  }
  pArticle.addEventListener('focusin', peekShow); pArticle.addEventListener('focusout', peekHide);
  paper.addEventListener('scroll', () => peek.classList.remove('on'), { passive: true });
  paper.addEventListener('close', () => peek.classList.remove('on'));

  function spy() {
    const max = paper.scrollHeight - paper.clientHeight;
    pProg.style.transform = `scaleX(${max > 0 ? Math.min(1, paper.scrollTop / max) : 0})`;
    paper.classList.toggle('scrolled', paper.scrollTop > 260);
    let active = null;
    spyItems.forEach(([sec, btn]) => { if (sec.getBoundingClientRect().top < innerHeight * .4) active = btn; });
    spyItems.forEach(([, btn]) => btn.classList.toggle('on', btn === active));
  }
  paper.addEventListener('scroll', spy, { passive: true });

  function openBook(id) {
    build(id);
    if (!paper.open) { paper.showModal(); document.body.style.overflow = 'hidden'; }
    paper.focus({ preventScroll: true });
    paper.style.scrollBehavior = 'auto'; paper.scrollTop = 0; paper.style.scrollBehavior = '';
    spy();
  }
  document.querySelectorAll('.book').forEach(b => b.addEventListener('click', () => openBook(b.dataset.book)));
  paper.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'); if (o) openBook(o.dataset.open);
  });
  document.getElementById('paperClose').addEventListener('click', () => paper.close());
  paper.addEventListener('close', () => { document.body.style.overflow = ''; });


  /* ---------- gallery lightbox ---------- */
  const lb = document.getElementById('lightbox');
  let frames = [...document.querySelectorAll('.frame')];
  let gi = 0;
  const titleOf = (src) => decodeURIComponent(src.split('/').pop()).replace(/\.[^.]+$/, '').replace(/^\d+[\s._-]*/, '').replace(/[-_]+/g, ' ').trim().replace(/^./, c => c.toUpperCase());
  function showFrame(n) {
    gi = (n + frames.length) % frames.length;
    const f = frames[gi], src = f.querySelector('.art, img'), box = document.getElementById('lbArt');
    box.innerHTML = '';
    let node;
    if (src.tagName === 'IMG') { node = document.createElement('img'); node.src = src.currentSrc || src.src; node.alt = src.alt; box.appendChild(node); box.classList.add('real'); }
    else { box.classList.remove('real'); node = document.createElement('span'); node.className = 'art'; node.dataset.art = src.dataset.art; box.appendChild(node); paint(node, 'lb' + gi + '-' + (uid++)); }
    node.style.setProperty('--ar', f.style.getPropertyValue('--ar'));
    box.style.setProperty('--ar', f.style.getPropertyValue('--ar'));
    const t = src.tagName === 'IMG' ? titleOf(src.getAttribute('src')) : '';
    document.getElementById('lbCap').textContent = (t ? t + ' · ' : '') + (f.dataset.cat ? f.dataset.cat + ' · ' : '') + (gi + 1) + ' / ' + frames.length;
  }
  const openFrame = (n) => { showFrame(n); if (!lb.open) lb.showModal(); document.body.style.overflow = 'hidden'; };
  const bindFrames = () => frames.forEach((f, n) => f.querySelector('.fr').addEventListener('click', () => openFrame(n)));
  bindFrames();

  // Real pictures: every image in the /gallery folders replaces the sample paintings. Each sub-folder is a category.
  const wall = document.querySelector('.wall'), filterBar = document.getElementById('gFilter');
  // gallery.json is the live list from server.js; gallery-data.json is the file written by `npm run gallery` and works without a restart.
  const getList = (u) => fetch(u, { cache: 'no-store' }).then(r => (r.ok ? r.json() : [])).catch(() => []);
  if (wall) getList('gallery.json').then(r => (Array.isArray(r) && r.some(x => x && x.cat) ? r : getList('gallery-data.json').then(d => (Array.isArray(d) && d.length ? d : r)))).then((raw) => {
    if (!Array.isArray(raw) || !raw.length) return;
    const list = raw.map(x => (typeof x === 'string' ? { src: x, cat: '' } : x));
    wall.innerHTML = list.map((it, n) => {
      const t = titleOf(it.src) || 'Picture ' + (n + 1);
      return `<figure class="frame in" data-cat="${esc(it.cat)}"><button type="button" class="fr" aria-label="View larger: ${esc(t)}"><span class="mat"><img src="${encodeURI(it.src)}" alt="${esc(t)}" loading="lazy" decoding="async"></span></button><figcaption><b>${esc(t)}</b>${it.cat ? '<span>' + esc(it.cat) + '</span>' : ''}</figcaption></figure>`;
    }).join('');
    wall.classList.add('real');
    const all = [...wall.querySelectorAll('.frame')];
    frames = all;
    all.forEach(f => f.querySelector('.fr').addEventListener('click', () => openFrame(frames.indexOf(f))));

    // category chips: All + one per folder, in folder order
    const cats = [...new Set(list.map(i => i.cat).filter(Boolean))];
    if (filterBar && cats.length) {
      const chip = (c, n, on) => `<button type="button" class="chip${on ? ' on' : ''}" role="tab" aria-selected="${on}" data-c="${esc(c)}">${esc(c || 'All')}<i>${n}</i></button>`;
      filterBar.innerHTML = chip('', list.length, true) + cats.map(c => chip(c, list.filter(i => i.cat === c).length, false)).join('');
      filterBar.hidden = false;
      filterBar.addEventListener('click', (e) => {
        const b = e.target.closest('.chip'); if (!b) return;
        filterBar.querySelectorAll('.chip').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
        const c = b.dataset.c; let k = 0;
        all.forEach(f => {
          const show = !c || f.dataset.cat === c;
          f.hidden = !show;
          if (show) { f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; f.style.setProperty('--d', (k++ * 0.06).toFixed(2) + 's'); }
        });
        frames = all.filter(f => !f.hidden);
      });
    }
  }).catch(() => {});

  document.getElementById('lbPrev').addEventListener('click', () => showFrame(gi - 1));
  document.getElementById('lbNext').addEventListener('click', () => showFrame(gi + 1));
  document.getElementById('lbClose').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') showFrame(gi + 1); if (e.key === 'ArrowLeft') showFrame(gi - 1); });
  lb.addEventListener('close', () => { document.body.style.overflow = ''; });

  /* ---------- process: the painter walks the 3D path; blocks get built as she passes ---------- */
  const jr = document.getElementById('journey');
  if (jr) {
    const blks = [...jr.querySelectorAll('.blk')];
    const walker = document.getElementById('walker');
    const steps = [...jr.querySelectorAll('.jstep')];
    jr.classList.add('live');
    const pts = walker ? walker.dataset.pts.split(';').map(q => q.split(',').map(Number)) : [];
    const upd = () => {
      const r = jr.getBoundingClientRect();
      const p = reduce ? 1 : Math.max(0, Math.min(1, (innerHeight * .9 - r.top) / (innerHeight * .55)));
      blks.forEach((b, i) => b.classList.toggle('done', p > (i + .15) / 4.4));
      steps.forEach((st, i) => st.classList.toggle('on', p * 4 >= i - .05));
      if (pts.length) {
        const t = p * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), f = t - i;
        const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
        walker.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      }
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* ---------- experience: suitcases open and close on click (and open on hover) ---------- */
  const caseEls = [...document.querySelectorAll('.suit')];
  if (caseEls.length) {
    const openCase = (el) => caseEls.forEach(c => {
      const on = c === el;
      c.classList.toggle('open', on);
      c.querySelector('.lid').setAttribute('aria-expanded', on);
    });
    const closeCase = (el) => { el.classList.remove('open'); el.querySelector('.lid').setAttribute('aria-expanded', 'false'); };
    let hoverT;
    caseEls.forEach(c => {
      c.addEventListener('mouseenter', () => { if (!matchMedia('(hover:hover)').matches) return; clearTimeout(hoverT); hoverT = setTimeout(() => openCase(c), 140); });
      c.addEventListener('mouseleave', () => clearTimeout(hoverT));
      c.querySelector('.lid').addEventListener('click', () => { clearTimeout(hoverT); if (c.classList.contains('open')) closeCase(c); else openCase(c); });
    });
  }

  /* ---------- skills jar: tags drift away from the cursor and can be dragged around ---------- */
  const tagbox = document.getElementById('tagbox');
  if (tagbox && !reduce) {
    const tags = [...tagbox.querySelectorAll('.tag')];
    let S = [], px = -999, py = -999, inside = false, drag = null, vis = true, raf = 0, lastW = 0;
    const R = 86, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const draw = (s) => { s.el.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`; };
    const layout = () => {
      tagbox.classList.remove('live'); tagbox.style.height = ''; tags.forEach(t => { t.style.transform = ''; });
      const hgt = tagbox.offsetHeight; lastW = tagbox.offsetWidth;
      S = tags.map(el => ({ el, x: el.offsetLeft, y: el.offsetTop, hx: el.offsetLeft, hy: el.offsetTop, ox: el.offsetLeft, oy: el.offsetTop, vx: 0, vy: 0, w: el.offsetWidth, h: el.offsetHeight }));
      tagbox.style.height = hgt + 'px'; tagbox.classList.add('live'); S.forEach(draw);
    };
    const step = () => {
      let moving = false;
      const maxX0 = tagbox.clientWidth, maxY0 = tagbox.clientHeight;
      S.forEach((s) => {
        if (s === drag) return;
        let ax = (s.hx - s.x) * .06, ay = (s.hy - s.y) * .06;
        if (inside) {
          const dx = s.x + s.w / 2 - px, dy = s.y + s.h / 2 - py, d = Math.hypot(dx, dy) || 1;
          if (d < R) { const f = Math.pow(1 - d / R, 2) * 10; ax += dx / d * f; ay += dy / d * f; }
        }
        s.vx = (s.vx + ax) * .82; s.vy = (s.vy + ay) * .82;
        s.x = clamp(s.x + s.vx, 0, maxX0 - s.w); s.y = clamp(s.y + s.vy, 0, maxY0 - s.h);
        if (Math.abs(s.vx) > .03 || Math.abs(s.vy) > .03 || Math.abs(s.hx - s.x) > .4 || Math.abs(s.hy - s.y) > .4) moving = true;
        draw(s);
      });
      raf = (moving || inside || drag) && vis ? requestAnimationFrame(step) : 0;
    };
    const kick = () => { if (!raf && vis) raf = requestAnimationFrame(step); };
    const local = (e) => { const r = tagbox.getBoundingClientRect(); px = e.clientX - r.left - tagbox.clientLeft; py = e.clientY - r.top - tagbox.clientTop; };
    tagbox.addEventListener('pointerenter', (e) => { inside = true; local(e); kick(); });
    tagbox.addEventListener('pointerleave', () => { if (!drag) { inside = false; kick(); } });
    tagbox.addEventListener('pointermove', (e) => {
      local(e); inside = true;
      if (drag) {
        drag.s.x = clamp(px - drag.ox, 0, tagbox.clientWidth - drag.s.w); drag.s.y = clamp(py - drag.oy, 0, tagbox.clientHeight - drag.s.h);
        drag.s.vx = drag.s.vy = 0; draw(drag.s);
      }
      kick();
    });
    tags.forEach((el, i) => {
      el.addEventListener('pointerdown', (e) => {
        if (e.button) return; e.preventDefault(); local(e);
        const s = S[i]; drag = { s, ox: px - s.x, oy: py - s.y }; el.classList.add('drag'); el.setPointerCapture(e.pointerId); kick();
      });
      const drop = () => { if (!drag || drag.s.el !== el) return; el.classList.remove('drag'); drag = null; kick(); };   // let go and it springs back into place, so the jar never ends up messy
      el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop); el.addEventListener('lostpointercapture', drop);
    });
    if (window.IntersectionObserver) new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) kick(); }).observe(tagbox);
    layout();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    if (window.ResizeObserver) new ResizeObserver(() => { if (Math.abs(tagbox.offsetWidth - lastW) > 2 && !drag) layout(); }).observe(tagbox);
  }

  /* ---------- hero: a blank canvas to paint on ---------- */
  const cv = document.getElementById('paintCv');
  if (cv) {
    const ctx = cv.getContext('2d'), hint = document.getElementById('canvasHint'), stage = document.getElementById('stage');
    let colour = '#1c3aa9', dpr = 1, down = null, scale = 1;
    const size = () => {
      const keep = cv.width ? ctx.getImageData(0, 0, cv.width, cv.height) : null;
      const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (keep) ctx.putImageData(keep, 0, 0);
    };
    size(); addEventListener('resize', size);

    let br = [];
    const newBrush = () => { br = Array.from({ length: 15 }, (_, k) => ({ o: (k - 7) * 2.1 * scale + (Math.random() - .5) * 1.6 * scale, w: (1.8 + Math.random() * 2.8) * scale, a: .72 + Math.random() * .28 })); };
    const bristles = (x, y, px, py) => {
      const dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
      if (d < .5) return;
      const nx = -dy / d, ny = dx / d;
      ctx.lineCap = 'round'; ctx.strokeStyle = colour;
      br.forEach((b) => {
        ctx.globalAlpha = b.a; ctx.lineWidth = b.w;
        ctx.beginPath(); ctx.moveTo(px + nx * b.o, py + ny * b.o); ctx.lineTo(x + nx * b.o, y + ny * b.o); ctx.stroke();
      });
    };
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      e.preventDefault(); cv.setPointerCapture(e.pointerId);
      const [x, y] = pos(e); down = [x, y];
      hint.classList.add('gone'); stage.classList.add('painting');
      newBrush();
      ctx.globalAlpha = .9; ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, 6 * scale, 0, Math.PI * 2); ctx.fill();   // a dab
    });
    cv.addEventListener('pointermove', (e) => {
      if (!down) return;
      const [x, y] = pos(e);
      bristles(x, y, down[0], down[1]);
      down = [x, y];
    });
    const up = () => { down = null; stage.classList.remove('painting'); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

    document.querySelectorAll('.sw').forEach((b) => b.addEventListener('click', () => {
      colour = b.dataset.c; stage.style.setProperty('--brush', colour);
      document.querySelectorAll('.sw').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    }));
    document.querySelectorAll('.sz').forEach((b) => b.addEventListener('click', () => {
      scale = parseFloat(b.dataset.s);
      document.querySelectorAll('.sz').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    }));
    document.getElementById('clearCv').addEventListener('click', () => {
      ctx.clearRect(0, 0, cv.width / dpr, cv.height / dpr); hint.classList.remove('gone');
    });
    document.getElementById('saveCv').addEventListener('click', () => {
      const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height;
      const c2 = o.getContext('2d'); c2.fillStyle = '#f8f1e1'; c2.fillRect(0, 0, o.width, o.height); c2.drawImage(cv, 0, 0);
      o.toBlob((blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-painting.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
    });
  }

  /* ---------- shelves: drag a book to rearrange it within its own shelf ---------- */
  document.querySelectorAll('.shelf[data-shelf]').forEach((shelf) => {
    const key = 'shelf-order-' + shelf.dataset.shelf;
    const lean = shelf.querySelector('.lean');
    const list = () => [...shelf.querySelectorAll('.book')];
    const place = (b) => shelf.insertBefore(b, lean || null);

    // restore the saved order (new books not seen before go to the end)
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]'), bs = list();
      const ids = saved.filter(id => bs.some(b => b.dataset.book === id));
      bs.filter(b => !ids.includes(b.dataset.book)).forEach(b => ids.push(b.dataset.book));
      ids.forEach(id => place(bs.find(b => b.dataset.book === id)));
    } catch (e) { /* ignore */ }
    const save = () => { try { localStorage.setItem(key, JSON.stringify(list().map(b => b.dataset.book))); } catch (e) { /* ignore */ } };

    // move books around while the others slide into place
    const reorder = (fn) => {
      const bs = list(), before = new Map(bs.map(b => [b, b.getBoundingClientRect().left]));
      fn();
      bs.forEach((b) => {
        if (b.classList.contains('dragging')) return;
        const d = before.get(b) - b.getBoundingClientRect().left;
        if (!d) return;
        b.style.transition = 'none'; b.style.transform = `translateX(${d}px)`;
        b.offsetWidth; b.style.transition = ''; b.style.transform = '';
      });
    };

    let drag = null, suppress = false;
    shelf.addEventListener('click', (e) => { if (suppress) { e.stopImmediatePropagation(); e.preventDefault(); suppress = false; } }, true);

    // the slow idle slide must never make your own hover or drag feel laggy
    shelf.addEventListener('pointerenter', () => shelf.classList.remove('auto'));
    shelf.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.book');
      if (!b || e.button > 0) return;
      const st = { b, id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, timer: 0, grab: 0 };
      drag = st;
      const begin = () => {
        st.on = true; suppress = true;
        st.grab = e.clientX - (b.getBoundingClientRect().left);
        b.classList.add('dragging'); shelf.classList.add('sorting');
        try { shelf.setPointerCapture(st.id); } catch (err) { /* ignore */ }
      };
      if (e.pointerType === 'touch') st.timer = setTimeout(begin, 320); else st.begin = begin;
    });

    shelf.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.pointerType === 'mouse' && e.buttons === 0) { finish(); return; }
      const st = drag, b = st.b;
      if (!st.on) {
        const moved = Math.hypot(e.clientX - st.x0, e.clientY - st.y0);
        if (e.pointerType === 'touch') { if (moved > 10) { clearTimeout(st.timer); drag = null; } return; }
        if (moved < 6) return;
        st.begin();
      }
      e.preventDefault();
      const bs = list(), others = bs.filter(x => x !== b);
      const sr = shelf.getBoundingClientRect();
      const minL = Math.min(...bs.map(x => x.offsetLeft));
      const maxR = Math.max(...bs.map(x => x.offsetLeft + x.offsetWidth));
      let left = e.clientX - sr.left - st.grab;
      left = Math.max(minL, Math.min(maxR - b.offsetWidth, left));
      const centre = left + b.offsetWidth / 2;
      const target = others.filter(x => x.offsetLeft + x.offsetWidth / 2 < centre).length;
      if (bs.indexOf(b) !== target) reorder(() => { const ref = others[target]; shelf.insertBefore(b, ref || lean || null); });
      const tilt = Math.max(-7, Math.min(7, (e.clientX - (st.lx ?? e.clientX)) * .7)); st.lx = e.clientX;
      b.style.transform = `translateX(${(left - b.offsetLeft).toFixed(1)}px) translateY(-14px) rotate(${tilt.toFixed(1)}deg)`;
    });

    const finish = () => {
      const st = drag; if (!st) return;
      drag = null; clearTimeout(st.timer);
      if (!st.on) return;
      const b = st.b;
      try { shelf.releasePointerCapture(st.id); } catch (err) { /* ignore */ }
      b.classList.remove('dragging'); shelf.classList.remove('sorting');
      b.style.transform = '';          // glides into its slot
      save();
      setTimeout(() => { suppress = false; }, 0);
    };
    const end = (e) => { if (drag && e.pointerId === drag.id) finish(); };
    shelf.addEventListener('pointerup', end);
    shelf.addEventListener('pointercancel', end);
    shelf.addEventListener('lostpointercapture', end);
    addEventListener('pointerup', end);
    addEventListener('blur', finish);
    shelf.addEventListener('touchmove', (e) => { if (drag && drag.on) e.preventDefault(); }, { passive: false });

    // every so often two neighbours quietly swap places, so the shelf feels alive (never saved, never while you're using it)
    if (!reduce) {
      let seen = false;
      if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[0].isIntersecting; }).observe(shelf);
      const idle = () => !drag && seen && !document.hidden && !paper.open && !shelf.matches(':hover') && !shelf.contains(document.activeElement);
      const swap = () => {
        if (idle()) {
          const bs = list(), i = Math.floor(Math.random() * (bs.length - 1));
          shelf.classList.add('auto');
          reorder(() => shelf.insertBefore(bs[i + 1], bs[i]));
          setTimeout(() => shelf.classList.remove('auto'), 800);
        }
        setTimeout(swap, 5000);
      };
      setTimeout(swap, 5000);
    }

    // keyboard: Alt + arrow keys move the focused book
    shelf.addEventListener('keydown', (e) => {
      const b = e.target.closest('.book');
      if (!b || !e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      const bs = list(), i = bs.indexOf(b), j = i + (e.key === 'ArrowLeft' ? -1 : 1);
      if (j < 0 || j >= bs.length) return;
      reorder(() => { if (j < i) shelf.insertBefore(b, bs[j]); else shelf.insertBefore(b, bs[j].nextSibling && bs[j].nextSibling !== lean ? bs[j].nextSibling : (lean || null)); });
      b.focus(); save();
    });
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
