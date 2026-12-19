/* ==========================================================
   Guía del museo · Iris
   Un ojito dibujado a tinta con gorra de guía. Camina, parpadea,
   sigue el cursor con la mirada y habla en un bocadillo.
   API:  Guia.mount({ hidden })   Guia.say(lineas, { soft, autoHide })
         Guia.show() · Guia.hide() · Guia.close()
         Guia.bindZoom(contenedor, i => ({ ar, story }))   (amplía cuadros)
   Los textos están en CONTENIDO.guia (contenido.js).
   ========================================================== */
(function () {
  const M = window.Museo, G = (window.CONTENIDO || {}).guia || {};
  const NAME = G.nombre || 'Beks';

  // Beks: la estrella de MASCOTA (assets/img/beks-estrella.png) con cara, brazos, piernas, gorra roja
  // y unas tarjetas de visita en la mano. Puntas de la estrella en este viewBox:
  // arriba (78,30) · izquierda (20,76) · derecha (139,75) · abajo izq. (40,152) · abajo der. (115,152)
  const SVG = () => `
<svg viewBox="0 0 170 200" aria-hidden="true" focusable="false">
  <ellipse class="g-shadow" cx="80" cy="193" rx="44" ry="5"/>
  <g class="g-all">
    <g class="g-leg g-leg-l"><path d="M42 148 L37 183" class="g-ink-line"/><path d="M26 189 Q27 180 37 181 Q45 182 45 189 Z" class="g-shoe"/></g>
    <g class="g-leg g-leg-r"><path d="M113 148 L118 183" class="g-ink-line"/><path d="M110 189 Q110 182 118 181 Q128 180 129 189 Z" class="g-shoe"/></g>
    <g class="g-head">
      <g class="g-arm g-arm-l"><path d="M25 78 Q10 82 7 98" class="g-ink-line"/>
        <g class="g-postit"><rect x="-4" y="92" width="22" height="22" rx="1" transform="rotate(-10 7 103)" class="g-postit-p"/>
          <path d="M0 100 L13 98 M1 105 L14 103 M2 110 L11 108.5" transform="rotate(-10 7 103)" class="g-postit-l"/></g>
        <circle cx="7" cy="100" r="4.2" class="g-hand"/></g>
      <g class="g-arm g-arm-r">
        <path d="M135 76 Q150 72 152 56" class="g-ink-line"/>
        <g class="g-cards">
          <rect x="140" y="33" width="26" height="16" rx="1.5" transform="rotate(-14 153 41)" class="g-card"/>
          <rect x="141" y="35" width="26" height="16" rx="1.5" transform="rotate(-6 154 43)" class="g-card"/>
          <rect x="142" y="37" width="26" height="16" rx="1.5" transform="rotate(4 155 45)" class="g-card"/>
        </g>
        <circle cx="152" cy="54" r="4.2" class="g-hand"/>
      </g>
      <image href="${M.asset('assets/img/beks-estrella.png')}" x="20" y="30" width="120" height="122.7"/>
      <ellipse cx="61" cy="100" rx="6.5" ry="4" class="g-cheek"/><ellipse cx="97" cy="100" rx="6.5" ry="4" class="g-cheek"/>
      <g class="g-eyes">
        <ellipse cx="69" cy="87" rx="5.2" ry="7" class="g-eye"/><ellipse cx="89" cy="87" rx="5.2" ry="7" class="g-eye"/>
        <g class="g-pupils"><ellipse cx="69" cy="88" rx="3.3" ry="4.6" class="g-ink"/><ellipse cx="89" cy="88" rx="3.3" ry="4.6" class="g-ink"/>
          <circle cx="67.6" cy="85.6" r="1.3" fill="#fff"/><circle cx="87.6" cy="85.6" r="1.3" fill="#fff"/></g>
      </g>
      <path d="M72 101 Q79 108 86 101" class="g-mouth g-mouth-c"/>
      <path d="M72 100 Q79 99 86 100 Q85 111 79 111 Q73 111 72 100 Z" class="g-mouth-o"/>
      <g class="g-cap">
        <path d="M58 40 Q60 15 80 14 Q99 15 101 38 Q80 32 58 40 Z" class="g-cap-c"/>
        <path d="M98 37 Q114 35 122 42 Q108 46 96 41 Z" class="g-cap-v"/>
        <circle cx="80" cy="14.5" r="3" class="g-cap-v"/>
        <path d="M64 33 Q80 27 98 31" class="g-cap-line"/>
      </g>
    </g>
  </g>
</svg>`;

  // ---- voz de Beks: lee en voz alta lo que pone en el bocadillo, con una voz suave y amable ----
  // Usa las voces del propio aparato (iPhone, Mac, Windows, Android…): se elige la voz femenina en español
  // más natural que haya, algo más lenta y un pelín más aguda de lo normal.
  const Voz = (() => {
    const S = window.speechSynthesis;
    let on = true, voz = null, desbloqueada = false;
    // ---- grabaciones de Beca: cada frase de la guía tiene su nombre de archivo (sala1-1, pared-mesita, tarjeta…)
    const VG = (window.CONTENIDO || {}).vozGrabada || {}, grabadas = new Set(VG.grabadas || []);
    const CLAVE = new Map();
    for (const [k, v] of Object.entries(G)) {
      if (k === 'nombre') continue;
      if (Array.isArray(v)) v.forEach((t, i) => CLAVE.set(String(t), `${k}-${i + 1}`));
      else if (v && typeof v === 'object') for (const [k2, t] of Object.entries(v)) CLAVE.set(String(t), 'pared-' + k2);
      else if (!CLAVE.has(String(v))) CLAVE.set(String(v), k);
    }
    // se reproducen con Web Audio: una vez que la visitante toca algo, suenan todas (también en iPhone)
    let ac = null, fuente = null;
    const buffers = new Map();
    const cargarAudio = clave => {
      if (!buffers.has(clave)) buffers.set(clave, fetch(M.asset((VG.carpeta || 'assets/voz/') + clave + '.mp3'))
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => new Promise((ok, mal) => ac.decodeAudioData(b, ok, mal))));
      return buffers.get(clave);
    };
    function grabada(texto) {
      const clave = CLAVE.get(String(texto));
      if (!clave || !grabadas.has(clave)) return null;
      try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      if (ac.state === 'suspended') ac.resume();
      const yo = {};
      fuente = yo;
      cargarAudio(clave).then(buf => {
        if (fuente !== yo || !on) return;
        const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination); s.start();
        yo.nodo = s;
      }).catch(() => {});
      return true;
    }
    try { on = localStorage.getItem('beks-voz') !== '0'; } catch (e) {}
    // de más natural a menos (las «Natural» de Edge y las mejoradas de Apple suenan casi humanas)
    const PREF = [/Elvira.*Natural/i, /Ximena.*Natural/i, /Dalia.*Natural/i, /Marisol/i, /M[oó]nica/i, /Paulina/i,
      /Google espa[nñ]ol$/i, /Helena/i, /Laura/i, /Sabina/i, /Lucia|Luc[ií]a/i, /Elena/i];
    const HOMBRE = /Jorge|Diego|Juan|Pablo|[AÁ]lvaro|Carlos|Ra[uú]l|Enrique|Andr[eé]s|Miguel|Male|Hombre/i;
    function elegir() {
      if (!S) return null;
      const vs = S.getVoices().filter(v => /^es\b|^es-/i.test(v.lang) && !HOMBRE.test(v.name));
      for (const re of PREF) { const v = vs.find(v => re.test(v.name) && /es-ES/i.test(v.lang)) || vs.find(v => re.test(v.name)); if (v) return v; }
      return vs.find(v => /es-ES/i.test(v.lang)) || vs[0] || null;
    }
    if (S) { voz = elegir(); S.addEventListener && S.addEventListener('voiceschanged', () => { voz = elegir(); }); }
    // los navegadores solo dejan hablar después de que la visitante toque o pulse algo
    const unlock = () => {
      if (grabadas.size) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} }
      if (desbloqueada || !S) return; desbloqueada = true;
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; S.speak(u); } catch (e) {}
    };
    ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, unlock, { passive: true, capture: true }));
    // limpia lo que no se lee bien (flechas, emojis, «//»)
    const limpio = t => String(t).replace(/[\u2190-\u21ff\u2700-\u27bf\u{1F300}-\u{1FAFF}✓×↓↻]/gu, '').replace(/\s*\/\/\s*/g, ', ').replace(/…/g, '...').trim();
    function decir(texto) {
      if (!on || !texto) return false;
      callar();
      if (grabada(texto)) return true;
      if (VG.soloGrabadas || !S) return false;
      try {
        const u = new SpeechSynthesisUtterance(limpio(texto));
        if (!voz) voz = elegir();
        if (voz) u.voice = voz;
        u.lang = voz ? voz.lang : 'es-ES';
        u.rate = .94; u.pitch = 1.12; u.volume = 1;
        S.speak(u);
        return true;
      } catch (e) { return false; }
    }
    function callar() {
      if (fuente) { try { fuente.nodo && fuente.nodo.stop(); } catch (e) {} fuente = null; }
      try { S && S.cancel(); } catch (e) {}
    }
    return {
      decir, callar, get on() { return on && (!!S || grabadas.size > 0); }, get disponible() { return !!S || grabadas.size > 0; },
      set(v) { on = v; try { localStorage.setItem('beks-voz', v ? '1' : '0'); } catch (e) {} if (!v) callar(); },
    };
  })();

  let root, bubble, textEl, nextBtn, body, iris, cardsBtn;
  let lines = [], idx = 0, typing = null, full = '', opts = {}, hideT = null, mounted = false;

  function mount({ hidden = false } = {}) {
    if (mounted) return Guia;
    mounted = true;
    root = document.createElement('div');
    root.className = 'guia' + (M.reduce ? '' : ' enter walking');
    root.id = 'guia';
    if (hidden) root.hidden = true;
    root.innerHTML = `
      <div class="guia-bubble" hidden>
        <div class="guia-name">${M.esc(NAME)} · Guía del museo</div>
        <p class="guia-text" role="status" aria-live="polite"></p>
        <div class="guia-actions">
          <button type="button" class="guia-next">Siguiente →</button>
          <span class="guia-right">
            <button type="button" class="guia-voz" aria-pressed="true"><span class="guia-voz-txt">Voz</span></button>
            <button type="button" class="guia-close" aria-label="Cerrar">×</button>
          </span>
        </div>
      </div>
      <button type="button" class="guia-body" aria-label="Hablar con ${M.esc(NAME)}, la guía">${SVG()}</button>
      <button type="button" class="guia-cards" aria-label="Coger una tarjeta de visita"></button>`;
    document.body.append(root);
    bubble = root.querySelector('.guia-bubble');
    textEl = root.querySelector('.guia-text');
    nextBtn = root.querySelector('.guia-next');
    body = root.querySelector('.guia-body');
    iris = root.querySelector('.g-pupils');
    cardsBtn = root.querySelector('.guia-cards');
    cardsBtn.addEventListener('click', () => card(cardsBtn));

    const vozBtn = root.querySelector('.guia-voz');
    const vozUI = () => { vozBtn.setAttribute('aria-pressed', String(Voz.on)); vozBtn.title = vozBtn.ariaLabel = Voz.on ? 'Quitar la voz de Beks' : 'Poner la voz de Beks'; };
    vozUI();
    if (!Voz.disponible) vozBtn.hidden = true;
    vozBtn.addEventListener('click', () => { Voz.set(!Voz.on); vozUI(); if (Voz.on && !bubble.hidden) Voz.decir(full); });
    nextBtn.addEventListener('click', next);
    root.querySelector('.guia-close').addEventListener('click', close);
    textEl.addEventListener('click', () => { if (typing) finish(); });
    body.addEventListener('click', () => {
      if (!bubble.hidden) next();
      else if (lines.length) { idx = 0; open(); type(lines[0]); }
      else say([G.hola || `Soy ${NAME}. Pincha una pared o un cuadro y te lo cuento.`], { autoHide: true });
    });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !bubble.hidden && !document.querySelector('.zoom.on')) close(); });

    // entra andando
    root.addEventListener('animationend', e => { if (e.animationName === 'g-in') root.classList.remove('enter', 'walking'); });

    // parpadeo
    if (!M.reduce) (function blink() {
      setTimeout(() => { root.classList.add('blink'); setTimeout(() => { root.classList.remove('blink'); blink(); }, 150); }, 2200 + Math.random() * 3200);
    })();

    // mira al cursor (o al bocadillo mientras habla)
    addEventListener('pointermove', e => {
      if (root.classList.contains('talking') || root.hidden) return;
      const r = body.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .44;
      const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260) * 7;
      look(dx / d * k, dy / d * k);
    }, { passive: true });
    return Guia;
  }

  const look = (x, y) => { iris.style.transform = `translate(${(x * .45).toFixed(2)}px,${(y * .45).toFixed(2)}px)`; };

  function open() { clearTimeout(hideT); bubble.hidden = false; root.classList.add('open'); }
  function close() {
    clearTimeout(hideT); stopTyping(); Voz.callar(); bubble.hidden = true;
    root.classList.remove('open', 'talking', 'with-postit'); opts = {};
  }

  function stopTyping() { if (typing) { clearInterval(typing); typing = null; } }
  function finish() {
    stopTyping(); textEl.textContent = full; root.classList.remove('talking');
    const last = idx >= lines.length - 1;
    nextBtn.textContent = last ? 'Vale' : 'Siguiente →';
    if (last && (opts.soft || opts.autoHide)) hideT = setTimeout(close, 9000);
  }
  function type(txt) {
    stopTyping(); clearTimeout(hideT);
    full = String(txt); textEl.textContent = '';
    nextBtn.textContent = idx >= lines.length - 1 ? 'Vale' : 'Siguiente →';
    root.classList.add('talking'); look(2, -6);
    if (M.reduce) return finish();
    Voz.decir(full);
    let n = 0;
    typing = setInterval(() => {
      n += 1 + (full[n] === ' ' ? 1 : 0);
      textEl.textContent = full.slice(0, n);
      if (n >= full.length) finish();
    }, Voz.on ? 38 : 24);   // con voz, el texto aparece algo más despacio, al ritmo de la lectura
  }
  function next() {
    if (typing) return finish();
    if (idx < lines.length - 1) { idx++; type(lines[idx]); } else close();
  }

  // soft: comentario de paso (al pasar por una pared); no interrumpe una presentación en curso
  // paredes en las que Beks saca algo mientras habla
  const PROPS = { izquierda: 'postit' };

  function say(list, o = {}) {
    if (!mounted) mount();
    list = [].concat(list).filter(M.has);
    if (!list.length) return;
    const busy = !bubble.hidden && !opts.soft && lines.length > 1 && (idx < lines.length - 1 || typing);
    if (o.soft && busy) return;
    lines = list; idx = 0; opts = o;
    root.classList.toggle('with-postit', o.prop === 'postit');
    open(); type(lines[0]);
  }

  // ---------- ampliar un cuadro ----------
  let zoom;
  function ensureZoom() {
    if (zoom) return zoom;
    zoom = document.createElement('div');
    zoom.className = 'zoom';
    zoom.setAttribute('role', 'dialog');
    zoom.setAttribute('aria-modal', 'true');
    zoom.innerHTML = '<button type="button" class="zoom-close">Cerrar ×</button><div class="zoom-inner"><div class="zoom-frame"></div><div class="zoom-cartela"></div></div>';
    document.body.append(zoom);
    zoom.querySelector('.zoom-close').addEventListener('click', closeZoom);
    zoom.addEventListener('click', e => { if (e.target === zoom) closeZoom(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && zoom.classList.contains('on')) closeZoom(); });
    return zoom;
  }
  let zoomFrom = null;
  function openZoom(fromFrame, cartelaHTML, ar, story) {
    const z = ensureZoom(), slot = z.querySelector('.zoom-frame');
    zoomFrom = fromFrame;
    slot.innerHTML = fromFrame.outerHTML;
    const fr = slot.firstElementChild;
    fr.removeAttribute('tabindex'); fr.removeAttribute('role'); fr.classList.remove('zoomable');
    fr.style.setProperty('--ar', ar);
    const [aw, ah] = String(ar).split('/').map(Number);
    fr.style.setProperty('--zr', aw && ah ? aw / ah : .75);
    z.querySelector('.zoom-cartela').innerHTML = cartelaHTML;
    z.setAttribute('aria-label', 'Obra ampliada');
    z.classList.add('on');
    document.documentElement.classList.add('zooming');
    // FLIP: crece desde donde estaba colgado
    if (!M.reduce) {
      const a = fromFrame.getBoundingClientRect(), b = fr.getBoundingClientRect();
      fr.style.transition = 'none';
      fr.style.transformOrigin = '0 0';
      fr.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`;
      fr.getBoundingClientRect();
      fr.style.transition = 'transform .6s cubic-bezier(.2,.7,.2,1)';
      fr.style.transform = 'none';
    }
    z.querySelector('.zoom-close').focus({ preventScroll: true });
    say(story);
  }
  function closeZoom() {
    if (!zoom) return;
    zoom.classList.remove('on');
    document.documentElement.classList.remove('zooming');
    close();
    if (zoomFrom) zoomFrom.focus({ preventScroll: true });
  }

  // Convierte cada .obra del contenedor en un cuadro ampliable.
  // info(i) → { ar: '3 / 4', story: 'texto' | ['frase', 'frase'] }
  function bindZoom(container, info) {
    [...container.querySelectorAll('.obra')].forEach((obra, i) => {
      const fr = obra.querySelector('.frame'); if (!fr) return;
      const cart = obra.querySelector('.cartela');
      const label = (cart && cart.querySelector('b') ? cart.querySelector('b').textContent : 'obra').trim();
      fr.classList.add('zoomable');
      fr.tabIndex = 0;
      fr.setAttribute('role', 'button');
      fr.setAttribute('aria-label', 'Ampliar ' + label);
      const go = () => {
        const d = info(i) || {};
        let story = [].concat(d.story || []).filter(M.has);
        if (!story.length) story = [G.sinHistoria || 'De esta obra aún no me han contado la historia.'];
        openZoom(fr, cart ? cart.outerHTML : '', d.ar || '3 / 4', story);
      };
      fr.addEventListener('click', go);
      fr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }

  // ---------- tarjeta de visita: Beks te da una ----------
  // Imágenes en CONTENIDO.tarjeta.anverso / .reverso (de momento, en blanco)
  let cardEl, cardCount = 0;
  function card(fromEl) {
    const T = (window.CONTENIDO || {}).tarjeta || {};
    const face = (src, label) => M.has(src)
      ? `<img src="${M.esc(M.asset(src))}" alt="${label}">`
      : `<span class="tv-blank">${label} · en blanco</span>`;
    if (!cardEl) {
      cardEl = document.createElement('div');
      cardEl.className = 'tv-wrap';
      cardEl.setAttribute('role', 'dialog'); cardEl.setAttribute('aria-modal', 'true'); cardEl.setAttribute('aria-label', 'Tarjeta de visita');
      cardEl.innerHTML = `<div class="tv-stage"><div class="tv"><div class="tv-face tv-front"></div><div class="tv-face tv-back"></div></div></div>
        <div class="tv-actions"><button type="button" class="tv-flip">Darle la vuelta ↻</button><button type="button" class="tv-save">Guardar en mi galería ↓</button><button type="button" class="tv-close">Cerrar ×</button></div>
        <p class="tv-status" role="status" aria-live="polite"></p>`;
      document.body.append(cardEl);
      cardEl.querySelector('.tv-flip').addEventListener('click', () => cardEl.querySelector('.tv').classList.toggle('flipped'));
      cardEl.querySelector('.tv').addEventListener('click', () => cardEl.querySelector('.tv').classList.toggle('flipped'));
      cardEl.querySelector('.tv-close').addEventListener('click', closeCard);
      cardEl.querySelector('.tv-save').addEventListener('click', () => saveFrom(cardEl, cardItems(), 'Tarjeta de visita de BecaBequitas'));
      cardEl.addEventListener('click', e => { if (e.target === cardEl) closeCard(); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && cardEl.classList.contains('on')) closeCard(); });
    }
    cardEl.querySelector('.tv-status').textContent = '';
    cardEl.querySelector('.tv-save').hidden = !cardItems().length;
    M.prepareImages(cardItems());
    cardEl.querySelector('.tv-front').innerHTML = face(T.anverso, 'Anverso');
    cardEl.querySelector('.tv-back').innerHTML = face(T.reverso, 'Reverso');
    const tv = cardEl.querySelector('.tv'), stage = cardEl.querySelector('.tv-stage');
    tv.classList.remove('flipped');
    cardEl.classList.add('on');
    // sale volando desde la mano de Beks
    if (!M.reduce && fromEl) {
      const a = fromEl.getBoundingClientRect(), b2 = stage.getBoundingClientRect();
      stage.style.transition = 'none';
      stage.style.transform = `translate(${a.left + a.width / 2 - (b2.left + b2.width / 2)}px,${a.top + a.height / 2 - (b2.top + b2.height / 2)}px) scale(.08) rotate(-30deg)`;
      stage.getBoundingClientRect();
      stage.style.transition = 'transform .8s cubic-bezier(.2,.8,.25,1.1)';
      stage.style.transform = 'none';
    }
    cardEl.querySelector('.tv-flip').focus({ preventScroll: true });
    // la primera vez, la presenta; las siguientes (en toda la visita), bromea
    let n = 0;
    try { n = +sessionStorage.getItem('guia-tarjetas') || 0; sessionStorage.setItem('guia-tarjetas', n + 1); } catch (e) { n = cardCount; }
    cardCount++;
    say([n > 0
      ? (G.tarjetaOtra || 'Jiji, es muy fácil perderlas, toma otra para que no te olvides de Beca.')
      : (G.tarjeta || '¡Toma! Una tarjeta de visita de Beca. Dale la vuelta, que tiene dos caras.')], { autoHide: true });
  }
  const cardItems = () => {
    const T = (window.CONTENIDO || {}).tarjeta || {};
    return [['anverso', T.anverso], ['reverso', T.reverso]].filter(([, s]) => M.has(s))
      .map(([k, s]) => ({ url: M.asset(s), name: `tarjeta-becabequitas-${k}.${s.split('.').pop()}` }));
  };
  // guardar en la galería (iPhone: menú compartir → «Guardar imagen»; resto: descarga)
  async function saveFrom(wrap, items, title) {
    const st = wrap.querySelector('.tv-status');
    const r = await M.saveImages(items, title);
    st.textContent = r === 'share' ? '¡Guardada! ✓' : r === 'cancel' ? '' :
      (/Android/i.test(navigator.userAgent) ? 'Descargada ✓ La encontrarás en tu galería, en «Descargas».' : 'Descargada ✓ Está en tu carpeta de Descargas.');
  }

  // ---------- pegatina: verla de cerca y guardarla ----------
  let stickerEl, stickerDone = null;
  function sticker(onClose) {
    const src = (window.CONTENIDO || {}).pegatina;
    if (!M.has(src)) return onClose && onClose();
    const items = [{ url: M.asset(src), name: 'pegatina-becabequitas.' + src.split('.').pop() }];
    if (!stickerEl) {
      stickerEl = document.createElement('div');
      stickerEl.className = 'tv-wrap st-wrap';
      stickerEl.setAttribute('role', 'dialog'); stickerEl.setAttribute('aria-modal', 'true'); stickerEl.setAttribute('aria-label', 'Pegatina');
      stickerEl.innerHTML = `<div class="st-stage"><img class="st-img" alt="Pegatina de BecaBequitas"></div>
        <div class="tv-actions"><button type="button" class="tv-save">Guardar en mi galería ↓</button><button type="button" class="tv-close">Cerrar ×</button></div>
        <p class="tv-status" role="status" aria-live="polite"></p>`;
      document.body.append(stickerEl);
      stickerEl.querySelector('.tv-close').addEventListener('click', closeSticker);
      stickerEl.addEventListener('click', e => { if (e.target === stickerEl) closeSticker(); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && stickerEl.classList.contains('on')) closeSticker(); });
    }
    const save = stickerEl.querySelector('.tv-save');
    save.onclick = () => saveFrom(stickerEl, items, 'Pegatina de BecaBequitas');
    stickerEl.querySelector('.tv-status').textContent = '';
    stickerEl.querySelector('.st-img').src = items[0].url;
    M.prepareImages(items);
    stickerDone = onClose || null;
    stickerEl.classList.add('on');
    save.focus({ preventScroll: true });
    say([G.pegatina || 'Una pegatina para ti. Guárdatela.'], { autoHide: true });
  }
  function closeSticker() {
    if (!stickerEl || !stickerEl.classList.contains('on')) return;
    stickerEl.classList.remove('on');
    const cb = stickerDone; stickerDone = null; if (cb) cb();
  }

  function closeCard() {
    if (!cardEl) return;
    cardEl.classList.remove('on');
    if (cardsBtn) cardsBtn.focus({ preventScroll: true });
  }

  // "primera vez en esta sesión" (para no repetir la presentación al volver de una pared)
  function firstTime(key) {
    try { if (sessionStorage.getItem('guia-' + key)) return false; sessionStorage.setItem('guia-' + key, '1'); } catch (e) {}
    return true;
  }

  // Engancha la guía a una sala 3D: presentación al llegar, comentario al pasar por cada pared
  function roomHooks(salaKey) {
    let hotT = null, said = null;
    return {
      onReady() {
        // al empezar la visita, sea cual sea la sala de entrada, Beks avisa de las tarjetas
        const aviso = firstTime('visita') && M.has(G.avisoTarjetas) ? [G.avisoTarjetas] : [];
        if (firstTime(salaKey)) { const L = [...(G[salaKey] || [])]; L.splice(1, 0, ...aviso); say(L); }
        else if (aviso.length) say(aviso);
        else say([G[salaKey + 'Vuelta']], { soft: true });
      },
      onSeat() { say([G.sentada], { autoHide: true }); },
      onHot(id) {
        clearTimeout(hotT);
        if (!id || id === said) return;
        hotT = setTimeout(() => { said = id; say([(G.paredes || {})[id]], { soft: true, prop: PROPS[id] }); }, 260);
      },
    };
  }

  const Guia = window.Guia = {
    mount, say, close, bindZoom, roomHooks, card, sticker, text: G,
    show() { if (!mounted) mount(); root.hidden = false; },
    hide() { if (mounted) { close(); root.hidden = true; } },
    // presentación de la pared al entrar en su página
    wall(id) { mount(); setTimeout(() => say([(G.paredes || {})[id]], { autoHide: true, prop: PROPS[id] }), M.reduce ? 0 : 900); },
  };
})();
