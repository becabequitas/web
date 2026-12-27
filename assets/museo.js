/* ==========================================================
   Museo · utilidades compartidas (rutas, transiciones, cámara 3D)
   ========================================================== */
(function () {
  const html = document.documentElement;
  const ROOT = html.dataset.root || './';

  // true si tu hosting sirve carpeta/index.html (Netlify, Vercel, GitHub Pages…):
  // las URLs quedan como /sala/izquierda/ en lugar de /sala/izquierda/index.html
  const CLEAN_URLS = true;

  const ROUTES = {
    inicio: '',
    sala: 'sala/',
    izquierda: 'sala/izquierda/',
    centro: 'sala/centro/',
    sala2: 'sala-2/',
    texto: 'sala-2/texto/',
    cuadros: 'sala-2/cuadros/',
    sala4: 'sala-3/',              // Sala III · cerámica
    ceramica: 'sala-3/ceramica/',
    sala5: 'sala-5/',              // Tienda
    contacto: 'sala-5/contacto/',
    tienda: 'tienda/',
    legal: 'legal/',
  };

  const M = (window.Museo = {});
  M.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  M.route = (name, hash) => {
    let p = ROUTES[name] != null ? ROUTES[name] : name;
    if (!CLEAN_URLS && (p === '' || p.endsWith('/'))) p += 'index.html';
    return ROOT + p + (hash ? '#' + hash : '');
  };
  // ================= CATÁLOGO DE LA TIENDA =================
  // Láminas y originales, con tamaño y precio (envío incluido). Lo que haya en la pestaña «Productos»
  // de la hoja de cálculo manda sobre esto: así Beca cambia precios y unidades sin tocar la web.
  M.catalogo = () => {
    const C = window.CONTENIDO || {}, T = C.tienda || {}, num = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return n > 0 ? n : null; }, l = [];
    (T.laminas || []).forEach((b, i) => {
      const q = (C.cuadros || [])[i] || {}, t = M.has(b.titulo) ? b.titulo : q.titulo;
      (T.tamanosLaminas || []).forEach(o => l.push({ id: `lamina-${i + 1}-${o.id}`, grupo: `lamina-${i + 1}`, titulo: `Lámina «${t}»`, nombre: t, tipo: 'Lámina', coleccion: 'qui sóc', tamano: o.nombre, medidas: o.medidas, precio: num(o.precio), img: M.has(b.img) ? b.img : q.img, stock: null }));
    });
    (C.cuadros || []).forEach((q, i) => { if (q.disponible === true) l.push({ id: `original-qui-soc-${i + 1}`, grupo: `original-${i + 1}`, titulo: `Original «${q.titulo}»`, nombre: q.titulo, tipo: 'Original', coleccion: 'qui sóc', tamano: 'Pieza única', medidas: q.medidas, precio: num(q.precio), img: q.img, stock: 1 }); });
    (T.ceramica || []).forEach((p, i) => { if (M.has(p.titulo)) l.push({ id: `ceramica-${i + 1}`, grupo: `ceramica-${i + 1}`, titulo: p.titulo, nombre: p.titulo, tipo: 'Original', coleccion: 'Cerámica', tamano: 'Pieza única', medidas: p.medidas || '', precio: num(p.precio), img: p.img || '', stock: 1 }); });
    return l;
  };
  // une el catálogo con la hoja de cálculo; si no contesta, vale el de la web
  M.tiendaRemota = async () => {
    const u = ((window.CONTENIDO || {}).resenas || {}).url; if (!M.has(u)) return null;
    try {
      const c = JSON.parse(sessionStorage.getItem('beca-tienda') || 'null'); if (c && Date.now() - c.t < 120000) return c.d;
      const d = await (await fetch(u + '?que=tienda')).json(); if (!d || !Array.isArray(d.productos)) return null;
      sessionStorage.setItem('beca-tienda', JSON.stringify({ t: Date.now(), d })); return d;
    } catch (e) { return null; }
  };
  M.unirCatalogo = d => {
    const base = M.catalogo(); if (!d) return base; const r = new Map(d.productos.map(p => [String(p.id), p]));
    const l = base.filter(p => !r.has(p.id) || r.get(p.id).visible !== false).map(p => { const x = r.get(p.id); return x ? { ...p, precio: x.precio > 0 ? x.precio : null, stock: x.stock === '' || x.stock == null ? (p.tipo === 'Original' ? 1 : null) : +x.stock } : p; });
    const ya = new Set(base.map(p => p.id));
    d.productos.forEach(x => { if (/^original-/.test(x.id) && !(x.precio > 0)) return; if (!ya.has(String(x.id)) && x.visible !== false && M.has(x.titulo)) l.push({ id: String(x.id), grupo: x.titulo, titulo: x.titulo, nombre: x.titulo, tipo: x.tipo || '', coleccion: x.coleccion || '', tamano: x.tamano || '', medidas: '', precio: x.precio > 0 ? x.precio : null, img: M.url(x.foto) || (/^assets\//.test(x.foto || '') ? x.foto : ''), stock: x.stock === '' || x.stock == null ? null : +x.stock }); });
    return l;
  };
  // Textos legales (legal/textos.txt). Mientras quede algún «[ESCRIBE AQUÍ…]» sin rellenar, ni se enseñan ni se enlazan;
  // en cuanto están completos aparecen solos todos los enlaces con la clase .legal-l
  M.legal = () => (M._legal = M._legal || fetch(ROOT + 'legal/textos.txt', { cache: 'no-cache' }).then(r => (r.ok ? r.text() : ''))
    .then(t => { const ok = t && !/\[ESCRIBE/i.test(t); if (ok) html.classList.add('legal-listo'); return ok ? t : ''; }).catch(() => ''));
  const estilo = document.createElement('style'); estilo.textContent = 'html:not(.legal-listo) .legal-l{display:none!important}'; document.head.append(estilo);
  M.legal();
  // enlaces externos seguros (http/https/mailto); devuelve '' si no vale
  M.url = u => (typeof u === 'string' && /^(https?:\/\/|mailto:)/i.test(u.trim()) ? u.trim() : '');
  M.asset = p => (/^(https?:|data:|blob:|\/)/.test(p) ? p : ROOT + p);

  // ---- matemáticas ----
  M.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  M.smooth = (a, b, v) => { const t = M.clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  M.ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  M.mix = (a, b, t) => a + (b - a) * t;
  M.mixPose = (A, B, t) => ({
    x: M.mix(A.x, B.x, t), y: M.mix(A.y, B.y, t), z: M.mix(A.z, B.z, t),
    // el giro va siempre por el camino corto 
    yaw: (A.yaw || 0) + ((((B.yaw || 0) - (A.yaw || 0)) % 360 + 540) % 360 - 180) * t, pitch: M.mix(A.pitch || 0, B.pitch || 0, t),
  });

  // ---- texto / contenido ----
  M.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  M.has = v => typeof v === 'string' && v.trim() !== '';
  M.tbd = (v, fb = 'Por rellenar') => (M.has(v) ? M.esc(v) : `<span class="tbd">${fb}</span>`);
  M.art = (img, label) => (M.has(img)
    ? `<img src="${M.esc(M.asset(img))}" alt="${M.esc(label || '')}" decoding="async">`
    : `<span class="tbd">${M.esc(label || 'Por rellenar')}</span>`);
  M.frame = ({ img = '', label = '', cls = '', style = '', inner = null }) =>
    `<figure class="frame ${cls}" style="${style}"><div class="mat"><div class="art">${inner != null ? inner : M.art(img, label)}</div></div></figure>`;
  M.cartela = ({ k, t, s, tFallback = 'Sin título' }) =>
    `<div class="cartela"><b>${k}</b><span class="t">${M.tbd(t, tFallback)}</span>${s !== undefined ? `<span>${M.tbd(s)}</span>` : ''}</div>`;
  // proporción de una obra (formato: 'ancho / alto'); sin foto o sin formato, 3 / 4
  M.prop = o => { const [a, b] = String((o && M.has(o.img) && o.formato) || '3 / 4').split('/').map(Number); return a > 0 && b > 0 ? a / b : 3 / 4; };
  // marco a la medida de la obra (máx. lado mayor `max`), sin recortarla y a ras del cuadro (sin paspartú)
  M.medida = (o, max = 330, borde = 9) => {
    const ar = M.prop(o), iw = ar >= 1 ? max - 2 * borde : Math.round((max - 2 * borde) * ar), ih = Math.round(iw / ar);
    const w = iw + 2 * borde, h = ih + 2 * borde;
    return { w, h, ar: String((o && o.formato) || '3 / 4'), style: `--fw:${w}px;--fh:${h}px;--mat:0px` };
  };
  // Ventanal en la pared de detrás (z = 1000, mirando hacia dentro): la pared con un hueco del 85 %
  // y, detrás, un paisaje en movimiento (vídeo en bucle). cls: 'solo-dentro' si la cámara entra desde fuera.
  M.ventanal = ({ video, poster, w = 1700, h = 850, cls = '', attrs = '' }) => {
    const P = M.plane, skirt = '<div class="skirt"></div>', c = cls ? cls + ' ' : '';
    const lado = (2000 - w) / 2, alto = (1000 - h) / 2, Z = 1000, R = 180;
    let s = '';
    // pared alrededor del hueco
    s += P(c + 'm-wall', { w: lado, h: 1000, x: -1000 + lado / 2, z: Z, ry: R }, skirt);
    s += P(c + 'm-wall', { w: lado, h: 1000, x: 1000 - lado / 2, z: Z, ry: R }, skirt);
    s += P(c + 'm-wall', { w, h: alto, y: -500 + alto / 2, z: Z, ry: R });
    s += P(c + 'm-wall', { w, h: alto, y: 500 - alto / 2, z: Z, ry: R }, skirt);
    // el paisaje, justo detrás del hueco y de su mismo tamaño
    s += P(c + 'vt-paisaje', { w, h, z: Z + 2, ry: R },
      `<video class="vt-video" src="${M.esc(M.asset(video))}"${poster ? ` poster="${M.esc(M.asset(poster))}"` : ''} muted autoplay loop playsinline preload="auto" aria-hidden="true"></video>`);
    // carpintería: marco, dos montantes y un travesaño (tres paños, con montante superior)
    s += P(c + 'vt-marco', { w, h, z: Z - 3, ry: R }, `<i class="vt-m v" style="left:33.33%"></i><i class="vt-m v" style="left:66.66%"></i><i class="vt-m h" style="top:24%"></i><i class="vt-brillo"></i>`, attrs);
    // luz que entra por la ventana sobre el suelo
    s += P(c + 'm-pool vt-luz', { w: w * 0.9, h: 900, y: 499, z: Z - 450, rx: 90 });
    return s;
  };
  // los vídeos de los ventanales empiezan solos (silenciados)
  M.playVideos = root => root.querySelectorAll('video.vt-video').forEach(v => { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); });

  // vídeo de YouTube que empieza solo. Los navegadores solo dejan que arranque sin sonido: el sonido se activa con un clic.
  M.youtube = (id, { titulo = 'Vídeo', fondo = false } = {}) => {
    const v = M.esc(id), auto = M.reduce && !fondo ? '' : '&autoplay=1&mute=1';
    return `<iframe src="https://www.youtube-nocookie.com/embed/${v}?rel=0&playsinline=1&enablejsapi=1${auto}${fondo ? `&controls=0&disablekb=1&loop=1&playlist=${v}` : ''}" title="${M.esc(titulo)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"${fondo ? ' tabindex="-1" aria-hidden="true" style="pointer-events:none"' : ' allowfullscreen'}></iframe>`;
  };
  // la próxima obra: una interrogación que lleva al último reel (mientras no haya enlace, a los reels de su perfil)
  M.INCOGNITA = '<div class="incognita" aria-hidden="true"><b>?</b><span class="cuenta" data-cuenta></span></div>';
  // cuenta atrás de la próxima obra (contenido.js → estreno); cada segundo se actualiza donde se vea
  const estreno = Date.parse((window.CONTENIDO || {}).estreno || '');
  const cuenta = () => {
    if (!estreno) return; const s = Math.max(0, Math.ceil((estreno - Date.now()) / 1000)), d2 = n => String(n).padStart(2, '0');
    const h = s ? [[Math.floor(s / 86400), 'días'], [d2(Math.floor(s / 3600) % 24), 'h'], [d2(Math.floor(s / 60) % 60), 'min'], [d2(s % 60), 's']].map(([n, t]) => `<i><b>${n}</b>${t}</i>`).join('') : '<em>¡Ya está aquí!</em>';
    document.querySelectorAll('[data-cuenta]').forEach(e => { if (e.innerHTML !== h) e.innerHTML = h; });
  };
  setInterval(cuenta, 1000); addEventListener('DOMContentLoaded', () => { cuenta(); setTimeout(cuenta, 50); });
  M.reel = () => M.url((window.CONTENIDO || {}).reel) || 'https://www.instagram.com/becabequitas/reels/';
  M.ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

  // Calidad de las superficies grandes (suelo, techo, paredes, luces, plantas…).
  // En móvil se dibujan a menor resolución y se amplían: se ven casi igual y gastan mucha menos memoria
  // (sin esto, Safari en iPhone se queda sin memoria y cierra la página).
  const small = Math.min(screen.width, screen.height);
  const coarse = matchMedia('(pointer: coarse)').matches;
  M.Q = coarse && small <= 600 ? 0.4 : coarse && small <= 1100 ? 0.6 : 1;
  const LOWRES = /(^|\s)(m-floor|m-ceil|m-wall|m-pool|m-glow|m-shade|rug|plant|lamp-halo|lamp-glow|shelf-side|chest-side|apa-side|ceramic-slot)(\s|$)/;

  // Plano 3D como HTML: números → px, claves que empiezan por r → deg
  M.plane = (cls, v = {}, inner = '', attrs = '') => {
    let st = '';
    // solo planos sin contenido con medidas propias (la pared con texto, por ejemplo, se queda a resolución completa)
    const q = M.Q < 1 && LOWRES.test(cls) && !/style=/.test(inner) ? M.Q : 1;
    for (const k in v) {
      let val = v[k];
      if (q < 1 && (k === 'w' || k === 'h') && typeof val === 'number') val = Math.max(1, Math.round(val * q));
      st += `--${k}:${typeof val === 'number' ? val + (k[0] === 'r' ? 'deg' : 'px') : val};`;
    }
    if (q < 1) st += `--k:${q};--sc:${1 / q};`;
    return `<div class="p ${cls}" style="${st}" ${attrs}>${inner}</div>`;
  };

  // ---- cámara para CSS 3D ----
  // pose = { x, y, z, yaw, pitch }  (yaw > 0 mira a la derecha; pitch < 0 mira abajo)
  M.camera = (viewport, world) => {
    const cam = {
      P: 800, vw: innerWidth, vh: innerHeight,
      layout(pFactor = 0.62) {
        cam.vw = innerWidth; cam.vh = innerHeight;
        // en vertical (móvil) se abre el campo de visión para que quepa la sala a lo ancho;
        // en escritorio y en horizontal queda igual que antes
        cam.P = Math.round(Math.max(cam.vh * 0.42, Math.min(cam.vh * pFactor, cam.vw * 0.75)));
        viewport.style.perspective = cam.P + 'px';
      },
      // distancia a la que un objeto w×h ocupa la fracción f de la pantalla
      fit(w, h, f = 0.82) { return Math.max(h * cam.P / (f * cam.vh), w * cam.P / (f * cam.vw)); },
      apply(p) {
        world.style.transform = `translateZ(${cam.P}px) rotateX(${p.pitch || 0}deg) rotateY(${p.yaw || 0}deg) translate3d(${-p.x}px,${-p.y}px,${-p.z}px)`;
      },
    };
    return cam;
  };

  // ================= MOBILIARIO Y DECORACIÓN 3D =================
  // Todo en px de mundo: el suelo está en y = 500 y el techo en y = -500.
  // Capas del suelo, de abajo arriba: suelo 500 · luz 499 · alfombra 498.6 · sombras 498.2 ·
  // base de lo que está de pie 497.6. Nada vertical puede cruzar una capa horizontal del suelo:
  // si lo hace, Chrome a veces dibuja el suelo encima y la planta o el mueble aparecen cortados.
  const FLOOR = 497.6, SHADE = 498.2;
  M.FLOOR = FLOOR;
  // url() absoluta: dentro de una variable CSS, una ruta relativa se resolvería desde museo.css y no desde la página
  const img = p => `url('${new URL(M.asset(p), location.href).href}')`;
  M.cssUrl = img;

  // Banqueta de madera con ruedas y cojín de cuadros (foto BANQUETA). ry: 0 → a lo largo de x, 90 → a lo largo de z
  M.bench = ({ x = 0, z = 0, ry = 0, len = 680, dep = 190 } = {}) => {
    const P = M.plane, fh = 128, cu = 46, rail = 26, leg = 22, lx = len / 2 - 16, lz = dep / 2 - 16;
    let h = '';
    h += P('m-shade', { w: len + 140, h: dep + 140, y: SHADE - FLOOR, rx: 90 });
    // patas (4 caras cada una) con su rueda
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => {
      const px = sx * lx, pz = sz * lz, yy = -(fh - 14) / 2 - 14;
      h += P('bq-wood', { w: leg, h: fh - 14, x: px, y: yy, z: pz + leg / 2 });
      h += P('bq-wood', { w: leg, h: fh - 14, x: px, y: yy, z: pz - leg / 2, ry: 180 });
      h += P('bq-wood-d', { w: leg, h: fh - 14, x: px + leg / 2, y: yy, z: pz, ry: 90 });
      h += P('bq-wood-d', { w: leg, h: fh - 14, x: px - leg / 2, y: yy, z: pz, ry: -90 });
      [0, 90].forEach(r => { h += P('bq-caster', { w: 16, h: 16, x: px, y: -8, z: pz, ry: r }); });
    });
    // travesaños altos (bajo el cojín)
    h += P('bq-wood', { w: len, h: rail, y: -fh + rail / 2, z: dep / 2 - 4 });
    h += P('bq-wood', { w: len, h: rail, y: -fh + rail / 2, z: -dep / 2 + 4, ry: 180 });
    h += P('bq-wood-d', { w: dep - 8, h: rail, x: len / 2, y: -fh + rail / 2, ry: 90 });
    h += P('bq-wood-d', { w: dep - 8, h: rail, x: -len / 2, y: -fh + rail / 2, ry: -90 });
    // travesaños bajos en H
    [-1, 1].forEach(sx => { h += P('bq-wood-d', { w: dep - 32, h: 10, x: sx * lx, y: -38, ry: 90 }); });
    h += P('bq-wood', { w: len - 32, h: 10, y: -38 });
    // cojín de cuadros
    const ct = -fh - cu;
    h += P('bq-cushion bq-top', { w: len - 16, h: dep - 6, y: ct, rx: 90 });
    h += P('bq-cushion', { w: len - 16, h: cu, y: ct + cu / 2, z: (dep - 6) / 2 });
    h += P('bq-cushion', { w: len - 16, h: cu, y: ct + cu / 2, z: -(dep - 6) / 2, ry: 180 });
    h += P('bq-cushion bq-end', { w: dep - 6, h: cu, x: (len - 16) / 2, y: ct + cu / 2, ry: 90 });
    h += P('bq-cushion bq-end', { w: dep - 6, h: cu, x: -(len - 16) / 2, y: ct + cu / 2, ry: -90 });
    return P('bench', { x, y: FLOOR, z, ry }, h, 'data-target="banco"');
  };

  // Compartimentos de la estantería (fracciones de la foto, de izquierda a derecha y de arriba abajo)
  M.SHELF_COLS = [[.026, .328], [.353, .650], [.676, .974]];
  M.SHELF_ROWS = [[.078, .287], [.300, .497], [.510, .705], [.720, .912]];

    // Mesita de madera (como la foto MESITA DE MADERA) con pegatinas encima. ry: giro de la mesa
  M.MESITA_H = 125;
  M.mesita = ({ x = 0, z = 0, ry = 0, len = 330, dep = 170 } = {}) => {
    const P = M.plane, H = M.MESITA_H, t = 10, src = (window.CONTENIDO || {}).pegatina;
    let h = '';
    h += P('m-shade', { w: len + 120, h: dep + 120, y: SHADE - FLOOR, rx: 90 });
    // patas abiertas hacia fuera, de dos en dos en cada extremo, con su travesaño
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
      const lx = sx * (len / 2 - 58), lz = sz * (dep / 2 - 26);
      [0, 180].forEach(r => { h += P('mt-wood', { w: 16, h: H - t + 4, x: lx, y: -(H - t) / 2, z: lz + (r ? -6 : 6), rz: sx * -9 * (r ? -1 : 1), ry: r }); });
    }));
    [-1, 1].forEach(sz => { h += P('mt-wood-d', { w: len - 70, h: 12, y: -42, z: sz * (dep / 2 - 26) + sz * 7, ry: sz > 0 ? 0 : 180 }); });
    [-1, 1].forEach(sx => { h += P('mt-wood-d', { w: dep - 40, h: 12, x: sx * (len / 2 - 70), y: -(H - 22), ry: 90 }); });
    // tablero
    h += P('mt-top', { w: len, h: dep, y: -H, rx: 90 });
    h += P('mt-wood', { w: len, h: t, y: -H + t / 2, z: dep / 2 });
    h += P('mt-wood', { w: len, h: t, y: -H + t / 2, z: -dep / 2, ry: 180 });
    h += P('mt-wood-d', { w: dep, h: t, x: len / 2, y: -H + t / 2, ry: 90 });
    h += P('mt-wood-d', { w: dep, h: t, x: -len / 2, y: -H + t / 2, ry: -90 });
    // pegatinas sueltas encima
    if (M.has(src)) [[-70, -12, -14], [28, 26, 9], [92, -30, 24]].forEach(([px, pz, rot]) => {
      h += P('mt-sticker', { w: 92, h: 55, x: px, y: -H - 2, z: pz, rx: 90, rz: rot, img: img(src) });
    });
    return P('mesita', { x, y: FLOOR, z, ry }, h, 'data-target="mesita"');
  };

  // Alfombra (foto apaisada en assets/img/alfombra-sala-N.jpg)
  M.rug = ({ x = 0, z = 0, w = 920, h = 600, sala = 1, ry = 0 } = {}) =>
    M.plane('rug', { w, h, x, y: 498.6, z, rx: 90, rz: ry, img: img(`assets/img/alfombra-sala-${sala}.jpg`) });

  // Planta o ramo: tres planos cruzados con la ilustración (assets/img/plantas/<kind>.svg)
  // y = altura de la base (suelo 500, o la parte de arriba de una peana)
  M.plant = (kind, { x = 0, z = 0, y = FLOOR, w = 360, h = 520 } = {}) =>
    [0, 60, 120].map(ry => M.plane('plant', { w, h, x, y: y - h / 2, z, ry, img: img(`assets/img/plantas/${kind}.svg`) })).join('');

  // Peana blanca con flores encima
  M.flowers = (kind, { x = 0, z = 0, ph = 300, pw = 150, w = 230, h = 340 } = {}) => {
    const P = M.plane, top = FLOOR - ph;
    let s = '';
    s += P('m-shade', { w: pw + 80, h: pw + 80, x, y: SHADE, z, rx: 90 });
    s += P('plinth-top', { w: pw, h: pw, x, y: top, z, rx: 90 });
    [[0, pw / 2, 0], [0, -pw / 2, 180], [pw / 2, 0, 90], [-pw / 2, 0, -90]].forEach(([dx, dz, ry], i) => {
      s += P(i < 2 ? 'plinth-f' : 'plinth-s', { w: pw, h: ph, x: x + dx, y: top + ph / 2, z: z + dz, ry });
    });
    return s + M.plant(kind, { x, z, y: top + 4, w, h });
  };

  // Lámpara de cristal verde en tres pisos (como la de la foto LAMPARA)
  M.lamp = ({ x = 0, z = 0 } = {}) => {
    const P = M.plane;
    let h = '';
    h += P('lamp-gold lamp-round', { w: 56, h: 56, y: 1, rx: 90 });
    [0, 90].forEach(ry => { h += P('lamp-chain', { w: 5, h: 80, y: 40, ry }); });
    [0, 90].forEach(ry => { h += P('lamp-gold', { w: 10, h: 36, y: 96, ry }); });
    [0, 90].forEach(ry => { h += P('lamp-glow', { w: 280, h: 230, y: 140, ry }); });
    [[132, 26, 104, 44], [98, 20, 136, 47], [64, 14, 166, 44]].forEach(([r, n, y, hh]) => {
      const w = 2 * Math.PI * r / n * 1.12;
      for (let i = 0; i < n; i++) {
        const a = i / n * 360, rad = a * Math.PI / 180;
        h += P('lamp-slat', { w, h: hh, x: r * Math.sin(rad), z: r * Math.cos(rad), y, ry: a });
      }
    });
    h += P('lamp-halo', { w: 600, h: 600, y: 2, rx: 90 });
    return P('lamp', { x, y: -500, z }, h);
  };

  // Abertura en una pared lateral hacia otra sala, con un trozo de la sala siguiente visible.
  // side: 'right' (x = 1000) o 'left' (x = -1000); hueco de z = -560 a -40 y 720 de alto
  M.door = ({ side = 'right', target, label = '', ring = '<div class="target-ring"></div>' } = {}) => {
    const P = M.plane, s = side === 'right' ? 1 : -1, ry = -90 * s, sk = '<div class="skirt"></div>';
    let h = '';
    h += P('m-wall side', { w: 440, h: 1000, x: 1000 * s, z: -780, ry }, sk);
    h += P('m-wall side', { w: 1040, h: 1000, x: 1000 * s, z: 480, ry }, sk);
    h += P('m-wall side', { w: 520, h: 280, x: 1000 * s, y: -360, z: -300, ry });
    h += P('door', { w: 520, h: 720, x: 999 * s, y: 140, z: -300, ry }, ring + `<span class="door-label">${label}</span>`, `data-target="${target}"`);
    // (los muros del tramo van girados hacia dentro: así Chrome los ordena bien en 3D)
    h += P('m-floor', { w: 1200, h: 520, x: 1600 * s, y: 500, z: -300, rx: 90 });
    h += P('m-ceil', { w: 1200, h: 520, x: 1600 * s, y: -220, z: -300, rx: 90 });
    h += P('m-wall side', { w: 1200, h: 720, x: 1600 * s, y: 140, z: -560, ry: s > 0 ? 0 : 180 }, sk);
    h += P('m-wall', { w: 1200, h: 720, x: 1600 * s, y: 140, z: -40, ry: s > 0 ? 180 : 0 }, sk);
    h += P('m-wall', { w: 520, h: 720, x: 2200 * s, y: 140, z: -300, ry }, sk);
    return h;
  };

  // Mueble de madera (frente = foto MUEBLE DE MADERA recortada)
  // ry: giro del mueble · front/top: fotos del frente y de la tapa · inner: lo que va encima (coordenadas del mueble)
  M.chest = ({ x = 0, z = 0, ry = 0, w = 560, h = 280, d = 200, attrs = '', inner = '', side = 'chest-side', inset = 16, back = true, cls = '',
    front = 'assets/img/mueble-frente.png', top = 'assets/img/mueble-tapa.jpg' } = {}) => {
    const P = M.plane;
    let s = '';
    s += P('m-shade', { w: w + 120, h: d + 120, y: SHADE - FLOOR, rx: 90 });
    s += P('chest-front', { w, h, y: -h / 2, z: d / 2, img: img(front) });
    if (back) s += P(side, { w: w - 2 * inset, h: h - 20, y: -h / 2 + 10, z: -d / 2, ry: 180 });
    s += P(side, { w: d, h: h - 30, x: w / 2 - inset, y: -h / 2 + 15, ry: 90 });
    s += P(side, { w: d, h: h - 30, x: -w / 2 + inset, y: -h / 2 + 15, ry: -90 });
    s += P('chest-top', { w: w - 4, h: d + 8, y: -h, rx: 90, img: img(top) });
    return P(('chest ' + cls).trim(), { x, y: FLOOR, z, ry }, s + inner, attrs);
  };

  // Una pieza de cerámica: el modelo 3D girando; si no lo hay, su foto recortada; y si tampoco, la silueta del hueco.
  // cerca: true → se puede girar con el dedo o el ratón
  M.pieza3d = (p = {}, { cerca = false } = {}) => {
    const alt = M.esc(p.titulo || 'Pieza de cerámica'), foto = M.has(p.recorte) ? M.esc(M.asset(p.recorte)) : '';
    if (!M.has(p.modelo) || (!cerca && M.Q < 1)) return `<img src="${foto || M.asset('assets/img/ceramica-hueco.svg')}" alt="${alt}">`;
    M.loadModelViewer();
    return `<model-viewer class="ceramic-model"${p.bajar ? ` style="transform:translateY(${p.bajar}%)"` : ""} src="${M.esc(M.asset(p.modelo))}" alt="${alt}"${foto ? ` poster="${foto}"` : ''} camera-orbit="0deg ${p.vista || 74}deg ${p.radio || 'auto'}" auto-rotate auto-rotate-delay="0" rotation-per-second="${cerca ? 16 : 20}deg" autoplay tone-mapping="neutral" environment-image="neutral" ${cerca ? 'camera-controls disable-pan interaction-prompt="auto" shadow-intensity="1"' : 'interaction-prompt="none" disable-zoom shadow-intensity="0"'}></model-viewer>`;
  };

  // Mueble alto con huecos (foto estanteria.png). huecos: [{ r, c, p, attrs, precio }] → balda, columna, pieza { titulo, modelo, img }
  // El frente va en dos tramos, cortado a la altura `corte` (la de la tapa del mueble vecino), y las piezas van dentro del
  // propio frente: así Chrome no lo parte mal al ordenar los planos.
  M.estanteria = ({ x = 0, z = -944, w = 396, h = 700, d = 110, corte = 280, huecos = [], attrs = '' } = {}) => {
    const P = M.plane, fz = z + d / 2, top = FLOOR - h, h1 = h - corte, foto = img('assets/img/estanteria.png'), pc = n => (n * 100).toFixed(2) + '%';
    const dentro = huecos.map(({ r, c, p = {}, precio = '', attrs: a = '' }) => {
      const [v0, v1] = M.SHELF_ROWS[r], [u0, u1] = M.SHELF_COLS[c];
      return `<div class="shelf-hueco" style="left:${pc(u0)};top:${pc(v0)};width:${pc(u1 - u0)};height:${pc(v1 - v0)}" ${a}>${M.pieza3d(p)}${precio ? `<b class="shelf-precio">${M.esc(precio)}</b>` : ''}</div>`;
    }).join('');
    let s = '';
    [-1, 1].forEach(k => { s += P('shelf-side', { w: d, h, x: x + k * w / 2, y: top + h / 2, z, ry: k * 90 }, '', attrs); });
    s += P('shelf-front', { w, h: corte, x, y: FLOOR - corte / 2, z: fz }, `<div class="shelf-foto" style="background-image:${foto};height:${h / corte * 100}%;bottom:0"></div>`, attrs);
    s += P('shelf-front', { w, h: h1, x, y: top + h1 / 2, z: fz }, `<div class="shelf-foto" style="background-image:${foto};height:${h / h1 * 100}%;top:0">${dentro}</div>`, attrs);
    return s;
  };

  // texto escrito en la pared: párrafos separados por una línea en blanco
  M.parrafos = t => t.trim().split(/\n\s*\n/).map(p => `<p>${M.esc(p).replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>')}</p>`).join('');
  M.wallText = (t, big = 'Texto por llegar') => M.has(t)
    ? `<div class="wall-text">${M.parrafos(t)}</div>`
    : `<div class="wall-text pending"><span class="big">${big}</span></div>`;

  // <model-viewer> de Google, solo cuando hay algún modelo 3D que enseñar
  M.loadModelViewer = () => {
    if (document.querySelector('script[data-mv]')) return;
    const s = document.createElement('script');
    s.type = 'module'; s.dataset.mv = '1';
    s.src = M.asset('assets/vendor/model-viewer.min.js');
    document.head.append(s);
  };

  // ================= RESEÑAS (post-its) =================
  // Se guardan en una Hoja de cálculo de Google de Beca a través de Google Apps Script.
  M.POSTIT_COLORS = ['amarillo', 'rosa', 'verde', 'azul', 'naranja'];
  M.resenas = {
    cfg() { const r = (window.CONTENIDO || {}).resenas; return r && !Array.isArray(r) ? r : {}; },
    enabled() { return M.has(this.cfg().url); },
    // notas propias aún pendientes de revisión (solo las ve quien las escribió, en su navegador)
    mine() { try { return JSON.parse(localStorage.getItem('resenas-mias') || '[]'); } catch (e) { return []; } },
    async load() {
      const fixed = (this.cfg().fijas || []).filter(r => r && M.has(r.texto));
      let remote = [];
      if (this.enabled()) {
        try {
          const cached = sessionStorage.getItem('resenas-cache');
          if (cached) { const c = JSON.parse(cached); if (Date.now() - c.t < 120000) remote = c.list; }
        } catch (e) {}
        if (!remote.length) {
          try {
            const res = await fetch(this.cfg().url, { method: 'GET' });
            const data = await res.json();
            remote = Array.isArray(data.resenas) ? data.resenas : [];
            try { sessionStorage.setItem('resenas-cache', JSON.stringify({ t: Date.now(), list: remote })); } catch (e) {}
          } catch (e) { remote = []; }
        }
      }
      const seen = new Set(remote.map(r => r.texto));
      const pending = this.mine().filter(r => !seen.has(r.texto)).map(r => ({ ...r, pendiente: true }));
      return [...pending, ...remote, ...fixed];
    },
    async send({ nombre, texto, color, web }) {
      if (!this.enabled()) throw new Error('sin-url');
      // texto plano: así el navegador no hace la consulta previa (CORS) que Apps Script no admite
      const res = await fetch(this.cfg().url, { method: 'POST', body: JSON.stringify({ nombre, texto, color, web }) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'error');
      try { sessionStorage.removeItem('resenas-cache'); } catch (e) {}
      if (data.moderada) {
        try { const m = this.mine(); m.unshift({ nombre, texto, color, fecha: new Date().toISOString().slice(0, 10) }); localStorage.setItem('resenas-mias', JSON.stringify(m.slice(0, 10))); } catch (e) {}
      }
      return data;
    },
  };
  // HTML de un post-it (i = posición, para girarlo un poco distinto cada vez)
  M.postit = (r, i = 0, { small = false } = {}) => {
    const color = M.POSTIT_COLORS.includes(r.color) ? r.color : M.POSTIT_COLORS[i % 5];
    const rot = [-3, 2.5, -1.5, 3.5, -2.5, 1.5, -4, 2][i % 8];
    let t = String(r.texto || '');
    if (small && t.length > 90) t = t.slice(0, 87).trim() + '…';
    return `<figure class="postit postit-${color}${r.pendiente ? ' pending' : ''}" style="--rot:${rot}deg">
      <blockquote>${M.esc(t)}</blockquote>
      <figcaption>— ${M.esc(r.nombre || 'Anónimo')}${r.pendiente ? '<span class="postit-flag">pendiente de revisión</span>' : ''}</figcaption>
    </figure>`;
  };

  // ================= GUARDAR IMÁGENES =================
  // En iPhone/iPad, el menú de compartir ofrece «Guardar imagen» (va a Fotos). En Android y ordenador, se descargan.
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const filesCache = new Map();
  // prepara los archivos antes del toque: Safari exige compartir en el mismo instante del toque
  M.prepareImages = items => Promise.all(items.map(async it => {
    if (filesCache.has(it.url)) return filesCache.get(it.url);
    const b = await (await fetch(it.url)).blob();
    const f = new File([b], it.name, { type: b.type || 'image/jpeg' });
    filesCache.set(it.url, f); return f;
  })).catch(() => null);
  M.saveImages = async (items, title = '') => {
    if (isIOS && navigator.canShare) {
      const files = items.map(it => filesCache.get(it.url)).filter(Boolean);
      if (files.length === items.length && navigator.canShare({ files })) {
        try { await navigator.share({ files, title }); return 'share'; }
        catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
      }
    }
    items.forEach((it, i) => setTimeout(() => {
      const a = document.createElement('a'); a.href = it.url; a.download = it.name;
      document.body.append(a); a.click(); a.remove();
    }, i * 500));
    return 'download';
  };

  M.tween = (ms, step) => new Promise(res => {
    if (M.reduce || ms <= 0) { step(1); return res(); }
    const t0 = performance.now();
    const f = now => { const t = M.clamp((now - t0) / ms); step(M.ease(t)); t < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });

  // ---- navegación con velo blanco ----
  let leaving = false;
  M.go = href => {
    if (leaving) return;
    leaving = true;
    html.classList.add('leaving');
    setTimeout(() => { location.href = href; }, M.reduce ? 0 : 400);
  };
  addEventListener('pageshow', e => {
    if (e.persisted) { leaving = false; html.classList.remove('leaving', 'entering'); }
  });

  function hydrateLinks() {
    document.querySelectorAll('[data-route]').forEach(a => {
      a.href = M.route(a.dataset.route, a.dataset.hash);
      a.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault(); M.go(a.href);
      });
    });
  }
  if (!document.getElementById('veil')) {
    const v = document.createElement('div'); v.id = 'veil'; document.body.append(v);
  }
  hydrateLinks();
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('entering')));
})();
