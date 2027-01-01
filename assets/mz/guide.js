(() => {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motion) document.documentElement.classList.add('motion');

  /* ---------- Menu (same behaviour as the homepage) ---------- */
  const hd = $('.hd'), mb = $('.hd-btn'); let last = 0;
  const menu = o => { hd.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; };
  mb.addEventListener('click', () => menu(!hd.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - last) < 6) return; hd.classList.toggle('away', y > last && y > 200 && !hd.classList.contains('open')); last = y; }, { passive: true });

  /* ---------- Reveals, and the sun in the contents list ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(e => io.observe(e));
  const links = $$('.g-toc a'), sun = $('.g-sun');
  const mark = a => { links.forEach(l => l.classList.toggle('on', l === a)); sun.style.transform = `translateY(${a.offsetTop + a.offsetHeight / 2}px)`; };
  const spy = new IntersectionObserver(es => es.forEach(e => { const a = e.isIntersecting && links.find(l => l.hash === '#' + e.target.id); if (a) mark(a); }), { rootMargin: '-25% 0px -65% 0px' });
  $$('.g-main section').forEach(s => spy.observe(s)); mark(links[0]);

  /* ---------- Checklists: ticks are kept on this device, and the last one launches a rocket ---------- */
  const launch = () => { if (!motion) return; const r = $('.g-rocket'); r.style.visibility = 'visible'; r.animate([{ transform: 'translate(-50%,0)' }, { transform: 'translate(-50%,-42vh)', offset: .3, easing: 'ease-in' }, { transform: 'translate(-50%,-220vh)' }], { duration: 2300, easing: 'ease-out' }).onfinish = () => { r.style.visibility = 'hidden'; }; };
  $$('.g-check').forEach(ul => {
    const key = 'biiec-check' + location.pathname.replace('.html', ''), lis = $$('li', ul); let done = [];
    try { done = JSON.parse(localStorage.getItem(key)) || []; } catch { /* storage is off */ }
    const bs = lis.map((li, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'checkbox'); b.setAttribute('aria-label', li.textContent.trim()); b.setAttribute('aria-checked', !!done[i]);
      b.innerHTML = `<img src="assets/planets/${'abcde'[i % 5]}.webp" alt="" width="34" height="34">`; li.prepend(b); return b;
    });
    bs.forEach(b => b.addEventListener('click', () => {
      b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); const v = bs.map(x => x.getAttribute('aria-checked') === 'true');
      try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage is off */ }
      if (v.every(Boolean)) launch();
    }));
  });

  const ct = $('#copyT');
  if (ct) ct.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('AI Use Statement\n\nTools used: \nWhat we used them for: \nWhat we did ourselves: '); ct.textContent = 'Copied'; } catch { ct.textContent = 'Copy failed'; }
    setTimeout(() => { ct.textContent = 'Copy template'; }, 1800);
  });
  if (!motion) return;

  /* ---------- Planets: they turn faster as you scroll, and jump when tapped ---------- */
  $$('canvas[data-planet]').forEach(cn => {
    const pl = cn.parentElement; cn.spin = 0;
    pl.addEventListener('click', () => {
      if (pl.busy) return; pl.busy = true; const t0 = performance.now();
      const turn = t => { const p = Math.min(1, (t - t0) / 1500); cn.spin = 6.283 * (1 - Math.pow(1 - p, 3)); if (p < 1) requestAnimationFrame(turn); else { cn.spin = 0; pl.busy = false; } }; requestAnimationFrame(turn);
      $$('img,canvas', pl).forEach(e => e.animate([{ transform: 'none' }, { transform: 'scale(1.14,.84)', offset: .1 }, { transform: 'translateY(-20%) scale(.94,1.1)', offset: .36 }, { transform: 'none', offset: .62 }, { transform: 'translateY(-5%)', offset: .76 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' }));
    });
  });
  const top = $('.g-top'), big = $('.planet', top), moon = $('.g-moon'), flow = $('.g-flow'), probe = $('.g-probe'), stops = flow ? $$('li img', flow) : [];
  let sy = scrollY, sv = 0, lt = 0; window.planetSpin = 0;
  const frame = ms => {
    const t = ms / 1000, d = Math.min(.06, t - lt), y = scrollY; lt = t; sv += (Math.max(-120, Math.min(120, y - sy)) - sv) * .12; sy = y; window.planetSpin += sv * .13 * d;
    if (y < top.offsetHeight) { // the moon goes round the big planet, in front and then behind
      const r = big.offsetWidth / 2, a = t * .55 + y / 420, z = Math.sin(a), s = moon.offsetWidth / 2;
      moon.style.transform = `translate(${big.offsetLeft + r + Math.cos(a) * r * 1.2 - s}px,${big.offsetTop + r + z * r * .34 + Math.cos(a) * r * .3 - s}px) scale(${.85 + z * .2})`; moon.style.zIndex = z > 0 ? 2 : 0;
    }
    if (flow) { const b = flow.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) { // a small light travels along the day, pausing at each stop
      const n = stops.length - 1, q = (t * .7) % (n + 1.4), i = Math.min(n - 1, Math.floor(q)), f = Math.min(1, q - i), k = f * f * (3 - 2 * f), at = e => [e.parentElement.offsetLeft + e.offsetLeft + e.offsetWidth / 2, e.parentElement.offsetTop + e.offsetTop + e.offsetHeight / 2], A = at(stops[i]), B = at(stops[i + 1]);
      probe.style.transform = `translate(${A[0] + (B[0] - A[0]) * k}px,${A[1] + (B[1] - A[1]) * k}px)`; probe.style.opacity = q > n + .9 ? 0 : 1; } }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
