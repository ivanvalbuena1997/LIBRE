/*
 * Libre · cuánto deja cada mejora del árbol. No es una prueba: es una
 * medida para equilibrar (Iván, 02-12-2026).
 *
 * Dos flotas fijas, sin ti al volante (dejas el volante), conductores sin
 * rasgos y sin objetos, y libranza apagada:
 *   media: 4 licencias y 8 conductores A de nivel 5.
 *   grande: 10 licencias y 20 conductores S de nivel 8.
 *
 * Método (el segundo, 02-12-2026 por la tarde): con todas las mejoras
 * menos una, las de demanda se tapaban entre sí (un coche no hace más
 * carreras de las que caben en la hora) y salían «no se nota». Ahora cada
 * mejora se SUMA a una base con todas las demás, y si la mejora toca algo
 * que choca con ese techo (demanda, búsqueda o cola: `SATURAN`), la base
 * tampoco tiene las otras que tocan eso mismo. Las de propinas o costes
 * no se quitan entre sí: se multiplican y se ayudan, no se tapan. Se mide
 * € por minuto real (la Jornada larga alarga la jornada) con y sin ella, en
 * las mismas semillas, y de ahí en cuántos minutos se paga.
 *
 * Ruido: la diferencia se mide en cada semilla; el margen es dos veces su
 * error típico. Si la diferencia no pasa del margen, «no se nota».
 * Las que el bot no puede ver (no compra coches, no despide, no guarda
 * objetos, no usa la libranza, no rebusca y fija el nivel de sus
 * conductores) no se miden: salen como «el bot no lo ve».
 *
 * En paralelo, un proceso por núcleo.
 *
 *   node tests/mejoras.js [semillas] [jornadas]     (de serie, 16 × 30)
 *   SOLO=resenas,ifema node tests/mejoras.js        (solo esas, por id)
 *   NUCLEOS=2 node tests/mejoras.js                  (cuántos procesos)
 */
'use strict';
const os = require('os');
const { fork } = require('child_process');
require('../js/config.js');
require('../js/simulacion.js');
const sim = globalThis.Libre.sim;
const c = globalThis.Libre.config;
c.licencias.libranza = false;
c.historia.eventos.activos = false;
if (c.chat && c.chat.preguntas) c.chat.preguntas.prob = 0;

const DT = 0.25;
const FLOTAS = {
  media: { licencias: 4, categoria: 'A', nivel: 5 },
  grande: { licencias: 10, categoria: 'S', nivel: 8 }
};
const XP = function (nivel) { return c.conductores.niveles.experiencia[nivel - 1]; };
// Efectos que el bot no puede ver (ver la cabecera).
const INVISIBLES = ['precioCoche', 'finiquito', 'almacen', 'incognito', 'rebuscar', 'experiencia', 'pesosCandidatos'];
// Efectos que chocan con el techo de carreras por hora (ver la cabecera).
const SATURAN = ['demanda', 'busqueda', 'cola'];

function generador(semilla) {
  let s = semilla % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/* € netos por minuto real de una flota con estas mejoras. */
function partida(semilla, flota, mejoras, jornadas) {
  const rng = generador(semilla * 31 + 7);
  const e = sim.crearEstadoInicial(0, rng);
  e.azar = semilla * 7919 + 1;
  sim.terminarIntro(e);
  e.dinero = 1e8;
  for (let n = 1; n < flota.licencias; n++) {
    if (e.licencias.length >= c.sociedad.licenciasSinSociedad && !e.empresa) sim.montarSociedad(e, 'Bot');
    sim.comprarLicencia(e);
  }
  // Dejas el volante: tu turno, para un conductor.
  e.licencias.forEach(function (l) {
    ['dia', 'noche'].forEach(function (t) { if (l.turnos[t] && l.turnos[t].quien === 'jugador') l.turnos[t] = null; });
  });
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (t) { if (!l.turnos[t]) sim.contratarConductor(e, l.id, t, 0); });
  });
  const conductores = [];
  e.licencias.forEach(function (l) {
    ['dia', 'noche'].forEach(function (tn) {
      const t = l.turnos[tn];
      if (!t || t.quien !== 'conductor') return;
      Object.assign(t, { categoria: flota.categoria, cualidad: null, cualidad2: null, cualidad3: null, defecto: null, defecto2: null,
        unico: null, xp: XP(flota.nivel), objetos: [] });
      conductores.push(t);
    });
  });
  e.mejoras = Object.assign({}, mejoras);
  e.ajustes.pararAlCierre = false;
  e.dinero = 0;
  const netos = [];
  let ultimo = null;
  const segJornada = sim.segundosPorDia(e);
  const pasos = Math.round(jornadas * segJornada / DT);
  for (let i = 0; i < pasos; i++) {
    if (i % 40 === 0) {
      conductores.forEach(function (t) { t.xp = XP(flota.nivel); });
      e.objetos = {}; e.bandeja = [];
    }
    sim.avanzar(e, DT);
    if (e.caja.ayer && e.caja.ayer.dia !== ultimo) {
      ultimo = e.caja.ayer.dia;
      netos.push(sim.netoCaja(e.caja.ayer));
    }
  }
  // La primera jornada no cuenta (arranque).
  const neto = netos.slice(1).reduce(function (a, b) { return a + b; }, 0) / Math.max(1, netos.length - 1);
  return neto / (segJornada / 60);
}

// ------------------------------------------------------------ Trabajador
if (process.argv[2] === '--trabajador') {
  process.on('message', function (t) {
    process.send({ clave: t.clave, valor: partida(t.semilla, FLOTAS[t.flota], t.mejoras, t.jornadas) });
  });
  return;
}

// ------------------------------------------------------------ Principal
const SEMILLAS = Number(process.argv[2]) || 16;
const JORNADAS = Number(process.argv[3]) || 30;
const SOLO = process.env.SOLO ? process.env.SOLO.split(',') : null;
const NUCLEOS = Number(process.env.NUCLEOS) || os.cpus().length;

function efectos(x) {
  const claves = {};
  (x.niveles ? x.niveles.map(function (n) { return n.efecto; }) : [x.efecto]).forEach(function (e) {
    Object.keys(e || {}).forEach(function (k) { if (k !== 'soloZona') claves[k] = true; });
  });
  return Object.keys(claves);
}
const maximo = function (x) { return x.niveles ? x.niveles.length : 1; };
const precioTotal = function (x) { return x.niveles ? x.niveles.reduce(function (s, n) { return s + n.precio; }, 0) : x.precio; };
const normales = c.mejoras.filter(function (x) { return !x.requiereTodas; });

/* La base de una mejora: todas menos ella y las que comparten con ella un efecto de SATURAN. */
function baseDe(x) {
  const suyos = efectos(x).filter(function (k) { return SATURAN.indexOf(k) !== -1; });
  const m = {};
  normales.forEach(function (y) {
    if (y.id === x.id || efectos(y).some(function (k) { return suyos.indexOf(k) !== -1; })) return;
    m[y.id] = maximo(y);
  });
  return m;
}

const medir = normales.filter(function (x) { return !SOLO || SOLO.indexOf(x.id) !== -1; });
const tareas = [];
const plan = {};   // id → { invisible, base: clave, con: clave }
const vistas = {};
function pedir(flota, semilla, mejoras) {
  const clave = flota + '|' + semilla + '|' + JSON.stringify(mejoras);
  if (!vistas[clave]) { vistas[clave] = true; tareas.push({ clave, flota, semilla, mejoras, jornadas: JORNADAS }); }
  return clave;
}
medir.forEach(function (x) {
  if (efectos(x).some(function (k) { return INVISIBLES.indexOf(k) !== -1; })) { plan[x.id] = { invisible: true }; return; }
  const base = baseDe(x);
  const con = Object.assign({}, base); con[x.id] = maximo(x);
  plan[x.id] = { base: {}, con: {} };
  Object.keys(FLOTAS).forEach(function (f) {
    plan[x.id].base[f] = []; plan[x.id].con[f] = [];
    for (let s = 1; s <= SEMILLAS; s++) {
      plan[x.id].base[f].push(pedir(f, s, base));
      plan[x.id].con[f].push(pedir(f, s, con));
    }
  });
});

const inicio = Date.now();
const resultados = {};
let hechas = 0;
let siguiente = 0;
console.error(tareas.length + ' partidas de ' + JORNADAS + ' jornadas en ' + NUCLEOS + ' procesos…');

function repartir(hijo) {
  if (siguiente >= tareas.length) { hijo.disconnect(); return; }
  hijo.send(tareas[siguiente++]);
}
let vivos = 0;
for (let i = 0; i < Math.min(NUCLEOS, tareas.length); i++) {
  const hijo = fork(__filename, ['--trabajador']);
  vivos++;
  hijo.on('message', function (r) {
    resultados[r.clave] = r.valor;
    hechas++;
    if (hechas % 50 === 0) console.error(hechas + ' / ' + tareas.length + ' (' + Math.round((Date.now() - inicio) / 1000) + ' s)');
    repartir(hijo);
  });
  hijo.on('exit', function () { if (--vivos === 0) informe(); });
  repartir(hijo);
}
if (!tareas.length) informe();

function informe() {
  const euros = function (n) { return Math.round(n).toLocaleString('es-ES') + ' €'; };
  const coma = function (n) { return n.toFixed(1).replace('.', ','); };
  /* Diferencia media por semilla y su margen (2 errores típicos). */
  function diferencia(id, f) {
    const d = plan[id].con[f].map(function (k, i) { return resultados[k] - resultados[plan[id].base[f][i]]; });
    const media = d.reduce(function (a, b) { return a + b; }, 0) / d.length;
    const varianza = d.reduce(function (a, b) { return a + (b - media) * (b - media); }, 0) / Math.max(1, d.length - 1);
    return { media, margen: 2 * Math.sqrt(varianza / d.length) };
  }
  function celda(p, r) {
    const valor = coma(r.media) + ' ± ' + coma(r.margen);
    const paga = r.media > r.margen && r.media > 0.05 ? Math.round(p / r.media) + ' min' : 'no se nota';
    return valor + ' | ' + paga;
  }
  console.log('| Rama | Mejora | Precio (todos los niveles) | € por minuto (media) | Se paga en (media) | € por minuto (grande) | Se paga en (grande) |');
  console.log('| --- | --- | --- | --- | --- | --- | --- |');
  medir.forEach(function (x) {
    const p = precioTotal(x);
    const fila = '| ' + x.rama + ' | ' + x.nombre + ' | ' + euros(p) + ' | ';
    if (plan[x.id].invisible) { console.log(fila + 'el bot no lo ve | | el bot no lo ve | |'); return; }
    console.log(fila + celda(p, diferencia(x.id, 'media')) + ' | ' + celda(p, diferencia(x.id, 'grande')) + ' |');
  });
  console.log('\n_' + SEMILLAS + ' semillas × ' + JORNADAS + ' jornadas, ' + tareas.length + ' partidas en ' + NUCLEOS +
    ' procesos, en ' + Math.round((Date.now() - inicio) / 1000) + ' s._');
}
