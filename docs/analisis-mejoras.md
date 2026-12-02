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
