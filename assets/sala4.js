/* ==========================================================
   Sala III · cerámica (antes Sala IV)
   Pared central: el mueble bajo (2 piezas) y, al lado, el mueble alto (1 pieza)
   Pared izquierda: vuelta a la Sala II · Pared derecha: paso a la Tienda
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {};
  const P = M.plane;

  const POSES = {
    entrada:  { x: 0,     y: -30, z: 1600, yaw: 0,   pitch: 2 },
    overview: { x: 0,     y: -10, z: 900,  yaw: 0,   pitch: 0 },
    ceramica: { x: 40,    y: 110, z: -200, yaw: 0,   pitch: 0 },
    sala2:    { x: -1130, y: 40,  z: -300, yaw: -90, pitch: 0 },
    sala5:    { x: 1130,  y: 40,  z: -300, yaw: 90,  pitch: 0 },
  };
  const TARGETS = [
    { id: 'sala2',    name: '← Sala II',   sub: 'qui sóc' },
    { id: 'ceramica', name: 'Cerámica',   sub: 'Pared central' },
    { id: 'sala5',    name: 'Tienda →',  sub: 'Láminas y contacto' },
  ];
  const ring = '<div class="target-ring"></div>', skirt = '<div class="skirt"></div>';
  const CH = { x: -235, z: -890, w: 560, h: 280, d: 200 };   // mueble bajo
  const SH = { x: 300, z: -944, w: 396, h: 700, d: 110 };      // mueble alto, pegado a la misma pared

  // ¿hay algún modelo 3D? entonces carga <model-viewer> (Google) solo cuando haga falta
  M.needModelViewer = () => {
    if (![...(C.ceramica || []), C.estanteria || {}].some(c => M.has(c.modelo)) || document.querySelector('script[data-mv]')) return;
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
    h += M.door({ side: 'left', target: 'sala2', label: '← Sala II' });
    h += M.door({ side: 'right', target: 'sala5', label: 'Tienda →' });
    // pared de detrás (solo se ve desde dentro: la cámara entra por aquí)
    h += P('m-wall solo-dentro', { w: 2000, h: 1000, z: 1000, ry: 180 }, skirt);

    [-300, 300].forEach(x => { h += P('m-pool m-glow', { w: 700, h: 760, x, y: -120, z: -998 }); });
    h += P('m-pool', { w: 1200, h: 700, y: 499, z: -600, rx: 90 });

    h += P('', { w: 900, h: 90, y: -370, z: -996 }, '<div class="vinyl">Cerámica</div>', 'data-target="ceramica"');

    // mueble de madera bajo contra la pared central
    h += M.chest({ x: CH.x, z: CH.z, w: CH.w, h: CH.h, d: CH.d, back: false, attrs: 'data-target="ceramica"' });

    // dos huecos encima del mueble para las piezas 3D
    const top = M.FLOOR - CH.h, pieces = (C.ceramica || []).slice(0, 2);
    [CH.x - 140, CH.x + 140].forEach((x, i) => {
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
    // mueble alto: una sola pieza, en el hueco central a la altura de los ojos
    const fz = SH.z + SH.d / 2, sTop = M.FLOOR - SH.h, tgt = 'data-target="ceramica"', p = C.estanteria || {};
    h += P('shelf-side', { w: SH.d, h: SH.h, x: SH.x - SH.w / 2, y: sTop + SH.h / 2, z: SH.z, ry: -90 }, '', tgt);
    h += P('shelf-side', { w: SH.d, h: SH.h, x: SH.x + SH.w / 2, y: sTop + SH.h / 2, z: SH.z, ry: 90 }, '', tgt);
    // la pieza va dentro del propio frente (como plano aparte, Chrome lo recorta mal)
    const [v0, v1] = M.SHELF_ROWS[1], [u0, u1] = M.SHELF_COLS[1], pc = n => (n * 100).toFixed(2) + '%';
    // el frente va en dos tramos, cortado a la altura de la tapa del mueble bajo: así Chrome no lo parte mal al ordenar los planos
    const foto = M.cssUrl('assets/img/estanteria.png'), h1 = SH.h - CH.h, h2 = CH.h;
    h += P('shelf-front', { w: SH.w, h: h2, x: SH.x, y: M.FLOOR - h2 / 2, z: fz }, `<div class="shelf-foto" style="background-image:${foto};height:${SH.h / h2 * 100}%;bottom:0"></div>`, tgt);
    h += P('shelf-front', { w: SH.w, h: h1, x: SH.x, y: sTop + h1 / 2, z: fz },
      `<div class="shelf-foto" style="background-image:${foto};height:${SH.h / h1 * 100}%;top:0"><div class="shelf-hueco" style="left:${pc(u0)};top:${pc(v0)};width:${pc(u1 - u0)};height:${pc(v1 - v0)}">${M.has(p.modelo)
        ? `<model-viewer class="ceramic-model" src="${M.esc(M.asset(p.modelo))}" alt="${M.esc(p.titulo || 'Pieza de cerámica')}" auto-rotate rotation-per-second="20deg" interaction-prompt="none" disable-zoom></model-viewer>`
        : `<img src="${M.asset('assets/img/ceramica-hueco.svg')}" alt="">`}</div></div>`, tgt);
    h += P('', { w: 170, h: 80, x: SH.x + SH.w / 2 + 125, y: -40, z: -993 }, M.cartela({ k: 'Pieza III', t: p.titulo }), tgt);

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
