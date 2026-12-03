# Revisión de objetos (2.ª medición)

18 de noviembre de 2026, por la tarde, con todos los cambios del día aplicados:

- **Objetos y precios:**
  - Venta rebajada: B 20 €, A 50 €, S 150 €, S+ 400 €, LEGENDARIO 1.200 €.
  - Bolsa, Cámara y Rueda pasan de mejoras a objetos.
  - 37 objetos con su frase y la cualidad Urraca (con su opuesto, Desastre).
- **Sucesos:** pinchazos 4 %, bajas 2 % y averías 0,3 % por turno; clientes sin pagar 2 % por carrera.
- **Ritmo:** licencia a 2.500 €, «Siguiente» hacia crecer, RRHH, Oficina con el 45 % y combinar.

La primera medición (con los precios y reglas de la mañana) está en el historial de git.

## Cómo se ha medido

Lo mide `node tests/objetos.js 16 80`, en unos 8 minutos:

- **La flota:** 3 licencias con **5 conductores B de nivel 5, sin rasgos**, todos con lo mismo. Se compara con la misma flota sin nada.
- **El tamaño:** 16 semillas de 80 jornadas.
- **Neto:** € por conductor y jornada.
- **Encontrado:** lo que vale vendido lo que encuentran (Linterna, Gato, Detector y Urraca viven de esto). No se cuenta en el neto.
- **Dos momentos:**
  - **Pronto:** sin mejoras. Base: 97 € de neto y 14 € encontrados.
  - **Tarde:** Callejero, Taxi impecable, Propinas 3, Pago con tarjeta, Mecánico 3 y Deflectores. Base: 115 € y 17 €.
- **Ruido:** cada cifra tiene unos ±1,5 €. **Diferencias de menos de 3 € no son seguras**, y los B quedan casi todos dentro del ruido.
- **Turno:** lo que vale solo de día o solo de noche se reparte entre toda la flota. En un conductor de su turno vale **el doble**.

## Resultados (momento «tarde»)

| Objeto | Cat. | Neto | Encontrado | **Total** |
| --- | --- | --- | --- | --- |
| Detector de metales | S+ | −0,1 | +26,3 | **+26,2** |
| Gato de la suerte | S+ | +3,2 | +11,5 | **+14,6** |
| Porción de pizza | L | +12,8 | +1,0 | **+13,8** |
| Planta de Paconi | L | +11,6 | +0,9 | **+12,5** |
| Navegador con tráfico | S+ | +7,5 | +0,9 | **+8,5** |
| Nevera con agua fría | S+ | +9,6 | −1,1 | **+8,5** |
| Bidón energético | L | +8,0 | −0,1 | **+7,9** (de noche, ~16) |
| Bolsa para vómitos | S+ | +7,3 | −1,4 | **+5,9** (de noche, ~12) |
| Linterna de bolsillo | A | +0,6 | +4,9 | **+5,6** |
| Silla ergonómica | S+ | +4,8 | +0,8 | **+5,6** |
| Bocata de calamares | L | +5,2 | +0,3 | **+5,5** (de día, ~11) |
| Rueda de repuesto | S | +5,7 | −0,5 | **+5,2** |
| Radio-escáner | S | +5,2 | 0 | **+5,2** |
| Bufanda mitad y mitad | S | +4,9 | +0,1 | **+5,0** |
| Botiquín | S | +3,9 | +0,5 | +4,4 |
| Calcetines de la suerte | S | +4,0 | +0,2 | +4,2 |
| Cargador para clientes | S | +5,3 | −1,5 | +3,7 |
| Detector de baches | S+ | +3,6 | −0,2 | +3,4 |
| Alfombrillas de goma | A | +4,7 | −1,7 | +3,0 |
| Vitaminas | A | +3,1 | −0,4 | +2,7 |
| GPS | A | +2,0 | −0,2 | +1,9 |
| Chicles de menta | A | +2,7 | −0,9 | +1,8 |
| Callejero de papel | B | +2,1 | −0,3 | +1,7 |
| Kit de herramientas | S | +1,7 | −0,2 | +1,5 |
| Caramelos | A | +2,9 | −1,4 | +1,5 |
| Cámara de seguridad | S | +2,4 | −1,2 | +1,2 |
| Cojín lumbar | B | +1,6 | −0,4 | +1,2 |
| Manómetro | A | +2,1 | −0,9 | +1,1 |
| Espejo panorámico | A | +0,3 | −0,3 | 0 |
| Mapa del Metro de 1998 | B | 0 | 0 | 0 (a propósito) |
| Ambientador, Perrito, Rosario, Termo, Gafas, Funda | B | | | entre −2 y +1 (ruido) |
| Datáfono portátil | S | +0,2 | −1,3 | −1,1 (ruido) |

**Rasgos, para comparar:**

| Rasgo | Total |
| --- | --- |
| Simpático | +9,5 |
| Conoce la ciudad | +7,3 |
| **Urraca** | **+6,0** (casi todo en lo que encuentra) |
| **Desastre** | **−6,0** |
| Lento | −8,6 |

La Urraca y el Desastre quedan donde deben, a la altura de los otros rasgos.

## Tierlist

| Tier | Objetos |
| --- | --- |
| **S** (más de 12 €) | Detector de metales · Gato de la suerte · Porción de pizza · Planta de Paconi |
| **A** (7–12 €) | Navegador · Nevera · Bidón energético (en un conductor de noche, S) |
| **B** (4,5–7 €) | Bolsa para vómitos (de noche, A) · Linterna · Silla ergonómica · Bocata (de día, A) · Rueda de repuesto · Radio-escáner · Bufanda |
| **C** (2,5–4,5 €) | Botiquín · Calcetines · Cargador · Detector de baches · Alfombrillas · Vitaminas |
| **D** (menos de 2,5 €) | GPS · Chicles · Callejero · Kit de herramientas · Caramelos · Cámara de seguridad · Cojín · Manómetro · Espejo · Datáfono · todos los B · Mapa del Metro |

## Qué ha cambiado y qué se ve

1. **Ya no hay objetos muertos.**
   - Sin las mejoras de Bolsas y Cámara, la Funda, las Alfombrillas (+3 €), el Espejo y el Datáfono vuelven a hacer algo.
   - Con más pinchazos y bajas, los que los reducen ya se notan: Botiquín +4,4 €, Detector de baches +3,4 €, Vitaminas +2,7 € (antes, entre 0 y 1 €).
2. **La Rueda (+5,2 €) y la Bolsa (+5,9 €; ~12 € de noche) valen lo que su categoría.**
3. **La Cámara se queda corta para ser S** (+1,2 €). Un cliente que no paga solo te quita la mitad del importe, porque el conductor tampoco cobra su parte. Con un 2 % de impagos, evitarlos da poco.
4. **El Detector de metales está roto** (+26 €, el doble que la Pizza). Encuentra un 80 % más y un 30 % sube de categoría. El Gato (+15 €) también se pasa un poco para S+. Lo que encuentran vale además para combinar, así que en la partida pesan aún más.
5. **Los LEGENDARIOS:** la Pizza y la Paconi son los mejores objetos «normales». El Bocata sigue flojo (+5,5 €), aunque en un conductor de día ronda +11 €.
6. **Los B quedan todos entre −2 y +2 €**, dentro del ruido. Es lo esperable (sus efectos son de un 2–10 %), pero la diferencia con la A es pequeña.

## Progresión con todo aplicado

Medido con el bot (`node tests/progresion.js`, 10 semillas):

| Perfil | 2.ª licencia | 3 licencias | A los 150 min |
| --- | --- | --- | --- |
| **Sigue «Siguiente»** | minuto 22 | minuto 45 | 9,5 licencias · 1.820 € de neto por jornada |
| Flota | 26 | 49 | 9,2 licencias · 1.830 € |
| Equilibrado (mejoras baratas primero) | 107 | 126 | 4 licencias · 1.000 € |
| Gestor (deja el volante) | — | — | 1 licencia · 420 € |

- **Esta mañana** (antes de todos los cambios), la 2.ª licencia llegaba al minuto 33 en el mejor caso y al 109 siguiendo la tarjeta.
- **A los 150 minutos** hay algo menos de neto que a mediodía (1.820 € frente a 2.100 €), porque los sucesos ahora cuestan más.
- **Oficina de gestión:** dejar el volante baja el neto un 7 % (antes, un 30 %). El bot gestor sigue con una licencia porque gasta en mejoras baratas, no por la Oficina.
- **Casi todos los conductores siguen siendo B** (17 de 18 a los 150 minutos). «Siguiente» no propone RRHH (1.500 €), porque no cuenta como crecer, y el bot no lo compra.

## Propuestas (sin aplicar)

| # | Problema | Propuesta |
| --- | --- | --- |
| 1 | Detector de metales roto | Bajarlo a un 30 % más de hallazgo y un 15 % de suerte (unos +11 €). |
| 2 | El Gato se pasa un poco | Un 20 % más de hallazgo en vez de un 40 % (unos +10 €). |
| 3 | Cámara floja para S | Bajarla a A, o que además dé un +10 % de propinas («el cliente se porta mejor si sabe que le graban»). |
| 4 | El Bocata, flojo para LEGENDARIO | Que su −12 % de espera valga de día y de noche. |
| 5 | Casi todos los conductores son B | Que «Siguiente» proponga RRHH cuando tienes 3 licencias o más. |
| 6 | Los B no se distinguen | Subir algo sus efectos (por ejemplo, Ambientador +15 %) o dejarlos como relleno para combinar, que ahora tiene sentido. |

## Aplicadas el 18-11-2026 (y medidas otra vez)

Las seis propuestas están aplicadas:

| Qué | Cambio | Total, «tarde» |
| --- | --- | --- |
| Detector de metales | +30 % de hallazgo y 15 % de suerte | +26,2 → **+9,4 €** |
| Gato de la suerte | +20 % de hallazgo | +14,6 → **+10,0 €** |
| Cámara de seguridad | Pasa a A y da +10 % de propinas | +1,2 → **+4,2 €** (la mejor A) |
| Bocata de calamares | −12 % de espera de día y de noche | +5,5 → **+11,1 €** |
| Objetos B | Efectos algo más altos (Ambientador +15 %, Cojín −25 %, Termo y Gafas −6 %, Funda −40 %, Callejero −4 %, Perrito, Rosario) | Ahora entre +1 y +3 €, todavía cerca del ruido |
| «Siguiente» | Con 3 licencias o más propone el Curso de zonas y RRHH | El bot compra el Curso hacia el minuto 63 y RRHH hacia el 67 |

**Cómo queda la parte alta de la tierlist:**

| Tier | Objetos |
| --- | --- |
| S | Pizza, Paconi y Bocata |
| A | Gato, Detector de metales, Navegador, Nevera y Bidón |

**Ritmo siguiendo «Siguiente»:**
- La 2.ª licencia llega al minuto 21 y la 3.ª al 46.
- A los 150 minutos hay 9 licencias y unos 2.050 € de neto por jornada.

**Conductores:** siguen siendo casi todos B (15 de 16 a los 150 minutos). La mayoría se contrata antes de tener RRHH, y el bot no despide a nadie para cambiarlo por uno mejor.


## 3.ª medición (2 de diciembre de 2026)

`node tests/objetos.js 16 80` (8 min), con las reglas de hoy: cansancio,
propinas y recompensas repartidas con el conductor, mejoras reequilibradas.
Misma flota que antes (3 licencias, 5 conductores B de nivel 5). Las bases
han bajado (neto «tarde» 72,5 € por conductor y jornada; el 18-11 eran
115 €) por el cansancio, los sucesos y lo que ahora se queda el conductor.
Ruido: ±1 € por cifra.

Base pronto: neto 58,6 € y encuentra 9,1 € por conductor y jornada
Base tarde: neto 72,5 € y encuentra 10,7 € por conductor y jornada
| Qué | Cat. | Pronto: neto (±) | Pronto: encontrado | Tarde: neto (±) | Tarde: encontrado | Tarde: total |
| --- | --- | --- | --- | --- | --- | --- |
| Mapa del Metro de 1998 | B | 0,0 (0,0) | 0,0 | 0,0 (0,0) | 0,0 | 0,0 |
| Perrito del salpicadero | B | 0,8 (0,9) | -0,0 | 2,3 (1,0) | -0,3 | 1,9 |
| Rosario del retrovisor | B | 0,4 (1,1) | 1,0 | 0,1 (0,9) | -0,1 | 0,0 |
| Ambientador | B | -0,5 (0,5) | 0,8 | 0,0 (1,2) | -0,1 | -0,0 |
| Cojín lumbar | B | -0,1 (0,6) | 1,2 | 1,3 (0,6) | 0,2 | 1,6 |
| Termo de café | B | -0,6 (1,2) | 1,4 | 1,4 (1,0) | -0,5 | 0,9 |
| Gafas de sol | B | -0,3 (1,1) | 0,1 | -0,2 (0,9) | -0,6 | -0,8 |
| Funda de asientos | B | 1,4 (0,8) | 1,1 | 1,2 (0,7) | -0,3 | 0,9 |
| Pegatina «Aceptamos Bizum» | B | 0,9 (0,8) | 1,6 | -0,1 (0,9) | 0,0 | -0,1 |
| Luces LED de colores en el techo | B | -0,6 (1,0) | 1,0 | 0,0 (0,9) | -0,6 | -0,6 |
| Paquete de pañuelos | B | -0,0 (0,8) | 0,9 | 1,3 (0,7) | -0,4 | 0,8 |
| Callejero de papel | B | 0,5 (1,1) | 0,7 | 0,8 (1,0) | 0,6 | 1,4 |
| GPS | A | 1,8 (0,8) | 1,1 | 2,6 (1,0) | -0,2 | 2,4 |
| Manómetro de ruedas | A | 0,8 (0,8) | 0,1 | 1,1 (0,7) | -0,3 | 0,8 |
| Caramelos para clientes | A | 0,6 (1,0) | 0,6 | -0,5 (0,9) | 1,4 | 0,9 |
| Espejo panorámico | A | 0,9 (0,8) | 1,6 | -0,1 (0,9) | 0,0 | -0,1 |
| Vitaminas | A | -0,7 (0,6) | 1,3 | 1,4 (0,6) | -0,0 | 1,3 |
| Alfombrillas de goma | A | 1,7 (1,1) | 1,5 | 1,6 (0,9) | -0,0 | 1,5 |
| Paquete de chicles de menta | A | 1,3 (0,9) | 0,7 | 1,9 (1,6) | -0,1 | 1,7 |
| Linterna de bolsillo | A | -1,1 (0,8) | 4,7 | -1,2 (1,0) | 2,7 | 1,5 |
| Cámara de seguridad | A | 2,5 (0,8) | 2,1 | 1,5 (0,8) | 0,1 | 1,6 |
| Antifaz de avión | A | 0,2 (1,4) | 2,0 | 0,7 (1,0) | -0,7 | -0,0 |
| Rueda de repuesto | S | 4,5 (1,0) | 1,4 | 4,6 (0,7) | -0,4 | 4,2 |
| Radio-escáner | S | 2,1 (0,7) | 0,8 | 3,9 (1,0) | 0,2 | 4,1 |
| Kit de herramientas | S | 1,1 (0,8) | 1,0 | 1,3 (0,8) | 0,4 | 1,7 |
| Cargador para clientes | S | -1,6 (0,9) | 0,6 | 1,9 (0,8) | -0,4 | 1,6 |
| Botiquín | S | 0,4 (0,7) | 2,0 | 1,2 (0,7) | 0,1 | 1,3 |
| Saco de 10 kg de colines | S | 0,0 (0,0) | 0,0 | 0,0 (0,0) | 0,0 | 0,0 |
| Spotify Premium | S | -4,6 (0,7) | 0,8 | -1,6 (0,8) | 0,3 | -1,3 |
| Datáfono portátil | S | 0,6 (1,1) | 0,2 | -1,1 (1,0) | -0,7 | -1,8 |
| Calcetines de la suerte (sin lavar) | S | 6,5 (1,2) | 0,5 | 3,7 (1,1) | 0,4 | 4,1 |
| Bufanda mitad y mitad | S | 0,1 (0,9) | 1,5 | 0,8 (0,9) | -0,6 | 0,2 |
| Ventilador de pinza | S | -2,4 (0,9) | 1,1 | -3,2 (1,1) | 0,2 | -2,9 |
| Bolsa para vómitos | S+ | 3,4 (1,0) | 0,4 | 4,5 (0,9) | 0,2 | 4,7 |
| Navegador con tráfico en directo | S+ | 4,3 (1,2) | 0,6 | 5,3 (0,9) | -0,0 | 5,3 |
| Silla ergonómica | S+ | -0,9 (0,9) | 1,3 | -0,2 (0,8) | 0,1 | -0,2 |
| Nevera con agua fría | S+ | 2,3 (1,2) | 1,4 | 4,2 (0,9) | 0,8 | 5,0 |
| Detector de baches | S+ | 2,6 (0,8) | -0,0 | 2,9 (0,7) | -0,4 | 2,5 |
| Asiento con masaje | S+ | 2,5 (1,2) | 1,7 | 1,2 (1,3) | -0,0 | 1,2 |
| Gato de la suerte | S+ | -0,4 (0,7) | 4,3 | 0,2 (0,7) | 5,9 | 6,1 |
| Detector de metales | S+ | -0,8 (0,6) | 6,6 | -0,8 (1,1) | 6,8 | 6,1 |
| Planta de Paconi | L | 5,3 (0,8) | 2,1 | 8,0 (0,7) | 2,6 | 10,6 |
| Puré de J.A. | L | 11,6 (1,3) | 0,5 | 13,2 (0,9) | 1,6 | 14,7 |
| Bocata de calamares infinito | L | 9,5 (1,0) | 1,9 | 7,5 (0,9) | 0,9 | 8,5 |
| Porción de pizza | L | 7,2 (1,1) | 1,0 | 8,6 (0,9) | 0,2 | 8,8 |
| Bidón energético | L | 7,1 (1,0) | 2,3 | 8,0 (1,1) | 0,6 | 8,6 |
| Café con porras de las 6 de la mañana | L | 5,3 (0,8) | 1,9 | 4,9 (1,0) | 0,1 | 5,1 |
| Cualidad Urraca | rasgo | -1,1 (0,9) | 5,9 | -0,9 (0,8) | 3,3 | 2,4 |
| Cualidad Conoce la ciudad | rasgo | 4,7 (1,7) | 0,3 | 4,7 (0,7) | 0,3 | 5,0 |
| Cualidad Simpático | rasgo | 1,0 (1,0) | 0,8 | 2,3 (1,0) | 0,2 | 2,6 |
| Defecto Desastre | rasgo | -1,3 (0,8) | -2,9 | -1,5 (1,1) | -4,3 | -5,8 |
| Defecto Lento | rasgo | -9,2 (1,3) | 0,5 | -6,8 (0,9) | -1,1 | -7,9 |
_456 s_

**Lo que sale:**
- **Los de impagos no dan casi nada** (Bizum −0,1, Espejo −0,1, Rosario 0,
  Datáfono −1,8, Cámara +1,6): solo un 2 % de las carreras se van sin pagar
  y de esas solo pierdes tu parte. Además estaban desordenados: la Cámara
  (A) anula todos los impagos y da propinas; el Datáfono (S) solo quita la
  mitad; el Espejo (A) hace lo mismo que la Pegatina Bizum (B).
- **Los de propinas tampoco** (Ambientador 0, LED −0,6, Caramelos +0,9,
  Bufanda +0,2, Cargador +1,6): la propina media es ~2 % de lo facturado
  (15 % de las carreras, del 5 al 25 % del importe) y ahora la mitad es
  del conductor. Hasta Simpático (el doble de propinas) da +2,6 €.
- **Los de cansancio salen en cero o en negativo** (Ventilador −2,9,
  Spotify −1,3, Silla −0,2, Antifaz 0, Masaje +1,2). Comprobado aparte
  (8 semillas × 20 jornadas): con el Ventilador la flota hace las mismas
  carreras (104 por jornada) pero anda 72 km más en vacío. En esta flota
  hay más coches que clientes, así que descansar no quita carreras y
  ahorra combustible. Las Porras (descansos un 67 % más cortos) sí dan
  carreras (+7 %), pero se quedan en +5,1 €.
- **Fuera de su tier:** en S, Datáfono, Ventilador, Spotify, Bufanda,
  Botiquín, Cargador y Kit de herramientas dan menos de 2 € (lo de una
  A); en S+, Silla y Masaje; en L, las Porras (+5,1) dan menos que las
  mejores S+ (+6).
- **Bien colocados:** los LEGENDARIOS (Puré +14,7, Paconi +10,6, Pizza,
  Bidón y Bocata ~+8,5), las mejores S+ (Gato y Detector +6,1, Navegador
  +5,3, Nevera +5, Bolsa +4,7) y las mejores S (Rueda +4,2, Escáner y
  Calcetines +4,1).


## 4.ª medición: tres momentos (2 de diciembre de 2026, noche)

`node tests/objetos.js 16 80` (11 min en 4 procesos), con los impagos ya
al 5 %. Tres momentos: **pronto** (sin mejoras), **tarde** (Callejero, Taxi
impecable, Propinas 3, Pago con tarjeta, Mecánico 3 y Deflectores) y
**final** (todas las mejoras al máximo, menos la final). Total = neto +
lo que vale lo encontrado, en € por conductor y jornada; entre paréntesis,
el error típico del neto (en «final», ±2,5–3,5: la flota gana mucho más y
el azar pesa más).

Base pronto: neto 53,4 € y encuentra 9,7 € por conductor y jornada
Base tarde: neto 67,8 € y encuentra 10,1 € por conductor y jornada
Base final: neto 497,8 € y encuentra 26,7 € por conductor y jornada
| Qué | Cat. | Pronto: total (±) | Tarde: total (±) | Final: total (±) |
| --- | --- | --- | --- | --- |
| Mapa del Metro de 1998 | B | 0,0 (0,0) | 0,0 (0,0) | 0,0 (0,0) |
| Perrito del salpicadero | B | 0,5 (1,2) | 4,5 (1,0) | 3,1 (2,7) |
| Rosario del retrovisor | B | 4,8 (0,9) | 3,8 (0,9) | 14,4 (3,3) |
| Ambientador | B | -1,0 (1,1) | 0,3 (0,7) | -1,4 (3,4) |
| Cojín lumbar | B | 0,9 (0,8) | -0,3 (0,6) | 3,9 (2,6) |
| Termo de café | B | 4,3 (0,9) | 1,6 (1,0) | 0,6 (2,5) |
| Gafas de sol | B | 2,1 (1,3) | 2,6 (0,8) | -6,3 (3,6) |
| Funda de asientos | B | 1,4 (1,0) | 2,1 (1,0) | 21,5 (2,7) |
| Pegatina «Aceptamos Bizum» | B | 2,6 (1,2) | 1,2 (0,7) | 2,6 (2,4) |
| Luces LED de colores en el techo | B | 0,4 (1,3) | 1,2 (0,9) | -1,4 (3,4) |
| Paquete de pañuelos | B | 1,6 (0,9) | 2,6 (1,0) | 11,1 (2,8) |
| Callejero de papel | B | 3,6 (1,0) | 4,4 (1,1) | -0,3 (2,5) |
| GPS | A | 2,4 (0,9) | 5,7 (1,0) | 3,9 (2,7) |
| Manómetro de ruedas | A | 4,1 (1,2) | 1,8 (0,6) | 1,5 (2,5) |
| Caramelos para clientes | A | 0,8 (1,2) | 1,5 (0,8) | -1,4 (3,4) |
| Espejo panorámico | A | 2,6 (1,2) | 1,2 (0,7) | 2,6 (2,4) |
| Vitaminas | A | 0,8 (0,9) | -0,1 (0,5) | 4,8 (2,6) |
| Alfombrillas de goma | A | 1,0 (1,1) | 3,2 (0,7) | 26,2 (3,6) |
| Paquete de chicles de menta | A | 1,0 (1,2) | 2,9 (0,7) | 0,2 (2,2) |
| Linterna de bolsillo | A | 6,4 (0,8) | 7,2 (1,1) | 11,6 (1,9) |
| Cámara de seguridad | A | 9,2 (0,7) | 6,9 (0,8) | 28,2 (2,5) |
| Antifaz de avión | A | 3,1 (1,2) | 3,0 (1,0) | 5,6 (2,8) |
| Rueda de repuesto | S | 8,6 (0,9) | 5,0 (1,0) | 0,6 (2,5) |
| Radio-escáner | S | 4,3 (0,8) | 6,4 (0,7) | 5,7 (2,9) |
| Kit de herramientas | S | 2,0 (0,8) | 2,6 (0,8) | -1,2 (2,2) |
| Cargador para clientes | S | 0,8 (1,2) | 4,0 (0,7) | 2,1 (3,0) |
| Botiquín | S | 1,6 (0,9) | 0,3 (0,8) | 6,3 (2,4) |
| Saco de 10 kg de colines | S | 0,0 (0,0) | 0,0 (0,0) | 0,0 (0,0) |
| Spotify Premium | S | 0,3 (1,1) | 0,1 (1,1) | -3,3 (3,7) |
| Datáfono portátil | S | 4,7 (0,8) | 1,5 (1,0) | 9,0 (3,5) |
| Calcetines de la suerte (sin lavar) | S | 7,5 (1,2) | 6,0 (0,8) | -4,7 (3,7) |
| Bufanda mitad y mitad | S | 2,1 (1,5) | 4,4 (0,8) | 5,9 (2,8) |
| Ventilador de pinza | S | -0,5 (1,0) | -2,0 (0,9) | 0,3 (2,8) |
| Bolsa para vómitos | S+ | 4,6 (1,3) | 9,2 (1,0) | 56,8 (3,4) |
| Navegador con tráfico en directo | S+ | 8,6 (1,4) | 8,0 (1,1) | 5,0 (3,3) |
| Silla ergonómica | S+ | 2,2 (0,9) | 1,8 (0,8) | 12,6 (2,5) |
| Nevera con agua fría | S+ | 7,5 (1,1) | 4,9 (0,9) | 20,4 (3,8) |
| Detector de baches | S+ | 6,4 (1,2) | 3,4 (0,7) | -3,7 (3,6) |
| Asiento con masaje | S+ | 4,8 (1,0) | 4,9 (0,7) | 6,2 (2,5) |
| Gato de la suerte | S+ | 7,3 (1,2) | 8,5 (0,9) | 14,0 (2,5) |
| Detector de metales | S+ | 6,6 (1,1) | 5,9 (1,0) | 7,7 (2,5) |
| Planta de Paconi | L | 8,0 (1,1) | 8,2 (1,0) | 7,0 (2,6) |
| Puré de J.A. | L | 12,8 (1,3) | 12,8 (0,7) | 20,5 (2,5) |
| Bocata de calamares infinito | L | 9,5 (1,4) | 8,5 (1,1) | 12,4 (1,9) |
| Porción de pizza | L | 9,6 (1,4) | 9,9 (0,8) | 10,0 (2,4) |
| Bidón energético | L | 8,7 (1,0) | 9,4 (0,9) | 6,2 (3,2) |
| Café con porras de las 6 de la mañana | L | 6,5 (1,1) | 8,3 (1,1) | 13,9 (2,9) |
| Cualidad Urraca | rasgo | 7,1 (1,1) | 4,8 (0,6) | 13,9 (3,0) |
| Cualidad Conoce la ciudad | rasgo | 5,3 (1,1) | 6,7 (0,7) | 1,4 (2,8) |
| Cualidad Simpático | rasgo | 2,9 (0,7) | 4,4 (0,8) | -1,4 (3,4) |
| Defecto Desastre | rasgo | -1,5 (0,9) | -4,2 (0,8) | -12,1 (3,2) |
| Defecto Lento | rasgo | -5,7 (1,1) | -8,1 (1,0) | -5,7 (3,1) |
_16 semillas × 80 jornadas, en 691 s_

**Lo que sale:**
- **Al final, los objetos de propinas no hacen nada.** El tope de propinas
  de un conductor (×2,5, y algo más con nivel; ×2,8 en un B de nivel 5)
  incluye las mejoras, y con Propinas al máximo y la Tarjeta VIP las
  mejoras ya ponen ×2,67. Ambientador, LED, Caramelos y Simpático salen
  idénticos (−1,4): juegan la misma partida.
- **La Cámara (A) es mejor que muchas S:** +9,2 / +6,9 / +28,2. Con los
  impagos al 5 % ya se nota; el Datáfono (S) queda en +4,7 / +1,5 / +9,0.
- **Al final, lo que te para el coche cuesta mucho** (cada hora parado
  vale más): la Bolsa para vómitos da +56,8 (más que cualquier
  LEGENDARIO), las Alfombrillas +26,2, la Funda +21,5 y los Pañuelos +11,1.
  Al revés, lo de pinchazos vale poco con la Grúa (Rueda +0,6, Detector de
  baches −3,7, Kit −1,2).
- **El cansancio cuenta al final** (Silla +12,6, Porras +13,9), no al
  principio, cuando sobran coches para los clientes que hay.
- **Flojas para su tier en los tres momentos:** Ventilador (S), Spotify
  (S), Kit de herramientas (S); y para S+, el Detector de baches.


## 5.ª medición: el tope de propinas y cinco objetos (2 de diciembre de 2026)

Con el tope de propinas solo del conductor, la Cámara en S y el Datáfono
en A, y la propuesta de Iván para cinco objetos (aplicada):

| Objeto | Antes | Ahora | Pronto / Tarde / Final, antes | Ahora |
| --- | --- | --- | --- | --- |
| Ventilador de pinza (S) | −15 % de cansancio | −20 % | −0,5 / −2,0 / +0,3 | +0,3 / −0,2 / −0,5 |
| Spotify Premium (S) | +20 % de propinas, −12 % de cansancio | +25 %, −15 % | +0,3 / +0,1 / −3,3 | +1,2 / 0,0 / +14,4 |
| Kit de herramientas (S) | −35 % de averías, −20 % de pinchazos | −50 %, −40 % | +2,0 / +2,6 / −1,2 | +5,2 / +3,1 / +0,6 |
| Botiquín (S) | −45 % de bajas | −55 % | +1,6 / +0,3 / +6,3 | +2,0 / +0,8 / +7,2 |
| Detector de baches (S+) | −50 % de pinchazos, −30 % de averías | y −7 % de espera | +6,4 / +3,4 / −3,7 | +7,0 / +8,0 / +0,8 |

- El Ventilador sigue sin hacer nada: bajar el cansancio no da carreras
  (los descansos duran lo mismo, y cuando sobran coches descansar no
  cuesta). Lo que rinde es acortar los descansos (Antifaz, Porras).
- Con el tope nuevo, al final de la partida los objetos de propinas
  cuentan: Nevera +45,3, Cámara +34,3, Pizza +31, Gato +27,1, Paconi +26,7,
  Cargador +18, Bufanda +17,2, Caramelos +16,2. Simpático, +64,7 (un +13 %
  sobre los ~500 € por jornada de un conductor al final).

Base pronto: neto 53,4 € y encuentra 9,7 € por conductor y jornada
Base tarde: neto 67,8 € y encuentra 10,1 € por conductor y jornada
Base final: neto 497,8 € y encuentra 26,7 € por conductor y jornada
| Qué | Cat. | Pronto: total (±) | Tarde: total (±) | Final: total (±) |
| --- | --- | --- | --- | --- |
| Mapa del Metro de 1998 | B | 0,0 (0,0) | 0,0 (0,0) | 0,0 (0,0) |
| Perrito del salpicadero | B | 0,5 (1,2) | 4,5 (1,0) | 2,7 (3,1) |
| Rosario del retrovisor | B | 4,8 (0,9) | 3,8 (0,9) | 11,2 (3,7) |
| Ambientador | B | -1,0 (1,1) | 0,3 (0,7) | 9,3 (2,7) |
| Cojín lumbar | B | 0,9 (0,8) | -0,3 (0,6) | 3,9 (2,6) |
| Termo de café | B | 4,3 (0,9) | 1,6 (1,0) | 0,6 (2,5) |
| Gafas de sol | B | 2,1 (1,3) | 2,6 (0,8) | -6,3 (3,6) |
| Funda de asientos | B | 1,4 (1,0) | 2,1 (1,0) | 21,5 (2,7) |
| Pegatina «Aceptamos Bizum» | B | 2,6 (1,2) | 1,2 (0,7) | 2,6 (2,4) |
| Luces LED de colores en el techo | B | 0,4 (1,3) | 1,2 (0,9) | 2,6 (3,2) |
| Paquete de pañuelos | B | 1,6 (0,9) | 2,6 (1,0) | 11,1 (2,8) |
| Callejero de papel | B | 3,6 (1,0) | 4,4 (1,1) | -0,3 (2,5) |
| GPS | A | 2,4 (0,9) | 5,7 (1,0) | 3,9 (2,7) |
| Manómetro de ruedas | A | 4,1 (1,2) | 1,8 (0,6) | 1,5 (2,5) |
| Caramelos para clientes | A | 0,8 (1,2) | 1,5 (0,8) | 16,2 (3,1) |
| Espejo panorámico | A | 2,6 (1,2) | 1,2 (0,7) | 2,6 (2,4) |
| Vitaminas | A | 0,8 (0,9) | -0,1 (0,5) | 4,8 (2,6) |
| Alfombrillas de goma | A | 1,0 (1,1) | 3,2 (0,7) | 26,2 (3,6) |
| Paquete de chicles de menta | A | 1,0 (1,2) | 2,9 (0,7) | 7,1 (4,4) |
| Linterna de bolsillo | A | 6,4 (0,8) | 7,2 (1,1) | 11,6 (1,9) |
| Cámara de seguridad | S | 9,2 (0,7) | 6,9 (0,8) | 34,3 (4,4) |
| Antifaz de avión | A | 3,1 (1,2) | 3,0 (1,0) | 5,6 (2,8) |
| Rueda de repuesto | S | 8,6 (0,9) | 5,0 (1,0) | 0,6 (2,5) |
| Radio-escáner | S | 4,3 (0,8) | 6,4 (0,7) | 5,7 (2,9) |
| Kit de herramientas | S | 5,2 (1,1) | 3,1 (0,6) | 0,6 (2,9) |
| Cargador para clientes | S | 0,8 (1,2) | 4,0 (0,7) | 18,0 (3,7) |
| Botiquín | S | 2,0 (0,9) | 0,8 (0,6) | 7,2 (2,5) |
| Saco de 10 kg de colines | S | 0,0 (0,0) | 0,0 (0,0) | 0,0 (0,0) |
| Spotify Premium | S | 1,2 (0,8) | -0,0 (1,1) | 14,4 (2,7) |
| Datáfono portátil | A | 4,7 (0,8) | 1,5 (1,0) | 9,0 (3,5) |
| Calcetines de la suerte (sin lavar) | S | 7,5 (1,2) | 6,0 (0,8) | -4,7 (3,7) |
| Bufanda mitad y mitad | S | 2,1 (1,5) | 4,4 (0,8) | 17,2 (3,4) |
| Ventilador de pinza | S | 0,3 (1,2) | -0,2 (0,7) | -0,5 (2,6) |
| Bolsa para vómitos | S+ | 4,6 (1,3) | 9,2 (1,0) | 56,8 (3,4) |
| Navegador con tráfico en directo | S+ | 8,6 (1,4) | 8,0 (1,1) | 5,0 (3,3) |
| Silla ergonómica | S+ | 2,2 (0,9) | 1,8 (0,8) | 12,6 (2,5) |
| Nevera con agua fría | S+ | 7,5 (1,1) | 4,9 (0,9) | 45,3 (3,1) |
| Detector de baches | S+ | 7,0 (0,9) | 8,0 (0,8) | 0,8 (3,7) |
| Asiento con masaje | S+ | 4,8 (1,0) | 4,9 (0,7) | 6,2 (2,5) |
| Gato de la suerte | S+ | 7,3 (1,2) | 8,5 (0,9) | 27,1 (1,9) |
| Detector de metales | S+ | 6,6 (1,1) | 5,9 (1,0) | 7,7 (2,5) |
| Planta de Paconi | L | 8,0 (1,1) | 8,2 (1,0) | 26,7 (3,0) |
| Puré de J.A. | L | 12,8 (1,3) | 12,8 (0,7) | 20,5 (2,5) |
| Bocata de calamares infinito | L | 9,5 (1,4) | 8,5 (1,1) | 12,4 (1,9) |
| Porción de pizza | L | 9,6 (1,4) | 9,9 (0,8) | 31,0 (3,3) |
| Bidón energético | L | 8,7 (1,0) | 9,4 (0,9) | 6,2 (3,2) |
| Café con porras de las 6 de la mañana | L | 6,5 (1,1) | 8,3 (1,1) | 13,9 (2,9) |
| Cualidad Urraca | rasgo | 7,1 (1,1) | 4,8 (0,6) | 13,9 (3,0) |
| Cualidad Conoce la ciudad | rasgo | 5,3 (1,1) | 6,7 (0,7) | 1,4 (2,8) |
| Cualidad Simpático | rasgo | 2,9 (0,7) | 4,7 (1,0) | 64,7 (3,9) |
| Defecto Desastre | rasgo | -1,5 (0,9) | -4,2 (0,8) | -12,1 (3,2) |
| Defecto Lento | rasgo | -5,7 (1,1) | -8,1 (1,0) | -5,7 (3,1) |
_16 semillas × 80 jornadas, en 689 s_


## 6.ª medición: rasgos y objetos de averías, cansancio y descanso (2 de diciembre de 2026, noche)

`SOLO=… node tests/objetos.js 16 80` (8 min), con las reglas nuevas de
averías (1 % por turno, hasta el 4 % con los km), cansancio (1 / 0,6 /
0,15 por minuto y descansos de 40 min) y cobro a las 7:00. Todas las
cualidades y todos los defectos, uno a uno, y los 10 objetos de averías,
cansancio y descanso. Las bases bajan (pronto 42,8 € por conductor y
jornada; antes 53,4) por esas reglas. Lo de un solo turno (Búho,
Madrugador, Dormilón, Trasnochador) se reparte entre toda la flota: en un
conductor de su turno vale el doble.

Base pronto: neto 42,8 € y encuentra 9,8 € por conductor y jornada
Base tarde: neto 56,3 € y encuentra 10,0 € por conductor y jornada
Base final: neto 467,5 € y encuentra 26,9 € por conductor y jornada
| Qué | Cat. | Pronto: total (±) | Tarde: total (±) | Final: total (±) |
| --- | --- | --- | --- | --- |
| Termo de café | B | -0,2 (1,4) | 3,3 (1,0) | 6,3 (3,1) |
| Antifaz de avión | A | 4,8 (1,6) | 3,8 (1,1) | 13,4 (2,3) |
| Kit de herramientas | S | 6,0 (1,6) | 4,2 (1,1) | 4,6 (2,2) |
| Spotify Premium | S | 2,5 (2,0) | 3,6 (1,4) | 33,4 (3,0) |
| Ventilador de pinza | S | 3,3 (1,4) | 4,1 (0,9) | 15,6 (2,9) |
| Silla ergonómica | S+ | 5,6 (1,7) | 5,3 (1,0) | 22,1 (2,5) |
| Detector de baches | S+ | 6,1 (1,4) | 7,8 (0,9) | 0,1 (2,9) |
| Asiento con masaje | S+ | 5,8 (1,5) | 9,6 (1,1) | 20,0 (2,6) |
| Puré de J.A. | L | 10,4 (1,4) | 12,9 (0,9) | 17,4 (3,6) |
| Café con porras de las 6 de la mañana | L | 11,3 (1,5) | 14,1 (1,8) | 40,6 (3,7) |
| Cualidad Simpático | cualidad | 1,1 (1,6) | 5,8 (0,8) | 61,6 (4,1) |
| Cualidad Cuidadoso | cualidad | 11,2 (1,2) | 8,2 (1,1) | 23,1 (3,0) |
| Cualidad Conoce la ciudad | cualidad | 7,1 (1,5) | 7,1 (0,8) | 0,8 (2,7) |
| Cualidad De hierro | cualidad | 5,5 (1,8) | 6,6 (1,1) | 11,5 (3,2) |
| Cualidad Ojo avizor | cualidad | 7,9 (1,9) | 8,0 (1,0) | 13,2 (3,1) |
| Cualidad Honrado | cualidad | 0,8 (2,0) | 5,1 (1,1) | 24,3 (4,0) |
| Cualidad Búho | cualidad | 2,2 (1,4) | 3,1 (1,0) | 0,1 (2,8) |
| Cualidad Madrugador | cualidad | 1,1 (1,7) | 2,9 (1,2) | -0,8 (2,2) |
| Cualidad Pulcro | cualidad | 3,9 (1,3) | 6,2 (0,8) | 48,2 (3,4) |
| Cualidad Urraca | cualidad | 4,9 (1,9) | 3,0 (0,9) | 11,6 (3,2) |
| Cualidad Anfibio | cualidad | 3,8 (0,3) | 4,6 (0,4) | 18,0 (1,2) |
| Cualidad Incansable | cualidad | -0,9 (1,9) | 1,6 (1,0) | 19,1 (2,7) |
| Cualidad Siesta exprés | cualidad | 5,7 (1,5) | 9,4 (0,8) | 21,5 (3,2) |
| Defecto Antipático | defecto | -4,8 (1,5) | -6,5 (1,0) | -35,5 (3,1) |
| Defecto Manazas | defecto | -11,8 (1,9) | -8,5 (1,5) | -31,3 (2,5) |
| Defecto Lento | defecto | -6,2 (1,6) | -6,2 (1,4) | -3,8 (3,6) |
| Defecto Enfermizo | defecto | -5,8 (1,4) | -5,7 (1,1) | -17,0 (3,3) |
| Defecto Despistado | defecto | -9,4 (1,8) | -10,6 (1,1) | -30,3 (2,7) |
| Defecto Dormilón | defecto | -5,1 (1,8) | -4,4 (1,2) | -2,6 (3,3) |
| Defecto Trasnochador flojo | defecto | -4,2 (1,6) | -5,0 (1,1) | -5,2 (2,9) |
| Defecto Guarro | defecto | -3,0 (1,8) | -5,2 (0,9) | -55,6 (3,4) |
| Defecto Aprovechado | defecto | -2,0 (1,8) | -3,9 (0,8) | -35,8 (2,3) |
| Defecto Desastre | defecto | -2,6 (1,4) | -3,5 (1,1) | -11,3 (3,1) |
| Defecto Azucarillo | defecto | -1,5 (1,5) | -2,0 (1,0) | -13,1 (3,8) |
| Defecto Blandengue | defecto | -3,3 (1,4) | -4,5 (1,0) | -7,4 (4,3) |
| Defecto Remolón | defecto | -7,1 (1,5) | -5,0 (0,8) | -18,9 (2,9) |
_16 semillas × 80 jornadas, en 480 s_

**Lo que sale:**
- **Los objetos de cansancio y descanso ya valen:** el Ventilador pasa de
  ~0 a +3,3 / +4,1 / +15,6; Spotify +2,5 / +3,6 / +33,4; la Silla +5,6 /
  +5,3 / +22,1; el Masaje +5,8 / +9,6 / +20; las Porras +11,3 / +14,1 /
  +40,6 (el mejor de todos); el Antifaz +4,8 / +3,8 / +13,4.
- **Averías:** el Kit (+6 / +4,2 / +4,6) y el Detector de baches (+6,1 /
  +7,8 / +0,1) rinden al principio y a mitad; al final, con las mejoras
  del Taller, apenas.
- **Rasgos de averías:** Cuidadoso es de las mejores cualidades (+11,2 /
  +8,2 / +23,1) y Manazas, el peor defecto al principio (−11,8 / −8,5 /
  −31,3).
- **Descompensados con su opuesto:** Incansable (−0,9 / +1,6 / +19,1)
  frente a Blandengue (−3,3 / −4,5 / −7,4): al principio el defecto quita
  más de lo que la cualidad da. Siesta exprés (+5,7 / +9,4 / +21,5) y
  Remolón (−7,1 / −5 / −18,9) sí van parejos.
- **Las cualidades de propinas y limpieza son de final:** Simpático (+1,1 →
  +61,6), Pulcro (+3,9 → +48,2), Honrado (+0,8 → +24,3); y sus opuestos
  pesan igual al final (Guarro −55,6, Antipático −35,5, Aprovechado −35,8).
- **Despistado** pesa más con los impagos al 5 % (−9,4 / −10,6 / −30,3);
  Ojo avizor, su opuesto, +7,9 / +8 / +13,2.

**Búho y Madrugador al −15 % de espera** (Iván, 02-12-2026; antes −12 %),
`SOLO=buho,madrugador,trasnochador,dormilon node tests/objetos.js 16 80`:
Búho +3,0 / +3,6 / −3,4 (antes +2,2 / +3,1 / +0,1) y Madrugador +4,9 /
+2,7 / −5,6 (antes +1,1 / +2,9 / −0,8). Suben un poco al principio; al
final quedan dentro del ruido (±3–4 €). Sus opuestos siguen en −4 a −5 €:
esperar menos choca con los clientes que hay, esperar más quita carreras.


## 7.ª medición: tierlist completa (3 de diciembre de 2026)

`node tests/objetos.js 16 80` (17 min), todos los objetos y todos los
rasgos con las reglas del 3-12-2026. Para la tierlist (infografía
«Tierlist de Libre»), la nota de cada uno es lo que suma o resta al neto
de un conductor B de nivel 5, en %, de media entre pronto (base 42,8 €),
tarde (56,3 €) y final (467,5 €).

- **Objetos.** S (12 % o más): Porras, Puré, Pizza. A (8–12 %): Masaje,
  Bidón, Bolsa, Gato, Cámara, Detector de baches, Silla, Paconi, Bocata,
  Navegador, Rueda. B (5–8 %): Kit, Nevera, Antifaz, Spotify, Detector de
  metales, Ventilador, Escáner, Calcetines, Linterna, Bufanda, Rosario.
  C (2–5 %): Alfombrillas, Datáfono, Perrito, Funda, Chicles, Termo,
  Cargador, Botiquín, Manómetro, Callejero, Pañuelos. D (menos de 2 %):
  GPS, Gafas, Caramelos, Vitaminas, Bizum, Espejo, Cojín, Ambientador, LED.
- **Cualidades.** S: Cuidadoso, Ojo avizor, Siesta exprés. A: Pulcro,
  Conoce la ciudad, De hierro, Simpático. B: Anfibio, Urraca, Honrado,
  Madrugador. C: Búho, Incansable.
- **Defectos.** Muy malos: Manazas, Despistado. Malos: Antipático,
  Remolón, Guarro, Enfermizo, Lento. Molestos: Dormilón, Trasnochador,
  Aprovechado, Blandengue. Leves: Desastre, Azucarillo.

Base pronto: neto 42,8 € y encuentra 9,8 € por conductor y jornada
Base tarde: neto 56,3 € y encuentra 10,0 € por conductor y jornada
Base final: neto 467,5 € y encuentra 26,9 € por conductor y jornada
| Qué | Cat. | Pronto: total (±) | Tarde: total (±) | Final: total (±) |
| --- | --- | --- | --- | --- |
| Mapa del Metro de 1998 | B | 0,0 (0,0) | 0,0 (0,0) | 0,0 (0,0) |
| Perrito del salpicadero | B | 2,3 (1,2) | 2,5 (1,1) | 1,9 (3,2) |
| Rosario del retrovisor | B | 3,0 (1,1) | 2,7 (1,2) | 15,7 (3,1) |
| Ambientador | B | -2,2 (1,2) | 0,9 (1,1) | 6,5 (3,5) |
| Cojín lumbar | B | 0,4 (1,5) | -0,8 (0,6) | 4,0 (2,1) |
| Termo de café | B | -0,2 (1,4) | 3,3 (1,0) | 6,3 (3,1) |
| Gafas de sol | B | 0,4 (1,5) | 1,7 (1,1) | -3,7 (2,8) |
| Funda de asientos | B | -0,0 (1,6) | 2,6 (0,7) | 18,4 (3,5) |
| Pegatina «Aceptamos Bizum» | B | 0,4 (1,6) | -0,4 (0,9) | 6,2 (3,1) |
| Luces LED de colores en el techo | B | -1,9 (1,4) | -0,5 (1,1) | 1,8 (2,8) |
| Paquete de pañuelos | B | 0,2 (1,5) | 2,3 (1,0) | 7,6 (3,6) |
| Callejero de papel | B | 0,5 (1,5) | 3,2 (1,4) | -3,0 (3,4) |
| GPS | A | 0,2 (1,6) | 2,5 (1,2) | -5,3 (4,1) |
| Manómetro de ruedas | A | 1,1 (1,2) | 1,9 (1,1) | 2,2 (2,9) |
| Caramelos para clientes | A | -0,5 (1,2) | 0,6 (1,3) | 9,4 (2,7) |
| Espejo panorámico | A | 0,4 (1,6) | -0,4 (0,9) | 6,2 (3,1) |
| Vitaminas | A | 1,1 (1,6) | -1,0 (0,5) | 5,0 (2,1) |
| Alfombrillas de goma | A | 1,9 (1,7) | 1,9 (0,7) | 23,9 (2,8) |
| Paquete de chicles de menta | A | 1,7 (1,4) | 1,2 (0,9) | 9,3 (3,2) |
| Linterna de bolsillo | A | 3,5 (1,5) | 4,0 (0,9) | 5,2 (2,1) |
| Cámara de seguridad | S | 5,3 (1,4) | 5,3 (0,8) | 31,9 (2,7) |
| Antifaz de avión | A | 4,8 (1,6) | 3,8 (1,1) | 13,4 (2,3) |
| Rueda de repuesto | S | 5,0 (1,6) | 7,4 (0,9) | 0,1 (3,5) |
| Radio-escáner | S | 3,9 (1,9) | 5,0 (1,3) | -0,3 (4,1) |
| Kit de herramientas | S | 6,0 (1,6) | 4,2 (1,1) | 4,6 (2,2) |
| Cargador para clientes | S | 0,2 (1,5) | 1,4 (1,1) | 17,2 (4,1) |
| Botiquín | S | 1,2 (1,4) | 1,3 (0,8) | 7,0 (1,4) |
| Saco de 10 kg de colines | S | 0,0 (0,0) | 0,0 (0,0) | 0,0 (0,0) |
| Spotify Premium | S | 2,5 (2,0) | 3,6 (1,4) | 33,4 (3,0) |
| Datáfono portátil | A | 2,7 (2,0) | 2,2 (1,4) | 9,9 (2,9) |
| Calcetines de la suerte (sin lavar) | S | 3,6 (1,5) | 5,7 (1,2) | -6,1 (2,8) |
| Bufanda mitad y mitad | S | 2,7 (1,4) | 2,8 (1,4) | 20,0 (3,7) |
| Ventilador de pinza | S | 3,3 (1,4) | 4,1 (0,9) | 15,6 (2,9) |
| Bolsa para vómitos | S+ | 5,6 (1,7) | 5,0 (0,6) | 43,8 (3,1) |
| Navegador con tráfico en directo | S+ | 5,2 (1,3) | 7,3 (0,7) | 1,3 (3,3) |
| Silla ergonómica | S+ | 5,6 (1,7) | 5,3 (1,0) | 22,1 (2,5) |
| Nevera con agua fría | S+ | 1,7 (1,3) | 4,8 (1,1) | 39,8 (3,4) |
| Detector de baches | S+ | 6,1 (1,4) | 7,8 (0,9) | 0,1 (2,9) |
| Asiento con masaje | S+ | 5,8 (1,5) | 9,6 (1,1) | 20,0 (2,6) |
| Gato de la suerte | S+ | 5,8 (2,0) | 6,6 (0,8) | 25,7 (3,9) |
| Detector de metales | S+ | 3,5 (1,8) | 4,6 (0,7) | 13,8 (2,9) |
| Planta de Paconi | L | 4,6 (1,9) | 5,9 (1,3) | 23,8 (2,9) |
| Puré de J.A. | L | 10,4 (1,4) | 12,9 (0,9) | 17,4 (3,6) |
| Bocata de calamares infinito | L | 5,8 (1,6) | 6,1 (1,3) | 8,6 (2,7) |
| Porción de pizza | L | 7,6 (1,8) | 11,4 (0,9) | 27,1 (3,6) |
| Bidón energético | L | 8,8 (1,0) | 5,3 (1,5) | 6,6 (3,2) |
| Café con porras de las 6 de la mañana | L | 11,3 (1,5) | 14,1 (1,8) | 40,6 (3,7) |
| Cualidad Simpático | cualidad | 1,1 (1,6) | 5,8 (0,8) | 61,6 (4,1) |
| Cualidad Cuidadoso | cualidad | 11,2 (1,2) | 8,2 (1,1) | 23,1 (3,0) |
| Cualidad Conoce la ciudad | cualidad | 7,1 (1,5) | 7,1 (0,8) | 0,8 (2,7) |
| Cualidad De hierro | cualidad | 5,5 (1,8) | 6,6 (1,1) | 11,5 (3,2) |
| Cualidad Ojo avizor | cualidad | 7,9 (1,9) | 8,0 (1,0) | 13,2 (3,1) |
| Cualidad Honrado | cualidad | 0,8 (2,0) | 5,1 (1,1) | 24,3 (4,0) |
| Cualidad Búho | cualidad | 3,0 (2,0) | 3,6 (1,2) | -3,4 (3,1) |
| Cualidad Madrugador | cualidad | 4,9 (1,7) | 2,7 (1,0) | -5,6 (3,8) |
| Cualidad Pulcro | cualidad | 3,9 (1,3) | 6,2 (0,8) | 48,2 (3,4) |
| Cualidad Urraca | cualidad | 4,9 (1,9) | 3,0 (0,9) | 11,6 (3,2) |
| Cualidad Anfibio | cualidad | 3,8 (0,3) | 4,6 (0,4) | 18,0 (1,2) |
| Cualidad Incansable | cualidad | -0,9 (1,9) | 1,6 (1,0) | 19,1 (2,7) |
| Cualidad Siesta exprés | cualidad | 5,7 (1,5) | 9,4 (0,8) | 21,5 (3,2) |
| Defecto Antipático | defecto | -4,8 (1,5) | -6,5 (1,0) | -35,5 (3,1) |
| Defecto Manazas | defecto | -11,8 (1,9) | -8,5 (1,5) | -31,3 (2,5) |
| Defecto Lento | defecto | -6,2 (1,6) | -6,2 (1,4) | -3,8 (3,6) |
| Defecto Enfermizo | defecto | -5,8 (1,4) | -5,7 (1,1) | -17,0 (3,3) |
| Defecto Despistado | defecto | -9,4 (1,8) | -10,6 (1,1) | -30,3 (2,7) |
| Defecto Dormilón | defecto | -5,1 (1,8) | -4,4 (1,2) | -2,6 (3,3) |
| Defecto Trasnochador flojo | defecto | -4,2 (1,6) | -5,0 (1,1) | -5,2 (2,9) |
| Defecto Guarro | defecto | -3,0 (1,8) | -5,2 (0,9) | -55,6 (3,4) |
| Defecto Aprovechado | defecto | -2,0 (1,8) | -3,9 (0,8) | -35,8 (2,3) |
| Defecto Desastre | defecto | -2,6 (1,4) | -3,5 (1,1) | -11,3 (3,1) |
| Defecto Azucarillo | defecto | -1,5 (1,5) | -2,0 (1,0) | -13,1 (3,8) |
| Defecto Blandengue | defecto | -3,3 (1,4) | -4,5 (1,0) | -7,4 (4,3) |
| Defecto Remolón | defecto | -7,1 (1,5) | -5,0 (0,8) | -18,9 (2,9) |
_16 semillas × 80 jornadas, en 1041 s_
