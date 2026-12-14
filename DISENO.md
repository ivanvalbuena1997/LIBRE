# Libre: documento de diseño

Iván · creado el 13 de noviembre de 2026 · actualizado el 17 de noviembre de 2026 (rework visual)

Este documento describe el juego tal como está hoy: qué es, cómo se juega, cada sistema con sus números y por qué está así. Las cifras exactas viven en `js/config.js`; si algo cambia allí, este documento debe seguirle.

---

## 1. Concepto

Juego incremental de gestión para navegador: empiezas como taxista autónomo en Madrid con un solo coche y creces hasta dirigir una flota. A largo plazo, la idea es llegar a un imperio de transporte mundial. Se llama **Libre**, por la luz verde del taxi.

- **Plataforma:** web, jugable en PC y móvil (pensado primero para móvil).
- **Género:** gestión idle, no clicker puro. El interés está en equilibrar piezas que dependen entre sí: licencias, coches, conductores, demanda y costes.
- **Tono:** realista y de barrio. Tarifas, licencias, libranzas, turnos y zonas basados en el taxi real de Madrid; los eventos y objetos tienen humor de taxista (la Planta de Paconi, el Bidón energético).
- **Objetivo del proyecto:** proyecto personal para divertirse y aprender a trabajar con Claude Code.

### Pilares

1. **El taxi de verdad.** Si un dato existe en el mundo real (tarifas, número de licencias, libranzas), el juego lo usa tal cual. Lo inventado se marca como valor de equilibrio.
2. **Decisiones, no clics.** Tus carreras son a clic, pero el juego se gana organizando: qué licencia comprar, a quién contratar, en qué turno ponerlo y qué llevar en el coche.
3. **Cada conductor es alguien.** Retrato, nombre, categoría, cualidades, defectos, nivel y objetos: la flota se recuerda por sus personas.
4. **Cuentas claras.** Cada jornada termina con un ticket de taxímetro que dice qué ha pasado y cuánto se ha ganado.

---

## 2. Bucle de juego

**Bucle corto (segundos).** Tocas el taxímetro, esperas cliente, el taxímetro sube en directo y cobras. Tus conductores hacen lo mismo solos y cada cobro salta en pantalla con su nombre («+14,20 € Marta»).

**Bucle medio (una jornada, unos 100 segundos).** El día avanza de 7:00 a 7:00 con tarifas y demanda que cambian por horas. Al cierre sale el ticket con recaudación, gastos, neto e incidencias; el juego se para hasta que arrancas el día siguiente. Entre jornadas reorganizas a tus conductores.

**Bucle largo (horas).** Compras licencias y coches, contratas conductores, abres zonas y mejoras, encuentras objetos y subes de nivel a tu gente. Cuando tienes la Oficina de gestión puedes dejar el volante y dirigir solo la flota.

**Ritmo medido** (18-11-2026, `tests/progresion.js`, 10 semillas; detalle en [docs/analisis-progresion.md](docs/analisis-progresion.md)): si priorizas la flota, la segunda licencia llega hacia el **minuto 33** y **tres licencias con sus seis turnos, hacia el 65**; a las dos horas y media, unas 8–9 licencias. Si vas comprando las mejoras baratas primero, la segunda licencia no llega hasta el minuto 109. Desde el 18-11 (licencia a 2.500 € y «Siguiente» que propone crecer), quien sigue la tarjeta tiene la segunda licencia hacia el **minuto 24**, tres hacia el 45 y unas 10–11 a las dos horas y media. Con todos los cambios del 18-11 por la tarde (sucesos más frecuentes, árbol de mejoras en cadena), la segunda llega hacia el **minuto 21**, la tercera hacia el 46, el Curso de zonas y RRHH hacia el 66–72, y a los 150 minutos hay unas 9–10 licencias con unos 2.200 € de neto por jornada. Antes del reequilibrio del 17-11, con las libranzas, eran 69–78 minutos para tres licencias.

---

## 3. Datos reales de Madrid

El juego calcula cada carrera con la fórmula real del taxímetro: inicio de servicio + kilómetros × precio por km + tiempo parado × precio por hora. Tarifas de 2026, en vigor desde el 1 de enero ([Europa Press](https://www.ultimahora.es/noticias/comunidades/2025/12/07/2526987/tarifas-taxi-ciudad-madrid-suben-partir-del-enero-2026.html), [Time Out Madrid](https://www.timeout.es/madrid/es/noticias/estos-seran-los-nuevos-precios-para-viajar-en-taxi-por-madrid-a-partir-de-2026-una-subida-de-mas-del-2-120925)).

| Tarifa | Cuándo se aplica | Inicio | Precio por km | Precio por hora |
| --- | --- | --- | --- | --- |
| Tarifa 1 | Laborables de lunes a viernes, 7:00 a 21:00 | 2,55 € | 1,40 € | 27,00 € |
| Tarifa 2 | Todos los días de 21:00 a 7:00; sábados, domingos y festivos de 7:00 a 21:00 | 3,20 € | 1,60 € | 29,00 € |
| Tarifa 3 | Salidas de Barajas a destinos fuera de la M-30 | 22 € de bajada de bandera que cubren los primeros 9 km; después, tarifa 1 o 2 | | |
| Tarifa 4 | Fija entre Barajas y el interior de la M-30 | 33 € | | |

Otros datos reales que usa el juego (confirmados por Iván el 13 y el 16 de noviembre de 2026):

- **Licencias en el área de Madrid:** 15.812 (el máximo que puede tener el jugador).
- **Espera en la parada de Barajas:** entre 1 y 2 horas.
- **Combustible:** 1,55 €/litro; el coche gasta 6 litros a los 100 km.
- **Cuota de autónomo:** 535 € al mes (17,83 € por jornada).
- **Seguro:** 10 € por coche y día. **Emisora:** 3 € por coche y día.
- **Conductor asalariado:** se queda el 50 % de lo que recauda.
- **Libranza:** cada licencia libra según su letra, que sale de la última cifra del número: lunes (L) si acaba en 7 u 8, martes (M) en 9 o 0, miércoles (X) en 1 o 2, jueves (J) en 3 o 4 y viernes (V) en 5 o 6. En fin de semana libra según la paridad del día del mes: una licencia par trabaja los días pares y libra los impares; una impar, al revés. La letra del miércoles está por confirmar (el juego usa X).

**Valores de juego, no reales:** licencia 2.500 € (sube un 15 % con cada compra; 3.000 € hasta el 18-11-2026) y coche 1.500 € (sube un 10 % con cada coche propio desde el 21-11-2026), fijados por Iván. Todo lo demás que no aparece arriba (demanda, precios de mejoras, probabilidades) es equilibrio y se ajusta jugando.

Datos reales que el juego aún no usa: tarifa 7 (recorridos de menos de 1.450 m, 8 €) y suplemento de Nochebuena y Nochevieja (7 €).

---

## 4. Pantallas

El juego es una sola columna, pensada para un móvil en vertical (390 × 844 de referencia). Arriba va siempre la **cabecera con la calle**; abajo, un menú fijo de cinco pestañas: **Calle**, **Conductores**, **Almacén**, **Mejoras** y **Estadísticas**. Los ajustes y la partida no son una pestaña: los abre el **engranaje** de la cabecera. Una marca roja en una pestaña avisa de que hay algo que comprar (Conductores, Mejoras), objetos esperando en la bandeja (Almacén), o un ticket por leer (Calle).

### Cabecera

Una escena dibujada de la calle: cielo que sigue la hora del juego (amanecer, día, atardecer y noche), sol o luna y estrellas; los edificios son, desde el 26-11-2026 (Iván), una **ilustración hecha con IA** con el mismo estilo que el resto del juego: una fila de casas de Madrid de ladrillo y balcones, con el Metrópolis y el Palacio de Cibeles en el centro (lo que se ve en el móvil), en versión de día y de noche (ventanas y tiendas encendidas), con un fundido entre las dos (antes, siluetas dibujadas: Cuatro Torres, Torrespaña, KIO, Telefónica y Puerta de Alcalá). El cielo, la calle, las farolas y lo que se mueve siguen siendo dibujos animados, con los colores de las ilustraciones (cielo verdoso y crema de día, calle cálida, autobús de un azul más apagado) y un grano fino por encima. Farolas en la acera de detrás (una cada ~100 px, 4 a la vista en el móvil; solo en ese lado porque la calzada llega al borde de abajo y delante taparían los vehículos) que de noche se encienden con poca luz: la lámpara, un halo suave y un poco de luz en el suelo (Iván, 22-11-2026), seis personas paseando por la acera en los dos sentidos (desde el 26-11-2026, ilustraciones hechas con IA: una abuela con bolso, un chaval con cascos y mochila, una mujer con su perro, una chica con coleta, un abuelo con bastón y un chico con sudadera; cada una en dos posturas que se turnan al andar; antes, una con su perro, con orejas, hocico, collar, pelaje, cola que se mueve y cuatro patas que pisan el suelo; Iván, 21-11-2026), dos repartidores en bici roja (desde el 26-11-2026, una ilustración hecha con IA, con las ruedas girando y el nombre dibujado en la mochila; antes, a mano con radios, cadena, sillín y guardabarros), uno con la mochila verde de Uber Eats y otro en sentido contrario con la naranja de Just Eat (Iván: «es un juego personal»), un autobús articulado de la EMT como los de verdad (desde el 26-11-2026, una ilustración hecha con IA como el taxi, con sus ruedas girando y los letreros LED de la línea 34 dibujados encima; antes, dibujado a mano con la foto de referencia de Iván: azul claro, techo blanco con los equipos de aire, banda negra de ventanillas, faldón gris, fuelle, tres puertas con pasamanos amarillos, letreros LED de la línea 34 «Las Águilas», llantas azules; ventanillas que se encienden de noche) en sentido contrario al taxi. Se circula por la derecha: hacia la derecha (taxi y Uber Eats) por el carril de delante y hacia la izquierda (autobús y Just Eat) por el de detrás, junto a la acera, tres nubes (desde el 26-11-2026, ilustradas con IA; con tormenta, oscurecidas con un filtro), un taxi que pasa (desde el 26-11-2026, una ilustración hecha con IA como el resto, el Corolla blanco con la franja roja y la luz verde; Iván: «se ve mucho mejor»; desde que los tres coches tienen llantas de radios, sus ruedas, recortadas del propio dibujo, vuelven a girar; en cada pasada es uno de los modelos de tu flota, así que si tienes un Tesla a veces pasa el Tesla; antes, 150 × 58 px; desde el 21-11-2026 las ruedas del taxi, las bicis y el autobús giran al avanzar; para que se note, el taxi lleva llantas de cinco radios, las bicis un reflectante naranja en los radios y el autobús cinco tuercas; una berlina blanca con las formas de un Toyota Corolla, sin marcas, con la franja roja de Madrid y la luz verde en el techo; Iván, 20-11-2026; de noche, el faro echa un haz de luz que se abre hacia el suelo y se apaga poco a poco, 22-11-2026) y lluvia cuando llueve, por encima de todo lo demás (Iván, 26-11-2026: antes los vehículos y la gente pasaban por delante de las gotas). Es adorno: no enseña datos.

Arriba a la derecha, dos botones redondos: **tu personaje** (tu cara, con tu nivel en una insignia azul; Iván, 24-11-2026) y el **engranaje** de Ajustes. El del personaje abre su hoja (Iván, 24-11-2026, rediseñada el mismo día):

- **Cabecera:** tu cara en grande con un lápiz, tu nombre, «Taxista de nivel N · M reinicios», la barra de experiencia y lo que falta para el siguiente nivel; debajo, en chips, de dónde sale la experiencia.
- **Puntos de prestigio** y el botón «Empezar de cero» (o lo que te falta para poder).
- **Mejoras de tu taxista**, en tres pestañas (Al volante, Al empezar, Coches, con cuántas tienes de cada una): cada mejora es una tarjeta con su icono en un círculo del color de su estado (verde si la tienes, azul si la puedes coger en el reinicio, gris si no te llegan los puntos y candado si te falta otra antes), sus rayitas de nivel, lo que da (y lo siguiente) en una línea, y su coste en puntos; en el reinicio, «−» y «+ N» grandes.
- **Tu nombre** (el lápiz): tu retrato en grande y tu nombre (hasta 14 letras; vacío, «Tú»), que se conserva al empezar de cero. Tu cara es un **retrato fijo hecho con IA** (Iván, 26-11-2026; `imagenes/personaje.webp`), el mismo protagonista de la intro y de los eventos; sale en la cabecera, en «Tus taxis hoy», en tu casilla de Conductores y en Estadísticas. Hasta el 26-11-2026 se componía por piezas (piel, pelo, gafas…) y se podía cambiar.

Encima va la placa **«Caja total»**, siempre a la vista y algo transparente para que se vea la calle detrás (Iván, 20-11-2026): el dinero y, en Calle, el chip «Día 7 · Dom 10:32 · Tarifa 2». En Calle la cabecera es alta (220 px; 180 en pantallas de menos de 830 px de alto, para que todo quepa sin desplazar); en las demás pestañas es compacta (124 px) y solo se ve la calle. Al desplazar la página sube hasta dejar solo la placa. De noche, la placa y el engranaje pasan a fondo oscuro con letra clara.

### Calle

<p>
<img src="docs/capturas/calle-conductor.jpg" width="250" alt="Calle de día con el taxímetro en modo conductor: ocupado, 13,16 € con pasajero">
<img src="docs/capturas/calle-flota.jpg" width="250" alt="Calle de noche con el taxímetro en modo flota: recaudación de toda la flota">
</p>

De arriba abajo, debajo de la cabecera:

- **Taxímetro** de 132 px: cuerpo oscuro, piloto y tarifa a la izquierda y una pantalla de LED rojo (letra DSEG7, con punto decimal: «13.16 €»). Encima de las cifras, qué marca y una segunda línea con lo que pasa. Tres modos que cambian solos:
  - **Conductor** (izquierda), cuando conduces y es tu turno: piloto LIBRE en verde u OCUPADO, importe en vivo, «Con pasajero · 4,5 km» y una raya con el avance de la carrera. Todo el taxímetro es el botón de buscar cliente.
  - **Flota** (derecha), el resto del tiempo: piloto FLOTA en amarillo, el display suma lo recaudado hoy por toda la flota, la segunda línea resume «2 ocupados · 3 parados» y debajo del piloto sale la hora de tu turno. Tocarlo abre el desglose de la caja de hoy.
  - **Libranza**, el día que libra tu licencia si ningún taxi de la flota puede trabajar y no tienes otra licencia a la que pasarte: «HOY LIBRAS · Toca para saltar al cierre ›». Si dejaste el volante, «NADIE TRABAJA HOY»; si tu turno de día ya acabó, «TU TURNO HA TERMINADO». En vez del importe, el LED enseña unas flechas ▶▶| hechas de segmentos como los números y del mismo grosor (Iván, 13-12-2026; antes, del 12-12-2026, decía «SKIP», pero la letra LED de 7 segmentos no tiene K). Tocarlo salta al ticket de ese día (ver 5.4).
- **Siguiente:** tarjeta con lo que hace crecer la flota (Iván, 18-11-2026): si falta un coche o hay un turno libre, eso; si no, la próxima licencia o una mejora que cueste como mucho el 10 % de crecer (licencia y coche); con 3 licencias o más, también el Curso gestión de zonas y el Departamento de RRHH, para que lleguen conductores mejores. De esas, la más barata que aún no te puedes permitir, lo que falta y su barra; cuando llega el dinero dice «¡ya puedes!» y lleva a ella.
- **Tus taxis hoy:** una fila de 44 px por taxi con retrato (el de cada conductor lleva su rareza abajo a la izquierda y su nivel abajo a la derecha, como en Conductores), nombre, licencia y zona («15288-L · Centro»; si no cabe, se corta la zona, nunca la licencia), chip de estado (Libre en verde, Ocupado en azul, Libranza en gris, De baja en rojo; Avería, Pinchazo o Limpieza en ámbar), lo facturado en la jornada y una barra proporcional al que más lleva. Las filas se reordenan con una animación cuando un taxi adelanta a otro y destellan al cobrar. Con más de 6 taxis, «Ver los N restantes». Tocar una fila lleva a ese taxi en Conductores; tocar el total abre el desglose de la caja.
- **Zonas:** pegadas al taxímetro, como su parte de abajo (Iván, 02-12-2026: antes, chips con el nombre debajo; así se ganan unos 22 px y el taxímetro baja de 132 a 116 px). Una franja oscura con un botón por zona abierta, todos del mismo ancho: arriba su icono (edificios para Centro, una copa para Ocio nocturno, un avión para Aeropuerto, un tren para Estaciones) y los viajes por hora («20/h»), y abajo un coche y cuántos tuyos hay allí. Sin clientes ahora, apagada y, en vez de los viajes, cuándo abre («21:00», «Mañana» o el día). Con clientes, en azul oscuro; la tuya, cuando conduces, en azul (tocar otra te lleva allí). El nombre y el texto largo («Ocio nocturno: Abre a las 21:00 · 0 coches tuyos») salen al pasar el ratón y para los lectores de pantalla. Las cerradas, en un último botón discontinuo con un candado y cuántas son; al tocarlo dice qué mejora abre cada una. (Iván, 22-11-2026: van justo debajo del taxímetro; antes iban al final.)

Con 5 taxis, Calle cabe sin desplazar en 390 × 844 y en 375 × 800. El **ticket de cierre** sale aquí, debajo del taxímetro, al acabar la jornada (ver más abajo).

### Conductores

<p>
<img src="docs/capturas/conductores.jpg" width="250" alt="Conductores: reserva con 5 huecos y licencias de dos en dos">
<img src="docs/capturas/ficha-conductor.jpg" width="250" alt="Ficha de Carmen, conductora S+ de nivel 8">
<img src="docs/capturas/candidatos.jpg" width="250" alt="Hoja de candidatos para un turno libre">
</p>

- **Reserva:** tarjeta con 5 huecos. Los conductores que esperan turno son caras; los huecos libres («+») abren los candidatos.
- **Licencias, de dos en dos:** la placa con su número (siempre 5 cifras, con ceros delante: «00607-L») y letra (chip «Libra» el día que le toca librar) y dos casillas de turno, cada una con un sol o una luna, la cara y el nombre. La cara lleva la rareza abajo a la izquierda, el nivel abajo a la derecha y un «!» rojo si el conductor está parado (baja, avería, libranza). La última casilla es **«Comprar licencia»**, que abre dos placas para elegir, cada una con su libranza.
- **El grupo de la flota** (Iván, 26-11-2026): al montar la SL aparece en la cabecera, entre tu cara y el engranaje, un bocadillo de chat (con punto rojo si hay algo sin leer o si aún no has escrito). Abre una hoja a pantalla completa como un grupo de mensajería: «{empresa} · Conductores», burbujas con la cara y el nombre de quien escribe, las tuyas a la derecha en verde y un separador por día. El primer mensaje es tuyo: sale ya escrito («Equipo: hoy hemos montado {empresa} S.L. …») y lo puedes cambiar antes de enviarlo; contestan dos de tus conductores. Desde entonces, al cerrar cada jornada salen **1 o 2 conversaciones, todo incluido** (sucesos, charla, preguntas y lo que sale al momento; Iván, 04-12-2026: antes de 1 a 3) de una lista de 252 (siete más del 12-12-2026 con El Pelado, que contesta con recochineo cuando alguien cuenta un problema —«Arreglate con el celular como se hizo toda la vida, pibe. JAJA ¿No es cierto, jefe?»—: cuatro de charla y tres que salen con un pinchazo, un impago o una baja; cuatro más del 12-12-2026, con Paconi: preguntas absurdas que nadie le contesta —si el semáforo de Cibeles nos ve, si las palomas de Sol pagan suplemento, a qué hora abre la M-30— o que se contesta él —si el GPS sabe que es GPS—; una más del 05-12-2026: si alguien confiesa que se olvidó de regar la planta de Paconi, él contesta con un selfie desde su taxi mirando por encima de las gafas, «Ya sabe, hermano.»; ochenta y cinco más del 04-12-2026: hasta ocho por cada suceso frecuente —impagos, propinas, objetos devueltos, subir de nivel, vómitos, pinchazos, lluvia, tormenta, averías, eventos de clientes, bajas y días en negativo— y veinte de charla con guasa: el que se queda en visto, el audio de cuatro minutos, el mensaje al grupo equivocado, el «Este mensaje se ha eliminado», la foto del grupo…; quince más del 03-12-2026, tres por suceso para los más frecuentes: impagos, pinchazos, averías, vómitos y propinas; veinte más del 02-12-2026 por la tarde, de normativa, tarifas y el gremio: las nuevas tarifas con su enlace, el uniforme, la zona de bajas emisiones, la inspección en Atocha, la concentración en Castellana, el curso de inglés…, con enlaces inventados que no llevan a ninguna web; treinta más del 02-12-2026: diez avisos tuyos a tus conductores, como «{c1}, {c2}: os he dejado rollos de papel del datáfono en la guantera», con su respuesta, y veinte de charla; nueve de charla más del 30-11-2026; del 28-11-2026: Paconi y los viajes cortos; el pique entre Paconi y El Pelado el día que llega el segundo, aunque uno esté en la reserva; la del ambientador de Paconi y tres en las que, con Paconi y al menos 3 Pacos o Franciscos con turno, tres de ellos le corean, como mucho un coro por jornada; diecinueve más de Iván el 27-11-2026, siete de ellas con foto y tres **enfados**: un conductor te dice una barbaridad y bajo su mensaje sale **«Despedir gratis»**; si confirmas («¿Despido disciplinario para X? No te costará nada.»), se va sin que pagues nada y en el grupo sale tu mensaje con la carta de despido adjunta en PDF (solo el icono y el nombre del archivo) y «X ha salido del grupo»; los enfados salen un 30 % de las veces que les toca y nunca de un ÚNICO; las cuatro de la baja de Paconi salen en el momento en que se pone de baja, a primera hora): primero las de lo que ha pasado ese día (impagos, pinchazos, averías, bajas, vómitos, lluvia o tormenta, propinas, niveles, un LEGENDARIO, objetos devueltos, eventos de clientes, el pesetas, récord de caja, día en negativo, coche o licencia nuevos, conductor nuevo), con quien lo vivió, y si no, charla. Paconi, El Pelado y Daniela solo escriben si tienen turno. Algunas llevan foto (ilustraciones hechas con IA): el pinchazo, el coche de Paconi contra un árbol, un amanecer, la planta de Paconi, el bocadillo de El Pelado, el dibujo de Daniela y el selfie de Paconi (la foto va con su respuesta, no con el primer mensaje). Se guardan los últimos 80 mensajes; al empezar de cero, el grupo se borra. **Sin repetir** (Iván, 02-12-2026): una conversación no vuelve a salir hasta que han salido todas las de su grupo (la charla, las de cada suceso, las preguntas); entonces empieza otro ciclo. Antes solo no se repetían las últimas 15. Además, **la misma conversación no vuelve a salir hasta pasadas 20 jornadas** (Iván, 03-12-2026): los sucesos tienen pocas (sin El Pelado, la de un cliente que no paga es una sola) y, con los impagos y las averías casi diarios, salían días seguidos; si la de un suceso está reciente, sale charla. Desde el 04-12-2026 (Iván) son **30 jornadas**, también para las preguntas, y **un suceso frecuente da que hablar solo un 15 % de las veces**; los que pasan poco (la llegada de un ÚNICO, licencia, coche o conductor nuevo, un LEGENDARIO, el récord, la avería definitiva, el pesetas, Daniela cuidando de Álvaro, la baja de Paconi) salen siempre y van antes que los demás. Medido con un bot (6 conductores, 3 partidas): antes se repetía un 32 % de lo que salía en 60 jornadas y un 55 % en 120; ahora, un 3 % y un 16 %. Salen unas 90 conversaciones cada 60 jornadas (antes 133).
  - **Preguntas con respuesta** (Iván, 30-11-2026): al cerrar la caja, un 20 % de las veces (y como mucho una abierta; ocupa uno de los 1–2 huecos de la jornada desde el 04-12-2026) un conductor te pregunta algo y debajo salen dos botones con tus respuestas. Al tocar una sale tu mensaje, te contesta y pasa lo que toque; debajo de su respuesta, en pequeño, lo que conlleva en dinero y experiencia («−200,00 € · Sergio +150 de experiencia»; desde el 02-12-2026 la experiencia es cinco veces la de antes: unas cinco jornadas de trabajo de un conductor). Si no respondes antes del siguiente cierre, caduca con su queja («Bueno, ya veo que el jefe no contesta. 😒»). Son quince: el adelanto de 200 €, la comunión (librar), la planta de Paconi (si no la tienes: te la da), el gimnasio para la flota, el asado de El Pelado, el futbolista que quiere ser cliente fijo, el coche lleno de migas (lavadero), quedarse un objeto encontrado (se lo equipa), la noche de la final (una hora más), el curso de inglés, la subida de paga de Daniela (sube su paga para siempre) el cambio de turno entre dos conductores (se cambian de verdad) y, desde el 04-12-2026, el regalo de cumpleaños de un compañero (50 € y experiencia para todos), la siesta en la parada (para 20 minutos, o dos horas si se duerme; sin ella, puede irse a casa) y el perro en el turno (propinas o un cinturón mordido). Lo que entra o sale de la caja va al ticket como «Grupo de la flota».
- **Sociedad limitada** (idea 1, Iván, 20-11-2026): con 3 licencias, para comprar la 4.ª hay que **montar una SL** (en la realidad, con unos 250.000 € de facturación al año ya toca dejar de ser autónomo). La casilla pasa a ser **«Montar una SL · 3.000 € · para la 4.ª licencia»** y abre una hoja **arriba de la pantalla** (para que el teclado del móvil no la tape; Iván, 20-11-2026) con lo que cuesta (3.000 € ahora, como «Constitución de la SL» en el ticket, y **10 € por conductor con turno** en los costes fijos de cada jornada) y un campo para el **nombre de tu flota** (2–24 letras). No da ninguna ventaja más: es un trámite para crecer (la mejora «Gestoría propia», al final de Taller y seguros, la rebaja). El nombre sale **debajo del logo** de la cabecera, con su misma letra, en un recuadro translúcido (Iván, 26-11-2026; antes, una placa al lado; en las pestañas con la cabecera compacta va al lado, que debajo no cabe) y se puede cambiar en Ajustes. «Siguiente» la propone cuando toca. Medido con el bot: la 4.ª licencia llega unos 8–10 minutos más tarde y las siguientes, unos 9–12.
- **Ficha del conductor** (centro): una hoja que sube desde abajo (se desplaza por dentro desde que lleva las estadísticas). Nombre, rareza, licencia y turno; nivel con su barra de experiencia; cualidades en verde y defectos en rojo, cada uno con lo que hace; un mosaico de 3 casillas de objetos (puesto, con su efecto en corto y una «×» para quitarlo; «Equipar»; o el nivel que abre el hueco); carreras, facturado y zona (solo de lectura: la eligen ellos); los botones **Comparar con otro conductor**, **Cambiar de sitio** y **Despedir · finiquito**, y al final las **estadísticas** (ver abajo). Los botones van antes de las estadísticas para no tener que bajarlas enteras (Iván, 20-11-2026). Cambiar de sitio solo se puede entre jornadas: durante el día sale desactivado con una línea que lo explica.
- **Estadísticas de la ficha** (Iván, 17-11-2026): el valor real de cada stat del conductor, ya sumados rasgos, objetos, nivel y mejoras y con los topes, y debajo de dónde sale cada cambio. En verde si le favorece y en rojo si le perjudica:
  - **Espera entre carreras**: en % (no hay un tiempo fijo, depende de la zona y la hora), con los rasgos y objetos de día o de noche marcados; los que no son de su turno salen con «no cuenta».
  - **Propina**, **Se va sin pagar**, **Devuelve un olvido** y **Encuentra un objeto**: % de las carreras.
  - **Baja**, **Pinchazo** y **Avería**: % de los turnos (se sortean al empezar cada uno). La avería suma los km de su coche («Kilómetros del coche +60 %»).
  - **Limpiar un vómito**: lo que cuesta y cuánto tiempo para.
  - Las cualidades y defectos salen con la fuerza de su categoría (una cualidad de un S pesa más que la de un B), y si una stat llega al tope lo dice.
- **Comparar** (Iván, 18-11-2026): «Comparar con otro conductor» en la ficha te deja tocar a otro (también durante la jornada) y abre una hoja con los dos lado a lado: cara, rareza, nivel y dónde trabajan; un resumen («Isabel es mejor en 2 de 9 estadísticas; Elena, en 1»); una fila por estadística con el mejor de los dos en verde y «▲»; y rasgos, objetos, carreras y facturado. Cada uno cuenta en su turno (lo que es solo de día o de noche, en el suyo). Con el día cerrado, «Intercambiarlos» los cambia de sitio. Cada candidato tiene además «Comparar con…» para elegir a uno de tus conductores.
- **Equipar** abre encima otra hoja con los objetos del almacén en casillas, de mejor a peor; los que ya lleva salen atenuados. Tocar uno lo equipa.
- **Candidatos** (derecha): hoja con tres tarjetas, cada una con retrato, rareza, rasgos, «Contratar · precio» y «A la reserva»; si no llega el dinero, cuánto falta y, al pie, vender objetos para contratar. Si tu turno de esa licencia está libre, también «Conducir yo este turno».
- **Entre jornadas** (con el día cerrado), los conductores se cambian de sitio: con ratón, arrastrándolos; en el móvil, **manteniendo pulsado** su retrato medio segundo (lo «coge», vibra un poco) y **tocando dónde ponerlo** (otro conductor para intercambiarlos, un turno libre o un hueco de la reserva). Si sigues con el dedo, también se arrastra. «Cambiar de sitio» en la ficha hace lo mismo. Mientras está cogido, una barra dice «Toca dónde poner a Elena · Cancelar» (Iván, 18-11-2026: en el móvil el arrastre no funcionaba).

### Almacén

<p>
<img src="docs/capturas/almacen.jpg" width="250" alt="Almacén: los objetos en casillas (captura anterior: aún salen las ruedas y bolsas, que ya no existen)">
</p>

- **Título:** «Almacén», al lado lo que **vale** todo lo guardado (lo que te darían vendiendo el almacén y la bandeja, en verde; Iván, 20-11-2026) y, a la derecha, «Objetos N de M».
- **Objetos sin equipar:** casillas de 4 columnas (Iván, 27-11-2026; antes 3), de mejor a peor, **sin nombre a la vista** (decisión de Iván): rareza, cantidad y el dibujo sobre el color de su categoría. Al tocar una se abre debajo su panel con el nombre, qué hace, cuántos hay equipados, «Combinar» y «Vender».
- **Equipo de la flota** (Iván, 03-12-2026): un desplegable bajo el botón de la tierlist (dice cuántos huecos libres hay; el navegador recuerda si lo dejaste abierto). Una fila por conductor, los de las licencias y los de la reserva, con su cara (con la insignia de categoría y el nivel, como en Conductores; Iván, 14-12-2026), nivel, licencia y turno, de mejor a peor (los ÚNICOS, luego por categoría y, dentro de cada una, por nivel), y sus 3 huecos: lo que lleva puesto, con el borde y el fondo del color de su rareza (B, A, S, S+, L) y su letra en la esquina (tocarlo lo devuelve al almacén); los huecos libres, en azul discontinuo con «+» (tocarlo abre «Equipar a …» con lo del almacén que no lleva ya, de mejor a peor rareza, cada uno con su efecto y cuántos tienes); y los que llegan con el nivel, en gris con «Nivel 4» o «Nivel 8». Así se ve todo lo equipado sin abrir las fichas una a una.
- **Tierlist** (Iván, 03-12-2026): bajo el título, el botón «Tierlist de objetos y rasgos» abre una hoja con los objetos (tiers S, A, B, C y D, cada uno con su rareza), las cualidades (S, A, B y C) y los defectos (muy malos, malos, molestos y leves), cada uno con lo que suma o resta a lo que deja un conductor B de nivel 5, de media entre el principio, la mitad y el final de la partida (medido con el bot; docs/analisis-objetos.md, 7.ª medición). Los datos están en `config.tierlist` y hay que rehacerlos al cambiar objetos o rasgos. No salen el Mapa del Metro ni los Colines.
- **Filtros** (Iván, 26-11-2026): encima de las casillas, una fila de chips por categoría («Todos», B, A, S, S+, LEGENDARIO) y un desplegable con lo que mejora el objeto (menos espera, más propinas, menos impagos, menos bajas, menos pinchazos, menos averías, se cansa menos…). Se pueden juntar y el navegador los recuerda, aparte de la partida. Los efectos de sí o no cuentan para lo que protegen (la Cámara, para los impagos; la Rueda, para los pinchazos; la Bolsa, para los vómitos).
- **Combinar solo** (Iván, 26-11-2026): al pie, «Combinar solo hasta: No · A · S · S+ · LEGENDARIO». Con, por ejemplo, «hasta S», cada vez que entra un objeto (lo encuentra un conductor o sale de un evento) se combinan solos los B en A y los A en S mientras haya bastantes; los S ya no. Se gastan primero los repetidos, así se guarda uno de cada. No se tocan los objetos de sinergia de los ÚNICOS que tienes (la Planta de Paconi, los Chicles de El Pelado). Un aviso dice qué ha salido. Se guarda en la partida y se conserva al empezar de cero.
- **Bandeja:** si un conductor encuentra algo con el almacén lleno, arriba aparece en amarillo «Almacén lleno · N por guardar», con lo que espera y la lista para vender.

### Mejoras

<p>
<img src="docs/capturas/mejoras.jpg" width="250" alt="Mejoras: el árbol con el logo arriba y las cinco ramas en columnas">
</p>

Todo el árbol en una pantalla (Iván, 18-11-2026): arriba el logo, del que salen las cinco ramas en columnas (Clientes, Ciudad, Coche, Taller y Equipo). Cada mejora es un círculo con su icono, unido al de antes por una línea (verde si lo de antes está comprado), con las rayitas de sus niveles y el precio de lo siguiente debajo. Estados: **comprada** (verde con ✓), **disponible** (azul relleno), **sin dinero** (azul claro, precio en gris) y **bloqueada** (gris con candado). Al tocar una sube su ficha desde abajo: icono, nombre, rama, nivel, qué hace y «Comprar nivel 3 · 1.000,00 €»; se cierra con ×, el fondo o Escape.

**Tu flota con las mejoras** (Iván, 02-12-2026): encima del árbol, una tarjeta plegable (plegada ocupa una línea; el navegador recuerda cómo la dejaste) con todos los valores que tocan las mejoras, en tres columnas: qué es, **sin mejoras** y **ahora** (lo que tus mejoras cambian, en azul y negrita). Por grupos: **Clientes** (demanda, tiempo buscando cliente, espera en la cola de Barajas, carreras con propina, propina sobre el importe, publicidad por carrera), **Coches** (combustible por 100 km de cada gama, pinchazos por turno, su coste y cuánto paras, averías por turno (ninguna mejora la cambia; sube con los km del coche), coste y duración de una avería, seguro, precio de los coches), **Conductores** (lo que se queda cada uno, cansancio, descansos, bajas, experiencia, tu experiencia por cada carrera de un conductor, finiquito, candidatos, si eligen la mejor zona, si los de nivel 10 trabajan en libranza, si puedes buscar otros candidatos) y **Jornada y empresa** (duración de la jornada, almacén, esterillas, dejar el volante, gastos de la SL, zonas abiertas). Lo que una mejora cambia solo en una zona sale en una subfila («en Ocio nocturno: −50 %»), siempre, aunque aún no tengas esa mejora (Iván, 02-12-2026), para que se vea que esa zona puede ir distinta: en Demanda, Ocio nocturno; en Tiempo buscando cliente, Centro y Ocio nocturno; la cola de Barajas tiene su propia fila. Al comprar una mejora, las filas que cambian destellan. Son los valores de las mejoras: no cuentan los rasgos, objetos ni nivel de cada conductor (eso, en su ficha).

**Antes → después** (Iván, 02-12-2026): en la hoja de una mejora que aún no tienes entera, un recuadro azul con cada valor que toca y cómo quedaría si compras el nivel que toca, contando todas las que ya tienes: «Demanda: +20,8 % → +26,8 %», «Lo que se queda el conductor: 50 % → 45 %», «Almacén: 10 → 20 objetos», «Finiquitos: 0 % → gratis». Los porcentajes son sobre el valor sin mejoras. Si la mejora solo vale en una zona, lo dice («solo en Ocio nocturno») y enseña los valores de esa zona. Lo que es de sí o no (abrir una zona, dejar el volante, el Curso de zonas…) no sale, y los candidatos de RRHH ya van en su texto.

**Lo que te ha hecho ganar cada mejora** (idea 16, Iván, 22-11-2026): en la hoja de una mejora comprada, una cifra en verde, «Te ha hecho ganar» o «Te ha ahorrado», desde que la compraste. Solo en las que se puede contar directamente:

- **Ganado:** Publicidad en el taxi (lo que cobra al cerrar la caja) y Sacudir esterillas (las monedas).
- **Ahorrado:** combustible (Curso de conducción eficiente, Neumáticos de bajo consumo, Flota híbrida y Depósito de GLP), seguro (Curso de seguridad vial y Póliza de flota), averías (Mecánico propio), pinchazos (Grúa propia) y coches (Leasing). Cada una cuenta lo que habrías pagado de más sin ella, con las demás que tengas: pagado × (1/factor − 1).

Las que cambian cuántas carreras se hacen (demanda, búsqueda, zonas, propinas, Jornada larga…) y las que no dan euros (Taquillas, Curso de zonas, RRHH, Oficina, Emisora) no enseñan nada: no se puede saber qué habría pasado sin ellas. En las partidas de antes se empieza a contar desde esta actualización, y la hoja lo dice.

### Estadísticas

<p>
<img src="docs/capturas/estadisticas.jpg" width="250" alt="Estadísticas: tres cifras, la facturación de cada día y la media diaria de cada uno">
</p>

Pestaña nueva del 18-11-2026 (Iván). De arriba abajo:

- **Cuatro cifras de la partida:** lo facturado, las carreras, el mejor día (con su fecha) y los km recorridos por tu flota (sin contar los que traía el coche de segunda mano; no se pierden aunque cambie un coche). Desde el 26-11-2026 (Iván), cuatro más de toda la flota: **vómitos** (también los que acaban en la bolsa; debajo, lo gastado en limpiezas), **sin pagar** (los euros perdidos con los que se van, en rojo), **objetos encontrados** por tus conductores y **objetos devueltos** (debajo, lo ganado en recompensas). Estas ocho cifras **no se borran al empezar de cero** (Iván, 26-11-2026): son de toda tu carrera.
  - **Rangos** (Iván, 26-11-2026): cada cifra sube de rango al llegar a ciertas cantidades: **Bronce, Plata, Oro, Platino, Esmeralda y Diamante**. La tarjeta toma el color del rango (marco y fondo suave), lleva su nombre en una insignia y una barra fina con lo que falta para el siguiente; el Diamante tiene además un brillo que la cruza. Al subir, un aviso en Calle («¡Nuevo rango en Estadísticas! Facturado: Oro.») con el sonido de subir de nivel. Medido con el bot: Bronce a la media hora, Plata a las 2 h, Oro a las 4 h, Platino a las 12 h, Esmeralda a las 25–30 h y Diamante hacia las 50 h (cuando ya tienes todas las mejoras del personaje).

    | Cifra | Bronce | Plata | Oro | Platino | Esmeralda | Diamante |
    | --- | --- | --- | --- | --- | --- | --- |
    | Facturado | 10.000 € | 50.000 € | 250.000 € | 1 M€ | 2,5 M€ | 5 M€ |
    | Carreras | 1.000 | 4.000 | 20.000 | 80.000 | 200.000 | 400.000 |
    | Mejor día | 500 € | 2.000 € | 5.000 € | 15.000 € | 30.000 € | 50.000 € |
    | Km recorridos | 10.000 | 50.000 | 250.000 | 1 M | 2,5 M | 5 M |
    | Vómitos | 5 | 25 | 125 | 500 | 1.250 | 2.500 |
    | Sin pagar | 150 € | 800 € | 4.000 € | 16.000 € | 40.000 € | 80.000 € |
    | Objetos encontrados | 5 | 35 | 175 | 700 | 1.750 | 3.500 |
    | Objetos devueltos | 10 | 40 | 200 | 850 | 2.000 | 4.000 |
- **Facturación por día:** una barra verde por cada uno de los últimos 30 días, con una raya para el neto (roja si ese día se perdió dinero; entonces baja del cero). Tocar una barra enseña debajo su día, lo facturado, el neto y las carreras; al entrar está elegido el último.
- **Media diaria:** tú (barra azul, arriba) y cada conductor que tiene turno ahora (barras verdes, de mayor a menor), con lo que facturó de media por jornada en los últimos 30 días, contando solo las jornadas que estuvo en la flota (los días de libranza de su licencia no cuentan, para no bajarle la media; los de baja o avería, sí; la reserva no entra). Al lado, cuántas jornadas lleva la cuenta.
- **Mejores conductores:** los diez que más han facturado en la partida, con medalla de oro, plata y bronce para los tres primeros. Entran también los despedidos (atenuados, con el chip «Despedido»). Tocar a uno que sigue contigo abre su ficha en Conductores.

Los días se guardan desde esta versión: en una partida de antes, el historial empieza con el último cierre. Sin ningún día cerrado, cada bloque dice qué hace falta para llenarlo.

### Ticket de cierre y ajustes

<p>
<img src="docs/capturas/ticket.jpg" width="250" alt="Ticket de cierre del viernes con tres licencias e incidencias">
<img src="docs/capturas/ajustes.jpg" width="250" alt="Hoja de ajustes y partida: parar al cierre, sonido y volumen">
</p>

- **Ticket de cierre** (izquierda): aparece en Calle al acabar la jornada, en papel térmico con letra de máquina (Courier Prime). Cabecera con las licencias que trabajaron y, en bloques separados por rayas: carreras y kilómetros; recaudación, combustible, conductores y costes fijos; las incidencias, y abajo del todo, tras una doble raya, el **neto**, que ya las cuenta. Lo que resta sale en rojo (el neto, solo si es negativo). El juego se para hasta «Arrancar día siguiente».
- **Ajustes y partida** (derecha), desde el engranaje: parar al cierre del día, sonido sí o no y volumen, y exportar, importar o borrar la partida (importar y borrar se confirman en la misma hoja; al importar se ignoran los espacios, saltos y caracteres invisibles que se cuelan al copiar en el móvil). Desde el 23-11-2026 el texto exportado va **comprimido** y empieza por «LIBRE2»: unas 3 veces más corto (una partida con 3 licencias, de 8.636 a 3.134 caracteres) y sin perder nada; los textos de antes se siguen importando. Al final, el panel plegado **Actualizaciones** (Iván, 19-11-2026): todas las actualizaciones del juego numeradas, por días y de la más nueva a la más vieja (el mismo texto que docs/historial.md).
- **Avisos** (Iván, 19-11-2026): un recuadro oscuro encima del menú, de lado a lado de la pantalla (letra de 14 px), que dura 3,5 s; mientras se ve, la página tiene debajo un hueco de su alto para poder bajar hasta lo que tapa, como «Ver los N restantes» (Iván, 26-11-2026); como mucho tres en cola, uno cada 3 s. Los de eventos de la partida, de los conductores (con su retrato: nivel, objeto encontrado, baja, pinchazo, avería…) y generales (lluvia, tormenta, la avería de tu coche…), solo salen en **Calle** (Iván, 20-11-2026; antes, los de conductores también en Conductores); en las demás pestañas se descartan (suena el sonido igual, y lo que cuesta va al ticket). Los que responden a lo que tocas (compras, «Partida importada», «Mientras estabas fuera…») salen en todas.

### Sistema visual

Estilo ilustrado y cálido, tema claro. La referencia completa (maquetas, iconos y fuentes) está en `libre-rework/`, fuera del repositorio.

- **Colores** («Cielo de Madrid»): fondo de papel `#F6F3EC`, tarjetas blancas con borde `#E3DDCF`, tinta azul oscura `#172033`. **Azul** `#2554D6` para la marca, los botones y lo ocupado; **verde** `#0F6E42` para el dinero y lo libre; **amarillo sol** `#FFC83D` para destacar; **rojo** `#B3302A` para gastos, bajas y peligro. Los estados van sobre tintes claros (verde, azul, ámbar, rojo y neutro). Todos los colores son variables en un solo sitio (`:root` de `css/estilos.css`).
- **Rarezas:** B gris, A verde, S azul, S+ morado y LEGENDARIO amarillo, siempre en una insignia redondeada con la letra.
- **Letras:** Bricolage Grotesque para títulos y cifras de dinero; Nunito para el texto; Courier Prime para el ticket; DSEG7 para el LED del taxímetro.
- **Componentes:** tarjetas de esquinas redondeadas, chips de estado, botones de 48 px (principal azul, secundario blanco, peligro rojo claro), barras de 8 px e insignias de rareza. Todo lo que se toca mide al menos 44 px.
- **Logo** (desde el 29-11-2026, ilustración hecha con IA con el estilo del resto del juego; antes, un taxi de frente dibujado a mano sobre azul): el Corolla blanco de lado, con la franja roja y la luz verde, delante del Metrópolis al amanecer, en un cuadrado de esquinas redondeadas (`docs/logo/libre-icono.png`, 512 px; `-192.png` para el icono del móvil, `-64.png` para la pestaña y `.webp` en la raíz del árbol de mejoras). Con el nombre en Bricolage Grotesque: `docs/logo/libre-logo.png`.
- **Iconos:** cada objeto tiene su dibujo (40 en total, con trazo oscuro y relleno plano). Los rasgos y los turnos usan iconos de trazo.
- **Animaciones:** el taxi que cruza la calle (16 s), tres nubes (40, 55 y 70 s), el sol que late (5 s), las ventanas de noche (4 y 6 s), la lluvia, el ticket que se imprime, las filas que se reordenan, los importes que flotan al cobrar y las hojas que suben. Todas se apagan con «reducir movimiento».
- **Sonidos**, sintetizados en el navegador (sin archivos) y mudos hasta el primer toque: **cobro** (un «ding» de caja registradora al cobrar cualquier taxi), **propina** (monedas), **nivel** (arpegio), **objeto** (brillo), **avería** (golpe sordo; también pinchazos), **ticket** (impresora), **tic** (al bajar la bandera) y los de la **racha** (un «blip» de recreativa más agudo con cada carrera encadenada, una fanfarria en el tope y una nota que cae al perderla). Se ajustan a oído.

---

## 5. Sistemas

### 5.1 Reloj y jornada

- **Un día de juego dura 100 segundos reales.** La mejora Jornada larga lo alarga hasta 60 s más; los coches trabajan al mismo ritmo real, así que caben más carreras contra el mismo coste fijo diario.
- **Turnos:** día de 7:00 a 19:00 y noche de 19:00 a 7:00.
- **Jornada de 7:00 a 7:00.** A las 7:00 se cierra la caja, se cobran los costes fijos y sale el ticket. La madrugada cuenta como la noche del día anterior.
- **Fin de semana:** sábado y domingo, tarifa 2 todo el día.
- **Sin progreso fuera** (Iván, 22-11-2026): la partida solo avanza con el juego abierto y a la vista. Al abrirlo sigue exactamente donde se guardó; con la pestaña escondida o el móvil bloqueado el reloj se para, y si el navegador duerme la pestaña, al volver no recupera el tiempo perdido (cada vuelta del bucle avanza como mucho 1 s). Hasta entonces contaba hasta 8 horas reales fuera, con la media de cada zona y hora.

### 5.2 Zonas

Cada zona tiene una demanda de viajes por hora que cambia con la hora, el día de la semana y un pequeño azar por jornada (±20 %). Si hay más coches de los que la zona pide, los que sobran esperan más y gastan combustible en vacío (o esperan en la cola sin gastar, en las zonas con parada).

| Zona | Cómo se abre | Carácter | Viajes |
| --- | --- | --- | --- |
| Centro | Desde el principio | Muchas carreras cortas, demanda constante; se vacía de madrugada | 1,8 km (45 %), 3,5 km (40 %), 7 km (15 %) |
| Ocio nocturno | Desde el principio | Solo de noche y sobre todo de jueves a sábado; siempre tarifa 2; rinde claramente más que el centro de noche | 4 km (30 %), 8 km (45 %), 13,5 km (25 %) |
| Estaciones | Mejora Parada en Atocha y Chamartín | Picos con la llegada de los trenes; cola corta de unos 6 min | 3 km (35 %), 6 km (45 %), 11 km (20 %) |
| Aeropuerto | Mejora Acreditación de Barajas | Carreras caras con tarifa fija; cola de 1 a 2 horas en la parada | 60 % tarifa 4 (33 €), 40 % tarifa 3 a 7, 18 o 32 km |

**Lluvia** (Iván, 18-11-2026): el 25 % de las jornadas llueve, y la demanda se duplica en todas las zonas mientras dura. El 65 % de las veces es un **chubasco** (de 30 minutos a 1 hora) y el 35 % una **tormenta** (de 3 a 5 horas; Iván); el aviso dice cuál. De media, unas 0,47 horas de lluvia por jornada (antes, con 1–3 horas en el 20 % de las jornadas, unas 0,4). La tormenta tiene su propia escena en la cabecera: cielo oscuro sin sol ni luna, relámpagos que lo iluminan con un rayo, más lluvia inclinada, viento y hojas volando (todo fuera con «reducir movimiento», salvo el cielo oscuro).

### 5.3 Carreras

- **Tus carreras (a clic):** tocas el taxímetro, esperas según la demanda de tu zona (con poca demanda, hasta que aparece alguien), viajas y cobras. Solo puedes trabajar dentro de la franja de tu turno y no el día que libra tu licencia.
- **Racha** (idea 21, Iván, 23-11-2026; a prueba): cada carrera tuya que **encadenas** (buscas la siguiente a tiempo tras cobrar) cobra un **1 % más**, hasta **+10 %**. Se corta si te despistas, si descansas, al acabar tu turno o si te pilla el pesetas. Sale en la línea de arriba del taxímetro («RACHA +4 % · ÚLTIMA 9,80 €»; hasta el 03-12-2026, «×1,04») y avisa al llegar al máximo. Medido (4 partidas de 15 días, solo tú): con 0,7 s de reacción, **+2,7 %** de facturación; el descanso la corta antes del tope (como mucho +9 %). Margen a propósito para mejoras y objetos de tu personaje que suban el tope y el tiempo de reacción. El tiempo para encadenar **se estrecha con la racha** (Iván, 23-11-2026: con 1 s fijo no se perdía nunca): **1 s** reales al empezar y **0,5 s** en el tope, en línea recta. Taxímetro de recreativa: tras cobrar, una raya ámbar bajo las cifras se vacía con el tiempo que queda; bajo la tarifa, una fila de **10 luces** se enciende según lo cerca que estés del tope; el marco y las cifras brillan cada vez más y, en el tope, parpadean (sin animación con movimiento reducido). Suena también como una recreativa: cada carrera encadenada, un «blip» más agudo que el anterior; al llegar al tope, una fanfarria; al perderla, una nota que se cae. Las mediciones de arriba son de antes de estrechar la ventana. Desde el 24-11-2026 no la tiene nadie de serie: es una mejora de tu personaje (9 puntos de prestigio), con Racha larga (tope de +15, +20 y +25 %) y Reflejos de taxista (+0,15 y +0,3 s), que desde el 25-11-2026 piden también Fondo físico (cada nivel de Racha larga, un nivel más: I, II y III): sin él, el descanso corta la racha cada 8–10 carreras, antes de pasar del +10 %, y no servían de nada (medido con el bot). **Racha larga** (Iván, 03-12-2026): la primera carrera encadenada suma un 1 % y cada una más el paso del nivel (1,5, 2 o 2,5 %), hasta 13, 16 o 20 carreras (+19, +31 o +48,5 %). Medido con un bot que juega tu turno: con el Fondo físico mínimo de cada nivel se descansa antes del tope, pero el bono medio sube (Racha larga III con Fondo físico 3: de +5 % a +11,5 %); con Fondo físico 5 y reacción rápida, al principio facturas un 14 % más que antes y al final un 16 % más. Con 0,7 s de reacción, sin Reflejos de taxista se corta hacia las 11–12 carreras.
- **Las de tus conductores (solas):** cada conductor espera su parte de la demanda de la zona, viaja y cobra al terminar (a las 7:00, al cerrar la caja, se cobran enteras las carreras con el cliente ya a bordo: Iván, 02-12-2026; antes se cobraban en la jornada siguiente y salían en su ticket); el 50 % es suyo, también de sus propinas y de las recompensas por devolver un objeto olvidado (Iván, 02-12-2026: antes iban enteras a tu caja). Las propinas y las recompensas cuentan en su facturado: su ficha, «Tus taxis hoy», el importe que sale con su nombre al cobrar, su media diaria y el top 10 (y en lo tuyo, las de tus carreras). Así, bajar lo que se quedan (Oficina de gestión) pesa más. Como el «ajuste» de Paconi sale de lo que facturó, también lo cuenta. Sin clientes, hace un tramo en vacío hasta la hora siguiente.
- **Zonas de los conductores:** las eligen ellos. Sin el Curso gestión de zonas, al azar entre las que tienen clientes; con el curso, cada hora la que más deja al dueño contando a los compañeros. La tuya la eliges tú.

### 5.4 Licencias, coches y libranza

- **Licencia:** 2.500 € la segunda y un 15 % más cara cada siguiente, hasta las 15.812 de Madrid. Al comprarla eliges entre **dos placas con letras distintas**, cada una con su libranza. Si no te gustan, **«Otras placas»** saca dos nuevas por 100 €; cada vez del mismo día cuesta el doble (200, 400…) y al cerrar la caja vuelve a 100 € (Iván, 26-11-2026; como el Cazatalentos, pero sin mejora).
- **Coche:** 1.500 € el segundo (el **Toyota Corolla**, el más usado hoy por los taxistas; Iván, 24-11-2026. El Tesla y el Mercedes, desde el prestigio: ver «Tu personaje y el prestigio de hoy»). Sin coche, la licencia no trabaja. Desde el 21-11-2026 (Iván: al final de la partida salían regalados) **cada coche propio cuesta un 10 % más que el anterior**, como las licencias pero algo menos: 1.500 € el 2.º, ~1.815 € el 4.º, ~2.196 € el 6.º, ~2.657 € el 8.º, ~3.215 € el 10.º y ~3.891 € el 12.º. Los de alquiler no cuentan. Renovar uno, o reponerlo tras una avería definitiva, cuesta lo que tu último coche, no el siguiente; lo que te dan por el viejo sale de ese mismo precio. Leasing resta su 30 % sobre el precio ya subido. Medido con el bot (10 partidas, 240 min): hasta la 5.ª licencia no cambia nada; la 10.ª llega unos 9 minutos más tarde y la 12.ª unos 17 (~8 %).
- **Kilometraje** (Iván, 19-11-2026): cada coche lleva sus km, que se ven bajo la placa de su licencia («92.391 km ›»). El coche con el que empiezas es de **segunda mano**, con entre 85.000 y 100.000 km; los que compras salen **nuevos, a 0 km**. Suman lo mismo que la línea «Kilómetros» del ticket: con cliente, buscándolo y en vacío. En la realidad un taxi a doble turno hace 550–750 km al día, a 25–35 km/h de media en la jornada (dato de Iván). Para acercarse, el 19-11-2026 la velocidad en vacío pasó de 18 a **72 km/h**: no es real, compensa que las carreras del juego son lentas (12–16 km/h en Centro). Un coche con dos conductores hace ahora unos 730 km por jornada trabajada al principio de la partida (~30 km/h) y unos 500 en una flota con colas en Estaciones y Aeropuerto, donde el coche espera parado (medido; ver docs/analisis-km.md). Más km es más combustible, a propósito: el neto baja un 13 % al principio y un 6 % con flota avanzada, y el bot tarda un 8–12 % más en llegar a cada licencia. - **Desgaste y avería definitiva** (idea 7, Iván, 19-11-2026): con los km, el coche se gasta. Las averías normales suben con los km (por tramos desde el 02-12-2026: ×1,5 desde 50.000 km, ×2 desde 100.000, ×3 desde 150.000 y ×4 desde 200.000; antes, ×2 a los 200.000 km) y desde los 130.000 km puede romperse del todo (ver 5.8). Medido con un script: el coche inicial aguanta de media unas **157 jornadas (~4,4 h de juego**; 8 de cada 10, entre 3 y 5,6 h) y uno nuevo, unas 300. Con la Jornada larga las horas reales no cambian, porque el coche hace más km en una jornada más larga. También se rompe tu coche: entonces no puedes buscar cliente («Tu licencia no tiene coche») y, si nadie trabaja, el taxímetro deja saltar al cierre («SIN COCHE»; con el coche en el taller, «COCHE EN EL TALLER»).
- **Hoja del coche:** bajo la placa de cada licencia, una pastilla con un coche, los km y «›», del color de su estado (gris, ámbar si está Gastado, rojo si está Al límite; Iván, 19-11-2026: así se ve que se toca). Tocarla abre la hoja: kilómetros, estado (**Nuevo** hasta 20.000 km, **Rodado** sin riesgo, **Gastado** con riesgo y **Al límite** desde un 1 % por turno; los km salen en ámbar o en rojo bajo la placa), la probabilidad de avería definitiva y de avería por turno, lo que te dan por él y **«Renovar coche»**: compras uno nuevo a 0 km y vendes el viejo por la mitad del precio de un coche menos cuanto más km tenga (nada a los 230.000 km; como poco, los 50 € de chatarra: con 92.000 km, unos 450 €; con 200.000, unos 100 €). Solo con el día cerrado; si estaba en el taller, el nuevo sale sin avería. En la ficha del conductor, justo encima de las estadísticas, una línea con su coche y su riesgo abre la misma hoja, y la avería de sus estadísticas suma los km de su coche.
- **Alquilar coche** (idea 5, Iván, 20-11-2026): una licencia sin coche ofrece **«Coche · 1.500 €»** y **«Alquilar · 400 €»** (3 días, el de hoy incluido, pagados al momento: ~133 € por jornada). Desde el 21-11-2026 el alquiler **sube un 10 % por coche propio, igual que el coche** (sin el descuento del Leasing), para que con una flota grande nunca salga más a cuenta alquilar que comprar. Es un apaño para cuando no te llega para comprar (tras una avería definitiva o con una licencia nueva): a partir de unas 11 jornadas, alquilar sale más caro que comprar, a propósito, para que no se convierta en la costumbre. El coche alquilado trabaja igual, paga su seguro y **no se gasta** (sin avería definitiva ni más averías por km; no se renueva). Su pastilla, azul, dice «Alquiler · 3 días» y abre una hoja con lo que queda, **«Alquilar 3 jornadas más · 400 €»** y **«Comprar uno propio»** (devuelves el alquilado y pierdes lo que quedaba). Al cerrar la caja de su última jornada se devuelve solo, con un aviso y la línea «Fin de alquiler» en el ticket. Si la licencia se queda sin coche pero tiene conductores, sus turnos se siguen viendo: esperan al coche.
- **Libranza:** el día que le toca, la licencia no trabaja en ninguno de sus dos turnos, tampoco el tuyo. Cada licencia libra unos 2 de cada 7 días (su día de semana y la mitad de los fines de semana). Los costes fijos se pagan igual: elegir bien la placa reparte las libranzas de la flota.
- **Saltar el día de libranza:** si libra tu licencia y ese día no puede trabajar nadie (no hay conductores, o sus licencias también libran o están de baja o averiadas) y no tienes otra licencia a la que pasarte, el taxímetro ofrece **saltar al cierre**: el reloj corre de golpe hasta las 7:00, se pagan los costes fijos y sale el ticket del día. Cuenta como licencia a la que pasarte una con coche, que no libre ese día, que no esté en el taller y con un turno libre que aún no haya pasado, si tienes la Oficina de gestión (sin ella no puedes dejar tu turno). Si hay flota trabajando, el día corre normal. Desde el 12-12-2026 solo cuenta quien de verdad puede facturar lo que queda de jornada: Daniela dirigiendo no conduce (si su conductor de noche está de baja, no factura nadie), un conductor de día no cuenta pasadas las 19:00, y si dejaste el volante (Oficina) y nadie trabaja también se puede saltar («NADIE TRABAJA HOY»). También se salta, aunque tu licencia no libre, cuando tu turno es el de día, ya ha terminado y nadie puede facturar lo que queda de noche (con la Oficina, si no hay un turno de noche libre al que pasarte, tampoco el de tu licencia): «TU TURNO HA TERMINADO». Medido con los bots (10 partidas de 150 min por perfil): el primer conductor llega hacia el minuto 2 en vez del 4 y los hitos siguientes, unos 2–3 minutos antes (2–5 %), porque en cuanto hay alguien de noche ya no actúa.

### 5.5 Costes

| Coste | Cuánto | Cuándo |
| --- | --- | --- |
| Combustible | 1,55 €/l × 6 l/100 km, también en vacío | En cada carrera |
| Conductor | 50 % de lo que recauda (carreras, propinas y recompensas) | En cada carrera |
| Cuota de autónomo | 17,83 € | Al cierre de cada jornada |
| Seguro | 10 € por coche (baja con mejoras) | Al cierre |
| Emisora | 3 € por coche, solo con la mejora Emisora | Al cierre |
| Sociedad limitada | 10 € por conductor con turno, desde que la montas | Al cierre |
| Incidencias | Limpiezas, neumáticos, reparaciones, finiquitos | Cuando pasan |

### 5.6 Conductores

**Cansancio** (Iván, 23-11-2026). Cada conductor tiene una barra de **energía** que se gasta con el tiempo trabajando, por minuto de juego: 1 con pasajero, 0,6 buscando cliente y 0,15 esperando en la cola de una parada (sobre 100; Iván, 02-12-2026: antes 0,75, 0,55 y 0,2). Al llegar a 0, termina la carrera que lleve y **descansa 40 minutos de juego** (antes 30; medido: unos 3,5 descansos por turno en vez de 3 y un 5–12 % menos de neto; con las averías nuevas, un 17–19 % menos al principio y la 3.ª licencia llega ~9 minutos más tarde) (chip «Descansando» en «Tus taxis hoy»); luego vuelve con la barra llena, y al empezar cada turno también está llena. La barra se ve en la ficha del conductor (en rojo por debajo del 25 %). Medido (3 partidas por flota, 20 días): unos **3 descansos por turno** de 12 h (2,4 si trabaja en Barajas, donde la cola casi no cansa) y entre un 8 y un 18 % menos de facturación. Es margen a propósito: lo recortan los rasgos Incansable y Siesta exprés (y lo empeoran Blandengue y Remolón), el Termo de café, el Antifaz de avión, el Ventilador de pinza, la Silla ergonómica y el Café con porras de las 6 de la mañana, con topes como los demás valores (cansancio hasta ×0,5 y descanso hasta ×0,33 en un B de nivel 1; más con categoría y nivel), y para toda la flota, tú incluido, las mejoras **Climatizador bizona** (−25 % de cansancio) y **Máquina de café en la cochera** (descansos de unos 23 y 18,5 min). La ficha enseña «Cansancio» y «Descanso» en sus estadísticas. **Tú también te cansas** con tus carreras (lo que esperas sin tocar no cuenta): el taxímetro dice «Energía 64 % · Toca para buscar» y, al vaciarse, «Descansando hasta las 14:30» sin dejar buscar cliente. Jugando seguido, unas 2,7 paradas por turno y un 8 % menos (medido, 3 partidas de 15 días).

**Caras ilustradas** (Iván, 26-11-2026): la cara de cada conductor es un retrato hecho con IA, del mismo estilo que el resto de ilustraciones, sacado de un banco aparte de los nombres: 28 de hombre y 27 de mujer (gente de varias edades y orígenes, algunos con tatuajes; `imagenes/caras/`). Cada candidato saca un nombre y una cara de su mismo sexo al azar, sin repetir caras en tu flota ni en tu reserva, así que una Mari Carmen tiene una cara distinta cada partida. Las partidas de antes reciben una al cargarse. Los ÚNICOS siguen con su retrato y su marco granate.

**Personajes.** 35 nombres (Iván, 20-11-2026: antes 16; 26-11-2026: Daniela pasa a ser Fátima, porque Daniela es ahora una ÚNICA, y entran Ionuț (Bogdan desde el 29-11-2026; los Ionuț que ya tengas lo conservan), Mamadou y Mei; desde el 29-11-2026 la cara encaja con el nombre: Mamadou sale con una de las caras de hombres negros, Mei con una de rasgos asiáticos y Bogdan con cualquiera menos las de hombres negros; el resto de nombres, con cualquier cara de su sexo), cada uno con su sexo y una cara por piezas, que hoy solo queda de respaldo: cara, piel, peinado y color, gafas (redondas, cuadradas o de sol), barba, ropa, edad y accesorios (gorra, pajarita, traje con corbata y pendientes). Los nuevos: Paco, Mari Carmen, José Luis, Juan, Rafa, Cristina, Ángel, Raquel, Miguel, Fernando, Sonia, Rubén, Lola, Daniela, Álvaro y Daniel.

**Contratar.** Hay siempre tres candidatos (personajes y cualidades distintos), con su retrato, categoría, rasgos y precio. Cambian cada día, al cerrar la caja (Iván, 17-11-2026), y también al contratar a uno: entonces salen otros tres. Si no te llega, la tarjeta dice cuánto falta y deja vender objetos ahí mismo. Se puede contratar para un turno libre o para la reserva.

**Categorías.** Salen al azar, con los mismos pesos que los objetos (la mejora Departamento de RRHH los cambia para los candidatos):

| Categoría | Probabilidad | Precio | Cualidades | Defectos | Fuerza de la cualidad | Fuerza del defecto | Encuentra objetos | Espera de serie | Abre los topes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| B | 65 % | 400 € | 1 | 2 | ×1 | ×1 | ×1 | — | 0 |
| A | 25 % | 850 € | 1 | 1 | ×1,2 | ×0,85 | ×1,15 | −5 % | 0,1 |
| S | 7,5 % | 1.200 € | 1 | 1 la mitad de las veces | ×1,4 | ×0,7 | ×1,3 | −12 % | 0,2 |
| S+ | 2 % | 1.800 € | 1 | 0 | ×1,6 | — | ×1,5 | −25 % | 0,3 |
| LEGENDARIO | 0,5 % | 3.350 € | 2 | 0 | ×1,8 | — | ×2 | −55 % | 0,75 |

**Que la categoría se note más que el nivel** (Iván, 17-11-2026): cada categoría espera menos de serie, le toquen los rasgos que le toquen, y abre más sus topes. Medido con un bot al final de la partida (nivel 10 y los mismos tres objetos buenos para todos), un conductor deja por jornada: B 151 €, A 164 €, S 174 €, S+ 185 € y LEGENDARIO 223 € (**+47 % sobre un B**).

**Precios** (Iván, 17-11-2026): el del B más lo que un conductor de esa categoría deja de más que un B en **40 jornadas** (unos 67 minutos de juego), medido con un bot al principio de la partida: A +11 €, S +20 €, S+ +35 € y LEGENDARIO +74 € por jornada. Antes un LEGENDARIO costaba 12.000 € y tardaba unas 450 jornadas en compensar frente a un B.

Con tres candidatos, una de cada 65 tandas más o menos ofrece un LEGENDARIO (y ahora sale una tanda nueva cada día, además de una tras cada contrato); al principio cuesta ahorrar para él, y esa es la gracia.

**Rasgos.** Una cualidad nunca sale con su defecto opuesto. La fuerza de la categoría escala el efecto («+45 %» con fuerza ×1,8 es «+81 %»).

Equilibrio (Iván, 17-11-2026): cada cualidad vale cerca de **+5 %** de lo que deja un conductor B y cada defecto cerca de **−5 %**, medido con un bot (480 partidas de 120 jornadas por rasgo, sin mejoras ni bolsas; los de solo día o solo noche, sobre los conductores de ese turno). La curva sale de ahí: al nivel 10 se pierde un defecto, y con mejoras algunos efectos se anulan (bolsas: la limpieza; la mejora contra impagos: los sin pagar). Por eso los rasgos que dependen de esos sucesos llevan un segundo efecto.

| Cualidad | Efecto | Defecto opuesto | Efecto |
| --- | --- | --- | --- |
| Simpático | el doble de propinas | Antipático | −75 % de propinas y +8 % de espera |
| Cuidadoso | −75 % de pinchazos y averías, −38 % de limpieza | Manazas | +75 % de pinchazos y averías, +50 % de limpieza |
| Conoce la ciudad | −12 % de espera | Lento | +14 % de espera |
| De hierro | −80 % de bajas y −9 % de espera | Enfermizo | el doble de bajas y +8,5 % de espera |
| Ojo avizor | −80 % de clientes sin pagar y −10 % de espera | Despistado | el doble de clientes sin pagar y +11 % de espera |
| Honrado | el doble de objetos devueltos y +35 % de propinas | Aprovechado | −70 % de objetos devueltos y −60 % de propinas |
| Búho | −15 % de espera de noche (02-12-2026; antes −12 %) | Trasnochador flojo | +18 % de espera de noche |
| Madrugador | −15 % de espera de día (02-12-2026; antes −12 %) | Dormilón | +16 % de espera de día |
| Pulcro | la mitad de limpieza y +45 % de propinas | Guarro | +70 % de limpieza y −45 % de propinas |
| Urraca (18-11-2026) | +20 % de objetos encontrados y un 15 % de que suban de categoría | Desastre | −40 % de objetos encontrados |
| Anfibio (18-11-2026) | cobra ×3,1 en las carreras que empiezan lloviendo | Azucarillo | no trabaja mientras llueve: se queda en el coche hasta que escampa |
| Incansable (23-11-2026) | −25 % de cansancio | Blandengue | +25 % de cansancio |
| Siesta exprés (23-11-2026) | descansos la mitad de largos | Remolón | descansos un 50 % más largos |

**Anfibio** (Iván, 18-11-2026): solo cuenta con lluvia (unos 14 minutos por turno de media). Por eso el multiplicador es alto: medido con un bot (480 partidas por valor, con un 35 % de tormentas), ×2 vale +2,3 %, ×3 +4,7 % y ×3,5 +5,8 %; **×3,1 queda en +5 %**, lo mismo que las demás cualidades. Da días de lluvia muy buenos y el resto, nada. Su opuesto, **Azucarillo** («¡que no es de azúcar!»), solo tiene ese efecto, sin nada más (Iván): mientras llueve se queda parado, con el chip «Lluvia» en «Tus taxis hoy», y vuelve en cuanto escampa. Resta un **−2,2 %** a un conductor B (medido con un 35 % de tormentas, 480 partidas): menos que los demás defectos, porque solo cuenta con lluvia.

«Limpieza» es el coste y el tiempo parado al limpiar un vómito (no cuenta si el conductor lleva la Bolsa para vómitos).

**Experiencia y niveles.** Cada carrera da 1 punto (un conductor hace unas 25–30 por jornada). Cada nivel acorta la espera un 1,5 % (antes un 2,5 %: pesaba más que la categoría); los niveles 4 y 8 abren un hueco más de objeto. **Al llegar al nivel 10** pierde un defecto o, si no tiene ninguno, gana una cualidad nueva.

| Nivel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Experiencia total | 0 | 20 | 48 | 87 | 142 | 219 | 326 | 477 | 688 | 983 |
| Huecos de objeto | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 3 | 3 | 3 |

El nivel 5 llega hacia la quinta jornada y el 10 hacia la 35 (cerca de una hora de juego por conductor).

**Topes que crecen** (Iván, 17-11-2026). Rasgos, nivel, objetos y mejoras se multiplican, pero el resultado no pasa de unos límites sobre el valor normal. Lo malo tiene siempre el mismo freno; lo bueno se abre con la categoría y el nivel: cada conductor tiene una apertura de 0 a 1 (la de su categoría, en la tabla de arriba, más 0,25 por subir del nivel 1 al 10). Con apertura 0 (un B de nivel 1) valen los topes de la primera columna; con 1 (un LEGENDARIO de nivel 10), el extremo; entre medias, a medio camino.

| Valor | Lo malo, como mucho | Lo bueno con apertura 0 | Lo bueno con apertura 1 |
| --- | --- | --- | --- |
| Espera entre carreras (sin contar las mejoras de búsqueda) | ×1,4 | ×0,6 | ×0,2 |
| Propinas (sin las mejoras, que van aparte desde el 02-12-2026: antes contaban y, con Propinas al máximo y la Tarjeta VIP, llenaban el tope y los objetos de propinas no hacían nada) | ×0,5 | ×2,5 | ×7 |
| Objetos devueltos | ×0,3 | ×2 | ×4 |
| Sin pagar, bajas, pinchazos, averías | ×2 | ×0,3 | ×0,05 |
| Limpieza de un vómito | ×1,5 | ×0,4 | ×0,15 |
| Lo que cobra con lluvia (Anfibio) | ×1 | ×3,1 | ×6 |

Por ejemplo, la espera de un B de nivel 10 puede bajar hasta ×0,46 y la de un S+ de nivel 10 hasta ×0,33. La ficha enseña el tope de cada stat («su tope ×0,46»).

Tres objetos no son un factor y no tienen tope: la **Cámara de seguridad** deja a cero los clientes sin pagar, la **Bolsa para vómitos** evita los vómitos y la **Rueda de repuesto** hace que un pinchazo no cueste ni pare.

**Reserva.** Hasta 5 conductores contratados sin turno. No trabajan, no ganan experiencia y no cuestan nada; conservan objetos y nivel.

**Reorganizar.** Solo entre jornadas, con el día cerrado: un conductor se arrastra, o se coge y se toca el destino (también desde su ficha), a otro turno, otra licencia o la reserva; si el sitio está ocupado, se intercambian. Baja, objetos y nivel van con él; la avería se queda en el coche.

**Despedir.** Cuesta un finiquito de 100 € + 60 € por nivel (160 € en el nivel 1, 700 € en el 10), pide confirmación y sale en el ticket. Sus objetos vuelven al almacén.

**Tú.** Tu turno es siempre a clic y no tiene rasgos ni nivel. Con la Oficina de gestión puedes dejar el volante y volver a un turno libre cuando quieras.

### 5.7 Objetos y almacén

- **Encontrarlos:** cada carrera de un conductor tiene un 0,9 % de dar un objeto (más según su categoría; hasta el 19-11-2026, un 1,2 %: un jugador de final de partida se quejó de que salían demasiados). Medido: con 1 conductor B sale uno cada ~5 jornadas (~7 por hora de juego); con 7 conductores, ~35 por hora; con 20 de categorías altas y Jornada larga 5, ~160 por hora (antes ~218). Tú no encuentras. Se sortea la categoría con los pesos de la tabla de arriba y, dentro de ella, el objeto. Sale un aviso con su retrato.
- **Almacén:** guarda 10 objetos sin equipar (hasta 100 con Taquillas). Si está lleno, lo encontrado espera en una **bandeja** hasta que vendes algo: nada se vende solo.
- **Equipar:** desde la ficha de cada conductor, en sus huecos, sin repetir objeto. Quitarlo lo devuelve al almacén.
- **Vender:** B 20 €, A 50 €, S 150 €, S+ 400 €, LEGENDARIO 1.200 € (Iván, 18-11-2026; antes, 40 / 120 / 400 / 1.200 / 4.000 €, y vender ganaba a equipar). Entra en la caja como «Venta de objetos».
- **Frase:** cada objeto tiene su chiste (Iván, 18-11-2026), que sale en su panel del Almacén.
- **Encontrar más y mejor:** algunos objetos y la cualidad Urraca suben la probabilidad de encontrar (con tope) o hacen que lo encontrado suba una categoría («suerte», como mucho un 40 %, más con la categoría y el nivel).
- **Combinar** (Iván, 18-11-2026; retocado el 19-11): objetos sin equipar de la misma categoría se cambian por uno al azar de la categoría siguiente: **3 B → 1 A, 4 A → 1 S, 4 S → 1 S+ y 5 S+ → 1 LEGENDARIO** (antes, 3 en todas; un LEGENDARIO sale de 240 B en vez de 81). Los LEGENDARIOS no se combinan. **Eliges cuáles gastas:** el panel lista los de esa categoría con «−» y «+» (empieza con el tocado, sus copias y los más repetidos) y «Combinar» se activa con justo los que pide. Deja hueco en el almacén, así que entra lo que esperaba en la bandeja. Con 20 conductores, combinándolo todo salen ~3 LEGENDARIOS por hora (antes ~8; cálculo a mano).

| Categoría | Objeto | Efecto | Frase |
| --- | --- | --- | --- |
| B | Mapa del Metro de 1998 | Ninguno (sirve para combinar) | No sale ni la línea 8. Lo guardas por si vuelve 1998. |
| B | Perrito del salpicadero | +8 % de propinas, −3 % de espera | Asiente a todo lo que dice el cliente. El cliente lo agradece. |
| B | Rosario del retrovisor | −40 % de clientes sin pagar, +6 % de propinas | Lo único que importa es la familia… y que el cliente pague. |
| B | Ambientador | +15 % de propinas | Pino del bosque. O eso dice la etiqueta. |
| B | Cojín lumbar | −25 % de bajas | Doce horas sentado. Tu espalda te lo agradece por escrito. |
| B | Termo de café | −3 % de espera de noche, −6 % de cansancio (23-11-2026; antes, −6 % de espera de noche) | A las cuatro de la mañana, el café es un derecho fundamental. |
| B | Gafas de sol | −6 % de espera de día | Para el sol de la Castellana. Y para no cruzar la mirada con el agente de movilidad. |
| B | Funda de asientos | −40 % de limpieza de un vómito | De cuadros escoceses. Nadie sabe por qué, pero todas son así. |
| B | Callejero de papel | −4 % de espera | Edición de 2003. Desde entonces solo han cambiado todas las calles. |
| A | GPS | −6 % de espera | «Gire a la derecha.» No hay derecha. Nunca hay derecha. |
| A | Manómetro de ruedas | −30 % de pinchazos | Dos coma dos bares. Ni uno más, ni uno menos. |
| A | Caramelos para clientes | +20 % de propinas | Los de café con leche son para los clientes. Los de fresa, no. |
| A | Espejo panorámico | −30 % de clientes sin pagar | Lo ve todo. A veces, demasiado. |
| A | Vitaminas | −30 % de bajas | Una al día. Dos si es lunes. |
| A | Alfombrillas de goma | −45 % de limpieza de un vómito | Manguera y listo. Ya lo has visto todo en esta vida. |
| A | Paquete de chicles de menta | +10 % de propinas, −5 % de espera de noche | Aliento fresco a las cuatro de la mañana. Los de atrás lo agradecen. |
| A | Linterna de bolsillo | +40 % de objetos encontrados | Lo que sale de debajo de los asientos, mejor no preguntarlo. |
| A | Datáfono portátil (S hasta el 02-12-2026) | −50 % de clientes sin pagar | «¿Aceptas tarjeta?» Siempre. Se acabaron las excusas. |
| A | Antifaz de avión (23-11-2026) | Descansos un 30 % más cortos | Lo sacó de un vuelo a Canarias en 2009. Funciona. |
| S | Rueda de repuesto | Un pinchazo no cuesta ni le para | La de verdad, no la de galleta. Ya te lo explicó tu cuñado. |
| S | Radio-escáner | −10 % de espera | Se entera de todo antes que la radio. Y antes que los vecinos. |
| S | Kit de herramientas | −50 % de averías, −40 % de pinchazos (02-12-2026; antes −35 % y −20 %) | Llave del 13, cinta americana y fe. |
| S | Cargador para clientes | +30 % de propinas, +20 % de objetos devueltos | Tiene todos los cables del mundo. Menos el tuyo. |
| S | Botiquín | −55 % de bajas (02-12-2026; antes −45 %) | Tiritas, ibuprofeno y una aspirina de 2009. |
| B | Pegatina «Aceptamos Bizum» | −30 % de clientes que se van sin pagar (Iván, 29-11-2026) | «No llevo efectivo.» No pasa nada, jefe. |
| B | Luces LED de colores en el techo | +10 % de propinas (29-11-2026) | El cliente de las cuatro de la mañana se cree que está en la discoteca. Y deja propina como en la discoteca. |
| B | Paquete de pañuelos | −25 % en limpiar un vómito (29-11-2026) | Para los mocos, para las lágrimas… y para lo otro. |
| S+ | Asiento con masaje | −25 % de cansancio, −30 % de descanso (29-11-2026) | El cliente no se quiere bajar. El conductor, tampoco. |
| L | Puré de J.A. | −15 % de espera, −35 % de cansancio: el mejor en las dos (29-11-2026) | La receta es secreta. El que la prueba, repite. |
| S | Spotify Premium | +25 % de propinas, −15 % de cansancio (Iván, 27-11-2026; 02-12-2026: antes +20 % y −12 %) | «¿Puedo poner una canción?» Claro. Una. Y luego otra. Y luego el disco entero. |
| S | Saco de 10 kg de colines | Solo, nada. Con Paconi o El Pelado, −40 % de cansancio (Iván, 26-11-2026; no se combina solo si los tienes) | Diez kilos. Por si acaso. Nadie sabe de qué caso. |
| S | Cámara de seguridad (A hasta el 02-12-2026) | Nadie se va sin pagar de su taxi, +10 % de propinas | Sonría. Y pague. |
| S | Calcetines de la suerte (sin lavar) | −13 % de espera, −15 % de propinas | No se lavan desde que empezaron a funcionar. No vamos a arriesgarnos ahora. |
| S | Bufanda mitad y mitad | +35 % de propinas, −4 % de espera de día | Media de cada equipo: nadie se baja enfadado del taxi. |
| S | Ventilador de pinza (23-11-2026) | −20 % de cansancio (02-12-2026; antes −15 %) | Aire en la cara: despierta más que la radio. |
| S+ | Bolsa para vómitos | Nadie vomita en su taxi | El conductor de noche la saca con reflejos de portero. |
| S+ | Navegador con tráfico en directo | −14 % de espera | Sabe dónde va a haber atasco antes de que exista. |
| S+ | Silla ergonómica | −50 % de bajas, −20 % de cansancio (23-11-2026; antes, −7 % de espera de noche) | Más cara que el coche. Bueno, casi. |
| S+ | Nevera con agua fría | +45 % de propinas, −30 % de limpieza de un vómito | Agua fría en agosto en Madrid: el único lujo de verdad. |
| S+ | Detector de baches | −50 % de pinchazos, −30 % de averías, −7 % de espera (02-12-2026) | Se sabe los baches de la M-30 por su nombre. |
| S+ | Gato de la suerte | +30 % de propinas, +20 % de objetos encontrados, 15 % de que lo encontrado sea de una categoría mejor | Mueve la patita todo el día. Algo hace. |
| S+ | Detector de metales | +30 % de objetos encontrados, 15 % de que lo encontrado sea de una categoría mejor | Pita con cada moneda, cada llave… y a veces con algo que vale la pena. |
| LEGENDARIO | Planta de Paconi | −10 % de espera, +30 % de propinas, −30 % de bajas | Nadie sabe de dónde salió. Nadie se atreve a regarla. |
| LEGENDARIO | Bocata de calamares infinito | −60 % de bajas, −12 % de espera | De la Plaza Mayor. Se acaba uno y aparece otro. |
| LEGENDARIO | Porción de pizza | −12 % de espera, −40 % de bajas, +30 % de propinas | De tu 24 horas de confianza. |
| LEGENDARIO | Bidón energético | −22 % de espera de noche, −20 % de bajas | Medio litro de algo verde. No preguntes. |
| LEGENDARIO | Café con porras de las 6 de la mañana (23-11-2026) | Descansos de 10 minutos, −20 % de cansancio | Si lo mojas en el café, cuenta como desayuno y como siesta. |

**Ya no hay consumibles** (Iván, 18-11-2026): las ruedas de repuesto, las bolsas de papel y la Cámara de seguridad eran mejoras de toda la flota que anulaban otros objetos. Ahora son objetos de un conductor. Las partidas guardadas recuperan lo que pagaron y reciben el objeto.

### 5.8 Eventos

Van a la caja y salen como incidencias en el ticket. Hasta el 17-11-2026, sin mejoras, su efecto neto quedaba cerca de cero (salvo los vómitos, un coste a propósito). Desde el 18-11 (Iván: «a penas me pasa nunca») pinchazos, bajas, averías y clientes sin pagar pasan más: con 5 conductores B los eventos restan un 18 % frente a no tenerlos (antes, un 8 %). Cada conductor pincha una vez cada unas 19 jornadas y se pone de baja una vez cada unas 60. Lo que se pierde se recupera con objetos.

| Evento | Cuándo | Probabilidad | Efecto |
| --- | --- | --- | --- |
| Propina | Por carrera (también las tuyas) | 15 % | 5 a 25 % del importe |
| Sin pagar | Por carrera | 5 % (Iván, 02-12-2026; antes 2 %, y los objetos que los evitan no valían nada) | Se pierde el importe; en un taxi con conductor, solo tu parte, porque él tampoco cobra (con la Cámara de seguridad, nada) |
| Objeto devuelto | Por carrera | 1 % | Recompensa de 5 € (paraguas) a 300 € (maletín) |
| Vómito | Por carrera | 0,08 % de día, 1 % de noche, 3 % en Ocio nocturno | Limpieza de 50 a 90 € y una hora parado (con la Bolsa para vómitos, nada) |
| Pinchazo | Al empezar un turno | 4 % | Neumático de 120 € y parado el resto del turno (con la Rueda de repuesto, nada) |
| Baja | Al empezar un turno de conductor | 2 % | De 1 a 5 jornadas sin trabajar |
| Avería | Al empezar un turno (también el tuyo desde el 19-11-2026), con 2 coches o más y sin dejar la flota parada | 1 % (Iván, 02-12-2026; antes 0,3 %, casi no se notaban), 1,5 % desde 50.000 km, 2 % desde 100.000, 3 % desde 150.000 y 4 % desde 200.000 (su tope por km; los defectos del conductor pueden subirla más). Medido: 1 avería cada ~45 jornadas por coche (antes, cada ~120) y un 7–8 % menos de neto al principio y a mitad de partida | De 3 a 8 jornadas en el taller y 150 a 400 € |
| Pesetas que te vigila (Incógnito al volante) | Al empezar cada turno tuyo de incógnito | 5 % | No te multa de golpe: te mira durante 3 horas de juego (~12 s reales; ~20 s con la Jornada larga al máximo). El taxímetro se enmarca en amarillo, el piloto dice «OJO» con un ojo y hay cuenta atrás («No cargues · 12 s») y un silbido. Si **empiezas** una carrera mientras mira (pasado 1 s de cortesía), 2.000 € de multa y se acaba tu turno; lo que ya llevabas no cuenta. Si esperas, «El pesetas se ha ido: ya puedes cargar» |
| Pesetas (modo incógnito) | Al empezar cada turno de un conductor que sale de incógnito en su libranza | 2 % (Iván: «no te suelen pillar, cada uno va a lo suyo») | «Un pesetas ha pillado cargando a Ana fuera de sus días de trabajo: te han puesto una multa de 2.000 €». Multa de 2.000 € y parado el resto del turno. |
| Avería definitiva | Al empezar un turno (también el tuyo), desde los 130.000 km del coche | Sube con el cuadrado de los km: 0 % a 130.000, ~0,75 % a 180.000 y 3 % desde 230.000 | El coche va al desguace (te dan 50 € de chatarra) y la licencia se queda sin coche hasta que compres otro. Nunca deja la flota sin coche en marcha si no te llega para otro |
| Lluvia | Una vez por jornada | 25 % | Chubasco (65 %, de 30 min a 1 h) o tormenta (35 %, de 3 a 5 h), con el doble de demanda |
| Objeto encontrado | Por carrera de conductor | 0,9 % | Un objeto para el almacén (ver 5.7) |

### 5.9 Mejoras

Cinco ramas, y cada una es una cadena (Iván, 18-11-2026): solo la primera no pide nada y cada mejora pide la anterior (basta su nivel 1), con el precio subiendo a lo largo de la rama. Hasta el 18-11 había ramas con dos o tres mejoras sin requisito.

**Con una sola licencia, solo la primera mejora de cada rama** (Iván, 25-11-2026): el resto se abre con la 2.ª licencia (su hoja lo dice: «Se abre con tu 2.ª licencia»). Así se guía al jugador a crecer antes de gastar en mejoras: quien compraba mejoras «por probar» (el perfil Equilibrado del bot) no llegaba a la 2.ª licencia hasta el minuto 142; ahora llega en el 80 y a los 150 min deja 592 € por jornada en vez de 379 (el Gestor, 433 en vez de 316). Los que crecen primero no cambian.

**No todas valen lo mismo, a propósito** (Iván, 19-11-2026): elegir bien qué comprar es parte del juego. Medido con un bot (4 conductores B, cada mejora sobre las anteriores de su rama, 240 partidas), la mayoría se paga en 30–200 jornadas; la Jornada larga, en 10–17; algunas, en más de 300. La **Acreditación de Barajas** hace perder dinero mientras los conductores eligen zona al azar (se quedan en su cola de 1–2 horas) y se queda así a propósito: las decisiones tienen consecuencias; lo arreglan los Turnos coordinados o el Curso de zonas. El 19-11 bajaron un 10 % de precio, para pagarse un 10 % antes, el Mecánico propio, la Mampara y la App de pedidos; la Parada junto a las salas de fiesta, además, pasó de +15 % a +30 % de demanda en Ocio.

**Clientes**

| Mejora | Precio | Efecto |
| --- | --- | --- |
| Callejero al día | 400 € | −10 % de tiempo buscando cliente |
| Taxi impecable | 600 € | +5 % de demanda en todas las zonas |
| Publicidad en el taxi (5 niveles) | 900 / 1.800 / 3.200 / 5.000 / 7.500 € | Al cerrar la caja, 0,25 / 0,50 / 0,80 / 1,20 / 1,60 € por cada carrera del día de toda la flota |
| Propinas (5 niveles) | 1.350 / 1.980 / 2.700 / 3.600 / 4.500 € | De +3 a +15 puntos de probabilidad y propinas de un 15 a un 80 % mayores |
| Pago con tarjeta | 1.500 € | +15 % de demanda (Iván, 23-11-2026; antes +10 %, se pagaba en 80–150 jornadas) |
| Clientes de siempre | 2.000 € | +8 % de demanda |

**Ciudad y radio**

| Mejora | Precio | Efecto |
| --- | --- | --- |
| Enchufe en los hoteles | 900 € (1.200 hasta el 14-12-2026) | En el Centro, −25 % de tiempo buscando: los conserjes de los hoteles te llaman |
| Emisora de radio-taxi | 1.400 € (1.800 hasta el 14-12-2026) | −30 % de tiempo buscando; cuota de 3 € por coche y día |
| Parada en Atocha y Chamartín | 1.900 € (2.200 hasta el 14-12-2026) | Abre Estaciones |
| Acreditación de Barajas | 2.300 € (2.600 hasta el 14-12-2026) | Abre el Aeropuerto |
| Parada junto a las salas de fiesta | 2.600 € | En Ocio: la mitad de tiempo buscando y +30 % de demanda (19-11-2026: antes 3.000 € y +15 %; 2.700 € hasta el 14-12-2026). Brilla con el Curso de zonas (se paga en ~210 jornadas con 4 conductores); sin él casi nadie va a Ocio y apenas rinde |
| Turnos coordinados en Barajas | 3.500 € | La cola del aeropuerto, a la mitad (30–60 min) |
| App de pedidos | 4.050 € | Otro −30 % de tiempo buscando |

**Vehículo**

| Mejora | Precio | Efecto |
| --- | --- | --- |
| Deflectores de viento | 350 € | −15 % de bajas: los conductores ventilan sin corrientes |
| Curso de conducción eficiente | 800 € | −10 % de combustible |
| Neumáticos de bajo consumo | 900 € | −8 % de combustible |
| Neumáticos de alta gama (19-11-2026) | 1.300 € | −35 % de pinchazos en toda la flota, también tu turno (medido: se paga en unas 150 jornadas con 4 conductores, como sus vecinas) |
| Mampara y asientos de cuero | 1.620 € | +6 % de demanda en todas las zonas: más clientes eligen tus taxis |
| Flota híbrida | 4.000 € | −35 % de combustible |
| Depósito de GLP | 4.800 € | −30 % de combustible en toda la flota (Iván, 20-11-2026: la última de la rama Vehículo). Se suma a las anteriores; con 8 licencias e híbridos ahorra ~53 € por jornada y se paga en ~90 (estimado) |
| Climatizador bizona | 5.500 € | Cansancio (23-11-2026): toda la flota, tú incluido, se cansa un 25 % menos (Iván, 23-11-2026; antes −15 %, se pagaba en ~210 jornadas). La última de la rama Vehículo |

**Taller y seguros**

| Mejora | Precio | Efecto |
| --- | --- | --- |
| Mecánico propio (5 niveles) | 270 / 470 / 675 / 945 / 1.215 € | Averías de un 15 a un 65 % más cortas y de un 15 a un 60 % más baratas |
| Curso de seguridad vial | 675 € | −25 % de seguro |
| Póliza de flota | 900 € | Otro −20 % de seguro |
| Grúa propia | 1.200 € | Un pinchazo sin rueda de repuesto para solo una hora (no el resto del turno) y el neumático cuesta la mitad |
| Leasing de coches | 2.500 € | Cada coche cuesta un 30 % menos (el 2.º, 1.050 € en vez de 1.500 €) |
| Gestoría propia | 3.000 / 4.500 / 7.000 € | Idea 18 (Iván, 22-11-2026): la última de la rama; además del Leasing, pide tener la SL montada. La tasa diaria de la SL, un 30 / 60 / 90 % más barata (7 / 4 / 1 € por conductor). Con 11 conductores, el nivel 1 ahorra 33 € por jornada (se paga en unas 90 jornadas, ~2,5 h). El bot no llega a comprarla en 200 minutos (se queda antes en la rama). Lo ahorrado sale en su hoja (idea 16) |

**Conductores y jornada**

| Mejora | Precio | Efecto |
| --- | --- | --- |
| Sacudir esterillas (5 niveles) | 400 / 640 / 880 / 1.200 / 1.600 € (450 / 720 / 990 / 1.350 / 1.800 hasta el 14-12-2026) | Cada conductor encuentra, al acabar su turno, 0,50–2 / 1,50–3,50 / 2,50–5,50 / 3,50–8 / 5–13 € (antes, del nivel 2 al 5: 1–3 / 1,50–4,50 / 2–6 / 3–8 €; Iván, 14-12-2026) |
| Jornada larga (5 niveles) | 500 / 700 / 1.000 / 1.400 / 1.900 € | El día dura 10, 20, 30, 45 y 60 s más |
| Taquillas (6 niveles) | 600 / 1.800 / 4.500 / 15.000 / 40.000 / 100.000 € | Almacén de 20, 30, 40, 60, 80 y 100 objetos (los tres últimos, desde el 29-11-2026) |
| Máquina de café en la cochera (2 niveles) | 2.200 / 3.300 € | Cansancio (23-11-2026): descansos un 22 % y luego un 38 % más cortos (unos 23 y 18,5 min; Iván subió 5 puntos cada nivel el mismo día, antes 25 y 20 min) para toda la flota, tú incluido. Va entre las Taquillas y RRHH (al final de la rama costaría más de 25.000 €), así que RRHH la pide antes |
| Departamento de RRHH (5 niveles) | 2.500 / 3.500 / 6.000 / 10.000 / 15.000 € | Candidatos de mejor categoría: los B bajan del 65 % al 55, 45, 35, 25 y 15 %; los LEGENDARIOS suben del 0,5 % al 1, 2, 3, 5 y 8 %. Al comprar un nivel salen candidatos nuevos |
| Curso gestión de zonas | 3.500 € | Los conductores van cada hora a la zona que más deja. Desde el 02-12-2026 va justo antes de la Oficina (antes, tras las Taquillas y a 2.000 €) |
| Oficina de gestión | 4.000 € | Puedes dejar el volante y solo gestionar, y tus conductores se quedan el 45 % en vez del 50 % |
| Modo incógnito | 15.000 € | Tus conductores de nivel 10 trabajan también los días que libra su licencia (tú no). Riesgo: un «pesetas» (otro taxista) puede pillarlos cargando (ver 5.8). Medido con 5 licencias y 10 conductores de nivel 10: un +27 % de neto; se paga en ~35 jornadas |
| Cazatalentos | 25.000 € | Idea 11 (Iván, 22-11-2026): la última de la rama, de final de partida. En la hoja de candidatos sale «Buscar otros candidatos · 1.000 €», que trae tres nuevos al momento. Cada búsqueda del mismo día cuesta el doble (1.000 → 2.000 → 4.000 €…) y al cerrar la caja vuelve a 1.000 €, para que no se pueda rebuscar sin límite hasta sacar un LEGENDARIO. Lo que se paga no va al ticket (como contratar). Icono: una lupa con una persona dentro |

**Diez mejoras por rama** (Iván, 29-11-2026): se añadieron catorce, todas al final de su rama y caras, para la partida avanzada (el principio de la partida no cambia: medido con el bot).

| Rama | Mejora | Precio | Qué hace |
| --- | --- | --- | --- |
| Clientes | Reseñas de cinco estrellas | 10.000 € | +5 % de demanda |
| Clientes | Contrato con empresas | 25.000 € | +12 % de demanda, −15 % de búsqueda |
| Clientes | Bodas y eventos | 35.000 € | Propinas un 60 % más grandes |
| Clientes | Tarjeta de cliente VIP | 75.000 € | +10 puntos de probabilidad de propina, +10 % de demanda |
| Ciudad y radio | Acuerdo con hospitales | 12.000 € | −25 % de búsqueda |
| Ciudad y radio | Parada en IFEMA | 35.000 € | +15 % de demanda |
| Ciudad y radio | Radio-taxi 24 horas | 55.000 € (03-12-2026; antes 65.000) | −35 % de búsqueda |
| Vehículo | Asientos ergonómicos en toda la flota | 25.000 € (03-12-2026; antes 60.000 y después del Diagnóstico) | −30 % de cansancio y de bajas. Ahora va justo tras el Climatizador |
| Vehículo | Un contrato diferente | 70.000 € | Desde el 03-12-2026 (Iván), la última de la rama, en vez del Diagnóstico por ordenador (20.000 €, −15 % de combustible y averías un 20 % más baratas; de las más flojas). Al cerrar la caja, 0,10 € por cada km que han hecho tus conductores ese día (con cliente o sin él; El Pelado también, además de su plus), en la línea «Contrato por kilómetro» del ticket. Medido: se paga en ~12 h con 4 licencias y en ~5 h con 10. A quien tenía el Diagnóstico se le devuelven los 20.000 € |
| Taller y seguros | Reunión de los lunes | 12.000 € | Cada carrera de tus conductores te da el doble de experiencia (a tu personaje: 2 puntos en vez de 1). Desde el 03-12-2026 (Iván) sustituye al Seguro a todo riesgo (7.500 €, seguro a mitad de precio), que apenas se notaba; quien lo tenía, la tiene |
| Taller y seguros | Taller de chapa y pintura | 15.000 € | Averías un 60 % más baratas y un 60 % más cortas |
| Taller y seguros | Concesionario de confianza | 35.000 € | Coches un 25 % más baratos |
| Taller y seguros | Asesoría laboral | 50.000 € | Despedir sale gratis |
| Conductores y jornada | Academia de taxistas | 80.000 € | Los conductores ganan un 50 % más de experiencia |

**Reequilibrio** (Iván, 02-12-2026, tras medirlas con `tests/mejoras.js`, docs/analisis-mejoras.md): las de la tabla tardaban demasiado en pagarse o apenas se notaban, así que se subieron sus efectos y bajaron algunos precios (los de arriba son los nuevos). Antes: Empresas +6 % y −10 %; Bodas +30 %; VIP +5 puntos y +4 %; Hospitales −15 %; IFEMA +8 %; Radio-taxi −20 %; Diagnóstico −20 % averías y −15 % pinchazos; Asientos −15 %; Seguro 10.000 € y −30 %; Chapa 25.000 € y −30 %; Concesionario 50.000 € y −15 %; Asesoría 80.000 € y finiquitos a mitad; Academia 150.000 € y +25 %.

**La mejora final: «El viejo taxista vuelve»** (Iván, 29-11-2026). Debajo de las cinco ramas, unida a todas, con borde dorado y la cara de Don Ramón (en gris mientras está bloqueada). **500.000 €** (Iván, 02-12-2026; antes 1.000.000 €) y solo se puede comprar con **todas las demás mejoras al máximo**. Trae a **Don Ramón**, el taxista de la introducción que te vendió su licencia y su Corolla, como conductor ÚNICO **gratis** (sale el primero entre los candidatos y queda en tu agenda). Rinde como un LEGENDARIO, sin topes, con **cuarenta años de oficio** (−30 % de espera, +50 % de propinas, la mitad de bajas y nadie se le va sin pagar), y **enseña el oficio**: mientras tiene turno, los demás conductores esperan un 12 % menos y ganan un 25 % más de experiencia. Se pone malo en el 3 % de sus turnos (una jornada). Medido con el bot (docs/analisis-unicos.md): +90–115 € por jornada frente a un B, entre Paconi con su planta y El Pelado a doble turno (antes, con solo el −5 % a los demás, +18–47: menos que un LEGENDARIO). Su llegada se celebra en el grupo de la flota y tiene sus conversaciones (el atajo por Embajadores, la noche que te subió con la caja de cartón, y una con Paconi). En la mejora, su cara recortada de la segunda escena de la introducción (`imagenMejora`); en su ficha, un retrato como el de los demás ÚNICOS (`imagen`, `unico-maestro-retrato.webp`).

---

### 5.10 Historia y personajes guía (Iván, 25-11-2026; en construcción)

Tres fases: introducción, conductores ÚNICOS y eventos de clientes con tres decisiones. Mezcla de experiencias reales de Iván y otras inventadas; las ilustraciones las hace Iván con IA a partir de un prompt que describe cada escena (estilo: ilustración plana editorial con textura de grano, paleta limitada de rojos cálidos, verdes azulados, crema y marrón).

- **Introducción** (fase 1, hecha): al empezar la primera partida, tres escenas a pantalla completa (ilustración arriba, texto abajo, «Siguiente ›», «Saltar» y «Empezar»). El reloj no corre hasta cerrarla. Solo sale una vez: ni al empezar de cero ni en las partidas que ya estaban empezadas. Historia: tu jefe te despide por bajo rendimiento («Viernes, 18:00»); esa noche, el taxista que te lleva a casa se jubila y vende su licencia y su Corolla («Esa misma noche»); y el lunes a las 7:00 empiezas con un Corolla de 90.000 km, una licencia y 50 € («Esta vez el jefe eres tú»). Las tres ilustraciones son de Iván, hechas con IA (`imagenes/`, con el protagonista y el estilo de referencia en su LEEME); sin una, se ve un fondo azul provisional.
- **Conductores ÚNICOS** (fase 2, en marcha): un rango por encima de LEGENDARIO; cada uno, un personaje con mote, retrato propio hecho con IA, habilidades y debilidades fijas (sin rasgos al azar), sinergias, y **sin topes** de estadísticas; de base rinden como un LEGENDARIO. Solo uno de cada en la flota; llegan a través de los eventos de clientes (para probar, desde la consola: `Libre.forzarUnico('paconi')`) y salen el primero entre los candidatos; si no lo contratas, puede volver con otro evento; al empezar de cero vuelven a aparecer.
  - **En pantalla:** insignia «Ú» (ÚNICO) granate y su retrato con marco granate en candidatos, ficha, comparar, Conductores y «Tus taxis hoy». En la ficha y en los candidatos, en lugar de rasgos: su descripción, sus habilidades y debilidades y si la sinergia está activa o qué le falta (desde el 26-11-2026 sin frase: Iván; sus frases salen en sus avisos y en el grupo de la flota).
  - **#01 Paconi.** Venezolano de origen español, 67 años. Habilidades: **+5 % por cada Francisco o Paco** con turno en tu flota (hasta +15 %, en sus carreras); con la **Planta de Paconi** equipada, +20 % de propinas, −20 % de espera y −20 % de cansancio, además de lo que ya da la planta; **«Ajuste de periodos anteriores»**: al cerrar la caja, un 12–18 % más de lo que facturó (antes 8–12 %; Iván, 25-11-2026, tras medirlo) (línea propia en el ticket; desde el 26-11-2026 cuenta además como facturado suyo en las estadísticas, como el plus por km de El Pelado). Debilidades: **solo trabaja de día**; se pone malo en el **7 %** de sus turnos (bajas de 1–2 jornadas, con una de sus frases); **nunca trabaja de incógnito**; **no comparte coche con «El Pelado»** (#02). Frases: «¡No jodah, hermano!», «Es una trampa, muchachos», «El freno está esponjoso, ¿lo notaron?», «Engañoso», «Como dirían los yankees, hermano: Sssssshit happens!», «El coche está bailongo, muchachos», «Ya sabes, hermano, tuve que parar porque salía líquido».
  - **#02 El Pelado.** Una bestia de origen argentino que trabaja para dar de comer a sus siete hijos; una vez se le intentaron ir sin pagar unos dominicanos y acabaron en pelotas; le encanta hacer kilómetros. Habilidades: **doble turno** (si va solo en su coche, con el otro turno de su licencia vacío, hace el día y la noche del tirón; la energía se le llena al cambiar de turno, como a cualquiera; si contratas a alguien para ese turno, deja de doblar); **plus de 0,20 € por km** de su jornada, al cerrar la caja (línea «Plus de kilómetros»; cuenta también los km de más); **nadie se le va sin pagar** (el que lo intenta, paga: solo sale un aviso con una frase); con los **Chicles de menta** equipados, **+20 %** en lo que cobra por carrera; **nunca se pone malo**. Debilidades: **gasta un 15 % más de combustible** (va rápido); **hace un 25 % más de km**: al cerrar la caja se suman en vacío, con su combustible, porque vuelve de vacío de los viajes largos y usa el coche para lo suyo (el cliente no los paga); **+10 % de pinchazos**; **nunca de incógnito**; **no comparte coche con Paconi**. Medido con el bot (docs/analisis-unicos.md): a doble turno deja unos +200 € por jornada (+265 con chicles), muy por encima de cualquier otro; Iván lo deja así a propósito (25-11-2026): es difícil de conseguir. Frases: «Che, acá no se baja nadie sin pagar», «Siete pibes en casa, hermano: hay que laburar», «Un kilometrito más no le hace mal a nadie», «Mucha lechuga suelta, jefe», «¿Dominicanos? Se fueron en calzoncillos, nada más te digo». Con el **Saco de 10 kg de colines**, −40 % de cansancio (también Paconi).
  - **#03 Daniela** (Iván, 26-11-2026). Seis años y las cosas muy claras; su padre, Daniel, es su representante; su madre, Sonia; su hermano, Álvaro, de un año. Le tiene manía a Paconi. **No conduce:** ocupa el turno de día de una licencia y ese coche se queda parado de día (en «Tus taxis hoy», chip morado **«Dirigiendo»**); dirige toda la jornada mientras tiene turno. Habilidades: **Segunda jefa**, −20 % de espera a los demás conductores (a ti no; −15 % hasta el 13-12-2026); **Las cuentas claras**, los conductores se quedan **7 puntos menos** de cada carrera (50 % → 43 %; 6 hasta el 13-12-2026); **Aquí no se escaquea nadie**, −30 % de bajas en la flota; **«¡Paconi, a trabajar!»**, con Paconi en la flota, Paconi se pone malo la mitad (hasta el 13-12-2026 también le bajaba a la mitad su ajuste de periodos anteriores; Iván lo quitó); sin topes. Debilidades: no conduce; solo de día; **paga y chuches**, 25 € al cerrar cada jornada en que tiene turno (línea propia en el ticket), y nada si lleva equipados los **Caramelos para clientes** (Iván, 13-12-2026: ni los 25 € ni la subida que le des en el grupo); el **8 %** de las jornadas cuida de Álvaro («Hoy no puedo, cuido de Álvaro») y ese día no dirige; nunca de incógnito. Llega con el evento «De Parla a Almería», solo con la SL montada. Medido con el bot (docs/analisis-unicos.md): con −6 % y 3 puntos (la propuesta) dejaba menos que un B en su hueco (el turno parado pesaba más); Iván (26-11-2026) los sube a −15 % y 6 puntos: con 6 licencias se acerca a un LEGENDARIO y con más lo pasa. El 13-12-2026 (Iván: floja para ser ÚNICA), −20 % y 7 puntos y los caramelos: frente a un B, con 6 licencias +90 / +100 € por jornada (pronto / tarde; antes +70 / +63) y +115 / +125 con caramelos, a la altura de Don Ramón; con 3 licencias sigue por debajo de un B (−10 / −31; con caramelos +15 / −6). Frases: «¡Paconi, a trabajar!», «Aquí no se escaquea nadie», «Las cuentas claras y el chocolate espeso», «Mi papá dice que soy dura negociando», «¿Esto es una flota o una guardería?».
- **Eventos de clientes** (fase 3, hecha el 25-11-2026; detalle en docs/eventos-clientes.md): uno cada **5–8 jornadas**, en un momento al azar entre las 8:00 y las 6:00 en que alguien trabaje; **el reloj se para** hasta que decides. Le pasa a ti (si conduces y estás en tu turno) o a uno de tus conductores con turno, al azar; si es a un conductor, **decides tú por él**. Pantalla completa como la introducción: su ilustración (todas parten de una base, el interior del Corolla visto desde el salpicadero), a quién le pasa, el texto y **tres opciones** (dos en algunos); al elegir, el resultado (fijo o con azar, según el evento) y «Seguir». Lo que se puede ganar o perder: dinero (línea «Eventos de clientes» del ticket; entra entero, sin el porcentaje del conductor), tiempo parado («Con un cliente»), experiencia (la tuya o, a un conductor, la cuarta parte), un objeto o un ÚNICO. Primero salen los que no has visto; luego se repiten (nunca el mismo dos veces seguidas). Algunos son solo de día o de noche. Son veintisiete (doce más del 28-11-2026, seis de ellos con un objeto de conductor como premio: el perro, la Nochevieja, el abuelo perdido, el ejecutivo de Atocha, la pedida de mano, el influencer, el turista con dólares, la despedida de soltera, el clon de tu taxi, el cliente dormido, el inspector y el concierto del Bernabéu, ya con sus ilustraciones). Los quince de antes: los tres de los ÚNICOS (el de Daniela, «De Parla a Almería», 700 € y seis horas fuera, solo con la SL), siete anécdotas del 25-11-2026 y cinco más del 26-11-2026: «La novia a la fuga», «El turista de Barajas» (dos opciones), «¡Que viene!» (dos opciones, a cualquier hora), «El maletín» y «Noche de final» (dos opciones), ya con sus ilustraciones.
  - **Nueve eventos:** los dos que traen a los ÚNICOS (Paconi, del 12 de Octubre a Pinto, 33 €; El Pelado, de Alcorcón a La Montaña de Aranjuez, 82 €) y siete anécdotas reales de Iván: las tres de la cena de empresa, Rivas por 20 €, el control en Boadilla, Little Nico, Lit, el ruso y sus dos rubias y cinco en un coche de cuatro. Las personas reales van con mote (Little Nico, Lit).
  - **ÚNICOS:** «Tengo la flota llena» (no entra; su evento puede volver a salir), «Toma mi número» (queda en tu **agenda**: siempre entre los candidatos, aunque se sorteen otros, hasta que lo contrates) o «Vente a trabajar conmigo» (además, **gratis si lo contratas antes del cierre**; Iván, 26-11-2026; antes, a mitad de precio y El Pelado dejaba unos chicles). Su evento no sale si ya lo tienes en la flota o en la agenda. Al empezar de cero, la agenda se vacía y vuelven a salir.

## 6. Progresión a largo plazo

El juego completo tiene cinco etapas; cada una añade un tipo de vehículo y una mecánica nueva, sin quitar las anteriores. **Hoy solo existen las etapas 1 y 2.**

| Etapa | Qué gestionas | Mecánica nueva |
| --- | --- | --- |
| 1. Autónomo | Un taxi que conduces tú | Elegir zona y horario; primer conductor para el segundo turno |
| 2. Flota de Madrid | Varias licencias y conductores | Zonas, aeropuerto y estaciones, conductores con categorías, objetos |
| 3. Empresa de movilidad | VTC, furgonetas, autobuses | Gerentes que automatizan, contratos con hoteles y empresas |
| 4. Operador nacional | Autocares, trenes, logística | Varias ciudades y rutas entre ellas |
| 5. Imperio mundial | Aerolíneas y navieras | Rutas entre continentes |

**VTC:** aparecerán en la etapa 3 como rival que resta demanda en algunas zonas, antes de que el jugador pueda tener las suyas.

**Prestigio:** a partir de la etapa 3, vender la empresa y empezar en otra ciudad con una ventaja permanente (por ejemplo, reputación que aumenta la demanda).

**Tu personaje y el prestigio de hoy** (Iván, 24-11-2026; idea 12, en construcción por pasos). Entra en el alcance por decisión de Iván, antes de la etapa 3 y dentro de Madrid:

- **Experiencia y nivel** (paso 1, hecho): tu personaje gana **5 puntos por cada carrera tuya** (4 hasta el 03-12-2026; Iván), **1 por cada carrera de tus conductores** y **25 por cada objeto LEGENDARIO vendido** (1 hasta el 26-11-2026; Iván). El nivel N pide en total 1.000 × (1,6^N − 1) / 0,6 puntos: 1.000, 2.600, 5.160, 9.256… Medido con el bot (2 partidas, perfil equilibrado, que reacciona en 0,7 s): unos 1.900 puntos a los 30 min, 7.500 a las 2 h, 19.000 a las 4 h y 106.000 a las 8 h (las carreras de la flota mandan a partir de las 4 h; los legendarios vendidos son 1 o 2 en 8 h). Con esta curva, nivel 3 hacia la 1 h 20 min y nivel 9 hacia las 8 h. Al subir de nivel sale un aviso.
- **Hoja del personaje** (paso 2, hecho): botón con tu silueta y tu nivel, junto al engranaje; la hoja enseña el nivel, la barra de experiencia (lo que llevas del nivel, lo que pide y lo que falta) y de dónde sale.
- **Mejoras del personaje** (paso 3, hecho): no cuestan euros sino puntos de prestigio; entre todas, **140 puntos** (Iván, 14-12-2026: todo en **5 reinicios** llegando al nivel 7, 5 × 28; antes 319, y 300 hasta el 13-12-2026; costes ×3 desde que el nivel N da N puntos; ver «Empezar de cero»). En la hoja del personaje, por grupos, con lo que tienes, lo siguiente y su coste (de momento solo se miran: se consiguen al reiniciar).

| Mejora | Puntos por nivel | Efecto | Pide |
| --- | --- | --- | --- |
| Racha | 4 | La racha (+1 % por carrera encadenada, hasta +10 %) | — |
| Racha larga (3 niveles) | 3 / 5 / 8 | Desde el 03-12-2026 (Iván), el paso y el tope de la racha: hasta 13, 16 y 20 carreras seguidas, y desde la segunda cada una suma un 1,5, 2 y 2,5 % (hasta +19, +31 y +48,5 %). Antes, solo el tope: +15, +20 y +25 % | Racha, y Fondo físico I, II y III (cada nivel, uno más) |
| Reflejos de taxista (2) | 4 / 7 | 0,15 y 0,3 s más para encadenar | Racha y Fondo físico |
| Incógnito al volante | 3 | Conducir en tu libranza, con el riesgo del pesetas (antes, 400 € en el árbol; quien la compró la conserva) | — |
| Fondo físico (5) | 3 / 5 / 8 / 11 / 12 | Te cansas un 15, 30, 50 y 75 % menos; en el V, **Incansable**: nunca descansas | — |
| Callejero de memoria (2) | 4 / 7 | Tu espera, un 10 y un 20 % más corta | — |
| Ahorros (3) | 1 / 4 / 7 | Cada partida empieza con 3.000, 6.000 y 9.000 € más (Iván, 02-12-2026; antes 1.000, 3.000 y 6.000) | — |
| Coche a estrenar | 1 | Tu primer coche, a 0 km | — |
| Agenda de contactos | 5 | Tus candidatos son **siempre** de categoría A o mejor, nunca B (Iván, 02-12-2026; antes, solo los primeros de cada partida). Sin RRHH: A 71 %, S 21 %, S+ 6 %, LEGENDARIO 1 %. Con RRHH, sus pesos sin los B (en su nivel 5: A 39 %, S 32 %, S+ 20 %, LEGENDARIO 9 %); la hoja de RRHH lo enseña | — |
| Veterano (2) | 5 / 8 | Un 25 y un 50 % más de experiencia | — |
| Tesla Model 3 | 7 | Desbloquea la gama (idea 23; aún sin coche) | — |
| Mercedes Clase S | 10 | Desbloquea la gama más alta (aún sin coche) | Tesla |
| Tarifa de la casa (3) | 1 / 3 / 4 | Cobras un 10, 25 y 50 % más en tus carreras (y con ello en tus propinas); la flota, igual (Iván, 13-12-2026) | — |

Costes del 14-12-2026 (Iván: que todo cueste 5 reinicios): los de antes × 0,44, redondeados (Fondo físico V y Mercedes, un punto menos, para que sumen 140). Antes: Racha 9; Racha larga 6 / 12 / 18; Reflejos 9 / 15; Incógnito 6; Fondo físico 6 / 12 / 18 / 24 / 30; Callejero 9 / 15; Tarifa de la casa 3 / 6 / 10; Ahorros 3 / 9 / 15; Coche a estrenar 3; Agenda 12; Veterano 12 / 18; Tesla 15; Mercedes 24. Medido con `tests/prestigio.js` (4 partidas): llegando al nivel 7, **5 reinicios y unas 22 h** para tenerlo todo (antes 12 y ~49,5 h); en el nivel 5, 10 reinicios y ~20 h; en el nivel 9, 4 y ~26,5 h.

- **Tus cualidades** (Iván, 13-12-2026): cada vez que empiezas de cero, después de las mejoras, eliges **una cualidad** entre **3 al azar** de las de los conductores que aún no tienes, o «Quedarme como estoy». Como mucho **3**; con 3, la nueva entra por una que eliges. No salen De hierro (tú no te pones de baja) ni Urraca (tú no encuentras objetos); Búho y Madrugador sí, aunque solo valen en su turno. Valen en tu turno lo mismo que en un conductor B, con sus topes (Simpático + Honrado + Pulcro dejan las propinas en ×2,5), y se describen hablándote a ti. Se ven en la hoja del personaje («Tus cualidades 2/3»). Las 3 que te ofrece un reinicio se sortean al abrirlo y no cambian aunque cierres la hoja. Medido con un bot que solo juega tu turno (300 partidas de 30 jornadas), sobre lo que cobras: Siesta exprés +11 %, Ojo avizor +6 %, Incansable y Cuidadoso +4,5 %, Madrugador +3,6 %, Anfibio y Conoce la ciudad +3,2 %, Honrado +2,4 %, Simpático +1,7 %, Pulcro +1 %; con Fondo físico V, Incansable y Siesta exprés ya no hacen nada (no descansas). La Tarifa de la casa da lo que dice (+10, +26 y +51 %). Con el bot del prestigio (nivel 7, costes de prueba 9 / 18 / 30): las cualidades ahorran ~1 h de las ~48 h para tenerlo todo; la Tarifa de la casa no acorta los reinicios (la experiencia sale de las carreras), pero se llega a reiniciar con 11–12 licencias en vez de 8.

- **Empezar de cero** (paso 4, hecho): el nivel N da **N puntos de prestigio**, así que una partida que llega al nivel N junta 1 + 2 + … + N (nivel 3: 6; 5: 15; 7: 28; 9: 45). Primero era 1 punto por nivel, pero el bot mostró que lo que más rendía era reiniciar en cuanto se llegaba al 3, unas 33 veces con una sola licencia; con los puntos crecientes y los costes del 14-12-2026 (140 en total), tenerlo todo pide unas 20–27 h reinicie donde reinicie, y **llegando al nivel 7, 5 reinicios de unas 3,5–6 h** (antes, con 319 puntos, unos 12 y ~49 h) ([análisis](docs/analisis-prestigio.md), `node tests/prestigio.js`). En la hoja del personaje, los puntos que tienes (los de tu nivel más los guardados de reinicios anteriores) y, desde el **nivel 3**, el botón **«Empezar de cero»**. Primero eliges las mejoras: cada una con «+ N puntos» para añadir un nivel y «−» para quitarlo (al quitar una, se va también lo que la pedía); arriba, «Gastas X de Y». Después, una confirmación en rojo: se pierde toda la partida (dinero, licencias, coches, conductores, objetos y mejoras del árbol) y tu nivel vuelve a 0; lista con lo que te quedas y los puntos que te guardas. La partida nueva conserva las mejoras del personaje, los puntos sin gastar, los ajustes y cuántas veces has reiniciado, y aplica las de arranque (Ahorros, Coche a estrenar, Agenda de contactos).
- **Gamas de coche** (idea 23, hecho el 24-11-2026): se desbloquean con las mejoras Tesla Model 3 y Mercedes Clase S; al comprar coche para una licencia, si tienes más de una gama, eliges en una hoja (cada una con lo que gasta cada 100 km y su precio). Todas suben un 10 % por cada coche propio, sean de la gama que sean; renovar cuesta lo de su gama; el alquiler es siempre un Corolla.

| Coche | Precio base | Efecto |
| --- | --- | --- |
| Toyota Corolla | 1.500 € | El de siempre: 6 l/100 km |
| Tesla Model 3 | 3.500 € | Eléctrico: 15 kWh/100 km a 0,225 €/kWh (estimaciones sin fuente, PROVISIONAL), unos 3,4 €/100 km frente a 9,3 €; Híbridos y GLP no le afectan. Averías −60 %, cansancio de sus conductores (y el tuyo) −20 % |
| Mercedes Clase S | 5.000 € | Propinas 2,2 veces más a menudo y un 65 % mayores, un 55 % menos de impagos, un 14 % menos de espera en Centro y Aeropuerto (≈ +16,5 % de clientes; Iván subió sus ventajas un 10 % el 24-11-2026); gasta un 30 % más (7,8 l/100 km) y sus averías y pinchazos cuestan un 50 % más |

Primero eran 5.000 y 7.500 € con el Tesla más flojo; medido (una flota real del bot con todos sus coches de la misma gama, 40 jornadas, 3 partidas), cada coche dejaba de neto al día: Corolla 139 € (161 € con las mejoras de consumo), Tesla 161 (164) y Mercedes 163 (190): el combustible pesa menos de lo estimado (30–50 € por coche y jornada) y las averías salen poco. Iván eligió bajar precios y reforzar el Tesla: ahora el Tesla deja +24 € al día al principio (se paga en unas 80 jornadas) y casi nada con Híbridos y GLP, y el Mercedes, con sus ventajas un 10 % más fuertes, +33–39 € (163 → 172 € sin mejoras de consumo y 190 → 200 € con ellas; se paga en unas 90–105 jornadas); los dos se pagan dentro de la vida del coche. Con coches de muchos km, las averías del Tesla cuentan más (no medido).

### Alcance de la versión actual

Incluye todo lo descrito en las secciones 4 y 5. Queda fuera: VTC y otros vehículos, gerentes, otras ciudades, el prestigio de la etapa 3 (vender la empresa y cambiar de ciudad; el de tu personaje, en Madrid, sí entra desde el 24-11-2026), la tarifa 7 y los suplementos de Nochebuena y Nochevieja. Las ideas apuntadas para más adelante están en [docs/ideas-futuras.md](docs/ideas-futuras.md).

---

## 7. Técnica

HTML, CSS y JavaScript sin framework ni paso de compilación; se juega abriendo `index.html` y se publica tal cual en GitHub Pages. Estilos y scripts se piden con la hora en la dirección (`?v=`), así el navegador descarga siempre los nuevos (21-11-2026).

- **Datos separados del código:** todos los números están en `js/config.js`, marcados como dato real, dato de Iván o equilibrio.
- **Lógica separada de la pantalla:** una sola función avanza el tiempo (`avanzar`), con el juego abierto (no hay progreso sin conexión desde el 22-11-2026); la simulación no sabe nada del HTML y se prueba sin navegador (`node tests/simulacion.test.js`).
- **Azar con semilla:** todo lo que afecta a la flota sale de un generador guardado en la partida.
- **Guardado:** `localStorage` con número de versión (hoy, la 35) y migraciones para que las partidas antiguas sigan cargando; exportar e importar como texto, comprimido con deflate (la librería fflate 0.8.2, licencia MIT, copiada en `js/fflate.js`; la única de terceros del proyecto). El rework visual no cambió el formato: la pestaña elegida (`libre-vista`), la rama de mejoras y los ajustes de sonido (`libre-sonido`) se guardan aparte, como comodidades del navegador.
- **Módulos de la interfaz:** `js/ambiente.js` dibuja la calle de la cabecera (se puede cambiar por otro módulo, un mapa, sin tocar el resto); `js/retratos.js`, las caras de los conductores; `js/sonidos.js`, los sonidos con Web Audio; `js/ui-*.js`, las pantallas (un archivo por pestaña), y `js/interfaz.js`, el bucle, los clics y el dibujo común.
- **Recursos propios:** las fuentes van en `fuentes/` (licencias en `fuentes/LICENCIAS.md`, por verificar antes de publicar) y los dibujos de los objetos en `iconos/` (desde el 26-11-2026, ilustraciones hechas con IA con el mismo estilo: icono plano de juego con contorno azul marino grueso; antes, dibujos de trazo fino). No se carga nada de internet.
- **Diseño:** primero para móvil, una sola columna; colores, letras, espaciados y radios como variables CSS, y componentes base reutilizables (prefijo `ui-`). Todas las animaciones se apagan con «reducir movimiento».

Las convenciones de código están en `CLAUDE.md`.

---

## 8. Historial de decisiones

**13 de noviembre de 2026**

- El día dura 100 segundos y se alarga con mejoras; los costes fijos se cobran una vez por jornada.
- Los conductores cobran un porcentaje de lo que recaudan (50 %, dato de Iván; 45 % con la Oficina de gestión).
- El precio de la licencia sube con cada compra.
- Tus carreras son siempre a clic, también con conductores. Dejar de conducir es una mejora (Oficina de gestión).
- La jornada va de 7:00 a 7:00, con pausa y ticket al cierre (desactivable).
- Ocio nocturno rinde más que el centro de noche, sobre todo de jueves a sábado.
- Cada licencia recibe un número al azar con su letra.
- El juego se llama Libre.

**16 de noviembre de 2026**

- Los conductores hacen carreras reales y cobran al terminar cada una.
- Eventos aleatorios: propinas, impagos, objetos devueltos, vómitos, pinchazos, bajas, averías y lluvia.
- Tarifa 3 con bajada de bandera de 22 € hasta 9 km; espera de 1 a 2 horas en Barajas.
- Conductores con cualidades y defectos, experiencia hasta el nivel 10, objetos equipables y finiquito al despedir.

**17 de noviembre de 2026**

- Los objetos ya no se compran: los encuentran los conductores. 24 objetos en cinco categorías (B, A, S, S+, LEGENDARIO), con venta y bandeja.
- Los conductores también tienen categoría, que fija su precio y la fuerza de sus rasgos; los B tienen dos defectos y el nivel 10 quita un defecto o da una cualidad.
- Reserva de conductores y reorganización entre jornadas, arrastrando.
- La libranza entra en el juego, con elección entre dos placas al comprar. El ritmo se alarga a unos 70–78 minutos para tres licencias con conductores y se deja así.
- Pantalla Calle con taxímetro de dos modos, lista «Tus taxis hoy» y tira de ambiente; pestaña Flota compacta con licencias de dos en dos; ticket con las licencias que trabajaron.
- Almacén de 10 objetos con la mejora Taquillas; Jornada larga en una sola mejora de cinco niveles que abre la Oficina de gestión; Deflectores de viento en Vehículo.
- **Rework visual** (paquete de diseño en `libre-rework/`):
  - Paleta «Cielo de Madrid» (azul de marca, verde del dinero, amarillo sol), letras Bricolage Grotesque, Nunito, Courier Prime y DSEG7, y componentes base comunes.
  - Cuatro pestañas: Calle, Conductores, Almacén y Mejoras. Flota se parte en dos y Partida pasa a una hoja que abre el engranaje.
  - Cabecera con la calle animada de día y de noche y la placa «Caja total» siempre visible; alta en Calle (180 px en pantallas bajas, para que Calle quepa sin desplazar) y compacta en el resto.
  - Taxímetro con LED DSEG7; ficha del conductor sin desplazar, con «Cambiar de sitio» desactivado durante la jornada; candidatos y selector de objetos en hojas.
  - El almacén enseña los objetos sin nombre, solo dibujo, cantidad y rareza (Iván).
  - Dibujos propios para los 24 objetos y los 2 consumibles de entonces (hoy, 47 objetos y ningún consumible).
  - Sonidos sintetizados desde cero (cobro, propina, nivel, objeto, avería, ticket y tic), mudos hasta el primer toque, con sonido y volumen en Ajustes.
  - Sin cambios en la simulación ni en el formato de guardado.

**18 de noviembre de 2026**

- Pestaña **Estadísticas**, la quinta (Iván): facturación por día y media diaria de los últimos 30 días (de los conductores que hay en la flota en ese momento, no una media de cada día) y el top 10 histórico de conductores, con los despedidos. La partida guarda desde ahora el historial de jornadas, el mejor día, los despedidos que entran en el top y un número fijo por conductor (versión 23 del guardado).


**22 de noviembre de 2026**

- **Sin progreso fuera** (Iván): la partida solo avanza con el juego abierto y a la vista. Se quitó el progreso sin conexión (hasta 8 horas, a la media) y también que una pestaña escondida o dormida recuperara el tiempo al volver. Deja de ser un juego idle: los conductores solo trabajan mientras juegas.

**24 de noviembre de 2026**

- **Prestigio de tu personaje** (Iván): entra en el alcance. Tu personaje sube de nivel con experiencia (tus carreras, las de tus conductores y los legendarios vendidos), cada nivel da puntos de prestigio (el nivel N, N puntos) y desde el nivel 3 puedes reiniciar la partida gastando los puntos en mejoras del personaje, las únicas que se conservan. Se construye por pasos (ver «Tu personaje y el prestigio de hoy»).
---

## Anexo: primer prompt para Claude Code

Este fue el prompt con el que empezó el proyecto, con este archivo guardado como `DISENO.md`.

```text
Vamos a crear un juego incremental de gestión para navegador. El diseño completo
está en DISENO.md: léelo entero antes de hacer nada.

En esta sesión construimos SOLO lo que pone en la sección "Primera versión
jugable". No añadas nada de lo que esa sección deja fuera.

Requisitos técnicos:
- HTML, CSS y JavaScript sin frameworks ni paso de compilación. Debe funcionar
  abriendo index.html y publicándolo en GitHub Pages.
- Todos los números del juego (tarifas, zonas, vehículos, costes, mejoras) en un
  archivo de configuración separado de la lógica.
- La simulación separada de la interfaz: una función que avanza el estado un
  intervalo de tiempo, sin tocar el HTML. El progreso sin conexión usa esa misma
  función.
- Guardado automático en localStorage con número de versión, más exportar e
  importar partida como texto.
- Interfaz en español, pensada primero para móvil.

Sobre los datos:
- Usa las tarifas reales de DISENO.md tal cual. No inventes cifras reales de
  Madrid: si te falta un dato, pon un valor provisional en la configuración,
  márcalo con un comentario "PROVISIONAL" y dame la lista al final.
- Los valores de equilibrio (demanda por zona, precios de compra, coste de las
  mejoras) sí los propones tú, también en la configuración, para que yo los ajuste
  jugando.

Forma de trabajar:
1. Primero propón un plan: estructura de archivos, modelo de datos del estado
   y orden de construcción. Espera a que lo apruebe antes de escribir código.
2. Construye por pasos pequeños que se puedan probar en el navegador, empezando
   por un solo taxi que genera dinero con el reloj del juego.
3. Crea un CLAUDE.md con las convenciones del proyecto y mantenlo al día.
4. Haz un commit de git al terminar cada paso.
```
