/* Calendario de la casa: qué día es en España y qué decoración toca.
   Lo usan la portada (fachada.js) y Beks (guia.js). Para cambiar una fecha, solo hay que tocar aquí.
   Para probar: becabequitas.com/?temporada=otono&momento=noche */
(function () {
  const q = new URLSearchParams(location.search), C = window.CONTENIDO || {};
  const TODAS = ['invierno', 'navidad', 'nochevieja', 'reyes', 'sanvalentin', 'primavera', 'sanjordi', 'cumple', 'verano', 'otono'];
  const ahora = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    return { mes: +p.month, dia: +p.day, h: +p.hour + +p.minute / 60 };
  };
  // fechas en formato mes·día: 1231 = 31 de diciembre
  function segunFecha(t) {
    const d = t.mes * 100 + t.dia;
    if (d === 1231 || (d === 101 && t.h < 6)) return 'nochevieja';     // la fiesta sigue hasta las 6 de la mañana
    if (d === 105) return 'reyes';
    if (d >= 1201 || d <= 108) return 'navidad';
    if (d === 214) return 'sanvalentin';
    if (d === 423) return 'sanjordi';
    if (d === 425) return 'cumple';
    if (d >= 315 && d <= 530) return 'primavera';
    if (d >= 531 && d <= 831) return 'verano';
    if (d >= 901 && d <= 1114) return 'otono';
    return 'invierno';
  }
  const forzada = () => { const f = (window.PRUEBA || {}).temporada || q.get('temporada') || (C.fachada || {}).temporada; return f === 'normal' ? 'invierno' : TODAS.includes(f) ? f : ''; };
  const temporada = t => forzada() || segunFecha(t || ahora());
  // Papá Noel se despide el 4 de enero
  const papaNoel = t => { t = t || ahora(); const tp = temporada(t); return tp === 'nochevieja' || (tp === 'navidad' && (!!forzada() || !(t.mes === 1 && t.dia >= 5))); };
  window.Calendario = { ahora, segunFecha, temporada, papaNoel, forzada, TODAS };
})();
