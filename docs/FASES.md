# Las fases · Like Music y Like Book
Pedido del autor (27-dic-2026): retomar en serio, por fases, hasta que todo conecte. Un solo plan para las dos apps; en `Libros` hay una copia. Estados: ✅ completado · 🔄 en proceso · ⏳ no empezado.

**Lo que manda en todas las fases**
- Cada versión sale completa y jugable, nunca a medias. Diseño propio: se aprende de otros, no se copia.
- Nada se siente como un aparte: lo nuevo vive dentro de lo que ya se usa (el reproductor, la escena, el libro abierto).
- Todo automático de entrada y opcional siempre. Un toque para entrar y un toque para salir.
- La batería es una regla y no una fase: lo que se agregue se mide, y nada trabaja escondido.

| Fase | Qué queda hecho | Estado |
|---|---|---|
| **0 · Base firme** | 3.6.0: escenas nítidas, buscador a la mano, arranque más rápido | ✅ |
| **1 · Escenas y cine** | La app lee el sentimiento de cada canción (sonido, letra y lo que se sabe de ella) y con eso escoge lugares, luz, ritmo de cámara y color. Las escenas cuentan una sola historia, con lógica entre una y otra, y responden al dedo. Cada estética lleva el sentimiento a su manera. Impresión épica al abrir | ✅ 3.7.0 la lectura, la luz, el camino, el puente y la apertura · 3.10.0 las escenas responden al dedo: la luz lo sigue y lo que se toca se abre con el siguiente golpe |
| **2 · Juegos en la escena** | Los minijuegos suceden dentro de la escena que suena, no en una pantalla aparte. La app desarma tu canción (golpes, melodía, partes) y arma el nivel: teclas que caen, ruta de luces, y los que ya hay (Salto, Rueda). Puede proponerlos sola en el momento justo; se apaga con un toque | ✅ 3.8.0: Teclas, Destellos, Pasos, Salto y Rueda dentro del cine y las escenas, con aviso en el momento justo · 🔄 jugarlo en un celular y con lo que diga el autor |
| **3 · Radio** | La radio con todo lo que ya tienen las canciones: sentimiento, escenas, juegos, letra, locutor, guardar lo que sonó | ✅ 3.10.0: un toque por sentimiento o «Una para mí», dial, los cinco juegos con la emisora en vivo, el sentimiento de lo que suena y «Lo que ha sonado» · falta oírla en un celular real |
| **4 · Las otras apps, desde aquí** | Lo mismo con YouTube, Spotify y las demás: que la experiencia esté en Like Music y dé gusto quedarse. Solo reproductores oficiales | ✅ 3.11.0: el reproductor de la app también para lo ajeno, los golpes exactos de la grabación sin oírla, enlaces y listas que suenan al pegarlos, y una página para cada app · falta usarla en un celular real |
| **5 · Voces, DJ, mezclas y karaoke** | Dos voces propias en cada app (un hombre de voz gruesa y tranquila; una mujer serena y cálida), la colección de voces, el lector con actuación y lo que le falta al DJ, las mezclas y el karaoke | ✅ Like Music 3.12.0: karaoke que graba tu versión, encuentra tu tono y se canta a dúo; mesa con capas, tonos que se arreglan solos y caja de golpes; varias voces guardadas con un código que sirve en las dos apps. Like Book 1.8.0: voces guardadas y una para cada personaje. ⏳ Falta oírlo todo en equipos reales |
| **6 · Sonido** | *Like Music:* que todo suene mejor sin tocar nada (volumen parejo, cuidado de los picos, ajuste a cada audífono y a la hora) y más para escoger: ecualizador a oído, bajos y espacio, silencios y mezclas entre canciones, perfiles por género. *Like Book:* narrador más limpio y cálido, ambientes por lugar que se apartan cuando la voz habla, música que sigue la escena, sonido de hoja y ajustes por audífono | ✅ Like Music 3.13.0 · Like Book 1.9.0 |
| **7 · Funciones y mecánicas** | Repasar cada función de las dos apps: qué hace, en cuántos toques, qué responde y qué pasa si algo falla. Completar las que quedaron a medias, agregar las que pide la gente (`LO-QUE-PIDE-LA-GENTE.md`) y afinar cómo se siente cada gesto, juego y control | ✅ Like Music 3.14.0: deshacer en todo, deslizar, escoger varias, ordenar a mano, listas que entran y salen, género vetado y «Menos charla» · ✅ Like Book 1.10.0: deshacer, series, índice por niveles, cinco colores, escoger varios y listas para leer sin internet |
| **8 · Todo con todo, y menos** | Unir lo repetido, quitar pasos y nombres raros. Las dos apps se sienten hermanas: mismos gestos, mismos lugares, se pasan música y lectura | ✅ Like Music 3.15.0 y Like Book 1.11.0: cinco pestañas en el mismo orden en las dos (Inicio, Biblioteca, Buscar, una propia y Tú), menos botones donde suena la canción y el resto en «Más», un solo mapa de funciones, y el puente: música para leer desde un libro, y un libro que se siente como la canción |
| **9 · Diseño e interfaces** | Pulir pantalla por pantalla en las siete estéticas y en los papeles de Like Book: jerarquía, espacios, letra, íconos, movimientos y estados (vacío, cargando, error). Celular, tablet, computador, tele y carro. La compañía aparece donde ayuda, y nada parece hecho en serie | ⏳ pedida por el autor el 27-dic |
| **10 · Para todas las personas** | Terminar la inclusión: ver, oír, moverse y entender. Pruebas con lector de pantalla, una sola mano, sin sonido y sin color | ⏳ |
| **11 · Livianas** | Menos batería, menos peso instalado, y copias y exportaciones más rápidas y pequeñas | ⏳ · se mide desde ya |

## Lo que se midió antes de empezar (línea de partida)
Procesador seis veces más lento que un computador, 2.500 canciones y 25.000 escuchas:
- abrir la app: 4,4 s de trabajo en la 3.5.0 y 2,6 s en la 3.6.0; el peor tramo sin responder pasó de 1,9 a 1,1 s;
- quieta en el reproductor: 25 ms de trabajo por segundo; en la biblioteca, 9;
- la página completa pesa 4,0 MB: 1,5 de textos en nueve idiomas, 0,7 de la base de canciones.
