/* ==========================================================
   La cesta de la tienda (Sala V)
   Pinchando una lámina, un print o una pieza de cerámica de cerca, se añade aquí.
   Desde la cesta se envía el pedido: llega a la hoja de cálculo de Beca (pestaña «Pedidos»)
   y Beca escribe a la persona para el pago y el envío.
   API: Carrito.mount() · Carrito.add(producto, desdeElemento) · Carrito.elegir(producto, opciones, desdeElemento) · Carrito.open() · Carrito.count()
   ========================================================== */
(function () {
  const M = window.Museo, C = window.CONTENIDO || {}, G = C.guia || {};
  const KEY = 'beca-cesta';
  const CESTA = 'assets/img/cesta.svg';
  let items = cargar(), btn, panel, lista, totalEl, form, estado, mounted = false;

  function cargar() { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} pintar(); }
  const euros = n => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
  const precio = it => (typeof it.precio === 'number' && it.precio > 0 ? it.precio : null);
  // un original es pieza única: como mucho 1
  const tope = it => (String(it.id).startsWith('original-') ? 1 : 20);
  const count = () => items.reduce((a, it) => a + it.cantidad, 0);
  const url = () => ((C.resenas && !Array.isArray(C.resenas)) ? C.resenas.url : '') || '';

  function mount() {
    if (mounted) return window.Carrito;
    mounted = true;
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'cesta-btn';
    btn.innerHTML = `<img src="${M.esc(M.asset(CESTA))}" alt=""><span class="cesta-n" aria-hidden="true">0</span><span class="cesta-txt">Tu cesta</span>`;
    btn.addEventListener('click', open);
    panel = document.createElement('aside');
    panel.className = 'cesta-panel'; panel.hidden = true;
    panel.setAttribute('aria-label', 'Tu cesta');
    panel.innerHTML = `
      <div class="cesta-head"><img src="${M.esc(M.asset(CESTA))}" alt=""><h2>Tu cesta</h2>
        <button type="button" class="cesta-x" aria-label="Cerrar la cesta">×</button></div>
      <ul class="cesta-lista"></ul>
      <p class="cesta-vacia">Tu cesta está vacía. Acércate a un expositor y pincha lo que te guste.</p>
      <div class="cesta-pie">
        <p class="cesta-total"></p>
        <form class="cesta-form" novalidate>
          <p class="cesta-nota">Al enviar el pedido, Beca lo revisa y te escribe a tu email con el total (con envío) y cómo pagar. Todavía no se paga nada.</p>
          <label>Nombre<input name="nombre" maxlength="60" autocomplete="name" required></label>
          <label>Email<input name="email" type="email" maxlength="120" autocomplete="email" required></label>
          <label>Dirección de envío<textarea name="direccion" rows="2" maxlength="300" autocomplete="street-address" placeholder="Calle, número, ciudad, código postal y país" required></textarea></label>
          <label>Mensaje para Beca <small>(opcional)</small><textarea name="mensaje" rows="2" maxlength="500"></textarea></label>
          <label class="cesta-trampa" aria-hidden="true">No rellenar<input name="web" tabindex="-1" autocomplete="off"></label>
          <button type="submit" class="cesta-enviar">Enviar pedido</button>
          <p class="cesta-estado" role="status" aria-live="polite"></p>
        </form>
      </div>`;
    document.body.append(btn, panel);
    lista = panel.querySelector('.cesta-lista');
    totalEl = panel.querySelector('.cesta-total');
    form = panel.querySelector('.cesta-form');
    estado = panel.querySelector('.cesta-estado');
    panel.querySelector('.cesta-x').addEventListener('click', close);
    addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });
    lista.addEventListener('click', e => {
      const b = e.target.closest('button[data-acc]'); if (!b) return;
      const it = items.find(x => x.id === b.dataset.id); if (!it) return;
      if (b.dataset.acc === 'mas') it.cantidad = Math.min(tope(it), it.cantidad + 1);
      if (b.dataset.acc === 'menos') it.cantidad -= 1;
      if (b.dataset.acc === 'quitar' || it.cantidad < 1) items = items.filter(x => x !== it);
      guardar();
    });
    form.addEventListener('submit', enviar);
    form.dataset.t0 = Date.now();
    pintar();
    return window.Carrito;
  }

  function pintar() {
    if (!mounted) return;
    const n = count();
    btn.querySelector('.cesta-n').textContent = n;
    btn.classList.toggle('con-cosas', n > 0);
    btn.setAttribute('aria-label', n ? `Tu cesta: ${n} ${n === 1 ? 'cosa' : 'cosas'}` : 'Tu cesta, vacía');
    lista.innerHTML = items.map(it => `
      <li>
        <i class="cesta-foto${M.has(it.img) ? '' : ' vacia'}"${M.has(it.img) ? ` style="background-image:url('${M.esc(M.asset(it.img))}')"` : ''}></i>
        <div class="cesta-info"><b>${M.esc(it.titulo)}</b><small>${M.esc(it.coleccion || '')}</small>
          <span>${precio(it) ? euros(precio(it) * it.cantidad) : 'Precio a consultar'}</span></div>
        <div class="cesta-cant">
          <button type="button" data-acc="menos" data-id="${M.esc(it.id)}" aria-label="Una menos">−</button>
          <output>${it.cantidad}</output>
          <button type="button" data-acc="mas" data-id="${M.esc(it.id)}" aria-label="Una más"${it.cantidad >= tope(it) ? ' disabled title="Pieza única"' : ''}>+</button>
          <button type="button" class="cesta-quitar" data-acc="quitar" data-id="${M.esc(it.id)}" aria-label="Quitar de la cesta">Quitar</button>
        </div>
      </li>`).join('');
    panel.querySelector('.cesta-vacia').hidden = n > 0;
    panel.querySelector('.cesta-pie').hidden = n === 0;
    const conPrecio = items.filter(precio), suma = conPrecio.reduce((a, it) => a + precio(it) * it.cantidad, 0);
    totalEl.innerHTML = !n ? '' : conPrecio.length === items.length
      ? `Total <b>${euros(suma)}</b> <small>+ envío</small>`
      : conPrecio.length ? `Total <b>${euros(suma)}</b> <small>+ lo que está a consultar + envío</small>` : 'Total <b>a consultar</b> <small>Beca te dirá el precio con el envío</small>';
  }

  function add(p, desde) {
    mount();
    const it = items.find(x => x.id === p.id);
    if (it) it.cantidad = Math.min(tope(it), it.cantidad + 1);
    else items.push({ id: p.id, titulo: p.titulo, coleccion: p.coleccion, precio: p.precio, img: p.img || '', cantidad: 1 });
    guardar();
    // la cosa «vuela» a la cesta
    if (desde && !M.reduce) {
      const a = desde.getBoundingClientRect(), b = btn.getBoundingClientRect();
      const f = document.createElement('i'); f.className = 'cesta-vuela';
      if (M.has(p.img)) f.style.backgroundImage = `url('${M.asset(p.img)}')`;
      Object.assign(f.style, { left: a.left + a.width / 2 - 22 + 'px', top: a.top + a.height / 2 - 16 + 'px' });
      document.body.append(f);
      requestAnimationFrame(() => { f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.4)`; f.style.opacity = '.2'; });
      setTimeout(() => f.remove(), 750);
    }
    btn.classList.remove('salta'); void btn.offsetWidth; btn.classList.add('salta');
    if (window.Guia && M.has(G.cestaAnadido)) Guia.say([G.cestaAnadido], { soft: true, autoHide: true });
  }

  // ---------- elegir opción (tamaño) antes de añadir a la cesta ----------
  let elige;
  function elegir(p, opciones, desde) {
    if (!opciones || !opciones.length) return add(p, desde);
    mount();
    if (!elige) {
      elige = document.createElement('div');
      elige.className = 'elige'; elige.hidden = true;
      elige.setAttribute('role', 'dialog'); elige.setAttribute('aria-modal', 'true'); elige.setAttribute('aria-label', 'Elige el tamaño');
      document.body.append(elige);
      elige.addEventListener('click', e => {
        if (e.target === elige && Date.now() - elige._t0 < 450) return;   // el toque que la abrió no la cierra
        if (e.target === elige || e.target.closest('.elige-x')) return cerrarElige();
        const b = e.target.closest('[data-op]'); if (!b) return;
        const o = elige._ops[+b.dataset.op], q = elige._p;
        cerrarElige();
        add({ ...q, id: `${q.id}-${o.id}`, titulo: `${q.titulo} · ${o.nombre}`, precio: aNum(o.precio) }, elige._desde);
      });
      addEventListener('keydown', e => { if (e.key === 'Escape' && !elige.hidden) cerrarElige(); });
    }
    elige._p = p; elige._ops = opciones; elige._desde = desde; elige._t0 = Date.now();
    elige.innerHTML = `<div class="elige-caja">
        <button type="button" class="elige-x" aria-label="Cerrar">×</button>
        ${M.has(p.img) ? `<img src="${M.esc(M.asset(p.img))}" alt="">` : ''}
        <h3>${M.esc(p.titulo)}</h3><p>Elige el tamaño</p>
        <div class="elige-ops">${opciones.map((o, i) => `<button type="button" data-op="${i}"><b>${M.esc(o.nombre)}</b>${M.has(o.medidas) ? `<small>${M.esc(o.medidas)}</small>` : ''}<span>${aNum(o.precio) ? euros(aNum(o.precio)) : 'A consultar'}</span></button>`).join('')}</div>
      </div>`;
    elige.hidden = false;
    requestAnimationFrame(() => elige.classList.add('on'));
    elige.querySelector('[data-op]').focus();
  }
  function cerrarElige() { elige.classList.remove('on'); elige.hidden = true; }
  const aNum = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return n > 0 ? n : null; };

  function open() { mount(); panel.hidden = false; estado.textContent = ''; requestAnimationFrame(() => panel.classList.add('on')); panel.querySelector('.cesta-x').focus(); }
  function close() { panel.classList.remove('on'); setTimeout(() => { panel.hidden = true; }, 250); btn.focus(); }

  async function enviar(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const err = t => { estado.textContent = t; estado.className = 'cesta-estado mal'; };
    if (!items.length) return err('Tu cesta está vacía.');
    if (!d.nombre.trim()) return err('Dime tu nombre.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return err('Revisa el email: ahí te escribirá Beca.');
    if (d.direccion.trim().length < 8) return err('Falta la dirección de envío.');
    if (Date.now() - +form.dataset.t0 < 2500) return err('Un segundito… vuelve a pulsar.');
    if (!url()) return err(`La tienda todavía no recibe pedidos. Escribe a Beca: ${(C.contacto || {}).email || ''}`);
    const pedido = {
      tipo: 'pedido', web: d.web,
      nombre: d.nombre.trim(), email: d.email.trim(), direccion: d.direccion.trim(), mensaje: (d.mensaje || '').trim(),
      items: items.map(it => ({ id: it.id, titulo: it.titulo, coleccion: it.coleccion, precio: precio(it), cantidad: it.cantidad })),
    };
    const boton = form.querySelector('.cesta-enviar');
    boton.disabled = true; estado.className = 'cesta-estado'; estado.textContent = 'Enviando tu pedido…';
    try {
      // text/plain: así Google Apps Script lo recibe sin pedir permisos extra al navegador
      const res = await fetch(url(), { method: 'POST', body: JSON.stringify(pedido) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'error');
      items = []; guardar(); form.reset(); form.dataset.t0 = Date.now();
      estado.className = 'cesta-estado bien';
      estado.textContent = `¡Pedido enviado! Beca te escribirá a ${pedido.email} para el pago y el envío.`;
      panel.querySelector('.cesta-pie').hidden = false; totalEl.innerHTML = '';
      if (window.Guia && M.has(G.pedidoGracias)) Guia.say([G.pedidoGracias], { autoHide: true });
    } catch (x) {
      err(`No se ha podido enviar. Inténtalo otra vez en un momento o escribe a Beca: ${(C.contacto || {}).email || ''}`);
    } finally { boton.disabled = false; }
  }

  window.Carrito = { mount, add, elegir, open, close, count };
})();
