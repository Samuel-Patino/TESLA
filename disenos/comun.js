"use strict";
// Piezas compartidas por los 5 prototipos: módulos, reloj, pantalla completa, selector y JARVIS.
const MODULOS = [
  { id: 'velocidad', nombre: 'Velocímetro', desc: 'HUD y sonido de motor', href: '../velocidad.html',
    trazo: '<path d="M12 14l4-5"/><path d="M3.5 18a9 9 0 1 1 17 0"/><circle cx="12" cy="14" r="1.6" fill="currentColor"/>' },
  { id: 'waze', nombre: 'Waze', desc: 'Radares y navegación', href: '../waze.html',
    trazo: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.6" r="2.4"/>' },
  { id: 'compartir', nombre: 'Compartir Pantalla', desc: 'Tu celular en el carro', href: '../compartir.html',
    trazo: '<rect x="6" y="2" width="12" height="20" rx="2.4"/><path d="M11 18.5h2"/>' },
  { id: 'whatsapp', nombre: 'WhatsApp', desc: 'Mensajería web', href: 'https://web.whatsapp.com/', externo: true,
    trazo: '<path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 19z"/><path d="M8.5 11h7M8.5 14h4.5"/>' },
  { id: 'juegos', nombre: 'Juegos', desc: 'Biblioteca web', href: '../juegos.html',
    trazo: '<path d="M7.5 7h9a5.5 5.5 0 0 1 5.3 7l-.7 2.4a2.6 2.6 0 0 1-4.4 1.1L14.4 15H9.6l-2.3 2.5a2.6 2.6 0 0 1-4.4-1.1L2.2 14a5.5 5.5 0 0 1 5.3-7z"/><path d="M8 9.7v3.4M6.3 11.4h3.4M15.5 12.4h.01M17.6 10.4h.01"/>' },
  { id: 'jarvis', nombre: 'JARVIS', desc: 'Acceso con contraseña', href: '#',
    trazo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>' }
];
const OPCIONES = ['Autopista', 'Tablero clásico', 'Órbita', 'Franjas', 'Ciudad'];
const SIN_MOVIMIENTO = matchMedia('(prefers-reduced-motion: reduce)').matches;

const icono = m => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${m.trazo}</svg>`;

// Hora real, o la que se pida con ?hora=20 para ver el diseño a otra hora del día.
const horaForzada = new URLSearchParams(location.search).get('hora');
function ahora() {
  const d = new Date();
  if (horaForzada !== null && horaForzada !== '' && !isNaN(horaForzada)) d.setHours(Number(horaForzada), 0);
  return d;
}

// Abre un módulo; `retraso` deja terminar la animación de salida.
function abrirModulo(m, retraso = 0) {
  if (m.id === 'jarvis') { document.getElementById('openJarvis').click(); return; }
  if (m.externo) { window.open(m.href, '_blank', 'noopener'); return; }
  setTimeout(() => { location.href = m.href; }, SIN_MOVIMIENTO ? 0 : retraso);
}

(function () {
  const n = Number(document.body.dataset.opcion);
  const digitos = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button type="button" data-digito="${d}">${d}</button>`).join('');
  document.body.insertAdjacentHTML('beforeend', `
  <button id="openJarvis" type="button" hidden></button>
  <dialog class="jarvis-dialogo" id="jarvisDialogo" aria-labelledby="jarvisTitulo">
    <h2 id="jarvisTitulo">JARVIS</h2><p>Ingresa la contraseña</p>
    <div class="jarvis-puntos" aria-hidden="true">${'<span></span>'.repeat(6)}</div>
    <div class="jarvis-mensaje" id="jarvisMensaje" role="alert"></div>
    <div class="jarvis-teclado">${digitos}
      <button type="button" class="accion" data-accion="cerrar">Cerrar</button>
      <button type="button" data-digito="0">0</button>
      <button type="button" class="accion" data-accion="borrar">Borrar</button></div>
  </dialog>
  <nav class="selector" aria-label="Opciones de diseño">
    <a href="index.html">Ver las 5</a>
    ${OPCIONES.map((o, i) => `<a href="${i + 1}.html" title="${o}" ${i + 1 === n ? 'aria-current="page"' : ''}>${i + 1 === n ? `${i + 1} · ${o}` : i + 1}</a>`).join('')}
  </nav>`);

  if (new URLSearchParams(location.search).has('captura')) document.querySelector('.selector').hidden = true;
  const reloj = () => document.querySelectorAll('[data-reloj]').forEach(e => {
    e.textContent = ahora().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false });
  });
  reloj(); setInterval(reloj, 5000);
  document.querySelectorAll('[data-fecha]').forEach(e => {
    e.textContent = ahora().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  });

  document.querySelectorAll('[data-fs]').forEach(b => {
    b.setAttribute('aria-label', 'Pantalla completa');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    b.onclick = () => {
      const el = document.documentElement;
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    };
  });
  // Al volver con "atrás" el navegador puede restaurar la página a mitad de la animación de salida.
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();
