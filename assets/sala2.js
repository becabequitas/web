/* ==========================================================
   Sala II · cuadros «qui sóc»
   Pared izquierda: texto escrito en la pared y aparador de madera · Pared central: 4 cuadros
   Pared derecha: abertura hacia la Sala III
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {};
  const P = M.plane;

  const POSES = {
    entrada: { x: 0,    y: -30, z: 1600, yaw: 0,   pitch: 2 },
    overview:{ x: 0,    y: -10, z: 900,  yaw: 0,   pitch: 0 },
    texto:   { x: -330, y: -20, z: 50,   yaw: -90, pitch: -3 },
    cuadros: { x: 0,    y: -40, z: -220, yaw: 0,   pitch: 0 },
    sala3:   { x: 1130, y: 40,  z: -300, yaw: 90,  pitch: 0 },
  };
  const TARGETS = [
    { id: 'texto',   name: 'Texto',     sub: 'Pared izquierda' },
    { id: 'cuadros', name: 'qui sóc',   sub: 'Pared central' },
    { id: 'sala3',   name: 'Sala III',  sub: 'nostalgia →' },
  ];
  const ring = '<div class="target-ring"></div>', skirt = '<div class="skirt"></div>';

  // texto de la pared: párrafos separados por una línea en blanco
  M.wallText = (t, big = 'Texto por llegar') => M.has(t)
    ? `<div class="wall-text">${t.trim().split(/\n\s*\n/).map(p => `<p>${M.esc(p).replace(/\n/g, '<br>')}</p>`).join('')}</div>`
    : `<div class="wall-text pending"><span class="big">${big}</span><span class="tbd">Por rellenar</span></div>`;

  const MESITA = { x: 600, z: -330 };   // mesita de las pegatinas

  function build() {
    let h = '';
    h += P('m-floor', { w: 2000, h: 2000, y: 500, rx: 90 });
    h += P('m-ceil', { w: 2000, h: 2000, y: -500, rx: 90 });
    h += P('m-wall', { w: 2000, h: 1000, z: -1000 }, skirt + ring, 'data-target="cuadros"');
    h += P('m-wall side', { w: 2000, h: 1000, x: -1000, ry: 90 }, skirt + ring, 'data-target="texto"');
    h += M.door({ side: 'right', target: 'sala3', label: 'Sala III →' });

    // luces
    [-690, -230, 230, 690].forEach(x => { h += P('m-pool m-glow', { w: 560, h: 640, x, y: -170, z: -998 }); });
    [-620, -280, 60].forEach(z => { h += P('m-pool m-glow', { w: 560, h: 640, x: -998, y: -170, z, ry: 90 }); });
    h += P('m-pool', { w: 1400, h: 1400, y: 499, z: -200, rx: 90 });

    // mobiliario y plantas
    h += M.rug({ x: 0, z: -330, sala: 2 });
    h += M.bench({ x: 0, z: -330 });
    h += M.mesita({ x: MESITA.x, z: MESITA.z, ry: -12 });
    h += M.lamp({ x: 0, z: 0 });
    h += M.plant('monstera', { x: -785, z: 640, w: 400, h: 560 });
    h += M.plant('strelitzia', { x: 745, z: 560, w: 470, h: 720 });
    h += M.flowers('tulipanes', { x: -860, z: 850 });
    h += M.flowers('orquidea', { x: 860, z: 780 });

    // rótulo
    h += P('', { w: 900, h: 90, y: -400, z: -996 }, '<div class="vinyl">qui sóc</div>', 'data-target="cuadros"');

    // pared izquierda · texto escrito en la pared y, debajo, el aparador de madera
    // (el aparador va fuera de la franja del banco: si el banco lo atraviesa, Chrome pierde trozos del frente)
    h += P('', { w: 1200, h: 400, x: -994, y: -240, z: 50, ry: 90 }, M.wallText((C.sala2 || {}).textoPared), 'data-target="texto"');
    h += M.aparador({ x: -1000 + M.APARADOR.d / 2 + 14, z: 50, ry: 90, pieza: (C.sala2 || {}).aparador, attrs: 'data-target="texto"' });

    // pared central · cuadros en fila (ahora 4)
    const Q = (C.cuadros || []).slice(0, 8);
    const n = Q.length || 4, fw = n > 5 ? 180 : 230, fh = fw * 4 / 3, gap = n > 5 ? 230 : 380;
    for (let i = 0; i < n; i++) {
      const q = Q[i] || {}, x = (i - (n - 1) / 2) * gap;
      h += P('', { w: fw, h: fh, x, y: -70, z: -993 }, M.frame({ style: `--fw:${fw}px;--fh:${fh}px;--mat:16px`, img: q.img, label: 'Cuadro ' + M.ROMAN[i] }), 'data-target="cuadros"');
      h += P('', { w: 170, h: 80, x: x - fw / 2 + 85, y: -70 + fh / 2 + 55, z: -993 }, M.cartela({ k: 'Cuadro ' + M.ROMAN[i], t: q.titulo }), 'data-target="cuadros"');
    }
    return h;
  }

  // sentada en el banco, mirando a los cuadros
  const SEAT = { x: 0, y: 115, z: -235, yaw: 0, pitch: 4 };
  window.Sala2 = { init: window.Sala.makeRoom({ build, poses: POSES, targets: TARGETS, room: 'sala2', seat: SEAT, mesita: MESITA }), POSES };
})();
