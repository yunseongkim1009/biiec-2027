(() => {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const ST = 'assets/mz/st/', root = document.documentElement;
  const motion = !!window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => innerWidth <= 820;
  if (motion) root.classList.add('motion');

  /* ---------- Menu ---------- */
  const hd = $('.hd'), mb = $('.hd-btn'); let last = 0;
  const menu = o => { hd.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; };
  mb.addEventListener('click', () => menu(!hd.classList.contains('open')));
  $$('.hd-nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - last) < 6) return;
    hd.classList.toggle('away', y > last && y > 200 && !hd.classList.contains('open'));
    last = y;
  }, { passive: true });

  /* ---------- Header clock: 09:00 to 17:45 as you scroll ---------- */
  const dc = $('.day-clock'), dn = $('.day-clock b'); let tick = 0;
  const clock = () => {
    tick = 0; const max = root.scrollHeight - innerHeight, p = Math.max(0, Math.min(1, max > 0 ? scrollY / max : 1)), end = p > .995, m = 540 + Math.round(525 * p / 5) * 5;
    dc.style.setProperty('--p', end ? 1 : p); dn.textContent = end ? 'done!' : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    dc.className = 'day-clock' + (end ? ' done' : m >= 690 && m < 810 ? ' hot' : '');
  };
  const ask = () => { if (!tick) tick = requestAnimationFrame(clock); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', clock); clock();

  /* ---------- First screen pieces ----------
     [picture, x, y, width, turn, depth]. x and y are % of the screen from its centre, width is vw.
     Deeper pieces fly further and grow more as you scroll. */
  const P = n => n.length === 1 || n === 'moon' ? 'assets/planets/' + n + '.webp' : ST + n + '.webp';
  const HERO = {
    pc: [['a', -43, -27, 18, -8, 1.5], ['e', 42, 30, 23, 6, 1.8], ['c', 38, -33, 11, 8, 1.2], ['file', -37.5, 24, 17, -9, 0], ['curve', -20, -36, 10.5, -7, 1.1], ['clock', 27, 36, 9.5, 10, 1.4],
      ['mic', 43, -3, 9, 6, 2.2], ['coin', 17, -35, 7, 10, 2], ['piggy', -22, 40, 9.5, -6, 1.6], ['hot', -42, 0, 10, -10, 2.3], ['deck', 3, 45, 10.5, 5, 1.2], ['bolt', -33.5, -15, 5.5, -12, 2.4], ['star', 36, -11, 5, 14, 2.5], ['solo', -1, -40.5, 7, -8, 2]],
    mo: [['a', -38, -39, 44, -8, 1.4], ['e', 40, 37, 50, 6, 1.8], ['c', 41, -33, 22, 8, 1.2], ['file', -28, 36, 36, -9, 0], ['curve', 8, -35, 22, 8, 1.1], ['clock', 9, 42, 19, 10, 1.4],
      ['coin', -12, -25, 13, 10, 2], ['hot', -37, -24, 21, -10, 2.3], ['mic', 42, 14, 13, 6, 2.2], ['bolt', 24, -24.5, 9, 12, 2.4], ['piggy', -2, 29, 16, -6, 1.6]]
  };
  const stage = $('.hero-stage'), box = $('.hero-pieces'); let pieces = [], mode = small();
  const build = () => {
    box.innerHTML = '';
    const tight = mode && innerHeight < 740 ? ['coin', 'bolt', 'hot', 'piggy', 'mic'] : []; // no room for these on short phones
    pieces = HERO[mode ? 'mo' : 'pc'].filter(p => !tight.includes(p[0])).map(([n, x, y, w, r, d]) => {
      const el = document.createElement('div'), img = new Image(); el.className = 'pc'; el.style.width = w + 'vw'; img.src = P(n); img.alt = ''; el.append(img); box.append(el);
      return { el, img, n, x, y, r, d };
    });
    if (!motion) pieces.forEach(p => { p.el.style.transform = `translate(${p.x}vw,${p.y}vh) rotate(${p.r}deg)`; });
  };
  build();

  /* ---------- Tapes ---------- */
  $$('.tape span').forEach((s, i) => { s.textContent = (i ? 'Register by Feb 19 · Case drops at 9:20 · Curveball at 11:30 · Decks due 13:30 · ' : 'Free entry · Grades 7–12 · Any school · Only 35 places · ').repeat(i ? 5 : 7); });

  /* ---------- Picture that follows the mouse over big lists ---------- */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const peek = $('.peek'), im = $('.peek img');
    $$('[data-peek]').forEach(a => {
      a.addEventListener('pointerenter', () => { im.src = P(a.dataset.peek); peek.classList.add('on'); });
      a.addEventListener('pointermove', e => { peek.style.transform = `translate(${Math.min(e.clientX + 110, innerWidth - 120)}px,${e.clientY - 70}px)`; });
      a.addEventListener('pointerleave', () => peek.classList.remove('on'));
    });
  }

  /* ---------- Times and countdown ---------- */
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const setTz = local => {
    const tz = local ? localTz : 'Asia/Seoul';
    $$('.sched time').forEach(t => {
      const d = new Date(t.dateTime), day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz }).format(d);
      t.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(d);
      if (day !== 'Sat 27 Feb') { const s = document.createElement('small'); s.textContent = day; t.append(s); }
    });
    $('#tz-kst').setAttribute('aria-pressed', !local); $('#tz-local').setAttribute('aria-pressed', local);
    $('#tz-name').textContent = local ? localTz.replace(/_/g, ' ') : 'Korea time (UTC+9)';
  };
  $('#tz-kst').addEventListener('click', () => setTz(false)); $('#tz-local').addEventListener('click', () => setTz(true));
  const drop = Date.UTC(2027, 1, 27, 0, 20), cd = $('.cd');
  const count = () => {
    const s = Math.floor((drop - Date.now()) / 1000);
    if (s <= 0) { cd.textContent = 'The case is out.'; return; }
    const v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; $$('b', cd).forEach((b, i) => { b.textContent = v[i] + 'dhms'[i]; }); setTimeout(count, 1000);
  };
  count();
  $('#copy').addEventListener('click', e => navigator.clipboard.writeText('yskim29@kis.ac').then(() => { e.target.textContent = 'Copied!'; setTimeout(() => { e.target.textContent = 'Copy email'; }, 1800); }, () => {}));

  /* ---------- Team pass maker ---------- */
  const INK = { '#F2B93B': '#0B111D', '#101D3D': '#FFFFFF', '#FFFFFF': '#0B111D', '#FF8A6B': '#0B111D', '#52D3B4': '#0B111D' };
  let color = '#F2B93B'; const items = [], card = $('#card'), cv = $('.cv'), lay = $('.stick'), msg = $('.msg'), name = $('#team');
  function paint(c, w, h) { // the pass itself, drawn the same way on the page and in the saved picture
    const u = w / 100, ink = INK[color], dark = color === '#101D3D', hi = dark ? '#F2B93B' : ink;
    const t = (s, x, y, z, f = ink, al = 'left', fam = '"Bagel Fat One"', wt = 400) => { c.font = `${wt} ${z * u}px ${fam}, sans-serif`; c.fillStyle = f; c.textAlign = al; c.fillText(s, x * u, y * u); };
    const m = (s, x, y, z, al, o = 1) => { c.globalAlpha = o; t(s, x, y, z, ink, al, 'Montserrat', 800); c.globalAlpha = 1; };
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    t('BIIEC', 7, 15, 13.5, hi); m('TEAM PASS', 93, 9.5, 3.6, 'right'); m('NO. 0227', 93, 14.4, 3.6, 'right', .75);
    const nm = (name.value.trim() || 'your team').slice(0, 18); let z = 19; c.font = `400 ${z * u}px "Bagel Fat One", sans-serif`; const nw = c.measureText(nm).width / u; if (nw > 86) z *= 86 / nw;
    m('TEAM', 7, 126 - 21, 3.6, 'left', .75); t(nm, 7, 119.5, z);
    c.strokeStyle = ink; c.lineWidth = .7 * u; c.setLineDash([2.6 * u, 2 * u]); c.beginPath(); c.moveTo(8 * u, h * .74); c.lineTo(92 * u, h * .74); c.stroke(); c.setLineDash([]);
    m('DATE', 7, 134, 3.6, 'left', .75); t('FEB 27', 7, 143.5, 9.6, hi); m('WHERE', 45, 134, 3.6, 'left', .75); t('Zoom', 45, 143.5, 9.6); m('FARE', 75, 134, 3.6, 'left', .75); t('Free', 75, 143.5, 9.6);
    c.fillStyle = ink; let x = 7; for (let i = 0; x < 92; i++) { const b = [1.1, .5, .8, 1.6, .5, .9][(i * 7 + i * i) % 6]; c.fillRect(x * u, 150 * u, b * u, 12 * u); x += b + .8; }
  }
  function redraw() { const w = Math.round(card.clientWidth * Math.min(2, devicePixelRatio || 1)), h = Math.round(w * 1.7); cv.width = w; cv.height = h; card.style.setProperty('--n', card.clientWidth * .05 + 'px'); card.style.setProperty('--c', color); paint(cv.getContext('2d'), w, h); }
  (() => {
    const MAX = 14, src = {}; let top = 1; $$('.tray button').forEach(b => { src[b.dataset.s] = $('img', b); });
    const put = o => { o.el.style.cssText = `left:${o.x}%;top:${o.y}%;width:${o.w}%;z-index:${o.z};transform:translate(-50%,-50%) rotate(${o.r}deg)`; };
    const pop = el => { if (motion && el.animate) el.animate([{ scale: 1.5 }, { scale: .86, offset: .45 }, { scale: 1.08, offset: .7 }, { scale: 1 }], { duration: 380, easing: 'ease-out' }); };
    const off = o => { items.splice(items.indexOf(o), 1); o.el.remove(); };
    const add = (k, x, y, w, r) => {
      if (items.length >= MAX) { msg.textContent = 'It’s full! Peel one off first.'; return; }
      const o = { k, x, y, w, r, z: ++top, el: new Image() }; o.el.src = src[k].src; o.el.alt = ''; o.el.draggable = false; lay.append(o.el); items.push(o); put(o); msg.textContent = '';
      let st = null;
      o.el.addEventListener('pointerdown', e => { e.preventDefault(); st = { x: e.clientX, y: e.clientY, ox: o.x, oy: o.y, mv: false }; o.el.setPointerCapture(e.pointerId); o.z = ++top; items.push(items.splice(items.indexOf(o), 1)[0]); put(o); });
      o.el.addEventListener('pointermove', e => {
        if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y; if (Math.hypot(dx, dy) > 5) st.mv = true; if (!st.mv) return;
        const a = -5 * Math.PI / 180; /* the pass is tilted 5 degrees */ o.x = st.ox + (dx * Math.cos(a) - dy * Math.sin(a)) / card.offsetWidth * 100; o.y = st.oy + (dx * Math.sin(a) + dy * Math.cos(a)) / card.offsetHeight * 100; put(o);
      });
      o.el.addEventListener('pointerup', () => { if (!st) return; const mv = st.mv; st = null; if (!mv) { o.r += 24; put(o); } else if (o.x < 0 || o.x > 100 || o.y < 0 || o.y > 100) { off(o); return; } pop(o.el); });
      o.el.addEventListener('pointercancel', () => { st = null; }); pop(o.el);
    };
    const spots = [[50, 34], [22, 22], [78, 24], [24, 48], [77, 47], [50, 17], [50, 52], [85, 64]];
    const free = () => spots.find(p => !items.some(o => Math.hypot(o.x - p[0], (o.y - p[1]) * 1.7) < 20)) || [15 + Math.random() * 70, 15 + Math.random() * 42];
    const clear = () => items.slice().forEach(off);
    $$('.tray button').forEach(b => b.addEventListener('click', () => { const p = free(), f = !items.length; add(b.dataset.s, p[0], p[1], f ? 52 : 32, f ? -6 : Math.random() * 40 - 20); }));
    const cols = $$('.cols button'); cols.forEach(b => b.addEventListener('click', () => { color = b.dataset.c; cols.forEach(o => o.setAttribute('aria-pressed', o === b)); redraw(); }));
    name.addEventListener('input', redraw); addEventListener('resize', redraw);
    $('#deco-clear').addEventListener('click', () => { clear(); msg.textContent = ''; });
    $('#deco-rand').addEventListener('click', () => {
      clear(); const ks = Object.keys(src).sort(() => Math.random() - .5), n = 3 + Math.floor(Math.random() * 3);
      ks.slice(0, n).forEach((k, i) => add(k, spots[i][0] + Math.random() * 6 - 3, spots[i][1] + Math.random() * 4 - 2, i ? 28 + Math.random() * 9 : 50, Math.random() * 44 - 22)); cols[Math.floor(Math.random() * cols.length)].click();
    });
    /* 1080 x 1920 picture for a story. It's made on this device; nothing is uploaded. */
    $('#deco-save').addEventListener('click', () => {
      const out = document.createElement('canvas'), c = out.getContext('2d'), W = 1080, H = 1920, w = 800, h = 1360, q = document.createElement('canvas'); out.width = W; out.height = H; q.width = w; q.height = h;
      const g = q.getContext('2d'); g.beginPath(); g.roundRect(0, 0, w, h, 62); g.clip(); paint(g, w, h);
      items.forEach(o => { const iw = w * o.w / 100, ih = iw * o.el.naturalHeight / o.el.naturalWidth; g.save(); g.translate(w * o.x / 100, h * o.y / 100); g.rotate(o.r * Math.PI / 180); g.drawImage(o.el, -iw / 2, -ih / 2, iw, ih); g.restore(); });
      g.globalCompositeOperation = 'destination-out'; for (const x of [0, w]) { g.beginPath(); g.arc(x, h * .74, 40, 0, 7); g.fill(); }
      c.fillStyle = '#CBA4FF'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, 850); c.rotate(5 * Math.PI / 180); c.drawImage(q, -w / 2, -h / 2); c.restore();
      c.fillStyle = '#0B111D'; c.textAlign = 'center'; c.font = '84px "Bagel Fat One", sans-serif'; c.fillText('we’re in. are you?', W / 2, 1712); c.font = '800 38px Montserrat, sans-serif'; c.fillText('biiec-2027.vercel.app', W / 2, 1782);
      out.toBlob(bl => {
        const f = window.File ? new File([bl], 'biiec-team-pass.png', { type: 'image/png' }) : null;
        const dl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'biiec-team-pass.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); msg.textContent = 'Saved! Now put it on your story.'; };
        if (f && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') dl(); }); else dl();
      }, 'image/png');
    });
    add('coin', 50, 34, 50, -6); add('bolt', 80, 20, 25, 14); add('curve', 23, 51, 32, -12);
    redraw(); if (document.fonts) Promise.all([document.fonts.load('40px "Bagel Fat One"'), document.fonts.load('800 20px Montserrat')]).then(redraw);
  })();

  if (!motion) return;
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  const vw = n => innerWidth * n / 100, vh = n => stage.clientHeight * n / 100, lerp = (a, b, t) => a + (b - a) * t, clamp = v => Math.max(0, Math.min(1, v));

  /* A wobble that builds up, then snaps */
  const shake = (el, dur, amp) => {
    const o = { t: 0 }, R = gsap.quickSetter(el, 'rotation', 'deg'), X = gsap.quickSetter(el, 'x', 'px');
    return gsap.timeline().to(o, { t: 1, duration: dur, ease: 'none', onUpdate() { const t = o.t, a = t * t * (1 - t ** 14), w = dur * (7 * t + 3 * t * t) * Math.PI * 2; R(Math.sin(w) * amp * a); X(Math.sin(w * .5 + 1) * amp * .9 * a); } }, 0)
      .to(el, { scaleX: 1.07, scaleY: .88, transformOrigin: '50% 100%', duration: dur * .3, ease: 'power2.inOut' }, dur * .7).to(el, { scaleX: 1, scaleY: 1, duration: .7, ease: 'elastic.out(1.1,.4)' }, dur);
  };
  const burst = (x, y, n) => {
    const src = $$('.tray img');
    for (let i = 0; i < n; i++) {
      const im = src[Math.floor(Math.random() * src.length)].cloneNode(), a = i / n * 6.28 + Math.random(), d = 110 + Math.random() * 130; im.alt = ''; im.className = 'pop'; document.body.append(im);
      gsap.set(im, { x: x - 37, y: y - 37, scale: .2 }); gsap.to(im, { x: '+=' + Math.cos(a) * d, duration: 1.2, ease: 'power1.out' }); gsap.to(im, { rotation: Math.random() * 300 - 150, scale: 1, duration: 1.2, ease: 'power2.out' });
      gsap.timeline({ onComplete: () => im.remove() }).to(im, { y: '+=' + (Math.sin(a) * d * .7 - 90), duration: .4, ease: 'power2.out' }).to(im, { y: '+=' + (innerHeight + 200), duration: .8, ease: 'power2.in' });
    }
  };
  $$('.hero-stage, .reg, .prizes').forEach(z => z.addEventListener('click', e => { if (!e.target.closest('a,button')) burst(e.clientX, e.clientY, 7); }));

  /* ---------- 1. Burst, then fly past you as you scroll ---------- */
  const S = { b: 0, o: 0 }, mouse = { x: 0, y: 0, tx: 0, ty: 0 }, pin = gsap.parseEase('power2.in'), pio = gsap.parseEase('power2.inOut'); let on = true, bs = 1;
  const fit = () => $('.u-file img').offsetWidth / pieces.find(p => p.n === 'file').el.offsetWidth; // the file must match the one in the next scene
  gsap.ticker.add(() => {
    if (!on) return; mouse.x += (mouse.tx - mouse.x) * .07; mouse.y += (mouse.ty - mouse.y) * .07; const { b, o } = S;
    pieces.forEach((p, i) => {
      let x, y, s, r; const me = p.n === 'file';
      if (me) { const k = pio(clamp((o - .3) / .7)); x = lerp(vw(p.x) * b, 0, k); y = lerp(vh(p.y) * b, 0, k); r = lerp(p.r * b, 0, k); s = lerp(lerp(bs * .9, 1, b), bs, k); }
      else { const e = pin(clamp(o * 1.25)), f = 1 + e * (1.4 + p.d * 1.5); x = vw(p.x) * b * f; y = vh(p.y) * b * f + e * vh(p.y > 0 ? 25 : -25); s = lerp(.25, 1, b) * (1 + e * p.d * .9); r = p.r * b + (1 - b) * (i % 2 ? 90 : -90) + e * (i % 2 ? 50 : -50) * p.d; }
      const m = (me ? .6 : p.d) * (1 - o) * 11; p.el.style.transform = `translate3d(${x - mouse.x * m}px,${y - mouse.y * m}px,0) rotate(${r}deg) scale(${s})`; p.el.style.zIndex = me ? 5 : i % 4;
    });
  });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  const copy = $('.hero-copy'); gsap.set(copy, { autoAlpha: 0, scale: .82 });
  const intro = () => {
    bs = fit(); if (scrollY > 80) { S.b = 1; gsap.set(copy, { autoAlpha: 1, scale: 1 }); return; }
    const n = $('.pct-n'), c = { v: 24 };
    gsap.timeline().add(shake(pieces.find(p => p.n === 'file').img, .8, 7), 0).to(S, { b: 1, duration: 1.15, ease: 'expo.out' }, .8).to(copy, { autoAlpha: 1, scale: 1, duration: .6, ease: 'back.out(1.6)' }, .85)
      .to(c, { v: 4, duration: .9, ease: 'power2.out', onUpdate() { n.textContent = Math.round(c.v); } }, .88).fromTo('.pct', { scaleX: 1.16, scaleY: .82, rotation: 5 }, { scaleX: 1, scaleY: 1, rotation: -4, duration: 1, ease: 'elastic.out(1.2,.32)' }, 1.7);
  };
  Promise.race([Promise.all(pieces.map(p => p.img.decode().catch(() => {})).concat(document.fonts ? document.fonts.ready : [])), new Promise(r => setTimeout(r, 1500))]).then(intro);
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: .4, onToggle: s => { on = s.isActive || s.progress < 1; } } })
    .to(S, { o: 1, duration: 1, ease: 'none' }, 0).fromTo('.hero-copy > *', { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.25, duration: .3, ease: 'power1.in' }, .12).to(stage, { backgroundColor: '#F2B93B', duration: .35, ease: 'none' }, .55);

  /* ---------- 2. Open the case file ---------- */
  const ub = $('.unbox'), ui = $('.u-file img'); let us = null;
  ScrollTrigger.create({ trigger: ub, start: 'top top', end: 'max', onToggle: s => ub.classList.toggle('on', s.isActive) });
  ScrollTrigger.create({ trigger: ub, start: 'top top', onEnter() { if (us) us.kill(); gsap.set(ui, { x: 0, rotation: 0, scale: 1 }); us = shake(ui, .7, 5); } });
  const open = Q => {
    const at = q => ({ x: () => vw(q[0]), y: () => vh(q[1]), rotation: q[2], scale: q[3] || 1, duration: 1 });
    gsap.set('.unbox-art .u', { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, transformOrigin: '50% 50%' }); gsap.set('.u-brief,.u-sheet', { scale: .5 }); gsap.set('.u-file', { zIndex: 3 });
    gsap.set('.unbox-copy > *', { autoAlpha: 0, y: 40 }); gsap.set('.unbox .cap', { autoAlpha: 0 }); gsap.set('.u-bolt', { x: () => vw(Q.bolt[0] + 12), y: () => vh(-90), rotation: -70 });
    gsap.timeline({ defaults: { ease: 'power3.inOut' }, scrollTrigger: { trigger: ub, start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true } })
      .to('.u-file', at(Q.file), .25).to('.u-brief', at(Q.brief), .25).to('.u-sheet', at(Q.sheet), .33).to('.unbox-copy > *', { autoAlpha: 1, y: 0, stagger: .06, duration: .4, ease: 'power2.out' }, .85)
      .to('.u-brief .cap, .u-sheet .cap', { autoAlpha: 1, stagger: .12, duration: .2, ease: 'none' }, 1.25).to('.u-bolt', { ...at(Q.bolt), duration: .5, ease: 'back.out(1.4)' }, 1.5)
      .to('.u-brief img', { rotation: -7, duration: .12, yoyo: true, repeat: 1, ease: 'none' }, 1.82).to('.u-sheet img', { rotation: 7, duration: .12, yoyo: true, repeat: 1, ease: 'none' }, 1.84).to('.u-bolt .cap', { autoAlpha: 1, duration: .15, ease: 'none' }, 1.95).to({}, { duration: .5 });
  };
  const mm = gsap.matchMedia();
  mm.add('(min-width:821px)', () => open({ brief: [4, 5, -5], sheet: [21, 9, 4], file: [36, -3, 8], bolt: [6, -31, -8] }));
  mm.add('(max-width:820px)', () => open({ brief: [-25, -19, -5], sheet: [24, -16, 4], file: [30, -36, 8], bolt: [-36, -36, -6] }));

  /* ---------- Chat, tapes, bars, badges, art ---------- */
  gsap.from('.chat li', { scale: 0, autoAlpha: 0, transformOrigin: (i, el) => el.classList.contains('me') ? '100% 100%' : '0% 100%', duration: .4, stagger: .38, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.chat', start: 'top 72%' } });
  $$('.tape span').forEach((s, i) => gsap.fromTo(s, { xPercent: i ? -32 : 0 }, { xPercent: i ? 0 : -32, ease: 'none', scrollTrigger: { trigger: '.tape', start: 'top bottom', end: 'bottom top', scrub: .3 } }));
  gsap.from('.bars div', { scaleX: 0, duration: .9, stagger: .1, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: '.bars', start: 'top 80%' } });
  gsap.from('.pods img', { scale: 0, rotation: () => Math.random() * 120 - 60, duration: .8, stagger: .09, ease: 'back.out(1.8)', clearProps: 'transform', scrollTrigger: { trigger: '.pods', start: 'top 82%' } });
  $$('.reg-art img').forEach((el, i) => { const a = i * 2.4, r = innerWidth * (.22 + (i % 4) * .07); gsap.fromTo(el, { xPercent: -50, yPercent: -50, x: Math.cos(a) * r, y: Math.sin(a) * r, rotation: (i % 2 ? 1 : -1) * (35 + i * 5) }, { x: 0, y: 0, rotation: +el.dataset.r || 0, ease: 'power2.out', scrollTrigger: { trigger: '.reg', start: 'top 80%', end: () => small() ? 'bottom bottom' : 'top 15%', scrub: .5 } }); });

  /* ---------- 3. Rooms: burst, bump into each other, can be thrown ---------- */
  (() => {
    const sec = $('.rooms'), els = $$('.field > *'), txt = $('.rooms h2'), act = $('.rooms .act'); let Z = {}, W, H, run = false, seen = false, grab = null;
    const T = els.map(el => ({ el, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, rad: 50 }));
    const size = () => {
      W = sec.clientWidth; H = sec.clientHeight; const s = sec.getBoundingClientRect(), a = txt.getBoundingClientRect(), b = act.getBoundingClientRect(); Z = { x: W / 2, y: (a.top + b.bottom) / 2 - s.top, w: a.width / 2, h: (b.bottom - a.top) / 2 };
      T.forEach(t => { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight || t.w; t.rad = (t.w + t.h) / 4 * .98; t.x = Math.min(Math.max(t.x, t.rad), W - t.rad); t.y = Math.min(Math.max(t.y, t.rad), H - t.rad); });
    };
    const boom = () => { size(); T.forEach((t, i) => { const a = i / T.length * Math.PI * 2 + .35 + (Math.random() - .5) * .3, v = Math.hypot(W * Math.cos(a), H * Math.sin(a)) * (1.5 + Math.random() * .35); t.x = W / 2 + Math.cos(a) * 20; t.y = H / 2 + Math.sin(a) * 20; t.vx = Math.cos(a) * v; t.vy = Math.sin(a) * v; t.va = (Math.random() - .5) * 420; t.free = .35; }); };
    gsap.ticker.add((time, ms) => {
      if (!run || !seen) return; const dt = Math.min(ms / 1000, .033);
      T.forEach(t => {
        if (t.free > 0) t.free -= dt; const held = grab && grab.t === t;
        if (held) { t.vx = (grab.x - t.x) / dt * .35; t.vy = (grab.y - t.y) / dt * .35; t.x += (grab.x - t.x) * .35; t.y += (grab.y - t.y) * .35; t.va *= .9; }
        else { t.x += t.vx * dt; t.y += t.vy * dt; const f = Math.exp(-3.1 * dt); t.vx *= f; t.vy *= f; t.va = t.va * Math.exp(-2.6 * dt) - t.a * 1.4 * dt; }
        if (!(t.free > 0) && !held) { const ox = Z.w + t.rad - Math.abs(t.x - Z.x), oy = Z.h + t.rad - Math.abs(t.y - Z.y); if (ox > 0 && oy > 0) { if (W > 820 && ox < oy) t.vx += (t.x < Z.x ? -1 : 1) * 1500 * dt; else t.vy += (t.y < Z.y ? -1 : 1) * 1500 * dt; } }
        t.a += t.va * dt;
        if (t.x < t.rad) { t.x = t.rad; t.vx = Math.abs(t.vx) * .6; } if (t.x > W - t.rad) { t.x = W - t.rad; t.vx = -Math.abs(t.vx) * .6; } if (t.y < t.rad) { t.y = t.rad; t.vy = Math.abs(t.vy) * .6; } if (t.y > H - t.rad) { t.y = H - t.rad; t.vy = -Math.abs(t.vy) * .6; }
      });
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
        const p = T[i], q = T[j]; if (p.free > 0 || q.free > 0) continue; let dx = q.x - p.x, dy = q.y - p.y; const d = Math.hypot(dx, dy) || 1, o = p.rad + q.rad - d; if (o <= 0) continue;
        dx /= d; dy /= d; p.x -= dx * o / 2; p.y -= dy * o / 2; q.x += dx * o / 2; q.y += dy * o / 2; const rv = (q.vx - p.vx) * dx + (q.vy - p.vy) * dy;
        if (rv < 0) { const im = -rv * .85; p.vx -= dx * im; p.vy -= dy * im; q.vx += dx * im; q.vy += dy * im; p.va -= im * .2; q.va += im * .2; }
      }
      T.forEach(t => { t.el.style.transform = `translate3d(${t.x - t.w / 2}px,${t.y - t.h / 2}px,0) rotate(${t.a}deg)`; });
    });
    T.forEach(t => {
      const pos = e => { const r = sec.getBoundingClientRect(); return { t, x: e.clientX - r.left, y: e.clientY - r.top }; };
      t.el.addEventListener('pointerdown', e => { grab = pos(e); t.el.setPointerCapture(e.pointerId); T.forEach(o => { o.el.style.zIndex = o === t ? 2 : 1; }); }); t.el.addEventListener('pointermove', e => { if (grab && grab.t === t) grab = pos(e); });
      for (const n of ['pointerup', 'pointercancel']) t.el.addEventListener(n, () => { grab = null; });
    });
    $('#boom').addEventListener('click', boom); gsap.set(els, { autoAlpha: 0 });
    new IntersectionObserver(en => en.forEach(e => { run = e.isIntersecting; if (e.intersectionRatio > .4 && !seen) { seen = true; gsap.set(els, { autoAlpha: 1 }); boom(); } }), { threshold: [0, .25, .5] }).observe(sec);
    addEventListener('resize', size);
  })();

  let w0 = innerWidth;
  addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; if (mode !== small()) { mode = small(); build(); } bs = fit(); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
})();
