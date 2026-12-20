/* ==========================================================
   Sala II · cuadros «qui sóc»
   Pared izquierda: texto escrito en la pared · Pared central: 4 cuadros
   Pared derecha: abertura hacia la Sala III
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {};
  const P = M.plane;

  const POSES = {
    entrada: { x: 0,    y: -30, z: 1600, yaw: 0,   pitch: 2 },
    overview:{ x: 0,    y: -10, z: 900,  yaw: 0,   pitch: 0 },
    texto:   { x: -440, y: -40, z: -420, yaw: -90, pitch: 0 },
    cuadros: { x: 0,    y: -40, z: -220, yaw: 0,   pitch: 0 },
    sala3:   { x: 1130, y: 40,  z: -300, yaw: 90,  pitch: 0 },
    pasillo: { x: 0,    y: 40,  z: 1500, yaw: 180, pitch: 0 },
  };
  const TARGETS = [
    { id: 'pasillo', name: '← Pasillo', sub: 'Fotografías' },
    { id: 'texto',   name: 'Texto',     sub: 'Pared izquierda' },
    { id: 'cuadros', name: 'qui sóc',   sub: 'Pared central' },
    { id: 'sala3',   name: 'Sala III',  sub: 'nostalgia →' },
  ];
  const ring = '<div class="target-ring"></div>', skirt = '<div class="skirt"></div>';

  const MESITA = { x: 600, z: -330 };   // mesita de las pegatinas

  // Pared de detrás: la entrada desde el pasillo, con sus fotos (es el mismo pasillo, visto desde este lado)
  function pasilloDetras() {
    const Z = 1000, L = 5000, D = 600, DH = 760, top = 500 - DH;   // hueco de 600 × 760
    let s = '';
    s += P('m-wall', { w: 1000 - D / 2, h: 1000, x: -(1000 + D / 2) / 2, z: Z, ry: 180 }, skirt);
    s += P('m-wall', { w: 1000 - D / 2, h: 1000, x: (1000 + D / 2) / 2, z: Z, ry: 180 }, skirt);
    s += P('m-wall', { w: D, h: 1000 - DH, y: (-500 + top) / 2, z: Z, ry: 180 });
    s += P('door', { w: D, h: DH, y: (top + 500) / 2, z: Z - 1, ry: 180 }, ring + '<span class="door-label">← Pasillo</span>', 'data-target="pasillo"');
    // el pasillo: 1000 de ancho, de z = 1000 a z = 6000
    s += P('m-floor', { w: 1000, h: L, y: 500, z: Z + L / 2, rx: 90 });
    s += P('m-ceil', { w: 1000, h: L, y: -500, z: Z + L / 2, rx: 90 });
    s += P('m-wall side', { w: L, h: 1000, x: -500, z: Z + L / 2, ry: 90 }, skirt);
    s += P('m-wall side', { w: L, h: 1000, x: 500, z: Z + L / 2, ry: -90 }, skirt);
    s += P('m-wall', { w: 1000, h: 1000, z: Z + L, ry: 180 }, skirt);
    // fotos, en el mismo sitio que en el pasillo (allí la 1.ª está junto a la Sala I, al fondo)
    (C.pasillo || []).slice(0, 5).forEach((f, i) => {
      const sd = i % 2 ? -1 : 1, x = -494 * sd, z = Z + 4100 - i * 750, ry = 90 * sd, m = M.fotoPasillo(f);
      s += P('m-pool m-glow', { w: 900, h: 900, x: x * 1.008, y: -190, z, ry });
      s += P('', { w: m.w, h: m.h, x, y: -40, z, ry }, M.frame({ style: `--fw:${m.w}px;--fh:${m.h}px;--mat:${m.mat}px`, img: f.img, label: 'Foto ' + M.ROMAN[i] }), 'data-target="pasillo"');
    });
    return s;
  }

  function build() {
    let h = '';
    h += P('m-floor', { w: 2000, h: 2000, y: 500, rx: 90 });
    h += P('m-ceil', { w: 2000, h: 2000, y: -500, rx: 90 });
    h += P('m-wall', { w: 2000, h: 1000, z: -1000 }, skirt + ring, 'data-target="cuadros"');
    h += P('m-wall side', { w: 2000, h: 1000, x: -1000, ry: 90 }, skirt + ring, 'data-target="texto"');
    h += M.door({ side: 'right', target: 'sala3', label: 'Sala III →' });
    h += pasilloDetras();

    // luces
    [-690, -230, 230, 690].forEach(x => { h += P('m-pool m-glow', { w: 560, h: 640, x, y: -170, z: -998 }); });
    [-760, -420, -80].forEach(z => { h += P('m-pool m-glow', { w: 560, h: 640, x: -998, y: -170, z, ry: 90 }); });
    h += P('m-pool', { w: 1400, h: 1400, y: 499, z: -200, rx: 90 });

    // mobiliario y plantas
    h += M.rug({ x: 0, z: -330, sala: 2 });
    h += M.bench({ x: 0, z: -330 });
    h += M.mesita({ x: MESITA.x, z: MESITA.z, ry: -12 });
    h += M.lamp({ x: 0, z: 0 });
    h += M.plant('monstera', { x: -785, z: 520, w: 400, h: 560 });
    h += M.plant('strelitzia', { x: 745, z: 560, w: 470, h: 720 });
    h += M.flowers('tulipanes', { x: -860, z: 850 });
    h += M.flowers('orquidea', { x: 860, z: 780 });

    // rótulo
    h += P('', { w: 900, h: 90, y: -400, z: -996 }, '<div class="vinyl">qui sóc</div>', 'data-target="cuadros"');

    // pared izquierda · texto escrito en la pared
    h += P('', { w: 1500, h: 620, x: -994, y: -40, z: -420, ry: 90 }, M.wallText((C.sala2 || {}).textoPared), 'data-target="texto"');

    // pared central · cuadros en fila (ahora 4)
    const Q = (C.cuadros || []).slice(0, 8);
    const n = Q.length || 4, gap = n > 5 ? 230 : 400;
    for (let i = 0; i < n; i++) {
      // cada marco, a la medida de su cuadro (formato en contenido.js)
      const q = Q[i] || {}, x = (i - (n - 1) / 2) * gap, m = M.medida(q, n > 5 ? 220 : 340);
      h += P('', { w: m.w, h: m.h, x, y: -70, z: -993 }, M.frame({ cls: 'cuadro', style: m.style, img: q.img, label: 'Cuadro ' + M.ROMAN[i] }), 'data-target="cuadros"');
      h += P('', { w: 170, h: 80, x: x - m.w / 2 + 85, y: -70 + m.h / 2 + 55, z: -993 }, M.cartela({ k: 'Cuadro ' + M.ROMAN[i] + (M.has(q.anio) ? ' · ' + q.anio : ''), t: q.titulo }), 'data-target="cuadros"');
    }
    return h;
  }

  // sentada en el banco, mirando a los cuadros
  const SEAT = { x: 0, y: 115, z: -235, yaw: 0, pitch: 4 };
  window.Sala2 = { init: window.Sala.makeRoom({ build, poses: POSES, targets: TARGETS, room: 'sala2', seat: SEAT, mesita: MESITA }), POSES };
})();
