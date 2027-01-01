/* "When we start": a globe lit the way the sun will really hit Earth at 9:00 KST on February 27, 2027.
   It visits each city in the list. Tap a city or drag the globe to take over. Maps: NASA. */
(() => {
  'use strict';
  const box = document.querySelector('.world'), list = [...document.querySelectorAll('.zones li:not([hidden])')]; if (!box) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = box.querySelector('.earth'), ov = box.querySelector('.links'), tag = box.querySelector('.tag'), moon = box.querySelector('.wm');
  const rad = Math.PI / 180, clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t), wrap = a => ((a + 540) % 360 + 360) % 360 - 180;
  const SUN = [-8.5, -176.8]; // where the sun is straight overhead at that moment: latitude, longitude
  const AT = { 'Asia/Seoul': [37.6, 127], 'Asia/Singapore': [1.35, 103.8], 'Asia/Dubai': [25.2, 55.3], 'Europe/London': [51.5, -.1], 'America/New_York': [40.7, -74],
    'Asia/Tokyo': [35.7, 139.7], 'Asia/Shanghai': [31.2, 121.5], 'Asia/Hong_Kong': [22.3, 114.2], 'Asia/Taipei': [25, 121.5], 'Asia/Manila': [14.6, 121], 'Asia/Ho_Chi_Minh': [10.8, 106.7], 'Asia/Saigon': [10.8, 106.7], 'Asia/Bangkok': [13.8, 100.5], 'Asia/Jakarta': [-6.2, 106.8], 'Asia/Kuala_Lumpur': [3.1, 101.7], 'Asia/Kolkata': [22.6, 88.4], 'Asia/Calcutta': [22.6, 88.4], 'Asia/Karachi': [24.9, 67], 'Asia/Dhaka': [23.8, 90.4], 'Asia/Kathmandu': [27.7, 85.3], 'Asia/Almaty': [43.2, 76.9], 'Asia/Tashkent': [41.3, 69.2], 'Asia/Tehran': [35.7, 51.4], 'Asia/Riyadh': [24.7, 46.7], 'Asia/Qatar': [25.3, 51.5], 'Asia/Ulaanbaatar': [47.9, 106.9], 'Europe/Istanbul': [41, 29], 'Europe/Moscow': [55.8, 37.6], 'Europe/Paris': [48.9, 2.4], 'Europe/Berlin': [52.5, 13.4], 'Europe/Madrid': [40.4, -3.7], 'Europe/Rome': [41.9, 12.5], 'Europe/Amsterdam': [52.4, 4.9], 'Europe/Zurich': [47.4, 8.5], 'Europe/Warsaw': [52.2, 21], 'Europe/Kyiv': [50.5, 30.5], 'Europe/Athens': [38, 23.7], 'Africa/Lagos': [6.5, 3.4], 'Africa/Cairo': [30, 31.2], 'Africa/Nairobi': [-1.3, 36.8], 'Africa/Johannesburg': [-26.2, 28], 'Africa/Accra': [5.6, -.2], 'America/Chicago': [41.9, -87.6], 'America/Denver': [39.7, -105], 'America/Los_Angeles': [34, -118.2], 'America/Toronto': [43.7, -79.4], 'America/Vancouver': [49.3, -123.1], 'America/Mexico_City': [19.4, -99.1], 'America/Bogota': [4.7, -74.1], 'America/Sao_Paulo': [-23.6, -46.6], 'Pacific/Honolulu': [21.3, -157.9], 'Australia/Sydney': [-33.9, 151.2], 'Australia/Melbourne': [-37.8, 145], 'Australia/Perth': [-31.9, 115.9], 'Pacific/Auckland': [-36.8, 174.8] };
  const t0 = Date.parse('2027-02-27T00:00:00Z');
  const cities = list.map(li => {
    const tz = li.dataset.tz, p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(t0).map(x => [x.type, +x.value]));
    const off = Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t0) / 60000); // minutes from UTC
    return { li, btn: li.querySelector('button'), off, name: li.querySelector('span').textContent, pin: !!AT[tz], at: AT[tz] || [20, wrap(off / 4)] };
  });
  const home = cities[0]; let now = home, from = { lat: 24, lon: 127, off: home.off }, lat = 24, lon = 127, min = home.off, began = -1e6, hold = 0, drag = null, seen = false, raf = 0, last = 0;
  /* Where a point on Earth lands on the picture: x right, y up, z towards you */
  const spot = (la, lo, h = 1) => { const a = la * rad, l = (lo - lon) * rad, b = lat * rad, x = Math.cos(a) * Math.sin(l), y = Math.sin(a) * Math.cos(b) - Math.cos(a) * Math.cos(l) * Math.sin(b), z = Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(l) * Math.cos(b); return [x * h, y * h, z * h]; };

  const go = (c, mine) => { now = c; from = { lat, lon, off: min }; began = performance.now(); hold = began + (mine ? 12000 : 4200); cities.forEach(o => { o.btn.setAttribute('aria-pressed', o === c); }); if (calm) { lat = c.at[0] * .75; lon = c.at[1]; min = c.off; draw(0); } wake(); };
  cities.forEach(c => c.btn.addEventListener('click', () => go(c, true)));
  box.addEventListener('pointerdown', e => { if (calm) return; drag = { x: e.clientX, y: e.clientY, lat, lon }; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { if (!drag) return; const k = 150 / box.clientWidth; lon = wrap(drag.lon - (e.clientX - drag.x) * k); lat = Math.max(-60, Math.min(70, drag.lat + (e.clientY - drag.y) * k)); });
  const drop = () => { if (!drag) return; drag = null; began = -1e6; hold = performance.now() + 5000; }; box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop);

  /* ---------- The globe itself ---------- */
  const gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: true }), loc = {}; let ready = false;
  const F = `#version 300 es
precision highp float; in vec2 d; uniform float lon, lat, px; uniform vec3 sun; uniform sampler2D night, light; out vec4 color;
void main() {
  float len = length(d); vec3 n = vec3(d, sqrt(max(1. - len * len, .0004)));
  vec3 e = vec3(n.x, n.y * cos(lat) + n.z * sin(lat), n.z * cos(lat) - n.y * sin(lat));
  vec2 uv = vec2((lon + atan(e.x, e.z)) / 6.2831853 + .5, .5 + asin(clamp(e.y, -1., 1.)) / 3.1415927), gx = dFdx(uv), gy = dFdy(uv); gx.x -= round(gx.x); gy.x -= round(gy.x);
  vec3 dark = textureGrad(night, uv, gx, gy).rgb, lit = textureGrad(light, uv, gx, gy).rgb;
  float s = dot(n, sun), day = smoothstep(-.09, .3, s), lamp = smoothstep(.1, .5, dot(dark, vec3(.4, .45, .15))), rim = pow(1. - n.z, 3.);
  vec3 c = vec3(.012, .024, .055) + dark * vec3(.4, .58, 1.) * 1.15 + mix(vec3(1., .62, .2), vec3(1., .9, .72), lamp) * lamp * 3.4 * (1. - day);
  float edge = day * (1. - smoothstep(0., .42, s));
  c += lit * mix(vec3(.95, 1., 1.08), vec3(1.5, .8, .42), edge * .8) * day * (.75 + .75 * max(s, 0.));
  c += vec3(.16, .44, 1.) * rim * (.35 + 1.5 * day);
  c = pow(c / (1. + max(c - .75, 0.)), vec3(.88));
  float inside = smoothstep(px, -px, len - 1.), h = max(len - 1., 0.), side = .35 + .9 * smoothstep(-.35, .6, dot(d / max(len, .001), sun.xy));
  float air = (exp(-h / .018) * .7 + exp(-h / .06) * .35) * side * smoothstep(1.16, 1.02, len);
  color = vec4(mix(vec3(.25, .55, 1.) * air, c, inside), mix(air, 1., inside));
}`;
  const V = `#version 300 es
in vec2 p; out vec2 d; void main() { d = p * 1.16; gl_Position = vec4(p, 0., 1.); }`;
  const load = () => {
    if (!gl) return; const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); });
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['lon', 'lat', 'px', 'sun', 'night', 'light'].forEach(n => { loc[n] = gl.getUniformLocation(pr, n); });
    Promise.all(['night', 'day'].map(n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `assets/globe-${n}.webp`; }))).then(maps => {
      maps.forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.uniform1i(loc[i ? 'light' : 'night'], i); });
      ready = true; box.classList.add('ready'); if (calm) go(home); else { lon = 200; lat = 10; go(home); }
    }, () => {});
  };
  cv.addEventListener('webglcontextlost', () => { ready = false; box.classList.remove('ready'); });

  const g = ov.getContext('2d');
  const draw = t => {
    const w = box.clientWidth, k = Math.min(devicePixelRatio, 2), W = Math.round(w * k), R = W / 2 / 1.16; if (!w || !ready) return;
    if (cv.width !== W) cv.width = cv.height = ov.width = ov.height = W;
    gl.viewport(0, 0, W, W); gl.uniform1f(loc.lon, lon * rad); gl.uniform1f(loc.lat, lat * rad); gl.uniform1f(loc.px, 1 / R); gl.uniform3f(loc.sun, ...spot(...SUN)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* Lines from every city to the same Zoom call, with a light running along each */
    g.clearRect(0, 0, W, W); const vis = p => p[2] > 0 || Math.hypot(p[0], p[1]) > 1, X = p => W / 2 + p[0] * R, Y = p => W / 2 - p[1] * R; g.lineCap = 'round';
    cities.forEach((c, i) => {
      if (c === home || !c.pin) return; const u = (la, lo) => [Math.cos(la * rad) * Math.cos(lo * rad), Math.cos(la * rad) * Math.sin(lo * rad), Math.sin(la * rad)], A = u(...c.at), B = u(...home.at), om = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])) || .001, lift = .05 + om * .09;
      const at = s => { const a = Math.sin((1 - s) * om) / Math.sin(om), b = Math.sin(s * om) / Math.sin(om), q = [0, 1, 2].map(j => A[j] * a + B[j] * b); return spot(Math.asin(Math.max(-1, Math.min(1, q[2]))) / rad, Math.atan2(q[1], q[0]) / rad, 1 + Math.sin(s * Math.PI) * lift); };
      const path = (a, b) => { g.beginPath(); let pen = false; for (let s = 0; s <= 36; s++) { const p = at(a + (b - a) * s / 36); if (vis(p)) { pen ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p)); pen = true; } else pen = false; } g.stroke(); };
      g.strokeStyle = c === now ? 'rgba(242,185,59,.95)' : 'rgba(255,255,255,.34)'; g.lineWidth = (c === now ? 2.6 : 1.5) * k; path(0, 1);
      if (!calm) { const s = (t / 2600 + i * .23) % 1.25; if (s < 1.1) { g.strokeStyle = '#fff'; g.lineWidth = 3.4 * k; path(clamp(s - .1), clamp(s)); } }
    });
    cities.forEach(c => { if (!c.pin) return; const p = spot(...c.at); if (p[2] < .02) return; const on = c === now; g.fillStyle = on ? '#F2B93B' : '#fff'; if (on && !calm) { const s = t / 1400 % 1; g.globalAlpha = 1 - s; g.lineWidth = 2 * k; g.strokeStyle = '#F2B93B'; g.beginPath(); g.arc(X(p), Y(p), (7 + s * 24) * k, 0, 7); g.stroke(); g.globalAlpha = 1; } g.beginPath(); g.arc(X(p), Y(p), (on ? 7 : 4.5) * k, 0, 7); g.fill(); });
    const p = spot(...now.at), m = ((Math.round(min / 5) * 5) % 1440 + 1440) % 1440, settled = Math.abs(min - now.off) < 1, mm = settled ? (now.off % 1440 + 1440) % 1440 : m;
    tag.firstElementChild.textContent = String(Math.floor(mm / 60)).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0'); tag.lastElementChild.textContent = (now.name === 'You' ? 'Your time' : now.name) + ', ' + (now.off < 0 ? 'Friday' : 'Saturday');
    tag.style.opacity = clamp(p[2] * 4); tag.style.transform = `translate(${X(p) / k}px,${Y(p) / k}px) translate(-50%,calc(-100% - 20px))`;
    if (!calm) { const a = t / 5200, r = w * .47, z = Math.sin(a), s = moon.offsetWidth / 2; moon.style.transform = `translate(${w / 2 + Math.cos(a) * r - s}px,${w / 2 + z * w * .13 - Math.cos(a) * w * .2 - s}px) scale(${.82 + z * .22})`; moon.style.zIndex = z > 0 ? 3 : 0; }
  };
  const tick = t => {
    raf = 0; if (!seen || !ready) return; const d = Math.min(60, t - last); last = t;
    if (!drag) {
      const s = ease(clamp((t - began) / 1900)); if (s < 1) { const dl = wrap(now.at[1] - from.lon); lon = wrap(from.lon + dl * s); lat = from.lat + (now.at[0] * .75 - from.lat) * s; min = from.off + (now.off - from.off) * s; } else { min = now.off; lon = wrap(lon + d * .0006); }
      if (t > hold) go(cities[(cities.indexOf(now) + 1) % cities.length]);
    }
    draw(t); if (!raf) raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf && seen && !calm) raf = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { hold = Math.max(hold, performance.now() + 2500); wake(); } }).observe(box);
  new ResizeObserver(() => { if (calm) draw(0); }).observe(box);
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '900px' }); near.observe(box);
})();
