# Plan vivo · Like Music
Estados: ✅ Completado · 🔄 En proceso · ⏳ No completado. El plan cambia: se vuelve atrás a pulir y entran ideas nuevas.

**Expediente y auditoría (28-dic):** ✅ diecisiete documentos por app (`docs/expediente/`) · ✅ página oficial (`web/oficial/`) · ✅ prompt de auditoría total · ⏳ que otra IA audite · ⏳ negocio y simulación definitivos · ⏳ mudanza a un repositorio privado.

**Lo que sigue está en `docs/FASES.md`** (las primeras once, hechas; desde la 12, compartidas con Like Book).

## Fase 30 → 3.26.0 · El baúl
Libertad creativa sobre «Sigue»: los recuerdos salen de la página de cada canción y tienen su lugar.
| Qué | Estado | Dónde |
|---|---|---|
| Un recuerdo con cuándo, dónde, con quién, foto y hasta tres minutos de voz. Cada uno es un objeto de papel: postal, carta, boleta, foto o casete | ✅ | `baul.js`, `#/baul` |
| «¿Cuándo?» se escribe como se habla («a los 15», «los 90», «hace 10 años») y ordena la vida por décadas | ✅ con prueba | `anioBa`, `decadasBa` |
| Tirar del hilo: 24 preguntas. Sentarse con alguien: las mismas, con su voz y en su propio lado del baúl | ✅ | `HILOS_BA`, `sentarseBa` |
| Oír la vida en orden; el recuerdo sale bajito mientras suena y uno al día en el inicio | ✅ | `evocaBa`, `tarjetaBaul` |
| «Guardarlo aparte»: lo que duele no sale solo | ✅ | campo `q` |
| Mandarlo como postal; escribir unas memorias en Like Book | ✅ | `postalBa`, `escribirBa` |
| La copia manual lleva fotos y voces; la de la cuenta, solo los textos (llave `e:`, que las versiones viejas ignoran) | ✅ | `mediosBaul`, `nube.js` |
| Arreglado: al abrir el reproductor, el video quedaba 38 px corrido y tapaba el texto | ✅ | `moverVista` en `app.js` |
| Arreglado: al abrir una copia se perdía el nombre bien escrito de canciones que no se han oído | ✅ | `abrirCopia` |

## Fase 22 → 3.22.0
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Partituras que siguen la canción y sirven para aprender un instrumento | ✅ | «Atril» (`#/atril`): acordes sobre la letra, partitura de la melodía y archivo MusicXML. La melodía de una mezcla es un borrador y la app lo dice |
| Karaoke con instrumentos | ✅ | «Atril» → «Tocar»: en pausa espera a que cambies de acorde; sonando lleva la cuenta. Con el instrumento por el micrófono o con botones |
| Enseñar a cantar | ✅ | «Aprender música» (`#/escuela`): cinco ejercicios con la voz dibujada sobre la nota |
| Enseñar a leer música y acordes, y afinar | ✅ | En la misma pantalla: notas de a poquitos, un minuto de cambios, las canciones que ya puedes tocar y el afinador |
| Grabadora con tomas y recortes | ✅ | `#/grabadora`; un tarareo se vuelve melodía del estudio |
| Creador de música sobre lo del DJ | ✅ | Estudio: «Dile a Mr Music qué quieres» entiende ritmo, ánimo, velocidad y tono; pestaña «Partitura» |

## Pedidos del 28-dic-2026 → 3.21.0
| Pedido | Estado | Dónde quedó |
|---|---|---|
| La letra con su traducción | ✅ | Bajo cada verso, en «Letra» y en el karaoke. La hace el equipo: la letra no viaja |
| El significado de las palabras | ✅ | «Qué quiere decir»: se toca una palabra; jerga primero y luego Wikcionario |
| Exportar los nombres de las canciones | ✅ | Cuenta → «Llevarte los nombres»: CSV, texto, XSPF o JSON |
| Escribir una letra en Like Book y cantarla aquí | ✅ | `#/cantar`: sobre un ritmo, una canción tuya o a capela; sale en el karaoke y se graba |
| Artistas por país | ✅ | `#/tierra`: lo que casi todos conocen y lo poco conocido, con datos de Wikidata |

## Pedidos del 28-dic-2026 → 3.20.0
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Dónde oír una canción o un disco, y dónde comprarlo en analógico o digital | ✅ | Infinite Tree (`#/arbol`): servicios, gratis y legal, Bandcamp, Qobuz, Discogs, discotiendas y salas cerca en el mapa |
| Ediciones especiales y promociones | ✅ | Las ediciones con su país y formato (MusicBrainz) y una búsqueda de ofertas. ⏹ Precios adentro: nadie los da gratis |
| Conciertos | ✅ | Los que están en MusicBrainz, y Songkick, Bandsintown y setlist.fm con la búsqueda lista |
| Covers gratis | ✅ | Quién más la grabó, del más viejo al más nuevo, cada uno a un toque; y Jamendo, Internet Archive y YouTube |
| Raíces, crítica y comunidades | ✅ | Lo mismo que en Like Book; también quién hizo la letra y la música |
| Artículos, tesis, historietas, series y pseudociencias | ✅ | Los cuatro modos del buscador |
| Siempre gratis | ✅ | El texto de privacidad ya no habla de un pago |

## Pedidos del 27 y 28-dic-2026 → 3.19.0 y las que siguen
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Perfil editable en las dos apps | ✅ 3.19.0 | `ficha.js` (igual en Like Book); en la web una le ofrece a la otra lo que ya llenaste, y va en la copia |
| Dónde escuchar, comprar o ver en vivo una canción | ✅ 3.20.0 (fase 21) | Infinite Tree: `arbol.js`, `raices.js` |
| Grabadora, enseñar a cantar, creador de música, karaoke con instrumento y partituras | ✅ 3.22.0 (fase 22) | Grabadora, Escuela, Cantar lo tuyo y Atril |
| Reconocer canciones mejor: con más ruido, más rápido y tarareadas o silbadas | ✅ 3.23.0 entre las canciones de la persona · ⏹ el catálogo completo pide un servicio pago | `oido.js`, `rastro.js`, `tonadas.js`, `tarareo.js` |
| Aprender un instrumento, idiomas y más | ✅ 3.23.0 (fase 24) | Escuela, Atril, `hueco.js` |

## Pedidos del autor (21-dic-2026)
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Reproductor para Android y web con archivos locales | ✅ (falta probar en celular real) | `ServicioMusica.java`, `reproductor.js` |
| Puente con Spotify, YouTube y otras | ✅ (falta probar en celular real) | `EscuchaExterna.java`, `puentes.js` |
| Estadísticas de lo que se escucha en cualquier lado | ✅ | `metricas.js`, pantalla Métricas |
| Reconocer canciones por el título, y su versión | ✅ | `identidad.js` |
| Todas las versiones en una sola canción | ✅ | `identidad.js` + unión manual |
| «Escuchaste X 125 veces. La versión que más…» | ✅ | Inicio, ficha y tarjeta para compartir |
| Datos curiosos en ⓘ | ✅ | `catalogo.js`: «Lo que casi todos saben» y «Lo poco conocido» |
| Muchas más métricas | 🔄 | 1.0: hora, día, época, artistas, fuentes, versiones, racha. 1.1: comparar periodos, calendario, diario, hitos, recuerdos, el Corte |
| Lluvia de ideas y expandir la visión | ✅ | «Visión» y «Banco de ideas», abajo |
| Seguir mejorando el proyecto (1.1.0) | ✅ (falta probar en celular real) | `historia.js`, `relatos.js`, ListenBrainz en `puentes.js` |
| Documentos, relevo, skill compartida | ✅ | `docs/`, `.claude/skills/` y repositorios hermanos |
| Página web pública | ✅ https://juanfeliperico369-stack.github.io/Like-Music/ | se renueva al unir a `main` |

| Mejorar los diseños: minimalista, intuitivo, neón, colores complementarios y amables con la vista | ✅ (1.2.0) | `estilos.css`, `arte.js`, `tools/paleta.mjs` |
| Propuestas artísticas a partir de una investigación sobre la música | ✅ (1.3.0) | `docs/INVESTIGACION-ARTISTICA.md`, `escenas.js`, `galeria.js`, `actos.js` |
| Trabajar junto con la otra IA | ✅ (1.4.0) | `docs/COORDINACION.md`: reparto y reglas |
| Una APK y un enlace web que funcione | ✅ APK firmada y web pública | `tools/enlace.mjs` |

## Pedidos del autor (25-dic-2026)
El detalle, las reglas de cada plataforma y la simulación están en `docs/VISION-Y-NEGOCIO.md`.
| Pedido | Estado | Qué se hará |
|---|---|---|
| Organizar las ideas, plan de negocio, ganancias, valor y visión | ✅ | `docs/VISION-Y-NEGOCIO.md`, `tools/simular-negocio.mjs` |
| Sin ListenBrainz; base de datos propia que se actualiza sola | ✅ 1.7.0 (la renovación semanal arranca al unir el PR y activar Pages) | `tools/base.mjs` → `web/base.json`: 3.778 canciones de Wikidata, 1.646 en español |
| Trivia de música, también de la canción que suena | ✅ 1.7.0 (falta probar en celular real) | `cultura.js`, `saber.js`, `trivia.js`. No usa nada de la API de Spotify, que lo prohíbe |
| Cuenta con el progreso guardado | ✅ 1.8.0 en un archivo propio · 🔄 con Google: falta el identificador del autor | `nube.js` junta, `cuenta.js` guarda. Carpeta oculta del Drive de cada persona, o el archivo que ella escoja |
| Escuchar en cualquier servicio desde la app | ✅ 1.8.0 (falta probar en celular real) | «Abrir y contar» (`salida.js`). No se incrustan sus páginas |
| «Shazam» y lista de deseos | ✅ 1.9.0 con tus canciones (falta probar en celular real) · ⏳ cualquier canción del mundo pide un servicio pago | `rastro.js` y `oido.js` reconocen tus archivos sin internet; «Por oír» en `deseos.js` recibe lo que compartes desde Shazam, Spotify o YouTube |
| Leer resúmenes tipo Wrapped | ✅ 1.9.0 | Se pega o se comparte el texto (el celular lo saca de la captura); quedan aparte |
| Conocerse: psicología, astros, filosofía | ✅ 1.9.0 | `espejo.js`: costumbres, etapas, preguntas, luna e ideas. No es un diagnóstico; el año y las respuestas no salen del equipo |
| Que no parezca hecho por una IA: letras nuevas y dibujos más propios, detallando sin cambiar todo | ✅ 1.9.0 | `docs/LETRAS.md`, `esteticas.js`, `arte.js`, marcos de `estilos.css` |
| Terminar lo que falta y optimizar | ✅ 1.9.0 lo que no depende de cuentas · ⏳ lo demás en la 2.0 | Lista en `docs/RELEVO.md`, «Qué falta de verdad» |
| Diez repositorios de motores de juego que compartió el autor (25‑dic) | ✅ Revisados · ⏹ Ninguno entra aquí | Son de gráficos y física 3D. Lo útil para los juegos: `motorcity/docs/SKILLS-Y-PLUGINS.md`, § 4 |
| Informe, plan de lanzamiento y de comunidad (25‑dic) | ✅ plan; 🔄 lo ejecuta el autor | `docs/LANZAMIENTO-Y-COMUNIDAD.md` |
| Empezar la 2.0 por el inglés y el portugués (25‑dic) | ✅ 1.10.0 (falta probar en celular real) | `web/idiomas/`, `tools/idiomas.mjs`. Un solo HTML; el código sigue en español |
| Gratis con anuncios | ⏳ 2.0 | Nunca entre canciones |
| Android, iPhone, Windows, Mac, Linux y web | ⏳ 2.0 y 2.1 | Android y web primero |

| Retirar la conexión directa con Spotify | ✅ 1.6.0 (aceptado el 25-dic) | Queda el archivo de historial, abrir la app y el oído de Android |
| Pago opcional de 3 dólares por quitar los anuncios | ⏹ cancelado el 28-dic: las apps serán siempre gratis | Una vez, sin suscripción. Pide las cuentas del autor en Google Play |
| Adoptar diferentes estéticas: novela gráfica o cómic, ruda y cambiante, inspirada en la música y artes parientes | ✅ 1.6.0 | `esteticas.js`: Viñeta, Neón, Cartel, Vitral y Cambiante |

Los 10 idiomas y el documento de historia del mismo mensaje son de HILVANA (`Trivia-H`). La estética también aplica aquí, según aclaró el autor el 25-dic.

## Pedidos tras probar la 1.10 en su celular (25-dic-2026) → 2.0.0
«Probado» aquí es en el navegador y con un Android simulado; falta el celular real.
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Muchos más idiomas | ✅ nueve: español, inglés, portugués, francés, italiano, alemán, neerlandés, catalán e indonesio · ⏳ japonés, coreano, chino, árabe, hindi | `web/idiomas/`, `LISTA` en `tools/idiomas.mjs` |
| Sonido que de verdad se note | ✅ diez bandas, volumen extra con freno, golpe, voz, claridad, espacio, nivelar, balance y prueba de oído | `sala.js`, `perfiles.js`, `sonido.js`, `Efectos.java` |
| Ajuste que siga sobre Spotify, YouTube y TikTok | ✅ (depende del celular; si no deja, va app por app) | `ServicioSonido` y `Efectos.java` |
| Reconocer aparatos, recomendar y guardar un perfil por cada uno | ✅ · ⏹ el códec de Bluetooth: Android no lo dice | `perfiles.js`, `sala.js` |
| Bajar o aislar voz e instrumentos | ✅ con archivos propios, aproximado · ⏹ en otras apps no se puede | `capas.js`, `Capas.java` |
| Radio del mundo y FM | ✅ globo con miles de emisoras; suma a métricas, gustos y guardadas · ⏹ la antena FM: se abre la app del celular si existe | `mundo.js`, `radio.js` |
| Nada de pegar enlaces; controlar todo desde un lugar | ✅ | `mando.js`, `puentes.js` (`enFoco()`), `EscuchaExterna.java` |
| Reconocer descargas, ponerles nombre, carátula y letra solas | ✅ solo cuando hay seguridad; si duda, no cambia nada | `reconocer.js` |
| Métricas por app y todas juntas | ✅ | `vistas.js`, chips de fuente |
| Tamaños en pantalla | ✅ hasta 360×640 | `estilos.css` |
| Más escenas y más reales | ✅ siete nuevas: Vinilo, Agua, Agujas, Casete, Cuerdas, Ladera y Aurora | `escenas2.js` |
| Mapa de la música, inspirado en MusicMap | ✅ textos y dibujo propios | `mapa.js` |
| Karaoke en cada canción | ✅ entradas con cuenta atrás, tono y afinación; quitar la voz solo con archivos propios | `karaoke.js`, `letra.js` |
| Red social completa | ⏳ pide servidor, moderación y presupuesto · ✅ comparar gustos con un código | `amigos.js` |

## Pedidos del 26-dic-2026 → 3.2.0 y 3.3.0
| Pedido | Estado | Dónde quedó |
|---|---|---|
| «Se me congela»: optimizar | ✅ 3.2.0 · 🔄 falta su confirmación | cuentas por partes, lista de cambios, escenas que bajan nitidez y no hacen nada escondidas |
| Que la web de PC emule las otras páginas de música y cuente | ✅ 3.3.0 | `aqui.js`: reproductor oficial adentro. `extension/`: cuenta y maneja la página completa. 🔄 Falta con sesiones reales (Spotify, Deezer, Apple) |
| Listas que se arman solas por género | ✅ | `generos.js`, `#/generos`; etiquetas del archivo, base propia, artista y MusicBrainz |
| Mapa de la música: mover, acercar y explorar | ✅ | `mapa.js`: arrastrar, pellizcar, rueda, teclado, viajar por los años y pantalla completa |
| El personaje se llama «el Alma de la fiesta»; dos cabezas y nada encima | ✅ | `cuerpo.js`, `elenco.js` |
| Desarmar y rehacer el wallpaper y el logo | ✅ | `cuerpo.js` (cuerpo por partes), `marca.js` (`PIEZAS_MARCA`, `PIEZAS_LIBROS`) |
| Animaciones inspiradas en el video | ✅ escena Tinta. Solo se pudieron ver sus miniaturas; nada se copió | `tinta.js` |
| Compartir la web con amigos | ✅ «Invita a tus amigos» en Ajustes, con código para la cámara y tarjeta al pegar el enlace | `app.js`, `tools/tarjeta.mjs` |
| Lo olvidado | ✅ escuchar en la web desde cada canción, géneros y extensión en el buscador, año de «Llorando se fue» | `vistas.js`, `buscador.js`, `tools/base.mjs` |

## Pedidos del 26-dic-2026 → 3.1.0
«Sigue con Like Music en la TV. Sigue mejorando y desarrollando más ambas apps, después las pruebo.»
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Like Music en la tele, «debe ser genial» | ✅ en código · 🔄 falta una tele real | `tele.js`, `.tv` en `estilos.css`, `MainActivity.java`, `docs/EXPERIENCIAS.md` |
| Fiesta: la tele muestra el código y cada quien pide desde su celular | ✅ en código · 🔄 falta con celulares reales | `vFiesta`, `#rincon`, `abrirFiesta` en `juntos.js` |
| Llevar la música a la tele sin cuenta ni cable | ✅ en código (también sirve entre celulares) | `Recibidor.java`, `web/recibir.html`, `Cinta.guardarRecibida` |
| Que `main` no marque error mientras Pages está apagado | ✅ | `publicar.yml`, salida `hay` |

## Pedidos del 26-dic-2026 → 3.0.0
Todo está ✅ en código y probado en navegador; 🔄 falta el celular, la tablet y el carro reales. El detalle: `docs/EXPERIENCIAS.md` y `docs/JAM.md`.
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Amigos y un Jam | ✅ | `jam.js`, `canal.js`, `juntos.js` |
| DJ que funde las canciones solo | ✅ con archivos propios · ⏹ con otras apps y en iPhone web no se puede | `fusion.js`, `corrido.js` |
| «¿Dónde quedaron los diseños?» | ✅ Siguen en Ajustes → Estética, y ahora también en Inicio | `vistas.js` |
| Letra y luces en el momento exacto | ✅ Tambor para medir el retraso de los audífonos | `atiempo.js` |
| Cine en la pantalla del carro | ✅ con Android propio o enviando la pantalla · ⏹ dentro de Android Auto y CarPlay no lo permiten | `carro.js`, `MainActivity.java` |
| Minijuegos con la canción que suena | ✅ Salto y Rueda | `juegos.js` |
| Mr Music en una bolita flotante | ✅ Se arrastra, se esconde y responde sin internet | `bola.js` |
| Más estéticas | ✅ Cosmos, Onda y Gala: van siete | `esteticas.js` |
| Psicodelia y luces intermitentes, con cuidado | ✅ Apagadas de entrada, con aviso y tope de tres por segundo | `acceso.js`, `aceite.glsl` |
| La animación volvía al inicio al cambiar de canción | ✅ corregido | `app.js`, `cine.js` |
| Que en el PC sea igual o mejor, con luces de fondo | ✅ | `ambiente.js` |
| Aprender la canción y crear la experiencia | ✅ Doce vibras, «Otra toma» | `director.js` |
| Baile, actuación, orquesta e instrumentos | ✅ | `cuerpo.js`, `elenco.js` |
| Neurociencia, calma, concentración, sinestesia | ✅ sin prometer curas | `calma.js` |
| Mejorar nuestro Shazam y la base | ✅ Responde en unos 7 s y aguanta cambios de velocidad de hasta 4 %. Base: de 3.778 a 7.706 canciones · ⏹ cualquier canción del mundo pide un servicio pago | `oido.js`, `tools/base.mjs` |
| Locutores para la radio | ✅ Conduce cuando hablan, baila cuando hay música | `elenco.js` |
| Escenas: espacio, Voyager, nebulosa, la nada, nueva ola, calle, terror, seda, club | ✅ | `web/sombras/`, `elenco.js` |
| El wallpaper del autor como cara de la app | ✅ Ícono, barra, bienvenida, Inicio y la estética Cosmos | `marca.js`, `docs/marca/` |
| App de libros: Like Book | ✅ 1.2.0, también para TV · ⏳ probar en celular y en TV |
| Like Music en la TV, con control remoto | ✅ 3.1.0 · 🔄 falta una tele real |

## Pedidos del 26-dic-2026 → 2.7.0
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Modo DJ para mezclar y jugar con la música | ✅ | `#/dj`: `golpe.js`, `mesa.js`, `dj.js` |
| Hacer pequeñas producciones y descargarlas | ✅ M4A y WAV | `#/estudio`: `taller.js`, `estudio.js` |
| Un personaje opcional, «Mr Music», que enseña toda la app | ✅ | `#/mr-music`: `guia.js` |
| Que la tablet se reconozca como tablet | ✅ · 🔄 falta su tablet | textos por aparato (`paraTableta`) y pantalla ancha |
| Dejar solo la voz en otras apps | 🔄 Se aleja o se acerca; separarla del todo no lo permite Android | `Efectos.java`, Mando |
| «Lo que sigue» en el Mando: ver, ordenar y agregar sin salir | ✅ · 🔄 algunas apps no aceptan que otra escoja la canción | `fila.js`, `EscuchaExterna.java` |
| Al acabar un video sigue el próximo | ✅ | `video.js` + `fila.js` |
| Inmersión casi cinematográfica con la canción | ✅ créditos, capítulos y letra en escena, cinco direcciones | `#/cine`: `cine.js` |
| Más diseños y dinámicas en lo nuevo | ✅ público, banda y retos | `tarima.js` |
| La música se corta en segundo plano | ✅ causa hallada y corregida · 🔄 falta el celular | `ServicioMusica.java` |
| Mejor reconocedor de canciones en la radio | ✅ | `antena.js`, `Cartelera.java`, `oido.js` |
| Escenas en la radio | ✅ siguen el sonido de la emisora sin pedir micrófono | `Sintonia.java`, `Vista.java` |
| La letra, en el momento exacto | ✅ | `boca.js`, `letra.js`, reloj de `reproductor.js` |

## Pedidos del 26-dic-2026 → 2.6.0
«Probado» aquí es en el navegador y con un Android simulado; falta el celular real y, sobre todo, personas que usen estas ayudas.
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Unir la 2.5 a `main` | ✅ | PR #9 |
| Adaptar la app a personas con discapacidad | ✅ en código · 🔄 falta que la prueben ellas | `acceso.js`, `accesible.js` |
| Quien no oye: ver y sentir la música | ✅ lo que viene, la canción contada con palabras y vibración con el grave y el agudo | `#/sentir`, `tacto.js`, `Tacto.java` |
| Quien no ve: lector de pantalla y voz | ✅ | `app.js` (foco, títulos, anuncios), `voz.js`, `Voz.java` |
| Quien no puede con botones pequeños o muchos pasos | ✅ modo fácil, botones grandes, órdenes habladas y atajos | `#/facil`, `res/xml/atajos.xml` |
| App de lectura: documento de diseño | ✅ · ⏳ el autor comparte el repositorio | `docs/APP-DE-LECTURA.md` |

## Pedidos del 26-dic-2026 → 2.5.0
«Probado» aquí es en el navegador y con un Android simulado; falta el celular real.
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Unir la 2.4 a `main` | ✅ | PR #8 |
| Reconocer el volumen de cada canción por separado | ✅ norma BS.1770, igual en la web y en Android | `retrato.js`, `Retrato.java` |
| Ecualizador dinámico según el tipo de canción y la intención que había detrás | ✅ 13 géneros; perdona lo pequeño y nunca pasa de 4 dB por zona. En otras apps pide el permiso de micrófono | `dinamico.js`, `sonido.js`, `Sonido.java` |
| Ver el video de lo que suena, también desde Spotify y YouTube | ✅ siempre sale de YouTube: Spotify no entrega el suyo · 🔄 1.811 de 3.778 canciones de la base traen su video; las demás se buscan o se pegan una vez | `video.js`, `web/base.json` |
| Despertar y dormir con radio o música | ✅ | `despertar.js`, `Despertador.java` |
| Widget con lo que suena | ✅ de cualquier app, con controles | `Widget.java`, `widget_alto.xml` |
| Más lugares para el Viaje | ✅ Bosque, Órbita y Vuelo | `web/sombras/`, `viaje.js` |
| Accesibilidad completa en Like Music | ✅ 2.6.0 | Fase 18 |
| ¿Una app para leer? ¿Juntas o separadas? | ✅ separadas y hermanas; el autor dijo «Hazlo» | `docs/APP-DE-LECTURA.md` |

## Pedidos del 26-dic-2026 → 2.4.0
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Unir la 2.3 a `main` | ✅ | PR #7 |
| Un buscador de todo | ✅ | `buscador.js`: tu música, funciones de la app, países y géneros de radio, emisoras y catálogo mundial. Perdona errores al escribir; sin escribir nada muestra todo lo que la app puede hacer |
| Video del Viaje y de las demás escenas | ✅ (falta probar en celular real) | `cinta.js` y `Cinta.java`: 15, 30 o 60 segundos, vertical, con sonido si el archivo es propio |

## Pedidos del 26-dic-2026 → 2.3.0
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Unir la 2.2 a `main` | ✅ PR #6 | |
| Mejorar el cambio entre pestañas; que no devuelvan a pantallas equivocadas | ✅ (falta el gesto de atrás en su celular) | `camino.js`, `andarA` y `volver` en `app.js` |
| Interfaces más intuitivas, sin perder el hilo | ✅ volver con nombre, movimiento con sentido, «Ajustes» en vez de «Puentes», puertas con descripción en Métricas y Ajustes | `vistas.js`, `estilos.css` |
| Decirle qué más se puede mejorar o añadir | ✅ propuesto en el chat; lo escogido se anota aquí | Banco de ideas |

## Pedidos del 26-dic-2026 → 2.2.0
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Unir a `main` | ✅ PR #5 | 2.0 y 2.1 |
| Arreglar la radio | 🔄 rehecha; falta que el autor la oiga en su celular | `Corriente`, `Tramas` y `Sintonia.java`: conexión, títulos, reserva de segundos y reconexión |
| Faltan muchas emisoras | ✅ de unas 1.500 a cerca de 69.000, por zona, país, género o búsqueda, y se puede agregar cualquiera por su dirección | `radio.js`, `web/emisoras.json`, `tools/emisoras.mjs` |
| El viaje | ✅ cambia de lugar con cada parte de la canción; escena nueva: Carretera | `viaje.js`, `web/sombras/carretera.glsl` |

## Pedidos tras probar la 2.0 (26-dic-2026) → 2.1.0
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Ver todas las canciones sin «Mostrar más» | ✅ también artistas, álbumes, listas y métricas (`#/todas`) | `larga.js`: solo existen las filas que se ven; abecedario en el borde |
| Que recuerde el estado de la pantalla | ✅ al volver, al cambiar de pestaña y al reabrir en las 12 horas siguientes | `guardarLugar()` y `volverAlLugar()` en `app.js` |
| Escenas más reales e inmersivas, de diferentes formas | 🔄 primera entrega: Concierto, Lluvia, Fogata y Mar; pantalla completa, mirar moviendo el celular y sentir los golpes | `escenas3.js`, `lente.js`, `inmersion.js`, `web/sombras/` |
| Seguir puliendo funciones | 🔄 «Título (From "Película")» ya no se parte mal | `identidad.js` |

**Siguiente en escenas (propuesta, falta que el autor escoja):** rehacer Vinilo, Casete y Ladera con el lente; más lugares para el viaje; la escena en el televisor con el celular como instrumento; la letra dentro de la escena.

## Visión
Like Music no compite por reproducir más canciones: es **la memoria musical de una persona**, sin importar dónde escuche. Cuatro pilares:
1. **Una sola cuenta.** Todo lo que suena, de cualquier app, sin repetir.
2. **La canción completa.** Una obra y todas sus caras: cuáles conoces, cuál prefieres, cuáles te faltan.
3. **Tu historia.** No solo cuánto: cuándo, con qué ánimo de vida, qué olvidaste y qué volvió.
4. **Escuchar también es crear.** La música se interpreta: se toca con arena, luz y formas; tus escuchas se vuelven obra y cada día propone una manera nueva de oír.

## Fases
1. **La base (1.0.0).** ✅
2. **Tu historia (1.1.0).** ✅ El Corte, calendario y diario por día, comparar con el periodo anterior, hitos, «un día como hoy», mezclas que se arman solas, colección de ediciones, ListenBrainz.
3. **Diseño neón (1.2.0).** ✅ Cifras de capas, discos neón, reproductor inmersivo, pantallas más simples.
4. **Arte y escucha (1.3.0).** ✅ Cuatro escenas (Arena, Partitura, Picó, Luz), Galería (tu partitura y tu clave), Actos de escucha, pulso medido del archivo real y un ejemplo para probar sin datos.
5. **Cara a cara (1.4.0).** ✅ Dos versiones que cambian en el mismo punto, encajadas por el sonido aunque tengan otro tempo, al mismo volumen y con modo a ciegas. Museo del año y Recuerdos.
6. **Mejor música (1.5.0).** ✅ (falta probar en celular real) Sin pausas entre canciones, ecualizador de cinco bandas, volumen parejo, letras propias (`.lrc`, dentro del archivo o pegadas) con marcado de tiempos a mano, cola editable y widget de Android.
7. **Ordenar y vestir (1.6.0).** ✅ (falta probar en celular real) Fuera la conexión con Spotify, ListenBrainz y las carátulas de iTunes; bienvenida que se toca; pantalla y página de privacidad; borrar todo; Android 16; y cuatro estéticas más la cambiante.
8. **Cultura (1.7.0).** ✅ (falta probar en celular real) Base propia dentro de la app; reto diario de siete preguntas; rondas de Cultura, Tu música, De oído y Lo que suena; cada respuesta enseña lo que se sabe y lo poco conocido; las falladas vuelven; nivel que se ajusta solo.
   Ideas para volver: más vallenato, salsa y champeta escritos a mano; mano a mano entre dos personas; árbol de una canción.
9. **Tu cuenta (1.8.0).** ✅ (falta el identificador de Google y probar en celular real) Copia que se mantiene sola en el Drive o en un archivo de la persona; varios equipos se juntan sin repetir ni perder; «Abrir y contar» con la app de siempre.
10. **Reconocer y mirarse (1.9.0).** ✅ (falta probar en celular real) «¿Qué suena?» con huella propia, «Por oír», resúmenes, El espejo, letras y dibujos propios, arranque inmediato y cuentas tres veces más rápidas. Recoge lo que era la 1.10.
11. **Idiomas (1.10.0).** ✅ (falta probar en celular real) Toda la app, la notificación, el widget y la privacidad en español, inglés y portugués.
12. **Todo suena aquí (2.0.0).** ✅ (falta probar en celular real) Mando, sonido por aparato, radio, karaoke, nombres y letras solos, mapa, escenas nuevas y nueve idiomas.
13. **Adentro de la música (2.1.0).** 🔄 Listas completas, lugar recordado y escenas inmersivas.
14. **Radio completa y el viaje (2.2.0).** 🔄
15. **El camino (2.3.0).** ✅
16. **Buscar y filmar (2.4.0).** ✅ Buscador de todo y video de las escenas.
17. **La intención de cada canción (2.5.0).** ✅ (falta probar en celular real) Ecualizador que escucha, video, dormir y despertar, widget de lo que suena y tres lugares nuevos.
18. **Para todas las personas (2.6.0).** ✅ en código (🔄 falta que la revisen personas que usen estas ayudas) Lector de pantalla, ver y sentir, voz, modo fácil, texto al doble, contraste, menos movimiento, escenas sin destellos y mono.
19. **Jugar con la música (2.7.0).** ✅ en código (🔄 falta probarla en celular y tablet) Modo DJ, estudio, Mr Music, cine, lo que sigue, segundo plano, radio que reconoce y letra exacta.
20. **Adentro del concierto (3.0.0).** ✅ en código (🔄 falta probarla en celular, tablet y carro) Marca nueva, director, elenco, juegos, calma, Jam, mezcla sola y carro.
21. **La sala (3.1.0).** ✅ en código (🔄 falta una tele real) Inicio propio con control remoto, Cine en reposo, Fiesta y traer por wifi. ⏳ Samsung (Tizen) y LG (webOS) piden otro paquete; su navegador puede abrir la web cuando se publique.
22. **La marca y la web (3.2.0 y 3.3.0).** ✅ en código. Sin congelarse, el Alma de la fiesta, Tinta, géneros, mapa, logo nuevo, otras páginas adentro y extensión.
23. **Lanzamiento.** ⏳ Auditoría completa, Google Play y tiendas de extensiones. Después, computador y iPhone.

## La app de lectura (aprobada el 26-dic; el diseño completo está en `docs/APP-DE-LECTURA.md`)
**Opinión dada: dos apps separadas y hermanas.** Leer y oír se abren en momentos distintos, y juntas harían pesada a la que hoy es clara. Comparten el motor (escenas, estéticas, idiomas, métricas, buscador, privacidad); en Android, firmadas con la misma llave, pueden pasarse datos dentro del celular.
- **Lo fuerte:** el libro es del lector y nunca sale del equipo; voz natural con dirección de lectura (pausas, énfasis, personajes); escenas y sonido según el capítulo; vibraciones en pocos momentos clave; adaptación total para personas con discapacidad.
- **Los límites:** los libros de Kindle van con candado y no se abren; los audiolibros de Audible y Spotify se pueden contar y controlar, como la música; de la lectura en Kindle no llega ningún aviso.
- **Lo que las une:** canciones que nacieron de un libro, música de la época sin letra para leer, y un Corte del año con las dos.
- **Poco conocido:** las letras «para dislexia» ayudan poco según los estudios; más espacio entre letras y renglones ayuda más.
- **Siguiente paso:** ya hay repositorio (`Libros`); el estado va allá.

## Banco de ideas (sin compromiso; el autor escoge)
- **Propuestas del 26-dic:** ~~despertar y dormir, más lugares para el Viaje y widget con lo que suena~~ (hechas en la 2.5); Android Auto.
| Idea | Por qué | Esfuerzo |
|---|---|---|
| Árbol de una canción: samples, covers y quién la versionó (MusicBrainz) | Lleva la ⓘ a otro nivel | Medio |
| Widget: hoy, racha e hito más cercano | Presencia diaria | Bajo |
| Corte entre dos personas: comparan archivos, sin servidor | Social sin ceder datos | Medio |
| Aviso de lanzamientos de tus artistas (MusicBrainz) | Utilidad semanal | Bajo |
| Disco de hueso: grabar una nota de voz sobre una canción, como los discos en radiografías | Memoria íntima, objeto único | Medio |
| Cadáver exquisito: varias personas pintan la misma canción por turnos y se arma una sola pieza | Arte colectivo sin servidor, por archivo | Medio |
| Concierto de sala: la Escena en el televisor y el celular como instrumento | Performance en vivo | Alto |
| Limpieza de biblioteca: duplicados y etiquetas malas | Ordena los archivos locales | Medio |
| Conciertos: marcar a cuáles fuiste | Otra capa de la historia | Bajo |

## Preguntas para el autor (con lo que se decidió mientras tanto)
- ¿El nombre definitivo es Like Music? Se usa ese; el identificador de Android es `com.likemusic.app` y **no se puede cambiar** después de publicar sin perder datos.
- ¿Una escucha cuenta desde los 30 segundos? Se usó esa regla (la de Spotify). Se cambia en `cuenta()` de `metricas.js` y nada más.
- ¿Un cover de otro artista es la misma canción? Hoy no: es otra obra. Se puede unir a mano.
- ¿Edad mínima de 13 años? Se puso 13 en el texto de privacidad (`privacidad.js`).
- La estética de entrada es Cosmos, por el wallpaper del autor. Viñeta sigue disponible.
- ¿Un correo público de contacto? Google Play lo pide. Mientras tanto la privacidad enlaza la página del proyecto.

## Pedidos del autor (26-dic-2026, noche)
| Pedido | Estado | Dónde quedó |
|---|---|---|
| Que la web no necesite extensiones | ✅ 3.4.0 (falta oírlo en una conexión de casa) | `disquera.js`, `canales.json`, `toca.js`. Copiar las páginas ajenas no se puede: el navegador lo prohíbe y sus reglas también |
| Más temas y formas para las carátulas | ✅ 3.4.0 | `temas.js`: catorce temas y diez formas. Tocar la carátula los abre |
| Un locutor virtual con el DJ, en todo: archivos, otras apps y radio | ✅ 3.5.0 (falta oírlo en un aparato) | `locutor.js`: tres maneras de hablar, cada cuánto, y «Tu programa». En Spotify web la canción espera, porque no deja bajar su volumen |
| La radio muda en la web | ✅ 3.5.0 | `tocarEmisora` en `reproductor.js` |
| La app de libros se llama Like Book, definitivo | ✅ | Repositorio `Libros` |
| Imágenes más nítidas | ✅ 3.6.0 (falta verlo en su celular) | `lente.js`: primero baja a 30 cuadros y solo después la nitidez, con un piso; repaso final en `sombras/afinar.glsl`. Carátulas por tamaño |
| El buscador a la mano en el reproductor | ✅ 3.6.0 | `alcance.js`: también en escenas, cine, letra, karaoke y Mando |
| Optimizar | ✅ 3.6.0 el arranque · 🔄 sigue en la fase 11 | `sembrarAnalisis` en `identidad.js` |
| Sentimiento de la canción, estéticas e impresión épica | ✅ 3.7.0 (falta verlo en su celular) | `sentimiento.js`, `emocion.js`, `velo.js`, `obertura.js` |
| Voces más reales, dos por app, y cómo se hacen | ✅ Like Music 3.7.0 · 🔄 Like Book 1.6.0 (falta que el autor las oiga) | `garganta.js`, `fonemas.js`, `docs/VOCES.md` |
| Colección de voces | 🔄 cuatro recetas y «A tu medida»; guardar varias propias, fase 5 | `RECETAS` en `garganta.js` |
| Qué pide la gente en apps de música y de libros | ✅ | `docs/LO-QUE-PIDE-LA-GENTE.md`; lo que faltaba y cabía entró en la 3.7.0 |
| No usar al Alma para todo: también Mr Music y otros nuevos (27-dic) | ✅ 3.8.0 y Like Book 1.6.1 | `compania.js`: once personajes. La canción llama a quien le queda; en Estética se puede escoger a alguien |
| Juegos dentro de la escena, parecidos a los de teclas y ritmo, armados con tu música y propuestos solos | ✅ 3.8.0 (falta jugarlo en un celular) | `desarme.js` y `juegos.js`: Teclas, Destellos, Pasos, Salto y Rueda |
| Voces menos robóticas: Roble es la mejor de hombre pero le falta; las dos mujeres suenan mal. Aprender de ChatGPT, Claude y otros (27-dic) | ✅ 3.9.0 y Like Book 1.7.0; falta que el autor las oiga | `docs/VOCES.md`: motor nuevo, timbre y melodía por separado |
| El Cine mientras se conduce: nadie quiere oír música estando quieto (27-dic) | ✅ 3.9.0; falta en un carro | `carretera.js`: quien maneja tiene un paisaje que rueda con la canción (sierra, mar, bosque o ciudad según el sentimiento), sin caras, letra ni destellos; los pasajeros, el Cine completo. Se quitó «Estamos quietos» |
| Terminar la fase 1: las escenas responden al dedo (27-dic) | ✅ 3.10.0; falta el dedo en un celular real | `dedos.js` |
| Fase 3: la radio con todo lo que ya tienen las canciones (27-dic) | ✅ 3.10.0; falta oírla en un celular real | `vivo.js`, `dial.js`, `radio.js`, `juegos.js`, `Sintonia.java` |
| Fase 4: YouTube, Spotify y las demás se disfrutan desde aquí (27-dic) | ✅ 3.11.0; falta un celular real | `prestada.js`, `partitura.js`, `aqui.js` |
| Una canción que la app no puede oír también lleva sus golpes | ✅ 3.11.0: 9 de 10 canciones de prueba tenían medida su misma grabación | `partitura.js`, con AcousticBrainz |
| Listas de Spotify | ✅ 3.11.0 suenan en su reproductor y cada canción se cuenta aparte · ⏳ probarlas con una sesión abierta | `aqui.js`, `otraPieza()` |
| Fase 5: karaoke que graba, afina y se canta a dúo (27-dic) | ✅ 3.12.0; falta un celular real con micrófono | `cantar.js`, `karaoke.js`, `altura.js` |
| Tu tono: la app aprende hasta dónde llega tu voz y propone el tono de cada canción | ✅ 3.12.0 | `rangoDe`, `tonoPara` |
| Mesa DJ: capas, voz de una con música de la otra, tonos que casan, caja de golpes | ✅ 3.12.0; la separación es aproximada | `mesa.js`, `dj.js` |
| Varias voces propias y su código para la app hermana | ✅ 3.12.0 · ⏳ Like Book 1.8.0 | `codigoVoz`, `leerCodigoVoz` en `garganta.js` |
| Fase 6: que suene mejor sin tocar nada: por aparato, por la hora y con todas las canciones al mismo volumen (27-dic) | ✅ 3.13.0; falta un celular real | `perfiles.js`, `sonido.js`, `Sonido.java` |
| Ecualizador a oído: dos versiones de tu canción, a ciegas y al mismo volumen | ✅ 3.13.0 | `escoger.js` |
| Bajos en parlantes pequeños y espacio de cuarto para audífonos | ✅ 3.13.0; en Android solo archivos propios, apagado de entrada | `Fino.java`, `ponerFino` |
| Sin silencios entre canciones | ✅ 3.13.0; archivos propios | `planSeco` en `fusion.js` |
| Tu gusto por género | ✅ 3.13.0 | `dinamico.js` |
| «Menos charla»: la radio baja sola cuando dejan de poner música | ✅ 3.14.0; falta una emisora real en un celular | `pasoCharla` en `app.js`, `ServicioMusica.java` |
| Fase 7: deshacer en todo lo que quita algo | ✅ 3.14.0 | `avisar(t, volver)` |
| Deslizar, escoger varias y ordenar a mano | ✅ 3.14.0; faltan dedos reales | `mano.js` |
| Traer y llevar listas (CSV, M3U, texto) | ✅ 3.14.0 | `listaAjena`, `escribirM3u` |
| No poner un género entero | ✅ 3.14.0 | `vetada`, `GENERO_DE` |
| Fase 8: menos pestañas y botones; todo sigue estando, en «Más» y en «Buscar» | ✅ 3.15.0 | `PESTANAS` en `camino.js`, `cabos` y `vMasCancion` en `vistas.js`, `FUNCIONES` en `buscador.js` |
| El Mando se llama «Tus apps»; «Diseños» sigue en Inicio | ✅ 3.15.0 | `mando.js`, `vInicio` |
| Música para leer, pedida desde un libro o desde «Calma y sueño» | ✅ 3.15.0; falta oírla en un celular | `leer.js`, `hermana.js` |
| Un libro que se siente como la canción | ✅ 3.15.0; solo con la app en español, porque los libros lo están | `vLibroAsi`, `LIBROS_S` |
| Fase 9: Mr Music se asoma por el borde cuando tapa algo | ✅ 3.16.0 | `acomodarBola` en `bola.js` |
| Pantallas vacías con personaje y un botón que sirve; espera animada | ✅ 3.16.0 | `.vacio` y `.busca` en `estilos.css` |
| Un solo reproductor a la vez en Inicio | ✅ 3.16.0 | `vigilarSigue` en `app.js` |
| Siete estéticas, de día y de noche, de 360 px a la tele | ✅ 3.16.0 en Chromium; faltan aparatos reales | bloque «3.16» de `estilos.css` |
| Fase 10: «A tu manera», ocho maneras de uso con un toque | ✅ 3.17.0 | `MANERAS` en `acceso.js`; ficha en `accesible.js` |
| Una sola mano y toques firmes | ✅ 3.17.0 | `mano` y `pulso` en `acceso.js`; bloque «3.17» de `estilos.css` |
| Nada se dice solo con color; letra al 200 % en 320 px | ✅ 3.17.0 | bloque «3.17» de `estilos.css` |
| La alarma también vibra | ✅ 3.17.0; ⏳ probar en celular | `Tacto.insistir` |
| Fase 11: el globo de la radio solo se dibuja si algo cambia | ✅ 3.18.0; 66 % → 2 % de procesador en Chromium | `montarGlobo` y `.onda-g` |
| Ahorro automático con 20 % de batería o el ahorro del celular | ✅ 3.18.0; ⏳ medir en celular | `AHORRO` y `tocaAhorrar` en `lente.js`; `avisarEnergia` en `MainActivity` |
| APK a la mitad | ✅ 3.18.0; ⏳ abrirlo en un celular, sobre todo la cuenta de Google | R8 y `android/app/reglas.pro` |
| La web trae un idioma, no nueve | ✅ 3.18.0 | `dist/idiomas/`, `cargador` en `tools/idiomas.mjs` |
| Copias en ZIP; las de antes siguen abriendo | ✅ 3.18.0 | `enZip` en `importar.js` |
| Las voces siguen bajando donde se cortaron | ✅ 3.18.0 | `bajarGarganta` |
| Prueba con personas con discapacidad y con TalkBack | ⏳ | `docs/PARA-TODAS-LAS-PERSONAS.md` |
| Fases nuevas: sonido, funciones y mecánicas, y diseño e interfaces, para las dos apps (27-dic) | ✅ en el plan | `docs/FASES.md`, fases 6, 7 y 9 |
| Neurociencia y psicología para concentrarse y estar tranquilo | ✅ el puente, con fuentes · 🔄 sigue en Like Book 1.6.0 | Calma y el mismo documento |
| La semilla son Like Music y Like Book, con los puentes a la vista (27-dic) | ✅ en el plan | `docs/ECOSISTEMA.md` |
| Fases 12 a 19: idiomas, traductor, taller de investigar y de escribir, publicar y otra vuelta de rendimiento (27-dic) | ✅ hechas | `docs/FASES.md` |
| Un idioma, cantando: la canción espera a que se llene el hueco (fase 24) | ✅ 3.23.0; pide canciones con letra sincronizada | `hueco.js` |
| Locutor y narrador, mujer y hombre, en otros idiomas (fase 25) | ✅ 3.24.0: inglés, portugués, francés, italiano y alemán · ⏹ neerlandés, catalán e indonesio, no hay modelo abierto · ⏳ que los oiga gente de cada lengua | `garganta.js`, `lecturas.js`, `docs/VOCES.md` |
| Rendimiento, segunda vuelta (fase 26) | ✅ 3.24.0; ⏳ confirmarlo en celulares reales | `sw.js`, `hayBase` en `trivia.js` |
| Descubrir sin que salga siempre lo mismo: «Otro barrio» (fase 28) | ✅ 3.25.0 · ⏳ la opinión del autor con su música | `barrio.js` |
