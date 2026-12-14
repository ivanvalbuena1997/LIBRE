/*
 * Libre · interfaz: pestaña Almacén (objetos, combinar, vender y bandeja).
 * Parte de Libre.ui (ver la cabecera de js/interfaz.js).
 */
(function (raiz) {
  'use strict';
  const Libre = raiz.Libre = raiz.Libre || {};
  const ui = Libre.ui = Libre.ui || {};

  function equipados(estado, id) {
    let n = 0;
    estado.licencias.forEach(function (l) {
      ['dia', 'noche'].forEach(function (tn) {
        const t = l.turnos[tn];
        if (t && (t.objetos || []).indexOf(id) !== -1) n++;
      });
    });
    return n;
  }

  /*
   * Casilla de un objeto en el almacén (maqueta almacen.html, sin el nombre:
   * va en el título y en el panel al tocarla): rareza, cantidad y el dibujo
   * sobre el color de su categoría.
   */
  function htmlCasillaObjeto(estado, o) {
    const abierta = ui.fichaInventario === o.id;
    const cat = Libre.sim.buscarCategoria(o.categoria);
    const hay = estado.objetos[o.id];
    return '<button type="button" class="almacen-objeto' + (abierta ? ' abierta' : '') + '" ' +
      'data-ficha-inventario="' + o.id + '" data-inventario="' + o.id + '" aria-expanded="' + abierta + '"' +
      ' title="' + ui.esc(o.nombre) + '" aria-label="' + ui.esc(o.nombre + ': ' + hay + ', categoría ' + cat.nombre) + '">' +
      '<span class="ficha-objeto-rareza ' + ui.claseRareza(o.categoria) + '">' + ui.esc(o.categoria === 'L' ? 'L' : o.categoria) + '</span>' +
      '<span class="almacen-cantidad">×' + hay + '</span>' +
      '<span class="almacen-icono ' + ui.claseFondo(o.categoria) + '">' + ui.icono(o.id) + '</span></button>';
  }

  /* Panel bajo la cuadrícula del objeto tocado: qué es, cuántos y vender. */
  function htmlPanelInventario(estado) {
    const id = ui.fichaInventario;
    const o = id && Libre.sim.buscarObjeto(id);
    if (!o) return '';
    const hay = (estado.objetos || {})[id] || 0;
    if (!hay) return '';
    const puestos = equipados(estado, id);
    return '<div class="almacen-panel ui-tarjeta">' +
      '<div class="almacen-panel-cabecera"><span class="almacen-icono ' + ui.claseFondo(o.categoria) + '">' + ui.icono(o.id) + '</span>' +
      '<span><strong>' + ui.esc(o.nombre) + '</strong><span class="' + ui.claseRareza(o.categoria) + '">' +
      ui.esc(Libre.sim.buscarCategoria(o.categoria).nombre) + '</span></span></div>' +
      '<p>' + ui.esc(o.descripcion) + '</p>' +
      (o.frase ? '<p class="almacen-frase">' + ui.esc(o.frase) + '</p>' : '') +
      '<p class="almacen-panel-nota">' + hay + ' sin equipar' + (puestos ? ' · ' + puestos + (puestos === 1 ? ' equipado' : ' equipados') : '') +
      '. Se equipa desde la ficha de cada conductor.</p>' + htmlCombinar(estado, o) + botonVenta(o.id) + '</div>';
  }

  /*
   * Combinar (Iván, 18-11-2026; desde el 19-11, eligiendo qué se gasta):
   * los objetos sin equipar de la categoría, cada uno con − y +, y el botón
   * cuando hay justo los que pide la categoría. Empieza con la propuesta de
   * objetosParaCombinar() (el tocado, sus copias y los más repetidos).
   * Los LEGENDARIOS no tienen categoría siguiente: no sale nada.
   */
  function seleccionCombinar(estado, o) {
    const n = Libre.sim.cuantosParaCombinar(o.categoria);
    if (!ui.combinarSel || ui.combinarSel.id !== o.id) {
      const cuenta = {};
      (Libre.sim.objetosParaCombinar(estado, o.id) || []).forEach(function (id) { cuenta[id] = (cuenta[id] || 0) + 1; });
      ui.combinarSel = { id: o.id, cuenta };
    }
    // Lo vendido o equipado entretanto deja de contar; nunca más de n.
    let total = 0;
    Object.keys(ui.combinarSel.cuenta).forEach(function (id) {
      const k = Math.min(ui.combinarSel.cuenta[id], (estado.objetos || {})[id] || 0, n - total);
      if (k > 0) { ui.combinarSel.cuenta[id] = k; total += k; } else delete ui.combinarSel.cuenta[id];
    });
    return { n, total, cuenta: ui.combinarSel.cuenta };
  }

  function htmlCombinar(estado, o) {
    const siguiente = Libre.sim.categoriaSiguiente(o.categoria);
    if (!siguiente) return '';
    const cat = Libre.sim.buscarCategoria(o.categoria).nombre;
    const iguales = Libre.config.objetos.lista.filter(function (x) {
      return x.categoria === o.categoria && (estado.objetos[x.id] || 0) > 0;
    });
    const hay = iguales.reduce(function (s, x) { return s + estado.objetos[x.id]; }, 0);
    const sel = seleccionCombinar(estado, o);
    const n = sel.n;
    const cabeza = '<p><strong>Combinar</strong> ' + n + ' de categoría ' + ui.esc(cat) + ' por uno al azar de categoría ' +
      '<span class="' + ui.claseRareza(siguiente.id) + '">' + ui.esc(siguiente.nombre) + '</span>. ';
    if (hay < n) {
      return '<div class="almacen-combinar">' + cabeza + 'Te ' + (n - hay === 1 ? 'falta 1' : 'faltan ' + (n - hay)) +
        ' de categoría ' + ui.esc(cat) + ' sin equipar.</p></div>';
    }
    const elegidos = [];
    Object.keys(sel.cuenta).forEach(function (id) { for (let i = 0; i < sel.cuenta[id]; i++) elegidos.push(id); });
    const filas = iguales.map(function (x) {
      const k = sel.cuenta[x.id] || 0;
      return '<li class="' + (k ? 'elegido' : '') + '"><span class="almacen-icono pequeno ' + ui.claseFondo(x.categoria) + '">' + ui.icono(x.id) + '</span>' +
        '<span><strong>' + ui.esc(x.nombre) + '</strong><small>' + estado.objetos[x.id] + ' sin equipar</small></span>' +
        '<span class="combinar-paso">' +
        '<button type="button" data-combinar-menos="' + x.id + '" aria-label="Gastar uno menos de ' + ui.esc(x.nombre) + '"' + (k ? '' : ' disabled') + '>−</button>' +
        '<output aria-label="' + ui.esc(x.nombre) + ' que se gastan">' + k + '</output>' +
        '<button type="button" data-combinar-mas="' + x.id + '" aria-label="Gastar uno más de ' + ui.esc(x.nombre) + '"' +
        (k < estado.objetos[x.id] && sel.total < n ? '' : ' disabled') + '>+</button></span></li>';
    }).join('');
    return '<div class="almacen-combinar">' + cabeza + 'Elige cuáles gastas: <strong>' + sel.total + ' de ' + n + '</strong>.</p>' +
      '<ul class="combinar-lista">' + filas + '</ul>' +
      '<button type="button" class="ui-boton ui-boton--principal boton-combinar" data-accion="combinarObjetos" data-args="' +
      o.id + '|' + elegidos.join(',') + '"' + (sel.total === n ? '' : ' disabled') + '>Combinar ' + n + ' → 1 ' +
      ui.esc(siguiente.nombre) + '</button></div>';
  }

  /* Botón de vender un objeto (del almacén, o de la bandeja con su posición). */
  function botonVenta(id, deBandeja) {
    const o = Libre.sim.buscarObjeto(id);
    const precio = Libre.sim.buscarCategoria(o.categoria).venta;
    return ui.boton('Vender · ' + ui.euros(precio), 'venderObjeto', deBandeja === undefined ? [id] : [id, deBandeja], 'ui-boton ui-boton--secundario boton-venta');
  }

  /* Objetos sin equipar del almacén, de mejor a peor categoría. */
  function objetosDelAlmacen(estado) {
    const orden = Libre.config.categorias.map(function (c) { return c.id; });
    return Libre.config.objetos.lista.filter(function (o) { return ((estado.objetos || {})[o.id] || 0) > 0; })
      .sort(function (a, b) { return orden.indexOf(b.categoria) - orden.indexOf(a.categoria); });
  }

  /* Lista para vender: cada objeto del almacén con su botón. */
  function htmlListaVenta(estado) {
    return '<ul class="lista-venta">' + objetosDelAlmacen(estado).map(function (o) {
      return '<li><span class="almacen-icono pequeno ' + ui.claseFondo(o.categoria) + '">' + ui.icono(o.id) + '</span>' +
        '<span><strong>' + ui.esc(o.nombre) + '</strong><small><span class="' + ui.claseRareza(o.categoria) + '">' +
        ui.esc(o.categoria === 'L' ? 'L' : o.categoria) + '</span> ×' + estado.objetos[o.id] + '</small></span>' + botonVenta(o.id) + '</li>';
    }).join('') + '</ul>';
  }

  /*
   * Bandeja: lo encontrado con el almacén lleno. Se vende ahí mismo o se
   * hace sitio vendiendo algo del almacén (entra solo).
   */
  function htmlBandeja(estado) {
    const bandeja = estado.bandeja || [];
    if (bandeja.length === 0) return '';
    return '<div class="bandeja ui-tarjeta"><strong>Almacén lleno · ' + bandeja.length + ' por guardar</strong>' +
      '<ul class="lista-venta">' + bandeja.map(function (x, i) {
        const o = Libre.sim.buscarObjeto(x.id);
        return '<li><span class="almacen-icono pequeno ' + ui.claseFondo(o.categoria) + '">' + ui.icono(o.id) + '</span>' +
          '<span><strong>' + ui.esc(o.nombre) + '</strong><small><span class="' + ui.claseRareza(o.categoria) + '">' +
          ui.esc(o.categoria === 'L' ? 'L' : o.categoria) + '</span> Lo encontró ' + ui.esc(x.conductor) + '</small></span>' +
          botonVenta(o.id, i) + '</li>';
      }).join('') + '</ul>' +
      '<p>O vende algo del almacén y entrará solo:</p>' + htmlListaVenta(estado) + '</div>';
  }

  /*
   * Filtros (Iván, 26-11-2026): por categoría (chips) y por la estadística
   * que mejora (desplegable); se pueden juntar. Se recuerdan en el navegador
   * (libre-filtro-almacen), aparte de la partida, como la pestaña elegida.
   * Los efectos sí/no cuentan para la estadística que protegen; la espera de
   * día o de noche, para la espera.
   */
  const CLAVE_FILTRO = 'libre-filtro-almacen';
  const TEXTO_FILTRO = {
    espera: 'Menos espera', propina: 'Más propinas', sinPagar: 'Menos impagos', objeto: 'Devuelve más olvidos',
    hallazgo: 'Encuentra más objetos', suerte: 'Encuentra objetos mejores', baja: 'Menos bajas', pinchazo: 'Menos pinchazos',
    averia: 'Menos averías', limpieza: 'Vómitos más baratos', importeLluvia: 'Cobra más con lluvia',
    cansancio: 'Se cansa menos', descanso: 'Descansa menos rato'
  };
  const STAT_DE_EFECTO = { esperaDia: 'espera', esperaNoche: 'espera', sinImpagos: 'sinPagar', rueda: 'pinchazo', bolsa: 'limpieza' };
  ui.filtroCategoria = '';
  ui.filtroStat = '';
  try {
    const f = JSON.parse(raiz.localStorage.getItem(CLAVE_FILTRO) || '{}');
    if (f && typeof f.categoria === 'string') ui.filtroCategoria = f.categoria;
    if (f && typeof f.stat === 'string') ui.filtroStat = f.stat;
  } catch (e) { /* sin almacenamiento o estropeado: sin filtros */ }

  function guardarFiltro() {
    try { raiz.localStorage.setItem(CLAVE_FILTRO, JSON.stringify({ categoria: ui.filtroCategoria, stat: ui.filtroStat })); } catch (e) { /* da igual */ }
  }

  /* Las estadísticas que mejora un objeto (sin repetir). */
  function statsQueMejora(o) {
    const lista = [];
    Object.keys(o.efecto || {}).forEach(function (k) {
      const v = o.efecto[k];
      let stat = STAT_DE_EFECTO[k] || k;
      let mejora;
      if (v === true) mejora = true;
      else if (typeof v === 'number') mejora = ui.MAS_ES_MEJOR[stat] ? v > 1 : v < 1;
      if (mejora && TEXTO_FILTRO[stat] && lista.indexOf(stat) === -1) lista.push(stat);
    });
    return lista;
  }

  function pasaFiltro(o) {
    if (ui.filtroCategoria && o.categoria !== ui.filtroCategoria) return false;
    if (ui.filtroStat && statsQueMejora(o).indexOf(ui.filtroStat) === -1) return false;
    return true;
  }

  function htmlFiltros(estado) {
    const chips = [{ id: '', nombre: 'Todos' }].concat(Libre.config.categorias.map(function (c) { return { id: c.id, nombre: c.nombre }; }))
      .map(function (c) {
        const activo = ui.filtroCategoria === c.id;
        return '<button type="button" class="ui-chip almacen-filtro' + (activo ? ' activo' : '') + '" data-filtro-categoria="' + c.id +
          '" aria-pressed="' + activo + '">' + ui.esc(c.nombre) + '</button>';
      }).join('');
    // En el desplegable, solo las estadísticas que mejora algún objeto del juego.
    const stats = [];
    Libre.config.objetos.lista.forEach(function (o) {
      statsQueMejora(o).forEach(function (s) { if (stats.indexOf(s) === -1) stats.push(s); });
    });
    const orden = Object.keys(TEXTO_FILTRO);
    stats.sort(function (a, b) { return orden.indexOf(a) - orden.indexOf(b); });
    const opciones = '<option value="">Cualquier efecto</option>' + stats.map(function (s) {
      return '<option value="' + s + '"' + (ui.filtroStat === s ? ' selected' : '') + '>' + ui.esc(TEXTO_FILTRO[s]) + '</option>';
    }).join('');
    return '<div class="almacen-filtros"><div class="almacen-categorias" role="group" aria-label="Filtrar por categoría">' + chips + '</div>' +
      '<select class="almacen-stat" data-filtro-stat aria-label="Filtrar por lo que mejora">' + opciones + '</select></div>';
  }

  /*
   * «Combinar solo hasta…» (Iván, 26-11-2026): la categoría más alta que se
   * fabrica sola al entrar objetos (Libre.sim.cambiarCombinarHasta()).
   */
  function htmlCombinarSolo(estado) {
    const actual = estado.ajustes.combinarHasta || '';
    const opciones = '<option value=""' + (actual ? '' : ' selected') + '>No</option>' +
      Libre.config.categorias.slice(1).map(function (c) {
        return '<option value="' + c.id + '"' + (actual === c.id ? ' selected' : '') + '>' + ui.esc(c.nombre) + '</option>';
      }).join('');
    // Solo los que se combinarían si no estuvieran protegidos (de debajo de la elegida).
    const cats = Libre.config.categorias.map(function (c) { return c.id; });
    const protegidos = Libre.sim.objetosProtegidos(estado).map(function (id) { return Libre.sim.buscarObjeto(id); })
      .filter(function (o) { return cats.indexOf(o.categoria) < cats.indexOf(actual); })
      .map(function (o) { return o.nombre; });
    return '<div class="almacen-auto ui-tarjeta"><label for="combinar-hasta">Combinar solo hasta</label>' +
      '<select id="combinar-hasta" data-cambio="cambiarCombinarHasta">' + opciones + '</select>' +
      '<p class="almacen-panel-nota">' + (actual
        ? 'Al entrar un objeto, se combinan solos los de debajo, primero los repetidos.' +
          (protegidos.length ? ' No se tocan: ' + ui.esc(protegidos.join(', ')) + '.' : '')
        : 'Elige una categoría y los objetos se combinarán solos hasta ella.') + '</p></div>';
  }

  function htmlInventario(estado) {
    // Solo los objetos que tienes sin equipar, de mejor a peor, con los filtros.
    const todos = objetosDelAlmacen(estado);
    const objetos = todos.filter(pasaFiltro).map(function (o) { return htmlCasillaObjeto(estado, o); }).join('');
    let cuerpo;
    if (objetos) cuerpo = '<div class="almacen-objetos">' + objetos + '</div>';
    else if (todos.length) cuerpo = '<p class="ayuda">Ningún objeto de tu almacén cumple estos filtros.</p>';
    else cuerpo = '<p class="ayuda">Tus conductores encuentran objetos al hacer carreras. Se equipan desde su ficha.</p>';
    return htmlBandeja(estado) + (todos.length ? htmlFiltros(estado) : '') + cuerpo + htmlPanelInventario(estado) + htmlCombinarSolo(estado);
  }

  /*
   * Tierlist (Iván, 03-12-2026): una hoja desde el título del Almacén con
   * los objetos, las cualidades y los defectos por tiers
   * (config.tierlist, medido con el bot). Nombres y rarezas, de la config.
   */
  ui.tierlistAbierta = false;
  function notaTier(v) {
    const t = (v > 0 ? '+' : v < 0 ? '−' : '') + ui.factor(Math.abs(v)) + ' %';
    return '<span class="tier-nota ' + (v < 0 ? 'tier-nota--mal' : '') + '">' + t + '</span>';
  }
  function rangoTier(filas, i, campo) {
    const f = filas[i];
    const pct = function (n) { return (n < 0 ? '−' : '') + ui.factor(Math.abs(n)) + ' %'; };
    if (campo === 'desde') {
      if (f.desde === null) return 'menos de ' + pct(filas[i - 1].desde);
      return i === 0 ? pct(f.desde) + ' o más' : pct(f.desde) + '–' + pct(filas[i - 1].desde);
    }
    if (f.hasta === null) return 'menos de ' + pct(filas[i - 1].hasta);
    return i === 0 ? pct(f.hasta) + ' o peor' : pct(filas[i - 1].hasta).replace(' %', '') + ' a ' + pct(f.hasta);
  }
  function htmlTiers(filas, campo, clase, chip) {
    return '<ol class="tier-lista">' + filas.map(function (f, i) {
      return '<li class="tier-fila"><span class="tier-etiqueta ' + clase + '-' + i + '"><strong>' + ui.esc(f.tier) + '</strong>' +
        '<small>' + rangoTier(filas, i, campo) + '</small></span><span class="tier-items">' + f.items.map(chip).join('') + '</span></li>';
    }).join('') + '</ol>';
  }
  function htmlHojaTierlist() {
    if (!ui.tierlistAbierta) return '';
    const t = Libre.config.tierlist;
    const chipObjeto = function (x) {
      const o = Libre.sim.buscarObjeto(x[0]);
      return '<span class="tier-chip">' + ui.etiquetaCategoria(o.categoria, true) + '<span>' + ui.esc(o.nombre) + '</span>' + notaTier(x[1]) + '</span>';
    };
    const chipRasgo = function (x) {
      return '<span class="tier-chip"><span>' + ui.esc(Libre.sim.buscarRasgo(x[0]).nombre) + '</span>' + notaTier(x[1]) + '</span>';
    };
    return '<div class="hoja-fondo" data-cerrar-tierlist></div>' +
      '<div class="hoja hoja-tierlist" role="dialog" aria-modal="true" aria-labelledby="tierlist-titulo">' +
      '<span class="hoja-asa" aria-hidden="true"></span>' +
      '<div class="hoja-cabecera"><h3 id="tierlist-titulo">Tierlist</h3>' + ui.botonCerrarHoja('data-cerrar-tierlist', 'Cerrar la tierlist') + '</div>' +
      '<p class="tier-intro">Lo que cada objeto y cada rasgo suma o resta a lo que deja un conductor B de nivel 5, de media entre el principio, la mitad y el final de la partida. Medido el ' + ui.esc(t.medida) + '.</p>' +
      '<h4 class="tier-titulo">Objetos</h4>' + htmlTiers(t.objetos, 'desde', 'tier', chipObjeto) +
      '<h4 class="tier-titulo">Cualidades</h4>' + htmlTiers(t.cualidades, 'desde', 'tier', chipRasgo) +
      '<h4 class="tier-titulo">Defectos</h4>' + htmlTiers(t.defectos, 'hasta', 'tier-defecto', chipRasgo) + '</div>';
  }

  /*
   * Equipo de la flota (Iván, 03-12-2026): desplegable del Almacén con una
   * fila por conductor (los de las licencias y los de la reserva) y sus
   * huecos. Lo puesto sale con el color de su rareza y se quita al
   * tocarlo; un hueco libre abre la lista del almacén, de mejor a peor
   * rareza; los que llegan con el nivel, con su nivel. Abierto o
   * plegado se recuerda en el navegador.
   */
  ui.equipoAbierto = (function () {
    try { return !!raiz.localStorage.getItem('libre-equipo-flota'); } catch (e) { return false; }
  })();
  ui.equipoEligiendo = null;   // 'licencia|turno' del hueco que se está llenando
  /* Color de lo equipado: el de la rareza del objeto (Iván, 03-12-2026). */
  function claseRarezaObjeto(o) {
    return 'equipo-rareza-' + (o.categoria === 'S+' ? 'Smas' : o.categoria);
  }
  function letraRareza(o) {
    return '<span class="equipo-tier-letra">' + ui.esc(o.categoria) + '</span>';
  }
  function conductoresDelEquipo(estado) {
    const lista = [];
    estado.licencias.forEach(function (l) {
      ['dia', 'noche'].forEach(function (tn) {
        const t = l.turnos[tn];
        if (t && t.quien === 'conductor') lista.push({ t, lic: l.id, turno: tn, donde: Libre.sim.textoLicencia(l) + ' · ' + (tn === 'dia' ? 'día' : 'noche') });
      });
    });
    (estado.reserva || []).forEach(function (t, i) { lista.push({ t, lic: 'reserva', turno: String(i), donde: 'Reserva' }); });
    // De mejor a peor (Iván, 14-12-2026): los ÚNICOS, luego por categoría y,
    // dentro de cada una, por nivel; a igualdad, como estaban.
    const orden = Libre.config.categorias.map(function (c) { return c.id; });
    function rango(t) { return t.unico ? orden.length : orden.indexOf(t.categoria); }
    return lista.map(function (x, i) { return { x, i }; }).sort(function (a, b) {
      return (rango(b.x.t) - rango(a.x.t)) || (Libre.sim.nivelConductor(b.x.t) - Libre.sim.nivelConductor(a.x.t)) || (a.i - b.i);
    }).map(function (y) { return y.x; });
  }
  function htmlFilaEquipo(estado, x) {
    const t = x.t;
    const tabla = Libre.config.conductores.niveles.huecos;
    const nivel = Libre.sim.nivelConductor(t);
    const huecos = Libre.sim.huecosConductor(t);
    const llevados = t.objetos || [];
    const casillas = [];
    llevados.forEach(function (id) {
      const o = Libre.sim.buscarObjeto(id);
      casillas.push('<button type="button" class="equipo-hueco ' + claseRarezaObjeto(o) + '" data-accion="quitarObjeto" data-args="' + x.lic + '|' + x.turno + '|' + id + '"' +
        ' title="' + ui.esc(o.nombre + ': ' + ui.textoEfecto(o.efecto)) + '" aria-label="Quitar ' + ui.esc(o.nombre) + ', categoría ' + ui.esc(o.categoria) + ', a ' + ui.esc(t.nombre) + '">' +
        ui.icono(id) + letraRareza(o) + '</button>');
    });
    for (let i = llevados.length; i < huecos; i++) {
      casillas.push('<button type="button" class="equipo-hueco equipo-hueco--libre" data-equipo-elegir="' + x.lic + '|' + x.turno + '"' +
        ' aria-label="Hueco libre de ' + ui.esc(t.nombre) + ': equipar un objeto">+</button>');
    }
    for (let n = nivel + 1; n <= tabla.length && casillas.length < tabla[tabla.length - 1]; n++) {
      if (tabla[n - 1] > tabla[n - 2]) casillas.push('<span class="equipo-hueco equipo-hueco--cerrado">Nivel ' + n + '</span>');
    }
    // Con la insignia de categoría y el nivel, como en Conductores (Iván, 14-12-2026).
    return '<li class="equipo-fila"><span class="cara-foto equipo-cara"><span class="retrato">' + Libre.retratos.svg(Libre.sim.caraDe(t)) + '</span>' +
      ui.htmlCirculos(t) + '</span>' +
      '<span class="equipo-quien"><strong>' + ui.esc(t.nombre) + '</strong><small>Nivel ' + nivel + ' · ' + ui.esc(x.donde) + '</small></span>' +
      '<span class="equipo-huecos">' + casillas.join('') + '</span></li>';
  }
  function htmlEquipo(estado) {
    const lista = conductoresDelEquipo(estado);
    if (!lista.length) return '';
    const libres = lista.reduce(function (s, x) { return s + Math.max(0, Libre.sim.huecosConductor(x.t) - (x.t.objetos || []).length); }, 0);
    const abierto = ui.equipoAbierto;
    const cabecera = '<button type="button" class="equipo-cabecera" data-equipo-flota aria-expanded="' + abierto + '" aria-controls="equipo-flota">' +
      '<span>Equipo de la flota<small>' + (libres ? libres + (libres === 1 ? ' hueco libre' : ' huecos libres') : 'Todos los huecos llenos') + '</small></span>' +
      '<span class="flota-plegar" aria-hidden="true">' + (abierto ? '▲' : '▼') + '</span></button>';
    if (!abierto) return '<div class="ui-tarjeta equipo-flota">' + cabecera + '</div>';
    return '<div class="ui-tarjeta equipo-flota">' + cabecera + '<div id="equipo-flota">' +
      '<p class="equipo-nota">Toca un objeto puesto para quitarlo; un hueco libre, para equipar. El color es su rareza.</p>' +
      '<ul class="equipo-lista">' + lista.map(function (x) { return htmlFilaEquipo(estado, x); }).join('') + '</ul></div></div>';
  }
  /* Hoja para llenar un hueco: lo del almacén que no lleva ya, de mejor a peor rareza. */
  function htmlHojaElegirObjeto(estado) {
    const clave = ui.equipoEligiendo;
    if (!clave) return '';
    const partes = clave.split('|');
    const x = ui.conductorDe(estado, clave);
    const t = x && x.t;
    if (!t) { ui.equipoEligiendo = null; return ''; }
    const llevados = t.objetos || [];
    // objetosDelAlmacen() ya viene de mejor a peor rareza.
    const lista = objetosDelAlmacen(estado).filter(function (o) { return llevados.indexOf(o.id) === -1; }).map(function (o) {
        return '<li><button type="button" class="equipo-opcion" data-accion="equiparObjeto" data-args="' + partes[0] + '|' + partes[1] + '|' + o.id + '">' +
          '<span class="equipo-hueco ' + claseRarezaObjeto(o) + '">' + ui.icono(o.id) + letraRareza(o) + '</span>' +
          '<span class="equipo-opcion-texto"><strong>' + ui.esc(o.nombre) + '</strong><small>' + ui.esc(ui.textoEfecto(o.efecto)) + '</small></span>' +
          '<span class="equipo-cantidad">×' + estado.objetos[o.id] + '</span></button></li>';
      }).join('');
    return '<div class="hoja-fondo" data-cerrar-equipo-elegir></div>' +
      '<div class="hoja hoja-equipo" role="dialog" aria-modal="true" aria-labelledby="equipo-elegir-titulo">' +
      '<span class="hoja-asa" aria-hidden="true"></span>' +
      '<div class="hoja-cabecera"><h3 id="equipo-elegir-titulo">Equipar a ' + ui.esc(t.nombre) + '</h3>' +
      ui.botonCerrarHoja('data-cerrar-equipo-elegir', 'Cerrar') + '</div>' +
      (lista ? '<ul class="equipo-opciones">' + lista + '</ul>' : '<p class="ayuda">No tienes objetos en el almacén que no lleve ya.</p>') + '</div>';
  }

  /* «Libra los lunes · fin de semana: días impares» (según letra y paridad). */

  const seccionAlmacen = {
    id: 'sec-almacen',
    firma: function (estado) { return ui.firmaFlota(estado) + '|' + ui.filtroCategoria + '|' + ui.filtroStat + '|' + estado.ajustes.combinarHasta + '|' + ui.tierlistAbierta +
      '|' + ui.equipoAbierto + '|' + ui.equipoEligiendo + '|' + JSON.stringify((estado.reserva || []).map(function (t) { return [t.nombre, t.objetos, t.xp]; })); },
    html: function (estado) {
      return '<div class="pantalla-titulo"><h2 class="ui-titulo ui-titulo--pantalla">Almacén</h2>' +
        // Lo que vale todo lo guardado (venta de almacén y bandeja).
        '<span class="almacen-valor" title="Lo que te darían si lo vendieras todo">Vale ' + ui.euros(Libre.sim.valorAlmacen(estado)) + '</span>' +
        '<span>Objetos ' + Libre.sim.objetosEnAlmacen(estado) + ' de ' + Libre.sim.capacidadAlmacen(estado) + '</span></div>' +
        '<button type="button" class="ui-boton ui-boton--secundario ui-boton--ancho tier-abrir" data-abrir-tierlist>Tierlist de objetos y rasgos</button>' +
        htmlEquipo(estado) + htmlInventario(estado) + htmlHojaTierlist() + htmlHojaElegirObjeto(estado);
    }
  };

  /* Pestaña Conductores: reserva, licencias con sus turnos y la ficha. */

  Object.assign(ui, { htmlListaVenta, objetosDelAlmacen, seccionAlmacen, guardarFiltro });
})(globalThis);
