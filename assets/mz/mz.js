(() => {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], root = document.documentElement;
  const motion = !!window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches, small = () => innerWidth <= 820;
  const clamp = v => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t, span = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t * t * (3 - 2 * t);
  if (motion) root.classList.add('motion');

  /* ---------- Menu ---------- */
  const hd = $('.hd'), mb = $('.hd-btn'); let last = 0;
  const menu = o => { hd.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; };
  mb.addEventListener('click', () => menu(!hd.classList.contains('open')));
  $$('.hd-nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - last) < 6) return; hd.classList.toggle('away', y > last && y > 200 && !hd.classList.contains('open')); last = y; }, { passive: true });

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
  $('#copy').addEventListener('click', e => navigator.clipboard.writeText('yskim29@kis.ac').then(() => { e.target.textContent = 'Copied'; setTimeout(() => { e.target.textContent = 'Copy email'; }, 1800); }, () => {}));

  /* ---------- The four-hour line. Each pair is [share of the time from 9:20 to 13:30, height] ---------- */
  const KEY = [[0, .1], [.06, .13], [.2, .3], [.28, .27], [.4, .5], [.46, .52], [.515, .64], [.535, .5], [.56, .2], [.6, .13], [.67, .22], [.74, .4], [.79, .43], [.88, .68], [.93, .74], [1, .93]];
  const high = t => { const i = Math.max(1, KEY.findIndex(k => k[0] >= t)), a = KEY[i - 1], b = KEY[i]; return lerp(a[1], b[1], ease((t - a[0]) / (b[0] - a[0]))) + Math.sin(t * 90) * .008 + Math.sin(t * 211) * .005; };
  const pts = Array.from({ length: 321 }, (_, i) => [i / 320, high(i / 320)]), line = pts.map(([x, y]) => (x * 1000).toFixed(1) + ' ' + ((1 - y) * 500).toFixed(1)).join('L');
  $('.chart .ln').setAttribute('d', 'M' + line); $('.chart .ar').setAttribute('d', 'M0 500L' + line + 'L1000 500Z');

  /* ---------- Team pass ---------- */
  const card = $('#card'), cv = $('#card canvas'), team = $('#team'), school = $('#school'), msg = $('.msg'), GOLD = '#F2B93B';
  const world = () => $('.pick input:checked');
  function paint(c, w) { // drawn the same way on the page and in the saved picture
    const u = w / 100, h = w * 1.7, im = world().nextElementSibling;
    const t = (s, x, y, z, f = '#fff', al = 'left', wt = 900, max = 86) => { c.font = `${wt} ${z * u}px Montserrat, sans-serif`; const n = c.measureText(s).width / u; if (n > max) c.font = `${wt} ${z * u * max / n}px Montserrat, sans-serif`; c.fillStyle = f; c.textAlign = al; c.fillText(s, x * u, y * u); };
    c.save(); c.beginPath(); c.roundRect(0, 0, w, h, 6 * u); for (const x of [0, w]) { c.moveTo(x + 4.5 * u, 124 * u); c.arc(x, 124 * u, 4.5 * u, 0, 7); } c.clip('evenodd');
    c.fillStyle = '#0E1730'; c.fillRect(0, 0, w, h);
    const g = c.createRadialGradient(70 * u, 42 * u, 10 * u, 70 * u, 42 * u, 75 * u); g.addColorStop(0, '#33456F'); g.addColorStop(1, '#0E1730'); c.fillStyle = g; c.fillRect(0, 0, w, 124 * u);
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = .4 * u; for (const r of [44, 58, 72]) { c.beginPath(); c.arc(66 * u, 48 * u, r * u, 0, 7); c.stroke(); }
    if (im.complete && im.naturalWidth) c.drawImage(im, 31 * u, 13 * u, 70 * u, 70 * u);
    t('BIIEC', 7, 14.5, 11, GOLD); t('2027', 7, 22.5, 7);
    t((team.value.trim() || 'Your team').slice(0, 24), 7, 104, 14); t((school.value.trim() || 'Your school').slice(0, 36), 7, 113, 5, '#C4CDE2', 'left', 700);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .6 * u; c.setLineDash([2.2 * u, 2 * u]); c.beginPath(); c.moveTo(8 * u, 124 * u); c.lineTo(92 * u, 124 * u); c.stroke(); c.setLineDash([]);
    t('Date', 7, 135, 4, '#C4CDE2', 'left', 600); t('Feb 27', 7, 144, 8.6, GOLD); t('Where', 50, 135, 4, '#C4CDE2', 'left', 600); t('Zoom', 50, 144, 8.6);
    t('Case opens', 7, 154, 4, '#C4CDE2', 'left', 600); t('9:20 KST', 7, 163, 8.6); t('Entry', 50, 154, 4, '#C4CDE2', 'left', 600); t('Free', 50, 163, 8.6); c.restore();
  }
  const draw = () => { const w = Math.round(card.clientWidth * Math.min(2, devicePixelRatio || 1)); if (!w) return; cv.width = w; cv.height = Math.round(w * 1.7); paint(cv.getContext('2d'), w); };
  [team, school].forEach(i => i.addEventListener('input', draw)); addEventListener('resize', draw);
  $$('.pick input').forEach(i => { i.addEventListener('change', () => { draw(); if (motion) gsap.fromTo(card, { rotationY: -70 }, { rotationY: 0, duration: .9, ease: 'power3.out' }); }); i.nextElementSibling.addEventListener('load', draw); });
  draw(); if (document.fonts) Promise.all([600, 700, 900].map(w => document.fonts.load(w + ' 20px Montserrat'))).then(draw);
  $('#save').addEventListener('click', () => { // a 1080 x 1920 story picture, made on this device; nothing is uploaded
    const o = document.createElement('canvas'), c = o.getContext('2d'), q = document.createElement('canvas'); o.width = 1080; o.height = 1920; q.width = 820; q.height = 1394; paint(q.getContext('2d'), 820);
    c.fillStyle = GOLD; c.fillRect(0, 0, 1080, 1920); c.drawImage(q, 130, 190); c.fillStyle = '#0B111D'; c.textAlign = 'center'; c.font = '900 64px Montserrat, sans-serif'; c.fillText('We’re in. Are you?', 540, 1704); c.font = '700 36px Montserrat, sans-serif'; c.fillText('biiec-2027.vercel.app', 540, 1768);
    o.toBlob(b => {
      const f = window.File ? new File([b], 'biiec-team-pass.png', { type: 'image/png' }) : null;
      const dl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'biiec-team-pass.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); msg.textContent = 'Saved.'; };
      if (f && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') dl(); }); else dl();
    }, 'image/png');
  });

  /* ---------- First-screen planets: [x, y from the centre in % of the screen, size in vw, depth] ---------- */
  const SKY = { pc: { a: [33, -14, 21, 1.5], b: [14, -30, 7, .8], c: [45, 24, 12, 2.1], d: [20, 17, 9, 1.1], e: [5, 34, 5, .6] }, mo: { a: [30, -27, 40, 1.5], b: [-27, -33, 15, .8], c: [5, -18, 11, 2.1], d: [-38, -20, 20, 1.1], e: [-5, -34, 8, .6] } };
  const sky = $$('.sky .planet').map(el => ({ el, n: el.dataset.room.toLowerCase() }));
  const place = () => sky.forEach(p => { const v = SKY[small() ? 'mo' : 'pc'][p.n]; Object.assign(p, { x: v[0], y: v[1], d: v[3] }); p.el.style.width = v[2] + 'vw'; if (!motion) p.el.style.transform = `translate(-50%,-50%) translate(${p.x}vw,${p.y}vh)`; });
  place(); addEventListener('resize', place);
  if (!motion) return;

  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  const pinned = (sel, fn, scrub = .4) => { const s = { p: 0 }; gsap.to(s, { p: 1, ease: 'none', onUpdate: () => fn(s.p), scrollTrigger: { trigger: sel, start: 'top top', end: 'bottom bottom', scrub, onRefresh: () => fn(s.p) } }); };
  const on = (els, i) => els.forEach((e, k) => e.classList.toggle('on', k === i));

  /* ---------- 1. B I I E C unfolds into the full name, then you fly past the planets ---------- */
  const S = { b: 0, o: 0 }, m = { x: 0, y: 0, tx: 0, ty: 0 }; let hero = true;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { m.tx = e.clientX / innerWidth * 2 - 1; m.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  gsap.ticker.add(time => {
    if (!hero) return; m.x += (m.tx - m.x) * .06; m.y += (m.ty - m.y) * .06; const W = innerWidth / 100, H = innerHeight / 100, o = S.o * S.o;
    sky.forEach((p, i) => { const f = (1 + o * p.d * 3.2) * lerp(.15, 1, S.b), fl = Math.sin(time * .5 + i * 1.9) * 7;
      p.el.style.transform = `translate(-50%,-50%) translate3d(${p.x * W * f - m.x * p.d * 13}px,${p.y * H * f - m.y * p.d * 13 + fl}px,0) scale(${lerp(.1, 1, S.b) * (1 + o * p.d * 1.5)})`; });
  });
  const ini = $$('.name i'), rest = $$('.name em'), info = $('.hero-info');
  gsap.set(info, { autoAlpha: 0 }); gsap.set(rest, { clipPath: 'inset(-10% 100% -10% 0%)' });
  const intro = () => {
    if (scrollY > 80) { S.b = 1; gsap.set(rest, { clipPath: 'inset(-10% 0% -10% 0%)' }); gsap.set(info, { autoAlpha: 1 }); return; }
    const n = $('.name').getBoundingClientRect(), z = parseFloat(getComputedStyle($('.n1')).fontSize); let x = 0;
    const from = ini.map(el => { const r = el.getBoundingClientRect(), k = z / parseFloat(getComputedStyle(el).fontSize), v = { x: n.left + x - r.left, y: n.top + n.height / 2 - (r.top + r.height / 2), scale: k }; x += r.width * k * .98; return v; });
    const tl = gsap.timeline(); ini.forEach((el, i) => { gsap.set(el, { ...from[i], transformOrigin: '0 50%' }); tl.from(el, { autoAlpha: 0, yPercent: 50, duration: .4, ease: 'power3.out' }, i * .07).to(el, { x: 0, y: 0, scale: 1, duration: .8, ease: 'power4.inOut' }, .8 + i * .05); });
    tl.to(rest, { clipPath: 'inset(-10% 0% -10% 0%)', duration: .7, stagger: .07, ease: 'power3.out' }, 1.4).to(S, { b: 1, duration: 1.7, ease: 'expo.out' }, 1.05).fromTo(info, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power2.out' }, 1.75);
  };
  Promise.race([document.fonts ? document.fonts.load('900 40px Montserrat') : 0, new Promise(r => setTimeout(r, 1500))]).then(intro);
  const hc = $('.hero-copy'), veil = $('.hero .veil');
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onToggle: s => { hero = s.isActive || scrollY < 10; } });
  pinned('.hero', p => { S.o = p; hc.style.opacity = 1 - span(p, .25, .6); hc.style.transform = `translateX(${-p * 14}vw) scale(${1 - p * .1})`; hc.style.visibility = p > .6 ? 'hidden' : ''; veil.style.transform = `scale(${ease(span(p, .5, 1)) * 1.02})`; });

  /* ---------- 2. Four hours: the line climbs, the curveball hits, you recover ---------- */
  const four = $('.four .pin'), clip = $('#draw rect'), dot = $('.head-dot'), now = $('.now'), fs = $$('.four .steps li'), tk = $$('.ticks span'), chart = $('.chart'); let hit = false;
  pinned('.four', p => {
    const t = span(p, .02, .86), w = chart.clientWidth, h = chart.clientHeight, min = Math.round(560 + 250 * t); clip.setAttribute('width', t * 1000);
    dot.style.transform = `translate(${Math.min(w - 20, t * w)}px,${(1 - high(t)) * h}px)`; now.textContent = Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0');
    on(fs, t < .06 ? 0 : t < .52 ? 1 : t < .985 ? 2 : 3); tk.forEach((e, i) => e.classList.toggle('on', t >= [0, .68, .985][i]));
    const h2 = t >= .52; if (h2 && !hit && p < .8) { gsap.fromTo('.hit', { opacity: .85 }, { opacity: 0, duration: .45 }); gsap.fromTo(four, { x: -14 }, { x: 0, duration: .6, ease: 'elastic.out(1.4,.18)', clearProps: 'transform' }); } hit = h2;
  }, .3);

  /* ---------- 4. 35 teams circle five rooms; one from each goes to the final ---------- */
  const ring = $('.ring'), rooms = $$('.ring .planet:not([data-room=final])'), fin = $('.ring [data-room=final]'), tm = $('.tm'), os = $$('.orbit .steps li'), g = tm.getContext('2d'); let op = 0, seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe($('.orbit'));
  pinned('.orbit', p => { op = p; on(os, p < .3 ? 0 : p < .66 ? 1 : 2); });
  gsap.ticker.add(time => {
    if (!seen) return; const W = ring.clientWidth, H = ring.clientHeight, sm = small(), dp = Math.min(2, devicePixelRatio || 1); if (tm.width !== Math.round(W * dp)|| tm.height !== Math.round(H * dp)) { tm.width = Math.round(W * dp); tm.height = Math.round(H * dp); }
    g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, W, H);
    const cx = sm ? W / 2 : W * .715, cy = sm ? H * .33 : H * .52, rx = sm ? W * .37 : Math.min(W * .21, H * .44), ry = sm ? H * .19 : H * .33, s = rooms[0].offsetWidth, out = ease(span(op, .3, .58)), go = ease(span(op, .64, .9)), big = ease(span(op, .74, 1));
    g.strokeStyle = 'rgba(196,205,226,.28)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke();
    fin.style.transform = `translate(${cx}px,${cy}px) scale(${1 + big * .55})`; fin.style.setProperty('--room', big > .5 ? '#F2B93B' : '#dfe8f8');
    rooms.forEach((el, i) => {
      const a = i / 5 * 6.283 - 1.571 + op * 2.2 + time * .03, x = cx + Math.cos(a) * rx * (1 + big * .1), y = cy + Math.sin(a) * ry * (1 + big * .1); el.style.transform = `translate(${x}px,${y}px) scale(${1 - big * .3})`;
      for (let k = 0; k < 7; k++) { // k = 0 is the team that wins its room
        const b = k / 7 * 6.283 + time * (.5 + i * .04), r = s * .76; let X = x + Math.cos(b) * r, Y = y + Math.sin(b) * r, al = 1;
        if (k) { X += Math.cos(b) * out * s * 1.5; Y += Math.sin(b) * out * s * 1.5; al = 1 - out; } else if (go) { const q = i / 5 * 6.283 + time * .7, R = fin.offsetWidth * .5 * (1 + big * .55) * 1.28; X = lerp(X, cx + Math.cos(q) * R, go); Y = lerp(Y, cy + Math.sin(q) * R, go); }
        if (al <= .01) continue; g.globalAlpha = al; g.fillStyle = k === 0 && out > .15 ? '#F2B93B' : '#fff'; g.beginPath(); g.arc(X, Y, (sm ? 3.6 : 5.5) * (k ? 1 : 1 + out * .7), 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    });
  });

  /* ---------- Schedule: the sun moves down the day ---------- */
  const sc = $('.sched'), rows = $$('.sched .row'), sun = $('.sun'), sl = $('.sun-line');
  ScrollTrigger.create({ trigger: sc, start: 'top 62%', end: 'bottom 62%', onUpdate: st, onRefresh: st });
  function st(s) { const L = sc.clientHeight - 52; sl.style.setProperty('--p', s.progress); sun.style.transform = `translateY(${s.progress * L}px)`; rows.forEach(r => r.classList.toggle('lit', r.offsetTop <= 30 + s.progress * L)); }

  /* ---------- Pass, bars, places ---------- */
  gsap.from(card, { rotationY: 75, y: 90, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 85%' } });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) { const sp = $('.stagep'); sp.addEventListener('pointermove', e => { const r = sp.getBoundingClientRect(); gsap.to(card, { rotationY: ((e.clientX - r.left) / r.width - .5) * 24, rotationX: ((e.clientY - r.top) / r.height - .5) * -16, duration: .5 }); }); sp.addEventListener('pointerleave', () => gsap.to(card, { rotationX: 0, rotationY: 0, duration: .8 })); }
  gsap.from('.bars i', { scaleX: 0, duration: 1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.bars', start: 'top 80%' } });
  gsap.from('.places i', { scale: 0, duration: .5, stagger: { each: .025, from: 'start' }, ease: 'power3.out', scrollTrigger: { trigger: '.places', start: 'top 85%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
})();
