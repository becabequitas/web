/* Lo que se abre en las ventanas de la portada:
   · tarjeta: la tarjeta de visita; el email abre el correo y @becabequitas, la hoja con las redes
   · obras: las láminas del cuaderno; cada dibujo abre la ficha con la obra real
   · opiniones: el post-it y el muro de notas (el mismo buzón que el de la Sala I) */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {}, ct = C.contacto || {};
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
  function poner(nombre, html, vuelve) {
    if (limpia) { limpia(); limpia = null; }
    montar(); volverA = vuelve ? [vuelve] : [];
    capa.dataset.v = nombre; capa.querySelector('.vn-atras').hidden = !vuelve; dentro.innerHTML = html;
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
    poner('redes', `<div class="hoja"><ul>${l.map(r => `<li><a href="${M.esc(M.url(r.url))}" target="_blank" rel="noopener">${M.esc(r.nombre)}</a></li>`).join('')}</ul></div>`, tarjeta);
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
      ${L.zonas.slice(0, o.length).map((z, i) => { const [a, b, c, d] = centro(z); return `<button type="button" class="lam-z" data-k="${k}" data-i="${i}" style="left:${a}%;top:${b}%;width:${c - a}%;height:${d - b}%" aria-label="${M.esc(o[i].titulo || 'Pieza ' + (i + 1))}"></button>`; }).join('')}</section>`;
  }
  const boli = `<svg class="boli" viewBox="0 0 40 620" aria-hidden="true"><defs><linearGradient id="bg" x1="0" x2="1"><stop offset="0" stop-color="#05053f"/><stop offset=".35" stop-color="#2b2fae"/><stop offset=".5" stop-color="#6a70e0"/><stop offset=".65" stop-color="#14147a"/><stop offset="1" stop-color="#02022a"/></linearGradient><linearGradient id="bm" x1="0" x2="1"><stop offset="0" stop-color="#6d5a2c"/><stop offset=".4" stop-color="#fff0bf"/><stop offset="1" stop-color="#7d6528"/></linearGradient></defs>
    <rect x="9" y="8" width="22" height="214" rx="10" fill="url(#bg)"/><rect x="28" y="22" width="5" height="150" rx="2.5" fill="url(#bm)"/><rect x="8" y="214" width="24" height="12" rx="2" fill="url(#bm)"/><rect x="10" y="226" width="20" height="300" fill="url(#bg)"/><path d="M10 526h20l-6 58h-8z" fill="url(#bm)"/><path d="M16 584h8l-3 28h-2z" fill="#222"/></svg>`;
  function obras() {
    poner('obras', `<div class="mesa">${lamina('quiSoc', 'Obras de qui sóc')}${lamina('ceramica', 'Cerámica')}${boli}</div>`);
    dentro.querySelectorAll('.lam-z').forEach(b => b.addEventListener('click', () => ficha(b.dataset.k, +b.dataset.i)));
  }

  // ficha: la obra real a la izquierda; nombre, tamaño y técnica a la derecha; el borde pasa la página
  function ficha(k, i, paso) {
    const l = COL[k](), n = l.length, o = l[(i + n) % n]; i = (i + n) % n;
    const fila = (t, v) => M.has(v) ? `<dt>${t}</dt><dd>${M.esc(v)}</dd>` : '';
    poner('ficha', `<article class="ficha${paso ? ' pasa' : ''}"><figure class="${o.dibujo ? 'dibujo' : ''}"><img src="${M.esc(M.asset(o.foto))}" alt="${M.esc(o.titulo || 'Pieza de cerámica')}"></figure>
      <div class="ficha-t"><h2>${M.esc(o.titulo || 'Sin título')}</h2><dl>${fila('Tamaño', o.medidas)}${fila('Técnica', o.tecnica)}</dl></div>
      <button type="button" class="ficha-sig" aria-label="Pasar a la siguiente obra"><span></span></button></article>`, obras);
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

  const V = { tarjeta, obras, opiniones, redes };
  window.Ventanas = { abrir(n) { if (V[n]) { foco = document.activeElement; V[n](); } }, cerrar };
})();
