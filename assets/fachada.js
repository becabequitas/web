/* Portada: la calle y la casa-museo.
   La imagen es un render 3D (hay una por momento del día y por temporada); encima se dibujan
   las escenas de las ventanas, el trineo y la nieve. Medidas y posiciones: fachada-datos.js */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {}, D = window.FACHADA, $ = s => document.querySelector(s);
  const calle = $('#calle'), toma = $('#toma'), ciudad = $('#ciudad'), BASE = 'assets/img/fachada/';
  const q = new URLSearchParams(location.search), azar = (a, b) => a + Math.random() * (b - a);
  const suave = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

  // ---------- menú: cada ventana con luz lleva a un sitio ----------
  const MUSEO = { t: 'Museo', s: 'Entrar', href: M.route('sala') };
  const MENU = [
    { h: 'pu',  ...MUSEO },
    { h: 'e1',  ...MUSEO, copia: true },
    { h: 'e2',  ...MUSEO, copia: true },
    { h: 'p2c', t: 'Obras', s: 'Cuadros y cerámica', panel: 'obras' },
    { h: 'p3b', t: 'Tienda', s: 'Láminas y originales', href: M.route('tienda') },
    { h: 'p1a', t: 'Contacto', s: 'Mi tarjeta', panel: 'tarjeta' },
    { h: 'b3', t: 'Opiniones', s: 'Déjame un post-it', panel: 'opiniones' },
    { h: 'buzon', t: 'Redes', s: 'Mi buzón', panel: 'buzon' },
  ];
  // el buzón de la acera: una capa aparte sobre la calle (fuentes-3d/buzon.py). capa = dónde va la imagen; huecos.buzon = la parte que se pincha
  const BUZON = { capa: [.385, .675, .465, .785] }; D.huecos.buzon = [[.4010, .6920], [.4252, .6920], [.4252, .7660], [.4010, .7660]];
  const caja = p => { const x = p.map(a => a[0]), y = p.map(a => a[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  toma.insertAdjacentHTML('beforeend', MENU.map(m => {
    const [x0, y0, x1, y1] = caja(D.huecos[m.h]), pc = v => (v * 100).toFixed(3) + '%';
    const st = `style="left:${pc(x0)};top:${pc(y0)};width:${pc(x1 - x0)};height:${pc(y1 - y0)}"`;
    const r = `<span class="halo"></span><span class="rotulo${m.copia ? ' copia' : ''}"><b>${M.esc(m.t)}</b><small>${M.esc(m.s)}</small></span>`;
    const ac = m.copia ? 'tabindex="-1" aria-hidden="true"' : `aria-label="${M.esc(m.t + ' · ' + m.s)}"`;
    return m.panel ? `<button type="button" class="ventana v-${m.h}" data-ventana="${m.panel}" ${st} ${ac}>${r}</button>` : `<a class="ventana" href="${M.esc(m.href)}" ${st} ${ac}>${r}</a>`;
  }).join(''));
  $('#indice').innerHTML = MENU.filter(m => !m.copia).map(m => m.panel ? `<button type="button" data-ventana="${m.panel}">${M.esc(m.t)}</button>` : `<a href="${M.esc(m.href)}">${M.esc(m.t)}</a>`).join('');
  document.addEventListener('click', e => { const b = e.target.closest('[data-ventana]'); if (!b) return; if (b.dataset.ventana === 'buzon' && !enLinks()) history.pushState(null, '', '/links'); Ventanas.abrir(b.dataset.ventana); });

  // becabequitas.com/links es una página propia con los enlaces (links/index.html). Al pinchar el buzón se abre aquí la hoja y se pone /links en la barra;
  // /#redes también abre la hoja. Sin barra final, para que las rutas relativas sigan saliendo de la raíz.
  const enLinks = () => /^\/links\/?$/.test(location.pathname), hojaBuzon = () => document.querySelector('dialog.vn[open][data-v="buzon"]');
  const porEnlace = () => { if (location.hash === '#redes') history.replaceState(null, '', '/links'); if (enLinks()) { if (!hojaBuzon()) Ventanas.abrir('buzon'); return true; } if (hojaBuzon()) Ventanas.cerrar(); return false; };
  addEventListener('hashchange', porEnlace); addEventListener('popstate', porEnlace);
  document.addEventListener('close', e => { if (e.target.matches('dialog.vn') && !e.target.open && enLinks()) history.replaceState(null, '', '/'); }, true);
  const buzon = new Image(); buzon.id = 'buzon'; buzon.alt = ''; toma.append(buzon); { const [x0, y0, x1, y1] = BUZON.capa; buzon.style.cssText = `left:${x0 * 100}%;top:${y0 * 100}%;width:${(x1 - x0) * 100}%;height:${(y1 - y0) * 100}%`; }
  function ponBuzon(tp, m) { const i = new Image(); i.onload = () => { buzon.src = i.src; buzon.classList.add('on'); }; i.src = `${BASE}buzon-${tp || 'normal'}-${m}.webp`; }

  // ---------- la hora en España: día, atardecer o noche ----------
  // salida y puesta de sol aproximadas en Madrid, a mitad de cada mes (hora local)
  const SOL = [[8.6, 18.2], [8.2, 18.8], [7.6, 19.4], [7.9, 20.8], [7.3, 21.3], [6.8, 21.8], [7.0, 21.7], [7.5, 21.2], [7.9, 20.4], [8.4, 19.6], [7.9, 18.0], [8.5, 17.9]];
  const madrid = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    return { mes: +p.month, dia: +p.day, h: +p.hour + +p.minute / 60 };
  };
  function momento(t) {
    if (['dia', 'tarde', 'noche'].includes(q.get('momento'))) return q.get('momento');
    const [sale, pone] = SOL[t.mes - 1];
    if (t.h >= sale + 0.5 && t.h < pone - 0.6) return 'dia';
    if ((t.h >= sale - 0.4 && t.h < sale + 0.5) || (t.h >= pone - 0.6 && t.h < pone + 0.4)) return 'tarde';
    return 'noche';
  }
  // temporada: decide la decoración (cada una es un render distinto de la calle)
  function temporada(t) {
    const forz = q.get('temporada') || (C.fachada || {}).temporada;
    if (forz && forz !== 'auto') return forz === 'navidad' ? 'navidad' : '';
    return t.mes === 12 || (t.mes === 1 && t.dia <= 6) ? 'navidad' : '';
  }
  let mom = '', temp = null;
  function aplicar() {
    const t = madrid(), m = momento(t), tp = temporada(t);
    if (m === mom && tp === temp) return;
    mom = m; temp = tp;
    calle.classList.remove('dia', 'tarde', 'noche', 'navidad'); calle.classList.add(m); if (tp) calle.classList.add(tp);
    $('#cielo').style.backgroundImage = `url(${BASE}cielo-${m}.webp)`;
    const grande = Math.max(W * (window.devicePixelRatio || 1), 0) > 1750 ? '' : '-m', im = new Image();
    im.onload = () => { ciudad.src = im.src; ciudad.classList.add('on'); ponBuzon(tp, mom); };
    // si falta el render de ese momento, el de noche
    im.onerror = () => { im.onerror = null; calle.classList.add('noche'); $('#cielo').style.backgroundImage = `url(${BASE}cielo-noche.webp)`; mom = 'noche'; tinta(); im.src = `${BASE}calle-${tp || 'normal'}-noche${grande}.webp`; };
    im.src = `${BASE}calle-${tp || 'normal'}-${m}${grande}.webp`;
    tinta(); copos = null; if (tp === 'navidad') nevar();
    if (tp !== 'navidad') ciudad.alt = 'Una calle con la casa-museo de BecaBequitas en el centro: fachada de piedra de cuatro plantas con buhardillas';
  }

  // ---------- encuadre: la casa siempre entera, y la calle llenando la pantalla ----------
  let W = 1, H = 1, X = 0, Y = 0, dpr = 1;
  const cvD = $('#detras'), cvF = $('#delante'), cxD = cvD.getContext('2d'), cxF = cvF.getContext('2d');
  const ED = caja(D.huecos.edificio), SUELO = ED[3];
  function encuadre() {
    const vw = innerWidth, vh = innerHeight, movil = vw < 700 || vw / vh < .9;
    const altoCasa = SUELO - ED[1], pie = movil ? Math.min(150, vh * .17) : Math.max(70, vh * .115), arriba = movil ? 108 : vh * .025;
    let h = (vh - pie - arriba) / altoCasa;                                   // que quepa de alto
    if (movil) h = Math.min(h, vw * 1.02 / (ED[2] - ED[0]) / D.ar);           // …y de ancho
    let w = h * D.ar; if (!movil && w < vw) { w = Math.min(vw, w * 1.14); h = w / D.ar; }
    H = h; W = w; const cx = (ED[0] + ED[2]) / 2;
    X = movil ? vw / 2 - cx * W : Math.max(vw - W, Math.min(0, vw / 2 - (cx + .03) * W)); if (W < vw) X = (vw - W) / 2;
    Y = vh - pie - SUELO * H; if (Y + H < vh) Y = vh - H;
    toma.style.cssText = `width:${W}px;height:${H}px;transform:translate(${X}px,${Y}px)`;
    toma.classList.toggle('borde', W < vw - 1);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    [cvD, cvF].forEach(c => { c.width = Math.round(W * dpr); c.height = Math.round(H * (c === cvD ? .5 : 1) * dpr); }); cvD.style.height = '50%';
    // con el cielo del render recortado, el cielo de fondo llega hasta los tejados
  }
  addEventListener('resize', () => { encuadre(); });

  // ---------- escenas de las ventanas ----------
  const carga = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  let vidrio = null; const EST = [];
  const aux = document.createElement('canvas'), ax = aux.getContext('2d');
  function dibujaEscena(e, now) {
    const t = (now - e.t0) / 1000, dur = e.d.n / 6, luz = Math.min(suave(t / .5), 1 - suave((t - dur - e.cola) / .7));
    if (t > dur + e.cola + .7) { e.t0 = 0; e.sig = now + azar(5000, 19000); e.im = null; return; }
    if (luz <= 0 || !e.im) return;
    const f = Math.min(e.d.n - 1, t * 6), i = Math.floor(f), k = f - i, [x0, y0, x1, y1] = e.d.caja, cw = e.d.w, ch = e.d.h;
    aux.width = cw * 1.5; aux.height = ch * 1.5; const w = aux.width, h = aux.height;
    const cel = n => [n % e.d.col * cw, Math.floor(n / e.d.col) * ch, cw, ch, 0, 0, w, h];
    ax.globalCompositeOperation = 'source-over'; ax.globalAlpha = 1; ax.drawImage(e.im, ...cel(i));
    if (k > .02 && i + 1 < e.d.n) { ax.globalAlpha = k; ax.drawImage(e.im, ...cel(i + 1)); ax.globalAlpha = 1; }
    // solo se ve a través del cristal: ni barrotes, ni barandilla, ni guirnaldas
    ax.globalCompositeOperation = 'destination-in'; const VW = vidrio.width, VH = vidrio.height / D.vidrioAlto;
    ax.drawImage(vidrio, x0 * VW, y0 * VH, (x1 - x0) * VW, (y1 - y0) * VH, 0, 0, w, h);
    const px = x0 * W * dpr, py = y0 * H * dpr, pw = (x1 - x0) * W * dpr, ph = (y1 - y0) * H * dpr;
    cxF.globalAlpha = luz * (mom === 'dia' ? .9 : 1); cxF.drawImage(aux, px, py, pw, ph); cxF.globalAlpha = 1;
    const gr = cxF.createRadialGradient(px + pw / 2, py + ph / 2, 0, px + pw / 2, py + ph / 2, ph * .8);   // luz que sale
    gr.addColorStop(0, `rgba(255,180,90,${(mom === 'dia' ? .10 : .20) * luz})`); gr.addColorStop(1, 'rgba(255,170,80,0)');
    cxF.globalCompositeOperation = 'lighter'; cxF.fillStyle = gr; cxF.fillRect(px - ph, py - ph * .4, pw + 2 * ph, ph * 1.8); cxF.globalCompositeOperation = 'source-over';
  }
  async function ventanas() {
    vidrio = await carga(BASE + 'vidrio.webp'); if (!vidrio) return;
    const now = performance.now();
    Object.entries(D.escenas).forEach(([n, d], i) => EST.push({ n, d, t0: 0, sig: now + azar(1200, 15000), cola: d.cola || 0, im: null }));
    EST.sort(() => Math.random() - .5); if (EST[0]) EST[0].sig = now + 900; if (EST[1]) EST[1].sig = now + 3200;
    const f = q.get('escena'); if (f) EST.forEach(e => { e.sig = f === 'todas' || e.n === f ? now + 300 : Infinity; });
  }
  function mueveVentanas(now) {
    const activas = EST.filter(e => e.t0 || e.cargando).length;
    EST.forEach(e => {
      if (e.t0) dibujaEscena(e, now);
      else if (!e.cargando && now > e.sig) {
        if (activas >= 4 && !q.get('escena')) { e.sig = now + azar(2000, 6000); return; }
        e.cargando = true; carga(BASE + 'escena-' + e.n + '.webp').then(i => { e.cargando = false; e.im = i; if (i) e.t0 = performance.now(); else e.sig = Infinity; });
      }
    });
  }

  // ---------- lucecitas que titilan ----------
  function lucecitas(now) {
    if (temp !== 'navidad' || !D.luces) return;
    const n = D.luces.length / 2, r = Math.max(1.6, W * .0013) * dpr; cxF.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const v = Math.sin(now * .0011 * (1 + i % 5 * .23) + i * 2.4); if (v < .55) continue;
      cxF.globalAlpha = (v - .55) * 1.5 * (mom === 'dia' ? .7 : .9); cxF.drawImage(destello, D.luces[i * 2] * W * dpr - r * 3, D.luces[i * 2 + 1] * H * dpr - r * 3, r * 6, r * 6);
    }
    cxF.globalAlpha = 1; cxF.globalCompositeOperation = 'source-over';
  }
  const destello = document.createElement('canvas'); destello.width = destello.height = 32;
  { const c = destello.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,240,205,1)'); g.addColorStop(.18, 'rgba(255,206,120,.75)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }

  // ---------- el trineo ----------
  let tri0 = null, san0 = null, tri = null, san = null, viaje = null, sigViaje = 0;
  function tenir(im) {   // de noche y al atardecer, el trineo toma el color de la luz
    if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const k = { dia: 'rgba(120,150,200,.06)', tarde: 'rgba(92,42,70,.38)', noche: 'rgba(12,18,62,.56)' }[mom]; x.globalCompositeOperation = 'source-atop'; x.fillStyle = k; x.fillRect(0, 0, c.width, c.height); return c;
  }
  function tinta() { tri = tenir(tri0); san = tenir(san0); }
  const S = D.trineo, esc = D.metro;   // metro = ancho de 1 m en la fachada, en fracción del ancho de la imagen
  function pintaTrineo(cx, x, y, k, rot, now, quieto) {   // x,y = centro de los patines (fracción de la imagen)
    if (!tri) return; const w = 9.4 * esc * k * W * dpr, h = w * S.h / S.w, f = quieto ? S.quieto : Math.floor(now / 62) % S.n;
    cx.save(); cx.translate(x * W * dpr, y * H * dpr); cx.rotate(rot); cx.drawImage(tri, f * S.w, 0, S.w, S.h, -w * .5, -h * S.pie, w, h); cx.restore();
  }
  function pintaSanta(cx, x, y, f, corte) {
    if (!san) return; const w = 2.5 * esc * W * dpr; cx.save();
    if (corte != null) { cx.beginPath(); cx.rect(0, 0, cvF.width, corte * H * dpr); cx.clip(); }
    cx.drawImage(san, f * D.santa.w, 0, D.santa.w, D.santa.w, x * W * dpr - w / 2, y * H * dpr - w * D.santa.pie, w, w); cx.restore();
  }
  const T0 = D.tejado, CH = D.chimenea;
  function trineo(now) {
    if (temp !== 'navidad' || M.reduce || !tri) return;
    if (!viaje) { if (!sigViaje) sigViaje = now + (q.get('trineo') ? 600 : azar(9000, 16000)); if (now < sigViaje) return; viaje = { t0: now, baja: q.get('trineo') === 'baja' || (q.get('trineo') !== 'pasa' && Math.random() < .55), y: azar(.03, .07) }; }
    const t = (now - viaje.t0) / 1000, vx0 = -X / W, vx1 = (innerWidth - X) / W, cielo = Math.max(.02, -Y / H + .03);
    if (!viaje.baja) {   // cruza el cielo por detrás de los tejados
      const u = t / 13; if (u > 1) { viaje = null; sigViaje = now + azar(22000, 50000); return; }
      const x = vx0 - .14 + (vx1 - vx0 + .28) * u, y = Math.max(cielo + .06, .055 + viaje.y) - .045 * Math.sin(u * Math.PI) + .006 * Math.sin(t * 2.2);
      pintaTrineo(cxD, x, y, .82, -.10 * Math.cos(u * Math.PI), now); estela(cxD, x, y, now, .82); return;
    }
    // aterriza en el tejado, Papá Noel baja por la chimenea y al rato se marcha
    const A = 4.2, tx = T0[0], ty = T0[1];
    if (t < A) { const u = t / A, e = 1 - Math.pow(1 - u, 2.2), x = vx0 - .16 + (tx - vx0 + .16) * e, y = ty - (1 - e) * .11 - .05 * Math.sin(Math.PI * u) * 1; pintaTrineo(cxF, x, Math.max(y, cielo), 1, .10 * (1 - e), now); estela(cxF, x, y, now, 1); return; }
    const p = t - A, sx = tx - 2.7 * esc, cxh = CH[0];
    if (p < 15.5) pintaTrineo(cxF, tx, ty, 1, 0, now, true);
    const anda = (a, b, u) => a + (b - a) * u;
    if (p > .4 && p < 3.2) pintaSanta(cxF, anda(sx, cxh - .9 * esc, tramo(p, .4, 3.2)), anda(ty, ty - .004, tramo(p, .4, 3.2)), Math.floor(p * 9) % 8);
    else if (p >= 3.2 && p < 4.1) { const u = tramo(p, 3.2, 4.1); pintaSanta(cxF, anda(cxh - .9 * esc, cxh, u), anda(ty, CH[1], u) - .03 * Math.sin(Math.PI * u), 8 + Math.round(u * 4)); }
    else if (p >= 4.1 && p < 5.6) pintaSanta(cxF, cxh, CH[1] + 2.5 * esc * D.ar * suave(tramo(p, 4.4, 5.6)), 12, CH[1]);
    else if (p >= 10.6 && p < 11.7) pintaSanta(cxF, cxh, CH[1] + 2.5 * esc * D.ar * (1 - suave(tramo(p, 10.6, 11.7))), 12, CH[1]);
    else if (p >= 11.7 && p < 12.5) { const u = tramo(p, 11.7, 12.5); pintaSanta(cxF, anda(cxh, cxh - .9 * esc, u), anda(CH[1], ty, u) - .025 * Math.sin(Math.PI * u), 10); }
    else if (p >= 12.5 && p < 14.6) { cxF.save(); const u = tramo(p, 12.5, 14.6), x = anda(cxh - .9 * esc, sx, u); cxF.translate(2 * x * W * dpr, 0); cxF.scale(-1, 1); pintaSanta(cxF, x, ty, Math.floor(p * 9) % 8); cxF.restore(); }
    if (p > 5.4 && p < 7.2) polvo(tramo(p, 5.4, 7.2));
    if (p >= 15.5) { const u = (p - 15.5) / 5; if (u > 1) { viaje = null; sigViaje = now + azar(35000, 70000); return; } const e = u * u, x = tx + (vx1 + .2 - tx) * e, y = ty - .16 * Math.pow(u, 1.5); pintaTrineo(cxF, x, y, 1, -.16 * suave(u * 2), now); estela(cxF, x, y, now, 1); }
  }
  function estela(cx, x, y, now, k) {
    cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const a = (i * .618 + now * .0004) % 1, r = (2.2 + (i % 4)) * (1 - a) * dpr * (W / 1700); cx.globalAlpha = (1 - a) * .7 * (mom === 'dia' ? .6 : 1); const px = (x - (4.4 + a * 7) * esc * k) * W * dpr, py = (y + (Math.sin(i * 7.3 + now * .002) * .006 + a * .014)) * H * dpr; cx.drawImage(destello, px - r * 3, py - r * 3, r * 6, r * 6); }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  }
  function polvo(u) { const x = CH[0] * W * dpr, y = CH[1] * H * dpr; for (let i = 0; i < 12; i++) { const a = i * 2.4, r = esc * W * dpr * (.12 + .3 * u); cxF.globalAlpha = .28 * (1 - u); cxF.fillStyle = mom === 'noche' ? '#8f97c4' : '#fff'; cxF.beginPath(); cxF.arc(x + Math.cos(a) * u * esc * W * dpr * 1.1, y - Math.abs(Math.sin(a)) * u * esc * W * dpr * 1.3, r, 0, 7); cxF.fill(); } cxF.globalAlpha = 1; }

  // ---------- nieve cayendo (tres planos de profundidad) ----------
  let copos = null; const cvN = $('#nieve'), cxN = cvN.getContext('2d'); let nr = 1;
  function nevar() {
    if (M.reduce) return; nr = Math.min(1.5, window.devicePixelRatio || 1); cvN.width = innerWidth * nr; cvN.height = innerHeight * nr;
    const n = Math.round(Math.min(230, innerWidth / 5.5));
    copos = Array.from({ length: n }, () => { const z = Math.pow(Math.random(), 2.4); return { x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: .5 + z * 2.6, v: 16 + z * 58, f: Math.random() * 6.3, a: .85 - z * .45 }; });
  }
  addEventListener('resize', () => { if (temp === 'navidad') nevar(); });
  function nieve(now, dt) {
    cxN.clearRect(0, 0, cvN.width, cvN.height); if (!copos) return; const vi = Math.sin(now * .00013) * 14;
    cxN.fillStyle = mom === 'noche' ? '#dfe5ff' : '#fff';
    for (const c of copos) { c.y += c.v * dt; c.f += dt; c.x += (Math.sin(c.f) * 9 + vi * (.4 + c.r * .4)) * dt; if (c.y > innerHeight + 4) { c.y = -4; c.x = Math.random() * innerWidth; } if (c.x > innerWidth + 4) c.x = -4; if (c.x < -4) c.x = innerWidth + 4; cxN.globalAlpha = c.a; cxN.beginPath(); cxN.arc(c.x * nr, c.y * nr, c.r * nr, 0, 6.283); cxN.fill(); }
    cxN.globalAlpha = 1;
  }

  // ---------- todo en marcha ----------
  encuadre(); aplicar(); setInterval(aplicar, 60000);
  ventanas(); Promise.all([carga(BASE + 'trineo.webp'), carga(BASE + 'santa.webp')]).then(([a, b]) => { tri0 = a; san0 = b; tinta(); });
  let ult = performance.now(), par = 0;
  (function bucle(now) {
    requestAnimationFrame(bucle); if (document.hidden || document.querySelector('dialog.vn[open]')) { ult = now; return; }   // con una hoja abierta la calle se queda quieta: si no, el móvil se atasca
   
    const dt = Math.min(.05, (now - ult) / 1000); ult = now; nieve(now, dt);
    if (par ^= 1) { cxF.clearRect(0, 0, cvF.width, cvF.height); cxD.clearRect(0, 0, cvD.width, cvD.height); if (vidrio) mueveVentanas(now); lucecitas(now); trineo(now); }
  })(ult);
  if (matchMedia('(hover: none)').matches) $('#pista').textContent = 'Toca una ventana con luz';

  // ---------- Beks saluda solo la primera vez de la sesión ----------
  Guia.mount(); const directo = porEnlace();
  try {
    if (!directo && !sessionStorage.getItem('beca-fachada')) { sessionStorage.setItem('beca-fachada', '1'); setTimeout(() => Guia.say((C.guia || {}).fachada || ['¡Hola! Esta es la casa de Beca.']), 1200); }
  } catch (e) {}
})();
