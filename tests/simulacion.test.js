/*
 * Pruebas de la simulación sin navegador.
 * Uso: node tests/simulacion.test.js
 */
'use strict';
require('../js/config.js');
require('../js/simulacion.js');

const assert = require('assert');
const sim = globalThis.Libre.sim;
const config = globalThis.Libre.config;
// Las pruebas miden ritmos sin días de libranza; las de libranza la encienden.
config.licencias.libranza = false;
config.historia.eventos.activos = false;   // los eventos de clientes paran el reloj: los encienden sus pruebas
config.chat.preguntas.prob = 0;   // las preguntas del grupo, solo en sus pruebas
// Igual con la regla de una sola licencia (solo la primera mejora de cada
// rama): la apaga aquí y la prueba suya la enciende.
const LICENCIAS_RESTO_RAMA = config.licenciasParaRestoDeRama;
config.licenciasParaRestoDeRama = 0;
// Las partidas nuevas empiezan con la introducción sin ver (el reloj no corre
// hasta cerrarla): en las pruebas, ya vista. La suya lo comprueba aparte.
const crearEstadoSinIntro = sim.crearEstadoInicial;
sim.crearEstadoInicial = function () {
  const e = crearEstadoSinIntro.apply(null, arguments);
  e.historia.introVista = true;
  return e;
};

let pasadas = 0;
function prueba(nombre, fn) {
  try {
    fn();
    pasadas++;
    console.log('  ok  ' + nombre);
  } catch (e) {
    console.error('  MAL ' + nombre);
    console.error(e);
    process.exitCode = 1;
  }
}
function cerca(a, b, margen) {
  assert.ok(Math.abs(a - b) <= (margen || 1e-6), a + ' no está cerca de ' + b);
}
/* Segundos reales que dura `minutos` de juego con la duración de día actual. */
function segundosDe(estado, minutos) {
  return minutos / sim.MIN_DIA * sim.segundosPorDia(estado);
}
/* Compra una mejora y, antes, las anteriores de su rama (árbol de mejoras). */
function comprarConRequisitos(e, id) {
  const m = config.mejoras.find(function (x) { return x.id === id; });
  if (m.requiere && !sim.nivelMejora(e, m.requiere)) comprarConRequisitos(e, m.requiere);
  return sim.comprarMejora(e, id);
}

/* Generador de azar fijo para que las pruebas den siempre lo mismo. */
function azarFijo(valor) { return function () { return valor; }; }

/* Efecto de un rasgo en la config (1 si no toca esa clave): las pruebas no
   copian los números, que se reequilibran. */
function rasgo(id, clave) {
  const r = config.conductores.cualidades.concat(config.conductores.defectos).find(function (x) { return x.id === id; });
  return r.efecto[clave] === undefined ? 1 : r.efecto[clave];
}

console.log('Simulación');

prueba('el taxímetro usa la fórmula real', function () {
  // Tarifa 1: 2,55 + 10 km × 1,40 + 30 min × 27 €/h = 30,05 €
  cerca(sim.precioTaximetro('t1', 10, 30), 30.05);
  // Tarifa 2: 3,20 + 10 km × 1,60 + 30 min × 29 €/h = 33,70 €
  cerca(sim.precioTaximetro('t2', 10, 30), 33.70);
});

prueba('el reloj elige tarifa 1 o 2', function () {
  const lunes = function (h) { return sim.infoReloj(h * 60).tarifa; };
  assert.strictEqual(lunes(6), 't2');
  assert.strictEqual(lunes(7), 't1');
  assert.strictEqual(lunes(20), 't1');
  assert.strictEqual(lunes(21), 't2');
  const sabado = 5 * sim.MIN_DIA + 12 * 60;
  assert.strictEqual(sim.infoReloj(sabado).tarifa, 't2');
  assert.strictEqual(sim.infoReloj(sabado).nombreDia, 'Sábado');
});

prueba('avanzar mueve el reloj según la duración del día', function () {
  const e = sim.crearEstadoInicial(0);
  sim.avanzar(e, config.reloj.segundosPorDia / 2);
  cerca(e.reloj.minutos, config.reloj.minutoInicial + 720);
});

prueba('una carrera a mano cobra al terminar', function () {
  const e = sim.crearEstadoInicial(0);
  // Semilla fija: con una al azar, en ~1 de cada 750 partidas un pinchazo al
  // empezar el turno cortaba la carrera y la prueba fallaba.
  e.azar = 20261122;
  const antes = e.dinero;
  assert.ok(sim.buscarCliente(e, azarFijo(0.5)).ok);
  assert.ok(!sim.buscarCliente(e, azarFijo(0.5)).ok, 'no se puede buscar dos veces');
  const carrera = e.jugador.carrera;
  sim.avanzar(e, segundosDe(e, carrera.fin - carrera.inicio + 1));
  assert.strictEqual(e.jugador.carrera, null);
  // Puede salir un evento (propina, objeto…): va aparte, en extras y otros.
  const cobrado = e.caja.hoy.incidencias.sinPagar ? 0 : carrera.importe;
  cerca(e.dinero, antes + cobrado - carrera.combustible + e.caja.hoy.extras - e.caja.hoy.otros);
  assert.strictEqual(e.caja.hoy.carreras, cobrado ? 1 : 0);
});

prueba('el taxímetro sube en vivo del inicio de servicio al importe final', function () {
  const e = sim.crearEstadoInicial(0);
  sim.buscarCliente(e, azarFijo(0.5));
  const carrera = e.jugador.carrera;
  assert.strictEqual(sim.importeEnCurso(e), null, 'buscando cliente: libre');
  e.reloj.minutos = carrera.finEspera;
  cerca(sim.importeEnCurso(e), config.tarifas[carrera.tarifa].inicio);
  e.reloj.minutos = (carrera.finEspera + carrera.fin) / 2;
  const mitad = sim.importeEnCurso(e);
  assert.ok(mitad > config.tarifas[carrera.tarifa].inicio && mitad < carrera.importe);
  e.reloj.minutos = carrera.fin;
  cerca(sim.importeEnCurso(e), carrera.importe);
});

prueba('sin clientes no se puede buscar', function () {
  const e = sim.crearEstadoInicial(0);
  sim.elegirZona(e, 1, 'dia', 'ocio');   // lunes 7:00: ocio vacío
  assert.ok(!sim.buscarCliente(e, azarFijo(0.5)).ok);
});

prueba('la caja se cierra a las 7:00 y cobra los costes fijos', function () {
  const e = sim.crearEstadoInicial(0);
  const fijos = sim.costesFijosDiarios(e);
  const r = sim.avanzar(e, config.reloj.segundosPorDia);
  assert.strictEqual(r.cierres.length, 1);
  cerca(e.caja.ayer.fijos, fijos);
  // Un pinchazo de tu coche (azar) también resta: va a «otros».
  cerca(e.dinero, config.economia.dineroInicial - fijos - e.caja.ayer.otros + e.caja.ayer.extras);
  assert.strictEqual(e.caja.hoy.dia, 1);
});

prueba('el conductor trabaja solo y tu turno sigue siendo a clic', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 5000;
  assert.ok(!sim.contratarConductor(e, 1, 'dia').ok, 'el turno de día es tuyo');
  assert.ok(sim.contratarConductor(e, 1, 'noche').ok);
  assert.ok(sim.buscarCliente(e, azarFijo(0.5)).ok, 'tú sigues conduciendo a clic');
  e.jugador.carrera = null;
  // Si no haces clic, tu turno de día no produce nada: solo cobra el de noche.
  e.reloj.minutos = 8 * 60;
  const deDia = sim.avanzar(e, config.reloj.segundosPorDia / 24 * 2);   // 8:00 a 10:00
  assert.strictEqual(deDia.carreras, 0, 'sin tus clics tu turno no factura');
  e.reloj.minutos = 20 * 60;
  // Sin bajas ni pinchazos al empezar su turno (pasan a menudo y lo pararían).
  const ev = config.eventos;
  const antes = [ev.baja.probTurno, ev.pinchazo.probTurno];
  ev.baja.probTurno = 0;
  ev.pinchazo.probTurno = 0;
  let deNoche;
  try {
    deNoche = sim.avanzar(e, config.reloj.segundosPorDia / 24 * 2);
  } finally {
    ev.baja.probTurno = antes[0];
    ev.pinchazo.probTurno = antes[1];
  }
  assert.ok(deNoche.carreras > 0, 'el conductor de noche trabaja solo');
  assert.ok(deNoche.conductores > 0, 'y cobra su parte');
});

prueba('con la oficina puedes dejar de conducir y volver a un turno libre', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 5000;
  sim.elegirZona(e, 1, 'dia', 'ocio');
  assert.ok(!sim.dejarDeConducir(e).ok, 'sin la oficina no se deja el volante');
  e.dinero = 100000;
  assert.ok(comprarConRequisitos(e, 'oficina').ok);
  assert.ok(sim.dejarDeConducir(e).ok);
  assert.ok(!sim.conduce(e));
  assert.ok(!sim.buscarCliente(e).ok, 'sin turno no hay carreras a mano');
  assert.ok(sim.contratarConductor(e, 1, 'dia').ok, 'tu turno queda libre para un conductor');
  assert.ok(!sim.conducir(e, 1, 'dia').ok, 'ese turno ya está cubierto');
  assert.ok(sim.conducir(e, 1, 'noche').ok);
  assert.strictEqual(sim.turnoDelJugador(e).zona, 'ocio', 'vuelves a tu zona');
  assert.ok(!sim.dejarDeConducir(Object.assign(e, { jugador: Object.assign(e.jugador, { carrera: {} }) })).ok,
    'no se deja el turno a mitad de carrera');
});

prueba('los coches que sobran en una zona no facturan más', function () {
  const e = sim.crearEstadoInicial(0);
  const info = sim.infoReloj(3 * 60);  // lunes 3:00, poca demanda
  const uno = sim.rendimientoZona(e, 'centro', 1, info);
  const diez = sim.rendimientoZona(e, 'centro', 10, info);
  cerca(uno.viajesHora, diez.viajesHora);
  assert.ok(diez.kmHora > uno.kmHora, 'pero gastan más combustible');
});

prueba('la licencia sube de precio y necesita coche y conductores', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 100000;
  const p1 = sim.precioLicencia(e);
  assert.ok(sim.comprarLicencia(e).ok);
  assert.ok(sim.precioLicencia(e) > p1);
  assert.ok(!sim.contratarConductor(e, 2, 'dia').ok, 'sin coche no se contrata');
  assert.ok(sim.comprarVehiculo(e, 2).ok);
  assert.ok(sim.contratarConductor(e, 2, 'dia').ok);
  assert.ok(sim.contratarConductor(e, 2, 'noche').ok);
  assert.strictEqual(e.licencias.length, 2);
});

prueba('el aeropuerto está cerrado hasta comprar su mejora y cobra tarifa fija', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 100000;
  assert.ok(!sim.elegirZona(e, 1, 'dia', 'aeropuerto').ok);
  assert.ok(comprarConRequisitos(e, 'aeropuerto').ok);
  assert.ok(sim.elegirZona(e, 1, 'dia', 'aeropuerto').ok);
  e.reloj.minutos = 10 * 60;                  // lunes 10:00
  assert.ok(sim.buscarCliente(e, azarFijo(0.1)).ok);   // 0,1 → primer tipo de viaje: tarifa 4
  assert.strictEqual(e.jugador.carrera.tarifa, 't4');
  cerca(e.jugador.carrera.importe, config.tarifas.t4.fija);
});

prueba('Jornada larga: una mejora de 5 niveles; la Oficina va al final de su rama', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 100000;
  assert.ok(!sim.comprarMejora(e, 'oficina').ok, 'sin lo anterior no hay oficina');
  assert.ok(comprarConRequisitos(e, 'jornadaLarga').ok);
  assert.strictEqual(sim.segundosPorDia(e), config.reloj.segundosPorDia + 10);
  assert.ok(!sim.comprarMejora(e, 'oficina').ok, 'con Jornada larga sola, todavía no');
  assert.ok(comprarConRequisitos(e, 'oficina').ok);
  for (let n = 2; n <= 5; n++) assert.ok(sim.comprarMejora(e, 'jornadaLarga').ok, 'nivel ' + n);
  assert.strictEqual(sim.segundosPorDia(e), config.reloj.segundosPorDia + 60);
  assert.ok(!sim.comprarMejora(e, 'jornadaLarga').ok, 'no hay nivel 6');
});

prueba('las partidas de la versión 20 juntan las cuatro jornadas largas en niveles', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(1);
  viejo.version = 20;
  viejo.mejoras = { esterillas: 1, jornada1: 1, jornada2: 1, jornada3: 1, oficina: 1 };
  const m = globalThis.Libre.guardado.migrar(viejo).mejoras;
  assert.strictEqual(m.jornadaLarga, 3);
  assert.strictEqual(m.jornada1, undefined);
  assert.strictEqual(m.oficina, 1);
});

prueba('un día más largo da más carreras con el mismo coste fijo', function () {
  // Carrera a carrera hay azar (bajas, averías, cansancio…): se suman doce
  // partidas de 30 días (con cuatro, a veces salía al revés).
  function partida(conMejora, semilla) {
    const e = sim.crearEstadoInicial(0);
    e.azar = semilla;   // el mismo conductor con y sin la mejora
    sim.sortearCandidatos(e);
    e.dinero = 100000;
    sim.contratarConductor(e, 1, 'noche');
    if (conMejora) comprarConRequisitos(e, 'jornadaLarga');
    e.ajustes.pararAlCierre = false;
    return sim.avanzar(e, 30 * sim.segundosPorDia(e));
  }
  // Sin bajas, averías, pinchazos ni impagos: no es lo que se mide, y con
  // un solo conductor una baja de 5 jornadas tapaba la diferencia (02-12-2026:
  // al subir los impagos al 5 % salía al revés por puro azar).
  const ev = config.eventos;
  const antes = [ev.baja.probTurno, ev.averia.probTurno, ev.pinchazo.probTurno, ev.sinPagar.probCarrera];
  ev.baja.probTurno = ev.averia.probTurno = ev.pinchazo.probTurno = ev.sinPagar.probCarrera = 0;
  let normal = 0, largo = 0;
  try {
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].forEach(function (semilla) {
      const a = partida(false, semilla), b = partida(true, semilla);
      normal += a.carreras;
      largo += b.carreras;
      cerca(b.fijos / b.cierres.length, a.fijos / a.cierres.length, 1e-6);   // mismo coste fijo por día
    });
  } finally {
    [ev.baja.probTurno, ev.averia.probTurno, ev.pinchazo.probTurno, ev.sinPagar.probCarrera] = antes;
  }
  assert.ok(largo > normal, largo + ' > ' + normal);
});

function conConductor() {
  const e = sim.crearEstadoInicial(0);
  e.azar = 20261117;   // siempre el mismo conductor y la misma suerte
  sim.sortearCandidatos(e);
  e.dinero = 50000;
  sim.contratarConductor(e, 1, 'noche');
  todosB(e);
  e.dinero = 5000;
  return e;
}
const DIA = function () { return config.reloj.segundosPorDia; };

prueba('los conductores cobran a saltos, al terminar cada carrera', function () {
  const e = conConductor();
  e.reloj.minutos = 20 * 60;                       // turno de noche, el del conductor
  // Sin bajas, pinchazos ni averías: que el conductor trabaje seguro.
  const turno = { baja: config.eventos.baja.probTurno, pinchazo: config.eventos.pinchazo.probTurno };
  config.eventos.baja.probTurno = config.eventos.pinchazo.probTurno = 0;
  let saltos = 0, antes = e.totales.ingresos;
  for (let i = 0; i < 200; i++) {
    sim.avanzar(e, 0.1);
    if (e.totales.ingresos !== antes) { saltos++; antes = e.totales.ingresos; }
    assert.strictEqual(e.totales.carreras % 1, 0, 'carreras enteras');
  }
  config.eventos.baja.probTurno = turno.baja;
  config.eventos.pinchazo.probTurno = turno.pinchazo;
  assert.ok(saltos > 0 && saltos < 60, 'cobra solo a veces, no en cada instante: ' + saltos);
});

prueba('al cerrar el día el reloj se para hasta arrancar el siguiente', function () {
  const e = conConductor();
  sim.avanzar(e, DIA() * 1.5);                   // cruza un cierre
  assert.ok(sim.enPausa(e));
  const parado = { minutos: e.reloj.minutos, dinero: e.dinero };
  cerca(parado.minutos % sim.MIN_DIA, config.reloj.minutoCierreCaja);
  sim.avanzar(e, DIA() * 3);                     // en pausa no pasa nada
  assert.strictEqual(e.reloj.minutos, parado.minutos);
  assert.strictEqual(e.dinero, parado.dinero);
  assert.ok(sim.arrancarDia(e).ok);
  sim.avanzar(e, 1);
  assert.ok(e.reloj.minutos > parado.minutos);
});

prueba('en pausa no se busca cliente pero se puede comprar', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 100000;
  sim.avanzar(e, DIA());
  assert.ok(sim.enPausa(e));
  assert.ok(!sim.buscarCliente(e).ok);
  assert.ok(sim.comprarLicencia(e).ok);
  assert.ok(comprarConRequisitos(e, 'jornadaLarga').ok);
});

prueba('sin el ajuste de pausa el día siguiente empieza solo', function () {
  const e = conConductor();
  sim.cambiarAjuste(e, 'pararAlCierre', 'false');
  const r = sim.avanzar(e, DIA() * 2.5);
  assert.strictEqual(r.cierres.length, 2);
  assert.ok(!sim.enPausa(e));
});

prueba('las partidas de la versión 2 cargan y quedan sin pausa', function () {
  require('../js/guardado.js');
  const viejo = sim.crearEstadoInicial(0);
  delete viejo.cierrePendiente;
  delete viejo.ajustes;
  viejo.version = 2;
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  assert.strictEqual(migrado.version, config.versionGuardado);
  assert.strictEqual(migrado.cierrePendiente, null);
  assert.strictEqual(migrado.ajustes.pararAlCierre, true);
});

prueba('cada licencia tiene número único y su letra sale de la última cifra', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e7;
  for (let i = 0; i < 20; i++) sim.comprarLicencia(e);
  const numeros = e.licencias.map(function (l) { return l.numero; });
  assert.strictEqual(new Set(numeros).size, numeros.length);
  numeros.forEach(function (n) { assert.ok(n >= 1 && n <= config.licencias.maximo); });
  assert.strictEqual(sim.textoLicencia({ numero: 15288 }), '15288-L');
  // Siempre 5 cifras, con ceros delante (Iván).
  assert.strictEqual(sim.textoLicencia({ numero: 4720 }), '04720-M');
  assert.strictEqual(sim.textoLicencia({ numero: 31 }), '00031-X');
  assert.strictEqual(sim.textoLicencia({ numero: 7 }), '00007-L');
});

prueba('la caja cuenta los kilómetros y el ticket los suma', function () {
  const e = conConductor();
  sim.avanzar(e, DIA() * 1.2);
  assert.ok(e.caja.ayer.km > 0);
  cerca(e.cierrePendiente.km, e.caja.ayer.km);
});

prueba('las partidas de la versión 4 pierden «automatico» y recuerdan tu zona', function () {
  const viejo = sim.crearEstadoInicial(0);
  delete viejo.jugador.zona;
  viejo.jugador.automatico = true;
  viejo.licencias[0].turnos.dia.zona = 'ocio';
  viejo.version = 4;
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  assert.strictEqual(migrado.jugador.automatico, undefined);
  assert.strictEqual(migrado.jugador.zona, 'ocio');
});

prueba('las partidas de la versión 3 reciben número de licencia y km', function () {
  const viejo = sim.crearEstadoInicial(0);
  delete viejo.licencias[0].numero;
  delete viejo.caja.hoy.km;
  viejo.version = 3;
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  assert.ok(migrado.licencias[0].numero >= 1);
  assert.strictEqual(migrado.caja.hoy.km, 0);
});

prueba('a mano solo se trabaja en la franja de tu turno', function () {
  const e = sim.crearEstadoInicial(0);          // lunes 7:00, turno de día
  e.reloj.minutos = 20 * 60;                     // 20:00, fuera del turno de día
  assert.ok(!sim.jugadorEnTurno(e));
  assert.ok(!sim.buscarCliente(e, azarFijo(0.5)).ok);
  assert.ok(sim.cambiarTurnoJugador(e).ok);      // pasa a noche
  assert.ok(sim.jugadorEnTurno(e));
  assert.ok(sim.buscarCliente(e, azarFijo(0.5)).ok);
});

prueba('cada jornada la demanda de una zona cambia, siempre igual para el mismo día', function () {
  const e = sim.crearEstadoInicial(0);
  const v = config.economia.variacionDiariaDemanda;
  const factores = [];
  for (let d = 0; d < 30; d++) {
    const f = sim.factorDeJornada(sim.infoReloj(d * sim.MIN_DIA + 12 * 60), 'centro');
    assert.ok(f >= 1 - v && f <= 1 + v);
    factores.push(f);
  }
  assert.ok(new Set(factores.map(function (f) { return f.toFixed(3); })).size > 10, 'los días varían');
  // La madrugada pertenece a la jornada anterior.
  cerca(sim.factorDeJornada(sim.infoReloj(sim.MIN_DIA + 3 * 60), 'ocio'),
        sim.factorDeJornada(sim.infoReloj(22 * 60), 'ocio'));
  // Mismo día, mismo resultado.
  cerca(sim.demandaZona(e, 'centro', sim.infoReloj(5 * sim.MIN_DIA + 600)),
        sim.demandaZona(e, 'centro', sim.infoReloj(5 * sim.MIN_DIA + 600)));
});

prueba('las carreras a mano salen de varios tipos y longitudes', function () {
  const kms = [];
  for (let i = 0; i < 40; i++) {
    const e = sim.crearEstadoInicial(0);
    let semilla = 12345 + i * 7919;
    const rng = function () { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
    rng(); rng();   // calentar el generador
    sim.buscarCliente(e, rng);
    kms.push(e.jugador.carrera.km);
  }
  assert.ok(Math.max.apply(null, kms) > 3 * Math.min.apply(null, kms), 'hay cortas y largas');
});

// --------------------------------------------------------------- Eventos

/* Conductores de categoría B: las pruebas que miden valores exactos no dependen de la suerte. */
function todosB(e) {
  e.licencias.forEach(function (l) {
    ['dia', 'noche'].forEach(function (t) {
      const x = l.turnos[t];
      // Un solo defecto: las pruebas fijan los rasgos a mano.
      if (x && x.quien === 'conductor') { x.categoria = 'B'; x.cualidad2 = null; x.cualidad3 = null; x.defecto2 = null; }
    });
  });
}

function flotaDe(n) {
  const e = sim.crearEstadoInicial(0, function () { return 0.5; });
  e.dinero = 1e6;
  for (let i = 1; i < n; i++) sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (t) { if (!l.turnos[t]) sim.contratarConductor(e, l.id, t); });
  });
  todosB(e);
  e.ajustes.pararAlCierre = false;
  return e;
}

prueba('los eventos forzados de carrera salen en la próxima carrera y van a la caja', function () {
  const e = flotaDe(1);
  e.reloj.minutos = 22 * 60;                     // noche: trabaja el conductor
  const t = e.licencias[0].turnos.noche;
  t.cualidad = null; t.defecto = null;           // sin rasgos: limpieza normal
  sim.forzarEvento(e, 'objeto', 10);             // el maletín: 300 €
  sim.forzarEvento(e, 'vomito');
  let eventos = [];
  for (let i = 0; i < 400 && !e.caja.hoy.incidencias.vomito; i++) eventos = eventos.concat(sim.avanzar(e, 0.1).eventos);
  assert.strictEqual(e.caja.hoy.incidencias.objeto.importe, 300);
  assert.ok(e.caja.hoy.extras >= 300);
  assert.ok(e.caja.hoy.otros >= 50 && e.caja.hoy.otros <= 90, 'limpieza entre 50 y 90 €');
  assert.ok(eventos.some(function (ev) { return ev.tipo === 'vomito'; }));
  assert.ok(e.licencias[0].turnos.noche.paradoHasta > e.reloj.minutos, 'el conductor termina la jornada');
});

prueba('pinchazo, baja y avería paran el turno; la avería exige dos coches', function () {
  const uno = flotaDe(1);
  uno.reloj.minutos = 22 * 60;
  assert.ok(!sim.forzarEvento(uno, 'averia').ok, 'con un coche no hay averías');
  const e = flotaDe(3);
  e.reloj.minutos = 22 * 60;
  assert.ok(sim.forzarEvento(e, 'averia').ok);
  const averiada = e.licencias.find(function (l) { return l.averia; });
  assert.ok(averiada.averia.hasta - sim.jornadaDe(e.reloj.minutos) >= config.eventos.averia.jornadasMin);
  assert.ok(!sim.puedeTrabajar(e, averiada, averiada.turnos.noche, e.reloj.minutos));
  assert.ok(sim.forzarEvento(e, 'baja', 2).ok);
  assert.ok(sim.forzarEvento(e, 'pinchazo').ok);
  assert.strictEqual(e.caja.hoy.incidencias.pinchazo.importe, -config.eventos.pinchazo.coste);
});

prueba('la lluvia dobla la demanda mientras dura', function () {
  const e = flotaDe(1);
  e.reloj.minutos = 10 * 60;
  const antes = sim.demandaZona(e, 'centro', sim.infoReloj(e.reloj.minutos));
  sim.forzarEvento(e, 'lluvia', 1);
  assert.ok(sim.lloviendo(e, e.reloj.minutos));
  cerca(sim.demandaZona(e, 'centro', sim.infoReloj(e.reloj.minutos)), antes * config.eventos.lluvia.factorDemanda);
});

// --------------------------------------------------------- Mejoras nuevas

prueba('las mejoras por niveles se compran de una en una hasta el máximo', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e6;
  for (let n = 1; n <= 5; n++) {
    assert.ok(comprarConRequisitos(e, 'propinas').ok);
    assert.strictEqual(sim.nivelMejora(e, 'propinas'), n);
  }
  assert.ok(!comprarConRequisitos(e, 'propinas').ok, 'no hay nivel 6');
  cerca(sim.modificadores(e).propinaProb, 0.15);
  cerca(sim.modificadores(e).propinaImporte, 1.8);
});

prueba('con la Cámara de seguridad equipada nadie se le va sin pagar', function () {
  const e = flotaDe(1);
  e.reloj.minutos = 22 * 60;
  e.licencias[0].turnos.noche.objetos = ['camara'];
  sim.forzarEvento(e, 'sinPagar');
  const antes = e.totales.carreras;
  for (let i = 0; i < 400 && e.totales.carreras === antes; i++) sim.avanzar(e, 0.1);
  assert.ok(!e.caja.hoy.incidencias.sinPagar);
  const st = sim.statsConductor(e, e.licencias[0].turnos.noche, 'noche').find(function (x) { return x.clave === 'sinPagar'; });
  assert.strictEqual(st.valor, 0);
});

prueba('con la Rueda de repuesto equipada un pinchazo no cuesta ni para', function () {
  const e = flotaDe(1);
  e.reloj.minutos = 22 * 60;
  e.licencias[0].turnos.noche.objetos = ['rueda'];
  sim.forzarEvento(e, 'pinchazo');
  assert.strictEqual(e.caja.hoy.incidencias.pinchazo.importe, 0, 'sin coste');
  assert.ok(!(e.licencias[0].turnos.noche.paradoHasta > e.reloj.minutos), 'sigue trabajando');
});

prueba('con la Bolsa para vómitos equipada no hay vómito', function () {
  const e = flotaDe(1);
  e.reloj.minutos = 22 * 60;
  e.licencias[0].turnos.noche.objetos = ['bolsaVomito'];
  sim.forzarEvento(e, 'vomito');
  for (let i = 0; i < 400 && !e.caja.hoy.incidencias.bolsa; i++) sim.avanzar(e, 0.1);
  assert.ok(!e.caja.hoy.incidencias.vomito, 'no hay vómito');
  assert.strictEqual(e.caja.hoy.incidencias.bolsa.veces, 1);
});

prueba('las partidas de la versión 21 cambian Bolsas, Rueda y Cámara por objetos y dinero', function () {
  const viejo = flotaDe(1);
  viejo.version = 21;
  viejo.mejoras.bolsas = 1;
  viejo.mejoras.camara = 1;
  viejo.inventario = { ruedas: 2, bolsas: 10 };
  viejo.objetos = {};
  const dinero = viejo.dinero;
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  cerca(migrado.dinero, dinero + 800 + 1000 + 2 * 80 + 10 * 2);
  assert.strictEqual(migrado.objetos.bolsaVomito, 1);
  assert.strictEqual(migrado.objetos.camara, 1);
  assert.ok(!migrado.objetos.rueda, 'la rueda no estaba comprada');
  assert.strictEqual(migrado.inventario, undefined);
  assert.ok(!migrado.mejoras.bolsas && !migrado.mejoras.camara);
});

prueba('las partidas de la versión 10 cobran sus ruedas de repuesto', function () {
  const viejo = flotaDe(3);
  viejo.licencias[0].ruedaRepuesto = true;
  viejo.licencias[2].ruedaRepuesto = true;
  delete viejo.inventario;
  viejo.version = 10;
  const dinero = viejo.dinero;
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  assert.strictEqual(migrado.inventario, undefined);
  assert.ok(migrado.dinero >= dinero + 2 * 80, 'se devuelven las dos ruedas');
  assert.ok(migrado.licencias.every(function (l) { return l.ruedaRepuesto === undefined; }));
});

prueba('el mecánico propio acorta y abarata las averías', function () {
  function averia(nivelMecanico) {
    const e = flotaDe(3);
    e.reloj.minutos = 22 * 60;
    e.azar = 12345;
    for (let i = 0; i < nivelMecanico; i++) comprarConRequisitos(e, 'mecanico');
    sim.forzarEvento(e, 'averia');
    const lic = e.licencias.find(function (l) { return l.averia; });
    return { dias: lic.averia.hasta - sim.jornadaDe(e.reloj.minutos), coste: e.caja.hoy.otros };
  }
  const sin = averia(0), con = averia(5);
  assert.ok(con.dias < sin.dias);
  cerca(con.coste, sin.coste * 0.4, 0.01);
});

prueba('sacudir esterillas da monedas a cada conductor al acabar su turno', function () {
  const e = flotaDe(2);
  comprarConRequisitos(e, 'esterillas');
  e.reloj.minutos = 18 * 60 + 50;                 // justo antes de las 19:00
  sim.avanzar(e, DIA() / 24 / 3);                 // cruza el fin del turno de día
  const a = e.caja.hoy.incidencias.esterillas;
  // De día, en la licencia 1 conduces tú: solo cuenta el conductor de la 2.
  assert.strictEqual(a.veces, 1);
  assert.ok(a.importe >= 0.5 && a.importe <= 2);
});

prueba('las partidas de la versión 7 pasan sus mejoras a nivel 1', function () {
  const viejo = sim.crearEstadoInicial(0);
  viejo.mejoras = { callejero: true, aeropuerto: true };
  viejo.version = 7;
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  assert.strictEqual(migrado.mejoras.callejero, 1);
  assert.ok(sim.zonaDesbloqueada(migrado, 'aeropuerto'));
});

prueba('cada conductor recibe un personaje distinto y se guarda con él', function () {
  const e = flotaDe(6);                          // 11 conductores
  const retratos = [];
  e.licencias.forEach(function (l) {
    ['dia', 'noche'].forEach(function (t) {
      const x = l.turnos[t];
      if (x && x.quien === 'conductor') {
        assert.ok(x.retrato >= 0 && x.retrato < config.conductores.personajes.length);
        assert.strictEqual(x.nombre, config.conductores.personajes[x.retrato].nombre);
        retratos.push(x.retrato);
      }
    });
  });
  assert.strictEqual(new Set(retratos).size, retratos.length, 'sin repetir mientras haya personajes libres');
  const copia = globalThis.Libre.guardado.migrar(JSON.parse(JSON.stringify(e)));
  assert.strictEqual(copia.licencias[1].turnos.dia.retrato, e.licencias[1].turnos.dia.retrato, 'no cambia al recargar');
});

prueba('los conductores de la versión 9 reciben retrato y conservan su nombre', function () {
  const viejo = flotaDe(2);
  viejo.licencias[1].turnos.dia.nombre = 'Pilar';
  delete viejo.licencias[1].turnos.dia.retrato;
  viejo.version = 9;
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  const t = migrado.licencias[1].turnos.dia;
  assert.strictEqual(t.nombre, 'Pilar');
  assert.ok(t.retrato >= 0);
});

prueba('sin el curso, los conductores eligen al azar una zona con clientes; con él, la mejor', function () {
  const e = flotaDe(4);
  comprarConRequisitos(e, 'aeropuerto');
  e.reloj.minutos = 10 * 60;                     // de día: el ocio no tiene clientes
  sim.avanzar(e, 0.1);
  const zonas = function () {
    return e.licencias.map(function (l) { return l.turnos.dia; })
      .filter(function (t) { return t && t.quien === 'conductor'; }).map(function (t) { return t.zona; });
  };
  zonas().forEach(function (z) { assert.notStrictEqual(z, 'ocio', 'nadie se va a una zona vacía'); });
  assert.ok(!sim.elegirZona(e, 2, 'dia', 'centro').ok, 'ya no se elige la zona de un conductor');
  comprarConRequisitos(e, 'gestionZonas');
  e.reloj.minutos = 11 * 60;
  sim.avanzar(e, 0.1);
  // Con el curso, alguno está en la zona que más deja a un solo coche.
  const info = sim.infoReloj(e.reloj.minutos);
  let mejor = null, valor = -Infinity;
  sim.zonasDisponibles(e).forEach(function (z) {
    const r = sim.rendimientoZona(e, z, 1, info);
    const v = r.viajesHora * r.importe * (1 - config.conductores.porcentaje) - r.kmHora * sim.costePorKm(e);
    if (v > valor) { valor = v; mejor = z; }
  });
  assert.ok(zonas().indexOf(mejor) !== -1, 'con el curso, alguno va a ' + mejor + ', la zona que más deja');
});

prueba('el vómito depende de la zona y la hora, y deja una hora parado', function () {
  const e = flotaDe(1);
  const v = config.eventos.vomito;
  e.reloj.minutos = 12 * 60;
  assert.strictEqual(sim.probVomito(e, { zona: 'centro' }), v.probCarrera, 'de día');
  e.reloj.minutos = 23 * 60;
  assert.strictEqual(sim.probVomito(e, { zona: 'centro' }), v.probNoche, 'de noche');
  assert.strictEqual(sim.probVomito(e, { zona: 'ocio' }), v.probPorZona.ocio, 'a la salida del ocio');
  e.licencias[0].turnos.noche.cualidad = null;   // sin rasgos: una hora justa
  e.licencias[0].turnos.noche.defecto = null;
  sim.forzarEvento(e, 'vomito');
  for (let i = 0; i < 400 && !e.caja.hoy.incidencias.vomito; i++) sim.avanzar(e, 0.1);
  const parado = e.licencias[0].turnos.noche.paradoHasta - e.reloj.minutos;
  assert.ok(parado > 0 && parado <= v.horasParado * 60 + 1e-6, 'una hora parado, no toda la jornada: ' + parado);
});

prueba('tarifa 3: 22 € hasta 9 km y después taxímetro; cola de 1 a 2 horas en Barajas', function () {
  const t3 = config.tarifas.t3;
  cerca(sim.precioTarifa3('t1', 7, 0), t3.inicio, 1e-9);
  cerca(sim.precioTarifa3('t1', 18, 0), t3.inicio + 9 * config.tarifas.t1.porKm, 1e-9);
  cerca(sim.precioTarifa3('t2', 18, 0), t3.inicio + 9 * config.tarifas.t2.porKm, 1e-9);
  const e = flotaDe(1);
  comprarConRequisitos(e, 'aeropuerto');
  sim.elegirZona(e, 1, 'dia', 'aeropuerto');
  e.reloj.minutos = 10 * 60;
  assert.ok(sim.buscarCliente(e, azarFijo(0.1)).ok);
  const espera = e.jugador.carrera.finEspera - e.jugador.carrera.inicio;
  assert.ok(espera >= 60 && espera <= 120, 'espera en la cola: ' + espera);
});

// ------------------------------------------------------ Conductores

prueba('rasgos: una cualidad y un defecto, nunca opuestos', function () {
  const e = sim.crearEstadoInicial(0);
  const c = config.conductores;
  for (let i = 0; i < 300; i++) {
    const r = sim.sortearRasgos(e);
    const cualidad = c.cualidades.find(function (x) { return x.id === r.cualidad; });
    assert.ok(cualidad, 'cualidad válida');
    assert.ok(c.defectos.some(function (x) { return x.id === r.defecto; }), 'defecto válido');
    assert.notStrictEqual(r.defecto, cualidad.opuesto, r.cualidad + ' con ' + r.defecto);
  }
});

prueba('al contratar eliges entre tres candidatos distintos; el precio depende de su categoría', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 50000;
  const lista = sim.candidatos(e);
  assert.strictEqual(lista.length, config.conductores.candidatos);
  assert.strictEqual(new Set(lista.map(function (x) { return x.retrato; })).size, lista.length, 'personajes distintos');
  assert.strictEqual(new Set(lista.map(function (x) { return x.cualidad; })).size, lista.length, 'cualidades distintas');
  const elegido = lista[2];
  const antes = e.dinero;
  assert.ok(sim.contratarConductor(e, 1, 'noche', 2).ok);
  const cat = config.categorias.find(function (c) { return c.id === elegido.categoria; });
  assert.strictEqual(antes - e.dinero, cat.contratar);
  assert.strictEqual(e.licencias[0].turnos.noche.categoria, elegido.categoria);
  const t = e.licencias[0].turnos.noche;
  assert.strictEqual(t.retrato, elegido.retrato);
  assert.strictEqual(t.cualidad, elegido.cualidad);
  assert.strictEqual(t.defecto, elegido.defecto);
  assert.notStrictEqual(e.candidatos[0], lista[0], 'después salen otros candidatos');
});

prueba('los rasgos cambian los valores, con tope', function () {
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  t.cualidad = 'simpatico'; t.defecto = 'manazas';
  let f = sim.factoresConductor(e, t);
  cerca(f.propina, rasgo('simpatico', 'propina')); cerca(f.pinchazo, rasgo('manazas', 'pinchazo'));
  cerca(f.averia, rasgo('manazas', 'averia')); cerca(f.limpieza, rasgo('manazas', 'limpieza')); cerca(f.espera, 1);
  t.cualidad = 'buho'; t.defecto = 'dormilon';
  e.reloj.minutos = 23 * 60;
  cerca(sim.factoresConductor(e, t).espera, rasgo('buho', 'esperaNoche'), 1e-9);
  e.reloj.minutos = 12 * 60;
  cerca(sim.factoresConductor(e, t).espera, rasgo('dormilon', 'esperaDia'), 1e-9);
  assert.strictEqual(sim.factoresConductor(e, e.licencias[0].turnos.dia).propina, 1, 'tú no tienes rasgos');
  const tope = config.conductores.topes.espera;
  assert.strictEqual(sim.topeConductor('espera', 0.01), tope[0]);
  assert.strictEqual(sim.topeConductor('espera', 50), tope[1]);
});

prueba('un conductor Lento hace menos carreras que uno que Conoce la ciudad', function () {
  // Sin sucesos: una baja de varios días mueve más que la espera en 20 días.
  const eventos = JSON.parse(JSON.stringify(config.eventos));
  Object.keys(config.eventos).forEach(function (k) {
    ['probCarrera', 'probTurno', 'probJornada'].forEach(function (p) { if (p in config.eventos[k]) config.eventos[k][p] = 0; });
  });
  function carreras(cualidad, defecto) {
    const e = flotaDe(1);
    e.azar = 4242;
    const t = e.licencias[0].turnos.dia;
    sim.dejarDeConducir(e);
    e.mejoras.oficina = 1;
    sim.dejarDeConducir(e);
    sim.contratarConductor(e, 1, 'dia');
    todosB(e);
    ['dia', 'noche'].forEach(function (n) {
      e.licencias[0].turnos[n].cualidad = cualidad;
      e.licencias[0].turnos[n].defecto = defecto;
    });
    for (let i = 0; i < 20 * DIA() * 10; i++) sim.avanzar(e, 0.1);
    return e.totales.carreras;
  }
  const rapido = carreras('conoceCiudad', 'antipatico'), lento = carreras('honrado', 'lento');
  config.eventos = eventos;
  // La espera es solo una parte del ciclo (el viaje no cambia): unos puntos de diferencia.
  assert.ok(rapido > lento * 1.02, rapido + ' frente a ' + lento);
});

prueba('las partidas de la versión 11 dan rasgos a sus conductores', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(2);
  viejo.version = 11;  // y la 12 le pone la experiencia
  delete viejo.candidatos;
  viejo.licencias.forEach(function (l) {
    ['dia', 'noche'].forEach(function (t) { if (l.turnos[t]) { delete l.turnos[t].cualidad; delete l.turnos[t].defecto; } });
  });
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  migrado.licencias.forEach(function (l) {
    ['dia', 'noche'].forEach(function (t) {
      const x = l.turnos[t];
      if (x && x.quien === 'conductor') assert.ok(sim.buscarRasgo(x.cualidad) && sim.buscarRasgo(x.defecto));
    });
  });
  assert.strictEqual(migrado.candidatos.length, config.conductores.candidatos);
});

prueba('cada carrera da experiencia; el nivel sube con la curva y acorta la espera', function () {
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  t.cualidad = 'honrado'; t.defecto = 'guarro';   // ninguno toca la espera
  const umbrales = config.conductores.niveles.experiencia;
  assert.strictEqual(sim.nivelConductor(t), 1);
  t.xp = umbrales[4];
  assert.strictEqual(sim.nivelConductor(t), 5);
  t.xp = umbrales[4] - 0.5;
  assert.strictEqual(sim.nivelConductor(t), 4);
  t.xp = 1e6;
  assert.strictEqual(sim.nivelConductor(t), umbrales.length);
  t.xp = umbrales[4];
  cerca(sim.factoresConductor(e, t).espera, 1 - 4 * config.conductores.niveles.esperaPorNivel, 1e-9);
  // Jugando: la experiencia es igual a las carreras que hace.
  t.xp = 0; t.carreras = 0;
  for (let i = 0; i < 2 * DIA() * 10; i++) sim.avanzar(e, 0.1);
  assert.ok(t.carreras > 10, 'hace carreras: ' + t.carreras);
  cerca(t.xp, t.carreras * config.conductores.niveles.porCarrera, 1e-9);
  assert.ok(t.facturado > 0);
});

prueba('subir de nivel avisa; darExperiencia lo prueba desde la consola', function () {
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  const r = sim.darExperiencia(e, t.nombre, config.conductores.niveles.experiencia[3]);
  assert.ok(r.ok);
  assert.strictEqual(sim.nivelConductor(t), 4);
  assert.strictEqual(r.eventos.length, 1);
  assert.strictEqual(r.eventos[0].tipo, 'nivel');
  assert.strictEqual(r.eventos[0].retrato, sim.caraDe(t), 'avisa con su cara');
  assert.ok(!sim.darExperiencia(e, 'Nadie', 10).ok);
});

prueba('las partidas de la versión 12 empiezan en nivel 1', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(1);
  viejo.version = 12;
  const t = viejo.licencias[0].turnos.noche;
  delete t.xp; delete t.carreras; delete t.facturado;
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  const x = migrado.licencias[0].turnos.noche;
  assert.strictEqual(x.xp, 0);
  assert.strictEqual(sim.nivelConductor(x), 1);
});

function efectoDe(id, clave) {
  return config.objetos.lista.find(function (o) { return o.id === id; }).efecto[clave];
}

prueba('objetos: los encuentran los conductores, se equipan sin repetir y según los huecos', function () {
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  t.cualidad = 'honrado'; t.defecto = 'guarro';   // ninguno toca la espera
  // Forzado desde la consola: con un id o con una categoría.
  sim.forzarEvento(e, 'hallazgo', 'gps');
  sim.forzarEvento(e, 'hallazgo', 'B');
  for (let i = 0; i < 3000 && (e.eventosForzados || []).length; i++) sim.avanzar(e, 0.1);
  assert.strictEqual(e.objetos.gps, 1, 'encuentra el GPS');
  const deB = config.objetos.lista.filter(function (o) { return o.categoria === 'B' && e.objetos[o.id] > 0; });
  assert.strictEqual(deB.length, 1, 'y uno de categoría B');
  e.objetos = { gps: 2, cojin: 1 };
  assert.ok(sim.equiparObjeto(e, 1, 'noche', 'gps').ok);
  assert.strictEqual(e.objetos.gps, 1);
  cerca(sim.factoresConductor(e, t).espera, efectoDe('gps', 'espera'), 1e-9);
  assert.ok(!sim.equiparObjeto(e, 1, 'noche', 'gps').ok, 'no dos iguales');
  assert.ok(!sim.equiparObjeto(e, 1, 'noche', 'cojin').ok, 'nivel 1: un solo hueco');
  t.xp = config.conductores.niveles.experiencia[3];
  assert.strictEqual(sim.huecosConductor(t), 2, 'nivel 4: dos huecos');
  assert.ok(sim.equiparObjeto(e, 1, 'noche', 'cojin').ok);
  t.xp = config.conductores.niveles.experiencia[7];
  assert.strictEqual(sim.huecosConductor(t), 3, 'nivel 8: tres huecos');
  assert.ok(!sim.equiparObjeto(e, 1, 'noche', 'ambientador').ok, 'no hay ambientador en el almacén');
  assert.ok(sim.quitarObjeto(e, 1, 'noche', 'gps').ok);
  assert.strictEqual(e.objetos.gps, 2);
  assert.ok(!sim.equiparObjeto(e, 1, 'dia', 'gps').ok, 'tu turno no lleva objetos');
});

prueba('los hallazgos siguen las categorías: muchos B y pocos LEGENDARIOS', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 99;
  const cuenta = {};
  for (let i = 0; i < 20000; i++) { const c = sim.sortearCategoria(e); cuenta[c] = (cuenta[c] || 0) + 1; }
  config.categorias.forEach(function (c) { cerca(cuenta[c.id] / 20000, c.peso, Math.max(0.01, c.peso * 0.3)); });
  assert.ok(config.objetos.lista.length >= 20, 'al menos 20 objetos');
  config.categorias.forEach(function (c) {
    assert.ok(config.objetos.lista.some(function (o) { return o.categoria === c.id; }), 'hay objetos ' + c.id);
  });
});

prueba('almacén lleno: lo encontrado espera en la bandeja hasta que vendes algo', function () {
  const e = flotaDe(1);
  const max = sim.capacidadAlmacen(e);
  e.objetos = { callejero: max };
  sim.forzarEvento(e, 'hallazgo', 'paconi');
  for (let i = 0; i < 3000 && (e.eventosForzados || []).length; i++) sim.avanzar(e, 0.1);
  assert.strictEqual(sim.objetosEnAlmacen(e), max, 'el almacén no pasa del máximo');
  assert.deepStrictEqual(e.bandeja.map(function (x) { return x.id; }), ['paconi'], 'espera en la bandeja');
  assert.ok(!sim.quitarObjeto(e, 1, 'noche', 'gps').ok, 'no se puede quitar nada al almacén lleno');
  const antes = e.dinero;
  const venta = config.categorias.find(function (c) { return c.id === 'B'; }).venta;
  assert.ok(sim.venderObjeto(e, 'callejero').ok);
  cerca(e.dinero - antes, venta);
  assert.strictEqual(e.bandeja.length, 0, 'al hacer sitio entra al almacén');
  assert.strictEqual(e.objetos.paconi, 1);
  cerca(e.caja.hoy.extras, venta);
  assert.strictEqual(e.caja.hoy.incidencias.venta.veces, 1);
  // También se puede vender directamente lo de la bandeja.
  e.objetos.callejero = max - 1;
  e.bandeja = [{ id: 'bidon', conductor: 'X' }];
  const l = config.categorias.find(function (c) { return c.id === 'L'; }).venta;
  const antes2 = e.dinero;
  assert.ok(sim.venderObjeto(e, 'bidon', 0).ok);
  cerca(e.dinero - antes2, l);
  assert.ok(!sim.venderObjeto(e, 'bidon').ok, 'no tienes bidón sin equipar');
});

prueba('rasgo, nivel y objetos se combinan con tope', function () {
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  e.reloj.minutos = 23 * 60;
  t.cualidad = 'buho'; t.defecto = 'guarro';
  t.xp = 1e6;
  t.objetos = ['navegador', 'bidon'];
  const f = sim.factoresConductor(e, t);
  const sinTope = rasgo('buho', 'esperaNoche') * efectoDe('navegador', 'espera') * efectoDe('bidon', 'esperaNoche') *
    (1 - 9 * config.conductores.niveles.esperaPorNivel);
  cerca(f.espera, sinTope, 1e-9);
  assert.strictEqual(sim.topeConductor('espera', f.espera), config.conductores.topes.espera[0], 'se queda en el tope');
  t.cualidad = 'simpatico'; t.defecto = 'lento'; t.objetos = ['ambientador'];
  e.mejoras.propinas = 5;
  // Propinas al máximo (×2) × 1,3 × 1,25 pasa del tope de ×2,5.
  const m = sim.modificadores(e);
  const base = config.eventos.propina.probCarrera;
  const total = (base + m.propinaProb) / base * sim.factoresConductor(e, t).propina;
  assert.ok(total > config.conductores.topes.propina[1]);
  assert.strictEqual(sim.topeConductor('propina', total), config.conductores.topes.propina[1]);
});

prueba('las partidas de la versión 13 tienen el almacén de objetos vacío', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(1);
  viejo.version = 13;
  delete viejo.objetos;
  delete viejo.licencias[0].turnos.noche.objetos;
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  assert.deepStrictEqual(migrado.objetos, {});
  assert.deepStrictEqual(migrado.licencias[0].turnos.noche.objetos, []);
});

prueba('despedir cuesta un finiquito según el nivel y devuelve los objetos', function () {
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  const f = config.conductores.finiquito;
  t.xp = config.conductores.niveles.experiencia[4];
  t.objetos = ['gps', 'cojin'];
  e.objetos = { gps: 1 };
  const coste = f.base + 5 * f.porNivel;
  assert.strictEqual(sim.costeDespido(t), coste);
  e.dinero = coste - 1;
  assert.ok(!sim.despedirConductor(e, 1, 'noche').ok, 'sin dinero no se despide');
  assert.ok(e.licencias[0].turnos.noche, 'sigue trabajando');
  e.dinero = coste + 10;
  assert.ok(sim.despedirConductor(e, 1, 'noche').ok);
  cerca(e.dinero, 10);
  assert.strictEqual(e.licencias[0].turnos.noche, null);
  assert.deepStrictEqual(e.objetos, { gps: 2, cojin: 1 });
  assert.strictEqual(e.caja.hoy.incidencias.finiquito.veces, 1);
  cerca(e.caja.hoy.otros, coste);
});

prueba('categorías de conductor: más cualidad, menos defecto, más hallazgos', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 7;
  const porCat = {};
  config.categorias.forEach(function (c) { porCat[c.id] = c; });
  for (let i = 0; i < 300; i++) {
    const s = sim.sortearRasgos(e, null, 'S+');
    assert.strictEqual(s.defecto, null, 'S+ sin defecto');
    const l = sim.sortearRasgos(e, null, 'L');
    assert.strictEqual(l.defecto, null, 'LEGENDARIO sin defecto');
    assert.ok(l.cualidad2 && l.cualidad2 !== l.cualidad, 'LEGENDARIO con dos cualidades');
    assert.ok(sim.sortearRasgos(e, null, 'B').defecto, 'B siempre con defecto');
  }
  const f = flotaDe(1);
  const t = f.licencias[0].turnos.noche;
  t.cualidad = 'simpatico'; t.defecto = 'antipatico';
  t.categoria = 'A';
  const q = rasgo('simpatico', 'propina') - 1, d = rasgo('antipatico', 'propina') - 1;
  cerca(sim.factoresConductor(f, t).propina, (1 + q * porCat.A.fuerzaCualidad) * (1 + d * porCat.A.fuerzaDefecto), 1e-9);
  t.categoria = 'L'; t.defecto = null; t.cualidad2 = 'conoceCiudad';
  const fl = sim.factoresConductor(f, t);
  cerca(fl.propina, 1 + q * porCat.L.fuerzaCualidad, 1e-9);
  cerca(fl.espera, (1 + (rasgo('conoceCiudad', 'espera') - 1) * porCat.L.fuerzaCualidad) * porCat.L.esperaBase, 1e-9);
  assert.ok(porCat.L.esperaBase < porCat['S+'].esperaBase && porCat['S+'].esperaBase < porCat.B.esperaBase,
    'el plus de espera crece con la categoría');
  assert.strictEqual(sim.precioCandidato({ categoria: 'L' }), porCat.L.contratar);
  ['B', 'A', 'S', 'S+', 'L'].reduce(function (anterior, id) {
    assert.ok(porCat[id].contratar > anterior, 'cada categoría cuesta más que la anterior');
    return porCat[id].contratar;
  }, 0);
});

prueba('las partidas de la versión 15 dan categoría a sus conductores', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(3);
  viejo.version = 15;
  viejo.licencias.forEach(function (l) {
    ['dia', 'noche'].forEach(function (t) { if (l.turnos[t]) { delete l.turnos[t].categoria; delete l.turnos[t].cualidad2; } });
  });
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  migrado.licencias.forEach(function (l) {
    ['dia', 'noche'].forEach(function (t) {
      const x = l.turnos[t];
      if (!x || x.quien !== 'conductor') return;
      const cat = sim.buscarCategoria(x.categoria);
      assert.ok(cat, 'tiene categoría');
      if (cat.probDefecto === 0) assert.strictEqual(x.defecto, null);
      if (cat.cualidades > 1) assert.ok(x.cualidad2);
    });
  });
  assert.ok(migrado.candidatos.every(function (c) { return sim.buscarCategoria(c.categoria); }));
});

prueba('reserva: contratas sin turno, hasta el máximo; no trabajan; se puede despedir', function () {
  const e = flotaDe(1);
  e.dinero = 1e6;
  const max = config.conductores.reserva;
  for (let i = 0; i < max; i++) assert.ok(sim.contratarAReserva(e, 0).ok);
  assert.strictEqual(e.reserva.length, max);
  assert.ok(!sim.contratarAReserva(e, 0).ok, 'reserva llena');
  const r = e.reserva[0];
  e.objetos = { gps: 1 };
  assert.ok(sim.equiparObjeto(e, 'reserva', 0, 'gps').ok, 'se equipa también en la reserva');
  for (let i = 0; i < DIA() * 10; i++) sim.avanzar(e, 0.1);
  assert.strictEqual(r.xp, 0, 'en la reserva no trabaja');
  const gpsAntes = e.objetos.gps || 0;   // otros conductores pueden haber encontrado alguno
  assert.ok(sim.despedirConductor(e, 'reserva', 0).ok);
  assert.strictEqual(e.reserva.length, max - 1);
  assert.strictEqual(e.objetos.gps, gpsAntes + 1, 'su objeto vuelve al almacén');
  const personajes = sim.todosLosConductores(e).map(function (x) { return x.t.retrato; });
  assert.ok(e.candidatos.every(function (c) { return personajes.indexOf(c.retrato) === -1 || personajes.length >= config.conductores.personajes.length; }),
    'los candidatos no repiten a nadie de la reserva');
});

prueba('las partidas de la versión 16 tienen la reserva vacía', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(1);
  viejo.version = 16;
  delete viejo.reserva;
  assert.deepStrictEqual(globalThis.Libre.guardado.migrar(viejo).reserva, []);
});

prueba('mover conductores: solo con el día cerrado; turnos, licencias y reserva', function () {
  const e = flotaDe(2);
  e.dinero = 1e6;
  sim.contratarAReserva(e, 0);
  const ana = e.licencias[1].turnos.dia, luis = e.licencias[1].turnos.noche, res = e.reserva[0];
  assert.ok(!sim.moverConductor(e, 2, 'dia', '2|noche').ok, 'con el día abierto, no');
  e.cierrePendiente = { dias: 1 };   // día cerrado, ticket en pantalla
  assert.ok(sim.moverConductor(e, 2, 'dia', '2|noche').ok, 'intercambio de turnos');
  assert.strictEqual(e.licencias[1].turnos.noche, ana);
  assert.strictEqual(e.licencias[1].turnos.dia, luis);
  assert.ok(!sim.moverConductor(e, 2, 'dia', '1|dia').ok, 'tu turno no');
  assert.ok(sim.moverConductor(e, 'reserva', 0, '2|dia').ok, 'de la reserva a un turno: se intercambian');
  assert.strictEqual(e.licencias[1].turnos.dia, res);
  assert.strictEqual(e.reserva[0], luis);
  assert.ok(sim.moverConductor(e, 1, 'noche', 'reserva').ok, 'a la reserva, y el turno queda libre');
  assert.strictEqual(e.licencias[0].turnos.noche, null);
  assert.strictEqual(e.reserva.length, 2);
  assert.ok(sim.moverConductor(e, 'reserva', 0, '1|noche').ok, 'a un turno libre');
  assert.strictEqual(e.licencias[0].turnos.noche, luis);
  assert.strictEqual(e.reserva.length, 1);
  e.licencias[1].vehiculo = null;
  assert.ok(!sim.moverConductor(e, 1, 'noche', '2|dia').ok, 'no a una licencia sin coche');
});

prueba('libranza: entre semana según la letra; en fin de semana según la paridad', function () {
  config.licencias.libranza = true;
  try {
    const e = flotaDe(1);
    const lic = e.licencias[0];
    const minutoDe = function (jornada) { return config.reloj.minutoCierreCaja + jornada * sim.MIN_DIA + 60; };
    lic.numero = 15288;   // L: libra los lunes (jornada 0, 7, 14…)
    assert.ok(sim.libra(e, lic, minutoDe(0)), 'lunes');
    assert.ok(!sim.libra(e, lic, minutoDe(1)), 'martes trabaja');
    assert.ok(sim.libra(e, lic, minutoDe(7)), 'el lunes siguiente');
    // Fin de semana: jornada 5 = sábado, «Día 6» (par); jornada 6 = domingo, «Día 7» (impar).
    assert.ok(!sim.libra(e, lic, minutoDe(5)), 'par: trabaja el día par');
    assert.ok(sim.libra(e, lic, minutoDe(6)), 'par: libra el día impar');
    lic.numero = 15283;   // impar
    assert.ok(sim.libra(e, lic, minutoDe(5)) && !sim.libra(e, lic, minutoDe(6)), 'impar: al revés');
    // Libra el coche entero: ni conductores ni tú.
    lic.numero = 15288;
    e.reloj.minutos = minutoDe(0);
    assert.ok(!sim.puedeTrabajar(e, lic, lic.turnos.noche, e.reloj.minutos));
    assert.ok(!sim.buscarCliente(e).ok, 'tú tampoco');
  } finally {
    config.licencias.libranza = false;
  }
});

prueba('al comprar licencia eliges entre dos placas con letras distintas', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e6;
  const placas = sim.placasEnVenta(e);
  assert.strictEqual(placas.length, config.licencias.placasAElegir);
  assert.notStrictEqual(sim.letraLicencia(placas[0]), sim.letraLicencia(placas[1]));
  assert.deepStrictEqual(sim.placasEnVenta(e), placas, 'se guardan hasta comprar');
  assert.ok(sim.comprarLicencia(e, null, 1).ok);
  assert.strictEqual(e.licencias[1].numero, placas[1]);
  assert.notDeepStrictEqual(sim.placasEnVenta(e), placas, 'después, otras');
});

prueba('los conductores B tienen dos defectos; el nivel 10 quita uno o da una cualidad', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 5;
  for (let i = 0; i < 200; i++) {
    const r = sim.sortearRasgos(e, null, 'B');
    assert.ok(r.defecto && r.defecto2 && r.defecto !== r.defecto2, 'B: dos defectos distintos');
    const q = sim.buscarRasgo(r.cualidad);
    assert.ok(r.defecto !== q.opuesto && r.defecto2 !== q.opuesto, 'ninguno opuesto a su cualidad');
    assert.strictEqual(sim.sortearRasgos(e, null, 'A').defecto2, null, 'A: uno');
  }
  const f = flotaDe(1);
  const t = f.licencias[0].turnos.noche;
  const max = config.conductores.niveles.experiencia;
  t.cualidad = 'simpatico'; t.defecto = 'lento'; t.defecto2 = 'despistado';
  const r = sim.darExperiencia(f, t.nombre, max[max.length - 1]);
  assert.strictEqual(sim.nivelConductor(t), max.length);
  assert.strictEqual(t.defecto2, null, 'pierde el segundo defecto');
  assert.strictEqual(t.defecto, 'lento');
  assert.ok(/pierde su defecto/.test(r.eventos[0].texto));
  // Sin defectos: gana una cualidad nueva.
  t.xp = 0; t.defecto = null;
  sim.darExperiencia(f, t.nombre, max[max.length - 1]);
  assert.ok(t.cualidad2 && t.cualidad2 !== t.cualidad, 'gana una cualidad');
  cerca(sim.factoresConductor(f, t).propina >= 1.3 ? 1 : 0, 1);
});

prueba('las partidas de la versión 18 dan un segundo defecto a sus conductores B', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(2);
  viejo.version = 18;
  const max = config.conductores.niveles.experiencia;
  const lic = viejo.licencias[1];
  lic.turnos.dia.categoria = 'B'; lic.turnos.dia.defecto = 'lento'; delete lic.turnos.dia.defecto2;
  lic.turnos.noche.categoria = 'A'; lic.turnos.noche.defecto = 'lento'; delete lic.turnos.noche.defecto2;
  lic.turnos.noche.xp = max[max.length - 1];
  const migrado = globalThis.Libre.guardado.migrar(viejo);
  const m = migrado.licencias[1];
  assert.ok(m.turnos.dia.defecto2 && m.turnos.dia.defecto2 !== 'lento', 'B: segundo defecto');
  assert.strictEqual(m.turnos.noche.defecto, null, 'A en el nivel 10: pierde el defecto');
});

prueba('el ticket lleva las licencias que trabajaron ese día', function () {
  const e = flotaDe(3);
  sim.dejarDeConducir(Object.assign(e, { mejoras: { oficina: 1 } }));
  // La tercera no trabaja: sin coche.
  e.licencias[2].vehiculo = null;
  e.ajustes.pararAlCierre = true;
  for (let i = 0; i < 2 * DIA() * 10 && !sim.enPausa(e); i++) sim.avanzar(e, 0.1);
  assert.ok(sim.enPausa(e), 'se ha cerrado el día');
  const esperadas = [e.licencias[0].numero, e.licencias[1].numero].sort(function (a, b) { return a - b; });
  assert.deepStrictEqual(e.cierrePendiente.licencias, esperadas);
  // Varios días juntos: la unión de todos.
  const t = sim.sumarCierres([{ dia: 0, licencias: [5, 3], incidencias: {} }, { dia: 1, licencias: [3, 9], incidencias: {} }]);
  assert.deepStrictEqual(t.licencias, [3, 5, 9]);
});

prueba('las partidas de la versión 19 empiezan la lista de licencias del ticket vacía', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(1);
  viejo.version = 19;
  delete viejo.caja.hoy.licencias;
  assert.deepStrictEqual(globalThis.Libre.guardado.migrar(viejo).caja.hoy.licencias, []);
});

prueba('el almacén guarda 10 objetos y «Taquillas» lo amplía por niveles', function () {
  const e = flotaDe(1);
  e.dinero = 1e6;
  assert.strictEqual(sim.capacidadAlmacen(e), 10);
  const t = config.mejoras.find(function (m) { return m.id === 'taquillas'; });
  t.niveles.forEach(function (n, i) {
    assert.ok(comprarConRequisitos(e, 'taquillas').ok);
    assert.strictEqual(sim.capacidadAlmacen(e), 10 + n.efecto.almacen, 'nivel ' + (i + 1));
  });
  assert.strictEqual(sim.capacidadAlmacen(e), 100);
});

prueba('Deflectores de viento: barata, abre Vehículo y baja las bajas, con tope', function () {
  const d = config.mejoras.find(function (m) { return m.id === 'deflectores'; });
  assert.strictEqual(d.rama, 'vehiculo');
  assert.ok(!d.requiere, 'abre la rama');
  assert.ok(d.precio <= 500, 'barata');
  const e = flotaDe(1);
  e.dinero = 1e6;
  assert.strictEqual(sim.modificadores(e).baja, 1);
  assert.ok(sim.comprarMejora(e, 'deflectores').ok);
  cerca(sim.modificadores(e).baja, d.efecto.baja);
});

prueba('libranza sin nadie que trabaje: saltas al cierre y sale el ticket', function () {
  config.licencias.libranza = true;
  try {
    const minutoDe = function (jornada) { return config.reloj.minutoCierreCaja + jornada * sim.MIN_DIA + 60; };
    // Solo tú, en una licencia que libra los lunes (jornada 0).
    const e = sim.crearEstadoInicial(0);
    e.licencias[0].numero = 15288;
    e.reloj.minutos = minutoDe(1);
    assert.ok(!sim.puedeSaltarDia(e), 'el martes trabaja: no se salta');
    e.reloj.minutos = minutoDe(0);
    assert.ok(sim.puedeSaltarDia(e));
    const dinero = e.dinero;
    assert.ok(sim.saltarAlCierre(e).ok);
    assert.ok(sim.enPausa(e), 'queda el ticket del día');
    assert.strictEqual(e.reloj.minutos, minutoDe(1) - 60, 'el reloj se para en el cierre');
    assert.ok(e.dinero < dinero, 'se cobran los costes fijos del día');
    assert.ok(!sim.saltarAlCierre(e).ok, 'en pausa no se salta');

    // Sin pausa al cierre, el reloj pasa al día siguiente y sigue.
    const s = sim.crearEstadoInicial(0);
    s.licencias[0].numero = 15288;
    s.ajustes.pararAlCierre = false;
    s.reloj.minutos = minutoDe(0) + 5 * 60;
    assert.ok(sim.saltarAlCierre(s).ok);
    assert.ok(!sim.enPausa(s));
    assert.strictEqual(sim.jornadaDe(s.reloj.minutos), 1);
    assert.ok(!sim.puedeSaltarDia(s));

    // Con un conductor que trabaja hoy en otra licencia, el día corre normal.
    const f = flotaDe(2);
    f.licencias[0].turnos.dia = { quien: 'jugador', nombre: 'Tú', zona: config.zonaInicial };
    f.licencias[0].numero = 15288;   // L: libra el lunes
    f.licencias[1].numero = 15289;   // M: trabaja el lunes
    f.reloj.minutos = minutoDe(0);
    assert.ok(!sim.puedeSaltarDia(f), 'la flota trabaja');
    // Si esa licencia también libra, o sus conductores están de baja, sí se salta.
    f.licencias[1].turnos.dia.baja = { hasta: 1 };
    f.licencias[1].turnos.noche.baja = { hasta: 1 };
    assert.ok(sim.puedeSaltarDia(f), 'nadie puede trabajar hoy');

    // Con la Oficina de gestión y un turno libre en una licencia que no libra,
    // puedes pasarte a ella: no se salta.
    f.licencias[1].turnos.noche = null;
    assert.ok(sim.puedeSaltarDia(f), 'sin Oficina no puedes cambiar de licencia');
    f.mejoras.oficina = 1;
    f.mejoras.jornadaLarga = 1;
    assert.ok(sim.modificadores(f).dejarVolante);
    assert.ok(!sim.puedeSaltarDia(f), 'tienes otra licencia con un turno libre');
  } finally {
    config.licencias.libranza = false;
  }
});

prueba('saltar al cierre: cuenta solo quien puede facturar hoy (Daniela, la franja, el taller, sin volante)', function () {
  config.licencias.libranza = true;
  try {
    const minutoDe = function (jornada, hora) { return config.reloj.minutoCierreCaja + jornada * sim.MIN_DIA + ((hora - 7 + 24) % 24) * 60; };
    // Placas que libran o no el lunes (jornada 0).
    const usados = [];
    const placa = function (librar) {
      for (let n = 1; n < 15000; n++) {
        if (usados.indexOf(n) === -1 && sim.libra({ reloj: { minutos: minutoDe(0, 8) } }, { numero: n }, minutoDe(0, 8)) === librar) { usados.push(n); return n; }
      }
    };
    const flota = function (libran) {
      const e = sim.crearEstadoInicial(0, function () { return 0.5; });
      e.dinero = 1e8;
      for (let i = 1; i < libran.length; i++) sim.comprarLicencia(e);
      e.licencias.forEach(function (l, i) { if (!l.vehiculo) sim.comprarVehiculo(e, l.id); l.numero = placa(libran[i]); });
      e.reloj.minutos = minutoDe(0, 8);
      return e;
    };
    const contratar = function (e, lic, tn) { lic.turnos[tn] = null; assert.ok(sim.contratarConductor(e, lic.id, tn, 0).ok); return lic.turnos[tn]; };
    const unico = function (e, id, lic, tn) {
      sim.ofrecerUnico(e, id);
      lic.turnos[tn] = null;
      assert.ok(sim.contratarConductor(e, lic.id, tn, e.candidatos.findIndex(function (c) { return c.unico === id; })).ok);
      return lic.turnos[tn];
    };
    // Daniela no conduce: con su conductor de noche de baja, no factura nadie.
    let e = flota([true, false]);
    unico(e, 'daniela', e.licencias[1], 'dia');
    const noche = contratar(e, e.licencias[1], 'noche');
    assert.ok(!sim.puedeSaltarDia(e), 'el de noche trabajará esta noche');
    noche.baja = { hasta: 2 };
    assert.ok(sim.puedeSaltarDia(e), 'Daniela sola no factura');
    // La franja: a las 21:00 el de día ya acabó; El Pelado a doble turno, no.
    e = flota([true, false]);
    contratar(e, e.licencias[1], 'dia');
    assert.ok(!sim.puedeSaltarDia(e), 'por la mañana trabaja el de día');
    e.reloj.minutos = minutoDe(0, 21);
    assert.ok(sim.puedeSaltarDia(e), 'de noche ya no trabaja nadie');
    e.licencias[1].turnos.dia = null;
    unico(e, 'pelado', e.licencias[1], 'dia');
    assert.ok(!sim.puedeSaltarDia(e), 'El Pelado, solo en su coche, hace también la noche');
    // Con la Oficina: la licencia con un turno vacío no cuenta si su coche
    // está en el taller o si ese turno ya ha pasado.
    e = flota([true, false]);
    e.mejoras.oficina = 1;
    contratar(e, e.licencias[1], 'noche').baja = { hasta: 2 };
    assert.ok(!sim.puedeSaltarDia(e), 'puedes pasarte a su turno de día');
    e.licencias[1].averia = { hasta: 2 };
    assert.ok(sim.puedeSaltarDia(e), 'con el coche en el taller, no');
    e.licencias[1].averia = null;
    e.licencias[1].turnos.noche = null;
    contratar(e, e.licencias[1], 'dia');
    e.licencias[1].turnos.dia.baja = { hasta: 2 };
    e.reloj.minutos = minutoDe(0, 21);
    assert.ok(!sim.puedeSaltarDia(e), 'su turno de noche está libre y aún no ha pasado');
    // Sin volante (lo dejaste con la Oficina): si todo libra, se salta.
    e = flota([true, true]);
    e.mejoras.oficina = 1;
    contratar(e, e.licencias[0], 'dia'); contratar(e, e.licencias[0], 'noche');
    contratar(e, e.licencias[1], 'dia'); contratar(e, e.licencias[1], 'noche');
    assert.strictEqual(sim.ubicacionJugador(e), null);
    assert.ok(sim.puedeSaltarDia(e), 'sin volante y todo libra');
    assert.ok(sim.saltarAlCierre(e).ok);
    // Tu turno de día ya acabó y de noche no trabaja nadie: también se salta.
    e = flota([false]);
    assert.strictEqual(sim.ubicacionJugador(e).turno, 'dia');
    assert.ok(!sim.puedeSaltarDia(e), 'en tu turno trabajas tú');
    e.reloj.minutos = minutoDe(0, 21);
    assert.ok(sim.puedeSaltarDia(e), 'tu turno acabó y nadie hace la noche');
    e.reloj.minutos = minutoDe(0, 3);
    assert.ok(sim.puedeSaltarDia(e), 'de madrugada, igual');
    e.mejoras.oficina = 1;
    assert.ok(!sim.puedeSaltarDia(e), 'con la Oficina puedes pasarte a tu turno de noche');
    e.mejoras.oficina = 0;
    contratar(e, e.licencias[0], 'noche');
    assert.ok(!sim.puedeSaltarDia(e), 'el de noche trabaja');
    e.licencias[0].turnos.noche.baja = { hasta: 2 };
    assert.ok(sim.puedeSaltarDia(e), 'el de noche, de baja');
    assert.ok(sim.saltarAlCierre(e).ok);
    // Si tu turno es el de noche, a las 21:00 trabajas tú.
    e = flota([false]);
    const yo = e.licencias[0].turnos.dia;
    e.licencias[0].turnos.dia = null; e.licencias[0].turnos.noche = yo;
    assert.ok(!sim.puedeSaltarDia(e), 'tu noche aún no ha llegado');
    e.reloj.minutos = minutoDe(0, 21);
    assert.ok(!sim.puedeSaltarDia(e), 'de noche conduces tú');
  } finally {
    config.licencias.libranza = false;
  }
});

prueba('stats de la ficha: los mismos números que usa la simulación', function () {
  const e = conConductor();
  e.reloj.minutos = 22 * 60;                     // noche: trabaja su turno
  const t = e.licencias[0].turnos.noche;
  t.categoria = 'A';
  t.cualidad = 'madrugador';                     // solo de día: de noche no cuenta
  t.defecto = 'enfermizo';
  t.objetos = ['termo', 'ambientador'];
  t.xp = 300;
  const f = sim.factoresConductor(e, t);
  const stats = sim.statsConductor(e, t, 'noche');
  const de = function (lista, clave) { return lista.find(function (s) { return s.clave === clave; }); };
  const ev = config.eventos;
  cerca(de(stats, 'espera').valor, sim.topeConductor('espera', f.espera));
  const deDia = de(stats, 'espera').fuentes.find(function (x) { return x.nombre === 'Madrugador'; });
  assert.ok(deDia && deDia.soloTurno === 'dia' && deDia.cuenta === false, 'de noche Madrugador sale, pero no cuenta');
  cerca(de(stats, 'propina').valor, ev.propina.probCarrera * sim.topeConductor('propina', f.propina));
  cerca(de(stats, 'baja').valor, ev.baja.probTurno * sim.topeConductor('baja', f.baja));
  assert.ok(de(stats, 'baja').factor > 1, 'Enfermizo sube las bajas');
  cerca(de(stats, 'pinchazo').valor, ev.pinchazo.probTurno * sim.topeConductor('pinchazo', f.pinchazo));
  cerca(de(stats, 'hallazgo').valor, config.objetos.probHallazgo * sim.buscarCategoria('A').hallazgo);
  cerca(de(stats, 'limpieza').valor.minutos, ev.vomito.horasParado * 60 * sim.topeConductor('limpieza', f.limpieza));

  // Mejoras: las propinas suman probabilidad y la baja de Deflectores multiplica.
  e.dinero = 1e6;
  assert.ok(comprarConRequisitos(e, 'propinas').ok);
  assert.ok(comprarConRequisitos(e, 'deflectores').ok);
  const m = sim.modificadores(e);
  const con = sim.statsConductor(e, t, 'noche');
  cerca(de(con, 'propina').valor, ev.propina.probCarrera *
    sim.topeConductor('propina', (ev.propina.probCarrera + m.propinaProb) / ev.propina.probCarrera * f.propina));
  cerca(de(con, 'baja').valor, ev.baja.probTurno * sim.topeConductor('baja', f.baja * m.baja));
  assert.ok(de(con, 'baja').fuentes.some(function (x) { return x.tipo === 'mejora'; }));

  // En la reserva no hay turno: lo de día va marcado y no se suma.
  const reserva = de(sim.statsConductor(e, t, null), 'espera');
  const madrugador = reserva.fuentes.find(function (x) { return x.nombre === 'Madrugador'; });
  assert.ok(madrugador.soloTurno === 'dia' && madrugador.cuenta === false);
  assert.ok(sim.statsConductor(e, t, 'dia').find(function (s) { return s.clave === 'espera'; }).fuentes
    .find(function (x) { return x.nombre === 'Madrugador'; }).cuenta, 'de día sí cuenta');
});

prueba('los candidatos cambian cada día, al cerrar la caja', function () {
  const e = sim.crearEstadoInicial(0);
  e.ajustes.pararAlCierre = true;
  const antes = JSON.stringify(sim.candidatos(e));
  e.reloj.minutos = config.reloj.minutoCierreCaja - 60;
  sim.avanzar(e, segundosDe(e, 59));
  assert.strictEqual(JSON.stringify(e.candidatos), antes, 'durante el día se quedan');
  sim.avanzar(e, segundosDe(e, 2));
  assert.ok(sim.enPausa(e));
  assert.notStrictEqual(JSON.stringify(e.candidatos), antes, 'al cerrar, otros');
  assert.strictEqual(e.candidatos.length, config.conductores.candidatos);
});

prueba('rasgos: cada opuesto existe y nunca salen juntos (Pulcro/Guarro, Honrado/Aprovechado)', function () {
  const c = config.conductores;
  c.cualidades.forEach(function (q) {
    if (q.opuesto) assert.ok(c.defectos.some(function (d) { return d.id === q.opuesto; }), q.id + ': su opuesto existe');
  });
  assert.strictEqual(c.cualidades.find(function (q) { return q.id === 'pulcro'; }).opuesto, 'guarro');
  assert.strictEqual(c.cualidades.find(function (q) { return q.id === 'honrado'; }).opuesto, 'aprovechado');
  const e = sim.crearEstadoInicial(0);
  e.azar = 99;
  for (let i = 0; i < 2000; i++) {
    const r = sim.sortearRasgos(e, null, 'B');
    const q = c.cualidades.find(function (x) { return x.id === r.cualidad; });
    assert.ok(r.defecto !== q.opuesto && r.defecto2 !== q.opuesto, q.nombre + ' con su opuesto');
  }
});

prueba('topes que crecen: con la categoría y el nivel, solo hacia lo bueno', function () {
  const xp = config.conductores.niveles.experiencia;
  const quien = function (cat, nivel) { return { quien: 'conductor', categoria: cat, xp: xp[nivel - 1] }; };
  const base = config.conductores.topes, extremo = config.conductores.topesAbiertos.extremo;
  // Un B de nivel 1 tiene los topes de siempre; tu turno, también.
  assert.deepStrictEqual(sim.topesDe('espera', quien('B', 1)), base.espera);
  assert.deepStrictEqual(sim.topesDe('espera', { quien: 'jugador' }), base.espera);
  // Un LEGENDARIO de nivel 10 llega al extremo del lado bueno; el malo no se mueve.
  const l = quien('L', 10);
  cerca(sim.aperturaTopes(l), 1);
  cerca(sim.topesDe('espera', l)[0], extremo.espera);
  assert.strictEqual(sim.topesDe('espera', l)[1], base.espera[1], 'lo malo sigue frenado');
  cerca(sim.topesDe('propina', l)[1], extremo.propina);
  assert.strictEqual(sim.topesDe('propina', l)[0], base.propina[0]);
  // Crece con la categoría y con el nivel.
  const espera = function (cat, nivel) { return sim.topesDe('espera', quien(cat, nivel))[0]; };
  assert.ok(espera('B', 10) < espera('B', 1), 'el nivel abre');
  assert.ok(espera('S', 1) < espera('A', 1) && espera('L', 1) < espera('S+', 1), 'la categoría abre');
  // El tope de cada conductor manda en lo que usa la simulación.
  assert.strictEqual(sim.topeConductor('espera', 0.01, l), sim.topesDe('espera', l)[0]);
  // Y sale en sus estadísticas.
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  Object.assign(t, { categoria: 'L', xp: 1e9 });
  const st = sim.statsConductor(e, t, 'noche').find(function (x) { return x.clave === 'espera'; });
  cerca(st.limite, extremo.espera);
});

prueba('la Oficina de gestión rebaja lo que se quedan los conductores', function () {
  const e = sim.crearEstadoInicial(0);
  cerca(sim.porcentajeConductor(e), config.conductores.porcentaje);
  e.dinero = 100000;
  assert.ok(comprarConRequisitos(e, 'oficina').ok);
  const oficina = config.mejoras.find(function (m) { return m.id === 'oficina'; });
  cerca(sim.porcentajeConductor(e), config.conductores.porcentaje * oficina.efecto.porcentajeConductor);
  assert.ok(sim.porcentajeConductor(e) < config.conductores.porcentaje);
});

prueba('«Siguiente» propone crecer: flota primero, luego licencia y solo mejoras baratas', function () {
  const e = sim.crearEstadoInicial(0, function () { return 0.5; });
  e.dinero = 0;
  // Con un turno libre, solo el conductor.
  assert.strictEqual(sim.objetivoCompra(e).tipo, 'conductor');
  e.dinero = 1e6;
  sim.contratarConductor(e, e.licencias[0].id, 'noche');
  e.dinero = 0;
  const crecer = sim.precioLicencia(e) + config.vehiculos.modelos[config.vehiculos.modeloInicial].precio;
  const lista = sim.comprasParaObjetivo(e);
  assert.ok(lista.some(function (x) { return x.tipo === 'licencia'; }));
  assert.ok(lista.every(function (x) { return x.tipo === 'licencia' || x.precio <= config.objetivo.mejorasHasta * crecer; }),
    'ninguna mejora cara');
  // Con todas las mejoras baratas compradas, la licencia.
  e.dinero = 1e6;
  lista.forEach(function (x) { if (x.tipo === 'mejora') sim.comprarMejora(e, x.mejora); });
  for (let i = 0; i < 20; i++) {
    sim.comprasParaObjetivo(e).forEach(function (x) { if (x.tipo === 'mejora') sim.comprarMejora(e, x.mejora); });
  }
  e.dinero = 0;
  assert.strictEqual(sim.objetivoCompra(e).tipo, 'licencia');
  // Al comprarla, el coche que le falta pasa delante.
  e.dinero = 1e6;
  sim.comprarLicencia(e);
  assert.strictEqual(sim.objetivoCompra(e, 'licencia-2').tipo, 'coche', 'la fija ya no vale si falta un coche');
});

prueba('RRHH: cada nivel suma 1 y sube la categoría de los candidatos (no la de los objetos)', function () {
  const rrhh = config.mejoras.find(function (m) { return m.id === 'rrhh'; });
  rrhh.niveles.forEach(function (n) {
    const suma = Object.keys(n.efecto.pesosCandidatos).reduce(function (a, k) { return a + n.efecto.pesosCandidatos[k]; }, 0);
    cerca(suma, 1);
  });
  const media = function (e) {
    const orden = config.categorias.map(function (c) { return c.id; });
    let total = 0;
    for (let i = 0; i < 400; i++) {
      sim.sortearCandidatos(e).forEach(function (x) { total += orden.indexOf(x.categoria); });
    }
    return total / 1200;
  };
  const e = sim.crearEstadoInicial(0);
  e.azar = 12345;
  const antes = media(e);
  e.dinero = 1e6;
  assert.ok(comprarConRequisitos(e, 'rrhh').ok);
  for (let n = 2; n <= rrhh.niveles.length; n++) assert.ok(sim.comprarMejora(e, 'rrhh').ok);
  const despues = media(e);
  assert.ok(despues > antes + 1, 'candidatos mejores: ' + antes.toFixed(2) + ' → ' + despues.toFixed(2));
  cerca(sim.pesosCandidatos(e).B, rrhh.niveles[rrhh.niveles.length - 1].efecto.pesosCandidatos.B);
});

prueba('combinar: 3 objetos B dan uno al azar de la categoría A', function () {
  const e = sim.crearEstadoInicial(0);
  e.objetos = { ambientador: 2, cojin: 1, termo: 1, gps: 1 };
  // Gasta las copias del elegido y luego el que más se repite.
  assert.deepStrictEqual(sim.objetosParaCombinar(e, 'cojin'), ['cojin', 'ambientador', 'ambientador']);
  assert.strictEqual(sim.objetosParaCombinar(e, 'gps'), null, 'con un A solo no hay bastantes');
  const r = sim.combinarObjetos(e, 'cojin');
  assert.ok(r.ok, r.mensaje);
  assert.strictEqual(sim.buscarObjeto(r.objeto).categoria, 'A');
  assert.strictEqual(e.objetos.ambientador, 0);
  assert.strictEqual(e.objetos.cojin, 0);
  assert.strictEqual(e.objetos.termo, 1, 'el resto sigue');
  assert.strictEqual(sim.objetosEnAlmacen(e), 3);
  // Los LEGENDARIOS no se combinan.
  e.objetos = { paconi: 3 };
  assert.ok(!sim.combinarObjetos(e, 'paconi').ok);
  // Al dejar hueco entra lo de la bandeja.
  e.objetos = { ambientador: 10 };
  e.bandeja = [{ id: 'gps', conductor: 'Ana' }];
  assert.ok(sim.combinarObjetos(e, 'ambientador').ok);
  assert.strictEqual(e.bandeja.length, 0);
  assert.strictEqual(e.objetos.gps >= 1, true);
});

prueba('combinar: 3 B, 4 A, 4 S o 5 S+, y eliges cuáles se gastan', function () {
  const n = config.objetos.combinar;
  assert.deepStrictEqual([n.B, n.A, n.S, n['S+']], [3, 4, 4, 5]);
  assert.strictEqual(sim.cuantosParaCombinar('L'), 0, 'los LEGENDARIOS no se combinan');
  const e = sim.crearEstadoInicial(0);
  // Con 3 A no llega (hacen falta 4).
  e.objetos = { gps: 2, manometro: 1 };
  assert.strictEqual(sim.objetosParaCombinar(e, 'gps'), null);
  assert.ok(!sim.combinarObjetos(e, 'gps').ok);
  // Eliges: 1 GPS y 3 manometros, aunque haya más GPS.
  e.objetos = { gps: 3, manometro: 3, linterna: 1 };
  assert.ok(!sim.combinarObjetos(e, 'gps', 'gps,manometro,manometro').ok, 'tienen que ser 4');
  assert.ok(!sim.combinarObjetos(e, 'gps', 'gps,manometro,manometro,termo').ok, 'de la misma categoría');
  assert.ok(!sim.combinarObjetos(e, 'gps', 'linterna,linterna,manometro,manometro').ok, 'solo los que tienes');
  const r = sim.combinarObjetos(e, 'gps', 'gps,manometro,manometro,manometro');
  assert.ok(r.ok, r.mensaje);
  assert.strictEqual(sim.buscarObjeto(r.objeto).categoria, 'S');
  assert.strictEqual(e.objetos.gps, 2, 'se quedan los GPS que no elegiste');
  assert.strictEqual(e.objetos.manometro, 0);
  assert.strictEqual(e.objetos.linterna, 1);
  // Un LEGENDARIO cuesta 5 S+.
  e.objetos = { gato: 4, detector: 1 };
  const l = sim.combinarObjetos(e, 'gato', ['gato', 'gato', 'gato', 'gato', 'detector']);
  assert.ok(l.ok, l.mensaje);
  assert.strictEqual(sim.buscarObjeto(l.objeto).categoria, 'L');
});

prueba('hallazgo y suerte: objetos y Urraca encuentran más y mejor, con tope', function () {
  const e = flotaDe(1);
  e.reloj.minutos = 22 * 60;
  const t = e.licencias[0].turnos.noche;
  Object.assign(t, { categoria: 'B', cualidad: null, defecto: null, defecto2: null, xp: 0, objetos: [] });
  const de = function (clave) { return sim.statsConductor(e, t, 'noche').find(function (x) { return x.clave === clave; }); };
  cerca(de('hallazgo').valor, config.objetos.probHallazgo);
  assert.strictEqual(de('suerte'), undefined, 'sin suerte no sale la fila');
  t.objetos = ['linterna'];
  cerca(de('hallazgo').valor, config.objetos.probHallazgo * sim.buscarObjeto('linterna').efecto.hallazgo);
  t.objetos = ['detector'];
  cerca(sim.probSubir(t), sim.buscarObjeto('detector').efecto.suerte - 1);
  cerca(de('suerte').valor, sim.probSubir(t));
  // La suerte tiene tope.
  t.cualidad = 'urraca';
  t.objetos = ['detector', 'gato'];
  cerca(sim.probSubir(t), config.conductores.topes.suerte[1] - 1);
  // Con suerte, lo encontrado sube de categoría más a menudo.
  function media(objetos) {
    const orden = config.categorias.map(function (c) { return c.id; });
    const x = flotaDe(1);
    x.reloj.minutos = 22 * 60;
    x.azar = 777;
    const tt = x.licencias[0].turnos.noche;
    Object.assign(tt, { categoria: 'B', cualidad: null, defecto: null, defecto2: null, objetos });
    x.objetos = {};
    let suma = 0, n = 0;
    for (let i = 0; i < 3000; i++) {
      x.objetos = {};
      x.bandeja = [];
      sim.forzarEvento(x, 'hallazgo');
      sim.hallazgo(x, { eventos: [] }, tt);
      Object.keys(x.objetos).forEach(function (id) { suma += orden.indexOf(sim.buscarObjeto(id).categoria); n++; });
    }
    return suma / n;
  }
  assert.ok(media(['detector']) > media([]) + 0.15, 'con detector, mejores objetos');
});

prueba('cada rama de mejoras es una cadena: solo la primera no pide nada', function () {
  config.ramasMejoras.forEach(function (r) {
    const rama = config.mejoras.filter(function (m) { return m.rama === r.id; });
    assert.strictEqual(rama.filter(function (m) { return !m.requiere; }).length, 1, r.id + ': una sola raíz');
    rama.forEach(function (m, i) {
      if (i > 0) assert.strictEqual(m.requiere, rama[i - 1].id, m.id + ' pide la anterior de su rama');
    });
  });
});

prueba('Antes → después: lo que cambiaría comprar una mejora, sin tocar la partida', function () {
  const e = flotaDe(1);
  e.mejoras.limpieza = 1;
  const antes = JSON.stringify(e.mejoras);
  const r = sim.modificadoresTrasComprar(e, 'resenas');
  cerca(r.antes.demanda, 1.05, 1e-9);
  cerca(r.despues.demanda, 1.05 * 1.05, 1e-9);
  assert.strictEqual(r.zona, null);
  assert.strictEqual(JSON.stringify(e.mejoras), antes, 'la partida no cambia');
  // La de una sola zona, con los valores de esa zona.
  const o = sim.modificadoresTrasComprar(e, 'paradaOcio');
  assert.strictEqual(o.zona, 'ocio');
  assert.ok(o.despues.busqueda < o.antes.busqueda);
  // Con niveles, el siguiente; entera, null.
  const t = config.mejoras.find(function (m) { return m.id === 'taquillas'; });
  e.mejoras.taquillas = t.niveles.length;
  assert.strictEqual(sim.modificadoresTrasComprar(e, 'taquillas'), null);
});

prueba('Tu flota con las mejoras: sin mejoras y ahora, también por zona', function () {
  const e = flotaDe(1);
  const fila = function (clave) { return sim.valoresFlota(e).find(function (f) { return f.clave === clave; }); };
  assert.strictEqual(fila('demanda').sin, 1);
  // Las subfilas de zona salen aunque aún no tengas la mejora (Iván, 02-12-2026).
  assert.ok(fila('busqueda').zonas.some(function (z) { return z.zona === 'ocio' && z.ahora === 1; }));
  assert.ok(fila('busqueda').zonas.some(function (z) { return z.zona === 'centro'; }));
  assert.strictEqual(fila('demanda').ahora, 1);
  e.mejoras.limpieza = 1;
  e.mejoras.asesoria = 1;
  e.mejoras.propinas = 1;
  cerca(fila('demanda').ahora, 1.05, 1e-9);
  assert.deepStrictEqual(fila('finiquito').ahora, { min: 0, max: 0 });
  assert.ok(fila('propinaProb').ahora > fila('propinaProb').sin);
  // La de una sola zona sale en su subfila, no en el total.
  e.mejoras.paradaOcio = 1;
  const busqueda = fila('busqueda');
  assert.strictEqual(busqueda.ahora, 1);
  const ocio = busqueda.zonas.find(function (z) { return z.zona === 'ocio'; });
  assert.ok(ocio && ocio.ahora < 1);
  // La cola, solo la de Barajas.
  e.mejoras.colaBarajas = 1;
  assert.ok(fila('cola').ahora < 1);
});

prueba('Propinas y recompensas: el conductor se queda su parte y cuentan en su facturado', function () {
  const e = flotaDe(1);
  e.reloj.minutos = 22 * 60;                     // noche: trabaja el conductor
  const t = e.licencias[0].turnos.noche;
  Object.assign(t, { categoria: 'B', cualidad: null, cualidad2: null, defecto: null, defecto2: null, objetos: [] });
  e.eventosForzados = [{ tipo: 'propina' }, { tipo: 'objeto', arg: '1' }];
  const conductoresAntes = e.caja.hoy.conductores;
  // Hasta que acabe su primera carrera.
  let vueltas = 0;
  while (!(t.carreras > 0) && vueltas++ < 2000) sim.avanzar(e, 0.05);
  assert.ok(t.carreras > 0, 'ha terminado una carrera');
  const extras = e.caja.hoy.extras;
  assert.ok(extras > 0, 'propina y recompensa');
  const pagado = e.caja.hoy.conductores - conductoresAntes;
  cerca(pagado, (e.caja.hoy.ingresos + extras) * sim.porcentajeConductor(e), 1e-6);
  cerca(t.facturado, e.caja.hoy.ingresos + extras, 1e-6);
  cerca(e.caja.hoy.porConductor[t.id], t.facturado, 1e-6);
});

prueba('Tope de propinas: solo lo del conductor; con todas las mejoras, un objeto sigue sumando', function () {
  const e = flotaDe(1);
  config.mejoras.forEach(function (m) { if (!m.requiereTodas) e.mejoras[m.id] = m.niveles ? m.niveles.length : 1; });
  const t = e.licencias[0].turnos.noche;
  Object.assign(t, { categoria: 'B', cualidad: null, cualidad2: null, cualidad3: null, defecto: null, defecto2: null, objetos: [] });
  const prob = function () { return sim.statsConductor(e, t, 'noche').find(function (x) { return x.clave === 'propina'; }).valor; };
  const sinNada = prob();
  const base = config.eventos.propina.probCarrera;
  cerca(sinNada, base + sim.modificadores(e).propinaProb, 1e-9);
  t.objetos = ['ambientador'];
  cerca(prob(), sinNada * config.objetos.lista.find(function (o) { return o.id === 'ambientador'; }).efecto.propina, 1e-9);
});

prueba('A las 7:00 se cobran enteras las carreras con el cliente a bordo', function () {
  const e = flotaDe(3);
  let ultimo = null, cierres = 0, cobradas = 0;
  for (let i = 0; i < 12 * sim.segundosPorDia(e) / 0.25; i++) {
    const antes = e.totales.carreras;
    sim.avanzar(e, 0.25);
    if (e.caja.ayer && e.caja.ayer.dia !== ultimo) {
      ultimo = e.caja.ayer.dia;
      cierres++;
      const cierre = config.reloj.minutoCierreCaja + (e.caja.ayer.dia + 1) * sim.MIN_DIA;
      e.licencias.forEach(function (l) {
        ['dia', 'noche'].forEach(function (tn) {
          const c = l.turnos[tn] && l.turnos[tn].carrera;
          assert.ok(!c || c.vacio || c.finEspera >= cierre, 'nadie lleva a bordo un cliente de la jornada de antes');
        });
      });
      if (e.totales.carreras > antes) cobradas++;
    }
  }
  assert.ok(cierres >= 10);
  assert.ok(cobradas >= 1, 'alguna noche se cobra una carrera justo al cierre');
});

prueba('Tierlist: cada objeto y cada rasgo, una vez (menos el Mapa del Metro y los Colines)', function () {
  const t = config.tierlist;
  const ids = function (filas) { return [].concat.apply([], filas.map(function (f) { return f.items.map(function (x) { return x[0]; }); })); };
  const objetos = ids(t.objetos), rasgos = ids(t.cualidades).concat(ids(t.defectos));
  const esperados = config.objetos.lista.map(function (o) { return o.id; }).filter(function (id) { return id !== 'mapaMetro' && id !== 'colines'; });
  assert.deepStrictEqual(objetos.slice().sort(), esperados.slice().sort());
  const todosRasgos = config.conductores.cualidades.concat(config.conductores.defectos).map(function (r) { return r.id; });
  assert.deepStrictEqual(rasgos.slice().sort(), todosRasgos.slice().sort());
});

prueba('Reunión de los lunes: cada carrera de tus conductores te da el doble de experiencia', function () {
  function xpDeConductores(conMejora) {
    const e = flotaDe(1);
    e.azar = 7;
    if (conMejora) e.mejoras.reunionLunes = 1;
    const t = e.licencias[0].turnos.noche;
    e.personaje.xp = 0;
    sim.avanzar(e, segundosDe(e, 24 * 60));
    return { xp: e.personaje.xp, carreras: t.carreras };
  }
  const sin = xpDeConductores(false), con = xpDeConductores(true);
  const p = config.personaje.experiencia.carreraConductor;
  assert.ok(sin.carreras > 0);
  assert.strictEqual(sin.xp, sin.carreras * p);
  assert.strictEqual(con.xp, con.carreras * p * 2);
});

prueba('partidas de antes: quien tenía el Seguro a todo riesgo tiene la Reunión de los lunes', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(1);
  viejo.version = 47;
  viejo.mejoras = { gestoria: 3, todoRiesgo: 1, chapa: 1 };
  const m = globalThis.Libre.guardado.migrar(viejo).mejoras;
  assert.strictEqual(m.reunionLunes, 1);
  assert.strictEqual(m.todoRiesgo, undefined);
  assert.strictEqual(m.chapa, 1);
});

prueba('Un contrato diferente: al cerrar la caja, un tanto por cada km de tus conductores', function () {
  const e = flotaDe(2);
  e.mejoras.contratoKm = 1;
  for (let i = 0; i < 2000 && !e.caja.ayer; i++) sim.avanzar(e, 0.25);
  const ayer = e.caja.ayer;
  const inc = ayer.incidencias.kmContrato;
  const km = Object.keys(ayer.kmPorConductor).reduce(function (s, k) { return s + ayer.kmPorConductor[k]; }, 0);
  assert.ok(km > 0 && inc, 'hay km y se cobran');
  cerca(inc.importe, km * config.mejoras.find(function (m) { return m.id === 'contratoKm'; }).efecto.kmContrato, 1e-6);
  cerca(sim.ganadoMejora(e, 'contratoKm'), inc.importe, 1e-6);
});

prueba('partidas de antes: quien tenía el Diagnóstico por ordenador recupera lo que pagó', function () {
  require('../js/guardado.js');
  const viejo = flotaDe(1);
  viejo.version = 48;
  viejo.dinero = 100;
  viejo.mejoras = { climatizador: 1, diagnostico: 1, asientosFlota: 1 };
  const e = globalThis.Libre.guardado.migrar(viejo);
  assert.strictEqual(e.mejoras.diagnostico, undefined);
  assert.strictEqual(e.dinero, 20100);
  assert.strictEqual(e.mejoras.asientosFlota, 1);
});

prueba('Asesoría laboral: despedir sale gratis (Iván, 02-12-2026)', function () {
  const e = flotaDe(1);
  e.dinero = 1e6;
  const l = e.licencias[0];
  const t = l.turnos.noche || l.turnos.dia;
  assert.ok(sim.costeDespido(t, e) > 0, 'sin ella, finiquito');
  e.mejoras.asesoria = 1;
  assert.strictEqual(sim.costeDespido(t, e), 0);
  const antes = e.dinero;
  assert.ok(sim.despedirConductor(e, l.id, l.turnos.noche === t ? 'noche' : 'dia').ok);
  assert.strictEqual(e.dinero, antes);
});

prueba('«Siguiente» propone el Curso de zonas y RRHH a partir de 3 licencias', function () {
  const e = flotaDe(2);
  const ids = function () { return sim.comprasParaObjetivo(e).map(function (x) { return x.mejora; }); };
  assert.ok(ids().indexOf('gestionZonas') === -1, 'con 2 licencias, no');
  e.dinero = 1e6;
  sim.comprarLicencia(e);
  const l = e.licencias[2];
  sim.comprarVehiculo(e, l.id);
  sim.contratarConductor(e, l.id, 'dia');
  sim.contratarConductor(e, l.id, 'noche');
  comprarConRequisitos(e, 'jornadaLarga');
  assert.ok(ids().indexOf('taquillas') !== -1, 'con 3, lo que va antes en su rama (Taquillas, cara para «Siguiente»)');
  comprarConRequisitos(e, 'taquillas');
  // Desde el 02-12-2026: Taquillas, Máquina de café, RRHH y el Curso, justo antes de la Oficina.
  assert.ok(ids().indexOf('cafeCochera') !== -1, 'y luego la Máquina de café');
  assert.ok(sim.comprarMejora(e, 'cafeCochera').ok);
  assert.ok(ids().indexOf('rrhh') !== -1, 'y luego RRHH');
  assert.ok(sim.comprarMejora(e, 'rrhh').ok);
  assert.ok(ids().indexOf('gestionZonas') !== -1, 'y luego el Curso');
});

prueba('Publicidad en el taxi: al cerrar la caja cobra por cada carrera del día', function () {
  const e = flotaDe(1);
  e.dinero = 1e6;
  assert.ok(comprarConRequisitos(e, 'publicidad').ok);
  const porCarrera = config.mejoras.find(function (m) { return m.id === 'publicidad'; }).niveles[0].efecto.publicidad;
  for (let i = 0; i < 5000 && !e.caja.ayer; i++) sim.avanzar(e, 0.1);
  const ayer = e.caja.ayer;
  assert.ok(ayer.carreras > 0);
  cerca(ayer.incidencias.publicidad.importe, Math.round(ayer.carreras) * porCarrera);
  assert.ok(ayer.extras >= ayer.incidencias.publicidad.importe);
});

prueba('Grúa propia: un pinchazo sin rueda para una hora y cuesta la mitad', function () {
  const e = flotaDe(1);
  e.reloj.minutos = 22 * 60;
  e.dinero = 1e6;
  assert.ok(comprarConRequisitos(e, 'grua').ok);
  const t = e.licencias[0].turnos.noche;
  t.objetos = [];
  sim.forzarEvento(e, 'pinchazo');
  cerca(e.caja.hoy.incidencias.pinchazo.importe, -config.eventos.pinchazo.coste * 0.5);
  const horas = (t.paradoHasta - e.reloj.minutos) * sim.factorJornada(e) / 60;
  cerca(horas, 1, 0.01);
});

prueba('coches y alquiler suben un 10 % por cada coche propio; renovar y reponer, al precio del último', function () {
  const e = flotaDe(1);
  const v = config.vehiculos, base = v.modelos[v.modeloInicial].precio, f = v.factorSubida;
  assert.strictEqual(sim.cochesPropios(e), 1);
  cerca(sim.precioCoche(e), base);
  cerca(sim.precioAlquiler(e), v.alquiler.precio);
  e.empresa = { nombre: 'Prueba SL', jornada: 0 };   // sin el trámite de la SL
  for (let i = 0; i < 4; i++) { assert.ok(sim.comprarLicencia(e).ok); assert.ok(sim.comprarVehiculo(e, e.licencias[e.licencias.length - 1].id).ok); }
  assert.strictEqual(sim.cochesPropios(e), 5);
  cerca(sim.precioCoche(e), Math.round(base * Math.pow(f, 4)));
  cerca(sim.precioCoche(e, true), Math.round(base * Math.pow(f, 3)));
  cerca(sim.precioAlquiler(e), Math.round(v.alquiler.precio * Math.pow(f, 4)));
  // Un coche de alquiler no cuenta: tras una avería definitiva, reponer
  // cuesta lo que costaba antes de romperse.
  sim.comprarLicencia(e);
  const nueva = e.licencias[e.licencias.length - 1];
  assert.ok(sim.alquilarCoche(e, nueva.id).ok);
  assert.strictEqual(sim.cochesPropios(e), 5);
  e.licencias[0].vehiculo = null;
  cerca(sim.precioCoche(e), Math.round(base * Math.pow(f, 3)));
});

prueba('lo que te ha hecho ganar cada mejora (idea 16): combustible, seguro, Leasing y Publicidad', function () {
  const e = flotaDe(2);
  ['conduccionEficiente', 'hibridos', 'seguroFlota', 'leasing', 'publicidad'].forEach(function (id) {
    assert.ok(comprarConRequisitos(e, id).ok, id);
  });
  const fConduc = config.mejoras.find(function (m) { return m.id === 'conduccionEficiente'; }).efecto.consumo;
  const fHib = config.mejoras.find(function (m) { return m.id === 'hibridos'; }).efecto.consumoCombustion;
  assert.strictEqual(sim.cuentaDeMejora('conduccionEficiente'), 'ahorrado');
  assert.strictEqual(sim.cuentaDeMejora('publicidad'), 'ganado');
  assert.strictEqual(sim.cuentaDeMejora('callejero'), null, 'las difíciles no se cuentan');
  // Combustible: cada una, lo que habrías pagado de más sin ella.
  const combustibleAntes = e.caja.hoy.combustible;
  for (let i = 0; i < 40; i++) sim.avanzar(e, 0.5);   // 20 s, sin cerrar la caja
  const pagado = e.caja.hoy.combustible - combustibleAntes;
  assert.ok(pagado > 0);
  cerca(sim.ganadoMejora(e, 'conduccionEficiente'), pagado * (1 / fConduc - 1), 0.01);
  cerca(sim.ganadoMejora(e, 'hibridos'), pagado * (1 / fHib - 1), 0.01);
  assert.strictEqual(sim.ganadoMejora(e, 'callejero'), 0);
  // Leasing: al comprar un coche, lo que costaría sin el descuento.
  e.empresa = { nombre: 'Prueba SL', jornada: 0 };
  sim.comprarLicencia(e);
  const precio = sim.precioCoche(e);
  const fLeasing = config.mejoras.find(function (m) { return m.id === 'leasing'; }).efecto.precioCoche;
  assert.ok(sim.comprarVehiculo(e, e.licencias[e.licencias.length - 1].id).ok);
  cerca(sim.ganadoMejora(e, 'leasing'), precio * (1 / fLeasing - 1), 0.01);
  // Seguro y Publicidad, al cerrar la caja.
  const seguroAntes = sim.ganadoMejora(e, 'seguroFlota');
  for (let i = 0; i < 4000 && e.reloj.minutos < 31 * 60; i++) sim.avanzar(e, 0.5);
  assert.ok(sim.ganadoMejora(e, 'seguroFlota') > seguroAntes, 'el seguro ahorra al cerrar');
  assert.ok(sim.ganadoMejora(e, 'publicidad') > 0, 'la publicidad cobra al cerrar');
});

prueba('Gestoría propia (idea 18): pide la SL y rebaja su tasa diaria por niveles', function () {
  const e = flotaDe(3);
  assert.ok(comprarConRequisitos(e, 'leasing').ok);
  const g = config.mejoras.find(function (m) { return m.id === 'gestoria'; });
  assert.strictEqual(g.rama, 'taller');
  assert.ok(sim.faltaParaMejora(e, g).sociedad, 'sin SL, falta montarla');
  assert.ok(!sim.comprarMejora(e, 'gestoria').ok);
  assert.ok(sim.montarSociedad(e, 'Prueba SL').ok);
  const sinGestoria = sim.costeSociedadDiario(e);
  assert.ok(sinGestoria > 0);
  g.niveles.forEach(function (n, i) {
    assert.ok(sim.comprarMejora(e, 'gestoria').ok, 'nivel ' + (i + 1));
    cerca(sim.costeSociedadDiario(e), sinGestoria * n.efecto.tasaSociedad);
  });
  assert.strictEqual(sim.cuentaDeMejora('gestoria'), 'ahorrado');
  // Lo ahorrado se apunta al cerrar la caja.
  for (let i = 0; i < 4000 && sim.ganadoMejora(e, 'gestoria') === 0; i++) sim.avanzar(e, 0.5);
  cerca(sim.ganadoMejora(e, 'gestoria'), sim.costeSociedadDiario(e) * (1 / g.niveles[2].efecto.tasaSociedad - 1), 0.01);
});

prueba('Cazatalentos (idea 11): buscar otros candidatos, cada vez el doble y de vuelta al cerrar la caja', function () {
  const e = flotaDe(1);
  const r = config.conductores.rebuscar;
  assert.ok(!sim.rebuscarCandidatos(e).ok, 'sin la mejora, no');
  assert.ok(comprarConRequisitos(e, 'cazatalentos').ok);
  assert.strictEqual(config.mejoras.find(function (m) { return m.id === 'cazatalentos'; }).requiere, 'incognito');
  cerca(sim.precioRebuscar(e), r.precioBase);
  const antes = JSON.stringify(e.candidatos);
  let dinero = e.dinero;
  assert.ok(sim.rebuscarCandidatos(e).ok);
  cerca(e.dinero, dinero - r.precioBase);
  assert.notStrictEqual(JSON.stringify(e.candidatos), antes, 'salen otros');
  cerca(sim.precioRebuscar(e), r.precioBase * r.factor);
  dinero = e.dinero;
  assert.ok(sim.rebuscarCandidatos(e).ok);
  cerca(e.dinero, dinero - r.precioBase * r.factor);
  cerca(sim.precioRebuscar(e), r.precioBase * r.factor * r.factor);
  e.dinero = 1;
  assert.ok(!sim.rebuscarCandidatos(e).ok, 'sin dinero, no');
  e.dinero = 1e6;
  for (let i = 0; i < 4000 && e.rebuscasHoy > 0; i++) sim.avanzar(e, 0.5);
  cerca(sim.precioRebuscar(e), r.precioBase, 0.001);
});

prueba('cansancio: trabajar gasta energía y a 0 el conductor descansa 30 min de juego', function () {
  const e = flotaDe(1);
  const c = config.cansancio;
  const t = e.licencias[0].turnos.noche;
  e.reloj.minutos = 20 * 60;                               // su turno
  assert.strictEqual(sim.energia(e, t), c.maximo, 'empieza el turno lleno');
  let paso = 0;
  while (t.motivoParada !== 'descanso' && paso++ < 20000) sim.avanzar(e, 0.05);
  assert.strictEqual(t.motivoParada, 'descanso', 'acaba descansando');
  cerca(t.paradoHasta - e.reloj.minutos, c.descansoMinutos, 1);
  assert.strictEqual(sim.energia(e, t), c.maximo, 'vuelve con la barra llena');
  assert.ok(!t.carrera, 'sin cliente mientras descansa');
  // Gasta por minuto de juego: con pasajero más que buscando.
  const g = c.gastoPorMinuto;
  assert.ok(g.pasajero > g.buscando && g.buscando > g.cola);
  // Otro turno, otra barra: llena.
  e.reloj.minutos += 12 * 60;
  assert.strictEqual(sim.energia(e, t), c.maximo);
});

prueba('cansancio: tú también te cansas con tus carreras y descansas', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 77;
  e.reloj.minutos = 8 * 60;
  let paso = 0;
  while (e.jugador.motivoParada !== 'descanso' && paso++ < 40000) {
    if (!e.jugador.carrera) sim.buscarCliente(e, azarFijo(0.5));
    sim.avanzar(e, 0.05);
  }
  assert.strictEqual(e.jugador.motivoParada, 'descanso');
  assert.ok(!sim.buscarCliente(e, azarFijo(0.5)).ok, 'descansando no se busca cliente');
  assert.strictEqual(sim.energia(e, e.jugador), config.cansancio.maximo);
});

prueba('cansancio: Climatizador y Máquina de café valen para toda la flota, también para ti', function () {
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  const base = config.cansancio.descansoMinutos;
  cerca(sim.minutosDescanso(e, t), base);
  const cafe = config.mejoras.find(function (m) { return m.id === 'cafeCochera'; });
  assert.ok(comprarConRequisitos(e, 'cafeCochera').ok);
  cerca(sim.minutosDescanso(e, t), base * cafe.niveles[0].efecto.descanso, 0.01);
  cerca(sim.minutosDescanso(e, e.jugador), base * cafe.niveles[0].efecto.descanso, 0.01, 'tú también');
  assert.ok(sim.comprarMejora(e, 'cafeCochera').ok);
  cerca(sim.minutosDescanso(e, t), base * cafe.niveles[1].efecto.descanso, 0.01);
  assert.ok(sim.minutosDescanso(e, t) < base * cafe.niveles[0].efecto.descanso);
  const antes = sim.statsConductor(e, t, 'noche').find(function (s) { return s.clave === 'cansancio'; }).factor;
  assert.ok(comprarConRequisitos(e, 'climatizador').ok);
  const cansancio = sim.statsConductor(e, t, 'noche').find(function (s) { return s.clave === 'cansancio'; });
  const clima = config.mejoras.find(function (m) { return m.id === 'climatizador'; }).efecto.cansancio;
  assert.ok(clima < 1);
  cerca(cansancio.factor, antes * clima, 0.001);
  assert.ok(cansancio.fuentes.some(function (f) { return f.tipo === 'mejora' && f.nombre === 'Climatizador bizona'; }));
});

prueba('exportar comprime (LIBRE2…), importar da la misma partida, y los textos de antes siguen valiendo', function () {
  require('../js/guardado.js');
  const g = globalThis.Libre.guardado;
  const e = flotaDe(3);
  e.empresa = { nombre: 'Taxis Ñandú SL', jornada: 0 };   // con acentos
  e.objetos = { porras: 1, antifaz: 2 };
  for (let i = 0; i < 200; i++) sim.avanzar(e, 0.5);
  const texto = g.exportar(e);
  assert.ok(texto.indexOf('LIBRE2') === 0, 'formato nuevo');
  const antiguo = Buffer.from(JSON.stringify(e), 'utf8').toString('base64');
  assert.ok(texto.length < antiguo.length / 2, texto.length + ' frente a ' + antiguo.length);
  assert.deepStrictEqual(g.importar(texto), JSON.parse(JSON.stringify(e)), 'la misma partida');
  // Pegado con saltos, espacios y comillas, como desde el móvil.
  const sucio = '«' + texto.slice(0, 40) + '\n  ' + texto.slice(40, 200) + '\u00a0' + texto.slice(200) + '»';
  assert.deepStrictEqual(g.importar(sucio), JSON.parse(JSON.stringify(e)));
  // El formato de antes (el JSON en base64) sigue entrando.
  assert.deepStrictEqual(g.importar(antiguo), JSON.parse(JSON.stringify(e)));
  // Cortado: avisa y no carga nada.
  assert.throws(function () { g.importar(texto.slice(0, texto.length - 30)); }, /incompleto/);
});

prueba('racha: encadenar carreras sube el importe un 1 % cada una, hasta +10 %, y se corta al despistarte', function () {
  const r = config.racha;
  const e = sim.crearEstadoInicial(0);
  e.azar = 99;
  e.personaje.mejoras.racha = 1;   // la racha es una mejora de tu personaje
  e.reloj.minutos = 8 * 60;
  const segundo = sim.MIN_DIA / sim.segundosPorDia(e);   // minutos de juego por segundo real
  function hacerCarrera(esperaTrasCobrar) {
    sim.avanzar(e, esperaTrasCobrar);
    const ok = sim.buscarCliente(e, azarFijo(0.5));
    assert.ok(ok.ok, ok.mensaje);
    const carrera = e.jugador.carrera;
    while (e.jugador.carrera) sim.avanzar(e, 0.05);
    return carrera;
  }
  e.jugador.cansancio = 1e9;   // que no descanse en mitad de la prueba
  e.jugador.cansancioTurno = Math.floor((e.reloj.minutos - 420) / 720);
  const primera = hacerCarrera(0);
  assert.strictEqual(primera.racha, 0, 'la primera no lleva racha');
  let ultima = primera;
  for (let i = 1; i <= 12; i++) ultima = hacerCarrera(0.2);
  assert.strictEqual(ultima.racha, r.carreras, 'tope en 10 carreras');
  cerca(sim.rachaActual(e).bono, r.primera + (r.carreras - 1) * r.paso, 1e-9);
  cerca(sim.rachaActual(e).bono, 0.10, 1e-9);
  // Racha larga III (Iván, 03-12-2026): 20 carreras, +1 % la primera y +2,5 % cada una más (+48,5 %).
  e.personaje.mejoras.rachaLarga = 3;
  assert.strictEqual(sim.rachaActual(e).maximo, 20);
  const rl = config.personaje.mejoras.find(function (m) { return m.id === 'rachaLarga'; }).niveles[2].efecto;
  cerca(r.primera + 19 * rl.rachaPaso, 0.485, 1e-9);
  delete e.personaje.mejoras.rachaLarga;
  // La ventana se estrecha: 1 s al empezar, 0,5 s en el tope.
  cerca(sim.segundosVentana(e, 0), r.reaccion.inicial, 1e-9);
  cerca(sim.segundosVentana(e, 10), r.reaccion.final, 1e-9);
  assert.ok(sim.segundosVentana(e, 5) < r.reaccion.inicial && sim.segundosVentana(e, 5) > r.reaccion.final);
  assert.ok(sim.rachaActual(e).ventana > 0.9, 'recién cobrada, la ventana está casi entera');
  // En el tope, 0,7 s ya es despiste (al principio no lo era).
  const tras = hacerCarrera(r.reaccion.final + 0.2);
  assert.strictEqual(tras.racha, 0, 'se corta al despistarte');
  // Otro turno: también se corta.
  hacerCarrera(0.2);
  e.jugador.racha.turno = -1;
  assert.strictEqual(sim.rachaActual(e).n, 0, 'al cambiar de turno, cortada');
  assert.ok(segundo > 0);
});

prueba('Leasing de coches: cada coche cuesta un 30 % menos', function () {
  const e = sim.crearEstadoInicial(0);
  const base = config.vehiculos.modelos[config.vehiculos.modeloInicial].precio;
  cerca(sim.precioCoche(e), base);
  e.dinero = 1e6;
  assert.ok(comprarConRequisitos(e, 'leasing').ok);
  cerca(sim.precioCoche(e), base * 0.7);
  sim.comprarLicencia(e);
  const antes = e.dinero;
  assert.ok(sim.comprarVehiculo(e, e.licencias[1].id).ok);
  cerca(antes - e.dinero, base * 0.7);
});

prueba('Mampara y asientos de cuero: un 6 % más de demanda', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e6;
  const antes = sim.modificadores(e).demanda;
  assert.ok(comprarConRequisitos(e, 'mampara').ok);
  cerca(sim.modificadores(e).demanda, antes * 1.06);
});

prueba('estadísticas: cada jornada cerrada va al historial con lo de cada uno', function () {
  const e = flotaDe(2);
  const ids = sim.todosLosConductores(e).map(function (x) { return x.t.id; });
  assert.strictEqual(new Set(ids).size, ids.length, 'cada conductor con su id');
  sim.avanzar(e, segundosDe(e, 24 * 60));
  assert.strictEqual(e.historial.length, 1);
  const r = e.historial[0];
  cerca(r.ingresos, e.caja.ayer.ingresos);
  cerca(r.neto, sim.netoCaja(e.caja.ayer));
  assert.strictEqual(r.tu, 0, 'tienes turno pero no has conducido');
  // Lo de los conductores y lo tuyo suman lo que entró en la caja: las
  // carreras y, desde el 02-12-2026, sus propinas y recompensas (extras;
  // sin mejoras, no hay otros extras).
  const suma = Object.keys(r.conductores).reduce(function (a, k) { return a + r.conductores[k]; }, r.tu);
  cerca(suma, r.ingresos + e.caja.ayer.extras, 0.01);
  assert.ok(e.caja.ayer.extras > 0, 'en una jornada hay alguna propina');
  assert.ok(e.mejorDia && e.mejorDia.ingresos === r.ingresos);
  const m = sim.mediasDiarias(e);
  assert.strictEqual(m.conductores.length, 3);
  assert.strictEqual(m.conductores[0].dias, 1);
  assert.ok(m.conductores[0].media >= m.conductores[2].media, 'de mayor a menor');
  assert.deepStrictEqual(m.tu, { media: 0, dias: 1 });
});

prueba('estadísticas: el historial guarda como mucho los días de la config', function () {
  const e = flotaDe(1);
  const dias = config.estadisticas.dias;
  sim.avanzar(e, segundosDe(e, 24 * 60 * (dias + 3)));
  assert.strictEqual(e.historial.length, dias);
  assert.ok(e.historial[dias - 1].dia > e.historial[0].dia);
  assert.ok(e.historial.some(function (r) { return Object.keys(r.conductores).length === 1 && r.ingresos > 0; }),
    'se apunta lo del conductor');
});

prueba('estadísticas: la clasificación guarda a los despedidos', function () {
  const e = flotaDe(1);
  const noche = e.licencias[0].turnos.noche;
  noche.facturado = 5000;
  e.dinero = 1e6;
  assert.ok(sim.despedirConductor(e, 1, 'noche').ok);
  const top = sim.clasificacionConductores(e);
  assert.strictEqual(top[0].nombre, noche.nombre);
  assert.strictEqual(top[0].despedido, true);
  assert.ok(top.length <= config.estadisticas.top);
});

prueba('migración a la versión 23: historial, ids y despedidos', function () {
  require('../js/guardado.js');
  const e = flotaDe(1);
  e.version = 22;
  sim.todosLosConductores(e).forEach(function (x) { delete x.t.id; });
  delete e.historial; delete e.mejorDia; delete e.exConductores; delete e.ultimoIdConductor;
  e.caja.ayer = Object.assign({}, e.caja.hoy, { dia: 3, ingresos: 900 });
  const m = globalThis.Libre.guardado.migrar(e);
  assert.strictEqual(m.historial.length, 1);
  assert.strictEqual(m.mejorDia.ingresos, 900);
  assert.deepStrictEqual(sim.todosLosConductores(m).map(function (x) { return x.t.id; }), [1]);
  assert.strictEqual(m.ultimoIdConductor, 1);
  assert.ok(sim.contratarAReserva(m, 0).ok);
  assert.strictEqual(m.reserva[0].id, 2, 'los nuevos no repiten id');
});

prueba('estadísticas: los días de libranza no cuentan para la media', function () {
  const e = flotaDe(1);
  config.licencias.libranza = true;
  try {
    const lic = e.licencias[0];
    const id = lic.turnos.noche.id;
    sim.avanzar(e, segundosDe(e, 24 * 60 * 7));
    const libres = e.historial.filter(function (r) {
      return sim.libra(e, lic, config.reloj.minutoCierreCaja + r.dia * sim.MIN_DIA + 60);
    });
    assert.ok(libres.length >= 1, 'en una semana libra algún día');
    libres.forEach(function (r) {
      assert.strictEqual(r.conductores[id], undefined, 'el conductor no cuenta ese día');
      assert.strictEqual(r.tu, null, 'tú tampoco');
    });
    const trabajados = e.historial.length - libres.length;
    assert.strictEqual(sim.mediasDiarias(e).conductores[0].dias, trabajados);
  } finally {
    config.licencias.libranza = false;
  }
});

prueba('estadísticas: la carrera que cruza el cierre cuenta en la jornada en que empezó, aunque al día siguiente libre', function () {
  // Iván, 02-12-2026: se cobraba ya en la jornada siguiente y, si libraba,
  // ese dinero no entraba en ninguna media.
  const e = flotaDe(1);
  config.licencias.libranza = true;
  try {
    const t = e.licencias[0].turnos.noche;
    sim.avanzar(e, segundosDe(e, 24 * 60 * 14));
    const enMedias = e.historial.reduce(function (s, r) { return s + (r.conductores[t.id] || 0); }, 0) +
      ((e.caja.hoy.porConductor || {})[t.id] || 0);
    cerca(enMedias, t.facturado, 1e-6);
  } finally {
    config.licencias.libranza = false;
  }
});

prueba('Anfibio cobra más en las carreras que empiezan lloviendo', function () {
  function primeraCarrera(cualidad, llueve) {
    const e = flotaDe(1);
    e.azar = 31;
    e.reloj.minutos = 22 * 60;                     // noche: trabaja el conductor
    const t = e.licencias[0].turnos.noche;
    Object.assign(t, { categoria: 'B', cualidad: cualidad, cualidad2: null, defecto: null, defecto2: null, objetos: [] });
    e.lluvia = llueve ? { jornada: sim.jornadaDe(e.reloj.minutos), desde: 0, hasta: 1e9, avisada: true }
      : { jornada: sim.jornadaDe(e.reloj.minutos), desde: 0, hasta: 0, avisada: true };
    sim.avanzar(e, 0.01);
    return t.carrera.importe;
  }
  const factor = rasgo('anfibio', 'importeLluvia');
  assert.ok(factor > 1);
  cerca(primeraCarrera('anfibio', true), primeraCarrera(null, true) * factor, 1e-6);
  cerca(primeraCarrera('anfibio', false), primeraCarrera(null, false), 1e-6);
  // Sale en sus estadísticas, con su tope.
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  Object.assign(t, { categoria: 'B', cualidad: 'anfibio', cualidad2: null, defecto: null, defecto2: null });
  const st = sim.statsConductor(e, t, 'noche').find(function (x) { return x.clave === 'importeLluvia'; });
  cerca(st.factor, Math.min(factor, sim.topesDe('importeLluvia', t)[1]));
  // Sin Anfibio no sale esa stat.
  t.cualidad = 'honrado';
  assert.ok(!sim.statsConductor(e, t, 'noche').some(function (x) { return x.clave === 'importeLluvia'; }));
});

prueba('Azucarillo no trabaja mientras llueve y vuelve al escampar', function () {
  const e = flotaDe(1);
  e.reloj.minutos = 22 * 60;                     // noche: trabaja el conductor
  const t = e.licencias[0].turnos.noche;
  Object.assign(t, { categoria: 'B', cualidad: 'buho', cualidad2: null, defecto: 'azucarillo', defecto2: null, objetos: [], carrera: null });
  const desde = e.reloj.minutos, hasta = desde + 90;
  e.lluvia = { jornada: sim.jornadaDe(desde), desde: desde, hasta: hasta, avisada: true };
  sim.avanzar(e, segundosDe(e, 1));
  assert.strictEqual(t.paradoHasta, hasta, 'parado hasta que escampa');
  assert.strictEqual(t.motivoParada, 'lluvia');
  assert.ok(!t.carrera, 'sin carrera mientras llueve');
  sim.avanzar(e, segundosDe(e, 89));
  assert.ok(!t.carrera, 'aún llueve');
  sim.avanzar(e, segundosDe(e, 1.01));
  assert.ok(t.carrera, 'escampa y vuelve a trabajar enseguida');
  // Sus estadísticas: con lluvia no trabaja.
  const st = sim.statsConductor(e, t, 'noche').find(function (x) { return x.clave === 'importeLluvia'; });
  assert.strictEqual(st.factor, 0);
  // Nunca sale con Anfibio.
  assert.strictEqual(config.conductores.cualidades.find(function (q) { return q.id === 'anfibio'; }).opuesto, 'azucarillo');
});

prueba('lluvia: chubascos cortos y tormentas largas, más chubascos', function () {
  const ev = config.eventos.lluvia;
  const e = sim.crearEstadoInicial(0);
  e.azar = 77;
  e.ajustes.pararAlCierre = false;
  const vistas = { chubasco: 0, tormenta: 0 };
  let ultima = -1;
  for (let i = 0; i < 400 * 24; i++) {
    sim.avanzar(e, sim.segundosPorDia(e) / 24);
    const l = e.lluvia;
    if (!l || l.jornada === ultima || l.hasta <= l.desde) continue;
    ultima = l.jornada;
    const horas = (l.hasta - l.desde) / 60, t = ev.tipos[l.tipo];
    assert.ok(t, 'tipo conocido: ' + l.tipo);
    assert.ok(horas >= t.horasMin - 1e-9 && horas <= t.horasMax + 1e-9, l.tipo + ' de ' + horas + ' h');
    vistas[l.tipo]++;
  }
  assert.ok(vistas.chubasco > vistas.tormenta && vistas.tormenta > 0, JSON.stringify(vistas));
  // Partidas de la versión 23: la lluvia ya sorteada se queda como chubasco.
  require('../js/guardado.js');
  const viejo = sim.crearEstadoInicial(0);
  viejo.version = 23;
  viejo.lluvia = { jornada: 0, desde: 10, hasta: 100, avisada: false };
  const migrado = globalThis.Libre.guardado.migrar(JSON.parse(JSON.stringify(viejo)));
  assert.strictEqual(migrado.lluvia.tipo, 'chubasco');
});

prueba('kilometraje: coche inicial usado, los comprados nuevos, y cuadra con el ticket', function () {
  const v = config.vehiculos;
  // El primero, de segunda mano en su rango; los que compras, a 0 km.
  for (let i = 0; i < 20; i++) {
    const km = sim.crearEstadoInicial(0).licencias[0].km;
    assert.ok(km >= v.kmInicialMin && km <= v.kmInicialMax && km === Math.round(km), 'inicial: ' + km);
  }
  const e = flotaDe(2);
  assert.strictEqual(e.licencias[1].km, 0, 'comprado nuevo');
  // Los km de los coches suben lo mismo que los del ticket (jugando).
  const antes = e.licencias.reduce(function (s, l) { return s + l.km; }, 0);
  const totalAntes = e.totales.km;
  e.reloj.minutos = 9 * 60;
  let kmCaja = 0;
  for (let i = 0; i < 2 * DIA() * 10; i++) sim.avanzar(e, 0.1).cierres.forEach(function (c) { kmCaja += c.km; });
  kmCaja += e.caja.hoy.km;
  const despues = e.licencias.reduce(function (s, l) { return s + l.km; }, 0);
  assert.ok(despues - antes > 0, 'los coches suman km');
  cerca(despues - antes, kmCaja, 1e-6);
  cerca(e.totales.km - totalAntes, kmCaja, 1e-6);
  // Partidas de la versión 24: el primer coche, usado; los demás, desde 0.
  require('../js/guardado.js');
  const viejo = flotaDe(2);
  viejo.version = 24;
  viejo.licencias.forEach(function (l) { delete l.km; });
  delete viejo.totales.km;
  const m = globalThis.Libre.guardado.migrar(JSON.parse(JSON.stringify(viejo)));
  assert.ok(m.licencias[0].km >= v.kmInicialMin && m.licencias[0].km <= v.kmInicialMax);
  assert.strictEqual(m.licencias[1].km, 0);
  assert.strictEqual(m.totales.km, 0);
});

prueba('Neumáticos de alta gama: menos pinchazos en toda la flota, tras los de bajo consumo', function () {
  const m = config.mejoras.find(function (x) { return x.id === 'neumaticosAltaGama'; });
  assert.strictEqual(m.rama, 'vehiculo');
  assert.strictEqual(m.requiere, 'neumaticos');
  assert.strictEqual(config.mejoras.find(function (x) { return x.id === 'mampara'; }).requiere, 'neumaticosAltaGama');
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  Object.assign(t, { categoria: 'B', cualidad: null, cualidad2: null, defecto: null, defecto2: null, objetos: [] });
  const antes = sim.statsConductor(e, t, 'noche').find(function (x) { return x.clave === 'pinchazo'; }).valor;
  e.dinero = 1e6;
  assert.ok(comprarConRequisitos(e, 'neumaticosAltaGama').ok);
  cerca(sim.modificadores(e).pinchazo, m.efecto.pinchazo);
  const despues = sim.statsConductor(e, t, 'noche').find(function (x) { return x.clave === 'pinchazo'; }).valor;
  cerca(despues, antes * m.efecto.pinchazo);
});

// --------------------------------------------------------- Desgaste del coche (idea 7)

prueba('desgaste: las averías suben con los km y la definitiva empieza en kmDesde', function () {
  const a = config.eventos.averia, r = config.eventos.rotura;
  const lic = { vehiculo: 'turismo', km: 0 };
  cerca(sim.factorAveriaKm(lic), 1);
  // Por tramos (Iván, 02-12-2026): ×1,5 desde 50.000 km… y ×4 de tope.
  lic.km = a.porKm[0].desde - 1;
  cerca(sim.factorAveriaKm(lic), 1);
  lic.km = a.porKm[0].desde;
  cerca(sim.factorAveriaKm(lic), a.porKm[0].factor);
  lic.km = 10 * a.porKm[a.porKm.length - 1].desde;
  cerca(sim.factorAveriaKm(lic), a.porKm[a.porKm.length - 1].factor);
  lic.km = r.kmDesde - 1;
  assert.strictEqual(sim.probRotura(lic), 0, 'sin riesgo antes de kmDesde');
  lic.km = (r.kmDesde + r.kmMax) / 2;
  cerca(sim.probRotura(lic), r.probMax / 4);
  lic.km = r.kmMax * 2;
  cerca(sim.probRotura(lic), r.probMax);
  assert.strictEqual(sim.probRotura({ vehiculo: null, km: r.kmMax }), 0, 'sin coche, nada');
});

prueba('avería definitiva: la licencia se queda sin coche, cobras la chatarra y nadie trabaja en ella', function () {
  const e = flotaDe(2);
  e.reloj.minutos = 22 * 60;
  const lic = e.licencias[1];
  lic.km = 250000;
  const dinero = e.dinero;
  const r = sim.forzarEvento(e, 'rotura', lic.id);
  assert.ok(r.ok);
  assert.strictEqual(lic.vehiculo, null);
  assert.strictEqual(e.caja.hoy.incidencias.rotura.importe, config.eventos.rotura.chatarra);
  cerca(e.dinero, dinero + config.eventos.rotura.chatarra);
  assert.ok(r.eventos.some(function (ev) { return ev.tipo === 'rotura'; }));
  // Sin coche no hay carreras en esa licencia.
  for (let i = 0; i < 200; i++) sim.avanzar(e, 0.1);
  assert.ok(!lic.turnos.noche.carrera, 'su conductor no trabaja');
  // Un coche nuevo, a 0 km, y vuelve a trabajar.
  assert.ok(sim.comprarVehiculo(e, lic.id).ok);
  assert.strictEqual(lic.km, 0);
});

prueba('avería definitiva: nunca deja la partida bloqueada; también tu coche', function () {
  const e = flotaDe(1);
  const lic = e.licencias[0];
  lic.km = 300000;
  e.dinero = sim.precioCoche(e) - 1;
  assert.ok(!sim.roturaPosible(e, lic), 'único coche y sin dinero para otro: no se rompe');
  assert.ok(!sim.forzarEvento(e, 'rotura').ok);
  e.dinero = sim.precioCoche(e);
  assert.ok(sim.roturaPosible(e, lic), 'si te llega para otro, sí');
  // Se rompe el tuyo: no puedes buscar cliente y, si nadie trabaja, saltas al cierre.
  e.reloj.minutos = 10 * 60;   // tu turno (día)
  assert.ok(sim.forzarEvento(e, 'rotura').ok);
  const busca = sim.buscarCliente(e, azarFijo(0.5));
  assert.ok(!busca.ok && /no tiene coche/.test(busca.mensaje), busca.mensaje);
  assert.ok(sim.puedeSaltarDia(e), 'sin coche y sin nadie trabajando, puedes saltar al cierre');
  // Con dos coches, el tuyo se puede romper aunque no tengas dinero (queda el otro).
  const f = flotaDe(2);
  f.licencias[0].km = 300000;
  f.dinero = 0;
  assert.ok(sim.roturaPosible(f, f.licencias[0]));
});

prueba('avería definitiva: con muchos km llega sola al empezar los turnos', function () {
  const e = flotaDe(2);
  e.licencias.forEach(function (l) { l.km = config.eventos.rotura.kmMax; });
  e.reloj.minutos = 9 * 60;
  let rota = false;
  for (let d = 0; d < 120 && !rota; d++) {
    sim.avanzar(e, DIA());
    rota = e.licencias.some(function (l) { return !l.vehiculo; });
  }
  assert.ok(rota, 'en 120 jornadas al 3 % por turno se rompe alguno');
});

prueba('averías normales: también en tu coche y más con los km (también en las stats)', function () {
  const e = flotaDe(2);
  e.reloj.minutos = 10 * 60;
  const tuya = e.licencias[0];
  assert.ok(sim.ubicacionJugador(e).licenciaId === tuya.id);
  // Antes nunca le tocaba a tu licencia; ahora sí, con dos coches.
  e.licencias[1].averia = { hasta: sim.jornadaDe(e.reloj.minutos) + 5 };
  assert.ok(!sim.forzarEvento(e, 'averia').ok, 'no deja la flota sin coche en marcha');
  e.licencias[1].averia = null;
  e.licencias[1].turnos.dia = null; e.licencias[1].turnos.noche = null;
  assert.ok(sim.forzarEvento(e, 'averia').ok);
  assert.ok(tuya.averia, 'le toca a tu coche');
  assert.ok(/taller/.test(sim.buscarCliente(e, azarFijo(0.5)).mensaje));
  // Stats: las averías del conductor llevan los km de su coche.
  const g = flotaDe(1);
  const t = g.licencias[0].turnos.noche;
  t.cualidad = null; t.cualidad2 = null; t.defecto = null; t.defecto2 = null; t.objetos = [];
  g.licencias[0].km = 0;
  const base = sim.statsConductor(g, t, 'noche').find(function (x) { return x.clave === 'averia'; }).valor;
  const tramo = config.eventos.averia.porKm[1];
  g.licencias[0].km = tramo.desde;
  const st = sim.statsConductor(g, t, 'noche').find(function (x) { return x.clave === 'averia'; });
  cerca(st.valor, base * tramo.factor);
  assert.ok(st.fuentes.some(function (f) { return f.tipo === 'coche'; }));
});

prueba('renovar coche: solo con el día cerrado; el viejo vale menos cuantos más km', function () {
  const e = flotaDe(1);
  const lic = e.licencias[0];
  const v = config.vehiculos.venta, chatarra = config.eventos.rotura.chatarra;
  lic.km = 0;
  cerca(sim.valorVentaCoche(e, lic), Math.round(sim.precioCoche(e) * v.fraccion));
  lic.km = 92000;
  const a92 = sim.valorVentaCoche(e, lic);
  lic.km = 200000;
  const a200 = sim.valorVentaCoche(e, lic);
  assert.ok(a92 > a200 && a200 >= chatarra, a92 + ' > ' + a200);
  lic.km = 1e6;
  assert.strictEqual(sim.valorVentaCoche(e, lic), chatarra);
  lic.km = 150000;
  assert.ok(!sim.renovarCoche(e, lic.id).ok, 'en plena jornada no');
  e.cierrePendiente = { dias: 1 };
  lic.averia = { hasta: sim.jornadaDe(e.reloj.minutos) + 3 };
  const venta = sim.valorVentaCoche(e, lic);
  const dinero = e.dinero;
  const r = sim.renovarCoche(e, lic.id);
  assert.ok(r.ok, r.mensaje);
  cerca(e.dinero, dinero - (sim.precioCoche(e) - venta));
  assert.strictEqual(lic.km, 0);
  assert.strictEqual(lic.averia, null, 'el nuevo sale sin avería');
  e.dinero = 0;
  lic.km = 150000;
  assert.ok(!sim.renovarCoche(e, lic.id).ok, 'sin dinero no');
  // Estado del coche para la pantalla.
  lic.km = 0; assert.strictEqual(sim.estadoCoche(e, lic).nivel, 'nuevo');
  lic.km = 100000; assert.strictEqual(sim.estadoCoche(e, lic).nivel, 'rodado');
  lic.km = config.eventos.rotura.kmDesde + 10000; assert.strictEqual(sim.estadoCoche(e, lic).nivel, 'gastado');
  lic.km = config.eventos.rotura.kmMax; assert.strictEqual(sim.estadoCoche(e, lic).nivel, 'limite');
});

prueba('exportar e importar: el texto pegado del móvil (espacios duros, invisibles, comillas) también vale', function () {
  require('../js/guardado.js');
  const g = globalThis.Libre.guardado;
  const e = flotaDe(2);
  e.objetos = { gato: 2 };
  const texto = g.exportar(e);
  assert.deepStrictEqual(g.importar(texto), JSON.parse(JSON.stringify(e)));
  const sucio = '«' + texto.slice(0, 40) + '\u00a0' + texto.slice(40, 90) + '\u200b\n ' + texto.slice(90).replace(/=+$/, '') + '»';
  assert.deepStrictEqual(g.importar(sucio), JSON.parse(JSON.stringify(e)));
  assert.throws(function () { g.importar(texto.slice(0, 100)); }, /incompleto/);
  assert.throws(function () { g.importar('   '); }, /ningún texto/);
  const nueva = JSON.parse(JSON.stringify(e));
  nueva.version = config.versionGuardado + 1;
  assert.throws(function () { g.importar(g.exportar(nueva)); }, /versión más nueva/);
});

prueba('alquilar coche: 3 jornadas por 400 €, se devuelve solo y no se gasta', function () {
  const a = config.vehiculos.alquiler;
  const e = flotaDe(2);
  e.reloj.minutos = 9 * 60;
  const lic = e.licencias[1];
  lic.vehiculo = null;                      // como tras una avería definitiva
  assert.ok(!sim.alquilarCoche(e, e.licencias[0].id).ok, 'con coche propio no');
  const dinero = e.dinero;
  const precioAlquiler = sim.precioAlquiler(e);
  assert.ok(sim.alquilarCoche(e, lic.id).ok);
  cerca(e.dinero, dinero - precioAlquiler);
  assert.ok(lic.vehiculo && lic.alquiler);
  assert.strictEqual(sim.jornadasAlquiler(e, lic), a.jornadas);
  // No se gasta.
  lic.km = 500000;
  assert.strictEqual(sim.probRotura(lic), 0);
  assert.strictEqual(sim.factorAveriaKm(lic), 1);
  assert.ok(!sim.roturaPosible(e, lic));
  assert.strictEqual(sim.estadoCoche(e, lic).nivel, 'alquilado');
  e.cierrePendiente = { dias: 1 };
  assert.ok(!sim.renovarCoche(e, lic.id).ok, 'no se renueva');
  e.cierrePendiente = null;
  // Trabaja y, al cerrar la caja de la última jornada, se devuelve.
  let eventos = [];
  for (let d = 0; d < a.jornadas - 1; d++) eventos = eventos.concat(sim.avanzar(e, DIA()).eventos);
  assert.ok(lic.vehiculo, 'aún lo tiene antes de acabar la última');
  assert.strictEqual(sim.jornadasAlquiler(e, lic), 1);
  eventos = eventos.concat(sim.avanzar(e, DIA()).eventos);
  assert.strictEqual(lic.vehiculo, null);
  assert.strictEqual(lic.alquiler, null);
  assert.ok(eventos.some(function (ev) { return ev.tipo === 'alquiler'; }));
  // Alargar y comprar uno propio encima.
  sim.alquilarCoche(e, lic.id);
  sim.alquilarCoche(e, lic.id);
  assert.strictEqual(sim.jornadasAlquiler(e, lic), 2 * a.jornadas);
  assert.ok(sim.comprarVehiculo(e, lic.id).ok);
  assert.strictEqual(lic.alquiler, null);
  assert.strictEqual(lic.km, 0);
  // Dejando correr varios días de golpe, también se devuelve.
  const f = flotaDe(2);
  f.licencias[1].vehiculo = null;
  sim.alquilarCoche(f, f.licencias[1].id);
  sim.avanzar(f, (a.jornadas + 1) * DIA());
  assert.strictEqual(f.licencias[1].vehiculo, null);
});

prueba('modo incógnito: los de nivel 10 trabajan en la libranza y un pesetas los puede multar', function () {
  config.licencias.libranza = true;
  try {
    const e = flotaDe(1);
    const lic = e.licencias[0];
    // Una jornada en la que libra su licencia.
    let j = 0;
    while (!sim.libra(e, lic, j * sim.MIN_DIA + 10 * 60)) j++;
    e.reloj.minutos = j * sim.MIN_DIA + 22 * 60;
    const t = lic.turnos.noche;
    t.xp = 1e12;
    assert.ok(!sim.puedeTrabajar(e, lic, t, e.reloj.minutos), 'sin la mejora, libra');
    e.mejoras.incognito = 1;
    assert.ok(sim.trabajaIncognito(e, lic, t, e.reloj.minutos));
    assert.ok(sim.puedeTrabajar(e, lic, t, e.reloj.minutos), 'con la mejora y nivel 10, trabaja');
    t.xp = 0;
    assert.ok(!sim.puedeTrabajar(e, lic, t, e.reloj.minutos), 'por debajo de nivel 10, no');
    t.xp = 1e12;
    // Pillado: multa y parado el resto del turno.
    const dinero = e.dinero;
    t.pendiente = { tipo: 'pesetas', minuto: e.reloj.minutos };
    const r = sim.avanzar(e, 0.01);
    const ev = r.eventos.find(function (x) { return x.tipo === 'pesetas'; });
    assert.ok(ev && /pesetas ha pillado cargando a/.test(ev.texto), ev && ev.texto);
    cerca(e.dinero, dinero - config.eventos.pesetas.multa, 50);
    assert.ok(!sim.puedeTrabajar(e, lic, t, e.reloj.minutos), 'parado el resto del turno');
    assert.strictEqual(t.motivoParada, 'pesetas');
  } finally {
    config.licencias.libranza = false;
  }
});

prueba('tu incógnito: conduces en la libranza y el pesetas te multa solo si cargas mientras mira', function () {
  config.licencias.libranza = true;
  try {
    const tu = config.eventos.pesetas.tu;
    const preparar = function () {
      const e = sim.crearEstadoInicial(0, azarFijo(0.5));
      e.dinero = 10000;
      const lic = e.licencias[0];
      let j = 0;
      while (!sim.libra(e, lic, j * sim.MIN_DIA + 10 * 60)) j++;
      e.reloj.minutos = j * sim.MIN_DIA + 10 * 60;   // tu turno de día, un día que libras
      return e;
    };
    const e = preparar();
    assert.ok(/libra tu licencia/.test(sim.buscarCliente(e, azarFijo(0.5)).mensaje), 'sin la mejora, libras');
    e.personaje.mejoras.incognitoTu = 1;
    assert.ok(sim.buscarCliente(e, azarFijo(0.5)).ok, 'con «Incógnito al volante» conduces');
    assert.ok(!sim.puedeSaltarDia(e), 'ya no es día de saltar al cierre');
    // Aparece el pesetas: te vigila, no te multa todavía.
    const f = preparar();
    f.personaje.mejoras.incognitoTu = 1;
    const t = sim.ubicacionJugador(f).datos;
    t.pendiente = { tipo: 'pesetas', minuto: f.reloj.minutos };
    const r = sim.avanzar(f, 0.01);
    assert.ok(r.eventos.some(function (x) { return x.tipo === 'vigilancia'; }));
    assert.ok(sim.vigilanciaActiva(f));
    const seg = sim.segundosVigilancia(f);
    cerca(seg, tu.minutosVigila * sim.segundosPorDia(f) / sim.MIN_DIA, 0.5);
    // En el segundo de cortesía, cargar no cuenta.
    assert.ok(sim.buscarCliente(f, azarFijo(0.5)).ok, 'cortesía');
    f.jugador.carrera = null;
    // Pasado el segundo, si cargas te pilla.
    sim.avanzar(f, tu.graciaSegundos + 0.2);
    f.jugador.carrera = null;
    const dinero = f.dinero;
    const pillado = sim.buscarCliente(f, azarFijo(0.5));
    assert.ok(!pillado.ok && pillado.pillado && /pesetas te ha pillado/.test(pillado.mensaje), pillado.mensaje);
    cerca(f.dinero, dinero - tu.multa);
    assert.ok(f.jugador.paradoHasta > f.reloj.minutos, 'se acabó tu turno');
    assert.strictEqual(f.caja.hoy.incidencias.pesetas.importe, -tu.multa);
    // Si esperas a que se vaya, no pasa nada.
    const g = preparar();
    g.personaje.mejoras.incognitoTu = 1;
    sim.ubicacionJugador(g).datos.pendiente = { tipo: 'pesetas', minuto: g.reloj.minutos };
    sim.avanzar(g, 0.01);
    sim.avanzar(g, sim.segundosVigilancia(g) + 0.5);
    g.jugador.carrera = null;
    assert.ok(!sim.vigilanciaActiva(g));
    assert.ok(sim.buscarCliente(g, azarFijo(0.5)).ok, 'ya se ha ido');
  } finally {
    config.licencias.libranza = false;
  }
});

prueba('valor del almacén: lo que vale todo lo no equipado (almacén y bandeja)', function () {
  const e = sim.crearEstadoInicial(0);
  const venta = function (id) { return sim.buscarCategoria(sim.buscarObjeto(id).categoria).venta; };
  assert.strictEqual(sim.valorAlmacen(e), 0);
  e.objetos = { cojin: 2, gato: 1, gps: 0 };
  e.bandeja = [{ id: 'gps', conductor: 'Ana' }];
  cerca(sim.valorAlmacen(e), 2 * venta('cojin') + venta('gato') + venta('gps'));
});

prueba('sociedad limitada: con 3 licencias, la 4.ª pide montar la SL, que cuesta cada jornada', function () {
  const so = config.sociedad;
  const e = flotaDe(3);
  e.dinero = 1e6;
  assert.ok(sim.necesitaSociedad(e));
  const sin = sim.comprarLicencia(e);
  assert.ok(!sin.ok && /sociedad limitada/.test(sin.mensaje), sin.mensaje);
  assert.strictEqual(sim.objetivoCompra(e).tipo === 'sociedad' || sim.comprasPosibles(e).some(function (x) { return x.tipo === 'sociedad'; }), true);
  assert.ok(!sim.montarSociedad(e, ' a ').ok, 'nombre demasiado corto');
  assert.ok(!sim.montarSociedad(e, 'x'.repeat(so.nombreMax + 1)).ok, 'demasiado largo');
  const fijosAntes = sim.costesFijosDiarios(e);
  const dinero = e.dinero;
  const r = sim.montarSociedad(e, '  Taxis   Iván SL ');
  assert.ok(r.ok, r.mensaje);
  assert.strictEqual(e.empresa.nombre, 'Taxis Iván SL');
  cerca(e.dinero, dinero - so.coste);
  assert.strictEqual(e.caja.hoy.incidencias.sociedad.importe, -so.coste);
  // 10 € por conductor con turno en los costes fijos (flotaDe(3): 5 conductores y tu turno).
  cerca(sim.costesFijosDiarios(e) - fijosAntes, so.porConductorDiario * 5);
  assert.ok(!sim.montarSociedad(e, 'Otra SL').ok, 'solo una');
  assert.ok(sim.comprarLicencia(e).ok, 'ya puedes la 4.ª');
  assert.ok(sim.renombrarSociedad(e, 'Radio Taxi Iván').ok);
  assert.strictEqual(e.empresa.nombre, 'Radio Taxi Iván');
  // Con menos de 3 licencias no hace falta (ni se puede).
  const f = flotaDe(2);
  assert.ok(!sim.necesitaSociedad(f));
  assert.ok(!sim.montarSociedad(f, 'Pronto SL').ok);
  // Partidas antiguas con 4 licencias ya tienen su SL; con menos, no.
  require('../js/guardado.js');
  const vieja = JSON.parse(JSON.stringify(e)); delete vieja.empresa; vieja.version = 28;
  assert.ok(globalThis.Libre.guardado.migrar(vieja).empresa);
  const vieja2 = JSON.parse(JSON.stringify(f)); delete vieja2.empresa; vieja2.version = 28;
  assert.strictEqual(globalThis.Libre.guardado.migrar(vieja2).empresa, null);
});

prueba('personaje: la experiencia sale de tus carreras (4), las de tus conductores (1) y los legendarios vendidos (1), y el nivel sigue la curva', function () {
  require('../js/guardado.js');
  const p = config.personaje;
  // Curva: 1.000, 2.600, 5.160…
  assert.strictEqual(sim.experienciaParaNivel(0), 0);
  assert.strictEqual(sim.experienciaParaNivel(1), p.niveles.base);
  assert.strictEqual(sim.experienciaParaNivel(2), Math.round(p.niveles.base * (1 + p.niveles.factor)));
  const e = sim.crearEstadoInicial(0);
  e.azar = 20261124;
  assert.strictEqual(e.personaje.xp, 0);
  assert.strictEqual(e.personaje.puntos, 0);
  assert.deepStrictEqual(e.personaje.mejoras, {});
  assert.strictEqual(sim.nivelPersonaje(e).nivel, 0);
  // Una carrera tuya.
  e.reloj.minutos = 8 * 60;
  assert.ok(sim.buscarCliente(e, azarFijo(0.5)).ok);
  while (e.jugador.carrera) sim.avanzar(e, 0.05);
  assert.strictEqual(e.personaje.xp, p.experiencia.tuCarrera);
  const antes = e.personaje.xp;
  // Vender un legendario suma; uno B no.
  const b = config.objetos.lista.find(function (o) { return o.categoria === 'B'; }).id;
  e.objetos.paconi = 1;
  e.objetos[b] = 1;
  sim.venderObjeto(e, b);
  assert.strictEqual(e.personaje.xp, antes);
  sim.venderObjeto(e, 'paconi');
  assert.strictEqual(e.personaje.xp, antes + p.experiencia.legendarioVendido);
  // Subir de nivel avisa una vez.
  const resumen = { eventos: [] };
  sim.ganarExperienciaPersonaje(e, resumen, p.niveles.base);
  assert.strictEqual(sim.nivelPersonaje(e).nivel, 1);
  assert.strictEqual(resumen.eventos.filter(function (x) { return x.tipo === 'nivelPersonaje'; }).length, 1);
  const n = sim.nivelPersonaje(e);
  assert.ok(n.progreso >= 0 && n.progreso < 1 && n.hasta === sim.experienciaParaNivel(2));
  // Migración: una partida de la versión 32 empieza a contar desde 0.
  const viejo = JSON.parse(JSON.stringify(sim.crearEstadoInicial(0)));
  viejo.version = 32;
  delete viejo.personaje;
  assert.strictEqual(globalThis.Libre.guardado.migrar(viejo).personaje.xp, 0);
});

prueba('personaje: cada carrera terminada de un conductor da su punto de experiencia', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 7;
  const libranza = config.licencias.libranza;
  config.licencias.libranza = false;
  // Contrata al primer candidato que llegue para el turno de noche.
  e.dinero = 1e6;
  const r = sim.contratarConductor(e, e.licencias[0].id, 'noche', 0);
  assert.ok(r.ok, r.mensaje);
  e.reloj.minutos = 20 * 60;
  const t = e.licencias[0].turnos.noche;
  for (let i = 0; i < 4000 && !(t.carreras >= 3); i++) sim.avanzar(e, 0.25);
  assert.ok(t.carreras >= 3, 'el conductor hace carreras');
  // Lo tuyo no cuenta aquí (no conduces de noche): la experiencia es la del conductor.
  assert.strictEqual(e.personaje.xp, t.carreras * config.personaje.experiencia.carreraConductor);
  config.licencias.libranza = libranza;
});


prueba('personaje: mejoras por puntos (140 en total), requisitos y efectos', function () {
  require('../js/guardado.js');
  const lista = config.personaje.mejoras;
  const total = lista.reduce(function (s, m) { return s + m.niveles.reduce(function (a, n) { return a + n.coste; }, 0); }, 0);
  // 300 hasta el 13-12-2026; 319 con Tarifa de la casa; 140 desde el
  // 14-12-2026 (Iván: todo en 5 reinicios en el nivel 7, 5 × 28).
  assert.strictEqual(total, 140, 'entre todas, 140 puntos');
  assert.strictEqual(total, 5 * sim.puntosDeNivel(7));
  const e = sim.crearEstadoInicial(0);
  // Sin mejoras, ni racha ni incógnito.
  const m0 = sim.modificadoresPersonaje(e);
  assert.strictEqual(m0.racha, false);
  assert.strictEqual(m0.incognitoTu, false);
  assert.strictEqual(sim.rachaActual(e).maximo, 10);
  // Requisitos y costes.
  assert.ok(/Racha/.test(sim.faltaParaMejoraPersonaje(e, 'rachaLarga')));
  assert.strictEqual(sim.costeMejoraPersonaje(e, 'racha'), 4);
  e.personaje.mejoras.racha = 1;
  // Racha larga pide también Fondo físico (Iván, 25-11-2026).
  assert.ok(/Fondo físico/.test(sim.faltaParaMejoraPersonaje(e, 'rachaLarga')));
  e.personaje.mejoras.fondoFisico = 1;
  assert.strictEqual(sim.faltaParaMejoraPersonaje(e, 'rachaLarga'), '');
  // Y cada nivel de Racha larga, un nivel más de Fondo físico.
  e.personaje.mejoras.rachaLarga = 1;
  assert.ok(/Fondo físico II\b/.test(sim.faltaParaMejoraPersonaje(e, 'rachaLarga')));
  assert.strictEqual(sim.probarComprasPersonaje(Object.assign({}, e, { personaje: Object.assign({}, e.personaje, { xp: 0, puntos: 999 }) }),
    ['rachaLarga']).ok, false);
  assert.ok(sim.probarComprasPersonaje(Object.assign({}, e, { personaje: Object.assign({}, e.personaje, { xp: 0, puntos: 999 }) }),
    ['fondoFisico', 'rachaLarga']).ok, 'con Fondo físico II, Racha larga II');
  e.personaje.mejoras.fondoFisico = 2;
  assert.strictEqual(sim.faltaParaMejoraPersonaje(e, 'rachaLarga'), '');
  delete e.personaje.mejoras.rachaLarga;
  e.personaje.mejoras.fondoFisico = 1;
  assert.ok(/máximo/.test(sim.faltaParaMejoraPersonaje(e, 'racha')));
  assert.strictEqual(sim.costeMejoraPersonaje(e, 'racha'), null);
  assert.strictEqual(sim.costeMejoraPersonaje(e, 'fondoFisico'), 5, 'ya tiene el nivel 1: el 2 cuesta 5');
  // Racha larga III: tope de 20 carreras (+48,5 %; Iván, 03-12-2026); Reflejos II: +0,3 s de ventana.
  const antes = sim.segundosVentana(e, 0);
  e.personaje.mejoras.rachaLarga = 3;
  e.personaje.mejoras.reflejos = 2;
  assert.strictEqual(sim.rachaActual(e).maximo, 20);
  cerca(sim.segundosVentana(e, 0), antes + 0.3, 1e-9);
  // Callejero II: tu espera, un 20 % menos; Veterano I: +25 % de experiencia.
  e.personaje.mejoras.callejero = 2;
  e.personaje.mejoras.veterano = 1;
  const m = sim.modificadoresPersonaje(e);
  cerca(m.espera, 0.8, 1e-9);
  const xp = e.personaje.xp;
  sim.ganarExperienciaPersonaje(e, null, 4);
  cerca(e.personaje.xp - xp, 5, 1e-9);
  // Gamas: Mercedes pide Tesla.
  assert.ok(/Tesla/.test(sim.faltaParaMejoraPersonaje(e, 'mercedes')));
  e.personaje.mejoras.tesla = 1;
  assert.deepStrictEqual(sim.modificadoresPersonaje(e).gamas, ['tesla']);
});

prueba('personaje: con Callejero buscas antes y con Fondo físico V (Incansable) nunca descansas', function () {
  function partida(mejoras) {
    const e = sim.crearEstadoInicial(0);
    e.azar = 5;
    e.reloj.minutos = 8 * 60;
    Object.assign(e.personaje.mejoras, mejoras);
    return e;
  }
  const a = partida({}), b = partida({ callejero: 2 });
  sim.buscarCliente(a, azarFijo(0.5));
  sim.buscarCliente(b, azarFijo(0.5));
  const ea = a.jugador.carrera.finEspera - a.jugador.carrera.inicio;
  const eb = b.jugador.carrera.finEspera - b.jugador.carrera.inicio;
  cerca(eb / ea, 0.8, 1e-9);
  // Incansable: un turno entero de carreras sin parar a descansar.
  const e = partida({ fondoFisico: 5 });
  for (let i = 0; i < 4000 && e.reloj.minutos < 18 * 60; i++) {
    if (!e.jugador.carrera) sim.buscarCliente(e, azarFijo(0.5));
    sim.avanzar(e, 0.25);
    assert.notStrictEqual(e.jugador.motivoParada, 'descanso', 'Incansable no descansa');
  }
  assert.strictEqual(sim.energia(e, e.jugador), config.cansancio.maximo);
});

prueba('personaje: las mejoras de arranque dan dinero, coche a 0 km y candidatos de categoría A o mejor', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 11;
  const dinero = e.dinero;
  e.personaje.mejoras = { ahorros: 3, cocheNuevo: 1, agenda: 1 };
  sim.aplicarArranque(e);
  assert.strictEqual(e.dinero, dinero + 9000);
  assert.strictEqual(e.licencias[0].km, 0);
  assert.ok(e.candidatos.length > 0);
  e.candidatos.forEach(function (x) { assert.notStrictEqual(x.categoria, 'B', 'sin candidatos B'); });
});

prueba('personaje: «Incógnito al volante» sale del árbol y quien la compró la conserva (versión 34)', function () {
  require('../js/guardado.js');
  assert.ok(!config.mejoras.some(function (m) { return m.id === 'incognitoTu'; }), 'ya no está en el árbol');
  const viejo = JSON.parse(JSON.stringify(sim.crearEstadoInicial(0)));
  viejo.version = 33;
  viejo.personaje = { xp: 1234 };
  viejo.mejoras.incognitoTu = 1;
  const m = globalThis.Libre.guardado.migrar(viejo);
  assert.strictEqual(m.mejoras.incognitoTu, undefined);
  assert.strictEqual(m.personaje.xp, 1234);
  assert.strictEqual(m.personaje.puntos, 0);
  assert.deepStrictEqual(m.personaje.mejoras, { incognitoTu: 1 });
});

prueba('prestigio: desde el nivel 3, empezar de cero gasta los puntos y solo conserva las mejoras del personaje', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 3;
  e.personaje.mejoras = { incognitoTu: 1 };
  e.personaje.puntos = 1;
  e.dinero = 99999;
  e.mejoras.callejero = 1;
  e.ajustes.pararAlCierre = false;
  // Nivel 2: aún no.
  e.personaje.xp = sim.experienciaParaNivel(2);
  assert.ok(/nivel 3/.test(sim.faltaParaReiniciar(e)));
  assert.strictEqual(sim.empezarDeCero(e, [], 0).ok, false);
  // Nivel 5 (1 + 2 + 3 + 4 + 5 = 15) + 1 guardado = 16 puntos.
  e.personaje.xp = sim.experienciaParaNivel(5) + 10;
  assert.strictEqual(sim.faltaParaReiniciar(e), '');
  assert.strictEqual(sim.puntosPrestigio(e), 16);
  assert.strictEqual(sim.puntosDeNivel(3), 6);
  // Compras que no valen: sin requisito o sin puntos.
  assert.ok(/Racha/.test(sim.empezarDeCero(e, ['reflejos'], 0).mensaje));
  assert.ok(/puntos/.test(sim.empezarDeCero(e, ['racha', 'tesla', 'mercedes'], 0).mensaje));
  // Racha (4) + Ahorros I (1) + Coche a estrenar (1) = 6; sobran 10.
  const r = sim.empezarDeCero(e, 'racha,ahorros,cocheNuevo', 0);
  assert.ok(r.ok, r.mensaje);
  const n = r.nuevo;
  assert.deepStrictEqual(n.personaje.mejoras, { incognitoTu: 1, racha: 1, ahorros: 1, cocheNuevo: 1 });
  assert.strictEqual(n.personaje.puntos, 10);
  assert.strictEqual(n.personaje.xp, 0);
  assert.strictEqual(n.personaje.reinicios, 1);
  assert.strictEqual(sim.nivelPersonaje(n).nivel, 0);
  assert.strictEqual(n.dinero, config.economia.dineroInicial + 3000);
  assert.strictEqual(n.licencias.length, 1);
  assert.strictEqual(n.licencias[0].km, 0);
  assert.deepStrictEqual(n.mejoras, {});
  assert.strictEqual(n.ajustes.pararAlCierre, false, 'los ajustes se quedan');
  assert.deepStrictEqual(n.totales, e.totales, 'las cifras de Estadísticas se quedan');
  assert.deepStrictEqual(n.mejorDia, e.mejorDia);
  // La partida vieja no se toca.
  assert.strictEqual(e.dinero, 99999);
  // Dos niveles de la misma mejora en un reinicio.
  const d = sim.probarComprasPersonaje(e, ['ahorros', 'ahorros']);
  assert.ok(d.ok);
  assert.strictEqual(d.gastados, 5);
  assert.strictEqual(d.mejoras.ahorros, 2);
});

prueba('tus cualidades: se eligen al empezar de cero entre tres al azar, hasta tres, y cuentan en tu turno', function () {
  const p = config.personaje.cualidades;
  const e = sim.crearEstadoInicial(0);
  e.azar = 11;
  e.personaje.xp = sim.experienciaParaNivel(3);
  assert.deepStrictEqual(sim.cualidadesPersonaje(e), []);
  // Las que no te harían nada no salen nunca.
  const ids = sim.cualidadesParaTi().map(function (r) { return r.id; });
  p.excluidas.forEach(function (id) { assert.ok(ids.indexOf(id) === -1, id); });
  assert.ok(ids.indexOf('buho') !== -1 && ids.indexOf('madrugador') !== -1);
  ids.forEach(function (id) { assert.ok(p.textos[id], 'texto para ti: ' + id); });
  // Tres distintas, y las mismas al volver a pedirlas.
  const o = sim.ofrecerCualidades(e).ofrecidas;
  assert.strictEqual(o.length, p.ofrecidas);
  assert.strictEqual(new Set(o).size, o.length);
  assert.deepStrictEqual(sim.ofrecerCualidades(e).ofrecidas, o);
  // Una que no te ofrecen, no; sin elegir, te quedas como estás.
  const otra = ids.find(function (id) { return o.indexOf(id) === -1; });
  assert.strictEqual(sim.empezarDeCero(e, [], 0, undefined, { entra: otra }).ok, false);
  assert.deepStrictEqual(sim.empezarDeCero(e, [], 0).nuevo.personaje.cualidades, []);
  let n = sim.empezarDeCero(e, [], 0, undefined, { entra: o[0] }).nuevo;
  assert.deepStrictEqual(n.personaje.cualidades, [o[0]]);
  assert.strictEqual(n.personaje.ofertaCualidades, undefined, 'la partida nueva sortea otras');
  // Con el máximo, la nueva entra por una que eliges.
  n.personaje.cualidades = ['cuidadoso', 'honrado', 'pulcro'];
  n.personaje.xp = sim.experienciaParaNivel(3);
  const o2 = sim.ofrecerCualidades(n).ofrecidas;
  o2.forEach(function (id) { assert.ok(n.personaje.cualidades.indexOf(id) === -1, 'no te ofrece las que tienes'); });
  assert.ok(/dejas/.test(sim.empezarDeCero(n, [], 0, undefined, { entra: o2[0] }).mensaje));
  const n2 = sim.empezarDeCero(n, [], 0, undefined, { entra: o2[0], sale: 'honrado' }).nuevo;
  assert.deepStrictEqual(n2.personaje.cualidades, ['cuidadoso', 'pulcro', o2[0]]);
  // En tu turno: los factores de tus cualidades, con los topes de un B.
  const tu = { quien: 'jugador' };
  n2.personaje.cualidades = ['simpatico'];
  assert.strictEqual(sim.factoresConductor(n2, tu).propina, 2);
  n2.personaje.cualidades = ['simpatico', 'honrado', 'pulcro'];
  assert.strictEqual(sim.topeConductor('propina', sim.factoresConductor(n2, tu).propina, tu), config.conductores.topes.propina[1]);
  n2.personaje.cualidades = ['incansable', 'siestaExpres'];
  assert.strictEqual(sim.factoresCansancio(n2, n2.jugador).cansancio, 0.75);
  assert.strictEqual(sim.factoresCansancio(n2, n2.jugador).descanso, 0.5);
  // Una partida de antes (versión 49) empieza sin ninguna.
  require('../js/guardado.js');
  const viejo = JSON.parse(JSON.stringify(sim.crearEstadoInicial(0)));
  viejo.version = 49;
  delete viejo.personaje.cualidades;
  assert.deepStrictEqual(globalThis.Libre.guardado.migrar(viejo).personaje.cualidades, []);
});

prueba('Tarifa de la casa: cobras más en tus carreras, no en las de tus conductores', function () {
  const hacer = function (nivel) {
    const e = sim.crearEstadoInicial(0, function () { return 0.5; });
    sim.terminarIntro(e);
    e.azar = 5;
    e.reloj.minutos += 60;
    if (nivel) e.personaje.mejoras.ingresos = nivel;
    assert.ok(sim.buscarCliente(e, function () { return 0.5; }).ok);
    return e.jugador.carrera.importe;
  };
  const base = hacer(0);
  [1.1, 1.25, 1.5].forEach(function (f, i) {
    assert.ok(Math.abs(hacer(i + 1) - base * f) < 1e-9, 'nivel ' + (i + 1));
    assert.strictEqual(config.personaje.mejoras.find(function (m) { return m.id === 'ingresos'; }).niveles[i].efecto.ingresosTu, f);
  });
});

prueba('gamas de coche: el Tesla y el Mercedes se desbloquean con tu personaje y cuestan su precio con la misma subida', function () {
  const v = config.vehiculos;
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e6;
  assert.deepStrictEqual(sim.gamasDisponibles(e), ['turismo']);
  e.licencias[0].vehiculo = null;
  assert.ok(/personaje/.test(sim.comprarVehiculo(e, e.licencias[0].id, 'tesla').mensaje));
  e.personaje.mejoras.tesla = 1;
  assert.deepStrictEqual(sim.gamasDisponibles(e), ['turismo', 'tesla']);
  // Primer coche: su precio base; el siguiente, con la subida (sea de la gama que sea).
  assert.strictEqual(sim.precioCoche(e, false, 'tesla'), v.modelos.tesla.precio);
  const r = sim.comprarVehiculo(e, e.licencias[0].id, 'tesla');
  assert.ok(r.ok, r.mensaje);
  assert.strictEqual(e.licencias[0].vehiculo, 'tesla');
  e.personaje.mejoras.mercedes = 1;
  // Con un coche propio, el siguiente aún va a precio base; con dos, sube.
  assert.strictEqual(sim.precioCoche(e, false, 'mercedes'), v.modelos.mercedes.precio);
  e.dinero = 1e6;
  sim.comprarLicencia(e);
  assert.ok(sim.comprarVehiculo(e, e.licencias[1].id, 'mercedes').ok);
  assert.strictEqual(sim.precioCoche(e, false, 'mercedes'), Math.round(v.modelos.mercedes.precio * v.factorSubida));
  // Renovar uno cuesta lo de su gama.
  assert.strictEqual(sim.estadoCoche(e, e.licencias[0]).precioRenovar, v.modelos.tesla.precio - sim.valorVentaCoche(e, e.licencias[0]));
});

prueba('gamas de coche: al Tesla no le afectan Híbridos ni GLP, gasta electricidad, se avería y cansa menos', function () {
  const v = config.vehiculos;
  const e = sim.crearEstadoInicial(0);
  const kwh = v.modelos.tesla.kwh100Km / 100 * config.combustible.precioKwh;
  cerca(sim.costePorKm(e, 'tesla'), kwh, 1e-9);
  e.mejoras.hibridos = 1;
  e.mejoras.glp = 1;
  cerca(sim.costePorKm(e, 'tesla'), kwh, 1e-9);
  cerca(sim.costePorKm(e, 'turismo'), v.modelos.turismo.consumoLitros100Km / 100 * config.combustible.precioLitro * 0.65 * 0.7, 1e-9);
  e.mejoras.conduccionEficiente = 1;
  cerca(sim.costePorKm(e, 'tesla'), kwh * 0.9, 1e-9);
  // Tú, en un Tesla: te cansas un 10 % menos.
  e.licencias[0].vehiculo = 'tesla';
  cerca(sim.factoresCansancio(e, e.jugador).cansancio, v.modelos.tesla.efecto.cansancio, 1e-9);
});

prueba('gamas de coche: el Mercedes da más propinas, menos impagos y encuentra antes en el Centro', function () {
  const ef = config.vehiculos.modelos.mercedes.efecto;
  function partida(modelo) {
    const e = sim.crearEstadoInicial(0);
    e.azar = 5;
    e.reloj.minutos = 8 * 60;
    e.licencias[0].vehiculo = modelo;
    return e;
  }
  const a = partida('turismo'), b = partida('mercedes');
  sim.buscarCliente(a, azarFijo(0.5));
  sim.buscarCliente(b, azarFijo(0.5));
  assert.strictEqual(a.jugador.carrera.zona, 'centro');
  const ea = a.jugador.carrera.finEspera - a.jugador.carrera.inicio;
  const eb = b.jugador.carrera.finEspera - b.jugador.carrera.inicio;
  cerca(eb / ea, ef.esperaZonas.centro, 1e-9);
  // Las estadísticas de un conductor en un Mercedes lo cuentan.
  b.dinero = 1e6;
  assert.ok(sim.contratarConductor(b, b.licencias[0].id, 'noche', 0).ok);
  const t = b.licencias[0].turnos.noche;
  const stats = sim.statsConductor(b, t, 'noche');
  b.licencias[0].vehiculo = 'turismo';
  const base = sim.statsConductor(b, t, 'noche');
  const s = function (lista, clave) { return lista.find(function (x) { return x.clave === clave; }).valor; };
  cerca(s(stats, 'propina') / s(base, 'propina'), ef.propinaProb, 1e-9);
  cerca(s(stats, 'sinPagar') / s(base, 'sinPagar'), ef.sinPagar, 1e-9);
});

prueba('tu aspecto y tu nombre: se cambian con las opciones de la config y se conservan al empezar de cero', function () {
  require('../js/guardado.js');
  const e = sim.crearEstadoInicial(0);
  assert.strictEqual(sim.nombrePersonaje(e), 'Tú');
  assert.deepStrictEqual(sim.aspectoPersonaje(e), config.personaje.aspecto.inicial);
  assert.ok(sim.cambiarAspecto(e, 'gafas', 'sol').ok);
  assert.ok(sim.cambiarAspecto(e, 'gorra', '3').ok);
  assert.ok(sim.cambiarAspecto(e, 'pendientes', 'true').ok);
  assert.ok(sim.cambiarAspecto(e, 'barba', 'null').ok);
  assert.strictEqual(sim.aspectoPersonaje(e).gafas, 'sol');
  assert.strictEqual(sim.aspectoPersonaje(e).gorra, 3);
  assert.strictEqual(sim.aspectoPersonaje(e).pendientes, true);
  assert.strictEqual(sim.cambiarAspecto(e, 'gafas', 'monóculo').ok, false);
  assert.strictEqual(sim.cambiarAspecto(e, 'alas', 'sí').ok, false);
  sim.renombrarPersonaje(e, '  Iván   el del taxi muy largo ');
  assert.strictEqual(sim.nombrePersonaje(e), 'Iván el del ta'.slice(0, config.personaje.aspecto.nombreMax));
  sim.renombrarPersonaje(e, '   ');
  assert.strictEqual(sim.nombrePersonaje(e), 'Tú');
  sim.renombrarPersonaje(e, 'Iván');
  e.personaje.xp = sim.experienciaParaNivel(3);
  const n = sim.empezarDeCero(e, [], 0).nuevo;
  assert.strictEqual(sim.nombrePersonaje(n), 'Iván');
  assert.strictEqual(sim.aspectoPersonaje(n).gafas, 'sol');
  // Migración 34 → 35: el aspecto de serie y sin nombre.
  const viejo = JSON.parse(JSON.stringify(sim.crearEstadoInicial(0)));
  viejo.version = 34;
  delete viejo.personaje.aspecto;
  delete viejo.personaje.nombre;
  const m = globalThis.Libre.guardado.migrar(viejo);
  assert.deepStrictEqual(m.personaje.aspecto, config.personaje.aspecto.inicial);
  assert.strictEqual(m.personaje.nombre, null);
});

prueba('tu carrera sale del azar con semilla: misma partida, misma carrera', function () {
  function partida() {
    const e = sim.crearEstadoInicial(0, azarFijo(0.3));
    e.reloj.minutos = 8 * 60;
    return e;
  }
  const a = partida(), b = partida();
  assert.ok(sim.buscarCliente(a).ok);
  assert.ok(sim.buscarCliente(b).ok);
  assert.deepStrictEqual(a.jugador.carrera, b.jugador.carrera);
  assert.strictEqual(a.licencias[0].numero, b.licencias[0].numero);
});

prueba('con una sola licencia, solo la primera mejora de cada rama; el resto, desde la 2.ª licencia', function () {
  config.licenciasParaRestoDeRama = LICENCIAS_RESTO_RAMA;
  try {
    const e = sim.crearEstadoInicial(0);
    e.dinero = 1e6;
    config.ramasMejoras.forEach(function (r) {
      const lista = config.mejoras.filter(function (m) { return m.rama === r.id; });
      assert.ok(!lista[0].requiere, 'la primera de ' + r.id + ' no pide nada');
      assert.strictEqual(sim.faltaParaMejora(e, lista[0]), null);
      assert.ok(sim.comprarMejora(e, lista[0].id).ok, lista[0].id);
      if (lista[1]) {
        const falta = sim.faltaParaMejora(e, lista[1]);
        assert.ok(falta && falta.licencias === LICENCIAS_RESTO_RAMA, lista[1].id + ' espera a la 2.ª licencia');
        assert.strictEqual(sim.comprarMejora(e, lista[1].id).ok, false);
      }
    });
    assert.ok(sim.comprarLicencia(e).ok);
    const segunda = config.mejoras.filter(function (m) { return m.rama === config.ramasMejoras[0].id; })[1];
    assert.strictEqual(sim.faltaParaMejora(e, segunda), null);
    assert.ok(sim.comprarMejora(e, segunda.id).ok);
  } finally {
    config.licenciasParaRestoDeRama = 0;
  }
});

prueba('historia: la introducción sale una vez al principio y el reloj no corre hasta cerrarla', function () {
  require('../js/guardado.js');
  const e = crearEstadoSinIntro(0);
  assert.strictEqual(e.historia.introVista, false);
  assert.ok(config.historia.intro.length >= 1);
  const antes = e.reloj.minutos;
  sim.avanzar(e, 5);
  assert.strictEqual(e.reloj.minutos, antes, 'con la introducción abierta no pasa el tiempo');
  assert.ok(sim.terminarIntro(e).ok);
  sim.avanzar(e, 5);
  assert.ok(e.reloj.minutos > antes);
  // Al empezar de cero no vuelve a salir.
  e.personaje.xp = sim.experienciaParaNivel(3);
  assert.strictEqual(sim.empezarDeCero(e, [], 0).nuevo.historia.introVista, true);
  // Las partidas ya empezadas (versión 35) no la ven.
  const viejo = JSON.parse(JSON.stringify(crearEstadoSinIntro(0)));
  viejo.version = 35;
  delete viejo.historia;
  assert.strictEqual(globalThis.Libre.guardado.migrar(viejo).historia.introVista, true);
});

prueba('ÚNICOS: Paconi se ofrece una vez, solo de día, sin topes, con su sinergia, sus tocayos y su ajuste', function () {
  require('../js/guardado.js');
  const u = config.conductores.unicos.paconi;
  const e = sim.crearEstadoInicial(0);
  e.azar = 21;
  e.dinero = 1e6;
  assert.ok(sim.ofrecerUnico(e, 'paconi').ok);
  assert.strictEqual(sim.ofrecerUnico(e, 'paconi').ok, false, 'no se ofrece dos veces');
  assert.strictEqual(e.candidatos[0].unico, 'paconi');
  // Solo de día.
  assert.ok(/día/.test(sim.contratarConductor(e, e.licencias[0].id, 'noche', 0).mensaje));
  // En la licencia inicial, el día es tuyo: segunda licencia.
  assert.ok(sim.comprarLicencia(e).ok);
  const lic = e.licencias[1];
  assert.ok(sim.comprarVehiculo(e, lic.id).ok);
  assert.ok(sim.contratarConductor(e, lic.id, 'dia', 0).ok);
  const t = lic.turnos.dia;
  assert.strictEqual(t.unico, 'paconi');
  assert.strictEqual(t.categoria, u.categoriaBase);
  assert.ok(sim.unicoEnFlota(e, 'paconi'));
  assert.strictEqual(sim.ofrecerUnico(e, 'paconi').ok, false, 'ya trabaja para ti');
  // Sin topes: un factor absurdo no se recorta.
  assert.strictEqual(sim.topeConductor('espera', 0.01, t), 0.01);
  // Sinergia con la Planta de Paconi.
  const sinPlanta = sim.factoresConductor(e, t).propina;
  t.objetos = ['paconi'];
  cerca(sim.factoresConductor(e, t).propina / sinPlanta, 1.3 * 1.2, 1e-9);
  assert.ok(sim.aportesConductor(t).some(function (a) { return a.tipo === 'sinergia'; }));
  // Tocayos: un Francisco con turno, +5 %; nunca más de +15 %.
  assert.strictEqual(sim.bonoTocayos(e, t), 0);
  lic.turnos.noche = Object.assign({}, t, { id: 999, nombre: 'Francisco', unico: null, objetos: [] });
  cerca(sim.bonoTocayos(e, t), u.tocayos.porCada, 1e-9);
  // Nunca de incógnito.
  assert.strictEqual(sim.trabajaIncognito(e, lic, t, e.reloj.minutos), false);
  // Ajuste de periodos anteriores al cerrar la caja: 8–12 % de lo que facturó.
  e.caja.hoy.porConductor = {};
  e.caja.hoy.porConductor[t.id] = 1000;
  // Justo antes de las 7:00 (Paconi, de día, no trabaja): la caja se cierra.
  lic.turnos.noche = null;
  e.reloj.minutos = 420 + 1440 - 0.2;
  sim.avanzar(e, 0.5);
  assert.ok(e.cierrePendiente, 'se ha cerrado la caja');
  const extra = e.caja.ayer.incidencias.ajuste.importe;
  assert.ok(extra >= 120 - 1e-9 && extra <= 180 + 1e-9, 'ajuste: ' + extra);
  // Cuenta como facturado suyo (estadísticas), aunque en el ticket vaya en incidencias.
  cerca(e.caja.ayer.porConductor[t.id], 1000 + extra, 1e-6);
  // Migración 36 → 37: los conductores de antes, sin único.
  const viejo = JSON.parse(JSON.stringify(e));
  viejo.version = 36;
  delete viejo.licencias[1].turnos.dia.unico;   // como un conductor de antes
  assert.strictEqual(globalThis.Libre.guardado.migrar(viejo).licencias[1].turnos.dia.unico, null);
});

prueba('ÚNICOS: Paconi no comparte coche con El Pelado y no se le mueve al turno de noche', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e6;
  sim.comprarLicencia(e);
  const lic = e.licencias[1];
  sim.comprarVehiculo(e, lic.id);
  sim.ofrecerUnico(e, 'paconi');
  assert.ok(sim.contratarConductor(e, lic.id, 'dia', 0).ok);
  const paconi = lic.turnos.dia;
  // El Pelado en el otro turno: no se puede.
  const pelado = { quien: 'conductor', nombre: 'El Pelado', unico: 'pelado' };
  assert.ok(/no comparte coche/.test(sim.faltaParaTurnoUnico(lic, 'noche', pelado)));
  // Moverlo de noche, no (con el día cerrado).
  e.cierrePendiente = { dias: 1 };
  const r = sim.moverConductor(e, lic.id, 'dia', lic.id + '|noche');
  assert.strictEqual(r.ok, false);
  assert.ok(/día/.test(r.mensaje));
  assert.strictEqual(lic.turnos.dia, paconi);
});

prueba('ÚNICOS: El Pelado dobla turno solo en su coche, nunca se pone malo, nadie se le va y cobra plus por km', function () {
  const u = config.conductores.unicos.pelado;
  const e = sim.crearEstadoInicial(0);
  e.azar = 5;
  e.dinero = 1e6;
  sim.comprarLicencia(e);
  const lic = e.licencias[1];
  sim.comprarVehiculo(e, lic.id);
  assert.ok(sim.ofrecerUnico(e, 'pelado').ok);
  assert.ok(sim.contratarConductor(e, lic.id, 'noche', 0).ok);
  const t = lic.turnos.noche;
  assert.strictEqual(t.unico, 'pelado');
  // Doble turno: el día vacío también es suyo.
  assert.strictEqual(sim.enTurno(lic, 'dia'), t);
  assert.strictEqual(sim.enTurno(lic, 'noche'), t);
  // Y trabaja de día: de 9:00 a 13:00 hace carreras.
  e.reloj.minutos = 9 * 60;
  for (let i = 0; i < 200; i++) sim.avanzar(e, 0.25);
  assert.ok(t.carreras > 0, 'carreras de día: ' + t.carreras);
  // Lo de serie: más pinchazos, nadie se va sin pagar, nunca de baja ni de incógnito.
  cerca(sim.factoresConductor(e, t).pinchazo, 1.1, 1e-9);
  assert.strictEqual(sim.conEfecto(t, 'sinImpagos').tipo, 'unico');
  const st = sim.statsConductor(e, t, 'noche');
  assert.strictEqual(st.find(function (x) { return x.clave === 'baja'; }).valor, 0);
  assert.strictEqual(st.find(function (x) { return x.clave === 'sinPagar'; }).valor, 0);
  assert.strictEqual(sim.trabajaIncognito(e, lic, t, e.reloj.minutos), false);
  // Chicles de menta: +20 % por carrera.
  assert.strictEqual(sim.factorImporteUnico(e, t), 1);
  t.objetos = ['chicles'];
  cerca(sim.factorImporteUnico(e, t), 1.2, 1e-9);
  // Con alguien de día, deja de doblar.
  const otro = Object.assign({}, t, { id: 998, nombre: 'Laura', unico: null, objetos: [] });
  lic.turnos.dia = otro;
  assert.strictEqual(sim.enTurno(lic, 'dia'), otro);
  lic.turnos.dia = null;
  // Al cerrar la caja: +25 % de km en vacío y 0,20 € por cada km, también esos.
  e.caja.hoy.kmPorConductor = {};
  e.caja.hoy.kmPorConductor[t.id] = 400;
  const kmAntes = lic.km;
  e.reloj.minutos = 420 + 1440 - 0.2;
  sim.avanzar(e, 0.5);
  assert.ok(e.cierrePendiente, 'se ha cerrado la caja');
  const km = e.caja.ayer.kmPorConductor[t.id];
  assert.ok(km >= 400);
  cerca(e.caja.ayer.incidencias.plusKm.importe, km * (1 + u.kmExtra) * u.plusKm, 1e-6);
  assert.ok(e.caja.ayer.porConductor[t.id] >= e.caja.ayer.incidencias.plusKm.importe, 'el plus cuenta como facturado suyo');
  assert.ok(lic.km - kmAntes >= 400 * u.kmExtra - 1e-9);
});

prueba('Eventos de clientes: cada 5–8 jornadas, paran el reloj y aplican lo que eliges', function () {
  const ce = config.historia.eventos;
  ce.activos = true;
  try {
    const e = sim.crearEstadoInicial(0);
    e.azar = 3;
    e.dinero = 1e6;
    // Se programa al correr el reloj: entre 5 y 8 jornadas más tarde, de 8:00 a 6:00.
    sim.avanzar(e, 0.1);
    const j = sim.jornadaDe(e.historia.eventos.proximo);
    assert.ok(j >= 5 && j <= 8, 'jornada ' + j);
    const m = (e.historia.eventos.proximo - config.reloj.minutoCierreCaja) % 1440;
    assert.ok(m >= ce.minutoDesde && m <= ce.minutoHasta);
    // Forzado: sale en cuanto corre el reloj, a ti (conduces de día).
    e.reloj.minutos = 9 * 60;
    assert.ok(sim.forzarEventoCliente(e, 'rivas').ok);
    sim.avanzar(e, 0.5);
    const p = sim.eventoPendiente(e);
    assert.ok(p, 'hay evento');
    assert.strictEqual(p.id, 'rivas');
    assert.strictEqual(p.quien, 'tu');
    // Parado mientras decides: ni el reloj ni tu taxímetro.
    const t0 = e.reloj.minutos;
    sim.avanzar(e, 5);
    assert.strictEqual(e.reloj.minutos, t0);
    assert.strictEqual(sim.buscarCliente(e).ok, false);
    assert.strictEqual(sim.cerrarEventoCliente(e).ok, false, 'antes hay que elegir');
    // «Espero a los toros»: 45 € y media hora parado.
    const dinero = e.dinero;
    assert.ok(sim.elegirOpcionEvento(e, 2).ok);
    cerca(e.dinero - dinero, 45, 1e-9);
    assert.strictEqual(e.caja.hoy.incidencias.cliente.importe, 45);
    assert.strictEqual(e.jugador.paradoHasta, t0 + 30);
    assert.strictEqual(e.jugador.motivoParada, 'evento');
    assert.strictEqual(sim.elegirOpcionEvento(e, 0).ok, false, 'solo una vez');
    assert.ok(sim.cerrarEventoCliente(e).ok);
    assert.strictEqual(sim.eventoPendiente(e), null);
    sim.avanzar(e, 1);
    assert.ok(e.reloj.minutos > t0, 'el reloj vuelve a correr');
  } finally {
    ce.activos = false;
  }
});

prueba('Eventos de clientes: Paconi gratis hasta el cierre y luego en tu agenda', function () {
  const ce = config.historia.eventos;
  ce.activos = true;
  try {
    const e = sim.crearEstadoInicial(0);
    e.azar = 9;
    e.dinero = 1e6;
    e.reloj.minutos = 10 * 60;
    sim.forzarEventoCliente(e, 'paconi');
    sim.avanzar(e, 0.5);
    assert.strictEqual(sim.eventoPendiente(e).id, 'paconi');
    assert.ok(sim.elegirOpcionEvento(e, 2).ok);
    sim.cerrarEventoCliente(e);
    const cand = e.candidatos[0];
    assert.strictEqual(cand.unico, 'paconi');
    const precio = config.categorias.find(function (c) { return c.id === 'L'; }).contratar;
    cerca(sim.precioCandidato(cand), precio * (1 - ce.descuentoOferta), 1e-9);
    assert.strictEqual(sim.precioCandidato(cand), 0, 'gratis');
    assert.deepStrictEqual(e.historia.agenda, ['paconi']);
    // Al cerrar la caja se sortean otros candidatos: sigue, a precio normal.
    e.historia.eventos.proximo = 1e9;
    e.reloj.minutos = 420 + 1440 - 0.2;
    sim.avanzar(e, 0.5);
    const otra = e.candidatos.find(function (x) { return x.unico === 'paconi'; });
    assert.ok(otra, 'sigue en los candidatos');
    cerca(sim.precioCandidato(otra), precio, 1e-9);
    // Contratado, sale de la agenda.
    sim.arrancarDia(e);
    sim.comprarLicencia(e);
    const lic = e.licencias[1];
    sim.comprarVehiculo(e, lic.id);
    assert.ok(sim.contratarConductor(e, lic.id, 'dia', e.candidatos.indexOf(otra)).ok);
    assert.deepStrictEqual(e.historia.agenda, []);
  } finally {
    ce.activos = false;
  }
});

prueba('Caras ilustradas: del sexo de su nombre, sin repetir en la flota; las partidas de antes las reciben', function () {
  const c = config.conductores;
  const e = sim.crearEstadoInicial(0);
  e.azar = 77;
  e.dinero = 1e6;
  sim.sortearCandidatos(e);
  const vistas = {};
  e.candidatos.forEach(function (x) {
    assert.ok(x.cara, 'tiene cara');
    assert.ok(c.caras[c.personajes[x.retrato].sexo].indexOf(x.cara) !== -1, x.nombre + ' con cara de su sexo');
    assert.ok(!vistas[x.cara], 'sin repetir');
    vistas[x.cara] = true;
  });
  assert.ok(sim.contratarConductor(e, e.licencias[0].id, 'noche', 0).ok);
  const t = e.licencias[0].turnos.noche;
  assert.ok(t.cara);
  assert.strictEqual(sim.caraDe(t), t.cara);
  // Ningún candidato nuevo repite la cara del contratado.
  sim.sortearCandidatos(e);
  assert.ok(e.candidatos.every(function (x) { return x.cara !== t.cara; }));
  // Migración 38 → 39: un conductor sin cara recibe una de su sexo.
  require('../js/guardado.js');
  const viejo = JSON.parse(JSON.stringify(e));
  delete viejo.licencias[0].turnos.noche.cara;
  viejo.version = 38;
  const nuevo = globalThis.Libre.guardado.migrar(viejo);
  const t2 = nuevo.licencias[0].turnos.noche;
  assert.ok(c.caras[c.personajes[t2.retrato].sexo].indexOf(t2.cara) !== -1);
  // Un ÚNICO sigue con su retrato.
  assert.strictEqual(sim.caraDe({ unico: 'paconi', retrato: 'paconi', cara: 'h01' }), 'paconi');
});

prueba('Combinar solo hasta una categoría: repetidos primero y sin tocar las sinergias de tus ÚNICOS', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 5;
  e.mejoras.taquillas = 3;
  // Apagado: nada se combina.
  e.objetos = { perrito: 3, ambientador: 1, cojin: 1 };
  assert.deepStrictEqual(sim.combinarAutomatico(e), []);
  // Hasta A: 5 B → un A (se gastan los perritos repetidos) y quedan 2 B.
  const r = sim.cambiarCombinarHasta(e, 'A');
  assert.ok(r.ok, r.mensaje);
  const cuenta = function (cat) {
    return config.objetos.lista.filter(function (o) { return o.categoria === cat; })
      .reduce(function (s, o) { return s + (e.objetos[o.id] || 0); }, 0);
  };
  assert.strictEqual(cuenta('B'), 2);
  assert.strictEqual(cuenta('A'), 1);
  assert.strictEqual(e.objetos.perrito, 0, 'primero los repetidos');
  assert.strictEqual(e.objetos.ambientador + e.objetos.cojin, 2, 'se guarda uno de cada');
  // No pasa de A aunque haya 4 A.
  e.objetos.linterna = 4;
  sim.combinarAutomatico(e);
  assert.strictEqual(cuenta('S'), 0);
  // Con Paconi en la flota, su planta (L) no cuenta; los chicles (A) de El Pelado sí, si no está.
  assert.ok(sim.cambiarCombinarHasta(e, 'S').ok);
  assert.strictEqual(cuenta('A'), 1, '5 A → 1 S y queda 1');
  e.objetos = { chicles: 4 };
  sim.ofrecerUnico(e, 'pelado');
  const i = e.candidatos.findIndex(function (c) { return c.unico === 'pelado'; });
  e.dinero = 1e7;
  assert.ok(sim.contratarAReserva(e, i).ok);
  assert.deepStrictEqual(sim.objetosProtegidos(e), ['chicles', 'colines']);
  sim.combinarAutomatico(e);
  assert.strictEqual(e.objetos.chicles, 4, 'los chicles de El Pelado no se combinan');
  assert.ok(sim.cambiarCombinarHasta(e, '').ok);
  assert.strictEqual(e.ajustes.combinarHasta, null);
  assert.ok(!sim.cambiarCombinarHasta(e, 'B').ok, 'hasta B no tiene sentido');
  // Migración 39 → 40.
  require('../js/guardado.js');
  const viejo = JSON.parse(JSON.stringify(e));
  delete viejo.ajustes.combinarHasta;
  viejo.version = 39;
  assert.strictEqual(globalThis.Libre.guardado.migrar(viejo).ajustes.combinarHasta, null);
});

prueba('Saco de colines: solo no hace nada; con Paconi o El Pelado, un 40 % menos de cansancio', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e7;
  const normal = { quien: 'conductor', nombre: 'Ana', retrato: 0, categoria: 'B', cualidad: null, defecto: null, xp: 0, objetos: [] };
  const antes = sim.factoresConductor(e, normal).cansancio;
  normal.objetos = ['colines'];
  assert.strictEqual(sim.factoresConductor(e, normal).cansancio, antes, 'a un conductor normal no le hace nada');
  ['paconi', 'pelado'].forEach(function (id) {
    sim.ofrecerUnico(e, id);
    const i = e.candidatos.findIndex(function (c) { return c.unico === id; });
    assert.ok(sim.contratarAReserva(e, i).ok);
    const t = e.reserva[e.reserva.length - 1];
    const sin = sim.factoresConductor(e, t).cansancio;
    t.objetos = ['colines'];
    assert.ok(Math.abs(sim.factoresConductor(e, t).cansancio / sin - 0.6) < 1e-9, id + ': −40 %');
  });
});

prueba('Daniela: no conduce, dirige (espera, porcentaje, bajas, Paconi), cobra su paga y su evento pide la SL', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 11;
  e.dinero = 1e7;
  const lic = e.licencias[0];
  function contratarUnico(id, turno) {
    sim.ofrecerUnico(e, id);
    const i = e.candidatos.findIndex(function (c) { return c.unico === id; });
    const r = sim.contratarConductor(e, lic.id, turno, i);
    assert.ok(r.ok, r.mensaje);
    return lic.turnos[turno];
  }
  // Tú dejas el volante para que quepan los dos turnos.
  lic.turnos.dia = null;
  e.jugador.ubicacion = null;
  const paconi = contratarUnico('paconi', 'dia');
  const sinElla = sim.factoresConductor(e, paconi);
  assert.strictEqual(sim.porcentajeConductor(e), config.conductores.porcentaje);
  // Paconi pasa a la reserva y entra Daniela de día.
  lic.turnos.dia = null;
  e.reserva.push(paconi);
  const daniela = contratarUnico('daniela', 'dia');
  assert.ok(sim.noConduce(daniela));
  assert.strictEqual(sim.enTurno(lic, 'dia'), null, 'el coche se queda parado');
  const dirige = config.conductores.unicos.daniela.dirige;
  assert.ok(Math.abs(sim.porcentajeConductor(e) - (config.conductores.porcentaje - dirige.porcentaje)) < 1e-9);
  // Paconi (en la reserva) ya nota que manda: menos espera y bajas × su factor × 0,5.
  const conElla = sim.factoresConductor(e, paconi);
  assert.ok(Math.abs(conElla.espera / sinElla.espera - dirige.efecto.espera) < 1e-9);
  assert.ok(Math.abs(conElla.baja / sinElla.baja - dirige.efecto.baja * dirige.sobre.paconi.baja) < 1e-9);
  assert.ok(Math.abs(sim.factoresConductor(e, Object.assign({}, daniela, { id: 'otra' })).espera / sim.factoresConductor(e, daniela).espera - dirige.efecto.espera) < 1e-9,
    'a sí misma no se dirige');
  // Cuidando de Álvaro no dirige.
  daniela.baja = { hasta: sim.jornadaDe(e.reloj.minutos) + 1 };
  assert.strictEqual(sim.porcentajeConductor(e), config.conductores.porcentaje);
  daniela.baja = null;
  // Una jornada entera: no hace carreras y cobra su paga al cierre.
  e.ajustes.pararAlCierre = false;
  const antes = daniela.carreras || 0;
  sim.avanzar(e, config.reloj.segundosPorDia + 1);
  assert.strictEqual(daniela.carreras || 0, antes, 'Daniela no hace carreras');
  const ultimo = e.historial[e.historial.length - 1];
  assert.ok(ultimo);
  const paga = e.caja.ayer.incidencias.paga;
  assert.ok(paga, 'paga y chuches en el ticket');
  assert.strictEqual(paga.importe, -config.conductores.unicos.daniela.paga);
  // Con sus caramelos equipados no cobra la paga (Iván, 13-12-2026).
  const bajaDan = config.conductores.unicos.daniela.baja.prob;
  config.conductores.unicos.daniela.baja.prob = 0;
  daniela.objetos = [config.conductores.unicos.daniela.pagaGratisCon];
  sim.avanzar(e, config.reloj.segundosPorDia);
  assert.ok(!e.caja.ayer.incidencias.paga, 'con caramelos, sin paga');
  config.conductores.unicos.daniela.baja.prob = bajaDan;
  // Su evento, solo con la SL.
  const ev = config.historia.eventos.lista.find(function (x) { return x.id === 'daniela'; });
  e.reserva = [];
  lic.turnos.dia = null;
  assert.ok(!sim.eventoPosible(e, ev, 'dia'));
  e.empresa = { nombre: 'Prueba', jornada: 0 };
  assert.ok(sim.eventoPosible(e, ev, 'dia'));
});

prueba('El grupo de la flota: se abre con la SL, tu primer mensaje y 1–2 conversaciones por cierre', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 21;
  e.dinero = 1e7;
  assert.strictEqual(e.chat, null);
  assert.ok(!sim.enviarPrimerMensaje(e, 'Hola').ok, 'sin SL no hay grupo');
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
  });
  assert.ok(sim.montarSociedad(e, 'Taxis Prueba').ok);
  assert.ok(e.chat && !e.chat.iniciado);
  assert.ok(sim.primerMensajeChat(e).indexOf('Taxis Prueba') !== -1);
  // Antes de tu primer mensaje no se escribe nada.
  e.ajustes.pararAlCierre = false;
  sim.avanzar(e, config.reloj.segundosPorDia + 1);
  assert.strictEqual(e.chat.mensajes.length, 0);
  assert.ok(!sim.enviarPrimerMensaje(e, '   ').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola, equipo').ok);
  assert.strictEqual(e.chat.mensajes[0].texto, 'Hola, equipo');
  assert.strictEqual(e.chat.mensajes[0].de, 'tu');
  assert.strictEqual(e.chat.mensajes.length, 3, 'contestan dos');
  assert.strictEqual(e.chat.noLeidos, 2);
  assert.ok(!sim.enviarPrimerMensaje(e, 'Otra vez').ok);
  sim.leerChat(e);
  assert.strictEqual(e.chat.noLeidos, 0);
  // Varias jornadas: cada cierre escribe algo, nunca más de maxMensajes,
  // y sin {c1} ni {zona} sin rellenar.
  const antes = e.chat.mensajes.length;
  sim.avanzar(e, config.reloj.segundosPorDia + 1);
  assert.ok(e.chat.mensajes.length > antes, 'el cierre escribe en el grupo');
  for (let i = 0; i < 40; i++) sim.avanzar(e, config.reloj.segundosPorDia);
  assert.ok(e.chat.mensajes.length <= config.chat.maxMensajes);
  e.chat.mensajes.forEach(function (m) {
    assert.ok(!/[{}]/.test(m.texto), m.texto);
    assert.ok(m.nombre, 'cada mensaje con su autor');
  });
  // Sin ÚNICOS, ellos no hablan.
  assert.ok(e.chat.mensajes.every(function (m) { return ['paconi', 'pelado', 'daniela'].indexOf(m.de) === -1; }));
  // Migración 40 → 41.
  require('../js/guardado.js');
  const viejo = JSON.parse(JSON.stringify(e));
  delete viejo.chat;
  viejo.version = 40;
  const nuevo = globalThis.Libre.guardado.migrar(viejo);
  assert.ok(nuevo.chat && nuevo.chat.iniciado === false);
});

prueba('Estadísticas: cuentan vómitos, lo perdido sin pagar, objetos encontrados y devueltos', function () {
  const e = flotaDe(1);
  const t = e.licencias[0].turnos.noche;
  t.cualidad = 'honrado'; t.defecto = 'guarro';
  ['hallazgo', 'objeto', 'vomito', 'sinPagar'].forEach(function (tipo) { sim.forzarEvento(e, tipo, tipo === 'hallazgo' ? 'B' : undefined); });
  const antes = Object.assign({}, e.totales);
  for (let i = 0; i < 5000 && (e.eventosForzados || []).length; i++) sim.avanzar(e, 0.1);
  assert.strictEqual(e.totales.hallazgos - (antes.hallazgos || 0), 1);
  assert.strictEqual(e.totales.devueltos - (antes.devueltos || 0), 1);
  assert.strictEqual(e.totales.vomitos - (antes.vomitos || 0), 1);
  assert.ok(e.totales.sinPagar - (antes.sinPagar || 0) > 0, 'euros perdidos');
  assert.ok(e.totales.vomitosEuros - (antes.vomitosEuros || 0) > 0, 'limpieza');
  assert.ok(e.totales.devueltosEuros - (antes.devueltosEuros || 0) > 0, 'recompensa');
  require('../js/guardado.js');
  const viejo = JSON.parse(JSON.stringify(e));
  viejo.totales = { carreras: 1, ingresos: 2, km: 3 };
  viejo.version = 41;
  assert.deepStrictEqual(globalThis.Libre.guardado.migrar(viejo).totales,
    { carreras: 1, ingresos: 2, km: 3, vomitos: 0, sinPagar: 0, hallazgos: 0, devueltos: 0, vomitosEuros: 0, devueltosEuros: 0 });
});

prueba('Rangos de Estadísticas: de Bronce a Diamante, aviso al subir y vistos al migrar', function () {
  const e = sim.crearEstadoInicial(0);
  const u = config.estadisticas.rangos.umbrales;
  assert.strictEqual(sim.rangoEstadistica(e, 'ingresos').nivel, -1);
  e.totales.ingresos = u.ingresos[0];
  let r = sim.rangoEstadistica(e, 'ingresos');
  assert.strictEqual(r.id, 'bronce');
  assert.strictEqual(r.siguiente, u.ingresos[1]);
  e.totales.ingresos = u.ingresos[5] * 2;
  r = sim.rangoEstadistica(e, 'ingresos');
  assert.strictEqual(r.id, 'diamante');
  assert.strictEqual(r.siguiente, null);
  assert.strictEqual(r.progreso, 1);
  e.mejorDia = { dia: 3, ingresos: u.mejorDia[2] };
  assert.strictEqual(sim.rangoEstadistica(e, 'mejorDia').id, 'oro');
  // Aviso una vez por subida.
  const resumen = { eventos: [] };
  sim.comprobarRangos(e, resumen);
  assert.deepStrictEqual(resumen.eventos.map(function (x) { return x.clave + ':' + x.rango; }).sort(), ['ingresos:diamante', 'mejorDia:oro']);
  const otro = { eventos: [] };
  sim.comprobarRangos(e, otro);
  assert.strictEqual(otro.eventos.length, 0, 'no se repite');
  // Al empezar de cero se conservan, y migrar no avisa de lo que ya tenías.
  require('../js/guardado.js');
  const viejo = JSON.parse(JSON.stringify(e));
  delete viejo.rangosVistos;
  viejo.version = 43;
  const m = globalThis.Libre.guardado.migrar(viejo);
  assert.strictEqual(m.rangosVistos.ingresos, 5);
  assert.strictEqual(m.rangosVistos.carreras, -1);
});

prueba('Otras placas: pagar para que salgan otras, cada vez el doble, y a cero al cerrar la caja', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1000;
  const antes = sim.placasEnVenta(e).slice();
  const p1 = sim.precioOtrasPlacas(e);
  assert.strictEqual(p1, config.licencias.otrasPlacas.precioBase);
  assert.ok(sim.cambiarPlacas(e).ok);
  assert.strictEqual(e.dinero, 1000 - p1);
  const nuevas = sim.placasEnVenta(e);
  assert.strictEqual(nuevas.length, config.licencias.placasAElegir);
  assert.ok(!nuevas.some(function (n) { return antes.indexOf(n) !== -1; }), 'otras distintas');
  assert.strictEqual(sim.precioOtrasPlacas(e), p1 * config.licencias.otrasPlacas.factor);
  e.dinero = 0;
  assert.ok(!sim.cambiarPlacas(e).ok, 'sin dinero no');
  e.ajustes.pararAlCierre = false;
  sim.avanzar(e, config.reloj.segundosPorDia + 1);
  assert.strictEqual(sim.precioOtrasPlacas(e), p1, 'al cerrar la caja vuelve al precio de base');
  // El ranking guarda que es un ÚNICO.
  sim.ofrecerUnico(e, 'paconi');
  e.dinero = 1e7;
  assert.ok(sim.contratarAReserva(e, e.candidatos.findIndex(function (c) { return c.unico === 'paconi'; })).ok);
  assert.ok(sim.clasificacionConductores(e).some(function (x) { return x.unico === 'paconi'; }));
});

prueba('Grupo: los km del coche de El Pelado y Daniela solo cuando de verdad cuida de Álvaro', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) { if (!l.vehiculo) sim.comprarVehiculo(e, l.id); });
  assert.ok(sim.montarSociedad(e, 'Prueba').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
  function meter(id, lic, turno) {
    sim.ofrecerUnico(e, id);
    lic.turnos[turno] = null;
    const r = sim.contratarConductor(e, lic.id, turno, e.candidatos.findIndex(function (c) { return c.unico === id; }));
    assert.ok(r.ok, r.mensaje);
  }
  meter('pelado', e.licencias[1], 'noche');
  e.licencias[1].km = 123456.7;
  ['dia', 'noche'].forEach(function (tn) { if (!e.licencias[2].turnos[tn]) sim.contratarConductor(e, e.licencias[2].id, tn, 0); });
  const todas = config.chat.conversaciones.map(function (c) { return c.id; });
  const solo = function (id) { e.chat.recientes = todas.filter(function (x) { return x !== id; }); };
  solo('peladoKm');
  const antes = e.chat.mensajes.length;
  sim.chatAlCierre(e, { dia: 5, chat: [], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} });
  const textos = e.chat.mensajes.slice(antes).map(function (m) { return m.texto; }).join(' | ');
  assert.ok(/123\.457 km/.test(textos), textos);
  // Daniela: sin la pista no sale; con ella, sí.
  meter('daniela', e.licencias[2], 'dia');
  solo('danielaAlvaro');
  const n0 = e.chat.mensajes.length;
  const caja = { dia: 6, chat: [], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} };
  // Por su primera línea: desde el 02-12-2026, con todas las demás ya
  // salidas empieza otro ciclo de charla, y alguna de Daniela también nombra a Álvaro.
  const suya = config.chat.conversaciones.find(function (c) { return c.id === 'danielaAlvaro'; }).lineas[0][1];
  sim.chatAlCierre(e, caja);
  assert.ok(!e.chat.mensajes.slice(n0).some(function (m) { return m.texto.indexOf(suya.slice(0, 20)) === 0; }));
  solo('danielaAlvaro');
  caja.chat = [{ tipo: 'danielaCuida', quien: null }];
  caja.dia = 7;   // el tope de 1–2 cuenta lo ya escrito ese día
  sim.chatAlCierre(e, caja);
  assert.ok(e.chat.mensajes.some(function (m) { return m.texto.indexOf(suya.slice(0, 20)) === 0; }));
  // Paconi: su baja escribe al momento y no deja la pista de la fiebre.
  meter('paconi', e.licencias[0], 'dia');
  const paconi = e.licencias[0].turnos.dia;
  e.chat.recientes = [];
  const n1 = e.chat.mensajes.length;
  assert.ok(sim.chatAlInstante(e, 'baja:paconi'));
  const suyos = e.chat.mensajes.slice(n1);
  assert.ok(suyos.length && suyos.every(function (m) { return m.de === 'paconi'; }));
  e.caja.hoy.chat = [];
  sim.pistaChat(e, 'baja', paconi);
  assert.strictEqual(e.caja.hoy.chat.length, 0);
});

prueba('Grupo: un enfado deja despedir gratis desde el mensaje, con la carta de despido en PDF', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
  });
  assert.ok(sim.montarSociedad(e, 'Prueba').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
  const todas = config.chat.conversaciones.map(function (c) { return c.id; });
  e.chat.recientes = todas.filter(function (x) { return x !== 'enfadoRata'; });
  const caja = { dia: 3, chat: [], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} };
  for (let i = 0; i < 30 && !e.chat.mensajes.some(function (m) { return m.despedir; }); i++) sim.chatAlCierre(e, caja);
  const m = e.chat.mensajes.find(function (x) { return x.despedir; });
  assert.ok(m, 'sale el enfado');
  const antes = e.dinero;
  const conductores = sim.todosLosConductores(e).length;
  const r = sim.despedirPorBarbaridad(e, m.despedir.id);
  assert.ok(r.ok, r.mensaje);
  assert.strictEqual(e.dinero, antes, 'sin finiquito');
  assert.strictEqual(sim.todosLosConductores(e).length, conductores - 1);
  assert.ok(m.despedir.hecho);
  assert.ok(e.chat.mensajes.some(function (x) { return x.de === 'tu' && /^Carta_de_despido_.+\.pdf$/.test(x.pdf); }));
  assert.ok(!sim.despedirPorBarbaridad(e, m.despedir.id).ok, 'una sola vez');
  assert.ok(!sim.despedirPorBarbaridad(e, 12345).ok, 'solo desde un enfado');
});

prueba('Grupo: una conversación no se repite hasta que han salido todas las de su grupo', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
  });
  assert.ok(sim.montarSociedad(e, 'Prueba').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
  const caja = { dia: 3, chat: [], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} };
  const charla = config.chat.conversaciones.filter(function (c) { return !c.cuando && !c.requiere; }).map(function (c) { return c.id; });
  assert.ok(charla.length >= 40);
  const salidas = [];
  for (let i = 0; i < 200 && salidas.length < 40; i++) {
    const antes = e.chat.recientes.slice();
    caja.dia = 3 + i;   // el tope de 1–2 cuenta lo ya escrito ese día
    sim.chatAlCierre(e, caja);
    e.chat.recientes.forEach(function (id) { if (antes.indexOf(id) === -1 && charla.indexOf(id) !== -1) salidas.push(id); });
  }
  assert.ok(salidas.length >= 40);
  assert.strictEqual(new Set(salidas.slice(0, 40)).size, 40, 'las 40 primeras, todas distintas');
});

prueba('Grupo: la misma conversación de un suceso no sale dos veces en 30 jornadas', function () {
  const prob = config.chat.probSuceso;
  config.chat.probSuceso = 1;   // aquí, todo impago da que hablar
  try {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
  });
  assert.ok(sim.montarSociedad(e, 'Prueba').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
  const quien = sim.todosLosConductores(e)[0].t.id;
  const deImpago = config.chat.conversaciones.filter(function (c) { return c.cuando === 'sinPagar'; }).map(function (c) { return c.id; });
  const cuando = {};
  for (let dia = 1; dia <= 60; dia++) {
    // Un impago cada día: antes, sus 2–3 conversaciones salían en bucle.
    const caja = { dia, chat: [{ tipo: 'sinPagar', quien }], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} };
    sim.chatAlCierre(e, caja);
    deImpago.forEach(function (id) {
      if (e.chat.ultimaVez[id] !== dia) return;
      if (cuando[id] !== undefined) assert.ok(dia - cuando[id] >= config.chat.enfriamiento, id + ' repetida a los ' + (dia - cuando[id]) + ' días');
      cuando[id] = dia;
    });
  }
  assert.ok(Object.keys(cuando).length >= 1, 'sale la de impagos');
  assert.ok(Object.keys(cuando).every(function (id) { return cuando[id] > config.chat.enfriamiento; }), 'y vuelve a salir pasado el enfriamiento');
  } finally {
    config.chat.probSuceso = prob;
  }
});

prueba('Grupo: un suceso frecuente da que hablar solo a veces; los raros, siempre', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 77;
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
  });
  assert.ok(sim.montarSociedad(e, 'Prueba').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
  const quien = sim.todosLosConductores(e)[0].t.id;
  const deTipo = function (tipo) { return config.chat.conversaciones.filter(function (c) { return c.cuando === tipo; }).map(function (c) { return c.id; }); };
  const propinas = deTipo('propina');
  let conPropina = 0, porDia = [];
  for (let dia = 1; dia <= 400; dia++) {
    e.chat.ultimaVez = {}; e.chat.recientes = [];   // que siempre haya alguna libre
    sim.chatAlCierre(e, { dia, chat: [{ tipo: 'propina', quien }], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} });
    if (propinas.some(function (id) { return e.chat.ultimaVez[id] === dia; })) conPropina++;
    porDia.push(Object.keys(e.chat.ultimaVez).length);
  }
  const p = conPropina / 400;
  assert.ok(Math.abs(p - config.chat.probSuceso) < 0.06, 'propina en el ' + Math.round(p * 100) + ' % de los cierres');
  assert.ok(porDia.every(function (k) { return k >= config.chat.porCierre.min && k <= config.chat.porCierre.max; }), 'de 1 a 2 por cierre');
  // Una licencia nueva sale siempre.
  e.chat.ultimaVez = {}; e.chat.recientes = [];
  sim.chatAlCierre(e, { dia: 500, chat: [{ tipo: 'licencia', quien: null }], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} });
  assert.strictEqual(e.chat.ultimaVez.licencia, 500);
});

prueba('Grupo: con Paconi y 3 Pacos o Franciscos, le corean tres tocayos distintos', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
  });
  assert.ok(sim.montarSociedad(e, 'Prueba').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
  sim.ofrecerUnico(e, 'paconi');
  e.licencias[0].turnos.dia = null;
  assert.ok(sim.contratarConductor(e, e.licencias[0].id, 'dia', e.candidatos.findIndex(function (c) { return c.unico === 'paconi'; })).ok);
  const otros = sim.todosLosConductores(e).filter(function (x) { return !x.t.unico; }).map(function (x) { return x.t; });
  otros.forEach(function (t) { t.nombre = 'Laura'; });
  const todas = config.chat.conversaciones.map(function (c) { return c.id; });
  const caja = { dia: 3, chat: [], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} };
  const coro = ['paconiClub', 'paconiDiscurso', 'paconiBrindis'];
  const probar = function () {
    e.chat.recientes = todas.filter(function (x) { return coro.indexOf(x) === -1; });
    const n = e.chat.mensajes.length;
    for (let i = 0; i < 20 && e.chat.mensajes.length === n; i++) { caja.dia++; sim.chatAlCierre(e, caja); }
    return e.chat.mensajes.slice(n);
  };
  otros[0].nombre = 'Paco'; otros[1].nombre = 'Francisco';
  // Con dos, el coro no sale (desde el 02-12-2026, con todas las demás ya
  // salidas, empieza otro ciclo de charla: sale otra).
  const textosCoro = [];
  config.chat.conversaciones.filter(function (c) { return coro.indexOf(c.id) !== -1; })
    .forEach(function (c) { c.lineas.forEach(function (l) { textosCoro.push(l[1]); }); });
  assert.ok(probar().every(function (m) { return textosCoro.indexOf(m.texto) === -1; }), 'con dos tocayos no sale');
  otros[2].nombre = 'Paco';
  const nuevos = probar();
  const primeras = config.chat.conversaciones.filter(function (c) { return coro.indexOf(c.id) !== -1; }).map(function (c) { return c.lineas[0][1]; });
  assert.strictEqual(nuevos[0].de, 'paconi', 'sale el coro');
  assert.strictEqual(nuevos.filter(function (m) { return primeras.indexOf(m.texto) !== -1; }).length, 1, 'una sola de las tres por cierre');
  const corean = nuevos.slice(1, 4).map(function (m) { return m.de; });
  assert.strictEqual(new Set(corean).size, 3, 'tres distintos');
  assert.ok(nuevos.slice(1, 4).every(function (m) { return /^(Paco|Francisco)$/.test(m.nombre); }));
});

prueba('Grupo: si llega El Pelado con Paconi en la flota (o al revés), se pican al cierre', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) { if (!l.vehiculo) sim.comprarVehiculo(e, l.id); });
  assert.ok(sim.montarSociedad(e, 'Prueba').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
  const contratar = function (id, lic, tn) {
    sim.ofrecerUnico(e, id);
    lic.turnos[tn] = null;
    assert.ok(sim.contratarConductor(e, lic.id, tn, e.candidatos.findIndex(function (c) { return c.unico === id; })).ok);
  };
  contratar('paconi', e.licencias[1], 'dia');
  assert.ok(!(e.caja.hoy.chat || []).some(function (p) { return /^llega:/.test(p.tipo); }), 'el primero no se pica con nadie');
  contratar('pelado', e.licencias[2], 'noche');
  assert.ok(e.caja.hoy.chat.some(function (p) { return p.tipo === 'llega:pelado'; }));
  const caja = Object.assign({}, e.caja.hoy, { dia: 1 });
  e.chat.recientes = [];
  const n = e.chat.mensajes.length;
  sim.chatAlCierre(e, caja);
  // A la primera, aunque solo haya hueco para una: el pique va antes que «conductor nuevo».
  const suyos = e.chat.mensajes.slice(n).filter(function (m) { return m.de === 'paconi' || m.de === 'pelado'; });
  assert.ok(suyos.length >= 4, 'el pique, entre los dos');
});

prueba('Grupo: la foto puede ir en otra línea (fotoEn): el selfie de Paconi va con su respuesta', function () {
  const e = sim.crearEstadoInicial(0);
  e.azar = 9;
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
  });
  assert.ok(sim.montarSociedad(e, 'Prueba').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
  sim.ofrecerUnico(e, 'paconi');
  e.licencias[1].turnos.dia = null;
  assert.ok(sim.contratarConductor(e, e.licencias[1].id, 'dia', e.candidatos.findIndex(function (c) { return c.unico === 'paconi'; })).ok);
  const conv = config.chat.conversaciones.find(function (c) { return c.id === 'paconiRiego'; });
  assert.ok(config.chat.fotos[conv.foto], 'su foto está en la lista');
  e.chat.recientes = config.chat.conversaciones.filter(function (c) { return !c.cuando && c.id !== 'paconiRiego'; }).map(function (c) { return c.id; });
  const n = e.chat.mensajes.length;
  sim.chatAlCierre(e, { dia: 2, chat: [], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} });
  const nuevos = e.chat.mensajes.slice(n);
  const i = nuevos.findIndex(function (m) { return m.texto === 'Ya sabe, hermano.'; });
  assert.ok(i >= 2, 'sale la conversación');
  assert.strictEqual(nuevos[i].de, 'paconi');
  assert.strictEqual(nuevos[i].foto, 'paconiSelfie', 'la foto, con la respuesta de Paconi');
  assert.ok(!nuevos[i - 2].foto && !nuevos[i - 1].foto, 'y no con las preguntas');
});

prueba('Grupo: las preguntas absurdas de Paconi las escribe solo él, y solo si tiene turno', function () {
  const ids = ['paconiSemaforo', 'paconiPalomas', 'paconiAbreM30', 'paconiGps'];
  const e = sim.crearEstadoInicial(0);
  e.azar = 12;
  e.dinero = 1e7;
  sim.comprarLicencia(e); sim.comprarLicencia(e);
  e.licencias.forEach(function (l) {
    if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
    ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
  });
  assert.ok(sim.montarSociedad(e, 'Prueba').ok);
  assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
  const soloEsas = function () { e.chat.recientes = config.chat.conversaciones.filter(function (c) { return ids.indexOf(c.id) === -1; }).map(function (c) { return c.id; }); };
  const caja = { dia: 2, chat: [], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} };
  // Sin Paconi no salen (sale charla de otro ciclo).
  soloEsas();
  sim.chatAlCierre(e, caja);
  assert.ok(ids.every(function (id) { return e.chat.ultimaVez[id] === undefined; }), 'sin Paconi, no');
  sim.ofrecerUnico(e, 'paconi');
  e.licencias[1].turnos.dia = null;
  assert.ok(sim.contratarConductor(e, e.licencias[1].id, 'dia', e.candidatos.findIndex(function (c) { return c.unico === 'paconi'; })).ok);
  for (let dia = 3; dia < 40 && ids.some(function (id) { return e.chat.ultimaVez[id] === undefined; }); dia++) {
    soloEsas();
    ids.forEach(function (id) { if (e.chat.ultimaVez[id] !== undefined) e.chat.recientes.push(id); });
    const n = e.chat.mensajes.length;
    caja.dia = dia;
    sim.chatAlCierre(e, caja);
    const suya = ids.find(function (id) { return e.chat.ultimaVez[id] === dia; });
    if (!suya) continue;
    const lineas = config.chat.conversaciones.find(function (c) { return c.id === suya; }).lineas;
    const escritos = e.chat.mensajes.slice(n).filter(function (m) { return lineas.some(function (l) { return l[1] === m.texto; }); });
    assert.strictEqual(escritos.length, lineas.length, suya);
    assert.ok(escritos.every(function (m) { return m.de === 'paconi'; }), suya + ': solo él');
  }
  assert.ok(ids.every(function (id) { return e.chat.ultimaVez[id] !== undefined; }), 'salen las cuatro');
});

prueba('Grupo: el recochineo de El Pelado, con él en turno y contestando a otro (también en sus sucesos)', function () {
  const prob = config.chat.probSuceso;
  config.chat.probSuceso = 1;
  try {
    const e = sim.crearEstadoInicial(0);
    e.azar = 31;
    e.dinero = 1e7;
    sim.comprarLicencia(e); sim.comprarLicencia(e);
    e.licencias.forEach(function (l) {
      if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
      ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
    });
    assert.ok(sim.montarSociedad(e, 'Prueba').ok);
    assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
    sim.ofrecerUnico(e, 'pelado');
    e.licencias[1].turnos.noche = null;
    assert.ok(sim.contratarConductor(e, e.licencias[1].id, 'noche', e.candidatos.findIndex(function (c) { return c.unico === 'pelado'; })).ok);
    const otro = sim.todosLosConductores(e).find(function (x) { return !x.t.unico; }).t;
    const pruebas = [['peladoPantalla', null], ['peladoRevision', null], ['peladoPinchazo', 'pinchazo'], ['peladoSinPagar', 'sinPagar'], ['peladoBaja', 'baja']];
    pruebas.forEach(function (p, k) {
      const id = p[0], tipo = p[1];
      const conv = config.chat.conversaciones.find(function (c) { return c.id === id; });
      // Solo queda libre esta en su grupo.
      e.chat.recientes = config.chat.conversaciones.filter(function (c) { return c.id !== id && (c.cuando || null) === tipo; }).map(function (c) { return c.id; });
      e.chat.ultimaVez = {};
      const n = e.chat.mensajes.length;
      sim.chatAlCierre(e, { dia: 10 + k, chat: tipo ? [{ tipo, quien: otro.id }] : [], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} });
      assert.strictEqual(e.chat.ultimaVez[id], 10 + k, id + ' sale');
      const suyo = e.chat.mensajes.slice(n).find(function (m) { return m.de === 'pelado'; });
      assert.ok(suyo && /JAJA/.test(suyo.texto), id + ': se ríe él');
      assert.ok(!/[{}]/.test(suyo.texto), suyo.texto);
      if (tipo) assert.strictEqual(e.chat.mensajes[n].de, otro.id, id + ': empieza quien lo vivió');
      assert.strictEqual(conv.requiere.indexOf('pelado') !== -1, true);
    });
    // «¿Verdad, jefe?» y parecidas, solo en dos (Iván: que no canse).
    const nuevas = ['peladoPantalla', 'peladoAire', 'peladoAtasco', 'peladoRevision', 'peladoPinchazo', 'peladoSinPagar', 'peladoBaja'];
    const conColetilla = config.chat.conversaciones.filter(function (c) { return nuevas.indexOf(c.id) !== -1 && c.lineas.some(function (l) { return /¿(Verdad|No es cierto|O no), jefe\?/.test(l[1]); }); });
    assert.strictEqual(conColetilla.length, 2);
  } finally {
    config.chat.probSuceso = prob;
  }
});

prueba('Caras: Mamadou y Mei con caras que encajan, Bogdan sin las de hombres negros; se corrigen al cargar', function () {
  const c = config.conductores;
  const idx = function (n) { return c.personajes.findIndex(function (p) { return p.nombre === n; }); };
  const e = sim.crearEstadoInicial(0);
  for (let i = 0; i < 30; i++) {
    e.azar = 1000 + i;
    ['Mamadou', 'Mei', 'Bogdan'].forEach(function (n) {
      const p = c.personajes[idx(n)];
      const cara = sim.sortearCara(e, p.sexo, {}, p);
      if (p.caras) assert.ok(p.caras.indexOf(cara) !== -1, n + ' ' + cara);
      if (p.sinCaras) assert.ok(p.sinCaras.indexOf(cara) === -1, n + ' ' + cara);
    });
  }
  // Un Mamadou de antes con una cara que no encaja: al migrar, otra.
  require('../js/guardado.js');
  e.dinero = 1e7;
  assert.ok(sim.contratarConductor(e, e.licencias[0].id, 'noche', 0).ok);
  const t = e.licencias[0].turnos.noche;
  t.retrato = idx('Mamadou'); t.nombre = 'Mamadou'; t.cara = 'h01';
  const viejo = JSON.parse(JSON.stringify(e));
  viejo.version = 45;
  const m = globalThis.Libre.guardado.migrar(viejo);
  assert.ok(c.personajes[idx('Mamadou')].caras.indexOf(m.licencias[0].turnos.noche.cara) !== -1);
});

prueba('La mejora final: con todo al máximo trae a Don Ramón, gratis, que enseña a los demás', function () {
  const e = flotaDe(2);
  e.dinero = 1e9;
  const final = config.mejoras.find(function (m) { return m.requiereTodas; });
  assert.ok(final && final.precio === 500000);
  assert.ok(sim.faltaParaMejora(e, final).todas > 0, 'sin todo, no');
  assert.ok(!sim.comprarMejora(e, final.id).ok);
  config.mejoras.forEach(function (m) {
    if (m.requiereTodas) return;
    e.mejoras[m.id] = m.niveles ? m.niveles.length : 1;
  });
  e.empresa = e.empresa || { nombre: 'Prueba', jornada: 0 };
  assert.strictEqual(sim.faltaParaMejora(e, final), null);
  const antes = e.dinero;
  assert.ok(sim.comprarMejora(e, final.id).ok);
  assert.strictEqual(e.dinero, antes - final.precio);
  const i = e.candidatos.findIndex(function (c) { return c.unico === 'maestro'; });
  assert.ok(i !== -1, 'Don Ramón, entre los candidatos');
  assert.strictEqual(sim.precioCandidato(e.candidatos[i]), 0, 'gratis');
  const otro = e.licencias[0].turnos.noche;
  const sinEl = sim.factoresConductor(e, otro).espera;
  const dinero = e.dinero;
  assert.ok(sim.contratarAReserva(e, i).ok);
  assert.strictEqual(e.dinero, dinero, 'no cuesta nada');
  // En la reserva no dirige: con turno, sí.
  const ramon = e.reserva[e.reserva.length - 1];
  e.reserva.pop();
  e.licencias[1].turnos.dia = ramon;
  assert.ok(Math.abs(sim.factoresConductor(e, otro).espera / sinEl - config.conductores.unicos.maestro.dirige.efecto.espera) < 1e-9);
});

prueba('Grupo: preguntas con dos respuestas, lo que conllevan y su nota; caducan si no respondes', function () {
  config.chat.preguntas.prob = 1;
  try {
    const e = sim.crearEstadoInicial(0);
    e.azar = 5;
    e.dinero = 1e6;
    sim.comprarLicencia(e); sim.comprarLicencia(e);
    e.licencias.forEach(function (l) {
      if (!l.vehiculo) sim.comprarVehiculo(e, l.id);
      ['dia', 'noche'].forEach(function (tn) { if (!l.turnos[tn]) sim.contratarConductor(e, l.id, tn, 0); });
    });
    assert.ok(sim.montarSociedad(e, 'Prueba').ok);
    assert.ok(sim.enviarPrimerMensaje(e, 'Hola').ok);
    const ids = config.chat.preguntas.lista.map(function (q) { return q.id; });
    const caja = { dia: 4, chat: [], carreras: 0, ingresos: 0, extras: 0, combustible: 0, conductores: 0, fijos: 0, otros: 0, incidencias: {} };
    // Solo el adelanto.
    e.chat.recientes = ids.filter(function (x) { return x !== 'adelanto'; });
    sim.abrirPregunta(e, caja, []);
    const m = e.chat.mensajes.find(function (x) { return x.pregunta && x.pregunta.id === 'adelanto'; });
    assert.ok(m, 'sale la pregunta');
    const quien = sim.todosLosConductores(e).find(function (x) { return x.t.id === m.pregunta.c1; }).t;
    const xp = quien.xp || 0, dinero = e.dinero;
    const r = sim.responderPregunta(e, m.pregunta.clave, 0);
    assert.ok(r.ok, r.mensaje);
    assert.strictEqual(e.dinero, dinero - 200);
    assert.strictEqual(quien.xp, xp + config.chat.preguntas.lista[0].opciones[0].resultados[0].xp);
    const ultimo = e.chat.mensajes[e.chat.mensajes.length - 1];
    assert.ok(/200/.test(ultimo.nota) && /experiencia/.test(ultimo.nota), ultimo.nota);
    assert.ok(e.chat.mensajes.some(function (x) { return x.de === 'tu' && x.texto === 'Claro, ahora te los paso.'; }));
    assert.ok(!sim.responderPregunta(e, m.pregunta.clave, 1).ok, 'una sola vez');
    // Otra sin responder: al siguiente cierre, caduca con su queja.
    e.chat.recientes = ids.filter(function (x) { return x !== 'futbolista'; });
    caja.dia = 5;
    sim.abrirPregunta(e, caja, []);
    const f = e.chat.mensajes.find(function (x) { return x.pregunta && x.pregunta.id === 'futbolista'; });
    assert.ok(f);
    // Sin pregunta nueva (desde el 02-12-2026, con todas salidas empieza otro ciclo).
    config.chat.preguntas.prob = 0;
    caja.dia = 6;
    sim.abrirPregunta(e, caja, []);
    config.chat.preguntas.prob = 1;
    assert.ok(f.pregunta.caducada);
    assert.strictEqual(e.chat.mensajes[e.chat.mensajes.length - 1].texto, config.chat.preguntas.sinRespuesta);
    // Cambio de turno: se intercambian de verdad.
    e.chat.recientes = ids.filter(function (x) { return x !== 'cambioTurno'; });
    caja.dia = 7;
    sim.abrirPregunta(e, caja, []);
    const ct = e.chat.mensajes.find(function (x) { return x.pregunta && x.pregunta.id === 'cambioTurno'; });
    const a = ct.pregunta.c1, b = ct.pregunta.c2;
    assert.ok(sim.responderPregunta(e, ct.pregunta.clave, 0).ok);
    const turnoDe = function (id) { let tn = null; e.licencias.forEach(function (l) { ['dia', 'noche'].forEach(function (t) { if (l.turnos[t] && l.turnos[t].id === id) tn = t; }); }); return tn; };
    assert.strictEqual(turnoDe(a), 'noche');
    assert.strictEqual(turnoDe(b), 'dia');
  } finally {
    config.chat.preguntas.prob = 0;
  }
});

prueba('Agenda de contactos: nunca candidatos B, también al rebuscar y con RRHH (sus pesos sin los B)', function () {
  const e = sim.crearEstadoInicial(0);
  e.dinero = 1e7;
  e.personaje.mejoras = { agenda: 1 };
  for (let i = 0; i < 40; i++) {
    e.azar = 100 + i;
    sim.sortearCandidatos(e);
    e.candidatos.forEach(function (x) { assert.notStrictEqual(x.categoria, 'B'); });
  }
  const rrhh = config.mejoras.find(function (m) { return m.id === 'rrhh'; });
  const p5 = rrhh.niveles[4].efecto.pesosCandidatos;
  const pesos = sim.pesosCandidatos(e, p5);
  assert.strictEqual(pesos.B, 0);
  assert.strictEqual(pesos.L, p5.L);
  assert.ok(/^A \d+ %/.test(sim.textoRepartoCandidatos(e, p5)), sim.textoRepartoCandidatos(e, p5));
  // Sin la Agenda, salen B.
  e.personaje.mejoras = {};
  assert.ok(sim.pesosCandidatos(e).B > 0);
});

console.log(pasadas + ' pruebas correctas');

