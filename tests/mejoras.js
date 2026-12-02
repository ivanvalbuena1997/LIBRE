/*
 * Libre · cuánto deja cada mejora del árbol. No es una prueba: es una
 * medida para equilibrar (Iván, 02-12-2026, tras añadir las de diez por
 * rama).
 *
 * Dos flotas fijas, sin ti al volante (dejas el volante), conductores sin
 * rasgos y sin objetos, y libranza apagada:
 *   media: 4 licencias y 8 conductores A de nivel 5.
 *   grande: 10 licencias y 20 conductores S de nivel 8.
 * En cada una, con TODAS las mejoras al máximo (menos la final), se quita
 * una cada vez y se mide lo que se pierde: € por minuto real de juego (la
 * Jornada larga alarga la jornada, así que se compara por minuto, no por
 * jornada). De ahí, en cuántos minutos de juego se paga entera.
 *
 *   node tests/mejoras.js [semillas] [jornadas]
 *   SOLO=reseñas,ifema node tests/mejoras.js   (solo esas, por id)
 */
'use strict';
require('../js/config.js');
require('../js/simulacion.js');
const sim = globalThis.Libre.sim;
const c = globalThis.Libre.config;
c.licencias.libranza = false;
c.historia.eventos.activos = false;
if (c.chat && c.chat.preguntas) c.chat.preguntas.prob = 0;

const SEMILLAS = Number(process.argv[2]) || 3;
const JORNADAS = Number(process.argv[3]) || 20;
const DT = 0.25;
const SOLO = process.env.SOLO ? process.env.SOLO.split(',') : null;

const FLOTAS = {
  media: { licencias: 4, categoria: 'A', nivel: 5 },
  grande: { licencias: 10, categoria: 'S', nivel: 8 }
};
const XP = function (nivel) { return c.conductores.niveles.experiencia[nivel - 1]; };

function generador(semilla) {
  let s = semilla % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function todas(quitar) {
  const m = {};
  c.mejoras.forEach(function (x) {
    if (x.requiereTodas || x.id === quitar) return;
    m[x.id] = x.niveles ? x.niveles.length : 1;
  });
  return m;
}

/* € netos por minuto real de una flota con estas mejoras. */
function partida(semilla, flota, mejoras) {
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
  const pasos = Math.round(JORNADAS * segJornada / DT);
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
  const neto = netos.slice(1).reduce(function (a, b) { return a + b; }, 0) / Math.max(1, netos.length - 1);
  return neto / (segJornada / 60);
}

function precioTotal(x) {
  return x.niveles ? x.niveles.reduce(function (s, n) { return s + n.precio; }, 0) : x.precio;
}

const inicio = Date.now();
const media = function (v) { return v.reduce(function (a, b) { return a + b; }, 0) / v.length; };
const euros = function (n) { return Math.round(n).toLocaleString('es-ES') + ' €'; };
const res = {};
Object.keys(FLOTAS).forEach(function (f) {
  const base = [];
  for (let s = 1; s <= SEMILLAS; s++) base.push(partida(s, FLOTAS[f], todas(null)));
  res[f] = { base: media(base), mejoras: {} };
  c.mejoras.forEach(function (x) {
    if (x.requiereTodas || (SOLO && SOLO.indexOf(x.id) === -1)) return;
    const v = [];
    for (let s = 1; s <= SEMILLAS; s++) v.push(base[s - 1] - partida(s, FLOTAS[f], todas(x.id)));
    res[f].mejoras[x.id] = media(v);
  });
});

console.log('Con todas las mejoras: flota media ' + euros(res.media.base) + ' por minuto real; flota grande ' + euros(res.grande.base) + '.\n');
console.log('| Rama | Mejora | Precio (todos los niveles) | € por minuto (media) | Se paga en (media) | € por minuto (grande) | Se paga en (grande) |');
console.log('| --- | --- | --- | --- | --- | --- | --- |');
const minutos = function (precio, porMin) { return porMin > 0.05 ? Math.round(precio / porMin) + ' min' : 'no se nota'; };
c.mejoras.forEach(function (x) {
  if (x.requiereTodas || (SOLO && SOLO.indexOf(x.id) === -1)) return;
  const p = precioTotal(x);
  const a = res.media.mejoras[x.id], b = res.grande.mejoras[x.id];
  console.log('| ' + x.rama + ' | ' + x.nombre + ' | ' + euros(p) + ' | ' + a.toFixed(1).replace('.', ',') + ' | ' + minutos(p, a) +
    ' | ' + b.toFixed(1).replace('.', ',') + ' | ' + minutos(p, b) + ' |');
});
console.log('\n_' + SEMILLAS + ' semillas × ' + JORNADAS + ' jornadas, en ' + Math.round((Date.now() - inicio) / 1000) + ' s._');
