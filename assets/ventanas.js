/* Lo que se abre en las ventanas de la portada:
   · tarjeta: la tarjeta de visita; el email abre el correo y @becabequitas, la hoja con las redes
   · buzon: la hoja azul del buzón, con un botón por cada red social (la lista «redes» de contenido.js)
   · obras: las láminas del cuaderno; cada dibujo abre la ficha con la obra real
   · opiniones: el post-it y el muro de notas (el mismo buzón que el de la Sala I) */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {}, ct = C.contacto || {};
  // en el móvil, las redes se abren en la misma pestaña: una pestaña nueva se queda viva detrás de la app y vuelve a salir al pulsar otra red
  const PEST = matchMedia('(hover: none), (pointer: coarse)').matches ? '' : ' target="_blank" rel="noopener"';
  let capa, dentro, volverA = [], foco = null, limpia = null;

  function montar() {
    if (capa) return;
    capa = document.createElement('dialog'); capa.className = 'vn'; capa.setAttribute('aria-label', 'Ventana');
    capa.innerHTML = '<button type="button" class="vn-x" aria-label="Cerrar">×</button><button type="button" class="vn-atras" hidden>← Volver</button><div class="vn-in"></div>';
    document.body.append(capa); dentro = capa.querySelector('.vn-in');
    capa.querySelector('.vn-x').addEventListener('click', cerrar);
    capa.querySelector('.vn-atras').addEventListener('click', atras);
    capa.addEventListener('cancel', e => { e.preventDefault(); volverA.length ? atras() : cerrar(); });
    capa.addEventListener('click', e => { if (e.target === capa || e.target === dentro) cerrar(); });
  }
  function cerrar() { if (limpia) { limpia(); limpia = null; } volverA = []; capa.close(); dentro.innerHTML = ''; if (foco && foco.focus) foco.focus(); }
  function atras() { const f = volverA.pop(); if (f) f(); }
  function poner(nombre, html, vuelve, texto = '← Volver') {
    if (limpia) { limpia(); limpia = null; }
    montar(); volverA = vuelve ? [vuelve] : [];
    capa.dataset.v = nombre; { const a = capa.querySelector('.vn-atras'); a.hidden = !vuelve; a.textContent = texto; } dentro.innerHTML = html;
    if (!capa.open) capa.showModal();
    dentro.scrollTop = 0;
  }

  // ---------- tarjeta de visita ----------
  function tarjeta() {
    const T = C.tarjeta || {}, web = String(ct.web || '').replace(/^https?:\/\//, '');
    poner('tarjeta', `<div class="tj"><div class="tj-3d" id="tj">
        <div class="tj-cara"><img src="${M.esc(M.asset(T.anverso))}" alt="Tarjeta de visita de Beca: Lots of love, arte hecho a mano, ${M.esc(ct.instagram)}, ${M.esc(ct.email)}, ${M.esc(web)}">
          <button type="button" class="tj-z tj-arroba" data-redes aria-label="${M.esc(ct.instagram)}: ver mis redes sociales"></button>
          <a class="tj-z tj-email" href="mailto:${M.esc(ct.email)}" aria-label="Escribir un email a ${M.esc(ct.email)}"></a></div>
        <div class="tj-cara tj-dorso"><img src="${M.esc(M.asset(T.reverso))}" alt="Reverso de la tarjeta, con flores dibujadas"></div>
      </div></div>
      <div class="tj-pie"><button type="button" id="tj-gira">Dar la vuelta</button><span role="status" id="tj-aviso"></span></div>`);
    const t = dentro.querySelector('#tj'), caja = dentro.querySelector('.tj'); let vuelta = false;
    const gira = () => { vuelta = !vuelta; t.classList.toggle('vuelta', vuelta); t.querySelector('.tj-cara').inert = vuelta; };
    dentro.querySelector('#tj-gira').addEventListener('click', gira);
    t.addEventListener('click', e => { if (!e.target.closest('.tj-z')) gira(); });
    if (!M.reduce) caja.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = caja.getBoundingClientRect(); t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg'); t.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 10 + 'deg'); });
    caja.addEventListener('pointerleave', () => { t.style.setProperty('--ry', '0deg'); t.style.setProperty('--rx', '0deg'); });
    dentro.querySelector('[data-redes]').addEventListener('click', redes);
    // si el ordenador no tiene programa de correo, que al menos tenga la dirección copiada
    dentro.querySelector('.tj-email').addEventListener('click', () => { if (navigator.clipboard) navigator.clipboard.writeText(ct.email).then(() => { const a = dentro.querySelector('#tj-aviso'); if (a) a.textContent = 'Abriendo tu correo… También te he copiado la dirección.'; }).catch(() => {}); });
  }

  // ---------- hoja de papel con las redes ----------
  function redes() {
    const l = (C.redes || []).filter(r => M.has(M.url(r.url)));
    poner('redes', `<div class="hoja"><ul>${l.map(r => `<li><a href="${M.esc(M.url(r.url))}"${PEST}>${M.esc(r.nombre)}</a></li>`).join('')}</ul></div>`, tarjeta);
  }

  // ---------- hoja azul del buzón: un botón por red ----------
  function buzon() {
    const l = (C.redes || []).filter(r => M.has(M.url(r.url)));
    poner('buzon', `<div class="carta"><h2>${M.esc(ct.instagram || 'Mis redes')}</h2><ul>${l.map(r => `<li><a href="${M.esc(M.url(r.url))}"${PEST}>${M.esc(r.nombre)}</a></li>`).join('')}</ul>${M.has(ct.email) ? `<a class="carta-mail" href="mailto:${M.esc(ct.email)}">${M.esc(ct.email)}</a><p class="carta-aviso" role="status"></p>` : ''}</div>`, cerrar, '← Volver a la fachada');
    // si no hay programa de correo, que al menos quede la dirección copiada
    const e = dentro.querySelector('.carta-mail'); if (e) e.addEventListener('click', () => { if (navigator.clipboard) navigator.clipboard.writeText(ct.email).then(() => { const p = dentro.querySelector('.carta-aviso'); if (p) p.textContent = 'Abriendo tu correo… También te he copiado la dirección.'; }).catch(() => {}); });
  }

  // ---------- láminas del cuaderno ----------
  const Q = C.cuaderno || {};
  const COL = {
    quiSoc: () => (C.cuadros || []).map(q => ({ titulo: q.titulo, medidas: q.medidas, tecnica: q.tecnica, foto: q.img })),
    ceramica: () => (C.piezas || []).map(p => ({ titulo: p.titulo, medidas: p.medidas, tecnica: p.tecnica, foto: M.has(p.foto) ? p.foto : p.dibujo, dibujo: !M.has(p.foto) })),
  };
  const centro = z => { const p = z.split(' ').map(a => a.split(',').map(Number)), x = p.map(a => a[0]), y = p.map(a => a[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  function lamina(k, nombre) {
    const L = Q[k]; if (!L) return ''; const o = COL[k]();
    const anillas = Array.from({ length: 11 }, (_, i) => `<i style="top:${(6.4 + i * 8.72).toFixed(2)}%"></i>`).join('');
    return `<section class="lam lam-${k}" aria-label="${M.esc(nombre)}"><img src="${M.esc(M.asset(L.img))}" alt=""><span class="lam-anillas" aria-hidden="true">${anillas}</span>
      ${L.zonas.slice(0, o.length).map((z, i) => { const [a, b, c, d] = centro(z); return `<button type="button" class="lam-z" data-k="${k}" data-i="${i}" style="left:${a}%;top:${b}%;width:${c - a}%;height:${d - b}%" aria-label="${M.esc(o[i].titulo || 'Pieza ' + (i + 1))}"></button>`; }).join('')}${k === 'quiSoc' ? `<a class="lam-z" style="left:66.5%;top:61%;width:17.5%;height:29%" href="${M.esc(M.reel())}" target="_blank" rel="noopener" aria-label="¿Qué será? Ver mi último reel"></a>` : ''}</section>`;
  }
  const pincel = `<svg class="pincel" viewBox="0 0 70 620" aria-hidden="true"><defs>
    <linearGradient id="pm" x1="0" x2="1"><stop offset="0" stop-color="#6b2f12"/><stop offset=".3" stop-color="#c9793a"/><stop offset=".45" stop-color="#f0b478"/><stop offset=".7" stop-color="#a8581f"/><stop offset="1" stop-color="#54220b"/></linearGradient>
    <linearGradient id="pv" x1="0" x2="1"><stop offset="0" stop-color="#6f747c"/><stop offset=".28" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#a9afb7"/><stop offset=".72" stop-color="#e3e6ea"/><stop offset="1" stop-color="#5b6068"/></linearGradient>
    <linearGradient id="pp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2413"/><stop offset=".5" stop-color="#6b4526"/><stop offset=".62" stop-color="#1d2a9c"/><stop offset="1" stop-color="#000080"/></linearGradient></defs>
    <path d="M35 6c5 0 7 8 8 26 3 70 9 130 10 196 1 60-4 120-7 170H24c-3-50-8-110-7-170 1-66 7-126 10-196 1-18 3-26 8-26z" fill="url(#pm)"/><circle cx="35" cy="26" r="3" fill="#2a1005"/>
    <path d="M30 60c-4 80-8 150-7 210" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M23 396h24l4 84H19z" fill="url(#pv)"/><path d="M22.500 410h25M22 418h26M19.800 464h30.500M19.500 471h31" stroke="#4d525a" stroke-opacity=".55" stroke-width="1.6"/>
    <path d="M19 479h32c7 26 8 52 1 78-5 20-12 36-19 53-3-18-9-32-13-52-6-27-7-53-1-79z" fill="url(#pp)"/>
    <path d="M26 486c-2 30 0 60 6 100M35 486c1 34 1 66-1 104M44 486c3 30 0 62-7 92" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.4"/></svg>`;
  function obras() {
    poner('obras', `<p class="pincha">Pincha cualquiera</p><div class="mesa">${lamina('quiSoc', 'Obras de qui sóc')}${lamina('ceramica', 'Cerámica')}${pincel}</div>`, cerrar, '← Volver a la fachada');
    dentro.querySelectorAll('button.lam-z').forEach(b => b.addEventListener('click', () => ficha(b.dataset.k, +b.dataset.i)));
  }

  // ficha: la obra real a la izquierda; nombre, tamaño y técnica a la derecha; el borde pasa la página
  function ficha(k, i, paso) {
    const l = COL[k](), n = l.length, o = l[(i + n) % n]; i = (i + n) % n;
    const fila = (t, v) => M.has(v) ? `<dt>${t}</dt><dd>${M.esc(v)}</dd>` : '';
    poner('ficha', `<article class="ficha${paso ? ' pasa' : ''}"><figure class="${o.dibujo ? 'dibujo' : ''}"><img src="${M.esc(M.asset(o.foto))}" alt="${M.esc(o.titulo || 'Pieza de cerámica')}"></figure>
      <div class="ficha-t"><h2>${M.esc(o.titulo || 'Sin título')}</h2><dl>${fila('Tamaño', o.medidas)}${fila('Técnica', o.tecnica)}</dl></div>
      <button type="button" class="ficha-ant" aria-label="Volver a la obra anterior"></button>
      <button type="button" class="ficha-sig" aria-label="Pasar a la siguiente obra"><span></span></button></article>`, obras, '← Volver a las obras');
    dentro.querySelector('.ficha-ant').addEventListener('click', () => ficha(k, i - 1, true));
    dentro.querySelector('.ficha-sig').addEventListener('click', () => ficha(k, i + 1, true));
    const tecla = e => { if (e.key === 'ArrowRight') ficha(k, i + 1, true); if (e.key === 'ArrowLeft') ficha(k, i - 1, true); };
    addEventListener('keydown', tecla); limpia = () => removeEventListener('keydown', tecla);
  }

  // ---------- post-it de opiniones ----------
  function opiniones() {
    const col = M.POSTIT_COLORS.map((c, i) => `<input type="radio" name="color" id="vc-${c}" value="${c}"${i ? '' : ' checked'}><label for="vc-${c}" class="postit-${c}" title="${c}"></label>`).join('');
    poner('opiniones', `<div class="op"><form class="postit postit-amarillo op-form" novalidate><h2>¿Qué te ha parecido?</h2>
        <label class="op-trampa" aria-hidden="true">No rellenar <input type="text" name="web" tabindex="-1" autocomplete="off"></label>
        <textarea name="texto" maxlength="280" aria-label="Tu opinión" placeholder="Escríbele algo a Beca"></textarea>
        <input type="text" name="nombre" maxlength="40" autocomplete="given-name" aria-label="Tu nombre" placeholder="Tu nombre (opcional)">
        <div class="op-fila"><fieldset><legend>Color del post-it</legend>${col}</fieldset><button type="submit">Pegar</button></div>
        <p class="op-estado" role="status" aria-live="polite">Se verá aquí y en el museo cuando Beca lo revise.</p><p class="legal-l" style="margin:4px 0 0;font-size:12px"><a href="${M.route('legal','privacidad')}" target="_blank" style="color:inherit">Privacidad</a></p></form>
      <div class="op-notas" aria-label="Opiniones de los visitantes"></div></div>`);
    const f = dentro.querySelector('form'), est = f.querySelector('.op-estado'), muro = dentro.querySelector('.op-notas'), t0 = Date.now();
    const pinta = l => { muro.innerHTML = l.slice(0, 24).map((r, i) => M.postit(r, i)).join(''); };
    M.resenas.load().then(pinta);
    f.addEventListener('change', e => { if (e.target.name === 'color') f.className = `postit postit-${e.target.value} op-form`; });
    f.addEventListener('submit', async e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(f)), texto = d.texto.trim();
      if (texto.length < 3) { est.textContent = 'Escribe algo un poco más largo.'; f.elements.texto.focus(); return; }
      if (Date.now() - t0 < 2500) { est.textContent = 'Un segundito… vuelve a pulsar.'; return; }
      const b = f.querySelector('button'); b.disabled = true; est.textContent = 'Pegando tu post-it…';
      try {
        const r = await M.resenas.send({ nombre: d.nombre.trim(), texto, color: d.color, web: d.web });
        f.elements.texto.value = ''; f.elements.nombre.value = '';
        est.textContent = r.moderada ? '¡Gracias! Saldrá aquí y en el museo en cuanto Beca lo revise.' : '¡Gracias! Ya está pegado, aquí y en el museo.';
        pinta(await M.resenas.load());
      } catch (x) { est.textContent = 'No se ha podido enviar. Inténtalo de nuevo en un momento.'; } finally { b.disabled = false; }
    });
  }

  const V = { tarjeta, obras, opiniones, redes, buzon };
  window.Ventanas = { abrir(n) { if (V[n]) { foco = document.activeElement; V[n](); } }, cerrar };
})();
