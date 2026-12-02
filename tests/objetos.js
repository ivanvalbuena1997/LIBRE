/*
 * Libre · cuánto deja cada objeto (y algunos rasgos). No es una prueba: es
 * una medida para equilibrar.
 *
 * Flota de 3 licencias con 5 conductores B de nivel 5 sin rasgos (tu
 * turno, vacío); todos llevan lo mismo. Se compara con la misma flota sin
 * nada: € de neto por conductor y jornada, y aparte el valor de venta de
 * lo que encuentran (los objetos encontrados no se equipan ni se venden
 * durante la medida). Tres momentos: «pronto» (sin mejoras), «tarde»
 * (Callejero, Taxi impecable, Propinas 3, Pago con tarjeta, Mecánico 3 y
 * Deflectores) y «final» (todas las mejoras al máximo menos la final;
 * Iván, 02-12-2026: con todas las de propinas, los objetos de propinas
 * valen mucho más que al principio).
 *
 * En paralelo, un proceso por núcleo (NUCLEOS=n).
 *
 *   node tests/objetos.js [semillas] [jornadas] [json]   (16 × 80: unos 15 minutos)
 *   SOLO=termo,incansable node tests/objetos.js          (solo esos objetos o rasgos)
 */
'use strict';
require('../js/config.js');
require('../js/simulacion.js');
const sim = globalThis.Libre.sim;
const c = globalThis.Libre.config;
const os = require('os');
const { fork } = require('child_process');
c.licencias.libranza = false;
c.historia.eventos.activos = false;
if (c.chat && c.chat.preguntas) c.chat.preguntas.prob = 0;

// Los trabajadores reciben las jornadas detrás de '--trabajador'.
const TRABAJADOR = process.argv[2] === '--trabajador';
const SEMILLAS = TRABAJADOR ? 0 : Number(process.argv[2]) || 6;
const JORNADAS = Number(process.argv[3]) || 40;
const JSON_BRUTO = process.argv[4] === 'json';
const DT = 0.25;
const VENTA = {};
c.categorias.forEach(function (k) { VENTA[k.id] = k.venta; });

function generador(semilla) {
  let s = semilla % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const ESCENARIOS = {
  pronto: {},
  tarde: { callejero: 1, limpieza: 1, propinas: 3, datafono: 1, mecanico: 3, deflectores: 1 },
  final: {}
};
c.mejoras.forEach(function (m) { if (!m.requiereTodas) ESCENARIOS.final[m.id] = m.niveles ? m.niveles.length : 1; });
const NOMBRES = Object.keys(ESCENARIOS);

// Qué se mide: cada objeto y cada rasgo (cualidades y defectos).
const PRUEBAS = c.objetos.lista.map(function (o) {
  return { id: o.id, nombre: o.nombre, cat: o.categoria, objetos: [o.id] };
}).concat(c.conductores.cualidades.map(function (r) {
  // Todos los rasgos (Iván, 02-12-2026; antes, cinco), de uno en uno.
  return { id: r.id, nombre: 'Cualidad ' + r.nombre, cat: 'cualidad', cualidad: r.id };
})).concat(c.conductores.defectos.map(function (r) {
  return { id: r.id, nombre: 'Defecto ' + r.nombre, cat: 'defecto', defecto: r.id };
})).filter(function (p) {
  // SOLO=id1,id2 (objetos o rasgos): solo esos.
  return !process.env.SOLO || process.env.SOLO.split(',').indexOf(p.id) !== -1;
});

function partida(semilla, escenario, prueba) {
  const rng = generador(semilla * 31 + 7);
  const e = sim.crearEstadoInicial(0, rng);
  e.azar = semilla * 7919 + 1;
  sim.terminarIntro(e);
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (t) { if (!l.turnos[t]) sim.contratarConductor(e, l.id, t, 0); });
  });
  Object.assign(e.mejoras, ESCENARIOS[escenario]);
  const conductores = [];
  e.licencias.forEach(function (l) {
    ['dia', 'noche'].forEach(function (tn) {
      const t = l.turnos[tn];
      if (!t || t.quien !== 'conductor') return;
      Object.assign(t, { categoria: 'B', cualidad: prueba.cualidad || null, cualidad2: null, cualidad3: null,
        defecto: prueba.defecto || null, defecto2: null,
        xp: c.conductores.niveles.experiencia[4], objetos: (prueba.objetos || []).slice() });
      conductores.push(t);
    });
  });
  e.ajustes.pararAlCierre = false;
  e.dinero = 0;
  const netos = [];
  let ultimo = null, hallado = 0;
  const pasos = Math.round(JORNADAS * sim.segundosPorDia(e) / DT);
  for (let i = 0; i < pasos; i++) {
    // Mismo nivel toda la partida; lo encontrado se cuenta y se tira.
    if (i % 40 === 0) {
      conductores.forEach(function (t) { t.xp = c.conductores.niveles.experiencia[4]; });
      e.objetos = {}; e.bandeja = [];
    }
    const r = sim.avanzar(e, DT);
    (r.eventos || []).forEach(function (ev) { if (ev.tipo === 'hallazgo') hallado += VENTA[ev.categoria]; });
    if (e.caja.ayer && e.caja.ayer.dia !== ultimo) {
      ultimo = e.caja.ayer.dia;
      netos.push(sim.netoCaja(e.caja.ayer));
    }
  }
  const media = netos.reduce(function (a, b) { return a + b; }, 0) / netos.length;
  return { neto: media / conductores.length, hallado: hallado / JORNADAS / conductores.length };
}

// ------------------------------------------------------------ Trabajador
if (TRABAJADOR) {
  process.on('message', function (t) {
    const prueba = t.prueba === null ? {} : PRUEBAS.find(function (p) { return p.id === t.prueba; });
    process.send({ esc: t.esc, prueba: t.prueba, semilla: t.semilla, r: partida(t.semilla, t.esc, prueba) });
  });
  return;
}

const out = {};
const inicio = Date.now();
const tareas = [];
NOMBRES.forEach(function (esc) {
  out[esc] = { base: [] };
  PRUEBAS.forEach(function (p) { out[esc][p.id] = []; });
  for (let s = 1; s <= SEMILLAS; s++) {
    tareas.push({ esc, prueba: null, semilla: s });
    PRUEBAS.forEach(function (p) { tareas.push({ esc, prueba: p.id, semilla: s }); });
  }
});
const crudo = {};
let siguiente = 0, vivos = 0;
const NUCLEOS = Number(process.env.NUCLEOS) || os.cpus().length;
function repartir(hijo) {
  if (siguiente >= tareas.length) { hijo.disconnect(); return; }
  hijo.send(tareas[siguiente++]);
}
for (let i = 0; i < Math.min(NUCLEOS, tareas.length); i++) {
  const hijo = fork(__filename, ['--trabajador', String(JORNADAS)]);
  vivos++;
  hijo.on('message', function (m) { crudo[m.esc + '|' + m.prueba + '|' + m.semilla] = m.r; repartir(hijo); });
  hijo.on('exit', function () { if (--vivos === 0) informe(); });
  repartir(hijo);
}

function informe() {
NOMBRES.forEach(function (esc) {
  for (let s = 1; s <= SEMILLAS; s++) {
    const base = crudo[esc + '|null|' + s];
    out[esc].base.push(base);
    PRUEBAS.forEach(function (p) {
      const r = crudo[esc + '|' + p.id + '|' + s];
      out[esc][p.id].push({ neto: r.neto - base.neto, hallado: r.hallado - base.hallado });
    });
  }
});
const media = function (v) { return v.reduce(function (a, b) { return a + b; }, 0) / v.length; };
const de = function (v) {
  const m = media(v);
  return Math.sqrt(v.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (v.length - 1) / v.length);
};
const f = function (n) { return n.toFixed(1).replace('.', ','); };
NOMBRES.forEach(function (esc) {
  const b = out[esc].base;
  console.log('Base ' + esc + ': neto ' + f(media(b.map(function (x) { return x.neto; }))) + ' € y encuentra ' +
    f(media(b.map(function (x) { return x.hallado; }))) + ' € por conductor y jornada');
});
// Total = neto + lo que vale lo encontrado; entre paréntesis, el error típico del neto.
console.log('| Qué | Cat. | ' + NOMBRES.map(function (n) { return n[0].toUpperCase() + n.slice(1) + ': total (±)'; }).join(' | ') + ' |');
console.log('| --- | --- | ' + NOMBRES.map(function () { return '---'; }).join(' | ') + ' |');
PRUEBAS.forEach(function (p) {
  const n = function (v) { return v.map(function (x) { return x.neto; }); };
  const h = function (v) { return v.map(function (x) { return x.hallado; }); };
  console.log('| ' + p.nombre + ' | ' + p.cat + ' | ' + NOMBRES.map(function (esc) {
    const v = out[esc][p.id];
    return f(media(n(v)) + media(h(v))) + ' (' + f(de(n(v))) + ')';
  }).join(' | ') + ' |');
});
console.log('_' + SEMILLAS + ' semillas × ' + JORNADAS + ' jornadas, en ' + Math.round((Date.now() - inicio) / 1000) + ' s_');
if (JSON_BRUTO) console.log(JSON.stringify(out));
}
