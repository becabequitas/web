/* ==========================================================
   CONTENIDO DEL MUSEO — rellena aquí, se usa en todas las rutas.
   Lo que dejes vacío ('') se muestra como "Por rellenar".
   Las imágenes van relativas a la raíz del sitio, p. ej. 'assets/img/foto-1.jpg'.
   ========================================================== */
window.CONTENIDO = {

  // Pared izquierda · vídeo de YouTube
  video: {
    youtubeId: '',          // solo el ID: de https://youtu.be/AbCdEfGh123 → 'AbCdEfGh123'
    titulo: '',
    descripcion: '',
  },

  // Pared izquierda · reseñas en post-its que escriben los visitantes
  resenas: {
    // Dirección de tu «aplicación web» de Google Apps Script (los pasos están en Notion → «pendiente web»).
    // Mientras esté vacía, la pared muestra el formulario pero no envía nada.
    url: 'https://script.google.com/macros/s/AKfycbzAC5f6GtK4v1iymbPzuRQyRtFG7Duc4cCLXNDpRH7mzXStWAwCE5Ng8TuE-qZJ_atr/exec',
    // Notas fijas opcionales (por ejemplo, de gente con la que has trabajado). color: amarillo, rosa, verde, azul o naranja
    fijas: [
      // { texto: 'Trabajar con Beca es…', nombre: 'Lucía', color: 'rosa' },
    ],
  },

  // Pared central · 5 cosas favoritas
  // historia: lo que cuenta la guía al ampliar el cuadro (un texto, o una lista de frases para varios bocadillos)
  favoritos: [
    // formato: proporción de la foto (ancho / alto), para que el marco dorado se ajuste sin recortarla
    // historia: lo que cuenta Beks al ampliar la foto
    { titulo: 'Mezcla de barros', categoria: '', texto: '', img: 'assets/img/favoritos/favorito-1.jpg', formato: '960 / 1200',
      historia: 'Beca me contó que, desde que empezó con la cerámica, lo que más le gusta, aparte de jugar con los esmaltes, es mezclar barros. Las distintas texturas le resultan apasionantes, y el resultado siempre es diferente.' },
    { titulo: 'Mi hogar', categoria: '', texto: '', img: 'assets/img/favoritos/favorito-2.jpg', formato: '1400 / 1084',
      historia: 'El hogar de Beca siempre estará donde esté el mar: le tranquiliza de una manera sobrenatural. Eso y recoger conchas (solo para observarlas; luego las devuelve a la arena).' },
    { titulo: 'Lirios blancos', categoria: '', texto: '', img: 'assets/img/favoritos/favorito-3.jpg', formato: '736 / 1308',
      historia: 'Uno de los puntos fuertes de Beca es su indecisión: ahora mismo los lirios blancos son sus favoritos, pero puede que, si le preguntas dentro de cinco minutos, te diga los tulipanes rosas o las peonías rosas.' },
    // playlist: en vez de cuadro, un disco de vinilo colgado en la pared; al pincharlo se abre en Spotify
    { titulo: 'Mi playlist para todo', categoria: 'Playlist', texto: 'Beca la escucha en bucle para absolutamente todo. Si quieres conocerla de verdad, escucha su música: ¡seguro que te encanta!',
      playlist: 'https://open.spotify.com/playlist/0w56nI58lFHZuXQdgrYxi5', historia: '' },
    { titulo: '', categoria: '', texto: '', img: '', historia: '' },
  ],

  // Pasillo · 5 fotografías, sin cartela (formato: proporción de la foto, ancho / alto, para que el marco no la recorte)
  pasillo: [
    { img: 'assets/img/pasillo/pasillo-1.jpg', formato: '1050 / 1400' },
    { img: 'assets/img/pasillo/pasillo-2.jpg', formato: '1400 / 1329' },
    { img: 'assets/img/pasillo/pasillo-3.jpg', formato: '1050 / 1400' },
    { img: 'assets/img/pasillo/pasillo-4.jpg', formato: '787 / 1400' },
    { img: 'assets/img/pasillo/pasillo-5.jpg', formato: '1400 / 1400' },
  ],

  // ---------------- SALA II · cuadros «qui sóc» ----------------
  sala2: {
    // Texto escrito en la pared izquierda (deja una línea en blanco entre párrafos; *así* va en cursiva)
    textoPared: '*Qui sóc* nace de una pregunta que me acompaña desde siempre: ¿quién soy, más allá de mis hobbies? Es mi autodescubrimiento hecho pintura, y por eso nunca estará acabada: cada día me conozco un poco más.',
  },

  // Pared central · 4 cuadros (añade más líneas cuando tengas más). historia: lo que cuenta la guía al ampliarlo
  cuadros: [
    // formato: proporción del lienzo (ancho / alto), para que el marco se ajuste sin recortarlo
    // medidas: ancho × alto en cm (cuando estén, se ajusta el formato a ellas)
    // descripcion: el texto de Beca, en la cartela · disponible: true = el original se vende (al pincharlo va a la cesta), false = no
    // precio: del original, en euros (vacío = «precio a consultar»)
    { titulo: '¿Quién soy?', anio: '2024', tecnica: 'Óleo sobre lienzo', medidas: '', img: 'assets/img/cuadros/qui-soc-1.jpg', formato: '50 / 70', disponible: true, precio: '',
      descripcion: 'La primera obra de mi autodescubrimiento: la autopercepción.' },
    { titulo: 'La ducha', anio: '2025', tecnica: 'Óleo sobre lienzo', medidas: '', img: 'assets/img/cuadros/qui-soc-2.jpg', formato: '74 / 100', disponible: true, precio: '',
      descripcion: 'La segunda obra de esta serie es mi sitio de reflexión y de calma. Cuando tengo un mal momento, recurro a una ducha larga con la canción «Sofia», de Clairo.' },
    { titulo: 'Efervescencia', anio: '2026', tecnica: 'Acrílico, óleo y pastel al óleo sobre lienzo', medidas: '', img: 'assets/img/cuadros/qui-soc-3.jpg', formato: '38 / 46', disponible: true, precio: '',
      descripcion: 'Una noche pensé en una idea para una obra y, en ese momento, sentí por mi cuerpo como si un río me inundase por dentro y, a la vez, como si fuera una aspirina en un vaso de agua. Supe que necesitaba plasmarlo, reflejar lo que estaba sintiendo.' },
    { titulo: 'Unión social', anio: '2026', tecnica: 'Acrílico y posca sobre lienzo', medidas: '', img: 'assets/img/cuadros/qui-soc-4.jpg', formato: '81 / 65', disponible: false,
      descripcion: 'El título de esta obra surgió de una de mis pasiones y de una necesidad de la sociedad. Me encanta hablar, y la sociedad ahora lo necesita más que nunca. Estamos en una época en la que cada vez hay más distancia entre nosotros, y cada vez es más importante que hablemos.' },
  ],

  // ---------------- SALA III · cuadros «nostalgia // no te sulfures» ----------------
  // enObras: true → la pared central sale con cintas de obra y el grafiti; false → se cuelgan los cuadros de abajo
  sala3: {
    // texto escrito en la pared de detrás, encima del aparador (como el de la Sala II). Párrafos: línea en blanco
    textoPared: '',
    enObras: true,
    grafiti: ['Beca está trabajando en estas obras,', 'dale un respiro', 'y vuelve más tarde.'],
    // Aparador de madera en la pared de detrás: hueco a la derecha para una pieza de cerámica en 3D (.glb)
    aparador: { titulo: '', anio: '', tecnica: '', modelo: '', historia: '' },
  },
  // Pared central · 8 cuadros (mismos campos que los de la Sala II)
  nostalgia: [
    { titulo: '', anio: '', tecnica: '', medidas: '', img: '', historia: '' },
    { titulo: '', anio: '', tecnica: '', medidas: '', img: '', historia: '' },
    { titulo: '', anio: '', tecnica: '', medidas: '', img: '', historia: '' },
    { titulo: '', anio: '', tecnica: '', medidas: '', img: '', historia: '' },
    { titulo: '', anio: '', tecnica: '', medidas: '', img: '', historia: '' },
    { titulo: '', anio: '', tecnica: '', medidas: '', img: '', historia: '' },
    { titulo: '', anio: '', tecnica: '', medidas: '', img: '', historia: '' },
    { titulo: '', anio: '', tecnica: '', medidas: '', img: '', historia: '' },
  ],

  // ---------------- SALA IV · cerámica ----------------
  // modelo: archivo 3D .glb de la pieza, p. ej. 'assets/ceramica/pieza-1.glb'
  ceramica: [
    { titulo: '', anio: '', tecnica: '', modelo: '', historia: '' },
    { titulo: '', anio: '', tecnica: '', modelo: '', historia: '' },
  ],

  // Pared izquierda · estantería: 12 huecos (4 baldas × 3), de arriba abajo y de izquierda a derecha
  estanteria: Array.from({ length: 12 }, () => ({ titulo: '', anio: '', tecnica: '', modelo: '', historia: '' })),

  // ---------------- SALA V · tienda del museo ----------------
  tienda: {
    // Láminas: al pincharlas se elige el tamaño; cada tamaño con su precio (euros)
    tamanosLaminas: [
      { id: 'a5', nombre: 'A5', medidas: '14,8 × 21 cm', precio: 20 },
      { id: 'a4', nombre: 'A4', medidas: '21 × 29,7 cm', precio: 25 },
    ],
    // Cada producto: titulo, precio (en euros, número; vacío = «precio a consultar») e img (foto).
    // Si un producto no tiene foto, usa la del cuadro con el mismo número (Sala II para las láminas, Sala III para los prints).
    // Se añaden al carrito pinchándolos de cerca; los pedidos llegan a la hoja de las notas (pestaña «Pedidos»).

    // EXPOSITOR 1 (giratorio, pared central a la izquierda): láminas de «qui sóc», una por cuadro
    laminas: [
      { titulo: '', precio: '', img: '' },
      { titulo: '', precio: '', img: '' },
      { titulo: '', precio: '', img: '' },
      { titulo: '', precio: '', img: '' },
    ],
    // EXPOSITOR 3 (escalones de bloques, pared central a la derecha): 5 piezas de cerámica
    // modelo: archivo .glb en assets/ceramica/ (mientras esté vacío, se ve el hueco)
    ceramica: [
      { titulo: '', precio: '', modelo: '' },
      { titulo: '', precio: '', modelo: '' },
      { titulo: '', precio: '', modelo: '' },
      { titulo: '', precio: '', modelo: '' },
      { titulo: '', precio: '', modelo: '' },
    ],
    // EXPOSITOR 2 × 3 (pared de detrás): prints de «nostalgia // no te sulfures», uno por cuadro
    prints: Array.from({ length: 8 }, () => ({ titulo: '', precio: '', img: '' })),
  },

  // ---------------- SALA V · contacto (en el mostrador de la tienda) ----------------
  contacto: {
    email: 'soybecabequitas@gmail.com',   // (de la tarjeta de visita)
    instagram: '@becabequitas',            // @usuario o https://www.instagram.com/usuario
    web: 'https://becabequitas.com',
    disponibilidad: '',     // p. ej. 'Acepto encargos y colaboraciones'
  },

  // Redes sociales: salen en la hoja de papel al pinchar @becabequitas en la tarjeta (portada → Contacto).
  // Solo aparecen las que tienen enlace.
  redes: [
    { nombre: 'Instagram', url: 'https://www.instagram.com/becabequitas' },
    { nombre: 'TikTok', url: '' },
  ],

  // Láminas del cuaderno (portada → Obras). zona: contorno de cada dibujo en la lámina, en % (no tocar).
  // Las de «qui sóc» enseñan el cuadro con el mismo número de la lista «cuadros».
  cuaderno: {
    quiSoc: { img: 'assets/img/papel/obras-qui-soc.webp', zonas: ['15.3,10.1 33.1,11.1 35.3,54.4 17.6,54.3', '42.6,18.5 59.6,18.6 60.4,54.0 43.4,55.4', '69.8,29.4 81.7,28.9 81.7,52.5 69.9,52.7', '21.3,62.5 52.3,61.7 52.6,87.3 21.9,88.9'] },
    ceramica: { img: 'assets/img/papel/obras-ceramica.webp', zonas: ['10.9,7.4 26.6,6.2 25.9,45.7 11.4,46.3', '35.4,20.7 55.8,19.4 55.6,39.6 35.5,40.5', '63.2,18.6 95.3,16.7 93.6,59.5 62.5,60.3'] },
  },
  // Piezas de cerámica de esa lámina. foto: la foto real (mientras esté vacía, se ve la ilustración)
  piezas: [
    { titulo: '', medidas: '', tecnica: 'Cerámica', foto: '', dibujo: 'assets/img/papel/ceramica-1.webp' },
    { titulo: '', medidas: '', tecnica: 'Cerámica', foto: '', dibujo: 'assets/img/papel/ceramica-2.webp' },
    { titulo: 'El Pastillero', medidas: '', tecnica: 'Cerámica', foto: '', dibujo: 'assets/img/papel/ceramica-3.webp' },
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

  guia: {
    // en la fachada, la primera vez que se entra
    fachada: ['¡Hola! Soy Beks. Esta es la casa de Beca.', 'Las ventanas con luz se pueden abrir: el museo está en la puerta; y más arriba, el contacto, las obras, la tienda y, en el tejado, un post-it para dejar tu opinión.', 'En las demás vive gente. ¡Fíjate bien, que a veces se asoman!'],
    nombre: 'Beks',
    // al pinchar a Beks cuando no está hablando
    hola: 'Soy Beks. Pincha una pared o un cuadro y te lo cuento.',
    sala1: [
      '¡Hola! Soy Beks, la guía de este museo. Bienvenido a la Sala I.',
      'Aquí Beca cuelga lo que no cabe en un currículum: quién es y qué le gusta.',
      'A la izquierda, un vídeo y lo que dicen de ella. Al fondo, cinco favoritos. A la derecha, el pasillo de fotografías.',
      'Lleva el ratón hacia un lado (o desliza el dedo, en el móvil) para girar y mirar alrededor, y pincha una pared para acercarte.',
    ],
    sala1Vuelta: '¿Qué pared quieres ver ahora?',
    sala2: [
      'Bienvenido a la Sala II: «qui sóc».',
      'A la izquierda, unas palabras suyas escritas en la pared. Al fondo, cuatro de sus cuadros. Y por la derecha se pasa a la Sala III.',
    ],
    sala2Vuelta: '¿Seguimos? Pincha otra pared.',
    sala3: [
      'Pss, date la vuelta, hay más detrás de ti.',
      'Esta es la Sala III: «nostalgia // no te sulfures».',
      // (sala en obras: cuando cuelgues los cuadros, cambia esta frase y la de paredes.nostalgia)
      'Uy… esta sala está en obras: Beca sigue trabajando en estos cuadros.',
      'En la pared de detrás hay un texto de Beca y un aparador con una cala blanca. Por la izquierda se vuelve a la Sala II y por la derecha se llega a la Sala IV.',
    ],
    sala3Vuelta: '¿Seguimos? Pincha otra pared.',
    sala4: [
      'Esta es la Sala IV, la de la cerámica.',
      'Sobre ese mueble de madera antiguo descansan dos de sus piezas, y a la izquierda tienes la estantería con doce más.',
      'Por la derecha se llega a la Sala V.',
    ],
    sala4Vuelta: '¿Volvemos a mirar la cerámica?',
    sala5: [
      '¡Bienvenido a la tienda del museo! Ya estoy en mi puesto.',
      'Al fondo tienes las láminas de «qui sóc» y su cerámica, y detrás de ti, los prints de «nostalgia // no te sulfures».',
      '¿Quieres hablar con Beca? Pásate por el mostrador y te doy su contacto. Y si me pinchas, te llevas una tarjeta.',
    ],
    sala5Vuelta: '¿Te atiendo? Pincha en mí y te doy una tarjeta.',
    mandil: '¡Un segundito, que me pongo el mandil!',
    cestaAnadido: '¡Buena elección! Ya está en tu cesta.',
    pedidoGracias: '¡Pedido hecho! Muchas gracias. Beca se pone con él enseguida.',
    paredes: {
      izquierda: '¡No seas tímida, deja un post-it al final de tu visita!',
      centro: 'Estos son sus cinco favoritos. Pincha cualquier cuadro para ampliarlo y te cuento su historia.',
      playlist: 'Esta playlist Beca la escucha en bucle para absolutamente todo. Si quieres conocerla de verdad, escucha su música: ¡seguro que te encanta! Pincha el disco y te la pongo en Spotify.',
      pasillo: 'Por esa entrada se va al pasillo de fotografías, el que une la Sala I y la Sala II.',
      texto: 'En esta pared, unas palabras de Beca. Acércate a leerlas.',
      cuadros: 'Esto es «qui sóc»: cuatro de sus cuadros. Amplía uno y lee lo que cuenta Beca de él.',
      nostalgia: 'Shhh… Beca está trabajando en estas obras. Dale un respiro y vuelve más tarde.',
      sala2: 'Por ahí se vuelve a la Sala II, «qui sóc».',
      sala3: 'Por esa abertura se llega a la Sala III, «nostalgia // no te sulfures».',
      sala4: 'Por esa abertura se llega a la Sala IV, la de la cerámica.',
      sala5: 'Por esa abertura se llega a la Sala V: la tienda del museo.',
      ceramica: 'Encima del mueble, sus dos piezas de cerámica. Acércate y gíralas con el dedo o el ratón.',
      aparador: 'Unas palabras de Beca en la pared y, debajo, un aparador con una cala blanca. El hueco de la derecha espera una pieza suya.',
      mesita: '¡Mira la mesita! Hay pegatinas de Beca. Pincha para verlas de cerca y llevarte una.',
      banco: '¿Te sientas un rato? Pincha en el banco y mira la pared con calma.',
      estanteria: 'En esta estantería caben doce piezas, tres por balda. Pincha y te las enseño de cerca.',
      contacto: '¿Te ha gustado la visita? Aquí tienes cómo hablar con Beca.',
      laminas: 'Láminas de «qui sóc», sus cuadros en formato ilustración, en A5 o A4. Pincha la que quieras, elige el tamaño y la meto en tu cesta.',
      piezas: 'Cinco piezas de cerámica de Beca. Pincha una para apartarla en tu cesta.',
      prints: 'Prints de «nostalgia // no te sulfures». Pincha uno y va directo a tu cesta.',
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
    cuadroNoDisponible: 'Aquí tienes lo que cuenta Beca de «{t}». El original no está a la venta, pero puedes llevártelo en lámina en la tienda de la Sala V.',
  },
};
