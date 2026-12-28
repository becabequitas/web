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
        <g class="g-rosa"><path d="M7 104 Q5 84 3 64" class="g-rosa-t"/><path d="M5.6 86 Q-6 84 -9 75 Q3 74 5.6 86 Z M5 80 Q15 76 17 67 Q6 68 5 80 Z" class="g-rosa-h"/>
          <path d="M-9 55 Q-10 42 2 41 Q15 41 15 54 Q13 67 3 67 Q-8 66 -9 55 Z" class="g-rosa-f"/><path d="M-3 53 Q2 45 9 52 Q9 60 2 59 Q-3 58 0 53 Q4 51 5 55 M-8 52 Q-4 64 5 65 M14 50 Q14 60 7 64" class="g-rosa-l"/></g>
        <g class="g-regalo" transform="translate(6 8) scale(.92)"><rect x="-13" y="72" width="34" height="27" rx="1.5" class="g-regalo-c"/><rect x="-15" y="66" width="38" height="9" rx="1.5" class="g-regalo-t"/><path d="M4 66 V99" class="g-regalo-l"/><path d="M4 66 Q-9 50 -8 61 Q-7 66 4 66 Q15 66 16 61 Q17 50 4 66 Z" class="g-regalo-m"/></g>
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
      <g class="g-mandil">
        <path d="M66 115 Q60 104 56 95 M94 115 Q100 104 104 95" class="g-mandil-tira"/>
        <path d="M52 131 Q44 133 40 140 M108 131 Q116 133 120 140" class="g-mandil-tira"/>
        <path d="M65 114 L95 114 L97 128 Q109 130 110 136 L113 168 Q80 175 47 168 L50 136 Q51 130 63 128 Z" class="g-mandil-tela"/>
        <path d="M67 117 L93 117 L94.5 129.5 M66.5 129.5 L66 117 M53 138 L50.5 165 Q80 171 109.5 165 L107 138" class="g-mandil-punto"/>
        <g class="g-mandil-utiles">
          <rect x="83" y="124" width="4" height="15" fill="#f2c230" stroke="#3a2a10" stroke-width=".5"/>
          <path d="M74 140 L72 124 M78 140 L79 122 M90 140 L93 125" stroke-width="2" stroke-linecap="round" fill="none" stroke="#3a2a10"/>
          <path d="M72 124 L71.6 121 M79 122 L79.2 119 M93 125 L93.8 122" stroke-width="2.2" stroke-linecap="round" fill="none" stroke="#d7192a"/>
          <path d="M76 140 L75 128" stroke-width="2.4" stroke-linecap="round" fill="none" stroke="#e86a2a"/>
        </g>
        <rect x="68" y="134" width="24" height="18" rx="1.5" class="g-mandil-bolsillo"/>
        <rect x="70" y="136" width="20" height="14" rx="1" class="g-mandil-punto"/>
        <circle cx="67" cy="117.5" r="2.4" class="g-mandil-boton"/><circle cx="93" cy="117.5" r="2.4" class="g-mandil-boton"/>
        <g><circle cx="77.3" cy="146.9" r="1.4" fill="#f4f2ea"/><circle cx="77.3" cy="161.0" r="0.8" fill="#1d1d1f"/><circle cx="78.6" cy="149.5" r="0.8" fill="#f4f2ea"/><circle cx="69.0" cy="124.4" r="1.3" fill="#e86a2a"/><circle cx="87.5" cy="148.6" r="1.0" fill="#f4f2ea"/><circle cx="88.6" cy="149.5" r="0.7" fill="#e8b51c"/><circle cx="98.6" cy="123.0" r="0.6" fill="#d7192a"/><circle cx="85.6" cy="157.3" r="0.9" fill="#1d1d1f"/><circle cx="99.2" cy="144.9" r="1.2" fill="#f4f2ea"/><circle cx="52.3" cy="124.1" r="1.2" fill="#f4f2ea"/><circle cx="107.9" cy="167.8" r="1.4" fill="#e86a2a"/><circle cx="66.2" cy="156.4" r="1.1" fill="#e8b51c"/><circle cx="55.9" cy="156.8" r="1.0" fill="#2f8f4e"/><circle cx="73.6" cy="166.0" r="1.4" fill="#e8b51c"/><circle cx="64.0" cy="164.5" r="0.6" fill="#f4f2ea"/><circle cx="106.9" cy="139.1" r="0.7" fill="#e86a2a"/><circle cx="63.1" cy="152.4" r="0.9" fill="#2f8f4e"/><circle cx="70.6" cy="166.3" r="1.3" fill="#e8b51c"/><circle cx="59.5" cy="153.9" r="0.6" fill="#f4f2ea"/><circle cx="96.6" cy="128.5" r="1.1" fill="#f4f2ea"/><circle cx="80.5" cy="167.3" r="1.3" fill="#f4f2ea"/><circle cx="88.0" cy="125.6" r="1.0" fill="#d7192a"/><circle cx="52.0" cy="161.5" r="1.5" fill="#1d1d1f"/><circle cx="69.0" cy="162.5" r="0.8" fill="#f4f2ea"/><circle cx="107.8" cy="148.9" r="1.1" fill="#e8b51c"/><circle cx="107.4" cy="130.2" r="0.8" fill="#1d1d1f"/></g>
      </g>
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
      <g class="g-gorrito"><path d="M58 40 L83 -14 L101 38 Q80 31 58 40 Z" class="g-gorrito-c"/><path d="M67.5 20 Q80 14 93 17 L89.5 6 Q82 3 74 6 Z" class="g-gorrito-r"/>
        <circle cx="72" cy="31" r="2.6" fill="#fff"/><circle cx="84" cy="26" r="2.6" fill="#2d6cdf"/><circle cx="93" cy="31" r="2.4" fill="#fff"/><circle cx="81" cy="-2" r="2" fill="#e2334a"/>
        <circle cx="83" cy="-15" r="6" class="g-gorrito-p"/><path d="M83 -15 L77 -20 M83 -15 L90 -20 M83 -15 L83 -24 M83 -15 L91 -12 M83 -15 L76 -11" class="g-gorrito-pl"/></g>
    </g>
  </g>
</svg>`;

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
          <button type="button" class="guia-close" aria-label="Cerrar">×</button>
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
    vestir(); Guia.hayRegalo = tocaRegalo() && M.has((regaloHoy() || {}).imagen); daRegalo();
    return Guia;
  }

  const look = (x, y) => { iris.style.transform = `translate(${(x * .45).toFixed(2)}px,${(y * .45).toFixed(2)}px)`; };

  function open() { clearTimeout(hideT); bubble.hidden = false; root.classList.add('open'); }
  function close() {
    clearTimeout(hideT); stopTyping(); bubble.hidden = true;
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
    let n = 0;
    typing = setInterval(() => {
      n += 1 + (full[n] === ' ' ? 1 : 0);
      textEl.textContent = full.slice(0, n);
      if (n >= full.length) finish();
    }, 24);
  }
  function next() {
    if (typing) return finish();
    if (idx < lines.length - 1) { idx++; type(lines[idx]); } else close();
  }

  // soft: comentario de paso (al pasar por una pared); no interrumpe una presentación en curso
  // paredes en las que Beks saca algo mientras habla
  const PROPS = { centro: 'postit', notas: 'postit' };

  let antes = null;   // felicitación del día: va delante de lo primero que diga Beks
  let ocupado = false;   // mientras Beks da un regalo, lo demás que quiera decir espera a que se cierre
  function say(list, o = {}) {
    if (ocupado && !o.regalo) { regFin = () => say(list, o); return; }
    if (antes) { list = [].concat(antes, list); antes = null; }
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
      const fr = obra.querySelector('.frame'); if (!fr || fr.closest('a')) return;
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

  // ---------- regalos de días especiales: la rosa del 23 de abril y lo que Beca elija para el 25 ----------
  // Los textos y las imágenes están en CONTENIDO.regalos (contenido.js). Sin imagen no hay regalo: Beks solo felicita.
  const Cal = window.Calendario, dia = () => (Cal ? Cal.temporada() : '');
  let regEl, regFin = null;
  const regaloHoy = () => ((window.CONTENIDO || {}).regalos || {})[dia()];
  function vestir() { const t = dia(), h = document.documentElement, R = regaloHoy() || {}; h.classList.toggle('dia-sanjordi', t === 'sanjordi'); h.classList.toggle('dia-cumple', t === 'cumple'); h.classList.toggle('con-regalo', t === 'cumple' && (M.has(R.imagen) || !!(window.PRUEBA || {}).temporada)); }
  function regalo() {
    const R = regaloHoy(); if (!R) return;
    const fin = () => { ocupado = false; const f = regFin; regFin = null; if (f) f(); };
    const estrecho = innerWidth < 700;   // en el móvil el bocadillo taparía el regalo: lo dice en grande debajo
    if (!M.has(R.imagen) || !estrecho) say(R.saluda, M.has(R.imagen) ? { regalo: true } : { autoHide: true, regalo: true });
    if (!M.has(R.imagen)) return;
    if (!regEl) {
      regEl = document.createElement('div'); regEl.className = 'tv-wrap rg-wrap'; regEl.setAttribute('role', 'dialog'); regEl.setAttribute('aria-modal', 'true');
      regEl.innerHTML = `<div class="rg-stage"><img class="rg-img" alt=""></div><p class="rg-txt"></p><div class="tv-actions"><button type="button" class="tv-close"></button><button type="button" class="tv-save">Guardar en mi galería ↓</button></div><p class="tv-status" role="status" aria-live="polite"></p>`;
      document.body.append(regEl);
      const cerrar = () => { if (!regEl.classList.contains('on')) return; regEl.classList.remove('on'); close(); setTimeout(() => regEl.fin && regEl.fin(), 500); };
      regEl.querySelector('.tv-close').addEventListener('click', cerrar); regEl.addEventListener('click', e => { if (e.target === regEl) cerrar(); });
      addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    }
    regEl.fin = fin; const items = [{ url: M.asset(R.imagen), name: R.archivo || 'regalo-becabequitas.png' }];
    regEl.setAttribute('aria-label', R.titulo); regEl.querySelector('.rg-img').src = items[0].url; regEl.querySelector('.rg-img').alt = R.titulo; regEl.querySelector('.rg-txt').textContent = estrecho ? [].concat(R.saluda).join(' ') : R.texto; regEl.querySelector('.tv-close').textContent = R.boton || 'Gracias, Beks'; regEl.querySelector('.tv-status').textContent = '';
    M.prepareImages(items); regEl.querySelector('.tv-save').onclick = () => saveFrom(regEl, items, R.titulo); regEl.classList.add('on');
    const st = regEl.querySelector('.rg-stage');
    if (!M.reduce) { const a = body.getBoundingClientRect(), b = st.getBoundingClientRect(); st.style.transition = 'none'; st.style.transform = `translate(${a.left + a.width * .1 - b.left - b.width / 2}px,${a.top + a.height * .3 - b.top - b.height / 2}px) scale(.07) rotate(-40deg)`; st.getBoundingClientRect(); st.style.transition = 'transform 1.1s cubic-bezier(.2,.8,.2,1)'; st.style.transform = 'none'; }
    regEl.querySelector('.tv-close').focus({ preventScroll: true });
  }
  const tocaRegalo = () => { try { return !!regaloHoy() && !sessionStorage.getItem('beca-regalo-' + dia()); } catch (e) { return false; } };
  function daRegalo(t = 900) { if (!tocaRegalo()) return; try { sessionStorage.setItem('beca-regalo-' + dia(), '1'); } catch (e) {} if (M.has(regaloHoy().imagen)) { ocupado = true; setTimeout(regalo, t); } else { antes = regaloHoy().saluda; setTimeout(() => { if (antes) { const a = antes; antes = null; say(a, { autoHide: true }); } }, 2600); } }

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

  // modo tienda: Beks sale corriendo de su esquina para atender detrás del mostrador
  function tienda(on = true) { mount(); root.classList.toggle('tienda', on); }
  // el mandil vaquero de la tienda
  function mandil(on = true) { mount(); root.classList.toggle('con-mandil', on); }

  const Guia = window.Guia = {
    mount, say, close, bindZoom, roomHooks, card, sticker, tienda, mandil, svg: SVG, text: G, hayRegalo: false, trasRegalo(f) { regFin = f; }, regalo, vestir,
    get talking() { return !!root && root.classList.contains('talking'); },
    show() { if (!mounted) mount(); root.hidden = false; },
    hide() { if (mounted) { close(); root.hidden = true; } },
    // presentación de la pared al entrar en su página
    wall(id) { mount(); setTimeout(() => say([(G.paredes || {})[id]], { autoHide: true, prop: PROPS[id] }), M.reduce ? 0 : 900); },
  };
})();
