# Relevo · Like Music (28-dic-2026, versión 3.26.0)

> **Expediente (28-dic):** los diecisiete documentos están en `docs/expediente/`; los de negocio y derechos, en `privado/`, que no se sube. La página oficial es `web/oficial/` y la arma `tools/oficial.mjs`. **Lo que sigue, en orden:** otra IA audita (`06-PROMPT-DE-AUDITORIA.md`) y deja sus notas en `docs/auditorias/` · se arreglan · se cierra el plan de negocio · se muda lo privado a un repositorio privado.

## Prompt para retomar
> Mira primero `docs/COORDINACION.md`: puede haber otra IA trabajando a la vez. Eres la IA a cargo de **Like Music** (repositorio `Like-Music`), con otras tres que se relevan. Lee `docs/RELEVO.md`, `docs/PLAN-VIVO.md` y la skill `like-music-desarrollo`. Sigue con lo primero que esté 🔄 o ⏳, corrige de inmediato lo que reporte el autor y al cerrar actualiza plan, bitácora y este relevo.

## Propósito
Centralizar dónde se escucha música y contar bien: una canción es **una** aunque tenga muchas versiones.

## Reglas del autor
- Tres propósitos: cada versión profesional y completa; diseño original (inspirarse, no copiar; ningún material ajeno entra); atractiva, intuitiva y profunda.
- Verificar por sintaxis y conexión de archivos. Pruebas largas solo cuando él las pida o en la auditoría final. No se audita a las otras IA.
- **Unir a `main` (26-dic):** el autor dijo «sí, siempre» para esta app. Una versión terminada y con las pruebas en verde se une por PR sin volver a preguntar; así la web pública queda al día. Nunca directo a `main` ni con `--force`.
- **Minimalismo de las acciones (26-dic):** la gente busca lo más rápido y no quiere añadir nada. Un toque, buenos valores de fábrica y lo opcional en Ajustes.
- Poco chat, casi nada de capturas. Avisarle si algo pide más esfuerzo u otro modelo.
- Registro corto con estados. Español de Colombia, para todo público.

## Estado
- **El plan por fases: `docs/FASES.md`.** Manda sobre el orden de lo que sigue.
- **3.26.0 (28-dic):** fase 30, «El baúl» (`baul.js`): los recuerdos de cada canción, con foto y voz, en orden de vida. **No se ha probado** en un celular real (cámara, micrófono y compartir la postal).
- **3.25.0 (28-dic):** fase 28, «Otro barrio» (`barrio.js`): la música que no se ha oído, como una calle. Los vecinos los da ListenBrainz, sin cuenta. **No se ha probado** en un celular real ni con el historial del autor.
- **3.24.0 (28-dic):** fases 25 y 26: voces propias en seis idiomas (`lecturas.js` y `garganta.js`, iguales en Like Book) y la web que abre con la copia guardada (`sw.js`, `alDiaWeb` en `hermana.js`). **Las 26 fases están hechas.** Queda lo que solo se ve en aparatos reales, que gente de cada lengua oiga las voces, y la opinión del autor.
- **3.17.0 (27-dic):** fase 10, para todas las personas, junto con Like Book 1.13.0. Sigue la fase 11, livianas.
- **3.19.0 (28-dic):** el perfil (`ficha.js`, igual en Like Book). 
- **3.22.0 (28-dic):** fase 22 (atril, aprender música, grabadora y pedirle un tema a Mr Music). Sin probar en un celular real: el micrófono con un instrumento de verdad. Sigue la fase 23.
- **3.21.0 (28-dic):** fase 18 (la letra en tu lengua, cantar lo tuyo, artistas por país, nombres para otra app), junto con Like Book 1.25.0. 
- **3.20.0 (28-dic):** Infinite Tree (`arbol.js` y `raices.js`, iguales en Like Book). **Siempre gratis:** no se proponen cobros. Qué sigue: `docs/FASES.md`, desde la 18.
- **3.18.0 (27-dic):** fase 11, livianas, junto con Like Book 1.14.0. Las once fases están hechas. Queda lo que solo se ve en aparatos reales (APK recortado con R8, batería, TalkBack, carro) y la opinión del autor.
  - **Reglas y guion de prueba:** `docs/PARA-TODAS-LAS-PERSONAS.md`, igual en los dos repositorios.
  - **Una manera nueva** se agrega en `MANERAS` (`acceso.js`) con ajustes que existan en `ACCESO_BASE`; una prueba lo revisa.
  - **Sin probar:** TalkBack, la vibración de la alarma y el uso por una persona con discapacidad.
- **3.16.0 (27-dic):** fase 9, diseño e interfaces, junto con Like Book 1.12.0.
  - **Vacíos:** toda pantalla sin contenido lleva `<cara-de quien="…">`, una frase y un botón. La que cargue usa `class="nota busca"`.
  - **Mr Music:** `acomodarBola()` lo recoge al borde si tapa texto o botones. Se vuelve a mirar al desplazar, al girar y al pintar.
  - **Sin probar:** un celular, una tablet, una tele y un carro de verdad.
- **3.15.0 (27-dic):** fase 8, todo con todo y menos, junto con Like Book 1.11.0.
  - **Pestañas:** Inicio, Biblioteca, Buscar, Radio y Tú. Lo demás cuelga de una de ellas en `MADRES` (`camino.js`). Una pantalla nueva necesita madre ahí y una línea en `FUNCIONES`; el sexto dato en 1 la deja buscable sin ponerla en el mapa.
  - **Donde suena la canción** solo van seis botones (`cabos`). Lo demás entra en «Más» (`vMasCancion`).
  - **`hermana.js` es igual en las dos apps:** en la web se hablan por un canal del navegador; en Android, con `likemusic://` y `likebook://`, que solo aceptan las rutas escritas en `MainActivity`.
  - **Cuando el narrador de Like Book habla, la música baja y no se corta:** `ServicioMusica` no vuelve a pedir el turno del sonido mientras está bajita.
- **3.14.0 (27-dic):** fase 7 en Like Music, funciones y mecánicas.
  - **Deshacer:** `avisar(texto, volver)` pone el botón y la tecla U. Toda función nueva que quite algo debe pasar `volver`.
  - **La mano (`mano.js`):** deslizar una fila (derecha: después de esta; izquierda: a una lista, o quitar si ya estás en una), dejar el dedo quieto para escoger varias, arrastrar para ordenar. Solo reacciona a filas con `data-ob`; todo tiene su botón.
  - **Listas de otras apps:** `listaAjena()` y `escribirM3u()`. Lo que no está en los archivos guarda su nombre en `ajustes.nombresL` y suena en línea.
  - **Género vetado:** llave `g:<id>` en `vetos`; pregunta por `GENERO_DE`.
  - **Menos charla:** `pasoCharla()`; en Android la orden `charla` caduca sola a los 6 s. Solo con la app a la vista y en la web solo con emisoras que dejan medir su sonido.
- **3.13.0 (27-dic):** fase 6 en Like Music, el sonido. Sigue su parte en Like Book (1.9.0) y después la fase 7, funciones y mecánicas.
  - **Se enciende solo** para quien nunca lo tocó (`sonidoAlDia`): cada aparato arranca con su recomendado al 60 % (`deFabrica`) hasta que la persona mueva algo. En el iPhone no, porque un sonido retocado se calla al bloquear la pantalla.
  - **Todo pasa por `perfilTotal()`**: aparato + canción + gusto del género + noche + lo que se sube una grabación suave (`alza`). En Android hace lo mismo `Sonido.perfil()`; `pruebas/retrato.sh` compara las cuentas.
  - **Al mismo volumen:** `cambioDeFuerza()` calcula cuánto más fuerte se siente un perfil. Lo usan «Oír sin cambios» y «Escoge con tu canción» (`escoger.js`).
  - **`Fino.java`** fabrica bajos por armónicos y espacio de cuarto en `Motor`, solo si se encienden. `pruebas/fino.sh` lo mide.
  - **Meta de volumen:** −14 LUFS (antes −18).
  - **Comprobado:** 107 pruebas, nueve idiomas, los dos guiones y Chromium a 393 y 1280. **Sin probar:** un celular real, el salto de silencios en Android y cómo suenan los bajos en un parlante de verdad.
- **3.12.0 (27-dic):** fase 5 en Like Music: karaoke que graba, tu tono, dúo, capas en la mesa y voces guardadas. Sigue su parte en Like Book (1.8.0) y después la fase 6, el sonido.
  - **El tono:** `altura.js` (`Altura`, puro) corre dentro de un hilo de sonido (`nodoHilo`) en la web y en la mesa, y en un obrero (`tratar`) para archivos completos. En Android el tono lo mueve el sistema.
  - **Grabarse:** `cantar.js`. Cada pedazo de voz guarda la hora del micrófono y la posición de la canción; la mediana de esa diferencia dice dónde va. Si se repite un verso, queda el último. «A tiempo» corrige la demora del aparato y se recuerda.
  - **Al probar el ritmo en la web** hay que llamar `refrescarSonido()` después de `aplicarMezcla()`, que solo le habla a Android.
  - **Comprobado:** 104 pruebas; nueve idiomas; en Chromium, a 393 y 1280, con una voz sintética que canta la canción de prueba: queda a menos de 15 ms, también con el tono en +2 y el ritmo al 90 %. En la mesa, al callar la voz bajó 42 dB en una canción sintética; en música real el resultado es menor.
  - **Sin probar:** un micrófono de verdad, un celular modesto con canciones largas y la demora real de cada aparato con audífonos inalámbricos.
- **3.11.0 (27-dic):** termina la fase 4, las otras apps desde aquí.
  - **El reproductor propio para lo ajeno:** `prestada.js`. `#/sonando` sirve igual para un archivo, la radio o lo de otra app. En la web, la ventanita oficial (`#aqui`) se acomoda encima de `#aqui-sitio`: **nunca se cambia de padre**, porque el navegador la recargaría y la canción empezaría de nuevo.
  - **Los golpes sin oír:** `partitura.js`. La web no puede oír a YouTube ni a Spotify; AcousticBrainz guarda el momento de cada golpe de millones de grabaciones. Orden: tu archivo de la misma canción, la grabación que dura lo mismo (1,6 s de tolerancia), lo aprendido la vez pasada y, si no hay nada, la velocidad y la letra. Con lo armado (`hecha`) no se calcula cuánta fuerza tiene la canción: `perfilDe()` devuelve null.
  - **Pegar un enlace:** en el buscador, en «Buscar» del reproductor o con «Pegar un enlace». Canciones de cinco páginas; listas de YouTube (se vuelven la fila) y de Spotify (suenan en su reproductor). En Android, lo de YouTube se ve aquí y lo demás se abre en su app.
  - **La página de cada app:** `#/app/<servicio>`, desde el Mando. Solo en la web; en Android se abre la app.
  - **Comprobado:** 101 pruebas; nueve idiomas sin faltantes; los golpes contra el sonido real de «Discipline» (disco de licencia libre): 20 ms de diferencia en toda la canción; con otra versión, 5 s más larga, se corren, por eso la tolerancia. En Chromium, Spotify de verdad (fragmento de 30 s) y YouTube simulado con su mismo protocolo, en celular y computador.
  - **Sin probar:** celular real; YouTube de verdad (desde aquí no deja reproducir); Spotify y Deezer con sesión abierta; las listas de Spotify sonando.
- **3.10.0 (27-dic):** termina la fase 1 (el dedo en las escenas) y la fase 3 (la radio).
  - **Oír antes:** la app oye la emisora unos 2,4 segundos antes que la persona. En la web, al empezar un juego la emisora se devuelve ese rato (`devolverEmisora()`, un retraso con fundido); en Android, `Sintonia` guarda hasta 3 segundos en la salida y manda cada medida con la hora en que se va a oír. `vivo.js` saca de ahí el paso, las notas y si están hablando.
  - **Un toque:** «Una para mí» sale de los géneros de quien oye; los demás botones, de los doce sentimientos. Si la emisora no contesta, sigue la otra, hasta cuatro veces.
  - **Dial y lista:** `dial.js`. La lista de lo que ha sonado sale de las escuchas; no guarda nada nuevo.
  - **Dedos:** `dedos.js`, en todas las escenas menos las que ya usan el arrastre (y Luz).
  - **Comprobado:** 99 pruebas; nueve idiomas sin faltantes; el oído, con 14 grabaciones reales distintas de 40 segundos y las dos fórmulas (web y Android): con ritmo claro la seguridad del paso va de 0,28 a 0,75 y en charla de 0,02 a 0,14; la música muy suave o sin batería (ambiente, y una de reguetón con mucha voz) queda en 0,12 a 0,20 y a ratos se toma por charla; en Chromium con una emisora simulada, 77 notas cayeron a 0 ms del sonido; dial, lista y juego con teclado.
  - **Sin probar:** celular real (la salida de 3 segundos cambia según el equipo), audífonos sin cable, y emisoras que no dejan oír su sonido en la web: ahí el juego va con un compás parejo y lo dice.
- **3.9.0 (27-dic):** voces nuevas (`docs/VOCES.md`) y cine de carretera (`carretera.js`). El plan tiene ahora once fases: se agregaron sonido (6), funciones y mecánicas (7) y diseño e interfaces (9).
- **3.8.0 (27-dic):** la compañía y los juegos dentro de la escena (fase 2).
  - **La compañía:** `compania.js`, igual en Like Book. Diez personajes nuevos dibujados con trazos (Mr Music, Media Luz, Roble, Compás, Rebobina, Candela, Onda, Surco, Faro y Marea) y el Alma, que queda para el cosmos y el teatro. `quienSale(escena, vibra)` reparte; `<cara-de quien="mr">` pone un retrato en cualquier parte.
  - **Los juegos:** una capa (`#j-capa`) encima del cine o de cualquier escena, sin parar la función. `desarme.js` (puro) vuelve notas la canción: golpes, cuándo; melodía, dónde; fuerza, cuántas. Tres grados que se acomodan solos a quien juega. Se propone un juego cuando se acerca lo más fuerte; tras cinco avisos sin tocar, no insiste. Atrás sale del juego y no de la escena.
  - **Comprobado:** 95 pruebas; nueve idiomas sin faltantes; en Chromium los cinco juegos con un robot que toca a tiempo, en el cine y en seis escenas, a 60 cuadros; teclado, aviso, cambio de canción y salida.
  - **Sin probar:** jugar con el dedo en un celular real y con audífonos sin cable (el corrimiento de «Cuadrar luces y letra» también vale aquí); el control de una tele real.
- **3.7.0 (27-dic):** la app lee qué siente cada canción y las voces propias.
  - **Sentimiento:** `sentimiento.js` (puro) cruza sonido, letra, género y las medidas de AcousticBrainz, y saca doce sentimientos, uno por parte. `emocion.js` es su pantalla (`#/siente`): dice por qué y se deja corregir. `velo.js` lo pinta: la luz (en `comun.glsl`, `sentir()`), el aire y un objeto que viaja por toda la película, dibujado a la manera de cada estética. `director.js` escoge lugares vecinos y termina donde empezó.
  - **El puente (Calma):** de como estás a como quieres estar, con el principio iso.
  - **La apertura:** `obertura.js`, una por estética; un toque la salta y sale como mucho cada media hora.
  - **Voces propias:** `garganta.js` (motor y recetas) y `fonemas.js` (cómo se lee el español). Roble, Media Luz y «A tu medida». 20 MB que se bajan una sola vez de `voces/`. Cómo se hicieron: `docs/VOCES.md`.
  - **De la investigación (`docs/LO-QUE-PIDE-LA-GENTE.md`):** azar sin repetir, «No ponerla más», ordenar y buscar en las listas, varias listas a la vez.
  - **Comprobado:** 93 pruebas; nueve idiomas sin faltantes; en Chromium, una canción de prueba con cinco sentimientos escritos a propósito, bien leída, en cinco estéticas.
  - **Sin probar:** cómo le suenan las voces a una persona y qué tan rápido van en un celular; la bajada dentro de la app de Android; AcousticBrainz en vivo (desde aquí MusicBrainz contestó 503).
- **3.6.0 (27-dic):** escenas nítidas, buscador a la mano y arranque más rápido. El celular del autor dibujaba las escenas a 200 píxeles de ancho: el lienzo y el lente se achicaban a la vez, y los atrasos no eran por la imagen. `ceder()` en `lente.js` ahora baja a 30 cuadros primero, tiene piso y devuelve la nitidez si achicar no ayudó.
- **3.5.0 (26-dic):** unida a `main`. El **locutor** (`locutor.js`): una voz opcional que presenta lo que suena en archivos propios, en las páginas de adentro, en las otras apps (Android) y en la radio. Mira la letra y termina antes del primer verso. «Tu programa» escoge las canciones y dice por qué va cada una. **Corregido: la radio no sonaba en la web desde la 2.7.0**, porque un comentario se había tragado código; hay una prueba que lo impide. ⏳ Falta oírlo con una voz de verdad: aquí se probó con una simulada.
- **3.4.0 (26-dic):** unida a `main`. La web sin extensión. `disquera.js` busca la canción en el canal oficial de cada artista (18.589 en `canales.json`, sacados de Wikidata) con el reproductor oficial de YouTube; si un video no se deja poner adentro, busca otro. `toca.js`: mezclas de un toque. `temas.js`: catorce temas del reproductor (`marco`) y diez formas de carátula (`forma`). ⏳ Falta confirmar la reproducción en una conexión de casa: desde el servidor de trabajo YouTube niega muchos videos.
- **3.3.1 (26-dic):** un toque y suena: si la canción no está en una página, prueba sola con las demás, y si Spotify solo da el fragmento, se pasa a YouTube cuando existe. La extensión queda en Ajustes, como opción. Unida a `main`.
- **3.3.0 (26-dic):** unida a `main` con la 3.3.1.
  - **Nuevo:** en la web, YouTube, Spotify, SoundCloud, Deezer y Apple suenan adentro y cuentan (`aqui.js`); extensión para las páginas completas (`extension/`); listas por género; mapa que se explora; escena Tinta; el Alma de la fiesta; logo nuevo; invitar con código.
  - **Comprobado:** 78 pruebas; nueve idiomas sin faltantes; Spotify y SoundCloud reales dentro de la app; la extensión real en Chromium con una página de música simulada: contó, pausó, siguió, saltó y guardó al cerrar la pestaña.
  - **Sin probar:** la extensión en las ocho páginas con una cuenta real; Spotify con sesión abierta adentro (sin ella solo da 30 segundos y no cuenta); Deezer con sonido; celular, tablet, tele y carro reales.
  - **Límites reales:** Apple Music no avisa cuándo suena: se suma a mano. Tidal y Amazon no dan reproductor abierto: van por la extensión. Wikidata solo conoce el video de una parte de las canciones; el enlace pegado queda guardado.
- **3.2.0 (26-dic):** arreglo de los congelamientos. Entregada en APK.
- **3.1.0 (26-dic):** en la rama `claude/epic-darwin-sdneeh`, **sin PR**. Unirla pide permiso nuevo.
  - **Nuevo:** Like Music en la tele: inicio propio, control remoto, Cine en reposo, Fiesta y traer canciones, letras y copias por wifi. `tele.js` y «En la tele» en `docs/EXPERIENCIAS.md`.
  - **Comprobado:** 73 pruebas; nueve idiomas sin faltantes; en Chromium a 960×540 con flechas por 18 pantallas, sin errores; Fiesta, letra recibida y reposo con un Android simulado; el recibidor de Java con un navegador de celular real subiendo dos archivos (uno con tildes); APK firmada y lint sin errores.
  - **Sin probar:** una tele real. En especial: fluidez de las escenas en teles modestas, el teclado en pantalla, guardar en la tele lo que llega y leer una USB.
- **3.0.0 (26-dic):** unida a `main` con su permiso (PR #11). Incluye lo que era la 2.8.
  - **Nuevo:** marca del autor, siete estéticas, director con doce vibras, elenco que baila y actúa, siete escenas con sombra propia, juegos, Calma, Oír colores, bolita de Mr Music, luces de fondo, Jam, mezcla sola, tambor para cuadrar, modo carro y reconocedor más rápido. `docs/EXPERIENCIAS.md`, `docs/JAM.md`.
  - **Comprobado:** 70 pruebas; los nueve idiomas sin faltantes (550 textos nuevos); en Chromium, celular, acostado y computador, sin errores; cambio de canción en el cine; reconocer con micrófono simulado; axe-core; APK firmada y lint sin errores.
  - **Sin probar:** celular, tablet y carro reales. En especial: Android Auto, enviar la pantalla, el Jam entre dos celulares, y la mezcla con la pantalla cerrada.
  - **Quien venía de Viñeta de entrada pasa a Cosmos** una sola vez, con aviso; quien había escogido otra la conserva.
- **2.7.0 (26-dic):** PR #10 (2.6 y 2.7) unido a `main` con su permiso.
  - **Nuevo:** DJ, estudio, Mr Music, cine, «Lo que sigue», tablet, reconocedor y escenas en la radio. El detalle por pedido está en `docs/PLAN-VIVO.md`.
  - **Los cortes en segundo plano:** al ceder el sonido un momento (una llamada, un aviso) el servicio dejaba de estar en primer plano y no lo recuperaba; además no volvía si Android lo cerraba, y la radio se rendía al minuto. Ahora recupera el primer plano, vuelve solo, insiste con la emisora y sigue la cola con la pantalla cerrada. Si Android la cierra, Inicio explica qué permiso dar según la marca.
  - **La letra corrida:** el tiempo se sumaba de a medio segundo sin preguntar la posición real. Ahora hay un reloj anclado a la posición. Con archivos propios la letra se cuadra sola con la voz; en lo demás, con un toque.
  - **Comprobado:** 61 pruebas; navegador en teléfono y tablet, con Android simulado; axe-core en 38 pantallas y al 200 %; el reloj avanzó 3.000 ms en 3.006; APK firmada y lint sin errores.
  - **Sin probar:** nada de esto en un celular o tablet reales. En especial: horas de música con la pantalla cerrada, `ext-fila` en cada app y la página de lo que suena de las emisoras contra emisoras reales (desde aquí la red no dejó).
  - **Límites:** Android no da por partes la canción de otra app; un video de YouTube se detiene con la pantalla apagada; en la web, las escenas siguen la radio solo si la emisora lo permite.
- **2.6.0 (26-dic):** «Hazlo»: PR #9 (2.5) unido a `main` con su permiso.
  - **Accesibilidad** (`#/accesible`): texto hasta 200 %, contraste, letra sencilla, espacio, botones grandes, menos movimiento, escenas sin destellos, mono, anuncio de cada canción y atajos.
  - **Ver y sentir** (`#/sentir`), **modo fácil** (`#/facil`) y **hablarle a la app** (tecla V, o mantener pulsado el ícono en Android).
  - **Comprobado:** 57 pruebas; axe-core en 34 pantallas, también al 200 %, y cinco de ellas en las 4 estéticas, claro y oscuro. Quedan: las barras por hora de Métricas miden 16 px de ancho (lo recomendado es 24) y avisos de nombre en Métricas, Museo, Calendario y Estéticas; APK firmada y lint sin errores.
  - **Sin probar:** TalkBack, el reconocedor de voz y la vibración en un celular. Ninguna persona con discapacidad la ha revisado: eso vale más que cualquier prueba automática.
  - **Sigue:** 2.7, modo DJ, estudio y Mr Music (`docs/PLAN-VIVO.md`). La app de lectura: diseño en `docs/APP-DE-LECTURA.md`; ya va en 1.0.0 en el repositorio `Libros`.
- **2.5.0 (26-dic):** «Si hazlo»: PR #8 (2.4) unido a `main` con su permiso. PR #9 unido a `main`.
  - **Ecualizador que escucha:** cada canción se mide aparte (volumen, contraste y diez zonas) y se acerca a lo usual en su género. Quien ya usaba «Ajustar el sonido» lo recibe encendido; se apaga en Sonido.
  - **Video:** solo con el reproductor de YouTube y solo cuando la persona lo abre. Spotify y Android no entregan video de otras apps.
  - **Dormir y despertar**, **widget** de lo que suena en cualquier app, y **Bosque, Órbita y Vuelo**.
  - **Comprobado:** 53 pruebas; Java y JavaScript miden igual (0,00 dB) y el volumen coincide con ffmpeg; en Chromium a 412×860, medir y corregir archivos, video con un YouTube simulado, alarma que suena a su hora y las tres escenas, sin errores; APK firmada y lint sin errores.
  - **Sin probar:** YouTube real dentro de la app, y en un celular: la alarma con la app cerrada, el widget, la pantalla completa del video y la medida de otras apps, que depende de cada fabricante.
- **2.4.0 (26-dic):** «únelo a main y empieza la 2.4». PR #7 (2.3) unido a `main` con su permiso. PR #8 unido a `main`.
  - **Buscador de todo** (`#/buscar`, tecla «/»): lo propio sale con cada letra; las emisoras, al dejar de escribir; el catálogo mundial, solo con un botón.
  - **Video de la escena:** el botón de la cámara en cualquier escena. Se dibuja cuadro por cuadro, así sale parejo aunque el celular sea lento. Empieza solo cerca del cambio más fuerte. Si la música es de otra app, sale en silencio.
  - **Comprobado:** 50 pruebas; las 17 escenas filmadas en Chromium (H.264, 1088×1920) y decodificadas con ffmpeg; sonido Opus real y AAC armado aparte; cancelar a medias; emisoras y catálogo reales; lint y APK firmada.
  - **Sin probar en un celular:** cuánto tarda en crear un video, el AAC del sistema (`Cinta.java`), guardar en la galería y compartir a otras apps.
- **2.3.0 (26-dic):** el autor dijo que al cambiar de pestaña se pierde el hilo y que «volver» lleva a pantallas equivocadas. PR #6 (2.2) unido a `main` con su permiso.
  - **Causa:** «Volver» repetía el historial del navegador, con pestañas y escenas apiladas; una canción abierta en Biblioteca marcaba Métricas; las escenas salían siempre al reproductor.
  - **Ahora:** `camino.js` lleva un camino por pestaña. «Volver» dice a dónde va, lo nuevo empieza arriba y lo anterior queda donde se dejó. «Puentes» se llama «Ajustes» (la ruta sigue siendo `#/puentes`).
  - **Comprobado:** 48 pruebas y un recorrido de 23 pasos tocando la app en Chromium. **Sin probar:** el gesto de atrás en un celular real.
- **2.2.0 (26-dic):** el autor dijo que la radio no funcionaba y que faltaban emisoras, y pidió el viaje. PR #5 (2.0 y 2.1) unido a `main` con su permiso.
  - **Causa de la radio:** en la web sonaba; en Android fallaba el reproductor del sistema (MediaPlayer) y además el aviso de error se borraba solo. No se vio el error exacto del celular. Se cambió por un sintonizador propio.
  - **Comprobado:** 75 emisoras reales conectadas, cortadas en tramas y decodificadas sin queja (`pruebas/radio.sh`), 47 pruebas, directorio completo en navegador, viaje y carretera en navegador, lint y APK firmada.
  - **Sin probar en un celular:** la salida de sonido del sintonizador (`Sintonia.java`), las emisoras HLS (las abre el sistema) y la fluidez del viaje.
- **2.1.0 (26-dic):** el autor probó la 2.0 en su celular con más de 3.600 canciones: le encantó, y sobre todo las escenas. Pidió la lista completa sin «Mostrar más», que la app recuerde dónde iba y escenas más reales e inmersivas.
  - **Comprobado:** 45 pruebas; lista de 3.762 canciones con un Android simulado (tocar, ir al reproductor, volver, cambiar de pestaña, cerrar y abrir conservan el lugar); las cuatro escenas nuevas en vertical y acostado; lint y APK firmada.
  - **Sin probar en un celular:** la fluidez real de las escenas con lente (bajan solas la nitidez si se atrasan), mirar moviendo el celular, la vibración y la pantalla sin barras.
- **2.0.0 (25-dic):** responde al primer uso del autor en un celular real. Rama `claude/epic-darwin-sdneeh`, **sin PR** (el autor no lo ha pedido). Cada pedido con su estado está en `docs/PLAN-VIVO.md`, «Pedidos tras probar la 1.10».
  - **Comprobado:** 42 pruebas; los nueve idiomas completos (1.769 textos) en Chromium a 393×801 por 20 pantallas, sin errores ni desbordes; pantalla de 360×640 con título largo; Mando, karaoke, letras y reconocer con un Android simulado y LRCLIB y Radio Browser reales; el separador de capas da lo mismo en Java y JavaScript; lint limpio y APK firmada.
  - **Sin probar en un celular:** el sonido global (depende de cada fabricante), los controles sobre cada app, el perfil por aparato, la radio en segundo plano, las capas y el tono en vivo, y el karaoke con micrófono.
  - **Límites reales:** Android no da la antena FM a otras apps (solo se abre la app de radio si existe) ni dice el códec de Bluetooth; bajar voz o instrumentos sirve solo con archivos propios; TikTok puede no publicar lo que suena.
  - **Antes de cobrar o anunciar:** revisar con quien corresponda el uso de las letras de LRCLIB.
  - **Red social completa:** ⏳ pide servidor, moderación y dinero. Mientras tanto, «Gustos en común» compara dos personas con un código, sin servidor.
  - **No construir sin permiso nuevo:** pantalla «Fundadores», «Contar un fallo» y reto igual para todos (el autor dijo que no).
- **Desde el 25-dic manda `docs/VISION-Y-NEGOCIO.md`:** la visión del autor, lo que permite cada plataforma y el orden de las versiones. Va la 2.0: su primera parte es la 1.10.0 (inglés y portugués), unida a `main` con permiso del autor (PR #1 a #4).
- **Lanzamiento y comunidad:** 🔄 plan, fichas de Play en tres idiomas, catorce videos y catorce misiones en `docs/LANZAMIENTO-Y-COMUNIDAD.md`. AAB firmado y las imágenes de la tienda entregados al autor. Ideas propuestas, sin aprobar: pantalla «Fundadores», botón «Contar un fallo» y reto del día igual para todos.
- **Años mal en Wikidata:** se corrigen en `ANIO_BIEN` (`tools/base.mjs`); ya está «Llorando se fue» (1981).
- **1.10.0, comprobado en Chromium a 412×860:** 36 pruebas; 1.482 textos en inglés y portugués de Brasil, sin faltantes; 21 pantallas y las fichas en los tres idiomas y las cuatro estéticas, sin errores, sin textos en español y sin desbordes; el idioma se escoge en la bienvenida o en Puentes, Ajustes, y sigue al cerrar; con el sistema en alemán sale en inglés. La APK compila y pasa lint. Wikipedia probada con internet en los tres idiomas. **Sin probar:** la notificación y el widget en otro idioma en un celular real. **Conviene:** que lo lea alguien que hable cada idioma antes de Google Play.
- **1.9.0, comprobado en Chromium a 412×860:** 35 pruebas; las cuatro estéticas en claro y oscuro sin desbordes ni botones pequeños; con un micrófono simulado reconoce una canción con ruido y no inventa con una ajena; lo compartido por la web, los resúmenes y el espejo; se repitieron las rondas de cuenta, archivo propio, trivia, uniones y sonido, sin errores. Con 100.000 escuchas, y el procesador frenado cuatro veces, la primera pantalla sale en 0,3 s y las cuentas terminan a los 7 s; rehacerlas tras una escucha nueva pasó de 1 s a 0,3 s en PC. La APK compila y pasa lint. **Sin probar:** el micrófono y «Compartir» en un celular real, y grabaciones reales con ruido de calle.
- **1.8.0, comprobado en Chromium a 412×860:** 31 pruebas; con un Google Drive simulado, dos equipos se ponen al día, juntan cambios hechos a la vez, pasan los borrados, sobreviven a una copia que retrocede, a un permiso vencido y a una copia dañada, y no suben nada si nada cambió. También el archivo propio en la web y con el puente de Android simulado, y «Abrir y contar». **Sin probar:** la entrada real a Google, el archivo dentro de Drive en un celular y la búsqueda directa en Spotify con título y artista.
- **La opción de Google está hecha pero apagada:** se enciende al poner el identificador en `CLIENTE_WEB` (`web/js/cuenta.js`). Los pasos del autor están en `docs/PUBLICAR.md`. Mientras tanto sirve «En un archivo tuyo», que en Android puede quedar en su Drive.
- **1.7.0, comprobado en Chromium a 412×860:** 29 pruebas (1.500 preguntas de cultura y 600 de historia propia, con cuatro opciones distintas y la buena calculada aparte); reto, Cultura, Tu música, De oído y Lo que suena en cuatro estéticas; el reto sigue donde iba al cerrar; copia y vuelta; la base nueva se baja una sola vez. **Sin probar:** «De oído» en un celular y la renovación semanal en GitHub, que solo empieza cuando el PR esté en `main` y Pages activo.
- **La base:** `node tools/base.mjs` arma `web/base.json` con Wikidata (CC0); tarda unos 5 minutos. No se edita a mano: un dato malo se corrige en Wikidata.
- **1.6.0, comprobado en Chromium a 412×860:** 27 pruebas; las cinco estéticas en once pantallas sin desbordes ni botones pequeños; paso de los ajustes de la 1.5 (borra la llave de Spotify y conserva lo demás); borrar todo; página de privacidad; tarjetas en tres estéticas. APK firmada con la misma llave, `targetSdk 36`, lint limpio. **Sin probar en un celular:** el botón atrás de Android 16 y el color de las barras por estética.
- **1.5.0, comprobado en Chromium a 412×860:** 25 pruebas; cambio de canción sin silencio (2 ms entre el fin de una y el inicio de la otra), volumen parejo, ecualizador, `.lrc` que se une solo a su canción, marcado de tiempos y cola editable. La APK compila con lint limpio y va firmada. **Sin probar en un celular:** el encadenado nativo (`setNextMediaPlayer`), el ecualizador del sistema, la medición de volumen (`Volumen.java`) y el widget.
- **Reglas de la 1.5:** la referencia es −18 dBFS y solo se baja, nunca se sube. `sonido.js` y `Volumen.java` llevan la misma regla: si cambia una, cambia la otra. Las letras las pone la persona; Like Music no las descarga (tienen derechos de autor).
- **1.4.0, comprobado en Chromium (celular y PC):** 23 pruebas; el encaje acierta tempo (error menor a 0,2 %) y comienzo (menos de 0,15 s) con dos versiones sintéticas de la misma pieza. **Sin probar:** grabaciones reales y un celular real; cada versión se abre entera en memoria (unos 60 MB por cuatro minutos en estéreo).
- **1.3.0, comprobado en Chromium (412×860 y 1280×800):** 22 pruebas; ejemplo, galería, actos, las cuatro escenas a 60 cuadros por segundo y los carteles, sin errores. **Sin probar en un celular:** que la app sirva el archivo por `/sonido/<id>` para medir el pulso. Si falla, Arena, Picó y Luz siguen el tiempo y Partitura avisa.
- **1.2.0, comprobado:** 18 pruebas, recorrido en claro y oscuro, y paleta con contraste y daltonismo (`node tools/paleta.mjs`). La APK compila; no se ha abierto en un celular.
- **1.1.0, comprobado:** 18 pruebas; recorrido en Chromium a 412×860 y 1280×800 sin errores; historial de 120.000 escuchas (cambiar de periodo toma hasta 0,12 s); ListenBrainz con un usuario público real (11.000 escuchas traídas); la APK compila con lint limpio.
- **1.0.0, comprobado:** construir, 13 pruebas, recorrido en Chromium a 412×860 (importar, métricas, ficha, reproducir, contar 30 s), consultas reales a MusicBrainz y Wikipedia, y la APK compila sin avisos de compatibilidad (lint NewApi, mínimo Android 7).
- **No se ha probado:** la APK en un celular (aquí no hay emulador), YouTube dentro de la app, un archivo Takeout real.
- Una APK nueva solo reemplaza a la anterior si va firmada con la **misma llave**. La tiene el autor, nunca el repositorio. Ver `docs/PUBLICAR.md`.

## Qué falta de verdad
| Falta | De quién depende | Estado |
|---|---|---|
| Probar la 3.0 en el celular, la tablet y el carro (el Jam, la mezcla sola, los juegos, enviar la pantalla); de la 2.7: música con la pantalla cerrada, lo que sigue en Spotify, la letra, la radio, el DJ; y de la 2.6: hablarle, la vibración, TalkBack, la radio, el gesto de atrás, crear un video, ver un video, la alarma con la app cerrada, el widget y el ecualizador (la 2.0 ya se probó y le encantó; no dio detalle del sonido, el Mando ni el karaoke) | Autor | 🔄 |
| Web pública | — | ✅ activa; se renueva al unir a `main` |
| Extensión en la Chrome Web Store y Edge | Cuenta del autor | ⏳ mientras tanto, a mano desde `#/navegador` |
| Entrar con Google: identificador web (`docs/PUBLICAR.md`) | Autor | ⏳ |
| Anuncios y pago único de 3 dólares | Cuentas de AdMob y Google Play del autor; después, desarrollo | ⏹ pago cancelado el 28-dic: siempre gratis |
| Google Play: cuenta, ficha y prueba con 12 personas durante 14 días | Autor y desarrollo | ⏳ 2.0 |
| Nueve idiomas | Desarrollo | ✅ 2.0.0 (falta una lectura de hablantes nativos) |
| Japonés, coreano, chino, árabe, hindi | Desarrollo | ⏳ Piden rehacer las frases que se arman por pedazos; el árabe, además, toda la pantalla al revés |
| Reconocer cualquier canción del mundo dentro de la app | Un servicio pago (AudD o ShazamKit) | ⏳ Decisión del autor |
| iPhone, Windows, Mac y Linux | Mientras tanto se instala desde la web, cuando esté pública | ⏳ 2.1 |

## Lo que se investigó
- **Pano Scrobbler:** en Android se puede saber qué suena leyendo las sesiones multimedia con acceso a notificaciones. Corrige títulos con reglas de texto, pero no junta versiones ya contadas. Ahí está lo propio de Like Music.
- **Last.fm / ListenBrainz:** cuentan cada edición como otra canción. Los duplicados por dos fuentes a la vez son la queja más común; aquí se descartan si coinciden canción y momento (90 s).
- **ListenBrainz y la API de Spotify:** retirados en la 1.6. Spotify prohíbe anuncios, trivias y estadísticas a quien se conecte a su sistema. Las escuchas que ya habían llegado por ahí se conservan.
- **YouTube:** el historial no trae duración; el reproductor incrustado debe estar visible y no funciona desde un archivo suelto.
