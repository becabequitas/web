/* ==========================================================
   CONTENIDO DEL MUSEO — rellena aquí, se usa en todas las rutas.
   Lo que dejes vacío ('') se muestra como "Por rellenar".
   Las imágenes van relativas a la raíz del sitio, p. ej. 'assets/img/foto-1.jpg'.
   ========================================================== */
window.CONTENIDO = {

  // ---------------- SALA I · bienvenida ----------------
  sala1: {
    // Texto escrito en la pared izquierda (deja una línea en blanco entre párrafos; *así* va en cursiva)
    textoPared: 'Mi plan favorito siempre será ir a museos (y tomar café), por eso no podía imaginarme esta web de otra forma. Adéntrate en las salas y, al finalizar, no dudes en dejar un post-it: ¡todos los comentarios siempre son bienvenidos!',
  },

  // Pared central · vídeo de YouTube
  video: {
    youtubeId: 'J17PyQo4n-s',          // solo el ID: de https://youtu.be/AbCdEfGh123 → 'AbCdEfGh123'
    titulo: '¡Bienvenida a mi página web!',
    descripcion: '',
  },

  // Pared central · reseñas en post-its que escriben los visitantes
  resenas: {
    // Dirección de tu «aplicación web» de Google Apps Script (los pasos están en Notion → «pendiente web»).
    // Mientras esté vacía, la pared muestra el formulario pero no envía nada.
    url: 'https://script.google.com/macros/s/AKfycbzAC5f6GtK4v1iymbPzuRQyRtFG7Duc4cCLXNDpRH7mzXStWAwCE5Ng8TuE-qZJ_atr/exec',
    // Notas fijas opcionales (por ejemplo, de gente con la que has trabajado). color: amarillo, rosa, verde, azul o naranja
    fijas: [
      // { texto: 'Trabajar con Beca es…', nombre: 'Lucía', color: 'rosa' },
    ],
  },

  // ---------------- SALA II · cuadros «qui sóc» ----------------
  sala2: {
    // Texto escrito en la pared izquierda (deja una línea en blanco entre párrafos; *así* va en cursiva)
    textoPared: '*Qui sóc* nace de una pregunta que me acompaña desde siempre: ¿quién soy, más allá de mis hobbies? Es mi autodescubrimiento hecho pintura, y por eso nunca estará acabada: cada día me conozco un poco más.',
  },

  // La interrogación del final de la pared lleva a tu último reel: pega aquí el enlace.
  // (Mientras esté vacío, lleva a los reels de @becabequitas.)
  reel: 'https://www.instagram.com/reel/DhTYeU7RgM2/',

  // Cuenta atrás debajo de la interrogación: día y hora en que acaba (hora de España)
  estreno: '2027-01-13T00:00:00+01:00',

  // Pared central · 4 cuadros (añade más líneas cuando tengas más). historia: lo que cuenta la guía al ampliarlo
  cuadros: [
    // formato: proporción del lienzo (ancho / alto), para que el marco se ajuste sin recortarlo
    // medidas: ancho × alto en cm (cuando estén, se ajusta el formato a ellas)
    // descripcion: el texto de Beca, en la cartela · disponible: true = el original se vende (al pincharlo va a la cesta), 'pronto' = aún no se vende pero se anuncia con su precio, false = no
    // precio: del original, en euros (vacío = «precio a consultar»)
    { titulo: '¿Quién soy?', anio: '2024', tecnica: 'Óleo sobre lienzo', medidas: '', img: 'assets/img/cuadros/qui-soc-1.jpg', formato: '50 / 70', disponible: 'pronto', precio: 150,
      descripcion: 'La primera obra de mi autodescubrimiento: la autopercepción.' },
    { titulo: 'La ducha', anio: '2025', tecnica: 'Óleo sobre lienzo', medidas: '', img: 'assets/img/cuadros/qui-soc-2.jpg', formato: '74 / 100', disponible: 'pronto', precio: 200,
      descripcion: 'La segunda obra de esta serie es mi sitio de reflexión y de calma. Cuando tengo un mal momento, recurro a una ducha larga con la canción «Sofia», de Clairo.' },
    { titulo: 'Efervescencia', anio: '2026', tecnica: 'Acrílico, óleo y pastel al óleo sobre lienzo', medidas: '', img: 'assets/img/cuadros/qui-soc-3.jpg', formato: '38 / 46', disponible: 'pronto', precio: 100,
      descripcion: 'Una noche pensé en una idea para una obra y, en ese momento, sentí por mi cuerpo como si un río me inundase por dentro y, a la vez, como si fuera una aspirina en un vaso de agua. Supe que necesitaba plasmarlo, reflejar lo que estaba sintiendo.' },
    { titulo: 'Unión social', anio: '2026', tecnica: 'Acrílico y posca sobre lienzo', medidas: '', img: 'assets/img/cuadros/qui-soc-4.jpg', formato: '81 / 65', disponible: false,
      descripcion: 'El título de esta obra surgió de una de mis pasiones y de una necesidad de la sociedad. Me encanta hablar, y la sociedad ahora lo necesita más que nunca. Estamos en una época en la que cada vez hay más distancia entre nosotros, y cada vez es más importante que hablemos.' },
  ],

  // ---------------- SALA III · cerámica ----------------
  // modelo: archivo 3D .glb de la pieza, p. ej. 'assets/ceramica/pieza-1.glb'
  // Mueble bajo: 2 piezas
  ceramica: [
    { titulo: 'Sorbos de La Mancha', anio: '2026', tecnica: 'Barro rojo y barro blanco de baja temperatura, hecho con churros y planchas', modelo: 'assets/ceramica/sorbos-de-la-mancha.glb', recorte: 'assets/img/ceramica/sorbos-de-la-mancha-recorte.webp', historia: 'Quería hacer una obra que reflejase mis raíces. Soy de Ciudad Real y es muy típico el botijo (aunque este instrumento es de varios sitios de España). No se me ocurría mejor pieza que esta para reflejarlo.' },
    { titulo: 'Use me as you want', anio: '2026', tecnica: 'Barro blanco y esmaltes de colores, hecho con pellizco', vista: 60, bajar: 25, modelo: 'assets/ceramica/use-me-as-you-want.glb', recorte: 'assets/img/ceramica/use-me-as-you-want-recorte.webp', historia: 'Es una pieza experimental y con muchos usos posibles, de ahí el nombre. La idea original era hacer una vela.' },
  ],
  // Mueble alto: 1 pieza
  estanteria: { titulo: 'El Pastillero', anio: '2026', tecnica: 'Barro blanco y engobes aguados, hecho con pellizco', vista: 48, radio: '118%', modelo: 'assets/ceramica/el-pastillero.glb', recorte: 'assets/img/ceramica/el-pastillero-recorte.webp', historia: 'Es la primera pieza de la colección «Nostalgia // No te sulfures». Tristemente no es la definitiva, ya que se rompió, pero me parece importante que tenga un espacio en nuestra galería, ya que, para mí, es la colección más importante.' },

  // ---------------- TIENDA DEL MUSEO ----------------
  tienda: {
    // Láminas: al pincharlas se elige el tamaño; cada tamaño con su precio (euros)
    tamanosLaminas: [
      { id: 'a5', nombre: 'A5', medidas: '14,8 × 21 cm', precio: 20 },
      { id: 'a4', nombre: 'A4', medidas: '21 × 29,7 cm', precio: 25 },
    ],
    // Cada producto: titulo, precio (en euros, número; vacío = «precio a consultar») e img (foto).
    // Si un producto no tiene foto, usa la del cuadro con el mismo número de la Sala II.
    // Se añaden al carrito pinchándolos de cerca; los pedidos llegan a la hoja de las notas (pestaña «Pedidos»).

    // Expositor giratorio: láminas de «qui sóc», una por cuadro
    laminas: [
      { titulo: '', precio: '', img: '' },
      { titulo: '', precio: '', img: '' },
      { titulo: '', precio: '', img: '' },
      { titulo: '', precio: '', img: '' },
    ],
    // Mueble alto: hueco para 3 piezas de cerámica a la venta, de izquierda a derecha. Mientras no tengan título, el mueble se ve vacío.
    // Con título salen en el mueble; con precio, además, se pueden comprar. modelo: archivo .glb · recorte: foto sin fondo
    ceramica: [
      { titulo: '', precio: '', medidas: '', modelo: '', recorte: '', img: '' },
      { titulo: '', precio: '', medidas: '', modelo: '', recorte: '', img: '' },
      { titulo: '', precio: '', medidas: '', modelo: '', recorte: '', img: '' },
    ],
  },

  // ---------------- TIENDA · contacto (en el mostrador de la tienda) ----------------
  contacto: {
    email: 'soybecabequitas@gmail.com',   // (de la tarjeta de visita)
    instagram: '@becabequitas',            // @usuario o https://www.instagram.com/usuario
    web: 'https://becabequitas.com',
    disponibilidad: 'Mis chats siempre están abiertos ante cualquier idea loca',     // p. ej. 'Acepto encargos y colaboraciones'
  },

  // Redes sociales: salen en la hoja azul del buzón rojo (portada → Redes; la página becabequitas.com/links se cambia aparte, en links/index.html)
  // y en la hoja de papel al pinchar @becabequitas en la tarjeta (portada → Contacto).
  // Solo aparecen las que tienen enlace.
  redes: [
    { nombre: 'Instagram', url: 'https://www.instagram.com/becabequitas' },
    { nombre: 'TikTok', url: 'https://www.tiktok.com/@becabequitas' },
    { nombre: 'YouTube', url: 'https://www.youtube.com/@becabequitas' },
    { nombre: 'Substack', url: 'https://substack.com/@becabequitas' },
  ],

  // Láminas del cuaderno (portada → Obras). zona: contorno de cada dibujo en la lámina, en % (no tocar).
  // Las de «qui sóc» enseñan el cuadro con el mismo número de la lista «cuadros».
  cuaderno: {
    quiSoc: { img: 'assets/img/papel/obras-qui-soc.webp', zonas: ['15.3,10.1 33.1,11.1 35.3,54.4 17.6,54.3', '42.6,18.5 59.6,18.6 60.4,54.0 43.4,55.4', '69.8,29.4 81.7,28.9 81.7,52.5 69.9,52.7', '21.3,62.5 52.3,61.7 52.6,87.3 21.9,88.9'] },
    ceramica: { img: 'assets/img/papel/obras-ceramica.webp', zonas: ['10.9,7.4 26.6,6.2 25.9,45.7 11.4,46.3', '35.4,20.7 55.8,19.4 55.6,39.6 35.5,40.5', '63.2,18.6 95.3,16.7 93.6,59.5 62.5,60.3'] },
  },
  // Piezas de cerámica de esa lámina. foto: la foto real (mientras esté vacía, se ve la ilustración)
  piezas: [
    { titulo: 'Sorbos de La Mancha', medidas: '', tecnica: 'Barro rojo y barro blanco de baja temperatura, hecho con churros y planchas', foto: 'assets/img/ceramica/sorbos-de-la-mancha.webp', dibujo: 'assets/img/papel/ceramica-1.webp' },
    { titulo: 'Use me as you want', medidas: '', tecnica: 'Barro blanco y esmaltes de colores, hecho con pellizco', foto: 'assets/img/ceramica/use-me-as-you-want.webp', dibujo: 'assets/img/papel/ceramica-2.webp' },
    { titulo: 'El Pastillero', medidas: '', tecnica: 'Barro blanco y engobes aguados, hecho con pellizco', foto: 'assets/img/ceramica/el-pastillero.webp', dibujo: 'assets/img/papel/ceramica-3.webp' },
  ],

  // ---------------- TARJETA DE VISITA ----------------
  // La reparte Beks. Imágenes del anverso y el reverso, p. ej. 'assets/img/tarjeta-anverso.jpg'
  tarjeta: { anverso: 'assets/img/tarjeta-anverso.jpg', reverso: 'assets/img/tarjeta-reverso.jpg' },

  // Pegatina: está en la mesita de madera de cada sala; se puede ver de cerca y guardar
  pegatina: 'assets/img/pegatina.jpg',

  // ---------------- GUÍA DEL MUSEO ----------------
  // Cada diálogo es una lista de frases: cada frase es un bocadillo.
  // Fachada (portada): decoración de temporada. 'auto' = según la fecha (Navidad del 1 de diciembre al 6 de enero);
  // también 'navidad' o 'ninguna' para forzarla. El día y la noche van solos, con la hora de España.
  fachada: { temporada: 'auto' },

  // Regalos de Beks en días especiales, nada más entrar en la web. Las fechas están en calendario.js
  regalos: {
    sanjordi: { imagen: 'assets/img/rosa-sant-jordi.webp', archivo: 'rosa-de-beks.png', titulo: 'Una rosa roja de parte de Beks', saluda: ['¡Feliz Sant Jordi! Toma, esta rosa es para ti.'], texto: 'Una rosa roja, para ti.', boton: '¡Gracias, Beks!' },
    // 25 de abril, cumpleaños de Beca: falta decidir el regalo. Cuando haya imagen, Beks lo da solo; mientras, felicita con su gorrito.
    cumple: { imagen: '', archivo: 'regalo-de-beks.png', titulo: 'Un regalo de cumpleaños de Beks', saluda: ['¡Hoy es el cumple de Beca! ¡Pasa, que estamos de fiesta!'], texto: '', boton: '¡Gracias, Beks!' },
  },

  guia: {
    // en la fachada, la primera vez que se entra
    fachada: ['¡Hola! Soy Beks. Esta es la casa de Beca.', 'Las ventanas con luz se pueden abrir: el museo está en la puerta; y más arriba, el contacto, las obras, la tienda y, en el tejado, un post-it para dejar tu opinión.', 'Y en el buzón rojo de la acera están las redes de Beca.', 'En las demás ventanas vive gente. ¡Fíjate bien, que a veces se asoman!'],
    nombre: 'Beks',
    // al pinchar a Beks cuando no está hablando
    hola: 'Soy Beks. Pincha una pared o un cuadro y te lo cuento.',
    sala1: [
      '¡Hola! Soy Beks, la guía de este museo. Bienvenido a la Sala I.',
      'Aquí Beca cuelga lo que no cabe en un currículum: quién es y qué le gusta.',
      'A la izquierda, unas palabras de Beca. Al fondo, un vídeo y las notas de quienes han pasado por aquí. Y por la derecha se entra en la Sala II.',
      'Mueve el ratón (o desliza el dedo, en el móvil) para mirar alrededor, y pincha una pared para acercarte.',
    ],
    sala1Vuelta: '¿Qué pared quieres ver ahora?',
    sala2: [
      'Bienvenido a la Sala II: «qui sóc».',
      'A la izquierda, unas palabras suyas escritas en la pared. Al fondo, cuatro de sus cuadros… y una interrogación. Y por la derecha se pasa a la Sala III, la de la cerámica.',
    ],
    sala2Vuelta: '¿Seguimos? Pincha otra pared.',
    sala4: [
      'Esta es la Sala III, la de la cerámica.',
      'Al fondo hay dos muebles de madera: dos piezas sobre el bajo y una más en el alto.',
      'Por la derecha se llega a la tienda.',
    ],
    sala4Vuelta: '¿Volvemos a mirar la cerámica?',
    sala5: [
      '¡Bienvenido a la tienda del museo! Ya estoy en mi puesto.',
      'Al fondo tienes un mueble que pronto tendrá piezas de cerámica y, a su lado, las láminas de «qui sóc», en A5 y en A4.',
      '¿Quieres hablar con Beca? Pásate por el mostrador y te doy su contacto. Y si me pinchas, te llevas una tarjeta.',
    ],
    sala5Vuelta: '¿Te atiendo? Pincha en mí y te doy una tarjeta.',
    mandil: '¡Un segundito, que me pongo el mandil!',
    cestaAnadido: '¡Buena elección! Ya está en tu cesta.',
    pedidoGracias: '¡Pedido hecho! Muchas gracias. Beca se pone con él enseguida.',
    paredes: {
      izquierda: 'En esta pared, unas palabras de Beca. Acércate a leerlas.',
      centro: '¡No seas tímida, deja un post-it al final de tu visita!',
      texto: 'En esta pared, unas palabras de Beca. Acércate a leerlas.',
      cuadros: 'Esto es «qui sóc»: cuatro de sus cuadros. Amplía uno y lee lo que cuenta Beca de él.',
      reel: '¿Qué será? Se sabrá el 13 de enero. Mientras tanto, pincha y te llevo al último reel de Beca.',
      sala: 'Por ahí se vuelve a la Sala I.',
      sala2: 'Por ahí se va a la Sala II, «qui sóc».',
      sala4: 'Por esa abertura se llega a la Sala III, la de la cerámica.',
      sala5: 'Por esa abertura se llega a la tienda del museo.',
      ceramica: 'Tres piezas de cerámica en dos muebles. Acércate y gíralas con el dedo o el ratón.',
      mesita: '¡Mira la mesita! Hay pegatinas de Beca. Pincha para verlas de cerca y llevarte una.',
      banco: '¿Te sientas un rato? Pincha en el banco y mira la pared con calma.',
      contacto: '¿Te ha gustado la visita? Aquí tienes cómo hablar con Beca.',
      laminas: 'Láminas de «qui sóc», sus cuadros en formato ilustración, en A5 o A4. Pincha la que quieras, elige el tamaño y la meto en tu cesta.',
      piezas: 'Este mueble espera las próximas piezas de cerámica de Beca. ¡Vuelve pronto!',
      notas: '¿Te ha gustado la visita? Déjale un post-it a Beca antes de irte.',
      tarjeta: '¿Hablamos? En la tarjeta puedes pinchar el email y el Instagram de Beca.',
      beks: '¿Te atiendo? Pincha en mí y te doy una tarjeta.',
      cesta: 'Tu cesta. Cuando lo tengas todo, pulsa «Tramitar el pedido».',
    },
    // al empezar la visita (en la sala por la que se entre)
    avisoTarjetas: 'Tengo tarjetas de visita, no dudes en pedírmelas.',
    sentada: 'Ponte cómoda… mueve el ratón para mirar a tu aire. Cuando quieras, te levantas.',
    resenaGracias: '¡Qué bonito! Gracias por dejarle una nota a Beca.',
    pegatina: 'Una pegatina para ti. Guárdatela, que la vas a querer pegar en todas partes.',
    tarjeta: '¡Toma! Una tarjeta de visita de Beca. Dale la vuelta, que tiene dos caras.',
    // si se pide más de una
    tarjetaOtra: 'Jiji, es muy fácil perderlas, toma otra para que no te olvides de Beca.',
    sinHistoria: 'De esta obra aún no me han contado la historia… vuelve pronto.',
    // al ampliar un cuadro de «qui sóc» ({t} = título)
    cuadroDisponible: 'Aquí tienes lo que cuenta Beca de «{t}». El original está disponible: si te enamora, escríbele.',
    cuadroPronto: 'Aquí tienes lo que cuenta Beca de «{t}». El original todavía no está a la venta, pero lo estará pronto. Mientras tanto, puedes llevártelo en lámina en la tienda del museo.',
    cuadroNoDisponible: 'Aquí tienes lo que cuenta Beca de «{t}». El original no está a la venta, pero puedes llevártelo en lámina en la tienda del museo.',
  },
};
