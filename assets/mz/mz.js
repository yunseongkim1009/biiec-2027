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
  const t0 = new Date('2027-02-27T09:00:00+09:00'), you = $('.zones .you');
  if (!$$('.zones li').some(l => l.dataset.tz === localTz)) { you.dataset.tz = localTz; you.hidden = false; }
  $$('.zones li:not([hidden])').forEach(l => { const f = o => new Intl.DateTimeFormat('en-GB', { timeZone: l.dataset.tz, ...o }).format(t0); $('b', l).textContent = f({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); $('small', l).textContent = f({ weekday: 'short' }); });
  const drop = Date.UTC(2027, 1, 27, 0, 20), cd = $('.cd');
  const count = () => {
    const s = Math.floor((drop - Date.now()) / 1000);
    if (s <= 0) { cd.textContent = 'The case is out.'; return; }
    const v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; $$('b', cd).forEach((b, i) => { b.textContent = v[i] + 'dhms'[i]; }); setTimeout(count, 1000);
  };
  count();
  $('#copy').addEventListener('click', e => navigator.clipboard.writeText('yskim29@kis.ac').then(() => { e.target.textContent = 'Copied'; setTimeout(() => { e.target.textContent = 'Copy email'; }, 1800); }, () => {}));

  /* ---------- Team pass ---------- */
  const card = $('#card'), ca = $('.ca'), cb = $('.cb'), team = $('#team'), school = $('#school'), msg = $('.msg'), GOLD = '#F2B93B';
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
  /* The torn edge. Each half is the whole pass, clipped to its side of the same jagged line. */
  const JAG = Array.from({ length: 41 }, (_, i) => [i * 2.5, 124 + (i % 2 ? 1 : -1) * (.5 + (i * 7 % 5) * .22) + Math.sin(i * 1.3) * .7]), pct = a => a.map(([x, y]) => x + '% ' + (y / 1.7).toFixed(2) + '%').join(',');
  ca.style.clipPath = `polygon(0 0,100% 0,${pct(JAG.slice().reverse())})`; cb.style.clipPath = `polygon(${pct(JAG)},100% 100%,0 100%)`;
  let torn = false;
  const edge = (c, u) => { c.strokeStyle = '#fff'; c.lineWidth = 2.2 * u; c.lineJoin = 'round'; c.beginPath(); JAG.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](lerp(4.6, 95.4, x / 100) * u, y * u)); c.stroke(); };
  const draw = () => { const w = Math.round(card.clientWidth * Math.min(2, devicePixelRatio || 1)); if (!w) return; [ca, cb].forEach(e => { e.width = w; e.height = Math.round(w * 1.7); const c = e.getContext('2d'); paint(c, w); if (torn) edge(c, w / 100); }); };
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
  const under = (s, p, a) => { const e = $(s), k = span(p, a, a + .13); e.style.opacity = k; e.style.visibility = k ? 'visible' : 'hidden'; };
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
  pinned('.hero', p => { S.o = p; hc.style.opacity = 1 - span(p, .25, .6); hc.style.transform = `translateX(${-p * 14}vw) scale(${1 - p * .1})`; hc.style.visibility = p > .6 ? 'hidden' : ''; veil.style.transform = `scale(${ease(span(p, .42, .86)) * 1.02})`; under('.four', p, .78); });

  /* ---------- 2. Four hours: the case opens, slides get built, the curveball knocks out four, they're redone and sent ---------- */
  const four = $('.four .pin'), now = $('.now'), fs = $$('.four .steps li'), deck = $('.deck'), slides = $$('.sl'), cs = $('.case'), cur = $$('.cur'), rock = $('.rock'), sent = $('.sent'); let hit = false;
  const HIT = .53, STOPS = [[0, 560], [.1, 575], [.5, 690], [.57, 692], [.86, 804], [.94, 810], [1, 810]]; // [scroll, minutes after midnight]
  const first = i => i < 8 ? .13 + i * .044 : .74 + (i - 8) * .03, redo = i => .61 + (i - 4) * .032, LOST = i => i > 3 && i < 8;
  const mid = e => [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2];
  const JOBS = [0, 1, 2].map(c => slides.flatMap((e, i) => LOST(i) ? [[first(i), i], [redo(i), i]] : [[first(i), i]]).sort((a, b) => a[0] - b[0]).filter((x, k) => k % 3 === c)); // which slide each teammate works on, and when
  pinned('.four', p => {
    const k = Math.max(1, STOPS.findIndex(s => s[0] >= p)), A = STOPS[k - 1], Z = STOPS[k], min = Math.round(lerp(A[1], Z[1], span(p, A[0], Z[0]))), W = deck.clientWidth, H = deck.clientHeight;
    now.textContent = Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0'); on(fs, p < .1 ? 0 : p < .5 ? 1 : p < .6 ? 2 : p < .88 ? 3 : 4);
    const open = ease(span(p, .035, .12)), pile = ease(span(p, .88, .95));
    cs.style.transform = `perspective(900px) translateY(${open * -30}%) rotateX(${open * 70}deg) scale(${1 - open * .3})`; cs.style.opacity = 1 - span(p, .06, .11);
    slides.forEach((e, i) => {
      const [x, y] = mid(e), q = Math.max(1 - open, pile), v = e.firstElementChild, lost = LOST(i), fell = lost && p >= HIT, back = fell && p >= redo(i) - .008, r = fell ? span(p, redo(i), redo(i) + .045) : span(p, first(i), first(i) + .05), tilt = ((i * 37) % 11 - 5) * 1.3;
      e.classList.toggle('re', back); e.style.transform = `translate(${(W / 2 - x) * q}px,${(H / 2 - y) * q}px) rotate(${tilt * q * (pile && !i ? 0 : 1)}deg) scale(${1 + q * (small() ? 1.1 : .9)})`; e.style.zIndex = q > .5 ? 12 - i : '';
      const f = fell && !back ? span(p, HIT, HIT + .065 + (i % 4) * .008) : 0; // thrown down and out
      v.style.transform = f ? `translate(${(i - 5.5) * f * 46}%,${f * f * 420 - Math.sin(f * Math.PI) * 50}%) rotate(${(i % 2 ? 1 : -1) * f * (70 + i * 9)}deg)` : ''; v.style.opacity = f > .8 ? 1 - span(f, .8, 1) : (fell && !back) || r > 0 ? 1 : 0;
      v.style.clipPath = f || r >= 1 ? 'none' : `inset(0 ${(1 - r) * 100}% 0 0)`;
    });
    const busy = span(p, .11, .14) * (1 - span(p, .5, .53)) + span(p, .58, .61) * (1 - span(p, .86, .88));
    cur.forEach((e, c) => {
      const J = JOBS[c]; let n = J.findIndex(x => x[0] > p); if (n < 0) n = J.length; const to = J[Math.min(n, J.length - 1)], from = J[Math.max(0, n - 1)], g = n < J.length && n > 0 ? ease(span(p, from[0] + .05, to[0])) : 1, a = mid(slides[from[1]]), b = mid(slides[to[1]]), w = slides[0].offsetWidth, d = span(p, from[0], from[0] + .05);
      e.style.opacity = busy; e.style.transform = `translate(${Math.min(W - 76, lerp(a[0], b[0], g) + w * (.5 * d * (1 - g) - .25))}px,${lerp(a[1], b[1], g) + Math.sin(p * 160 + c * 2) * 7}px)`;
    });
    const f = span(p, .485, HIT), out = span(p, HIT, HIT + .06), R = rock.offsetWidth, far = (1 - f) * innerWidth * .75; rock.style.opacity = f > 0 && out < 1 ? 1 : 0;
    rock.style.transform = `translate(${-R / 2 + far - out * W * .3}px,${-R / 2 - far * .62 + out * innerHeight * 1.1}px) scale(${1 + out * .35})`;
    sent.style.opacity = span(p, .945, .965); sent.style.transform = `rotate(-4deg) scale(${1 + .6 * (1 - span(p, .945, .97))})`;
    const h2 = p >= HIT; if (h2 && !hit && p < .8) { gsap.fromTo('.hit', { opacity: .85 }, { opacity: 0, duration: .45 }); gsap.fromTo(four, { x: -14 }, { x: 0, duration: .6, ease: 'elastic.out(1.4,.18)', clearProps: 'transform' }); } hit = h2;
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

  /* ---------- The pass rips along its dotted line as you scroll on, or when you tap it ---------- */
  const T = { s: 0, t: 0 }, rip = () => {
    const k = Math.max(T.s, T.t), a = ease(span(k, 0, .5)), f = span(k, .5, 1), g2 = f * f; if ((k > .01) !== torn) { torn = k > .01; draw(); }
    ca.style.transformOrigin = '100% 73%'; cb.style.transformOrigin = '97% 73%';
    ca.style.transform = `translate(${-f * 7}%,${-f * 9}%) rotate(${a * 3 - f * 9}deg)`; // tears from the left, then the stub drops
    cb.style.transform = `translate(${f * 16}%,${g2 * 78}%) rotate(${-a * 13 + g2 * 52}deg)`; cb.style.opacity = 1 - span(k, .9, 1);
  };
  if (!small()) pinned('.tear', p => { T.s = span(p, .42, .95); rip(); });
  else gsap.to(T, { s: 1, ease: 'none', onUpdate: rip, scrollTrigger: { trigger: card, start: 'top 22%', end: 'bottom 12%', scrub: .3 } });
  card.addEventListener('click', () => { if (T.s > .05) return; gsap.killTweensOf(T, 't'); gsap.timeline({ onUpdate: rip }).to(T, { t: 1, duration: .95, ease: 'power1.in' }).to(T, { t: 0, duration: .7, ease: 'power3.inOut' }, '+=.5'); });

  /* ---------- Section strips: the planet rolls in and a small moon circles it ---------- */
  const bands = $$('.band').map(el => { const b = { el, pl: $('.planet', el), mn: $('.mn', el), p: 0, on: false }; gsap.to(b, { p: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: .5, onToggle: s => { b.on = s.isActive; } } }); return b; });
  gsap.ticker.add(time => bands.forEach((b, i) => {
    if (!b.on) return; const q = span(b.p, .05, .5), e = 1 - Math.pow(1 - q, 3), w = b.pl.offsetWidth, x = (1 - e) * w * 1.15 - span(b.p, .5, 1) * w * .22, y = (1 - e) * w * .5 + Math.sin(time * .8 + i) * 6;
    b.pl.style.transform = `translate(${x}px,${y}px)`; const a = time * .75 + i * 2, far = Math.sin(a) < 0, s = b.mn.offsetWidth / 2;
    b.mn.style.transform = `translate(${b.pl.offsetLeft + w / 2 + x + Math.cos(a) * w * .66 - s}px,${b.pl.offsetTop + w / 2 + y + Math.sin(a) * w * .17 - Math.cos(a) * w * .2 - s}px) scale(${1 + Math.sin(a) * .28})`; b.mn.style.zIndex = far ? 0 : 2;
  }));
  gsap.from('.jc .planet, .jc .ph', { y: -260, duration: 1, stagger: .1, ease: 'bounce.out', scrollTrigger: { trigger: '.jl', start: 'top 78%' } });
  gsap.from('.jf .planet', { xPercent: -130, rotation: -120, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.jf', start: 'top 85%' } });
  gsap.from('.bye .planet', { x: i => 320 + i * 110, duration: 1.3, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.bye', start: 'top 96%' } });

  /* ---------- Lift-off: 3, 2, 1, then the exhaust turns the screen gold ---------- */
  (() => {
    const pin = $('.launch .pin'), num = $('.num'), rk = $('.rocket'), fl = $('.flame'), sm = $('.smoke'), c = sm.getContext('2d'); let L = 0, seen = false, puffs = [], W = 0, H = 0, D = 1;
    const size = () => { D = Math.min(1.5, devicePixelRatio || 1); W = sm.clientWidth; H = sm.clientHeight; sm.width = W * D; sm.height = H * D; }; size(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(pin);
    /* Smoke is a function of scroll, so it runs backwards when you scroll up. */
    puffs = Array.from({ length: 120 }, (_, i) => { const r = n => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v); }; return { at: .28 + r(1) * .42, x: (r(2) - .5) * 2, y: r(3), s: .5 + r(4), c: ['#F2B93B', '#F8D98F', '#FFF1CF', '#F2B93B', '#E0A02C'][i % 5] }; }).sort((a, b) => a.at - b.at);
    pinned('.launch', p => {
      L = p; const t = p < .1 ? '3' : p < .2 ? '2' : p < .3 ? '1' : 'Go'; if (num.textContent !== t) { num.textContent = t; gsap.fromTo(num, { scale: 1.35 }, { scale: 1, duration: .45, ease: 'power3.out' }); }
      num.style.opacity = 1 - span(p, .5, .62); under('.reg', p, .72);
    }, .3);
    gsap.ticker.add(time => {
      if (!seen) return; const burn = span(L, .24, .36), up = span(L, .34, .8), jit = burn * (1 - up) * 5;
      rk.style.transform = `translate(${Math.sin(time * 71) * jit}px,${Math.cos(time * 83) * jit * .6 - Math.pow(up, 2.2) * H * 1.75}px)`;
      fl.style.transform = `scale(${1 + Math.sin(time * 47) * .05 * burn},${burn * (.55 + up * 1.1 + Math.sin(time * 61) * .1)})`;
      c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); const M = Math.max(W, H);
      for (const f of puffs) { const a = span(L, f.at, f.at + .3); if (!a) continue; const g = 1 - Math.pow(1 - a, 2); c.globalAlpha = Math.min(1, a * 5); c.fillStyle = f.c; c.beginPath(); c.arc(W * (small() ? .5 : lerp(.72, .5, a)) + f.x * W * .62 * g, H * (1.02 - f.y * .22) - span(L, .5, 1) * f.y * H * .95 * g, M * .15 * f.s * g, 0, 7); c.fill(); }
      c.globalAlpha = 1; const full = ease(span(L, .66, .84)); if (full) { c.fillStyle = '#F2B93B'; c.globalAlpha = full; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    });
  })();

  /* ---------- Schedule: the sun moves down the day ---------- */
  const sc = $('.sched'), rows = $$('.sched .row'), sun = $('.sun'), sl = $('.sun-line');
  ScrollTrigger.create({ trigger: sc, start: 'top 62%', end: 'bottom 62%', onUpdate: st, onRefresh: st });
  function st(s) { const L = sc.clientHeight - 52; sl.style.setProperty('--p', s.progress); sun.style.transform = `translateY(${s.progress * L}px)`; rows.forEach(r => r.classList.toggle('lit', r.offsetTop <= 30 + s.progress * L)); }

  /* ---------- Awards: 3rd, 2nd, 1st rise on their planets, then confetti ---------- */
  (() => {
    const cf = $('.conf'), c = cf.getContext('2d'), P = ['#F2B93B', '#FFFFFF', '#FF8A6B', '#52D3B4', '#7FB6FF', '#0B111D'], li = ['.p3', '.p2', '.p1'].map(s => $(s)), h = $('.show h2'), at = [.04, .24, .46]; let bits = [], won = false, W = 0, H = 0, D = 1;
    const fire = (x, y, n, pow) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.3, v = pow * (.35 + Math.random() * .75); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, s: 6 + Math.random() * 9, w: Math.random() * 9 - 4.5, c: P[i % 6], o: i % 3 === 0, l: 4.5 }); } };
    const size = () => { D = Math.min(2, devicePixelRatio || 1); W = cf.clientWidth; H = cf.clientHeight; cf.width = W * D; cf.height = H * D; };
    size(); addEventListener('resize', size);
    gsap.ticker.add((t, ms) => {
      if (!bits.length) return; const d = Math.min(ms / 1000, .04); c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
      bits = bits.filter(b => (b.l -= d) > 0 && b.y < H + 30);
      bits.forEach(b => { b.vy += 760 * d; b.vx *= 1 - 1.1 * d; if (b.vy > 210) b.vy = 210; b.x += (b.vx + Math.sin(b.l * 4 + b.r) * 32) * d; b.y += b.vy * d; b.r += b.w * d; c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.fillStyle = b.c; if (b.o) { c.beginPath(); c.arc(0, 0, b.s * .55, 0, 7); c.fill(); } else { c.scale(1, Math.cos(b.l * 7 + b.r)); c.fillRect(-b.s * .7, -b.s * .4, b.s * 1.4, b.s * .8); } c.restore(); });
    });
    const back = t => { const q = t - 1; return 1 + 2.3 * q * q * q + 1.3 * q * q; };
    pinned('.show', p => {
      li.forEach((e, i) => { const k = span(p, at[i], at[i] + .2), up = back(k), spin = ease(span(p, at[i] + .05, at[i] + .27)), md = e.lastElementChild; e.style.transform = `translateY(${(1 - up) * 95}vh)`; md.style.transform = `perspective(900px) rotateY(${(1 - spin) * 720}deg) scale(${lerp(.3, 1, spin)}) rotate(${[5, -5, 0][i]}deg)`; });
      h.style.transform = `scale(${1 + span(p, .6, .78) * .05})`;
      const y = p > .68; if (y && !won) { const n = small() ? 70 : 130; fire(W * .5, H * .42, n, small() ? 620 : 900); fire(0, H * .7, n * .6, 900); fire(W, H * .7, n * .6, 900); } won = y;
    }, .3);
    $('.show .pin').addEventListener('click', e => { const r = cf.getBoundingClientRect(); fire(e.clientX - r.left, e.clientY - r.top, 45, 620); });
    gsap.from('.stars li', { y: 140, rotation: i => [-9, 0, 9][i], autoAlpha: 0, duration: .9, stagger: .12, ease: 'back.out(1.3)', clearProps: 'transform', scrollTrigger: { trigger: '.stars', start: 'top 82%' } });
  })();

  /* ---------- Pass, bars, places ---------- */
  gsap.from(card, { rotationY: 75, y: 90, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 85%' } });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) { const sp = $('.stagep'); sp.addEventListener('pointermove', e => { const r = sp.getBoundingClientRect(); gsap.to(card, { rotationY: ((e.clientX - r.left) / r.width - .5) * 24, rotationX: ((e.clientY - r.top) / r.height - .5) * -16, duration: .5 }); }); sp.addEventListener('pointerleave', () => gsap.to(card, { rotationX: 0, rotationY: 0, duration: .8 })); }
  gsap.from('.bars i', { width: 0, duration: 1.5, stagger: .14, ease: 'power3.out', clearProps: 'width', scrollTrigger: { trigger: '.bars', start: 'top 80%' } }); // a planet rolls out on the end of each bar

  /* ---------- Planets everywhere: they spin with your scrolling, and jump when you tap them ---------- */
  let sv = 0, sy = scrollY; window.planetSpin = 0;
  gsap.ticker.add((time, ms) => { const d = Math.min(ms, 60) / 1000, v = scrollY - sy; sy = scrollY; sv += (Math.max(-120, Math.min(120, v)) - sv) * .12; window.planetSpin += sv * .022 * d * 6; });
  $$('canvas[data-planet]').forEach(cn => {
    const pl = cn.parentElement; if (pl.closest('.podium,.bars,.sys')) return; cn.spin = 0;
    pl.addEventListener('click', () => { if (pl.busy) return; pl.busy = true; const all = pl.querySelectorAll('img,canvas,b');
      gsap.to(cn, { spin: '+=6.283', duration: 1.6, ease: 'power2.out' }); gsap.timeline({ onComplete: () => { pl.busy = false; } }).to(all, { scaleX: 1.14, scaleY: .84, duration: .1 }).to(all, { scaleX: .94, scaleY: 1.1, y: '-22%', duration: .24, ease: 'power2.out' }).to(all, { scaleX: 1, scaleY: 1, y: 0, duration: .75, ease: 'bounce.out', clearProps: 'transform' }); });
  });
  const suns = $$('.sun img'), sys = $('.sys'), sp = $$('.sys .planet'), fo = $$('.bye .planet'), wm = $('.wm'), who = $('.who'); let mo = 0, sees = new Set();
  const io = new IntersectionObserver(en => en.forEach(e => sees[e.isIntersecting ? 'add' : 'delete'](e.target))); [sc, sys, who, $('.bye')].forEach(e => io.observe(e));
  const wt = { p: 0 }; gsap.to(wt, { p: 1, ease: 'none', scrollTrigger: { trigger: who, start: 'top bottom', end: 'bottom top', scrub: .6 } });
  gsap.ticker.add(time => {
    if (sees.has(sc)) suns.forEach((e, i) => { const a = time * (i ? 1.5 : 2.3) + i * 2, r = i ? 31 : 23; e.style.transform = `translate(${Math.cos(a) * r * (small() ? .62 : 1)}px,${Math.sin(a) * r}px)`; });
    if (sees.has(sys)) { const w = sys.clientWidth, h = sys.clientHeight; sp.forEach((e, i) => { const a = time * (.95 - i * .15) + i * 1.9, r = .17 + i * .067, z = Math.sin(a), s = e.offsetWidth / 2; e.style.transform = `translate(${w / 2 + Math.cos(a) * w * r - s}px,${h / 2 + z * h * r * .8 - s}px) scale(${.8 + z * .25 + i * .06})`; e.style.zIndex = z > 0 ? 2 : 0; }); }
    if (sees.has(who)) { const W = who.clientWidth, sm = small(), x = sm ? lerp(-.2, 1.05, wt.p) : lerp(.28, .7, wt.p), y = sm ? innerHeight * (.3 - Math.sin(wt.p * Math.PI) * .2) : innerHeight * (.5 - Math.sin(wt.p * Math.PI) * .38); wm.style.transform = `translate(${x * W}px,${y}px)`; }
    if (sees.has(fo[0].closest('.bye'))) fo.forEach((e, i) => { e.style.translate = `0 ${Math.sin(time * 1.3 - i * .7) * 12}px`; });
  });

  /* ---------- 35 places: a wave flips each one over to show a planet; pointing at or tapping them flips them too ---------- */
  (() => {
    const box = $('.places'), D = $$('.places i').map((el, i) => ({ el, im: $('img', el), c: i % 7, r: Math.floor(i / 7), a: 0, h: 0 })); let seen = false, t0 = 0, mx = -1e4, my = 0;
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) t0 = gsap.ticker.time; seen = e.isIntersecting; }, { threshold: .15 }).observe(box);
    const at = e => { const r = box.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 7 - .5; my = (e.clientY - r.top) / r.height * 5 - .5; };
    box.addEventListener('pointermove', at); box.addEventListener('pointerdown', at); box.addEventListener('pointerleave', () => { mx = -1e4; });
    gsap.ticker.add((time, ms) => {
      if (!seen) return; const t = time - t0, d = Math.min(ms / 1000, .05);
      D.forEach(o => {
        const near = Math.hypot(o.c - mx, o.r - my), pop = 1 - Math.pow(1 - span(t, (o.c + o.r) * .05, (o.c + o.r) * .05 + .5), 3); o.h += ((near < 1.7 ? 1 : 0) - o.h) * Math.min(1, d * 9);
        if (!o.im) { o.el.style.transform = `scale(${pop * (1 + Math.max(0, Math.sin(time * 3)) * .12)})`; return; }
        const w = ((t - 1 - (o.c + o.r) * .13) % 6 + 6) % 6, wave = t < 1 + (o.c + o.r) * .13 ? 0 : span(w, 0, .6) - span(w, 3, 3.6), goal = Math.max(wave, near < 1.7 ? 1 : 0); o.a += (goal - o.a) * Math.min(1, d * 10);
        const k = Math.cos(o.a * Math.PI); o.im.style.opacity = k < 0 ? 1 : 0; o.el.style.transform = `translateY(${-Math.sin(o.a * Math.PI) * 9}px) scale(${Math.max(.04, Math.abs(k)) * pop * (1 + o.h * .14)},${pop * (1 + o.h * .14)})`;
      });
    });
  })();

  addEventListener('load', () => ScrollTrigger.refresh());
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
})();
