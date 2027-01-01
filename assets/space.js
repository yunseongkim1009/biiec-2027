/* The live Earth and the room planets, shared with the BIIEC control room.
   Earth imagery: NASA. Without WebGL, or with reduced motion, still pictures show instead. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const program = (gl, vert, frag) => {
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    return prog;
  };
  const texture = (gl, img) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return t;
  };
  const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  let earth;
  const earthMaps = () => earth ??= Promise.all(['assets/globe-night.webp', 'assets/globe-day.webp'].map(picture));

  // ---- Earth ----
  const EARTH_V = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
  const EARTH_F = `#version 300 es
precision highp float;
uniform vec2 size, mid; uniform float unit, r, lon, lat, sun, day, flare, stars;
uniform sampler2D night, light; out vec4 color;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 p = (gl_FragCoord.xy - size * .5) / unit, d = (p - mid) / r;
  float len = length(d), px = 1. / (unit * r);
  vec2 s2 = vec2(cos(sun), sin(sun));
  vec3 s = vec3(s2 * cos(day), sin(day));
  float toward = max(dot(d / max(len, .001), s2), 0.);
  // Always computed, so the texture derivatives are defined at the rim.
  vec3 n = vec3(d, sqrt(max(1. - len * len, 0.0004)));
  vec3 e = vec3(n.x, n.y * cos(lat) + n.z * sin(lat), n.z * cos(lat) - n.y * sin(lat));
  float a = atan(e.x, e.z);
  vec2 uv = vec2((lon + a) / 6.2831853 + .5, .5 + asin(clamp(e.y, -1., 1.)) / 3.1415927);
  vec2 gx = dFdx(uv), gy = dFdy(uv); gx.x -= round(gx.x); gy.x -= round(gy.x);
  vec3 dark = textureGrad(night, uv, gx, gy).rgb, lit = textureGrad(light, uv, gx, gy).rgb;
  float lamp = smoothstep(.2, .7, dot(dark, vec3(.4, .45, .15)));
  float sunny = smoothstep(-.12, .35, dot(n, s));
  float rim = pow(1. - n.z, 3.2);
  vec3 ground = vec3(.006, .014, .032) + dark * vec3(.32, .5, .95) * .55 + mix(vec3(1., .62, .2), vec3(1., .9, .72), lamp) * lamp * 2.1 * (1. - sunny);
  // Where day meets night the light turns warm, as it does from orbit.
  float edge = sunny * (1. - smoothstep(.0, .5, dot(n, s)));
  ground += lit * mix(vec3(.72, .84, 1.), vec3(1.25, .72, .42), edge * .7) * sunny * .95;
  ground += vec3(.12, .36, .85) * rim * (.28 + 1.5 * sunny + 1.1 * pow(toward, 5.));
  // Space, with the thin blue air around the globe.
  float h = max(len - 1., 0.) * r;
  vec2 cell = floor(p * 1.7), at = fract(p * 1.7) - .5;
  float star = hash(cell), twinkle = smoothstep(.09, 0., length(at - (vec2(hash(cell + 7.), hash(cell + 3.)) - .5) * .7)) * step(.93, star) * (star - .9) * 6.;
  vec2 fine = floor(p * 4.3), in4 = fract(p * 4.3) - .5;
  // A faint Milky Way across the sky, with more small stars inside it.
  float band = exp(-pow((p.y - 9. - p.x * .34) / 9., 2.)), dust = hash(fine);
  float small = smoothstep(.13, 0., length(in4 - (vec2(hash(fine + 7.), hash(fine + 3.)) - .5) * .6)) * step(.955 - band * .06, dust) * (.12 + .4 * hash(fine + 11.));
  vec3 tint = mix(vec3(1., .82, .6), vec3(.68, .82, 1.), hash(cell + 13.));
  vec3 space = vec3(.010, .016, .032) + vec3(.022, .028, .05) * band * stars + (tint * twinkle * 1.25 + vec3(.8, .88, 1.) * small) * stars * smoothstep(0., 9., h);
  space += vec3(.16, .44, 1.) * (exp(-h / .7) * .75 + exp(-h / 3.6) * .3) * (.3 + 1.2 * pow(toward, 4.));
  // Thin layers of dawn hugging the rim near the sun: red, then gold, then blue.
  float dawn = pow(toward, 26.) * min(flare, 1.);
  space += (vec3(1., .26, .07) * exp(-h / .5) * .9 + vec3(1., .62, .25) * exp(-h / 1.3) * .35) * dawn;
  float inside = smoothstep(px, -px, len - 1.);
  vec3 c = mix(space, ground, inside);
  // The sun coming over the rim, spreading along it.
  vec2 q = p - (mid + s2 * r * 1.004);
  float along = abs(dot(q, vec2(-s2.y, s2.x))), up = dot(q, s2), D = length(q);
  float glow = exp(-D / 2.2) * 1.5 + exp(-D / 11.) * .55 + exp(-D / 34.) * .22;
  glow += exp(-along / 17.) * exp(-abs(len - 1.) * r / .55) * 1.1;
  c += mix(vec3(1., .66, .2), vec3(1., .95, .82), exp(-D / 3.2)) * glow * flare * mix(1., .35, inside);
  c = c / (1. + max(c - .75, 0.));
  color = vec4(pow(c, vec3(.92)) + (hash(gl_FragCoord.xy * .37) - .5) / 160., 1.);
}`;
  /* data-view: r and lon, lat, sun, day, flare, drift. data-top and data-top-small: where the
     horizon sits, in pixels from the top of the canvas (wide screens, then phones). */
  function globe(el) {
    const gl = el.getContext('webgl2', { antialias: false });
    const prog = gl && program(gl, EARTH_V, EARTH_F);
    if (!prog) return null;
    const at = n => gl.getUniformLocation(prog, n), v = JSON.parse(el.dataset.view), rad = Math.PI / 180;
    const names = ['size', 'mid', 'unit', 'r', 'lon', 'lat', 'sun', 'day', 'flare', 'stars'], loc = Object.fromEntries(names.map(n => [n, at(n)]));
    let ready = false, seen = false, frame = 0, last = 0, began = 0, lon = v.lon;
    const draw = time => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const k = Math.min(devicePixelRatio, 1.5, 1920 / w), W = Math.round(w * k), H = Math.round(h * k);
      if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
      const unit = Math.min(w / 100, h / 56.25), top = +(w > 700 ? el.dataset.top : el.dataset.topSmall);
      // The sun comes up over the horizon in the first few seconds.
      const t = calm ? 1 : Math.min(1, (time - began) / 3200), up = 1 - (1 - t) ** 3;
      gl.viewport(0, 0, W, H);
      gl.uniform2f(loc.size, W, H); gl.uniform1f(loc.unit, unit * k); gl.uniform1f(loc.r, v.r);
      gl.uniform2f(loc.mid, 0, (h / 2 - top) / unit - v.r - (1 - up) * 3);
      gl.uniform1f(loc.lon, lon * rad); gl.uniform1f(loc.lat, v.lat * rad); gl.uniform1f(loc.sun, (v.sun + (1 - up) * 8) * rad);
      gl.uniform1f(loc.day, (v.day - (1 - up) * 14) * rad); gl.uniform1f(loc.flare, v.flare * up); gl.uniform1f(loc.stars, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = time => {
      frame = 0;
      if (!ready || !seen) return;
      if (time - last > 31) { lon += v.drift * Math.min(.1, (time - last) / 1000); last = time; draw(time); }
      if (!calm) frame = requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(el);
    new ResizeObserver(() => { last = 0; if (ready && seen) wake(); }).observe(el);
    el.addEventListener('webglcontextlost', () => { ready = false; el.classList.remove('ready'); el.parentElement.classList.remove('has-globe'); });
    earthMaps().then(maps => {
      maps.forEach((img, i) => {
        gl.activeTexture(gl.TEXTURE0 + i); texture(gl, img);
        const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
        if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        gl.uniform1i(at(i ? 'light' : 'night'), i);
      });
      ready = true; began = performance.now(); draw(began); el.classList.add('ready'); el.parentElement.classList.add('has-globe'); wake();
    }, () => {});
  }

  // ---- Planets: one hidden canvas draws them all ----
  const PLANET_V = `#version 300 es
in vec2 p; out vec2 d; void main() { d = p / .985; gl_Position = vec4(p, 0., 1.); }`;
  const PLANET_F = `#version 300 es
precision highp float;
in vec2 d; uniform sampler2D map; uniform float tilt, turn, px; uniform vec3 air; out vec4 color;
vec3 ground(vec2 q) {
  vec3 n = vec3(q, sqrt(max(1. - dot(q, q), 0.)));
  float c = cos(tilt), s = sin(tilt), a = cos(turn), b = sin(turn);
  vec3 p = vec3(n.x * c + n.y * s, n.y * c - n.x * s, n.z);
  return vec3(p.x * a + p.z * b, p.y, p.z * a - p.x * b);
}
vec2 at(vec3 p) { return vec2(atan(p.x, p.z) / 6.2831853 + .5, clamp(.5 + asin(clamp(p.y, -1., 1.)) / 3.1415927, .004, .996)); }
float height(vec2 q) { return textureLod(map, at(ground(q)) * vec2(1., .5), 0.).r * 2. - 1.; }
void main() {
  float r2 = dot(d, d);
  vec2 uv = at(ground(d)), gx = dFdx(uv), gy = dFdy(uv); gx.x -= round(gx.x); gy.x -= round(gy.x);
  vec3 col = pow(textureGrad(map, uv * vec2(1., .5) + vec2(0., .5), gx * vec2(1., .5), gy * vec2(1., .5)).rgb, vec3(2.2));
  float e = .008, h = height(d);
  vec3 n = vec3(d, sqrt(max(1. - r2, 0.))), sun = normalize(vec3(-.55, .5, .68));
  vec3 rough = normalize(n - vec3(height(d + vec2(e, 0.)) - h, height(d + vec2(0., e)) - h, 0.) / e * .05);
  float base = dot(sun, n), lit = pow(clamp((dot(sun, rough) + .12) / 1.05, 0., 1.), .8) * clamp((base + .2) / .4, 0., 1.);
  col = col * (lit * 1.18 + .012) + air * pow(1. - n.z, 3.) * clamp(base + .12, 0., 1.) * 1.2;
  col /= 1. + max(col - .85, 0.);
  float edge = clamp((1. - sqrt(r2)) / px + .5, 0., 1.);
  color = vec4(pow(clamp(col, 0., 1.), vec3(1. / 2.2)) * edge, edge);
}`;
  const LOOK = { a: [.35, '#ffe9b0'], b: [.2, '#ffc4b0'], c: [.1, '#c0ffee'], d: [-.45, '#d4e8ff'], e: [.5, '#ecdcff'], moon: [0, '#ffffff'] };
  function planets(list) {
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { antialias: false });
    const prog = gl && program(gl, PLANET_V, PLANET_F);
    if (!prog) return;
    const loc = Object.fromEntries(['tilt', 'turn', 'px', 'air'].map(n => [n, gl.getUniformLocation(prog, n)]));
    const maps = {}, seen = new Set();
    let frame = 0, last = 0;
    const tick = time => {
      frame = seen.size ? requestAnimationFrame(tick) : 0;
      if (time - last < 31) return;
      last = time;
      for (const el of seen) {
        const name = el.dataset.planet, size = Math.min(700, Math.round(el.clientWidth * Math.min(devicePixelRatio, 2)));
        if (!maps[name] || !size) continue;
        if (el.width !== size) el.width = el.height = size;
        if (canvas.height < size) canvas.width = canvas.height = size;
        const [tilt, air] = LOOK[name];
        gl.viewport(0, canvas.height - size, size, size);
        gl.bindTexture(gl.TEXTURE_2D, maps[name]);
        gl.uniform1f(loc.tilt, tilt); gl.uniform1f(loc.turn, -.13 * time / 1000 - (window.planetSpin || 0) - (el.spin || 0)); gl.uniform1f(loc.px, 2 / size);
        gl.uniform3f(loc.air, ...[1, 3, 5].map(i => (parseInt(air.slice(i, i + 2), 16) / 255) ** 2.2));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const c = el.getContext('2d'); c.clearRect(0, 0, size, size); c.drawImage(canvas, 0, 0, size, size, 0, 0, size, size);
      }
    };
    const io = new IntersectionObserver(es => {
      for (const { target: el, isIntersecting: on } of es) {
        if (!on) { seen.delete(el); continue; }
        seen.add(el);
        const n = el.dataset.planet;
        if (!(n in maps)) { maps[n] = null; picture(`assets/planets/${n}-map.webp`).then(i => { maps[n] = texture(gl, i); }, () => {}); }
      }
      if (seen.size && !frame) frame = requestAnimationFrame(tick);
    }, { rootMargin: '80px' });
    list.forEach(el => io.observe(el));
  }

  const begin = () => {
    document.querySelectorAll('canvas.globe').forEach(el => {
      // Each Earth is set up only when it's nearly on screen.
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); globe(el); } }, { rootMargin: '400px' });
      io.observe(el);
    });
    if (!calm) planets(document.querySelectorAll('canvas[data-planet]'));
  };
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
})();
