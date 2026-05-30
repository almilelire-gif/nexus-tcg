/* ═══════════════════════════════════════════════════════════════
   NEXUS TCG — Motor de Juego
   script.js
   ═══════════════════════════════════════════════════════════════ */

'use strict';

// ─────────────────────────────────────────
//  BASE DE DATOS DE CARTAS
// ─────────────────────────────────────────
const BASE_DE_DATOS = [
  {
    id: 'nx-001',
    nombre: 'Ryujin Kaito',
    tipo: 'fuego',
    colorTipo: '#ff4422',
    hpMax: 150,
    hpActual: 150,
    urlImagen: '',
    habilidad: {
      tipo: 'Pasiva',
      nombre: 'Ascensión del Dragón',
      descripcion: 'Si este personaje derrota a un rival, recupera 30 HP y roba 1 carta adicional.',
    },
    ataques: [
      {
        nombre: 'Garra Llameante',
        coste: ['fuego', 'fuego'],
        daño: 60,
        efecto: 'El rival descarta 1 carta de su mano.',
      },
      {
        nombre: 'Nova Carmesí',
        coste: ['fuego', 'fuego', 'fuego'],
        daño: 120,
        efecto: 'Descarta 2 Energías de este personaje después de usarlo.',
      },
    ],
    costeRetirada: 2,
    numColeccion: '001',
    totalColeccion: '150',
  },
  {
    id: 'nx-002',
    nombre: 'Mizuki Aoi',
    tipo: 'agua',
    colorTipo: '#22aaff',
    hpMax: 120,
    hpActual: 120,
    urlImagen: '',
    habilidad: {
      tipo: 'Habilidad',
      nombre: 'Marea Silenciosa',
      descripcion: 'Una vez por turno: elimina 1 contador de daño de un aliado en Banca.',
    },
    ataques: [
      {
        nombre: 'Pulso de Corriente',
        coste: ['agua'],
        daño: 30,
        efecto: 'Paraliza al rival: no puede atacar el siguiente turno.',
      },
      {
        nombre: 'Torbellino Índigo',
        coste: ['agua', 'agua'],
        daño: 80,
        efecto: 'Lanza una moneda. Si cara: causa 40 daño adicional.',
      },
    ],
    costeRetirada: 1,
    numColeccion: '002',
    totalColeccion: '150',
  },
  {
    id: 'nx-003',
    nombre: 'Sora Kaminari',
    tipo: 'rayo',
    colorTipo: '#ffee00',
    hpMax: 100,
    hpActual: 100,
    urlImagen: '',
    habilidad: {
      tipo: 'Pasiva',
      nombre: 'Carga Estática',
      descripcion: 'Por cada ataque recibido, acumula +10 de daño en el siguiente ataque.',
    },
    ataques: [
      {
        nombre: 'Chispa Rápida',
        coste: ['rayo'],
        daño: 20,
        efecto: 'Puede atacar dos veces por turno con este ataque.',
      },
      {
        nombre: 'Descarga Omega',
        coste: ['rayo', 'rayo', 'rayo'],
        daño: 150,
        efecto: 'Si el rival tiene menos de 60 HP, esta carta hace K.O. directo.',
      },
    ],
    costeRetirada: 1,
    numColeccion: '003',
    totalColeccion: '150',
  },
];

// ─────────────────────────────────────────
//  ESTADO GLOBAL DEL JUEGO
// ─────────────────────────────────────────
const ESTADO = {
  turno: 'jugador',     // 'jugador' | 'rival'
  numTurno: 1,
  turnoJugador: true,
  mazoCont: { jugador: 17, rival: 20 },
};

// ─────────────────────────────────────────
//  UTILIDADES
// ─────────────────────────────────────────
function colorOrb(tipo) {
  const mapa = {
    fuego:    '#ff4422',
    agua:     '#22aaff',
    rayo:     '#ffee00',
    psiquico: '#cc44ff',
    oscuro:   '#9922cc',
    incoloro: '#aaaaaa',
  };
  return mapa[tipo] || '#888888';
}

function iconsCoste(costeArr) {
  if (!costeArr || costeArr.length === 0) return '<span style="font-size:8px;color:#555;">—</span>';
  return costeArr
    .map(t => `<span class="coste-orb" style="background:${colorOrb(t)};border-color:${colorOrb(t)};box-shadow:0 0 4px ${colorOrb(t)};"></span>`)
    .join('');
}

function orbsRetirada(coste) {
  let html = '';
  for (let i = 0; i < coste; i++) {
    html += `<span class="retirada-orb"></span>`;
  }
  return html;
}

function porcentajeHP(carta) {
  return Math.max(0, Math.min(100, (carta.hpActual / carta.hpMax) * 100));
}

function colorBarHP(pct) {
  if (pct > 60) return '#00ff66';
  if (pct > 30) return '#ffcc00';
  return '#ff2244';
}

// ─────────────────────────────────────────
//  FUNCIÓN PRINCIPAL: RENDERIZAR CARTA
// ─────────────────────────────────────────
function renderizarCarta(carta, contenedorDestino, opciones = {}) {
  const {
    esActiva = false,
    esRival  = false,
    mostrarBotones = false,
  } = opciones;

  const pctHP = porcentajeHP(carta);
  const colorHP = colorBarHP(pctHP);
  const dañoActual = carta.hpMax - carta.hpActual;

  // ── Elemento raíz ──
  const el = document.createElement('div');
  el.className = [
    'carta-tcg',
    'carta-nueva',
    esActiva && esRival  ? 'activa-rival'   : '',
    esActiva && !esRival ? 'activa-jugador' : '',
    mostrarBotones       ? 'es-turno-jugador' : '',
  ].filter(Boolean).join(' ');

  el.dataset.id   = carta.id;
  el.dataset.tipo = carta.tipo;
  el.dataset.nombre = carta.nombre;

  // ── Ataques HTML ──
  const ataquesHTML = carta.ataques.map(atq => `
    <div class="ataque-fila">
      <div class="ataque-coste">${iconsCoste(atq.coste)}</div>
      <div class="ataque-info">
        <span class="ataque-nombre">${atq.nombre}</span>
        <span class="ataque-efecto">${atq.efecto || ''}</span>
      </div>
      <span class="ataque-daño">${atq.daño}</span>
      <button class="btn-atacar" onclick="ejecutarAtaque(this, '${atq.nombre}', ${atq.daño})">ATACAR</button>
    </div>
  `).join('');

  // ── Imagen o placeholder ──
  const imagenHTML = carta.urlImagen
    ? `<img src="${carta.urlImagen}" alt="${carta.nombre}" loading="lazy" />`
    : `<div class="carta-imagen-placeholder"><span class="placeholder-text">[BUSCANDO PERSONAJE...]</span></div>`;

  // ── Contador de daño ──
  const contadorHTML = dañoActual > 0
    ? `<div class="contador-daño visible">${dañoActual}</div>`
    : `<div class="contador-daño"></div>`;

  // ── Template completo ──
  el.innerHTML = `
    ${contadorHTML}

    <div class="carta-header">
      <span class="carta-nombre">${carta.nombre}</span>
      <div class="carta-hp-area">
        <span class="carta-hp">${carta.hpActual} HP</span>
        <div class="carta-tipo-circulo" style="background:${carta.colorTipo};border-color:${carta.colorTipo};box-shadow:0 0 6px ${carta.colorTipo};"></div>
      </div>
    </div>

    <div class="carta-imagen-container">
      ${imagenHTML}
    </div>

    <div class="carta-habilidad habilidad-${carta.tipo}">
      <span class="habilidad-etiqueta etiqueta-${carta.tipo}">${carta.habilidad.tipo}:</span>
      <span class="habilidad-nombre">${carta.habilidad.nombre}</span>
      <div class="habilidad-descripcion">${carta.habilidad.descripcion}</div>
    </div>

    <div class="carta-ataques">
      ${ataquesHTML}
    </div>

    <div class="carta-hp-bar">
      <div class="carta-hp-bar-fill" style="width:${pctHP}%;background:${colorHP};"></div>
    </div>

    <div class="carta-pie">
      <div class="pie-retirada">
        <span class="retirada-label">↩</span>
        ${orbsRetirada(carta.costeRetirada)}
      </div>
      <span class="pie-coleccion">${carta.numColeccion} / ${carta.totalColeccion}</span>
    </div>
  `;

  // ── Click en la carta ──
  el.addEventListener('click', (e) => {
    if (!e.target.classList.contains('btn-atacar')) {
      seleccionarCarta(el, carta);
    }
  });

  // ── Insertar ──
  if (typeof contenedorDestino === 'string') {
    document.getElementById(contenedorDestino).appendChild(el);
  } else {
    contenedorDestino.appendChild(el);
  }

  return el;
}

// ─────────────────────────────────────────
//  CARTAS TRASERAS (mano rival)
// ─────────────────────────────────────────
function renderizarCartaTrasera(contenedor) {
  const el = document.createElement('div');
  el.className = 'carta-trasera-mano carta-nueva';
  el.innerHTML = `<div class="trasera-mini-pattern"></div>`;
  document.getElementById(contenedor).appendChild(el);
}

// ─────────────────────────────────────────
//  LOG DE TERMINAL
// ─────────────────────────────────────────
function log(mensaje, clase = 'log-evento') {
  const terminal = document.getElementById('log-terminal');
  const p = document.createElement('p');
  p.className = clase;
  const ts = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  p.textContent = `[${ts}] ${mensaje}`;
  terminal.appendChild(p);
  terminal.scrollTop = terminal.scrollHeight;
}

// ─────────────────────────────────────────
//  SELECCIÓN DE CARTA
// ─────────────────────────────────────────
let cartaSeleccionada = null;

function seleccionarCarta(elemento, datos) {
  if (cartaSeleccionada) {
    cartaSeleccionada.style.outline = '';
  }
  cartaSeleccionada = elemento;
  elemento.style.outline = `2px solid ${datos.colorTipo}`;
  elemento.style.boxShadow = `0 0 30px ${datos.colorTipo}`;
  log(`Seleccionada: ${datos.nombre}`, 'log-jugador');
}

// ─────────────────────────────────────────
//  EJECUTAR ATAQUE
// ─────────────────────────────────────────
function ejecutarAtaque(btn, nombreAtaque, daño) {
  const cartaActivaRival = document.querySelector('#activo-rival .carta-tcg');
  if (!cartaActivaRival) {
    log('No hay personaje rival activo para atacar.', 'log-sistema');
    return;
  }

  const idRival = cartaActivaRival.dataset.id;
  const cartaRivalData = BASE_DE_DATOS.find(c => c.id === idRival);

  if (!cartaRivalData) return;

  cartaRivalData.hpActual = Math.max(0, cartaRivalData.hpActual - daño);

  log(`¡${btn.closest('.carta-tcg').dataset.nombre} usa "${nombreAtaque}" por ${daño} daño!`, 'log-ataque');

  // Actualizar HP display
  const hpSpan = cartaActivaRival.querySelector('.carta-hp');
  if (hpSpan) hpSpan.textContent = `${cartaRivalData.hpActual} HP`;

  // Actualizar barra HP
  const barra = cartaActivaRival.querySelector('.carta-hp-bar-fill');
  const pct = porcentajeHP(cartaRivalData);
  if (barra) {
    barra.style.width = `${pct}%`;
    barra.style.background = colorBarHP(pct);
  }

  // Actualizar contador de daño
  let contador = cartaActivaRival.querySelector('.contador-daño');
  const dañoTotal = cartaRivalData.hpMax - cartaRivalData.hpActual;
  if (contador) {
    contador.textContent = dañoTotal;
    contador.classList.add('visible');
  }

  // Efecto visual de impacto
  cartaActivaRival.style.transition = 'filter 0.1s';
  cartaActivaRival.style.filter = 'brightness(2) saturate(0)';
  setTimeout(() => {
    cartaActivaRival.style.filter = '';
  }, 150);

  if (cartaRivalData.hpActual === 0) {
    setTimeout(() => {
      log(`¡${cartaRivalData.nombre} ha sido derrotado! KO.`, 'log-evento');
      cartaActivaRival.style.opacity = '0.3';
      cartaActivaRival.style.filter = 'grayscale(1)';
    }, 200);
  } else {
    log(`${cartaRivalData.nombre} le quedan ${cartaRivalData.hpActual} HP.`, 'log-rival');
  }
}

// ─────────────────────────────────────────
//  TERMINAR TURNO
// ─────────────────────────────────────────
function terminarTurno() {
  if (ESTADO.turno === 'jugador') {
    ESTADO.turno = 'rival';
    ESTADO.turnoJugador = false;
    log('Turno cedido al rival.', 'log-sistema');
    document.getElementById('turno-badge').style.borderColor = 'var(--neon-red)';
    document.getElementById('turno-badge').style.background = 'rgba(255,34,68,0.1)';
    document.getElementById('turno-badge').querySelectorAll('span').forEach(s => s.style.color = 'var(--neon-red)');
    document.getElementById('turno-texto').textContent = 'TURNO DEL RIVAL';

    // Quitar botones de ataque
    document.querySelectorAll('.carta-tcg').forEach(c => c.classList.remove('es-turno-jugador'));

    // IA básica del rival (ataque aleatorio después de 1.5s)
    setTimeout(() => {
      iaRival();
    }, 1500);

  } else {
    ESTADO.turno = 'jugador';
    ESTADO.turnoJugador = true;
    ESTADO.numTurno++;
    document.getElementById('num-turno').textContent = ESTADO.numTurno;
    log(`--- TURNO ${ESTADO.numTurno} DEL JUGADOR ---`, 'log-jugador');
    document.getElementById('turno-badge').style.borderColor = 'var(--neon-blue)';
    document.getElementById('turno-badge').style.background = 'rgba(0,212,255,0.1)';
    document.getElementById('turno-badge').querySelectorAll('span').forEach(s => s.style.color = 'var(--neon-blue)');
    document.getElementById('turno-texto').textContent = 'TURNO DEL JUGADOR';

    // Activar botones de ataque en cartas jugador activas
    document.querySelectorAll('#activo-jugador .carta-tcg').forEach(c => c.classList.add('es-turno-jugador'));
  }
}

// ─────────────────────────────────────────
//  IA BÁSICA DEL RIVAL
// ─────────────────────────────────────────
function iaRival() {
  const cartaActivaRival = document.querySelector('#activo-rival .carta-tcg');
  const cartaActivaJugador = document.querySelector('#activo-jugador .carta-tcg');

  if (!cartaActivaRival || !cartaActivaJugador) {
    log('[RIVAL] No puede atacar: zona vacía.', 'log-rival');
    terminarTurno();
    return;
  }

  const idRivalActivo  = cartaActivaRival.dataset.id;
  const idJugActivo    = cartaActivaJugador.dataset.id;
  const cartaRivalData = BASE_DE_DATOS.find(c => c.id === idRivalActivo);
  const cartaJugData   = BASE_DE_DATOS.find(c => c.id === idJugActivo);

  if (!cartaRivalData || !cartaJugData) { terminarTurno(); return; }

  const ataque = cartaRivalData.ataques[Math.floor(Math.random() * cartaRivalData.ataques.length)];
  cartaJugData.hpActual = Math.max(0, cartaJugData.hpActual - ataque.daño);

  log(`[RIVAL] ${cartaRivalData.nombre} usa "${ataque.nombre}" por ${ataque.daño} daño.`, 'log-rival');

  // Actualizar HP jugador
  const hpSpan = cartaActivaJugador.querySelector('.carta-hp');
  if (hpSpan) hpSpan.textContent = `${cartaJugData.hpActual} HP`;

  const barra = cartaActivaJugador.querySelector('.carta-hp-bar-fill');
  const pct = porcentajeHP(cartaJugData);
  if (barra) {
    barra.style.width = `${pct}%`;
    barra.style.background = colorBarHP(pct);
  }

  let contador = cartaActivaJugador.querySelector('.contador-daño');
  const dañoTotal = cartaJugData.hpMax - cartaJugData.hpActual;
  if (contador) {
    contador.textContent = dañoTotal;
    contador.classList.add('visible');
  }

  cartaActivaJugador.style.transition = 'filter 0.1s';
  cartaActivaJugador.style.filter = 'brightness(2) saturate(0)';
  setTimeout(() => {
    cartaActivaJugador.style.filter = '';
    if (cartaJugData.hpActual === 0) {
      log(`¡${cartaJugData.nombre} ha sido derrotado! GAME OVER.`, 'log-evento');
      cartaActivaJugador.style.opacity = '0.3';
      cartaActivaJugador.style.filter = 'grayscale(1)';
    } else {
      log(`${cartaJugData.nombre} tiene ${cartaJugData.hpActual} HP restantes.`, 'log-jugador');
      setTimeout(() => terminarTurno(), 800);
    }
  }, 150);
}

// ─────────────────────────────────────────
//  ROBAR CARTA
// ─────────────────────────────────────────
function robarCarta() {
  if (ESTADO.mazoCont.jugador <= 0) {
    log('¡Tu mazo está vacío!', 'log-sistema');
    return;
  }
  ESTADO.mazoCont.jugador--;
  document.getElementById('mazo-jugador-count').textContent = ESTADO.mazoCont.jugador;

  const idx = Math.floor(Math.random() * BASE_DE_DATOS.length);
  const cartaClone = JSON.parse(JSON.stringify(BASE_DE_DATOS[idx]));
  cartaClone.id = cartaClone.id + '-' + Date.now();

  const mano = document.getElementById('mano-jugador');
  renderizarCarta(cartaClone, mano, { mostrarBotones: ESTADO.turnoJugador });
  log(`Carta robada: ${cartaClone.nombre}`, 'log-jugador');
}

// ─────────────────────────────────────────
//  INICIALIZACIÓN DEL TABLERO
// ─────────────────────────────────────────
function inicializarTablero() {
  // — Mano del jugador: 3 cartas visibles —
  const manoJugador = document.getElementById('mano-jugador');
  BASE_DE_DATOS.forEach(carta => {
    const clone = JSON.parse(JSON.stringify(carta));
    renderizarCarta(clone, manoJugador, { mostrarBotones: true });
  });
  log('Mano del jugador cargada con 3 cartas.', 'log-sistema');

  // — Carta activa del rival —
  const activoRival = document.getElementById('activo-rival');
  // Limpia el holograma
  activoRival.innerHTML = '';
  const cartaRivalClone = JSON.parse(JSON.stringify(BASE_DE_DATOS[0]));
  renderizarCarta(cartaRivalClone, activoRival, { esActiva: true, esRival: true });
  log(`Rival despliega: ${cartaRivalClone.nombre}`, 'log-rival');

  // — Carta activa del jugador (primera de la mano) —
  // Dejamos el espacio del jugador vacío para que el usuario elija
  // pero ponemos una carta de ejemplo para visualización
  const activoJugador = document.getElementById('activo-jugador');
  activoJugador.innerHTML = '';
  const cartaJugClone = JSON.parse(JSON.stringify(BASE_DE_DATOS[1]));
  renderizarCarta(cartaJugClone, activoJugador, { esActiva: true, esRival: false, mostrarBotones: true });
  log(`Desplegado en zona activa: ${cartaJugClone.nombre}`, 'log-jugador');

  // — Mano rival: 4 cartas traseras —
  for (let i = 0; i < 4; i++) {
    renderizarCartaTrasera('mano-rival');
  }
  log('Mano del rival inicializada (4 cartas ocultas).', 'log-sistema');

  // — Banca rival: 1 carta boca abajo (ejemplo) —
  const bancaRival = document.getElementById('banca-rival');
  const primerSlotRival = bancaRival.querySelector('.slot-vacio');
  if (primerSlotRival) {
    primerSlotRival.innerHTML = `
      <div style="width:60px;height:84px;border-radius:6px;background:linear-gradient(135deg,#1a1a30,#0d0d1e);border:1.5px solid rgba(255,34,68,0.4);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;">
        <div style="position:absolute;inset:0;background-image:repeating-linear-gradient(45deg,rgba(255,34,68,0.07) 0px,rgba(255,34,68,0.07) 1px,transparent 1px,transparent 6px);"></div>
        <span style="font-family:var(--font-display);font-size:20px;font-weight:900;color:rgba(255,34,68,0.6);position:relative;z-index:1;">N</span>
      </div>
    `;
    primerSlotRival.classList.remove('slot-vacio');
    primerSlotRival.classList.add('slot-ocupado');
  }

  log('[SISTEMA] ¡Tablero listo! Es tu turno.', 'log-evento');
}

// ─────────────────────────────────────────
//  INICIO DE PARTIDA (desde overlay)
// ─────────────────────────────────────────
function iniciarJuego() {
  const overlay = document.getElementById('overlay-inicio');
  overlay.classList.add('oculto');
  setTimeout(() => {
    overlay.style.display = 'none';
    inicializarTablero();
  }, 500);
}

// ─────────────────────────────────────────
//  EFECTO AMBIENTAL: PARTÍCULAS
// ─────────────────────────────────────────
(function crearParticulas() {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;z-index:2;pointer-events:none;opacity:0.3;';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let W, H, parts;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function initParticles() {
    parts = Array.from({ length: 40 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(Math.random() * 0.4 + 0.1),
      alpha: Math.random() * 0.6 + 0.1,
      color: ['#00d4ff', '#ffd700', '#ff2244'][Math.floor(Math.random() * 3)],
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    parts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
      if (p.x < -5 || p.x > W + 5) p.vx *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => { resize(); });
  resize();
  initParticles();
  tick();
})();
