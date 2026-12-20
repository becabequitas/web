/* ==========================================================
   Sala III · cuadros «nostalgia // no te sulfures»
   Pared central: en obras (cintas amarillas y grafiti) o 8 cuadros cuando abra
   Pared izquierda: vuelta a la Sala II · Pared derecha: paso a la Sala IV
   Pared de detrás: texto escrito en la pared y aparador de madera con una cala blanca y un hueco para una pieza de cerámica en 3D
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {};
  const P = M.plane;

  const POSES = {
    entrada:   { x: 0,     y: -30, z: 1600, yaw: 0,   pitch: 2 },
    overview:  { x: 0,     y: -10, z: 900,  yaw: 0,   pitch: 0 },
    nostalgia: { x: 0,     y: -40, z: -220, yaw: 0,   pitch: 0 },
    sala2:     { x: -1130, y: 40,  z: -300, yaw: -90, pitch: 0 },
    sala4:     { x: 1130,  y: 40,  z: -300, yaw: 90,  pitch: 0 },
  };
  // darse la vuelta para ver el aparador de la pared de detrás
  const VISTAS = { aparador: { name: 'Aparador', sub: 'Pared de detrás', pose: { x: 0, y: -40, z: 260, yaw: 180, pitch: -3 } } };
  const TARGETS = [
    { id: 'sala2',     name: '← Sala II', sub: 'qui sóc' },
    { id: 'nostalgia', name: 'nostalgia // no te sulfures', sub: (C.sala3 || {}).enObras ? 'En obras' : 'Pared central' },
    { id: 'sala4',     name: 'Sala IV →', sub: 'Cerámica' },
  ];
  const ring = '<div class="target-ring"></div>', skirt = '<div class="skirt"></div>';


  const MESITA = { x: 600, z: -330 };   // mesita de las pegatinas

  function build() {
    let h = '';
    h += P('m-floor', { w: 2000, h: 2000, y: 500, rx: 90 });
    h += P('m-ceil', { w: 2000, h: 2000, y: -500, rx: 90 });
    h += P('m-wall', { w: 2000, h: 1000, z: -1000 }, skirt + ring, 'data-target="nostalgia"');
    h += M.door({ side: 'left', target: 'sala2', label: '← Sala II' });
    h += M.door({ side: 'right', target: 'sala4', label: 'Sala IV →' });

    // pared de detrás (solo se ve desde dentro: la cámara entra a la sala por aquí) con el aparador
    h += P('m-wall solo-dentro', { w: 2000, h: 1000, z: 1000, ry: 180 }, skirt);
    [-300, 300].forEach(x => { h += P('m-pool m-glow solo-dentro', { w: 560, h: 640, x, y: -170, z: 998, ry: 180 }); });
    h += P('solo-dentro', { w: 1400, h: 400, y: -250, z: 996, ry: 180 }, M.wallText((C.sala3 || {}).textoPared), 'data-target="aparador"');
    h += M.aparador({ x: 0, z: 1000 - M.APARADOR.d / 2 - 14, ry: 180, pieza: (C.sala3 || {}).aparador, attrs: 'data-target="aparador"', cls: 'solo-dentro' });

    // luces
    [-690, -230, 230, 690].forEach(x => { h += P('m-pool m-glow', { w: 560, h: 640, x, y: -170, z: -998 }); });
    h += P('m-pool', { w: 1400, h: 1400, y: 499, z: -200, rx: 90 });

    // mobiliario y plantas
    h += M.rug({ x: 0, z: -330, sala: 1 });
    h += M.bench({ x: 0, z: -330 });
    h += M.mesita({ x: MESITA.x, z: MESITA.z, ry: -12 });
    h += M.lamp({ x: 0, z: 0 });
    h += M.plant('strelitzia', { x: -745, z: 560, w: 470, h: 720 });
    h += M.plant('monstera', { x: 785, z: 520, w: 400, h: 560 });
    h += M.flowers('lirios', { x: -860, z: -800 });
    h += M.flowers('tulipanes', { x: 860, z: 850 });

    // rótulo
    h += P('', { w: 1500, h: 90, y: -400, z: -996 }, '<div class="vinyl">nostalgia // no te sulfures</div>', 'data-target="nostalgia"');

    // pared central · en obras: cintas amarillas y grafiti
    const S3 = C.sala3 || {};
    if (S3.enObras) {
      const g = S3.grafiti || [];
      h += P('', { w: 1500, h: 460, y: -40, z: -995 }, M.grafitiHTML(g), 'data-target="nostalgia"');
      h += M.cintas(-993);
      return h;
    }
    // pared central · 8 cuadros en fila
    const Q = (C.nostalgia || []).slice(0, 8);
    const n = Q.length || 8, fw = 180, fh = 240, gap = 230;
    for (let i = 0; i < n; i++) {
      const q = Q[i] || {}, x = (i - (n - 1) / 2) * gap;
      h += P('', { w: fw, h: fh, x, y: -70, z: -993 }, M.frame({ style: `--fw:${fw}px;--fh:${fh}px;--mat:16px`, img: q.img, label: 'Cuadro ' + M.ROMAN[i] }), 'data-target="nostalgia"');
      h += P('', { w: 170, h: 80, x: x - fw / 2 + 85, y: -70 + fh / 2 + 60, z: -993 }, M.cartela({ k: 'Cuadro ' + M.ROMAN[i], t: q.titulo }), 'data-target="nostalgia"');
    }
    return h;
  }

  // sentada en el banco, mirando a los cuadros
  const SEAT = { x: 0, y: 115, z: -235, yaw: 0, pitch: 4 };
  window.Sala3 = { init: window.Sala.makeRoom({ build, poses: POSES, targets: TARGETS, room: 'sala3', seat: SEAT, mesita: MESITA, vistas: VISTAS }), POSES };
})();
