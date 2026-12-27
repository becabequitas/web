/* ==========================================================
   Sala II · cuadros «qui sóc»
   Pared izquierda: texto escrito en la pared · Pared central: 4 cuadros y una incógnita (el último reel)
   Pared derecha: paso a la Sala III
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {};
  const P = M.plane;

  const POSES = {
    entrada: { x: 0,    y: -30, z: 1600, yaw: 0,   pitch: 2 },
    overview:{ x: 0,    y: -10, z: 900,  yaw: 0,   pitch: 0 },
    texto:   { x: -440, y: -40, z: -420, yaw: -90, pitch: 0 },
    cuadros: { x: 0,    y: -40, z: -220, yaw: 0,   pitch: 0 },
    sala4:   { x: 1130, y: 40,  z: -300, yaw: 90,  pitch: 0 },
    sala:    { x: 0,    y: -30, z: 1600, yaw: 0,   pitch: 2 },   // se vuelve por donde se entró
  };
  const TARGETS = [
    { id: 'sala',    name: '← Sala I',  sub: 'Bienvenida' },
    { id: 'texto',   name: 'Texto',     sub: 'Pared izquierda' },
    { id: 'cuadros', name: 'qui sóc',   sub: 'Pared central' },
    { id: 'sala4',   name: 'Sala III →', sub: 'Cerámica' },
  ];
  const ring = '<div class="target-ring"></div>', skirt = '<div class="skirt"></div>';

  const MESITA = { x: 600, z: -330 };   // mesita de las pegatinas

  function build() {
    let h = '';
    h += P('m-floor', { w: 2000, h: 2000, y: 500, rx: 90 });
    h += P('m-ceil', { w: 2000, h: 2000, y: -500, rx: 90 });
    h += P('m-wall', { w: 2000, h: 1000, z: -1000 }, skirt + ring, 'data-target="cuadros"');
    h += P('m-wall side', { w: 2000, h: 1000, x: -1000, ry: 90 }, skirt + ring, 'data-target="texto"');
    h += M.door({ side: 'right', target: 'sala4', label: 'Sala III →' });
    // pared de detrás (solo se ve desde dentro: la cámara entra por aquí)
    h += P('m-wall solo-dentro', { w: 2000, h: 1000, z: 1000, ry: 180 }, skirt);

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

    // pared central · cuadros en fila y, al final, el hueco de la próxima obra con su interrogación
    const Q = (C.cuadros || []).slice(0, 7), n = Q.length + 1, gap = n > 5 ? 1800 / n : 390;
    const X = i => (i - (n - 1) / 2) * gap;
    for (let i = 0; i < Q.length; i++) {
      // cada marco, a la medida de su cuadro (formato en contenido.js)
      const q = Q[i] || {}, x = X(i), m = M.medida(q, n > 5 ? 220 : 320);
      h += P('', { w: m.w, h: m.h, x, y: -70, z: -993 }, M.frame({ cls: 'cuadro', style: m.style, img: q.img, label: 'Cuadro ' + M.ROMAN[i] }), 'data-target="cuadros"');
      h += P('', { w: 170, h: 80, x: x - m.w / 2 + 85, y: -70 + m.h / 2 + 55, z: -993 }, M.cartela({ k: 'Cuadro ' + M.ROMAN[i] + (M.has(q.anio) ? ' · ' + q.anio : ''), t: q.titulo }), 'data-target="cuadros"');
    }
    h += P('cosa', { w: 240, h: 320, x: X(n - 1), y: -70, z: -993 }, M.frame({ cls: 'cuadro', style: '--fw:240px;--fh:320px;--mat:0px', inner: M.INCOGNITA }), 'data-target="reel"');
    h += P('', { w: 170, h: 80, x: X(n - 1) - 35, y: 145, z: -993 }, M.cartela({ k: 'Cuadro ' + M.ROMAN[n - 1], t: '¿Qué será?' }), 'data-target="reel"');
    return h;
  }

  // sentada en el banco, mirando a los cuadros
  const SEAT = { x: 0, y: 115, z: -235, yaw: 0, pitch: 4 };
  window.Sala2 = { init: window.Sala.makeRoom({ build, poses: POSES, targets: TARGETS, room: 'sala2', seat: SEAT, mesita: MESITA,
    acciones: { reel: () => window.open(M.reel(), '_blank', 'noopener') } }), POSES };
})();
