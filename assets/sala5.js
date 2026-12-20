/* ==========================================================
   Sala V · la tienda del museo
   Pared central: EXPOSITOR 1 (giratorio, láminas de «qui sóc») a la izquierda
                  y EXPOSITOR 3 (escalones de bloques, 5 piezas de cerámica) a la derecha
   Pared izquierda: vuelta a la Sala IV y el MOSTRADOR (Beks atiende detrás; contacto)
   Pared de detrás: 3 × EXPOSITOR 2 (prints de «nostalgia // no te sulfures»)
   Y la mesita de las pegatinas.
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {}, T = C.tienda || {};
  const P = M.plane, url = M.cssUrl;

  const POSES = {
    entrada:  { x: 0,     y: -30, z: 1600, yaw: 0,   pitch: 2 },
    // en diagonal desde el fondo a la derecha: se ven el mostrador, los expositores y la mesita
    overview: { x: 380,   y: -30, z: 820,  yaw: -31, pitch: -2 },
    contacto: { x: -380,  y: 0,   z: 380,  yaw: -90, pitch: -8 },
    sala4:    { x: -1130, y: 40,  z: -300, yaw: -90, pitch: 0 },
  };
  // en el móvil la pantalla es estrecha: la vista general mira más hacia el mostrador, para ver a Beks
  if (Math.min(innerWidth, 9999) < 700) POSES.overview = { x: 380, y: -30, z: 760, yaw: -56, pitch: -2 };
  const TARGETS = [
    { id: 'sala4',    name: '← Sala IV', sub: 'Cerámica' },
    { id: 'contacto', name: 'Mostrador', sub: 'Contacto' },
  ];
  // acercarse a cada expositor sin salir de la sala
  const VISTAS = {
    laminas: { name: 'Láminas', sub: 'qui sóc', pose: { x: -330, y: -170, z: -300, yaw: -18, pitch: -4 } },
    piezas:  { name: 'Cerámica', sub: '5 piezas', pose: { x: 400, y: 60, z: -300, yaw: 10, pitch: -22 } },
    prints:  { name: 'Prints', sub: 'nostalgia', pose: { x: 0, y: -20, z: 120, yaw: 180, pitch: 0 } },
  };
  const skirt = '<div class="skirt"></div>', ring = '<div class="target-ring"></div>';

  const MESITA = { x: 280, z: 140 };                 // mesita de las pegatinas
  const MOSTRADOR = { x: -770, z: 380, L: 560, H: 235, D: 160 };
  const DETRAS = { x: -905, z: 380 };                // donde se pone Beks para atender
  const BEKS = { w: 204, h: 240 };

  // ---------- lo que se vende (se añade a la cesta pinchándolo de cerca) ----------
  const PRODUCTOS = {};
  const aPrecio = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return n > 0 ? n : null; };
  function producto(tipo, i, base = {}, obra = {}, coleccion, nombre) {
    const id = `${tipo}-${i + 1}`;
    const titulo = M.has(base.titulo) ? base.titulo : M.has(obra.titulo) ? `${nombre} «${obra.titulo}»` : `${nombre} n.º ${i + 1}`;
    return (PRODUCTOS[id] = { id, titulo, coleccion, precio: aPrecio(base.precio), img: M.has(base.img) ? base.img : (obra.img || '') });
  }
  const TAMANOS = T.tamanosLaminas || [];
  const LAMINAS = (T.laminas || []).map((b, i) => producto('lamina', i, b, (C.cuadros || [])[i], 'qui sóc', 'Lámina'));
  const PRINTS = (T.prints || []).map((b, i) => producto('print', i, b, (C.nostalgia || [])[i], 'nostalgia // no te sulfures', 'Print'));
  const PIEZAS = (T.ceramica || []).map((b, i) => producto('ceramica', i, b, {}, 'Cerámica', 'Pieza de cerámica'));

  // ---------- muebles ----------
  // caja de bloques de hormigón (coordenadas del expositor; el suelo es y = 0)
  function caja({ x, z, w, h, d }) {
    return P('cj-f lit', { w, h, x, y: -h / 2, z: z + d / 2 })
      + P('cj-t lit', { w, h: d, x, y: -h, z, rx: 90 })
      + P('cj-s lit', { w: d, h, x: x - w / 2, y: -h / 2, z, ry: -90 })
      + P('cj-s lit', { w: d, h, x: x + w / 2, y: -h / 2, z, ry: 90 });
  }
  // hueco o pieza en 3D de pie sobre (x, base, z)
  function pieza(p, prod, x, base, z) {
    const attr = prod ? `data-producto="${prod.id}" title="${M.esc(prod.titulo)}"` : '';
    if (M.has(p.modelo)) {
      M.loadModelViewer();
      return P('comprable', { w: 170, h: 210, x, y: base - 105, z: z + 4 },
        `<model-viewer class="ceramic-model" src="${M.esc(M.asset(p.modelo))}" alt="${M.esc(p.titulo || 'Pieza de cerámica')}" auto-rotate rotation-per-second="20deg" interaction-prompt="none" disable-zoom shadow-intensity="0"></model-viewer>`, attr);
    }
    return P('ceramic-slot comprable', { w: 110, h: 150, x, y: base - 75, z: z + 4, img: url('assets/img/ceramica-hueco.svg') }, '', attr);
  }

  // EXPOSITOR 3 · escalones de bloques con 5 piezas de cerámica
  function expositorCeramica() {
    const piezas = [...(T.ceramica || [])]; while (piezas.length < 5) piezas.push({});
    const B = {
      A: { x: -150, z: -95, w: 250, h: 250, d: 150 },
      B: { x: 140,  z: -95, w: 250, h: 190, d: 150 },
      C: { x: -20,  z: 55,  w: 340, h: 120, d: 150 },
      D: { x: 250,  z: 75,  w: 170, h: 70,  d: 130 },
      E: { x: -290, z: 75,  w: 150, h: 50,  d: 120 },
    };
    let s = P('m-shade', { w: 820, h: 440, y: 0.6, rx: 90 });
    Object.values(B).forEach(b => { s += caja(b); });
    // azulejos de colores sobre el bloque bajo, como en la foto
    ['#7b2b3a', '#2f4f3a', '#c98a3a'].forEach((c, i) => { s += P('cj-tile', { w: 38, h: 38, x: -330 + i * 44, y: -52, z: 75, rx: 90, rz: (i - 1) * 8 }, `<i style="position:absolute;inset:0;border-radius:2px;background:${c}"></i>`); });
    [[B.A.x, -B.A.h, B.A.z], [B.B.x, -B.B.h, B.B.z], [-100, -B.C.h, B.C.z], [70, -B.C.h, B.C.z], [B.D.x, -B.D.h, B.D.z]]
      .forEach(([x, base, z], i) => { s += pieza(piezas[i], PIEZAS[i], x, base, z); });
    return P('cosa expo3', { x: 470, y: M.FLOOR, z: -800, ry: -6 }, s, 'data-target="piezas"');
  }

  // láminas o prints: foto si la hay; si no, hueco. Cada una es un producto de la cesta
  const hoja = (cls, it) => !it ? `<i class="${cls} vacia"></i>` : M.has(it.img)
    ? `<i class="${cls}" data-producto="${it.id}" style="--im:${url(it.img)}" title="${M.esc(it.titulo)}"></i>`
    : `<i class="${cls} vacia" data-producto="${it.id}" title="${M.esc(it.titulo)}"></i>`;
  const ciclo = (lista, n) => Array.from({ length: n }, (_, i) => lista.length ? lista[i % lista.length] : null);

  // cartel de precios de las láminas, en la pared, junto al expositor giratorio
  function cartelLaminas() {
    if (!TAMANOS.length) return '';
    const filas = TAMANOS.map(o => `<li><b>${M.esc(o.nombre)}</b><i></i><span>${aPrecio(o.precio) ? String(aPrecio(o.precio)).replace('.', ',') + ' €' : 'a consultar'}</span></li>`).join('');
    return P('cartel-precios', { w: 190, h: 150, x: -180, y: -150, z: -993 }, `<h4>Láminas</h4><p>qui sóc</p><ul>${filas}</ul>`, 'data-target="laminas"');
  }

  // EXPOSITOR 1 · giratorio de láminas de «qui sóc» (4 caras de 2 × 7)
  function expositorLaminas() {
    const hojas = ciclo(LAMINAS, 56);
    const S = 210, top = -330, alto = 560, cy = top - alto / 2;
    let s = P('m-shade', { w: 360, h: 360, y: 0.6, rx: 90 });
    [0, 90].forEach(r => { s += P('ex1-leg', { w: 330, h: 12, y: -22, ry: r }); s += P('ex1-pole', { w: 14, h: -top, y: top / 2, ry: r }); });
    [[165, 0], [-165, 0], [0, 165], [0, -165]].forEach(([x, z]) => { s += P('ex1-wheel', { w: 26, h: 26, x, y: -13, z }); });
    [[0, S / 2, 0], [S / 2, 0, 90], [0, -S / 2, 180], [-S / 2, 0, -90]].forEach(([x, z, ry], f) => {
      const html = hojas.slice(f * 14, f * 14 + 14).map(it => `<div class="bolsillo">${hoja('lamina', it)}</div>`).join('');
      s += P('ex1-face lit', { w: S, h: alto, x, y: cy, z, ry }, html);
    });
    s += P('ex1-pole', { w: 30, h: 30, y: top - alto - 6, rx: 90 });
    return P('cosa expo1', { x: -470, y: M.FLOOR, z: -760, ry: 28 }, s, 'data-target="laminas"') + cartelLaminas();
  }

  // EXPOSITOR 2 · de pared, prints de «nostalgia // no te sulfures» (2 × 8 por expositor)
  function expositoresPrints() {
    const hojas = ciclo(PRINTS, 48);
    let s = '';
    [-560, 0, 560].forEach((x, k) => {
      const html = hojas.slice(k * 16, k * 16 + 16).map(it => `<div class="bolsillo">${hoja('print', it)}</div>`).join('');
      s += P('cosa ex2 lit solo-dentro', { w: 300, h: 760, x, y: -20, z: 993, ry: 180 }, html, 'data-target="prints"');
    });
    return s;
  }

  // MOSTRADOR de acero (pared izquierda), con flores amarillas encima
  function mostrador() {
    const { L, H, D } = MOSTRADOR;
    let s = P('m-shade', { w: L + 100, h: D + 100, y: 0.6, rx: 90 });
    s += P('mo-front lit', { w: L, h: H, y: -H / 2, z: D / 2 }, '<div class="mo-logo"><b>Beca</b><span>Tienda del museo</span></div>');
    s += P('mo-side lit', { w: D, h: H, x: L / 2, y: -H / 2, ry: 90 });
    s += P('mo-side lit', { w: D, h: H, x: -L / 2, y: -H / 2, ry: -90 });
    s += P('mo-top lit', { w: L + 8, h: D + 8, y: -H, rx: 90 });
    s += P('plant', { w: 120, h: 175, x: -L / 2 + 70, y: -H - 87, z: 20, img: url('assets/img/plantas/flores-amarillas.svg') });
    // la cesta de la compra, encima del mostrador: pinchándola se abre
    s += P('cesta3d', { w: 150, h: 112, x: L / 2 - 110, y: -H - 54, z: 10, img: url('assets/img/cesta.svg') }, '', 'data-target="cesta"');
    return P('cosa mostrador', { x: MOSTRADOR.x, y: M.FLOOR, z: MOSTRADOR.z, ry: 90 }, s, 'data-target="contacto"');
  }

  function build() {
    let h = '';
    h += P('m-floor', { w: 2000, h: 2000, y: 500, rx: 90 });
    h += P('m-ceil', { w: 2000, h: 2000, y: -500, rx: 90 });
    h += P('m-wall', { w: 2000, h: 1000, z: -1000 }, skirt + ring);
    h += M.door({ side: 'left', target: 'sala4', label: '← Sala IV' });
    h += P('m-wall side', { w: 2000, h: 1000, x: 1000, ry: -90 }, skirt);
    // pared de detrás (solo se ve desde dentro: la cámara entra por aquí)
    h += P('m-wall solo-dentro', { w: 2000, h: 1000, z: 1000, ry: 180 }, skirt);

    [-470, 470].forEach(x => { h += P('m-pool m-glow', { w: 700, h: 720, x, y: -160, z: -998 }); });
    [-560, 0, 560].forEach(x => { h += P('m-pool m-glow solo-dentro', { w: 520, h: 640, x, y: -170, z: 998, ry: 180 }); });
    h += P('m-pool m-glow', { w: 700, h: 620, x: -998, y: -170, z: 380, ry: 90 });
    h += P('m-pool', { w: 1300, h: 1300, y: 499, z: -300, rx: 90 });
    h += P('', { w: 900, h: 90, y: -400, z: -996 }, '<div class="vinyl">Tienda</div>');

    h += expositorLaminas();
    h += expositorCeramica();
    h += expositoresPrints();
    h += mostrador();
    // detrás del mostrador, escrito en la pared: los datos de la tarjeta de visita
    const c = C.contacto || {}, limpia = v => String(v || '').replace(/^https?:\/\/(www\.)?/, '').replace(/^mailto:/, '').replace(/\/$/, '');
    h += P('', { w: 760, h: 330, x: -994, y: -190, z: MOSTRADOR.z, ry: 90 },
      `<div class="pared-contacto"><p class="lol">Lots of love</p><p class="ahm">Arte hecho a mano</p>`
      + `<p class="ig">${M.esc(M.has(c.instagram) ? (c.instagram.startsWith('@') ? c.instagram : '@' + limpia(c.instagram).split('/').pop()) : '@becabequitas')}</p>`
      + `<p class="em">${M.esc(limpia(c.email) || 'soybecabequitas@gmail.com')}</p><p class="web">${M.esc(limpia(c.web) || 'becabequitas.com')}</p></div>`,
      'data-target="contacto"');

    h += M.lamp({ x: 0, z: 0 });
    h += M.mesita({ x: MESITA.x, z: MESITA.z, ry: -10 });
    h += M.plant('strelitzia', { x: -840, z: 800, w: 330, h: 560 });
    h += M.plant('monstera', { x: 820, z: 560, w: 360, h: 520 });
    h += M.flowers('tulipanes', { x: 860, z: 200 });

    // Beks (aparece corriendo al entrar y se queda detrás del mostrador)
    const svg = window.Guia && Guia.svg ? Guia.svg() : '';
    h += P('beks3d-p oculto', { w: BEKS.w, h: BEKS.h, x: DETRAS.x, y: 500, z: DETRAS.z }, `<div class="beks3d con-mandil">${svg}</div>`, 'data-target="beks"');
    return h;
  }

  // ---------- Beks corre a ponerse detrás del mostrador ----------
  let beksEl = null, beksPos = null, cam = { x: 0, z: 900 }, listo = false;
  function ponBeks({ x, z, pie }) {
    // pie: altura de los pies (500 = suelo; detrás del mostrador sube a un escalón)
    beksPos = { x, z, pie };
    beksEl.style.setProperty('--x', x + 'px');
    beksEl.style.setProperty('--z', z + 'px');
    beksEl.style.setProperty('--y', (pie - BEKS.h / 2) + 'px');
  }
  function onFrame(pose) {
    cam = pose;
    if (!beksEl || !beksPos) return;
    // mira siempre hacia la visitante
    beksEl.style.setProperty('--ry', (Math.atan2(pose.x - beksPos.x, pose.z - beksPos.z) * 180 / Math.PI) + 'deg');
    const b = beksEl.firstElementChild; if (b) b.classList.toggle('talking', !!(window.Guia && Guia.talking));
  }
  function alMostrador(listoCb) {
    beksEl = document.querySelector('.beks3d-p');
    if (!beksEl) return listoCb && listoCb();
    const fin = { x: DETRAS.x, z: DETRAS.z, pie: 360 };
    if (listo || M.reduce) { beksEl.classList.remove('oculto'); ponBeks(fin); if (window.Guia) { Guia.mandil(true); Guia.tienda(true); } listo = true; return listoCb && listoCb(); }
    listo = true;
    // primero se pone el mandil (en su esquina) y luego sale corriendo
    if (window.Guia) { Guia.mandil(true); if (M.has((C.guia || {}).mandil)) Guia.say([C.guia.mandil], { soft: true }); }
    setTimeout(() => { if (window.Guia) { Guia.close(); Guia.tienda(true); } correr(); }, 1500);
    function correr() {
      // recorrido: entra por abajo a la izquierda, rodea el mostrador por el lado de la puerta y se pone detrás
      const ruta = [{ x: -420, z: 160 }, { x: -650, z: 30 }, { x: DETRAS.x, z: 20 }, { x: DETRAS.x, z: DETRAS.z }];
      const largos = ruta.slice(1).map((p, i) => Math.hypot(p.x - ruta[i].x, p.z - ruta[i].z));
      const total = largos.reduce((a, b) => a + b, 0);
      const svg = beksEl.firstElementChild;
      beksEl.classList.remove('oculto'); svg.classList.add('walking');
      setTimeout(async () => {
        await M.tween(2100, t => {
          let d = t * total, i = 0;
          while (i < largos.length - 1 && d > largos[i]) { d -= largos[i]; i++; }
          const u = Math.min(1, d / largos[i]), a = ruta[i], b = ruta[i + 1];
          const salto = Math.abs(Math.sin(t * Math.PI * 9)) * 16;
          const pie = t < .85 ? 500 - salto : 500 - (500 - fin.pie) * ((t - .85) / .15);   // al final sube al escalón
          ponBeks({ x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, pie });
        });
        ponBeks(fin); svg.classList.remove('walking');
        listoCb && listoCb();
      }, 450);
    }
  }

  const init = window.Sala.makeRoom({
    build, poses: POSES, targets: TARGETS, room: 'sala5', mesita: MESITA, vistas: VISTAS, onFrame,
    acciones: {
      beks: () => window.Guia && Guia.card(document.querySelector('.beks3d-p')),
      cesta: () => window.Carrito && Carrito.open(),
    },
    // de cerca, pinchar una lámina, un print o una pieza la mete en la cesta
    onProducto: (id, el) => {
      if (!window.Carrito || !PRODUCTOS[id]) return;
      if (id.startsWith('lamina-') && TAMANOS.length) Carrito.elegir(PRODUCTOS[id], TAMANOS, el);
      else Carrito.add(PRODUCTOS[id], el);
    },
  });
  window.Sala5 = { init, POSES, alMostrador, PRODUCTOS };
})();
