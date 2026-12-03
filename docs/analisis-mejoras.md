# Análisis de las mejoras del árbol (2 de diciembre de 2026)

Medido con `node tests/mejoras.js 4 20` (4 semillas × 20 jornadas, 45 min).
Dos flotas fijas sin ti al volante, conductores sin rasgos ni objetos y sin
libranza: **media** (4 licencias, 8 conductores A de nivel 5) y **grande**
(10 licencias, 20 conductores S de nivel 8). Con todas las mejoras
compradas, se quita una cada vez y se mide lo que se pierde en € por
minuto real de juego, y de ahí en cuántos minutos se paga.

**Cómo leerlo:**
- Hay ruido de unos ±30 € por minuto: lo que sale por debajo de eso (o
  negativo) es «no se nota».
- **0,0 no quiere decir que no sirva**, sino que el bot no lo puede ver:
  no compra coches (Leasing, Concesionario), no despide (Asesoría), no
  guarda objetos (Taquillas), no usa la libranza (Incógnito), no rebusca
  candidatos (Cazatalentos) y fija el nivel de sus conductores (Academia).
- Jornada larga alarga la jornada: por minuto deja lo mismo (ahorra costes
  fijos por jornada, poco).

Con todas las mejoras: flota media 1544 € por minuto real; flota grande 3619 €.

| Rama | Mejora | Precio (todos los niveles) | € por minuto (media) | Se paga en (media) | € por minuto (grande) | Se paga en (grande) |
| --- | --- | --- | --- | --- | --- | --- |
| clientes | Callejero al día | 400 € | 47,3 | 8 min | 5,5 | 73 min |
| clientes | Taxi impecable | 600 € | -4,4 | no se nota | 91,0 | 7 min |
| clientes | Publicidad en el taxi | 18.400 € | 271,9 | 68 min | 617,9 | 30 min |
| clientes | Propinas | 14.130 € | 157,6 | 90 min | 380,9 | 37 min |
| clientes | Pago con tarjeta | 1500 € | 20,8 | 72 min | 69,1 | 22 min |
| clientes | Clientes de siempre | 2000 € | 35,6 | 56 min | 47,0 | 43 min |
| clientes | Reseñas de cinco estrellas | 10.000 € | -4,4 | no se nota | 91,0 | 110 min |
| clientes | Contrato con empresas | 25.000 € | 72,5 | 345 min | 66,1 | 378 min |
| clientes | Bodas y eventos | 50.000 € | 58,2 | 859 min | 135,9 | 368 min |
| clientes | Tarjeta de cliente VIP | 100.000 € | 19,3 | 5170 min | 113,4 | 882 min |
| ciudad | Enchufe en los hoteles | 1200 € | 58,4 | 21 min | 7,9 | 151 min |
| ciudad | Emisora de radio-taxi | 1800 € | 39,4 | 46 min | -19,8 | no se nota |
| ciudad | Parada en Atocha y Chamartín | 2200 € | -1,2 | no se nota | 98,5 | 22 min |
| ciudad | Acreditación de Barajas | 2600 € | 24,4 | 107 min | 152,0 | 17 min |
| ciudad | Parada junto a las salas de fiesta | 2700 € | 34,1 | 79 min | 76,5 | 35 min |
| ciudad | Turnos coordinados en Barajas | 3500 € | 61,4 | 57 min | -17,3 | no se nota |
| ciudad | App de pedidos | 4050 € | 43,9 | 92 min | -8,5 | no se nota |
| ciudad | Acuerdo con hospitales | 12.000 € | 72,9 | 165 min | 14,0 | 859 min |
| ciudad | Parada en IFEMA | 35.000 € | 35,6 | 983 min | 47,0 | 744 min |
| ciudad | Radio-taxi 24 horas | 90.000 € | 6,2 | 14472 min | 136,2 | 661 min |
| vehiculo | Deflectores de viento | 350 € | 1,9 | 184 min | 19,8 | 18 min |
| vehiculo | Curso de conducción eficiente | 800 € | 4,0 | 199 min | 9,1 | 88 min |
| vehiculo | Neumáticos de bajo consumo | 900 € | 3,2 | 285 min | 7,1 | 126 min |
| vehiculo | Neumáticos de alta gama | 1300 € | 35,7 | 36 min | 40,7 | 32 min |
| vehiculo | Mampara y asientos de cuero | 1620 € | 63,6 | 25 min | 83,8 | 19 min |
| vehiculo | Flota híbrida | 4000 € | 74,5 | 54 min | 11,1 | 361 min |
| vehiculo | Depósito de GLP | 4800 € | 31,1 | 155 min | 27,3 | 176 min |
| vehiculo | Climatizador bizona | 5500 € | 7,8 | 702 min | 121,5 | 45 min |
| vehiculo | Diagnóstico por ordenador | 20.000 € | -10,6 | no se nota | -3,2 | no se nota |
| vehiculo | Asientos ergonómicos en toda la flota | 60.000 € | 36,9 | 1627 min | 61,3 | 979 min |
| taller | Mecánico propio | 3575 € | 26,5 | 135 min | 14,0 | 256 min |
| taller | Curso de seguridad vial | 675 € | 2,1 | 321 min | 5,3 | 129 min |
| taller | Póliza de flota | 900 € | 1,6 | 571 min | 3,9 | 229 min |
| taller | Grúa propia | 1200 € | 12,0 | 100 min | 43,6 | 27 min |
| taller | Leasing de coches | 2500 € | 0,0 | no se nota | 0,0 | no se nota |
| taller | Gestoría propia | 14.500 € | 27,0 | 537 min | 67,5 | 215 min |
| taller | Seguro a todo riesgo | 10.000 € | 2,7 | 3704 min | 6,8 | 1481 min |
| taller | Taller de chapa y pintura | 25.000 € | 6,9 | 3634 min | -3,2 | no se nota |
| taller | Concesionario de confianza | 50.000 € | 0,0 | no se nota | 0,0 | no se nota |
| taller | Asesoría laboral | 80.000 € | 0,0 | no se nota | 0,0 | no se nota |
| jornada | Sacudir esterillas | 5310 € | 60,4 | 88 min | 140,0 | 38 min |
| jornada | Jornada larga | 5500 € | -24,9 | no se nota | -7,7 | no se nota |
| jornada | Taquillas | 161.900 € | 0,0 | no se nota | 0,0 | no se nota |
| jornada | Curso gestión de zonas | 2000 € | 312,3 | 6 min | 766,8 | 3 min |
| jornada | Máquina de café en la cochera | 5500 € | 24,3 | 226 min | 66,6 | 83 min |
| jornada | Departamento de RRHH | 37.000 € | 65,6 | 564 min | 47,8 | 775 min |
| jornada | Oficina de gestión | 4000 € | 103,5 | 39 min | 238,6 | 17 min |
| jornada | Modo incógnito | 15.000 € | 0,0 | no se nota | 0,0 | no se nota |
| jornada | Cazatalentos | 25.000 € | 0,0 | no se nota | 0,0 | no se nota |
| jornada | Academia de taxistas | 150.000 € | 0,0 | no se nota | 0,0 | no se nota |

_4 semillas × 20 jornadas, en 2688 s._

## Lo que sale

- **El Curso gestión de zonas (2.000 €) es, con mucho, la mejor:** se paga
  en 3–6 minutos y deja más que ninguna. Le siguen Publicidad, Propinas,
  la Oficina de gestión y Sacudir esterillas.
- **Las nuevas caras se pagan demasiado despacio.** Con una flota grande se
  ganan unos 3.600 € por minuto; aun así, la Tarjeta VIP tarda ~15 h en
  pagarse, la Radio-taxi 24 horas ~11 h, la Parada en IFEMA ~12 h y los
  Asientos ergonómicos ~16 h.
- **La rama de Taller casi no se nota:** el seguro, las averías y los
  pinchazos son gastos pequeños en este juego, así que lo que los abarata
  rinde poco (Póliza, Seguridad vial, Todo riesgo, Chapa y pintura). El
  Diagnóstico por ordenador no se nota nada.


## Tras el reequilibrio (2 de diciembre de 2026, por la tarde)

Medido con `node tests/mejoras.js` (3 semillas × 20 jornadas, 37 min) después
de subir los efectos y bajar precios de las mejoras caras y de mover el Curso
de zonas antes de la Oficina.

Con todas las mejoras: flota media 1673 € por minuto real; flota grande 4080 €.

| Rama | Mejora | Precio (todos los niveles) | € por minuto (media) | Se paga en (media) | € por minuto (grande) | Se paga en (grande) |
| --- | --- | --- | --- | --- | --- | --- |
| clientes | Callejero al día | 400 € | -23,7 | no se nota | 57,1 | 7 min |
| clientes | Taxi impecable | 600 € | -78,7 | no se nota | -34,4 | no se nota |
| clientes | Publicidad en el taxi | 18.400 € | 277,2 | 66 min | 662,3 | 28 min |
| clientes | Propinas | 14.130 € | 243,1 | 58 min | 666,5 | 21 min |
| clientes | Pago con tarjeta | 1500 € | 16,7 | 90 min | 25,1 | 60 min |
| clientes | Clientes de siempre | 2000 € | -61,0 | no se nota | 31,5 | 63 min |
| clientes | Reseñas de cinco estrellas | 10.000 € | -78,7 | no se nota | -34,4 | no se nota |
| clientes | Contrato con empresas | 25.000 € | -33,5 | no se nota | 77,4 | 323 min |
| clientes | Bodas y eventos | 50.000 € | 137,0 | 365 min | 324,8 | 154 min |
| clientes | Tarjeta de cliente VIP | 100.000 € | 100,6 | 994 min | 207,7 | 481 min |
| ciudad | Enchufe en los hoteles | 1200 € | -52,0 | no se nota | -1,9 | no se nota |
| ciudad | Emisora de radio-taxi | 1800 € | -43,5 | no se nota | 29,2 | 62 min |
| ciudad | Parada en Atocha y Chamartín | 2200 € | -81,6 | no se nota | -43,2 | no se nota |
| ciudad | Acreditación de Barajas | 2600 € | 24,5 | 106 min | 23,0 | 113 min |
| ciudad | Parada junto a las salas de fiesta | 2700 € | -20,9 | no se nota | 39,5 | 68 min |
| ciudad | Turnos coordinados en Barajas | 3500 € | -68,5 | no se nota | 10,6 | 332 min |
| ciudad | App de pedidos | 4050 € | -39,0 | no se nota | 40,4 | 100 min |
| ciudad | Acuerdo con hospitales | 12.000 € | -61,5 | no se nota | 4,4 | 2730 min |
| ciudad | Parada en IFEMA | 35.000 € | 16,7 | 2099 min | 25,1 | 1394 min |
| ciudad | Radio-taxi 24 horas | 90.000 € | 7,2 | 12548 min | -52,4 | no se nota |
| vehiculo | Deflectores de viento | 350 € | 30,8 | 11 min | 0,2 | 1788 min |
| vehiculo | Curso de conducción eficiente | 800 € | -81,2 | no se nota | -28,8 | no se nota |
| vehiculo | Neumáticos de bajo consumo | 900 € | -81,9 | no se nota | -30,5 | no se nota |
| vehiculo | Neumáticos de alta gama | 1300 € | -100,1 | no se nota | -89,3 | no se nota |
| vehiculo | Mampara y asientos de cuero | 1620 € | -69,2 | no se nota | -32,0 | no se nota |
| vehiculo | Flota híbrida | 4000 € | -54,8 | no se nota | -32,4 | no se nota |
| vehiculo | Depósito de GLP | 4800 € | -72,5 | no se nota | 26,0 | 185 min |
| vehiculo | Climatizador bizona | 5500 € | 16,4 | 336 min | -52,1 | no se nota |
| vehiculo | Diagnóstico por ordenador | 20.000 € | -80,5 | no se nota | 10,2 | 1958 min |
| vehiculo | Asientos ergonómicos en toda la flota | 60.000 € | 35,4 | 1694 min | 119,2 | 503 min |
| taller | Mecánico propio | 3575 € | 0,0 | no se nota | 41,9 | 85 min |
| taller | Curso de seguridad vial | 675 € | 1,5 | 450 min | 3,8 | 180 min |
| taller | Póliza de flota | 900 € | 1,1 | 800 min | 2,8 | 320 min |
| taller | Grúa propia | 1200 € | -28,3 | no se nota | -2,9 | no se nota |
| taller | Leasing de coches | 2500 € | 0,0 | no se nota | 0,0 | no se nota |
| taller | Gestoría propia | 14.500 € | 27,0 | 537 min | 67,5 | 215 min |
| taller | Seguro a todo riesgo | 7500 € | 4,5 | 1667 min | 11,3 | 667 min |
| taller | Taller de chapa y pintura | 15.000 € | 0,0 | no se nota | 14,4 | 1045 min |
| taller | Concesionario de confianza | 35.000 € | 0,0 | no se nota | 0,0 | no se nota |
| taller | Asesoría laboral | 50.000 € | 0,0 | no se nota | 0,0 | no se nota |
| jornada | Sacudir esterillas | 5310 € | 38,4 | 138 min | -35,6 | no se nota |
| jornada | Jornada larga | 5500 € | -38,9 | no se nota | -100,2 | no se nota |
| jornada | Taquillas | 161.900 € | 0,0 | no se nota | 0,0 | no se nota |
| jornada | Máquina de café en la cochera | 5500 € | 38,0 | 145 min | 44,4 | 124 min |
| jornada | Departamento de RRHH | 37.000 € | -33,5 | no se nota | -134,1 | no se nota |
| jornada | Curso gestión de zonas | 3500 € | 313,4 | 11 min | 899,4 | 4 min |
| jornada | Oficina de gestión | 4000 € | 24,9 | 160 min | 216,2 | 19 min |
| jornada | Modo incógnito | 15.000 € | 0,0 | no se nota | 0,0 | no se nota |
| jornada | Cazatalentos | 25.000 € | 0,0 | no se nota | 0,0 | no se nota |
| jornada | Academia de taxistas | 80.000 € | 0,0 | no se nota | 0,0 | no se nota |

_3 semillas × 20 jornadas, en 2226 s._

**Lo que sale (con cautela):**
- **Esta medida tiene más ruido del que creía:** Taxi impecable y Reseñas,
  que no se han tocado, pasan de −4 a −79 € por minuto en la flota media.
  Con 3 semillas el ruido es de unos ±80 € por minuto; lo que no pase de
  ahí no se puede dar por bueno ni por malo.
- **Las de demanda chocan con un techo.** Un coche no hace más carreras que
  las que le caben en la hora (`Math.min(demanda, capacidad)` en
  `simulacion.js`): con todas las mejoras ya hay más clientes de los que la
  flota puede llevar, así que quitar una de demanda (Reseñas, Empresas,
  IFEMA…) casi no cambia nada. Este método («todas menos una») las
  infravalora; para medirlas habría que añadirlas sobre una flota sin las
  demás de demanda.
- **Lo que sí se ve mejor:** Bodas y eventos (de 58/136 a 137/325 € por
  minuto: se paga en ~6 h con la flota media y ~2,5 h con la grande), la
  Tarjeta VIP (de 19/113 a 101/208: ~16 h y ~8 h) y los Asientos
  ergonómicos en la flota grande (de 61 a 119: ~8 h).
- **Taller sigue casi sin notarse:** el Seguro a todo riesgo baja a ~11–28 h
  y el Taller de chapa queda dentro del ruido. El Diagnóstico tampoco se ve.
  Concesionario, Asesoría y Academia no los puede medir el bot.
- **El Curso de zonas** sigue siendo de lejos la mejor (se paga en 4–11
  minutos) también a 3.500 €.


## Método nuevo (2 de diciembre de 2026, noche)

`node tests/mejoras.js` (16 semillas × 30 jornadas, 2.304 partidas en 4
procesos, 21 min). Cada mejora se **suma** a una flota con todas las demás;
si es de demanda, búsqueda o cola, esa flota tampoco tiene las otras que
tocan eso mismo (así no se tapan contra el techo de carreras por hora). El
«±» es el margen (dos errores típicos entre semillas): si la cifra no pasa
de él, «no se nota». Las de coste fijo (Póliza, Seguridad vial, Gestoría,
Todo riesgo) salen con ±0,0 porque no cambian nada más de la partida.

| Rama | Mejora | Precio (todos los niveles) | € por minuto (media) | Se paga en (media) | € por minuto (grande) | Se paga en (grande) |
| --- | --- | --- | --- | --- | --- | --- |
| clientes | Callejero al día | 400 € | 20,1 ± 25,1 | no se nota | 21,6 ± 24,4 | no se nota |
| clientes | Taxi impecable | 600 € | 20,9 ± 20,4 | 29 min | 58,5 ± 19,4 | 10 min |
| clientes | Publicidad en el taxi | 18.400 € | 281,5 ± 4,4 | 65 min | 664,1 ± 2,7 | 28 min |
| clientes | Propinas | 14.130 € | 251,8 ± 31,7 | 56 min | 578,6 ± 40,8 | 24 min |
| clientes | Pago con tarjeta | 1500 € | 20,4 ± 22,6 | no se nota | 106,0 ± 26,1 | 14 min |
| clientes | Clientes de siempre | 2000 € | 10,6 ± 19,5 | no se nota | 76,4 ± 26,9 | 26 min |
| clientes | Reseñas de cinco estrellas | 10.000 € | 20,9 ± 20,4 | 478 min | 58,5 ± 19,4 | 171 min |
| clientes | Contrato con empresas | 25.000 € | 18,6 ± 18,3 | 1343 min | 72,5 ± 23,8 | 345 min |
| clientes | Bodas y eventos | 35.000 € | 138,9 ± 2,1 | 252 min | 326,9 ± 2,2 | 107 min |
| clientes | Tarjeta de cliente VIP | 75.000 € | 101,6 ± 21,4 | 738 min | 250,3 ± 29,1 | 300 min |
| ciudad | Enchufe en los hoteles | 1200 € | 12,8 ± 30,2 | no se nota | 12,6 ± 50,6 | no se nota |
| ciudad | Emisora de radio-taxi | 1800 € | 49,4 ± 32,2 | 36 min | 88,3 ± 30,2 | 20 min |
| ciudad | Parada en Atocha y Chamartín | 2200 € | -5,5 ± 37,1 | no se nota | 44,5 ± 28,0 | 49 min |
| ciudad | Acreditación de Barajas | 2600 € | 14,9 ± 32,2 | no se nota | 112,0 ± 23,9 | 23 min |
| ciudad | Parada junto a las salas de fiesta | 2700 € | 19,0 ± 23,6 | no se nota | 78,9 ± 33,1 | 34 min |
| ciudad | Turnos coordinados en Barajas | 3500 € | 0,8 ± 33,5 | no se nota | 39,5 ± 25,6 | 89 min |
| ciudad | App de pedidos | 4050 € | 53,9 ± 32,2 | 75 min | 99,5 ± 30,2 | 41 min |
| ciudad | Acuerdo con hospitales | 12.000 € | 39,0 ± 24,5 | 307 min | 92,6 ± 38,2 | 130 min |
| ciudad | Parada en IFEMA | 35.000 € | 20,4 ± 22,6 | no se nota | 106,0 ± 26,1 | 330 min |
| ciudad | Radio-taxi 24 horas | 65.000 € | 37,1 ± 26,1 | 1752 min | 105,3 ± 31,5 | 617 min |
| vehiculo | Deflectores de viento | 350 € | 26,2 ± 22,1 | 13 min | 28,2 ± 32,2 | no se nota |
| vehiculo | Curso de conducción eficiente | 800 € | -3,5 ± 39,8 | no se nota | 15,7 ± 31,4 | no se nota |
| vehiculo | Neumáticos de bajo consumo | 900 € | -4,2 ± 39,8 | no se nota | 14,0 ± 31,4 | no se nota |
| vehiculo | Neumáticos de alta gama | 1300 € | -20,0 ± 30,7 | no se nota | 4,2 ± 25,1 | no se nota |
| vehiculo | Mampara y asientos de cuero | 1620 € | 2,6 ± 16,7 | no se nota | 34,1 ± 27,3 | 48 min |
| vehiculo | Flota híbrida | 4000 € | -0,8 ± 39,5 | no se nota | 22,9 ± 33,7 | no se nota |
| vehiculo | Depósito de GLP | 4800 € | -2,0 ± 37,4 | no se nota | 8,7 ± 16,2 | no se nota |
| vehiculo | Climatizador bizona | 5500 € | 43,8 ± 25,1 | 125 min | 78,8 ± 46,6 | 70 min |
| vehiculo | Diagnóstico por ordenador | 20.000 € | -1,1 ± 40,8 | no se nota | 13,1 ± 25,2 | no se nota |
| vehiculo | Asientos ergonómicos en toda la flota | 60.000 € | 59,3 ± 40,8 | 1012 min | 182,0 ± 47,8 | 330 min |
| taller | Mecánico propio | 3575 € | 10,3 ± 14,3 | no se nota | 30,7 ± 36,0 | no se nota |
| taller | Curso de seguridad vial | 675 € | 1,5 ± 0,0 | 450 min | 3,8 ± 0,0 | 180 min |
| taller | Póliza de flota | 900 € | 1,1 ± 0,0 | 800 min | 2,8 ± 0,0 | 320 min |
| taller | Grúa propia | 1200 € | 21,3 ± 33,2 | no se nota | 53,6 ± 39,8 | 22 min |
| taller | Leasing de coches | 2500 € | el bot no lo ve | | el bot no lo ve | |
| taller | Gestoría propia | 14.500 € | 27,0 ± 0,0 | 537 min | 67,5 ± 0,0 | 215 min |
| taller | Seguro a todo riesgo | 7500 € | 4,5 ± 0,0 | 1667 min | 11,2 ± 0,0 | 667 min |
| taller | Taller de chapa y pintura | 15.000 € | 3,3 ± 12,2 | no se nota | 12,4 ± 31,1 | no se nota |
| taller | Concesionario de confianza | 35.000 € | el bot no lo ve | | el bot no lo ve | |
| taller | Asesoría laboral | 50.000 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Sacudir esterillas | 5310 € | 1,7 ± 34,7 | no se nota | 32,8 ± 42,2 | no se nota |
| jornada | Jornada larga | 5500 € | -23,0 ± 27,6 | no se nota | -63,1 ± 27,7 | no se nota |
| jornada | Taquillas | 161.900 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Máquina de café en la cochera | 5500 € | 68,5 ± 35,6 | 80 min | 126,1 ± 40,5 | 44 min |
| jornada | Departamento de RRHH | 37.000 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Curso gestión de zonas | 3500 € | 320,7 ± 34,8 | 11 min | 851,5 ± 35,0 | 4 min |
| jornada | Oficina de gestión | 4000 € | 100,4 ± 39,0 | 40 min | 259,4 ± 30,2 | 15 min |
| jornada | Modo incógnito | 15.000 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Cazatalentos | 25.000 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Academia de taxistas | 80.000 € | el bot no lo ve | | el bot no lo ve | |

_16 semillas × 30 jornadas, 2304 partidas en 4 procesos, en 1287 s._

**Lo que sale:**
- **Ahora sí se ven las de demanda y búsqueda**, con márgenes de ±20–40 €
  por minuto (antes, ±80 y tapadas). Con la flota grande: Reseñas +59 (se
  paga en ~3 h), Contrato con empresas +73 (~6 h), Hospitales +93 (~2 h),
  Parada en IFEMA +106 (~5,5 h) y Radio-taxi 24 horas +105 (~10 h).
- **Las caras que más rinden:** Bodas y eventos (+327, ~1 h 45 min) y la
  Tarjeta VIP (+250, ~5 h). Los Asientos ergonómicos, +182 (~5,5 h).
- **Las que siguen flojas:** Seguro a todo riesgo (~11 h con la grande), y
  el Taller de chapa y el Diagnóstico por ordenador no se notan: las
  averías y el combustible pesan poco en la caja.
- **Las baratas del principio** se pagan en 4–90 minutos, como se quería; el
  Curso gestión de zonas sigue siendo la mejor (4–11 min).
- Filas iguales (Taxi impecable y Reseñas; Pago con tarjeta e IFEMA): tienen
  el mismo efecto sobre la misma base, así que son la misma partida.
- Jornada larga sale negativa por minuto: alarga la jornada (más carreras
  por jornada, no por minuto), como ya se sabía.


## 3 de diciembre de 2026: con las reglas nuevas y «Un contrato diferente»

`node tests/mejoras.js` (16 × 30, 2.304 partidas, 24 min), con las reglas
de hoy (averías al 1 %, cansancio y descansos de 40 min, impagos al 5 %,
propinas y recompensas repartidas con el conductor) y, a prueba, Un
contrato diferente (70.000 €) en vez del Diagnóstico y los Asientos a
25.000 €. La Radio-taxi aún a 65.000 € (después, 55.000).

| Rama | Mejora | Precio (todos los niveles) | € por minuto (media) | Se paga en (media) | € por minuto (grande) | Se paga en (grande) |
| --- | --- | --- | --- | --- | --- | --- |
| clientes | Callejero al día | 400 € | -8,1 ± 17,1 | no se nota | 37,7 ± 22,0 | 11 min |
| clientes | Taxi impecable | 600 € | 10,6 ± 25,0 | no se nota | 24,3 ± 27,0 | no se nota |
| clientes | Publicidad en el taxi | 18.400 € | 260,5 ± 2,8 | 71 min | 609,7 ± 3,6 | 30 min |
| clientes | Propinas | 14.130 € | 140,0 ± 16,7 | 101 min | 276,8 ± 29,8 | 51 min |
| clientes | Pago con tarjeta | 1500 € | -6,6 ± 24,7 | no se nota | 66,0 ± 31,1 | 23 min |
| clientes | Clientes de siempre | 2000 € | 23,3 ± 19,9 | 86 min | 60,0 ± 29,6 | 33 min |
| clientes | Reseñas de cinco estrellas | 10.000 € | 10,6 ± 25,0 | no se nota | 24,3 ± 27,0 | no se nota |
| clientes | Contrato con empresas | 25.000 € | 17,0 ± 22,6 | no se nota | 66,7 ± 35,6 | 375 min |
| clientes | Bodas y eventos | 35.000 € | 71,0 ± 1,0 | 493 min | 165,8 ± 1,2 | 211 min |
| clientes | Tarjeta de cliente VIP | 75.000 € | 72,4 ± 22,0 | 1036 min | 154,4 ± 32,3 | 486 min |
| ciudad | Enchufe en los hoteles | 1200 € | 4,1 ± 31,2 | no se nota | 41,4 ± 31,8 | 29 min |
| ciudad | Emisora de radio-taxi | 1800 € | 17,0 ± 32,0 | no se nota | 71,4 ± 19,3 | 25 min |
| ciudad | Parada en Atocha y Chamartín | 2200 € | 11,7 ± 26,4 | no se nota | 28,5 ± 37,9 | no se nota |
| ciudad | Acreditación de Barajas | 2600 € | 17,7 ± 27,8 | no se nota | 95,6 ± 27,2 | 27 min |
| ciudad | Parada junto a las salas de fiesta | 2700 € | 29,4 ± 15,0 | 92 min | 42,3 ± 29,8 | 64 min |
| ciudad | Turnos coordinados en Barajas | 3500 € | 9,9 ± 29,4 | no se nota | 40,6 ± 40,6 | 86 min |
| ciudad | App de pedidos | 4050 € | 21,5 ± 32,0 | no se nota | 82,6 ± 19,3 | 49 min |
| ciudad | Acuerdo con hospitales | 12.000 € | 34,8 ± 25,3 | 345 min | 69,4 ± 24,4 | 173 min |
| ciudad | Parada en IFEMA | 35.000 € | -6,6 ± 24,7 | no se nota | 66,0 ± 31,1 | 530 min |
| ciudad | Radio-taxi 24 horas | 65.000 € | 31,0 ± 27,2 | 2099 min | 67,3 ± 27,2 | 965 min |
| vehiculo | Deflectores de viento | 350 € | 7,5 ± 9,7 | no se nota | 10,4 ± 20,2 | no se nota |
| vehiculo | Curso de conducción eficiente | 800 € | 3,7 ± 0,0 | 215 min | 8,5 ± 0,1 | 94 min |
| vehiculo | Neumáticos de bajo consumo | 900 € | 2,9 ± 0,0 | 308 min | 6,7 ± 0,0 | 135 min |
| vehiculo | Neumáticos de alta gama | 1300 € | 0,2 ± 25,6 | no se nota | -6,7 ± 26,0 | no se nota |
| vehiculo | Mampara y asientos de cuero | 1620 € | 4,2 ± 22,5 | no se nota | 17,9 ± 16,7 | 91 min |
| vehiculo | Flota híbrida | 4000 € | 33,5 ± 32,8 | 119 min | 46,2 ± 30,4 | 87 min |
| vehiculo | Depósito de GLP | 4800 € | 34,1 ± 27,6 | 141 min | 33,6 ± 32,0 | 143 min |
| vehiculo | Climatizador bizona | 5500 € | 61,1 ± 22,3 | 90 min | 110,2 ± 37,3 | 50 min |
| vehiculo | Un contrato diferente | 70.000 € | 95,8 ± 1,1 | 731 min | 219,4 ± 1,3 | 319 min |
| vehiculo | Asientos ergonómicos en toda la flota | 25.000 € | 85,2 ± 21,9 | 293 min | 173,1 ± 38,6 | 144 min |
| taller | Mecánico propio | 3575 € | 29,7 ± 17,5 | 120 min | 66,1 ± 43,0 | 54 min |
| taller | Curso de seguridad vial | 675 € | 3,0 ± 0,0 | 225 min | 7,5 ± 0,0 | 90 min |
| taller | Póliza de flota | 900 € | 2,3 ± 0,0 | 400 min | 5,6 ± 0,0 | 160 min |
| taller | Grúa propia | 1200 € | 41,8 ± 20,8 | 29 min | 24,1 ± 43,3 | no se nota |
| taller | Leasing de coches | 2500 € | el bot no lo ve | | el bot no lo ve | |
| taller | Gestoría propia | 14.500 € | 27,0 ± 0,0 | 537 min | 67,5 ± 0,0 | 215 min |
| taller | Reunión de los lunes | 12.000 € | 0,0 ± 0,0 | no se nota | 0,0 ± 0,0 | no se nota |
| taller | Taller de chapa y pintura | 15.000 € | 23,8 ± 19,7 | 629 min | 49,8 ± 46,0 | 301 min |
| taller | Concesionario de confianza | 35.000 € | el bot no lo ve | | el bot no lo ve | |
| taller | Asesoría laboral | 50.000 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Sacudir esterillas | 5310 € | 24,8 ± 26,0 | no se nota | 23,9 ± 36,9 | no se nota |
| jornada | Jornada larga | 5500 € | 6,6 ± 32,1 | no se nota | -31,1 ± 43,3 | no se nota |
| jornada | Taquillas | 161.900 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Máquina de café en la cochera | 5500 € | 87,2 ± 20,5 | 63 min | 173,4 ± 30,8 | 32 min |
| jornada | Departamento de RRHH | 37.000 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Curso gestión de zonas | 3500 € | 221,6 ± 21,9 | 16 min | 591,3 ± 36,9 | 6 min |
| jornada | Oficina de gestión | 4000 € | 117,3 ± 1,4 | 34 min | 274,8 ± 1,6 | 15 min |
| jornada | Modo incógnito | 15.000 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Cazatalentos | 25.000 € | el bot no lo ve | | el bot no lo ve | |
| jornada | Academia de taxistas | 80.000 € | el bot no lo ve | | el bot no lo ve | |

_16 semillas × 30 jornadas, 2304 partidas en 4 procesos, en 1419 s._

**Lo que salió y se decidió (Iván):**
- **Un contrato diferente** a 70.000 €: +96 / +219 € por minuto, se paga
  en ~12 h / ~5,3 h; rinde siempre igual (±1 €). Se queda a 70.000 €.
- **Asientos ergonómicos** a 25.000 €: +85 / +173, ~4,9 h / ~2,4 h (con el
  cansancio nuevo, descansar cuesta más). Pasan a ir antes del Contrato.
- **Radio-taxi 24 horas**, la más lenta (~35 h / ~16 h): a 55.000 €.
- Parada en IFEMA (no se nota / ~9 h) y Tarjeta VIP (~17 h / ~8 h), se
  quedan. El Taller de chapa, con las averías nuevas, ~10 h / ~5 h.
- La Reunión de los lunes (da experiencia) no la ve el bot.
