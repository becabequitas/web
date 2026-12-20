/* ==========================================================
   Sala IV · cerámica
   Pared central: mueble de madera con 2 piezas de cerámica en 3D
   Pared izquierda: vuelta a la Sala III · Pared derecha: paso a la Sala V
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {};
  const P = M.plane;

  const POSES = {
    entrada:  { x: 0,     y: -30, z: 1600, yaw: 0,   pitch: 2 },
    overview: { x: 0,     y: -10, z: 900,  yaw: 0,   pitch: 0 },
    ceramica: { x: 0,     y: 60,  z: -300, yaw: 0,   pitch: -6 },
    estanteria: { x: -450, y: 150, z: 450, yaw: -90, pitch: 0 },
    sala3:    { x: -1130, y: 40,  z: -300, yaw: -90, pitch: 0 },
    sala5:    { x: 1130,  y: 40,  z: -300, yaw: 90,  pitch: 0 },
  };
  const TARGETS = [
    { id: 'sala3',    name: '← Sala III',  sub: 'nostalgia' },
    { id: 'estanteria', name: 'Estantería', sub: 'Pared izquierda' },
    { id: 'ceramica', name: 'Cerámica',   sub: 'Pared central' },
    { id: 'sala5',    name: 'Sala V →',  sub: 'Tienda' },
  ];
  const ring = '<div class="target-ring"></div>', skirt = '<div class="skirt"></div>';
  const CH = { z: -890, w: 560, h: 280, d: 200 };   // mueble
  const SH = { z: 450, w: 351, h: 620, d: 110 };     // estantería (pared izquierda)

  // ¿hay algún modelo 3D? entonces carga <model-viewer> (Google) solo cuando haga falta
  M.needModelViewer = () => {
    if (![...(C.ceramica || []), ...(C.estanteria || [])].some(c => M.has(c.modelo)) || document.querySelector('script[data-mv]')) return;
    const s = document.createElement('script');
    s.type = 'module'; s.dataset.mv = '1';
    s.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';
    document.head.append(s);
  };

  const MESITA = { x: -580, z: 60 };   // mesita de las pegatinas

  function build() {
    let h = '';
    h += P('m-floor', { w: 2000, h: 2000, y: 500, rx: 90 });
    h += P('m-ceil', { w: 2000, h: 2000, y: -500, rx: 90 });
    h += P('m-wall', { w: 2000, h: 1000, z: -1000 }, skirt + ring, 'data-target="ceramica"');
    h += M.door({ side: 'left', target: 'sala3', label: '← Sala III' });
    h += M.door({ side: 'right', target: 'sala5', label: 'Sala V →' });
    // pared de detrás: ventanal con los nenúfares y el sauce en movimiento
    h += M.ventanal({ video: 'assets/video/ventanal-nenufares.mp4', poster: 'assets/video/ventanal-nenufares-poster.jpg', cls: 'solo-dentro' });

    [-300, 300].forEach(x => { h += P('m-pool m-glow', { w: 700, h: 760, x, y: -120, z: -998 }); });
    h += P('m-pool', { w: 1200, h: 700, y: 499, z: -600, rx: 90 });

    h += P('', { w: 900, h: 90, y: -370, z: -996 }, '<div class="vinyl">Cerámica</div>', 'data-target="ceramica"');

    // mueble de madera contra la pared central
    h += M.chest({ x: 0, z: CH.z, w: CH.w, h: CH.h, d: CH.d, attrs: 'data-target="ceramica"' });

    // dos huecos encima del mueble para las piezas 3D
    const top = M.FLOOR - CH.h, pieces = (C.ceramica || []).slice(0, 2);
    [-140, 140].forEach((x, i) => {
      const c = pieces[i] || {};
      if (M.has(c.modelo)) {
        h += P('', { w: 220, h: 260, x, y: top - 130, z: CH.z },
          `<model-viewer class="ceramic-model" src="${M.esc(M.asset(c.modelo))}" alt="${M.esc(c.titulo || 'Pieza de cerámica')}" auto-rotate rotation-per-second="20deg" interaction-prompt="none" disable-zoom shadow-intensity="0"></model-viewer>`, 'data-target="ceramica"');
      } else {
        [0, 90].forEach(ry => { h += P('ceramic-slot', { w: 150, h: 200, x, y: top - 100, z: CH.z, ry, img: M.cssUrl('assets/img/ceramica-hueco.svg') }); });
      }
      h += P('', { w: 170, h: 80, x: x - 70 + 85, y: -150, z: -993 }, M.cartela({ k: 'Pieza ' + M.ROMAN[i], t: c.titulo }), 'data-target="ceramica"');
    });

    // alfombra, banqueta, lámpara, plantas
    h += M.rug({ x: 0, z: 60, sala: 3 });
    h += M.bench({ x: 0, z: 60 });
    h += M.mesita({ x: MESITA.x, z: MESITA.z, ry: 12 });
    h += M.lamp({ x: 0, z: 0 });
    // estantería con 12 huecos (3 por balda) para piezas 3D
    const E = C.estanteria || [], fx = -1000 + SH.d, sTop = M.FLOOR - SH.h, tgt = 'data-target="estanteria"';
    h += P('shelf-front', { w: SH.w, h: SH.h, x: fx, y: sTop + SH.h / 2, z: SH.z, ry: 90, img: M.cssUrl('assets/img/estanteria.png') }, '', tgt);
    h += P('shelf-side', { w: SH.d, h: SH.h, x: -1000 + SH.d / 2, y: sTop + SH.h / 2, z: SH.z + SH.w / 2 }, '', tgt);
    h += P('shelf-side', { w: SH.d, h: SH.h, x: -1000 + SH.d / 2, y: sTop + SH.h / 2, z: SH.z - SH.w / 2, ry: 180 }, '', tgt);
    M.SHELF_ROWS.forEach(([v0, v1], r) => M.SHELF_COLS.forEach(([u0, u1], c) => {
      const i = r * 3 + c, p = E[i] || {}, u = (u0 + u1) / 2;
      const ph = Math.round((v1 - v0) * SH.h * .7), pw = Math.round((u1 - u0) * SH.w * .62);
      const z = SH.z - (u - .5) * SH.w, y = sTop + v1 * SH.h - ph / 2 - 2;
      h += M.has(p.modelo)
        ? P('', { w: pw + 30, h: ph + 20, x: fx + 6, y: y - 8, z, ry: 90 }, `<model-viewer class="ceramic-model" src="${M.esc(M.asset(p.modelo))}" alt="${M.esc(p.titulo || 'Pieza ' + (i + 1))}" auto-rotate rotation-per-second="20deg" interaction-prompt="none" disable-zoom></model-viewer>`, tgt)
        : P('ceramic-slot', { w: pw, h: ph, x: fx + 6, y, z, ry: 90, img: M.cssUrl('assets/img/ceramica-hueco.svg') });
    }));

    // plantas y flores
    // (las plantas altas van delante: la tapa del mueble confunde a Chrome con lo que hay detrás)
    h += M.flowers('lirios', { x: -820, z: -800 });
    h += M.flowers('orquidea', { x: 860, z: 700 });
    h += M.plant('monstera', { x: 785, z: 250, w: 400, h: 560 });
    M.needModelViewer();
    return h;
  }

  // sentada en el banco, mirando al mueble de la cerámica
  const SEAT = { x: 0, y: 120, z: 80, yaw: 0, pitch: 3 };
  window.Sala4 = { init: window.Sala.makeRoom({ build, poses: POSES, targets: TARGETS, room: 'sala4', seat: SEAT, mesita: MESITA }), POSES };
})();
