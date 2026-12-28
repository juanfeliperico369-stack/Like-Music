# El ecosistema · las notas del autor, cruzadas con lo que hay
Notas que el autor compartió el 27-dic-2026. Aquí cada idea dice qué existe, dónde cabe y qué le falta. Es igual en `Libros` y `Like-Music`.

## La semilla
El autor, 27-dic-2026: «por ahora la semilla está en estas dos apps, hay que dejar que crezca, pero hay que dejar allí a la vista los puentes». Entonces:
- **Se construye en Like Music y en Like Book.** No se abren productos nuevos hasta que estas dos crezcan.
- **Lo que se haga aquí nace listo para conectarse:** formatos abiertos, piezas sueltas y nada que solo entienda una app.
- **En la app, un puente se ve cuando lleva a algo.** Nunca un botón que diga «pronto».

| Puente | Cómo se conecta | Estado |
|---|---|---|
| El baúl → unas memorias | Like Music manda los recuerdos escritos en el enlace (`#/recuerdos/<texto apretado>`); Like Book los abre como una obra del taller, por décadas | ✅ 3.26.0 y 1.30.0 |
| Like Music ↔ Like Book | `hermana.js`: música para leer, libros que se sienten como la canción, voces compartidas | ✅ |
| Industry Art → Like Book | El Word de «Desarrolla tu idea» se abre como un libro; en la fase 16 cada parte cae en su lugar | ✅ se abre · ⏳ se reparte |
| Like Book → Industry Art | Una historia como paquete del juego: entra en «Usar material» sin cambiar nada allá. La fábrica de ideas del juego es la base del taller (`TALLER-DEL-ESCRITOR.md`) | ✅ Like Book 1.19.0: título, género y nombres · ⏳ arco y arquetipos, si el juego los recibe |
| Letra de canción ↔ Like Music | Se escribe en el taller; Like Music la muestra como karaoke sobre un ritmo, una mezcla o a capela, la graba y le pone los tiempos. Diseño: `TALLER-DEL-ESCRITOR.md` | 🔄 se escribe y se saca la letra en Like Book 1.19.0 · ⏳ cantarla, fase 18 |
| Obras → página de historias | La obra viaja en un archivo abierto y firmado: el día que haya página, se sube tal cual | ⏳ fase 17 |
| «Versiones» → Estrella | Cada afirmación con su prueba y su estado: comprobado, discutido o creído | ✅ Like Book 1.18.0 |
| La mesa → notas y editor de imagen | Una ficha acepta texto y su fuente; imagen y sonido entran con los personajes | 🔄 texto en 1.18.0 y láminas de personajes en 1.19.0 · ⏳ fichas con imagen y sonido |
| Canciones que gustan → otras apps | Lista en texto y CSV | ⏳ fase 18 |

## Nota por nota
| La nota | Lo que ya hay | Dónde sigue |
|---|---|---|
| **App de música** que reconoce, clasifica, trae letras y las guarda, ajusta el sonido sola y enseña | ✅ Casi toda en Like Music: listas por género, letra al compás y sin conexión, ecualizador que se ajusta solo, preguntas de cultura | ⏳ Exportar los nombres de tus canciones para otras apps: fase 18 |
| **Mapa mental de los géneros** | ✅ Like Music, `mapa.js` | Crece con los artistas por país: fase 18 |
| **Un nuevo Shazam** | ✅ reconoce tus propios archivos por el micrófono | ⏳ Mejorarlo, y buscar también arte: fases 21 y 23. El catálogo de todo el mundo pide un servicio pago |
| **Grabadora que crea música** | ✅ el Estudio: ritmo, voz encima y descarga | ⏳ Más pistas, recortar tomas y crear música: fase 22 |
| **App de formatos:** novela, cuento, historieta, manga, guiones, videojuegos, apps y programación | Diseñada: `docs/TALLER-DEL-ESCRITOR.md` | 🔄 Like Book 1.19.0: cuento, novela, teatro, guion, poema y canción · ✅ historieta y manga (1.21.0), código (1.26.0) · ⏳ videojuegos y apps completas |
| **Notas abstractas y ramificadas** | ✅ Son la mesa del taller (Like Book 1.18.0) | ⏳ La usan todas las demás: sigue la fase 16 |
| **Página de historias** con etiquetas, puntajes justos y editorial | La biblioteca y el lector | ⏳ Fase 17 sin servidores. El ranking, las críticas y la editorial piden lectores, moderación y un servidor |
| **Estrella:** ponerse de acuerdo sobre la historia | El método ya está en el taller de investigar: juntar versiones y pegar cada afirmación a su prueba | ✅ Empezó como «Un hecho con versiones» en Like Book 1.18.0, para una persona o un grupo pequeño. La red social, cuando haya con quién |
| **Críticas de todas las artes** e ideas olvidadas | ✅ La sala de lo poco conocido, en Like Book 1.18.0 | Opiniones y críticas de una obra, con lo que hay abierto en internet y las tuyas: fase 21. Las públicas, cuando haya servidor. Medir aparatos como AnTuTu es otro producto |
| **Reloj y calendario del mundo,** clima, astronomía y tradiciones | Nada | Producto aparte y pequeño. Puede funcionar casi todo sin internet; el clima no |
| **Galería que pesa menos** | Nada | Producto aparte y pequeño. Tocar las fotos de alguien exige copia antes de reducir |
| **Editor de fotos, dibujo y video** | Nada | El más grande de todos. Primero, lo que pide el cómic: viñetas, globos y texto (fase 16). La semilla ya está en las láminas de personajes y las portadas |

## Lo que une las notas
Todas hacen lo mismo con materiales distintos: **reunir, entender, crear y mostrar.** Por eso no son doce apps, sino una mesa de trabajo que cambia de material. Si la mesa de la fase 15 queda bien, la novela, la investigación, el guion y las versiones de la historia se hacen encima.

## El puntaje justo
Un promedio de estrellas no es justo: premia lo que ya es famoso. El diseño para cuando haya lectores:
- cada obra se mide contra lo que intenta ser, por género y formato;
- lo universal (se entiende, está cuidada, es original) va aparte de lo propio (qué tanto asusta una de miedo);
- con pocas opiniones se dice «todavía no se sabe» en vez de poner un número;
- cada puntaje explica por qué, y lo poco leído tiene su propia vitrina.

## Lo que Estrella no debe prometer
Una votación no vuelve cierto algo. La app puede decir «hay tres versiones, dos comparten esta fuente y ninguna prueba esto otro»; no puede decir «esta es la verdad» porque ganó. Se separan tres cosas: **lo comprobado, lo discutido y lo creído.** Eso también respeta las tradiciones: una leyenda no es un error, es una leyenda.

## Lo que decide el autor
1. Cuándo pagar un servidor y quién modera. Sin eso no hay ranking mundial, críticas públicas ni Estrella como red.
2. ✅ Qué va primero: estas dos apps (27-dic). Los productos aparte esperan.
