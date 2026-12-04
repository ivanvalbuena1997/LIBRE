# Libre · traspaso para seguir en otro chat

Resumen del estado del proyecto a **3 de diciembre de 2026** (último commit
de la sesión: «Un contrato diferente sustituye al Diagnóstico…»). Léelo
después de `CLAUDE.md`, que manda sobre todo lo demás.

## 1. Qué es y en qué punto está

**Libre** es un juego incremental de gestión de taxis en Madrid, de Iván.
Empiezas con una licencia y un Corolla de segunda mano conduciendo tú a
clic, y vas montando una flota: licencias, coches, conductores con rasgos y
nivel, objetos, mejoras, tu personaje con prestigio, ÚNICOS (Paconi, El
Pelado, Daniela, Don Ramón) y el grupo de la flota (chat).

Cifras de hoy:

| Qué | Cuánto |
| --- | --- |
| Versión del guardado (`config.versionGuardado`) | 49 |
| Pruebas (`node tests/simulacion.test.js`) | 169, todas pasan |
| Actualizaciones numeradas (`js/actualizaciones.js`, `docs/historial.md`) | 224 |
| Mejoras del árbol | 51 (5 ramas de 10 y la final) |
| Objetos | 47 |
| Conversaciones del grupo | 240, y 15 preguntas (1–2 por jornada, 30 jornadas sin repetir) |
| Commits | ~380 |

Alcance: etapas 1 y 2 de `DISENO.md` («Alcance de la versión actual»), más
el prestigio de tu personaje. No meter VTC, gerentes, otras ciudades ni el
prestigio de la etapa 3.

## 2. Dónde está alojado

- **Código:** GitHub, `ivanvalbuena1997/libre`, rama **`main`**. Se trabaja y
  se sube directamente a `main` (Iván lo pide así). Al hacer push, GitHub
  avisa de que el repositorio se movió a `https://github.com/ivanvalbuena1997/LIBRE.git`
  (el nombre de verdad va en mayúsculas, como la dirección publicada);
  el push funciona igual.
- **Publicado:** en GitHub Pages, tal cual, sin compilar:
  **https://ivanvalbuena1997.github.io/LIBRE/** (confirmado por Iván,
  03-12-2026). Cada push a `main` lo actualiza.
- **Para jugar en local:** abrir `index.html` con doble clic (sin servidor).
- **Fuera de git:** `libre-rework/` (referencia del sistema visual) no está
  en el repositorio.

## 3. Cómo está organizado

| Ruta | Qué hay |
| --- | --- |
| `index.html` | La página. Escribe los `<script>` y el CSS con `document.write` y `?v=<hora>` (para que el navegador no use copias viejas). Un archivo nuevo de `js/` se añade a esa lista. |
| `js/config.js` | **Todos los números del juego** (`Libre.config`): tarifas, zonas, eventos, objetos, rasgos, mejoras, personaje, chat, tierlist… |
| `js/simulacion.js` | La lógica (`Libre.sim`). No toca el DOM; funciona en Node. |
| `js/guardado.js` | Guardar, exportar (comprimido con `js/fflate.js`), importar y **migraciones** entre versiones. |
| `js/ui-*.js` | La interfaz (`Libre.ui`), repartida por pestañas: `ui-comun`, `ui-calle`, `ui-conductores`, `ui-almacen`, `ui-mejoras`, `ui-estadisticas`, `ui-ajustes`, `ui-personaje`, `ui-historia`, `ui-chat`. |
| `js/interfaz.js` | Dibujado, bucle, **un solo listener por tipo de evento** que reparte por `data-*`, botones con precio, arrastrar conductores. |
| `js/ambiente.js`, `retratos.js`, `sonidos.js`, `actualizaciones.js` | Calle de la cabecera, retratos, sonidos sintetizados, historial de actualizaciones. |
| `css/estilos.css` | Estilos. **Colores solo como variables en `:root`.** |
| `imagenes/`, `iconos/`, `fuentes/` | Ilustraciones (hechas por Iván con IA; `imagenes/LEEME.md` las describe), iconos de objetos y fuentes autoalojadas. |
| `tests/simulacion.test.js` | Las pruebas. **Deben pasar antes de cada commit.** |
| `tests/progresion.js`, `prestigio.js`, `objetos.js`, `mejoras.js`, `unicos.js` | Bots que miden el equilibrio (no son pruebas). `objetos.js` y `mejoras.js` van en paralelo (`NUCLEOS=n`) y aceptan `SOLO=id1,id2`. |
| `DISENO.md` | El diseño, escrito para leerlo como diseñador. **Si cambia una regla o un número, se actualiza aquí.** |
| `docs/notas-tecnicas.md` | El detalle técnico de cada sistema (funciones, campos, versión del guardado). Léelo antes de tocar un sistema. |
| `docs/historial.md` | Las actualizaciones numeradas (el mismo texto que `js/actualizaciones.js`). |
| `docs/analisis-*.md` | Informes de los bots (mejoras, objetos, únicos, progresión, prestigio, km). |
| `docs/ideas-futuras.md` | Ideas de Iván, numeradas; las pendientes no se hacen sin hablarlo con él. |

## 4. Cómo funciona (lo esencial)

- **Una sola función avanza el tiempo:** `Libre.sim.avanzar(estado, segundosReales)`.
  La caja se cierra a las 7:00 (`cerrarCaja()`): costes fijos, ticket,
  chat, historial. Antes, `cobrarAlCierre()` cobra enteras las carreras con
  el cliente a bordo.
- **Tu turno es a clic** (`buscarCliente()`); los conductores trabajan solos.
  Hay racha (`bonoRacha()`), cansancio y descansos, libranza por letra,
  averías por km, pinchazos, bajas, impagos, vómitos, lluvia y eventos de
  clientes con decisiones.
- **Acciones del jugador:** funciones de `Libre.sim` que devuelven
  `{ ok, mensaje }`; la interfaz solo las llama (`data-accion` + `data-args`).
- **Mejoras:** `modificadores(estado, zona)` suma los efectos de las
  compradas. Está **guardada en caché por `estado.mejoras`** y el resultado
  va **congelado**: no se modifica. Los niveles de una mejora **sustituyen**
  al anterior, no se suman.
- **Conductores:** `factoresConductor()` junta rasgos, objetos y nivel, y
  `topeConductor()` los limita. Las mejoras van aparte del tope (en
  propinas, desde el 02-12). `statsConductor()` repite las cuentas para la
  ficha (hay una prueba que lo compara).
- **Estado:** JSON plano. Si cambia su forma: subir `versionGuardado` y
  añadir una migración en `guardado.js` (con prueba).
- **Azar:** solo `Libre.sim.azar(estado)` / `generador(estado)`. Nunca
  `Math.random` en lo que afecta a la partida.

## 5. Cómo trabaja Iván (y cómo hay que trabajar con él)

- Todo en **español**: código, comentarios, interfaz, commits y respuestas.
- **La verdad por encima de todo:** si no estás seguro, dilo; no inventes
  datos, fuentes, funciones ni cifras; marca lo aproximado; pregunta si algo
  no está claro.
- **Cambios de equilibrio:** muchas veces pide **«analízalo antes de subir
  nada»**. Entonces se aplica en local, se mide con los bots y se le enseña
  el análisis; se sube solo cuando dice que sí. Un hook avisa de cambios sin
  commit al acabar cada turno: si Iván ha pedido esperar, no se hace commit
  y se le explica.
- **Contenido nuevo** (conversaciones, prompts de imágenes, textos): se le
  enseña antes de subirlo.
- **Cada cambio va con:** pruebas pasando, `DISENO.md` y
  `docs/notas-tecnicas.md` al día, una entrada nueva en
  `js/actualizaciones.js` **y** en `docs/historial.md` (mismo número y
  texto) y, si se ve en pantalla, una comprobación en el navegador
  (Playwright con Chromium, a 390 px de ancho).
- **Commits:** en español, con un título claro y, al final, la línea
  `Co-Authored-By` (y la de la sesión) que indique el sistema. Push a
  `main`.
- Las ilustraciones las hace Iván con IA: se le dan **prompts** y él trae la
  imagen; luego se recorta o reduce y se pone en `imagenes/`.

## 6. Cosas a tener en cuenta en cada cambio

1. **Números del juego, solo en `js/config.js`**, con su comentario
   (`Dato real`, `PROVISIONAL` o `Equilibrio`, con la fecha y «Iván»).
2. **El orden de las mejoras en la config es el de su cadena** (`requiere`):
   hay una prueba que lo exige. Al mover o sustituir una, cambia también el
   `requiere` de la siguiente.
3. **Sustituir o quitar una mejora u objeto rompe partidas guardadas:**
   versión nueva del guardado y migración (hasta ahora: dar la nueva o
   devolver el dinero; se decide con Iván), con su prueba.
4. **Un cambio de objetos o rasgos deja vieja la tierlist** del Almacén
   (`config.tierlist`): hay que volver a medir con `tests/objetos.js` y
   actualizarla. Una prueba avisa si falta un objeto o rasgo.
5. **Grupo de la flota:** los `id` de conversaciones y preguntas son únicos
   y comparten `chat.recientes` (ciclo sin repetir) y `chat.ultimaVez`
   (no repetir en 20 jornadas). Los sucesos con pocas conversaciones se
   notan enseguida.
6. **La interfaz** usa los tokens y componentes `ui-*`; botones de 44 px
   mínimo; animaciones fuera con `prefers-reduced-motion`.
7. **Medir con los bots:** hay ruido. `tests/mejoras.js` y `objetos.js` dan
   el margen de error; una cifra dentro del margen es «no se nota». Las
   mejoras que cambian la demanda chocan con un techo de carreras por hora
   (por eso el método suma cada mejora a una flota sin las que tocan lo
   mismo).

## 7. Errores que ya han pasado (y cómo evitarlos)

- **Hacer commit con una prueba fallando.** Comprobarlo con
  `node tests/simulacion.test.js 2>&1 | grep -q MAL`, no mirando solo la
  última línea.
- **Pruebas que fallan a veces:** `crearEstadoInicial(0)` sin generador
  usa azar distinto en cada ejecución. Buscar el texto exacto de lo que se
  comprueba (no una palabra suelta que pueda salir en otra conversación) o
  fijar el generador.
- **Capturas colándose en el repositorio:** lanzar los scripts de
  Playwright con rutas absolutas al scratchpad, no desde la carpeta del
  juego, y revisar `git status` antes de `git add -A`.
- **Un botón desactivado no recibe toques:** el hueco de un turno libre es
  «contratar» (`data-precio`) y a la vez destino al mover conductores
  (`data-destino`). Sin dinero quedaba desactivado y no se podía colocar a
  nadie de la reserva. Ahora los destinos solo se atenúan (`sin-dinero`).
- **Los id de licencia son números**, pero en `data-*` llegan como texto:
  usar `ui.conductorDe(estado, 'licencia|turno')` en la interfaz.
- **No todo está exportado en `Libre.sim`** (por ejemplo `turnoConductor`):
  mirar la lista del final de `simulacion.js` antes de usar una función
  desde la interfaz.
- **Los niveles de una mejora no se suman** (cada uno sustituye al
  anterior): ojo al calcular su efecto a mano.
- **Topes del conductor:** si un tope incluye las mejoras, al final de la
  partida las mejoras lo llenan y los objetos no hacen nada (pasó con las
  propinas).
- **«Puntos» es ambiguo:** experiencia del personaje (por carrera) no es lo
  mismo que puntos de prestigio (por nivel). Preguntar si no está claro.
- **Playwright trata `aria-disabled` como desactivado** y no hace clic: no
  confundirlo con un fallo del juego.
- **El scratchpad no es permanente:** el `estado.json` de pruebas y los
  scripts de medición se pierden; lo que importe, a `docs/` o a `tests/`.

## 8. Pendiente y abierto

Descartado por Iván (04-12-2026): no se van a hacer, no proponerlos otra vez.

- ~~**Ventilador de pinza:** sigue sin rendir (bajar el cansancio no da
  carreras); propuesto que acorte también los descansos.~~
- ~~**Racha:** con 0,7 s de reacción hace falta Reflejos de taxista;
  propuesto que la ventana no baje de 0,6 s (sin medir).~~
- ~~**Incansable** está descompensado con Blandengue; **Búho y Madrugador**
  siguen por debajo de sus opuestos (se dejaron así).~~
- ~~**Mejoras lentas que se quedaron como están:** Parada en IFEMA y Tarjeta
  VIP.~~
- ~~**Sin medir:** cuánto acelera el prestigio la Reunión de los lunes
  (`tests/prestigio.js`).~~

Sigue abierto:

- **Ideas de Iván** en `docs/ideas-futuras.md`: no se empiezan sin hablarlo.

## 9. Para empezar en un chat nuevo

1. Leer `CLAUDE.md`, este archivo, `DISENO.md` (al menos lo que se vaya a
   tocar) y su apartado de `docs/notas-tecnicas.md`.
2. `node tests/simulacion.test.js` para ver que todo pasa.
3. Antes de tocar equilibrio, mirar el último informe en `docs/analisis-*.md`.
4. Al acabar: pruebas, documentación, actualización numerada, comprobación
   en el navegador si se ve, commit y push a `main`.
