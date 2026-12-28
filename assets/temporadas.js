/* Lo que se mueve en la calle según la temporada: Reyes en camello, Cupido, la fiesta de Nochevieja,
   paseantes de verano, fuegos artificiales, humo y lo que cae del cielo (hojas, pétalos, confeti).
   Las figuras son renders 3D (fuentes-3d/gente_calle.py). Lo dibuja fachada.js en cada fotograma. */
(function () {
  const BASE = 'assets/img/fachada/', TAU = Math.PI * 2, azar = (a, b) => a + Math.random() * (b - a), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const G = window.FIGURAS || {};
  // ---------- de metros en la calle a sitio en la imagen (misma cámara que el render) ----------
  const an = Math.atan2(19.7, 45), S = Math.sin(an), K = Math.cos(an);
  const fondo = (x, y) => (x + 20) * S + (y + 45) * K;
  const punto = (x, y, z) => { const d = fondo(x, y); return [.5 + ((x + 20) * K - (y + 45) * S) / d / 1.12, .5 - ((z - 7.2) / d - .05) / .8]; };
  const metro = (x, y) => 1 / fondo(x, y) / 1.12;                           // ancho de un metro, en fracción de la imagen
  const enX = (f, y) => { const u = (f - .5) * 1.12, Y = y + 45; return (u * Y * K + Y * S) / (K - u * S) - 20; };   // qué x se ve en esa columna
  const suelo = y => (y < -4.35 && y > -14.3 ? -.15 : 0);

  const im = {}, cargar = n => im[n] || (im[n] = (() => { const o = { i: null }; const i = new Image(); i.onload = () => { o.i = i; }; i.src = BASE + n + '.webp'; return o; })());
  const tenidas = {};
  const hoja = (g, mom) => {   // de día y de noche hay luz propia; al atardecer se tiñe la de día
    if (mom !== 'tarde') return cargar(`gente-${g}-${mom}`).i;
    if (tenidas[g]) return tenidas[g]; const i = cargar(`gente-${g}-dia`).i; if (!i) return null;
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#eeb096'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(i, 0, 0); return tenidas[g] = c;
  };
  const capa = document.createElement('canvas'), cx = capa.getContext('2d');
  const somb = document.createElement('canvas'), sx = somb.getContext('2d');

  function figura(c, v, g, n, fase, x, y, o = {}) {
    const F = G[g], im_ = hoja(g, v.mom); if (!F || !im_) return; const fila = F.n.indexOf(n); if (fila < 0) return;
    const [px, py] = punto(x, y, o.z != null ? o.z : suelo(y)), m = metro(x, y) * v.W * v.dpr * (o.k || 1), w = F.aw * m, h = F.ah * m, X = px * v.W * v.dpr, Y = py * v.H * v.dpr, f = ((Math.floor(fase * 12) % 12) + 12) % 12;
    if (X < -v.MG * v.dpr - w || X > (v.W + v.MG) * v.dpr + w) return;
    if (!o.z) {   // sombra
      c.save(); c.translate(X, Y);
      if (v.mom === 'dia') {
        somb.width = F.w; somb.height = F.h; sx.drawImage(im_, f * F.w, fila * F.h, F.w, F.h, 0, 0, F.w, F.h); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#0b1030'; sx.fillRect(0, 0, F.w, F.h); sx.globalCompositeOperation = 'source-over';
        c.globalAlpha = .30; c.transform(o.flip ? -1 : 1, 0, -.82, .27, 0, 0); c.drawImage(somb, -w / 2, -h * F.pie, w, h);
      } else { c.globalAlpha = .34; c.fillStyle = '#05071c'; c.beginPath(); c.ellipse(0, -.01 * m, (o.ancho || .30) * m, (o.ancho || .30) * m * .24, 0, 0, TAU); c.fill(); }
      c.restore();
    }
    c.save(); c.translate(X, Y); if (o.flip) c.scale(-1, 1); c.drawImage(im_, f * F.w, fila * F.h, F.w, F.h, -w / 2, -h * F.pie, w, h); c.restore();
  }
  // los coches tapan a quien pasa por detrás
  function conCoches(v, mascara, pinta) {
    const m = cargar('coches-' + mascara).i; if (!m) return; const y0 = Math.floor(v.H * v.dpr * .5), W = v.cv.width, H = v.cv.height - y0;
    if (capa.width !== W || capa.height !== H) { capa.width = W; capa.height = H; } cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); cx.save(); cx.translate(v.MG * v.dpr, -y0); pinta(cx);
    cx.globalCompositeOperation = 'destination-out'; cx.drawImage(m, -.3 * v.W * v.dpr, 0, 1.6 * v.W * v.dpr, v.H * v.dpr); cx.restore();   // la silueta de los coches abarca también los lados
    v.cxG.save(); v.cxG.setTransform(1, 0, 0, 1, 0, 0); v.cxG.drawImage(capa, 0, y0); v.cxG.restore();
  }
  const visto = (v, y, margen) => [enX(-v.X / v.W, y) - margen, enX((v.vw - v.X) / v.W, y) + margen];

  // ---------- 5 de enero: los tres Reyes ----------
  let reyesT = 0;
  function reyes(v, now) {
    const y = -9.1, [a, b] = visto(v, y, 3), vel = 1.25, sep = 5.6, dur = (b - a + sep * 2) / vel; if (!reyesT) reyesT = now - (v.vw < 700 ? 1500 : 6500); let t = (now - reyesT) / 1000; if (t > dur + 5) { reyesT = now; t = 0; }
    conCoches(v, 'A', c => ['r3', 'r2', 'r1'].forEach((n, i) => figura(c, v, 'reyes', n, t * .74 + i * .31, a + t * vel - (2 - i) * sep, y, { ancho: 1.3, k: 1.18 })));
  }
  // ---------- verano: gente paseando ----------
  let paseo = null;
  function verano(v, now) {
    if (!paseo) paseo = [['v1', -3.95, 1, .0], ['v2', -3.95, 1, .035], ['v5', -15.4, -1, .30], ['v7', -15.5, -1, .335], ['v6', -3.95, 1, .45], ['v4', -16.3, 1, .55], ['v3', -3.95, 1, .74], ['v8', -4.0, 1, .765], ['v4', -3.9, -1, .20], ['v3', -15.3, -1, .72], ['v2', -16.4, 1, .12], ['v6', -15.4, -1, .92], ['v1', -16.3, 1, .84], ['v5', -3.9, -1, .60]].map(p => ({ n: p[0], y: p[1], s: p[2], o: p[3], vel: 1.02 + Math.random() * .06 }));
    const pon = (c, l) => l.sort((p, q) => q.y - p.y).forEach(p => { const [a, b] = v.MG ? visto(v, p.y, 1.5) : [-20, 26], A = Math.min(-20, a), L = Math.max(26, b) - A; let x = ((p.o * L + p.s * now / 1000 * p.vel) % L + L) % L + A; const nino = p.n === 'v7' || p.n === 'v8'; figura(c, v, 'paseo', p.n, now / 1000 * (nino ? 1.05 : .86) + p.o * 7, x, p.y, { flip: p.s < 0, z: undefined }); });
    conCoches(v, 'B', c => pon(c, paseo.filter(p => p.y > -10))); pon(v.cxG, paseo.filter(p => p.y < -10));
  }
  // ---------- 31 de diciembre: fiesta en la calle ----------
  const FIESTA = [[-14.2, -7.2], [-12.6, -6.1], [-11.4, -8.6], [-10.1, -6.6], [-8.6, -7.8], [-7.4, -6.6], [-6.2, -8.4], [-4.9, -7.2], [-3.5, -6.5], [-2.5, -8.8], [-1.2, -6.1], [-.1, -7.6], [1.2, -9.0], [1.7, -6.9], [3.3, -7.4], [4.6, -8.8], [5.1, -7.0], [6.9, -7.9], [7.8, -6.2], [9.0, -7.7], [10.4, -6.3], [11.6, -8.6], [12.9, -6.8], [14.6, -7.9], [16.3, -6.4], [18.4, -7.9], [20.6, -6.8],
    [-5.6, -11.2], [-3.9, -12.4], [-1.9, -11.0], [.3, -12.2], [2.4, -11.3], [4.4, -12.6], [6.3, -11.0], [8.4, -12.3], [10.9, -11.2], [-8.7, -11.4], [13.4, -12.0], [-1.0, -14.9], [3.1, -15.2], [6.8, -14.9], [-4.6, -15.0], [-13.4, -9.4], [-9.3, -9.6], [-6.9, -10.0], [-2.9, -9.9], [.4, -10.3], [3.4, -10.1], [5.6, -9.9], [7.4, -9.6], [9.6, -9.4], [12.4, -10.2], [-.6, -8.4], [2.6, -8.3], [15.4, -9.7], [17.4, -10.6], [22.4, -8.3], [-10.8, -12.8], [1.4, -13.6], [5.4, -13.8], [9.6, -14.4]]
    .map(([x, y], i) => ({ x, y, n: 'n' + (1 + (i * 7) % 10), f: (i * .37) % 1, v: .78 + (i * .13) % .26, flip: i % 3 === 1 })).sort((a, b) => b.y - a.y);
  function fiesta(v, now) { const t = now / 1000; FIESTA.forEach(p => figura(v.cxG, v, 'fiesta', p.n, v.quieto ? p.f : t * p.v + p.f, p.x, p.y, { flip: p.flip, k: 1.08 })); humo(v, now, 5.9, -5.6, .9, 1.5); }

  // ---------- fuegos artificiales (por detrás de los tejados) ----------
  let flashes = [], cohetes = [], chispas = [], sigCohete = 0, brillo = 0, tonoB = '255,220,160', ultF = 0;
  const TONOS = [['255,214,120', '255,170,60'], ['255,90,110', '255,190,190'], ['120,190,255', '220,240,255'], ['140,255,170', '240,255,200'], ['220,140,255', '255,210,255'], ['255,255,245', '255,214,120']];
  function fuegos(v, now) {
    const dt = Math.min(.06, (now - ultF) / 1000 || .03); ultF = now; const c = v.cxD, e = v.W * v.dpr, izq = -v.X / v.W, der = (v.vw - v.X) / v.W;
    if (now > sigCohete) { sigCohete = now + (Math.random() < .25 ? 160 : azar(520, 1300)); cohetes.push({ x: azar(Math.max(v.MG ? -1 : .04, izq + .04), (v.MG ? der : Math.min(1.01, der)) - .04), y: .40, a: v.Y > 0 ? azar(.13, .26) : azar(Math.max(.035, -v.Y / v.H + .05), .24), dx: azar(-.02, .02), T: TONOS[Math.floor(Math.random() * TONOS.length)], k: Math.random() }); }
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    cohetes = cohetes.filter(r => {
      const vy = Math.max(.05, (r.y - r.a) * 1.9); r.y -= vy * dt; r.x += r.dx * dt; c.strokeStyle = 'rgba(255,220,160,.75)'; c.lineWidth = 1.6 * v.dpr; c.beginPath(); c.moveTo(r.x * e, r.y * v.H * v.dpr); c.lineTo(r.x * e, (r.y + .02) * v.H * v.dpr); c.stroke();
      if (r.y > r.a + .012) return true;
      const n = r.k < .2 ? 60 : 130, R = azar(.085, .135) * (r.k > .85 ? 1.35 : 1) * (v.Y > 0 ? .72 : 1);
      for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.random() * .05, u = r.k < .2 ? 1 : Math.sqrt(Math.random()) * .75 + .3; chispas.push({ x: r.x, y: r.y * v.H / v.W, vx: Math.cos(a) * u * R * 2.5, vy: Math.sin(a) * u * R * 2.5, t: 0, d: azar(1.3, 2.1) * (r.k > .7 ? 1.35 : 1), c: r.T[i % 2], cae: r.k > .7 ? .07 : .035 }); }
      flashes.push({ x: r.x, y: r.y * v.H / v.W, t: 0, c: r.T[0] });
      brillo = 1; tonoB = r.T[0]; return false;
    });
    chispas = chispas.filter(s => {
      s.t += dt; if (s.t > s.d) return false; const fr = Math.exp(-2.0 * dt); s.vx *= fr; s.vy = s.vy * fr + s.cae * dt; const x0 = s.x, y0 = s.y; s.x += s.vx * dt; s.y += s.vy * dt; const q = 1 - s.t / s.d, cola = .10 / dt;
      c.strokeStyle = `rgba(${s.c},${(q * (q < .4 && Math.random() < .35 ? .3 : 1)).toFixed(2)})`; c.lineWidth = (1.1 + 1.7 * q) * v.dpr; c.beginPath(); c.moveTo((s.x - (s.x - x0) * cola * 1.3) * e, (s.y - (s.y - y0) * cola * 1.3) * e); c.lineTo(s.x * e, s.y * e); c.stroke(); return true;
    });
    flashes = flashes.filter(f => { f.t += dt; if (f.t > .9) return false; const q = 1 - f.t / .9, R = (.05 + .10 * f.t) * e, g = c.createRadialGradient(f.x * e, f.y * e, 0, f.x * e, f.y * e, R); g.addColorStop(0, `rgba(${f.c},${(.75 * q * q).toFixed(3)})`); g.addColorStop(1, `rgba(${f.c},0)`); c.fillStyle = g; c.fillRect(f.x * e - R, f.y * e - R, R * 2, R * 2); return true; });
    if (chispas.length > 1300) chispas.splice(0, chispas.length - 1300);
    c.globalCompositeOperation = 'source-over';
    brillo *= Math.exp(-2.6 * dt); if (brillo > .04) { const x = v.cxF, g = x.createRadialGradient(.5 * e, .42 * v.H * v.dpr, 0, .5 * e, .42 * v.H * v.dpr, .41 * v.H * v.dpr); g.addColorStop(0, `rgba(${tonoB},${(.15 * brillo).toFixed(3)})`); g.addColorStop(1, `rgba(${tonoB},0)`); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(0, 0, v.cv.width, v.cv.height); x.globalCompositeOperation = 'source-over'; }
  }

  // ---------- 14 de febrero: Cupido revolotea y lanza corazones ----------
  const cora = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y + r * .9); c.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .8, y - r * 1.15, x, y - r * .35); c.bezierCurveTo(x + r * .8, y - r * 1.15, x + r * 1.5, y - r * .1, x, y + r * .9); c.fill(); };
  let corazones = [], flecha = null, sigFlecha = 0, cupAnt = null, mira = 1, ultC = 0;
  function cupido(v, now) {
    const dt = Math.min(.06, (now - ultC) / 1000 || .03); ultC = now; const t = v.quieto ? 4 : now / 1000, c = v.cxG, W = v.W * v.dpr, H = v.H * v.dpr;
    const x = .492 + .135 * Math.sin(t * .31) + .02 * Math.sin(t * 1.1), y = .335 + .17 * Math.sin(t * .23 + 1.2) + .012 * Math.sin(t * 2.6), vx = Math.cos(t * .31) * .135 * .31 + Math.cos(t * 1.1) * .022;
    if (Math.abs(vx) > .012) mira = vx < 0 ? 1 : -1; const F = G.cupido, i = hoja('cupido', v.mom); if (!F || !i) return; const alto = .108 * H, w = alto * F.w / F.h;
    if (now > sigFlecha && !flecha) { if (sigFlecha && !v.quieto) { const V = Object.values(v.D.huecos), h = V[Math.floor(Math.random() * 9)], cx_ = (h[0][0] + h[2][0]) / 2, cy_ = (h[0][1] + h[2][1]) / 2; flecha = { x0: x - mira * w * .42 / W, y0: y, x1: cx_, y1: cy_, t: 0 }; mira = cx_ < x ? 1 : -1; } sigFlecha = now + azar(3800, 6500); }
    if (flecha) {
      flecha.t += dt / .55; const u = Math.min(1, flecha.t), fx = flecha.x0 + (flecha.x1 - flecha.x0) * u, fy = flecha.y0 + (flecha.y1 - flecha.y0) * u - .02 * Math.sin(u * Math.PI); c.fillStyle = '#e8203a'; cora(c, fx * W, fy * H, .0052 * W); if (Math.random() < .7) corazones.push({ x: fx, y: fy, vx: 0, vy: .01, r: azar(.0014, .0026), t: 0, d: .8 });
      if (u >= 1) { for (let k = 0; k < 16; k++) { const a = azar(0, TAU); corazones.push({ x: fx, y: fy, vx: Math.cos(a) * azar(.01, .045), vy: Math.sin(a) * azar(.01, .045) - .03, r: azar(.0025, .0058), t: 0, d: azar(1.6, 2.8) }); } flecha = null; }
    }
    corazones = corazones.filter(s => { s.t += dt; if (s.t > s.d) return false; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .985; c.globalAlpha = Math.min(1, (1 - s.t / s.d) * 1.6); c.fillStyle = s.r > .004 ? '#ff5c7c' : '#e8203a'; cora(c, s.x * W, s.y * H, s.r * W); return true; }); c.globalAlpha = 1;
    c.save(); c.translate(x * W, y * H); c.rotate(-mira * .05 + Math.sin(t * 2.6) * .03); if (mira < 0) c.scale(-1, 1); c.drawImage(i, ((Math.floor(t * 15) % 12)) * F.w, 0, F.w, F.h, -w / 2, -alto / 2, w, alto); c.restore();
  }

  // ---------- humo (barbacoa, castañas) ----------
  function humo(v, now, x, y, z, k) {
    if (v.quieto) return; const [px, py] = punto(x, y, z), m = metro(x, y) * v.W * v.dpr, c = v.cxG;
    for (let i = 0; i < 9; i++) { const a = (now * .00022 + i / 9) % 1, r = m * k * (.10 + .38 * a), X = px * v.W * v.dpr + m * k * (Math.sin(a * 5 + i * 2) * .16 + a * .7), Y = py * v.H * v.dpr - a * m * k * 2.1, g = c.createRadialGradient(X, Y, 0, X, Y, r), t = v.mom === 'noche' ? '176,170,190' : '245,245,248'; g.addColorStop(0, `rgba(${t},${(.30 * (1 - a) * Math.min(1, a * 8)).toFixed(3)})`); g.addColorStop(1, `rgba(${t},0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }
  }

  // ---------- lo que cae: hojas, pétalos, corazones, confeti ----------
  const LLUVIA = {
    otono: { n: 70, c: ['#c4501a', '#d98a1e', '#8a4518', '#a32617', '#e0a02c'], f: 'hoja', r: [4, 8], v: [26, 58], copa: .72 },
    primavera: { n: 46, c: ['#f7b9cb', '#fbd9e2', '#f39ab6', '#fff1f4'], f: 'petalo', r: [2.4, 4.4], v: [18, 40], copa: .6 },
    sanjordi: { n: 26, c: ['#c4101f', '#a30a18', '#e03040'], f: 'petalo', r: [2.8, 4.8], v: [18, 38], copa: 0 },
    sanvalentin: { n: 30, c: ['#e8203a', '#ff7f9c', '#ffb3c4'], f: 'corazon', r: [3, 6], v: [16, 34], copa: 0 },
    cumple: { n: 90, c: ['#e2334a', '#ffc72e', '#2d6cdf', '#3bb273', '#ff7fb0', '#8d5bd6'], f: 'confeti', r: [2.6, 4.6], v: [34, 72], copa: 0 },
    nochevieja: { n: 80, c: ['#ffd15c', '#ffffff', '#e2334a', '#4f8dff', '#ffe9a8'], f: 'confeti', r: [2.4, 4.2], v: [34, 70], copa: 0 },
  };
  const ARBOLES = [[9.9, -3.2], [19.8, -3.2], [-22.3, -3.2], [30, -3.2]]; let gotas = null, tipo = '';
  function nace(L, v, arriba) {
    const g = { r: azar(...L.r), v: azar(...L.v), f: azar(0, 6), g: azar(0, 6), w: azar(-2.2, 2.2), c: L.c[Math.floor(Math.random() * L.c.length)], t: 0, fin: v.vh + 12 };
    if (Math.random() < L.copa) { const [x, y] = ARBOLES[Math.floor(Math.random() * ARBOLES.length)], p = punto(x + azar(-2.6, 2.6), y + azar(-1, 1), azar(5, 9.5)), s = punto(x, azar(-8, -1), 0); g.x = p[0] * v.W + v.X; g.y = p[1] * v.H + v.Y; g.fin = s[1] * v.H + v.Y; }
    else { g.x = Math.random() * v.vw; g.y = arriba ? -10 : Math.random() * v.vh; if (L.copa) g.fin = azar(.72, 1.02) * v.vh; }
    return g;
  }
  function cae(c, v, now, dt) {
    const L = LLUVIA[v.temp]; if (!L || v.quieto) return; if (tipo !== v.temp || !gotas) { tipo = v.temp; gotas = Array.from({ length: Math.round(L.n * lim(v.vw / 1300, .5, 1.25)) }, () => nace(L, v, false)); }
    const vi = Math.sin(now * .0003) * 16 + 10, esc = v.nr; c.save();
    gotas.forEach((g, i) => {
      g.t += dt; g.f += dt * 1.7; g.g += g.w * dt; const pos = g.y >= g.fin; if (!pos) { g.y += g.v * dt * (1 + .35 * Math.sin(g.f * 1.3)); g.x += (Math.sin(g.f) * 26 + vi) * dt; g.p = 0; } else { g.p += dt; if (g.p > 1.6 || g.y > v.vh) { gotas[i] = nace(L, v, true); return; } }
      c.globalAlpha = Math.min(1, g.t * 2) * (pos ? 1 - g.p / 1.6 : .95); c.fillStyle = g.c; c.setTransform(esc, 0, 0, esc, g.x * esc, g.y * esc); c.rotate(g.g); const a = Math.max(.18, Math.abs(Math.cos(g.f * 1.4))), r = g.r;
      if (L.f === 'corazon') { c.scale(.75 + a * .25, 1); cora(c, 0, 0, r); } else if (L.f === 'confeti') { c.scale(1, a); c.fillRect(-r * .7, -r * .45, r * 1.4, r * .9); }
      else if (L.f === 'petalo') { c.scale(1, .35 + a * .6); c.beginPath(); c.ellipse(0, 0, r, r * .62, 0, 0, TAU); c.fill(); }
      else { c.scale(1, .3 + a * .7); c.beginPath(); c.moveTo(-r * 1.1, 0); c.quadraticCurveTo(-r * .2, -r * .95, r * 1.1, 0); c.quadraticCurveTo(-r * .2, r * .95, -r * 1.1, 0); c.fill(); c.strokeStyle = 'rgba(60,25,8,.45)'; c.lineWidth = .7; c.beginPath(); c.moveTo(-r * 1.5, 0); c.lineTo(r * .8, 0); c.stroke(); }
    });
    c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  }

  // v = { temp, mom, cxF, cxD, cv, W, H, X, Y, dpr, vw, vh, D, quieto, t }
  const GRUPO = { reyes: 'reyes', verano: 'paseo', nochevieja: 'fiesta', sanvalentin: 'cupido' };
  window.Temporadas = {
    pinta(v, now) {
      if (v.temp === 'reyes') { if (v.quieto) now = (reyesT = 1) + (visto(v, -9.1, 3)[1] - visto(v, -9.1, 3)[0]) * 520; reyes(v, now); }
      else if (v.temp === 'verano') verano(v, v.quieto ? 9000 : now);
      else if (v.temp === 'nochevieja') { if (!v.quieto && v.mom !== 'dia' && (v.t.h > 12 || v.t.h < 6 || v.forzada)) fuegos(v, now); fiesta(v, now); }
      else if (v.temp === 'sanvalentin') cupido(v, now);
      else if (v.temp === 'otono') humo(v, now, 4.82, -2.0, 3.05, .8);
    },
    cae, precarga(temp, mom) { const g = GRUPO[temp]; if (g) cargar(`gente-${g}-${mom === 'tarde' ? 'dia' : mom}`); if (temp === 'reyes') cargar('coches-A'); if (temp === 'verano') cargar('coches-B'); },
    reinicia() { reyesT = 0; gotas = null; cohetes = []; chispas = []; flashes = []; corazones = []; flecha = null; sigFlecha = 0; },
  };
})();
