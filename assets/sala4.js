/* ==========================================================
   Sala IV · contacto (versión básica)
   Pared central: tarjeta de contacto + CV · Pared izquierda: vuelta a la Sala III
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {};
  const P = M.plane;

  const POSES = {
    entrada:  { x: 0,     y: -30, z: 1600, yaw: 0,   pitch: 2 },
    overview: { x: 0,     y: -10, z: 900,  yaw: 0,   pitch: 0 },
    contacto: { x: 0,     y: -40, z: -220, yaw: 0,   pitch: 0 },
    sala3:    { x: -1130, y: 40,  z: -300, yaw: -90, pitch: 0 },
  };
  const TARGETS = [
    { id: 'sala3',    name: '← Sala III', sub: 'Cerámica' },
    { id: 'contacto', name: 'Contacto',   sub: 'Pared central' },
  ];
  const ring = '<div class="target-ring"></div>', skirt = '<div class="skirt"></div>';

  const MESITA = { x: 0, z: -280 };   // mesita de las pegatinas

  function build() {
    let h = '';
    h += P('m-floor', { w: 2000, h: 2000, y: 500, rx: 90 });
    h += P('m-ceil', { w: 2000, h: 2000, y: -500, rx: 90 });
    h += P('m-wall', { w: 2000, h: 1000, z: -1000 }, skirt + ring, 'data-target="contacto"');
    h += M.door({ side: 'left', target: 'sala3', label: '← Sala III' });
    h += P('m-wall side', { w: 2000, h: 1000, x: 1000, ry: -90 }, skirt);

    [-180, 300].forEach(x => { h += P('m-pool m-glow', { w: 700, h: 720, x, y: -160, z: -998 }); });
    h += P('m-pool', { w: 1300, h: 1300, y: 499, z: -300, rx: 90 });
    h += P('', { w: 900, h: 90, y: -400, z: -996 }, '<div class="vinyl">Contacto</div>', 'data-target="contacto"');

    // tarjeta de contacto y CV
    const c = C.contacto || {};
    const lines = [['Email', c.email], ['Instagram', c.instagram], ['Web', c.web]]
      .map(([k, v]) => `<li><b>${k}</b><span>${M.has(v) ? M.esc(v.replace(/^https?:\/\/(www\.)?/, '').replace(/^mailto:/, '')) : '<span class="tbd">Por rellenar</span>'}</span></li>`).join('');
    h += P('', { w: 520, h: 420, x: -180, y: -60, z: -993 },
      M.frame({ style: '--fw:520px;--fh:420px;--mat:30px', inner: `<div class="mini-carta"><p>Hablemos</p><ul>${lines}</ul></div>` }), 'data-target="contacto"');
    h += P('', { w: 240, h: 90, x: -440 + 120, y: 230, z: -993 }, M.cartela({ k: 'Contacto', t: 'Escríbeme' }), 'data-target="contacto"');
    h += P('', { w: 280, h: 380, x: 300, y: -60, z: -993 },
      M.frame({ style: '--fw:280px;--fh:380px;--mat:26px', inner: '<div class="mini-cv"><b>CV</b><i></i><i></i><i></i><i></i><i></i><i></i></div>' }), 'data-target="contacto"');
    h += P('', { w: 200, h: 90, x: 160 + 100, y: 210, z: -993 }, M.cartela({ k: 'Documento', t: 'Currículum' }), 'data-target="contacto"');

    h += M.lamp({ x: 0, z: 0 });
    h += M.mesita({ x: MESITA.x, z: MESITA.z });
    h += M.plant('strelitzia', { x: -745, z: -745, w: 470, h: 720 });
    h += M.plant('monstera', { x: 785, z: 600, w: 400, h: 560 });
    h += M.flowers('tulipanes', { x: 860, z: 300 });
    return h;
  }

  window.Sala4 = { init: window.Sala.makeRoom({ build, poses: POSES, targets: TARGETS, room: 'sala4', mesita: MESITA }), POSES };
})();
