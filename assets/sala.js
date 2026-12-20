/* ==========================================================
   Sala I · escena 3D compartida por la portada y /sala/
   Pared izquierda: vídeo + reseñas · Pared central: 5 favoritos
   Pared derecha: entrada al pasillo (sin puerta)
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {};
  const P = M.plane;

  // Medidas de la sala en px de mundo: ancho 2000 · alto 1000 · fondo 2000
  const POSES = {
    entrada:   { x: 0,    y: -30, z: 1600, yaw: 0,   pitch: 2 },
    overview:  { x: 0,    y: -10, z: 900,  yaw: 0,   pitch: 0 },
    izquierda: { x: -440, y: -40, z: -420, yaw: -90, pitch: 0 },
    centro:    { x: 0,    y: -40, z: -220, yaw: 0,   pitch: 0 },
    pasillo:   { x: 1130, y: 40,  z: -300, yaw: 90,  pitch: 0 },
  };
  const TARGETS = [
    { id: 'izquierda', name: 'Pared izquierda', sub: 'Vídeo y notas' },
    { id: 'centro',    name: 'Pared central',   sub: '5 favoritos' },
    { id: 'pasillo',   name: 'Pasillo',         sub: 'Fotografías →' },
  ];
  const ring = '<div class="target-ring"></div>';
  const skirt = '<div class="skirt"></div>';

  // tablón de post-its de la sala: hasta 8 notas y un hueco para escribir la tuya
  function postitBoard(list) {
    const notes = list.slice(0, 8).map((r, i) => M.postit(r, i, { small: true })).join('');
    const blanks = list.length ? '' : ['amarillo', 'rosa'].map((c, i) => `<figure class="postit postit-${c}" style="--rot:${i ? 3 : -2}deg"></figure>`).join('');
    return blanks + notes + '<figure class="postit postit-new" style="--rot:1.5deg">Deja tu nota ✎</figure>';
  }

  // mesita de las pegatinas, a la derecha del banco
  const MESITA = { x: 600, z: -330 };

  function build() {
    let h = '';
    // caja
    h += P('m-floor', { w: 2000, h: 2000, y: 500, rx: 90 });
    // los raíles de luz se dibujan dentro del techo (un plano fino aparte rompe el orden de profundidad)
    h += P('m-ceil', { w: 2000, h: 2000, y: -500, rx: 90 });
    h += P('m-wall', { w: 2000, h: 1000, z: -1000 }, skirt + ring, 'data-target="centro"');
    h += P('m-wall side', { w: 2000, h: 1000, x: -1000, ry: 90 }, skirt + ring, 'data-target="izquierda"');
    // pared derecha con hueco (z de -560 a -40, alto 720)
    h += P('m-wall side', { w: 440, h: 1000, x: 1000, z: -780, ry: -90 }, skirt);
    h += P('m-wall side', { w: 1040, h: 1000, x: 1000, z: 480, ry: -90 }, skirt);
    h += P('m-wall side', { w: 520, h: 280, x: 1000, y: -360, z: -300, ry: -90 });
    h += P('door', { w: 520, h: 720, x: 999, y: 140, z: -300, ry: -90 }, ring + '<span class="door-label">Pasillo →</span>', 'data-target="pasillo"');
    // tramo de pasillo que se ve por el hueco
    h += P('m-floor', { w: 1600, h: 520, x: 1800, y: 500, z: -300, rx: 90 });
    h += P('m-ceil', { w: 1600, h: 520, x: 1800, y: -220, z: -300, rx: 90 });
    h += P('m-wall side', { w: 1600, h: 720, x: 1800, y: 140, z: -560 }, skirt);
    h += P('m-wall', { w: 1600, h: 720, x: 1800, y: 140, z: -40, ry: 180 }, skirt);
    h += P('m-wall', { w: 520, h: 720, x: 2600, y: 140, z: -300, ry: -90 }, skirt);
    [1450, 2050].forEach((x, i) => {
      const f = (C.pasillo || [])[i] || {}, m = M.fotoPasillo(f, 260, 250, 18);
      h += P('', { w: m.w, h: m.h, x, y: 70, z: -48, ry: 180 }, M.frame({ style: `--fw:${m.w}px;--fh:${m.h}px;--bw:7px;--mat:${m.mat}px`, img: f.img, label: 'Foto ' + M.ROMAN[i] }));
    });

    // pared de detrás: ventanal con el puente y los nenúfares en movimiento
    h += M.ventanal({ video: 'assets/video/ventanal-puente.mp4', poster: 'assets/video/ventanal-puente-poster.jpg', cls: 'solo-dentro' });

    // luz de los focos
    [-800, -400, 0, 400, 800].forEach(x => { h += P('m-pool m-glow', { w: 460, h: 620, x, y: -170, z: -998 }); });
    [-690, -160].forEach(z => { h += P('m-pool m-glow', { w: 700, h: 680, x: -998, y: -160, z, ry: 90 }); });
    h += P('m-pool', { w: 1300, h: 1300, y: 499, z: -300, rx: 90 });

    // banqueta con alfombra, lámpara, plantas y flores
    h += M.rug({ x: 0, z: -330, sala: 1 });
    h += M.bench({ x: 0, z: -330 });
    h += M.mesita({ x: MESITA.x, z: MESITA.z, ry: -12 });
    h += M.lamp({ x: 0, z: 0 });
    h += M.plant('strelitzia', { x: -745, z: 620, w: 470, h: 720 });
    h += M.plant('monstera', { x: 785, z: 330, w: 400, h: 560 });
    h += M.flowers('lirios', { x: 850, z: 720 });

    // pared izquierda · vídeo
    const vid = C.video || {};
    const videoInner = M.has(vid.youtubeId)
      ? `<img src="https://i.ytimg.com/vi/${M.esc(vid.youtubeId)}/hqdefault.jpg" alt="">`
      : '<div class="video-ph"><span class="play"></span></div>';
    h += P('', { w: 560, h: 330, x: -993, y: -70, z: -690, ry: 90 }, M.frame({ cls: 'screen', style: '--fw:560px;--fh:330px;--bw:12px', inner: videoInner }), 'data-target="izquierda"');
    h += P('', { w: 240, h: 90, x: -993, y: 185, z: -530, ry: 90 }, M.cartela({ k: 'Vídeo', t: vid.titulo }), 'data-target="izquierda"');
    // pared izquierda · reseñas en post-its (se rellenan cuando llegan las notas)
    h += P('', { w: 400, h: 420, x: -993, y: -70, z: -150, ry: 90 }, `<div class="postit-board" id="postits-3d">${postitBoard([])}</div>`, 'data-target="izquierda"');
    // cuando la sala ya está en la página, se cargan las notas
    setTimeout(() => M.resenas.load().then(list => { const el = document.getElementById('postits-3d'); if (el) el.innerHTML = postitBoard(list); }), 0);
    h += P('', { w: 220, h: 90, x: -993, y: 215, z: -60, ry: 90 }, M.cartela({ k: 'Reseñas', t: 'Déjame una nota', tFallback: 'Déjame una nota' }), 'data-target="izquierda"');

    // pared central · 5 favoritos repartidos uniformemente (fotos con marco dorado; la playlist, en un disco de vinilo)
    const favs = C.favoritos || [];
    [-800, -400, 0, 400, 800].forEach((x, i) => {
      const f = favs[i] || {};
      if (M.has(f.playlist)) { h += vinilo(x, f, i); return; }
      const m = marco(f);
      h += P('', { w: m.w, h: m.h, x, y: -70, z: -993 }, M.frame({ cls: M.has(f.img) ? 'oro' : '', style: m.style, img: f.img, label: 'Favorito ' + M.ROMAN[i] }), 'data-target="centro"');
      h += P('', { w: 220, h: 90, x: x - 15, y: 170, z: -993 }, M.cartela({ k: 'Favorito ' + M.ROMAN[i], t: f.titulo }), 'data-target="centro"');
    });
    return h;
  }

  // marco dorado a la medida de la foto (formato: 'ancho / alto'), sin recortarla
  function marco(f) {
    if (!M.has(f.img)) return { w: 250, h: 330, style: '--fw:250px;--fh:330px;--mat:24px' };
    const [a, b] = String(f.formato || '3 / 4').split('/').map(Number), ar = a > 0 && b > 0 ? a / b : 3 / 4;
    const borde = 20 + 16, iw = Math.round(Math.min(270, 290 * ar)), ih = Math.round(iw / ar);
    const w = iw + borde * 2, hh = ih + borde * 2;
    return { w, h: hh, style: `--fw:${w}px;--fh:${hh}px;--mat:16px;--bw:20px` };
  }

  // la playlist: un disco de vinilo colgado en la pared; al pincharlo se abre en Spotify
  function vinilo(x, f, i) {
    return P('cosa vinilo', { w: 270, h: 270, x, y: -70, z: -993 }, M.vinilo(f), 'data-target="playlist"')
      + P('', { w: 220, h: 90, x: x - 15, y: 170, z: -993 }, M.cartela({ k: 'Favorito ' + M.ROMAN[i] + ' · ' + (f.categoria || 'Playlist'), t: f.titulo }), 'data-target="playlist"');
  }

  // Motor genérico de sala: def = { build, poses, targets } (poses debe incluir entrada y overview)
  const makeRoom = def => function init({ stage, chips, hint, interactive = true, onReady, onHot, onSeat, touch = 'none' }) {
    const POSES = def.poses, TARGETS = def.targets;
    const viewport = stage.querySelector('.viewport'), world = stage.querySelector('.world');
    world.innerHTML = def.build();
    M.playVideos(world);
    viewport.style.touchAction = touch;   // 'none' en las salas; 'pan-y' en la portada, que se recorre con scroll
    const cam = M.camera(viewport, world);
    const layout = () => cam.layout(0.62);
    layout(); addEventListener('resize', layout);

    let base = { ...POSES.overview }, enabled = false, flying = false, hot = null, seated = false;
    const SEAT = def.seat;   // pose sentada en el banco (si la sala tiene banco)
    const coarse = matchMedia('(pointer: coarse)').matches;
    const hints = {
      normal: coarse ? 'Desliza el dedo para girar · toca una pared' : 'Lleva el ratón a un lado para girar · pincha una pared',
      seated: coarse ? 'Desliza el dedo para girar · toca «Levantarse»' : 'Lleva el ratón a un lado para girar · Esc para levantarte',
    };
    const off = { yaw: 0, pitch: 0 }, offT = { yaw: 0, pitch: 0 }, par = { x: 0, y: 0 }, parT = { x: 0, y: 0 };
    let dentro = false;   // el ratón está sobre la sala (fuera de ella, sobre los botones, no gira)
    // al dar la vuelta, la cámara se va al centro de la sala para verla entera
    const CENTRO = def.centro || { x: 0, z: 200 };

    // chips
    const MESA = def.mesita;  // { x, z } de la mesita de las pegatinas
    // vistas: girarse a mirar algo de la sala sin salir de ella, p. ej. { aparador: { pose, name, sub } }
    const VISTAS = def.vistas || {};
    // acciones: objetos que hacen algo al pincharlos, sin mover la cámara (p. ej. { beks: () => … })
    const ACC = def.acciones || {};
    const chipList = [...TARGETS, ...Object.entries(VISTAS).map(([id, v]) => ({ id, name: v.name, sub: v.sub })),
      ...(SEAT ? [{ id: 'banco', name: 'Sentarse', sub: 'En el banco' }] : []), ...(MESA ? [{ id: 'mesita', name: 'Pegatinas', sub: 'En la mesita' }] : [])];
    chips.innerHTML = chipList.map(t => `<button type="button" class="chip" data-pick="${t.id}"><b>${t.name}</b><span>${t.sub}</span></button>`).join('');
    const chipEls = [...chips.children];
    if (hint) hint.textContent = hints.normal;
    chipEls.forEach(c => {
      c.addEventListener('click', () => pick(c.dataset.pick, true));
      c.addEventListener('pointerenter', () => setHot(c.dataset.pick));
      c.addEventListener('pointerleave', () => setHot(null));
      c.addEventListener('focus', () => setHot(c.dataset.pick));
      c.addEventListener('blur', () => setHot(null));
    });

    function setHot(id) {
      if (hot === id) return; hot = id;
      if (onHot) onHot(id);
      world.querySelectorAll('.target-ring').forEach(r => r.parentElement.classList.toggle('hot', r.parentElement.dataset.target === id));
      world.querySelectorAll('.bench').forEach(b => b.classList.toggle('hot', id === 'banco' && !seated));
      world.querySelectorAll('.mesita').forEach(b => b.classList.toggle('hot', id === 'mesita'));
      world.querySelectorAll('.cosa').forEach(b => b.classList.toggle('hot', b.dataset.target === id));
      chipEls.forEach(c => c.classList.toggle('hot', c.dataset.pick === id));
    }

    // arrastrar para mirar · clic para ir
    let drag = null;
    viewport.addEventListener('pointerdown', e => {
      if (!enabled) return;
      drag = { x: e.clientX, y: e.clientY, yaw: offT.yaw, pitch: offT.pitch, moved: 0 };
      viewport.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') { parT.x = e.clientX / cam.vw - 0.5; parT.y = e.clientY / cam.vh - 0.5; dentro = true; }
      if (!enabled) return;
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
        // la vista va hacia donde se mueve el dedo (o el ratón al arrastrar)
        // vuelta completa de 360° (de cerca, en una vista, solo un poco)
        offT.yaw = vista ? M.clamp(drag.yaw + dx * 0.16, -25, 25) : drag.yaw + dx * 0.25;
        offT.pitch = M.clamp(drag.pitch - dy * 0.07, seated ? -25 : -12, seated ? 25 : 12);
      } else {
        const t = e.target.closest && e.target.closest('[data-target]');
        setHot(t ? t.dataset.target : null);
      }
    });
    viewport.addEventListener('pointerup', e => {
      if (!drag) return;
      const moved = drag.moved; drag = null;
      if (moved < 6) {
        const el = document.elementFromPoint(e.clientX, e.clientY);
        // de cerca (en una vista), pinchar algo que se vende lo añade a la cesta
        const pr = el && el.closest('[data-producto]');
        if (pr && vista && def.onProducto) return def.onProducto(pr.dataset.producto, pr);
        const t = el && el.closest('[data-target]');
        if (t) pick(t.dataset.target);
      }
    });
    viewport.addEventListener('pointerleave', () => { dentro = false; if (!drag) setHot(null); });
    document.addEventListener('mouseleave', () => { dentro = false; });
    addEventListener('blur', () => { dentro = false; });

    // en pantallas verticales la cámara mira un poco hacia abajo: menos techo, más sala
    const tilt = () => (cam.vh > cam.vw * 1.2 ? -7 : 0);
    // sentada, la mirada sigue al ratón (hasta ±40° a los lados, algo menos arriba y abajo)
    // (con una zona muerta en el centro para que la vista no tiemble, y mirando menos hacia abajo, donde están los botones)
    const dead = v => (Math.abs(v) < 0.08 ? 0 : v - Math.sign(v) * 0.08) / 0.42;
    // cuanto más te giras (hasta darte la vuelta), más se acerca la cámara al centro de la sala
    function alCentro(p) {
      const w = Math.abs(((off.yaw % 360) + 540) % 360 - 180);
      const t = M.ease(M.clamp(w / 110, 0, 1));
      return t ? { ...p, x: M.mix(p.x, CENTRO.x, t), z: M.mix(p.z, CENTRO.z, t) } : p;
    }
    function current() {
      const lx = coarse ? 0 : dead(par.x) * 0.5, ly = coarse ? 0 : dead(par.y) * 0.5;
      if (seated) return { ...base, yaw: base.yaw + off.yaw, pitch: base.pitch + off.pitch - ly * (ly > 0 ? 26 : 36) + tilt() };
      // de cerca (en una vista) la mirada sigue un poco al ratón, para poder pinchar con calma
      if (vista) return { ...base, yaw: base.yaw + off.yaw + lx * 24, pitch: base.pitch + off.pitch - ly * 8 + tilt() };
      return alCentro({ ...base, yaw: base.yaw + off.yaw, pitch: base.pitch + off.pitch - ly * (ly > 0 ? 14 : 22) + tilt() });
    }
    // en ordenador: con el ratón hacia un lado la sala gira, cada vez más rápido cuanto más cerca del borde
    function giroRaton(dt) {
      if (coarse || !enabled || flying || vista || drag || !dentro) return;
      const a = Math.abs(parT.x) - 0.17;
      if (a <= 0) return;
      const v = Math.pow(Math.min(1, a / 0.31), 1.5) * 110;   // grados por segundo
      offT.yaw += Math.sign(parT.x) * v * dt / 1000;
    }

    const seatChip = chipEls.find(c => c.dataset.pick === 'banco');
    function setSeatUI() {
      if (seatChip) seatChip.innerHTML = seated ? '<b>Levantarse</b><span>Volver a la sala</span>' : '<b>Sentarse</b><span>En el banco</span>';
      if (hint) hint.textContent = seated ? hints.seated : hints.normal;
      viewport.style.cursor = seated ? 'crosshair' : coarse ? 'grab' : '';
    }
    async function goSeat(sit) {
      if (!SEAT || !enabled || flying || sit === seated) return;
      flying = true; setHot(null);
      const from = current(); off.yaw = offT.yaw = 0; off.pitch = offT.pitch = 0;
      // al sentarse, la mirada parte del centro aunque el ratón esté a un lado
      par.x = par.y = 0; base = from;
      seated = sit; setSeatUI();
      const target = sit ? SEAT : POSES.overview;
      await M.tween(sit ? 1300 : 1000, t => { base = M.mixPose(from, target, t); });
      flying = false;
      if (sit && onSeat) onSeat();
    }
    addEventListener('keydown', e => {
      if (e.key !== 'Escape' || document.querySelector('.zoom.on, .tv-wrap.on')) return;
      if (seated) goSeat(false); else if (vista) goVista(vista);
    });

    // girarse hacia una vista y volver (el botón cambia a «Volver»)
    let vista = null;
    function setVistaUI() {
      chipEls.forEach(c => { const v = VISTAS[c.dataset.pick]; if (v) c.innerHTML = vista === c.dataset.pick ? '<b>Volver</b><span>A la sala</span>' : `<b>${v.name}</b><span>${v.sub}</span>`; });
    }
    async function goVista(id) {
      if (!enabled || flying) return;
      flying = true; setHot(null);
      const from = current(); off.yaw = offT.yaw = 0; off.pitch = offT.pitch = 0; par.x = par.y = 0; base = from;
      if (seated) { seated = false; setSeatUI(); }
      const back = vista === id;
      vista = back ? null : id; setVistaUI();
      await M.tween(back ? 1100 : 1300, t => { base = M.mixPose(from, back ? POSES.overview : VISTAS[id].pose, t); });
      flying = false;
      if (!back && onHot) onHot(id);
    }

    // acercarse a la mesita y abrir la pegatina; al cerrarla, la cámara vuelve
    async function goMesita() {
      if (!MESA || !enabled || flying) return;
      flying = true; setHot(null);
      const from = current(); off.yaw = offT.yaw = 0; off.pitch = offT.pitch = 0; par.x = par.y = 0; base = from;
      const wasSeated = seated; seated = false; setSeatUI();
      const dx = MESA.x - 0, dz = MESA.z - 200, d = Math.hypot(dx, dz) || 1;
      const close = { x: MESA.x - dx / d * 330, y: 90, z: MESA.z - dz / d * 330, yaw: Math.atan2(dx, -dz) * 180 / Math.PI, pitch: -38 };
      await M.tween(1100, t => { base = M.mixPose(from, close, t); });
      const back = async () => {
        const f2 = { ...base };
        await M.tween(900, t => { base = M.mixPose(f2, wasSeated && SEAT ? SEAT : POSES.overview, t); });
        seated = wasSeated && !!SEAT; setSeatUI(); flying = false;
      };
      if (window.Guia && Guia.sticker) Guia.sticker(back); else back();
    }

    async function pick(id, fromChip) {
      if (ACC[id]) return ACC[id]();
      if (VISTAS[id]) return (fromChip || vista !== id) ? goVista(id) : undefined;
      if (vista && id !== 'banco' && id !== 'mesita') { vista = null; setVistaUI(); }
      if (id === 'banco') { if (vista) { vista = null; setVistaUI(); } return goSeat(!seated); }
      if (id === 'mesita') return goMesita();
      if (!enabled || flying || !POSES[id]) return;
      flying = true; setHot(id); seated = false;
      chips.hidden = true; if (hint) hint.style.opacity = 0;
      const from = current(); off.yaw = offT.yaw = 0; off.pitch = offT.pitch = 0; par.x = par.y = parT.x = parT.y = 0;
      base = from;
      // al pasar a otra sala, la siguiente arranca desde la puerta por la que se entra
      const toRoom = /^sala\d$/.test(id) && def.room;
      setTimeout(() => M.go(M.route(id, toRoom ? 'desde-' + def.room : undefined)), M.reduce ? 0 : 820);
      await M.tween(1150, t => { base = M.mixPose(from, POSES[id], t); });
    }

    function enable(on) {
      if (enabled === on) return;
      enabled = on; chips.hidden = !on;
      if (hint) hint.style.opacity = on ? 1 : 0;
      viewport.style.cursor = on ? (seated ? 'crosshair' : coarse ? 'grab' : '') : '';
      if (on && onReady) onReady();
    }

    async function flyFrom(id) {
      base = { ...(POSES[id] || POSES.entrada) };
      await M.tween(id === 'entrada' ? 1600 : 1300, t => { base = M.mixPose(POSES[id] || POSES.entrada, POSES.overview, t); });
      if (interactive) enable(true);
    }

    let last = performance.now(), wasOut = null;
    (function loop(now) {
      const dt = Math.min(64, now - last); last = now;
      const k = M.reduce ? 1 : 1 - Math.pow(1 - 0.1, dt / 16.7);
      giroRaton(dt);
      off.yaw += (offT.yaw - off.yaw) * k; off.pitch += (offT.pitch - off.pitch) * k;
      if (!M.reduce && !flying) { par.x += (parT.x - par.x) * k * 0.6; par.y += (parT.y - par.y) * k * 0.6; }
      const pose = current();
      const fuera = pose.z > 985;
      if (fuera !== wasOut) { wasOut = fuera; world.classList.toggle('fuera', fuera); }
      if (def.onFrame) def.onFrame(pose);
      cam.apply(pose);
      requestAnimationFrame(loop);
    })(last);

    return { cam, POSES, setBase(p) { base = { ...p }; }, enable, flyFrom, pick, get enabled() { return enabled; } };
  };

  // sentada en el banco, mirando a la pared de los favoritos
  const SEAT = { x: 0, y: 115, z: -235, yaw: 0, pitch: 4 };
  // la playlist se abre en Spotify (en una pestaña nueva)
  const abrirPlaylist = () => {
    const f = (C.favoritos || []).find(x => M.has(x.playlist));
    if (f) window.open(f.playlist, '_blank', 'noopener');
  };
  window.Sala = { init: makeRoom({ build, poses: POSES, targets: TARGETS, seat: SEAT, mesita: MESITA, acciones: { playlist: abrirPlaylist } }), POSES, makeRoom };
})();
