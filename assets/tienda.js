/* Tienda en lista (con precio, tamaño y unidades) y pantalla de pago.
   Los productos salen de contenido.js; si existe la pestaña «Productos» en la hoja de Beca, manda la hoja. */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {}, K = window.Carrito, ct = C.contacto || {}, $ = (s, r = document) => r.querySelector(s);
  const vista = $('#vista'), URLA = (C.resenas || {}).url || '', q = new URLSearchParams(location.search);
  let remoto = null, cat = M.catalogo(), datos = {}, t0 = Date.now(), mensaje = '';
  const uds = id => (K.items.find(x => x.id === id) || {}).cantidad || 0;
  const total = () => K.items.reduce((a, it) => a + (it.precio || 0) * it.cantidad, 0), hayConsulta = () => K.items.some(it => !it.precio);
  const max = p => Math.min(K.tope(p), p.stock == null ? 20 : p.stock);
  const eur = n => n % 1 ? K.euros(n) : `${n} €`;
  const paso = (id, n, tope, t) => `<div class="uds" role="group" aria-label="Unidades de ${M.esc(t)}"><button type="button" data-id="${M.esc(id)}" data-d="-1" aria-label="Quitar una"${n ? '' : ' disabled'}>−</button><output>${n}</output><button type="button" data-id="${M.esc(id)}" data-d="1" aria-label="Añadir una"${n >= tope ? ' disabled' : ''}>+</button></div>`;

  function cabecera() { const n = K.count(); $('#carro-n').hidden = !n; $('#carro-n').textContent = n; $('#carro').setAttribute('aria-label', n ? `Carrito: ${n} ${n === 1 ? 'artículo' : 'artículos'}` : 'Carrito, vacío'); }

  // ---------- lista ----------
  function lista() {
    const g = new Map(); cat.forEach(p => { if (!g.has(p.grupo)) g.set(p.grupo, []); g.get(p.grupo).push(p); });
    vista.innerHTML = `<h1>Tienda</h1><p class="intro">Láminas y obras originales. Todos los precios llevan el envío incluido.</p>${mensaje ? `<p class="aviso" role="status">${M.esc(mensaje)}</p>` : ''}
      <ul class="lista">${[...g.values()].map(l => { const p = l[0]; return `<li class="prod">${M.has(p.img) ? `<img src="${M.esc(/^https/.test(p.img) ? p.img : M.asset(p.img))}" alt="${M.esc(p.nombre)}" loading="lazy">` : '<span></span>'}
        <div><h2>${M.esc(p.nombre)}</h2><p>${M.esc([p.tipo, p.coleccion].filter(M.has).join(' · '))}</p></div>
        <ul class="tams">${l.map(v => `<li><span>${M.esc(v.tamano)}${M.has(v.medidas) ? `<small>${M.esc(v.medidas)}</small>` : ''}</span>${v.precio
          ? `<span class="precio">${eur(v.precio)}</span>${v.stock === 0 ? '<span class="agotado">Agotada</span>' : paso(v.id, uds(v.id), max(v), v.titulo + ' ' + v.tamano)}`
          : `<a class="consulta" href="mailto:${M.esc(ct.email)}?subject=${encodeURIComponent('Precio de «' + v.nombre + '»')}">Preguntar precio</a>`}</li>`).join('')}</ul></li>`; }).join('')}</ul>
      <div class="pie" id="pie" hidden><p><strong></strong><br>Envío incluido</p><button type="button" class="bot" data-pagar>Ir a pagar</button></div>`;
    pie();
  }
  function pie() { const p = $('#pie'); if (!p) return; const n = K.count(); p.hidden = !n; $('strong', p).textContent = eur(total()) + (hayConsulta() ? ' + a consultar' : ''); }

  // ---------- pantalla de pago ----------
  const campo = (n, t, cls, o = {}) => `<label class="${cls || ''}">${t}${o.op ? ' <small>(opcional)</small>' : ''}<input name="${n}" type="${o.type || 'text'}" autocomplete="${o.ac || 'off'}" maxlength="${o.max || 120}"${o.im ? ` inputmode="${o.im}"` : ''}${o.op ? '' : ' required'} value="${M.esc(datos[n] || o.def || '')}"></label>`;
  function resumen() {
    return `<h2>Tu pedido</h2><ul>${K.items.map(it => { const p = cat.find(x => x.id === it.id) || it; return `<li>${M.has(it.img) ? `<img src="${M.esc(/^https/.test(it.img) ? it.img : M.asset(it.img))}" alt="">` : '<span></span>'}<div><b>${M.esc(it.titulo)}</b>${paso(it.id, it.cantidad, max({ ...p, id: it.id }), it.titulo)}</div><span>${it.precio ? eur(it.precio * it.cantidad) : 'A consultar'}</span></li>`; }).join('')}</ul>
      <dl><dt>Envío</dt><dd>Incluido</dd><dt class="tot">Total</dt><dd class="tot">${hayConsulta() ? (total() ? eur(total()) + ' + a consultar' : 'A consultar') : eur(total())}</dd></dl>`;
  }
  function textoBoton() { const t = datos.pago === 'Tarjeta' && !hayConsulta(); return t ? `Pagar ${eur(total())}` : hayConsulta() ? 'Hacer el pedido' : 'Pedido con obligación de pago'; }
  function pago() {
    if (!K.count()) { vista.innerHTML = `<h1>Tu carrito está vacío</h1><p class="intro">Elige alguna lámina y vuelve por aquí.</p><a class="bot" href="#">Ver la tienda</a>`; return; }
    const tarjeta = !!(remoto && remoto.tarjeta) && !hayConsulta(); if (!datos.pago || (datos.pago === 'Tarjeta' && !tarjeta)) datos.pago = tarjeta ? 'Tarjeta' : 'Bizum';
    const op = (v, t, s) => `<label class="op"><input type="radio" name="pago" value="${v}"${datos.pago === v ? ' checked' : ''}><span><b>${t}</b><span>${s}</span></span></label>`;
    const luego = remoto ? 'Te llegan los datos por email al hacer el pedido.' : 'Beca te escribe con los datos en cuanto vea el pedido.';
    vista.innerHTML = `<a class="volver" href="#">← Seguir comprando</a><div class="pago"><form id="f" novalidate>
      <fieldset><legend>Contacto</legend><div class="campos">${campo('nombre', 'Nombre y apellidos', '', { ac: 'name', max: 60 })}${campo('email', 'Email', 'c3', { type: 'email', ac: 'email' })}${campo('telefono', 'Teléfono', 'c3', { type: 'tel', ac: 'tel', max: 20 })}</div></fieldset>
      <fieldset><legend>Dirección de envío</legend><div class="campos">${campo('calle', 'Calle, número y piso', '', { ac: 'street-address', max: 140 })}${campo('cp', 'Código postal', 'c2', { ac: 'postal-code', max: 10, im: 'numeric' })}${campo('ciudad', 'Ciudad', 'c4', { ac: 'address-level2', max: 60 })}${campo('provincia', 'Provincia', 'c3', { ac: 'address-level1', max: 40 })}${campo('pais', 'País', 'c3', { ac: 'country-name', max: 40, def: 'España' })}${campo('mensaje', 'Mensaje para Beca', '', { op: true, max: 300 })}</div></fieldset>
      <fieldset><legend>Forma de pago</legend>${tarjeta ? op('Tarjeta', 'Tarjeta', 'Pago seguro con Stripe.') : ''}${op('Bizum', 'Bizum', luego)}${op('Transferencia', 'Transferencia', luego)}</fieldset>
      <label class="trampa" aria-hidden="true">No rellenar<input name="web" tabindex="-1" autocomplete="off"></label>
      <p class="error" role="alert" id="err"></p><button class="bot" id="enviar">${textoBoton()}</button>
      <p class="priv">Tus datos solo se usan para preparar y enviar este pedido.<span class="legal-l"> Al confirmarlo aceptas las <a href="../legal/#venta" target="_blank">condiciones de venta</a> y la <a href="../legal/#privacidad" target="_blank">política de privacidad</a>. Tienes 14 días para devolverlo.</span></p></form><aside class="res" id="res" aria-label="Resumen del pedido">${resumen()}</aside></div>`;
    const f = $('#f'); f.addEventListener('input', e => { datos[e.target.name] = e.target.value; e.target.removeAttribute('aria-invalid'); if (e.target.name === 'pago') $('#enviar').textContent = textoBoton(); });
    f.addEventListener('submit', enviar);
  }
  async function enviar(e) {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), err = $('#err'), b = $('#enviar');
    const mal = (n, t) => { err.textContent = t; if (n) { f.elements[n].setAttribute('aria-invalid', 'true'); f.elements[n].focus(); } };
    for (const [n, t] of [['nombre', 'Falta tu nombre.'], ['email', 'Falta tu email.'], ['telefono', 'Falta tu teléfono: lo pide el transportista.'], ['calle', 'Falta la calle.'], ['cp', 'Falta el código postal.'], ['ciudad', 'Falta la ciudad.'], ['provincia', 'Falta la provincia.'], ['pais', 'Falta el país.']]) if (!d[n].trim()) return mal(n, t);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return mal('email', 'Revisa el email: parece que tiene un error.');
    if (Date.now() - t0 < 2500) return mal('', 'Un segundito… vuelve a pulsar.');
    if (!URLA) return mal('', `Ahora mismo no se pueden enviar pedidos. Escribe a ${ct.email}.`);
    err.textContent = ''; b.disabled = true; b.textContent = 'Un momento…';
    // Con la hoja antigua, el teléfono y la forma de pago viajan dentro del mensaje para que no se pierdan
    const extra = remoto ? '' : ` [Teléfono: ${d.telefono.trim()} · Pago: ${d.pago}]`;
    const cuerpo = { tipo: 'pedido', web: d.web, nombre: d.nombre.trim(), email: d.email.trim(), telefono: d.telefono.trim(), pago: d.pago, mensaje: (d.mensaje.trim() + extra).trim(),
      direccion: `${d.calle.trim()}, ${d.cp.trim()} ${d.ciudad.trim()} (${d.provincia.trim()}), ${d.pais.trim()}`, items: K.items.map(it => ({ id: it.id, titulo: it.titulo, coleccion: it.coleccion, precio: it.precio || null, cantidad: it.cantidad })) };
    try {
      const r = await (await fetch(URLA, { method: 'POST', body: JSON.stringify(cuerpo) })).json();
      if (!r.ok) { sessionStorage.removeItem('beca-tienda'); throw new Error(r.error === 'stock' ? `No quedan unidades suficientes de ${r.titulo}.` : ''); }
      if (r.url && /^https:\/\/checkout\.stripe\.com\//.test(r.url)) { location.href = r.url; return; }
      K.vaciar(); cabecera(); gracias(r.n, d.email.trim(), !!r.n);
    } catch (x) { mal('', x.message && /unidades/.test(x.message) ? x.message : `No se ha podido enviar el pedido. Inténtalo otra vez o escribe a ${ct.email}.`); b.disabled = false; b.textContent = textoBoton(); }
  }
  function gracias(n, email, auto) {
    history.replaceState(null, '', location.pathname);
    vista.innerHTML = `<div class="fin"><h1>¡Gracias!</h1><p class="intro">${n ? `Tu pedido es el número ${M.esc(n)}. ` : 'Tu pedido ya le ha llegado a Beca. '}${auto ? `Te hemos enviado un email a ${M.esc(email)} con el resumen y los datos para pagar.` : `Te escribirá a ${M.esc(email)} con los datos para pagar.`}</p><a class="bot" href="../">Volver a la casa de Beca</a></div>`; vista.focus(); scrollTo(0, 0);
  }
  async function vuelta() {   // regreso desde la página de pago con tarjeta
    if (q.get('pago') === 'no') { mensaje = ''; history.replaceState(null, '', location.pathname + '#pago'); return false; }
    if (q.get('pago') !== 'ok') return false;
    vista.innerHTML = '<div class="fin"><h1>Comprobando el pago…</h1></div>'; let r = {};
    try { r = await (await fetch(`${URLA}?que=pago&s=${encodeURIComponent(q.get('s') || '')}`)).json(); } catch (e) {}
    if (r.pagado) { K.vaciar(); cabecera(); }
    history.replaceState(null, '', location.pathname);
    vista.innerHTML = `<div class="fin"><h1>${r.pagado ? '¡Gracias!' : 'Tu pago se está confirmando'}</h1><p class="intro">${r.pagado ? `Pago recibido. Tu pedido es el número ${M.esc(r.n)} y te llegará un email cuando salga.` : `Te llegará un email en cuanto se confirme. Si tienes dudas, escribe a ${M.esc(ct.email)}.`}</p><a class="bot" href="../">Volver a la casa de Beca</a></div>`; return true;
  }

  const pinta = () => { location.hash === '#pago' ? pago() : lista(); cabecera(); };
  document.addEventListener('click', e => {
    if (e.target.closest('#carro,[data-pagar]')) { location.hash = 'pago'; return; }
    const b = e.target.closest('.uds button'); if (!b) return;
    const id = b.dataset.id, p = cat.find(x => x.id === id), d = +b.dataset.d; K.cantidad(id, uds(id) + d, p);
    const n = uds(id), enPago = location.hash === '#pago';
    if (enPago && !K.count()) pago(); else if (enPago) { $('#res').innerHTML = resumen(); $('#enviar').textContent = textoBoton(); }
    else { const u = b.parentElement; u.querySelector('output').textContent = n; u.children[0].disabled = !n; u.children[2].disabled = n >= max(p); pie(); }
    const otra = document.querySelector(`.uds button[data-id="${CSS.escape(id)}"][data-d="${d}"]`); if (otra && !otra.disabled) otra.focus(); cabecera();
  });
  addEventListener('hashchange', () => { mensaje = ''; pinta(); scrollTo(0, 0); vista.focus({ preventScroll: true }); });
  (async () => {
    cabecera(); if (await vuelta()) return; pinta();
    const r = await M.tiendaRemota(); if (!r) return; remoto = r; cat = M.unirCatalogo(r);
    // el carrito guardado se pone al día con los precios de la hoja
    K.items.slice().forEach(it => { const p = cat.find(x => x.id === it.id); if (p) { it.precio = p.precio; if (p.stock != null && it.cantidad > p.stock) K.cantidad(it.id, p.stock); } });
    if (!document.activeElement || !document.activeElement.closest('form')) pinta();
  })();
})();
