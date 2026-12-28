---
name: libros-desarrollo
description: Trabajar en Like Book (repositorio Libros), la app de lectura de Infinite Tree para Android y web. Cubre el mapa del código, las leyes de la lectura, cómo se abre un archivo, cómo se preparan lugares y personajes, los grabados, el lector, el narrador, el servicio de Android, las pruebas y el relevo. Úsala antes de cambiar cualquier archivo de ese repositorio.
---
# Like Book: cómo se trabaja
Vanilla JS en módulos que `tools/construir.mjs` une en un solo HTML. Sin librerías ni servidor.

## Reglas del código
- Cada `import` en **un** renglón. Un archivo nuevo va en `ORDEN`, después de lo que importa.
- Nombres de primer nivel únicos en toda la app: el constructor avisa si se repiten.
- `\b` no entiende tildes. Para palabras en español usa `(?!\p{L})` con la bandera `u`.
- Lo que viene de un libro es ajeno: pasa por `aBloques` y sale con `esc`. Nunca como HTML.
- Los textos se escriben en español de Colombia, cortos, sin adornos.

## El mapa
| Archivo | Qué hace |
|---|---|
| `zip`, `marcado`, `pdf`, `abrir` | Del archivo a capítulos: `{ t, n, b: [{ k, x, m }] }`. `k`: p, h, q, v, li, t (tabla: celdas con tabulador), sep, img. `r`: llamadas a notas, `[lugar, destino, letrero]`, fuera del texto |
| `preparar` | `frases`, `sentir`, `mapaDe` (lugar por tramos), `voces`, `quienHabla`, `personajes`, `guion` (lo que dice el narrador) |
| `laminas` | Grabados y carátulas, con semilla. Un lugar nuevo: palabras en `LUGARES`, escena en `ESCENAS`, tintas en `GUSTO`, sonido en `HACE`, color en `[data-lugar]` |
| `estado`, `almacen` | IndexedDB: libros, textos, imagenes, notas, dias, varios (`letra`: la fuente de la persona). `ordenarEstante` es pura; en la ficha, `nota` son las estrellas y `rep` la repisa |
| `lector` | Hojas por columnas CSS, posición `{ c, b, o, p }`, guía, selección, seguimiento de la voz |
| `voz`, `ambiente` | La cola del narrador y el sonido del lugar |
| `garganta`, `fonemas`, `lecturas`, `obertura`, `compania` | Las voces propias (Kitten TTS 2 Nano en un Worker; `ti` es el timbre y `me` la melodía), el español a fonemas, los números y enlaces de los otros cinco idiomas con voz propia (`estadoG(idioma)`) y la apertura. **Iguales en Like Music:** se cambian en un repositorio y se copian al otro. `recetaPara` (en `voz.js`) da a cada personaje su timbre; si la voz falla o va lenta, `V.sinPropia` vuelve a la del sistema |
| `rato` | «Leer un rato»: `ponerRato`, `ratoCumplido` (contesta una sola vez, al pasar hoja o frase), `respirar`, `vPausa` |
| `musica` | El tema de cada libro. `temaDe` y `compasDe` son puras. Calla más de lo que suena, y un cambio llega con el compás siguiente |
| `marca`, `citas` | El dibujo (nace en `Like-Music/web/js/marca.js`, `PIEZAS_LIBROS`) · las citas en texto. Íconos: `tools/iconos.mjs`, `letrero.mjs` y `tarjeta.mjs` |
| `catalogo`, `biblioteca` | Los clásicos: `catalogo.js` lo escribe `tools/biblioteca.mjs` (no se edita). `SALAS` son las listas; `paraTi`, `hallarClasicos` y `dondeEmpieza` son puras; `traerClasico` baja y guarda. Toda pantalla con `ficha()` llama después a `mirarFichas()`. Un clásico nuevo: una línea en `L`, con las reglas de derechos de `docs/RELEVO.md`, y si sobra algo al comienzo o al final, `CORTE` |
| `vistas`, `app` | Pantallas (solo HTML) y acciones (`data-a` → `A`) |
| `Narrador.java` | Servicio en primer plano con la voz de Android. `MainActivity.java`: puente con clave, archivos, teclas |

## Lo que la persona corrige
Va en la ficha del libro y manda sobre lo deducido: `l.mano[c] = [lugar, noche]` y `l.gente[clave] = { n, u, x, v, t }` (nombre, unida con, no es personaje, voz, tono). Lo aplican `corregirLugar`, `arreglarGente` y `darVoz`. Si cambias `LUGARES`, sube `MIRADA` en `estado.js`: los libros viejos se vuelven a mirar al abrirlos.

## Otras pantallas
- `ES_TV` (`base.js`) dice si es una TV; para probar en el navegador, `?tv` y 960 × 540. Las teclas pasan por `conControl` (`app.js`) y el foco por `mando.js`. En la TV todo se debe alcanzar con cuatro flechas, OK y Atrás.
- «Una frase» y «En grande» van frase por frase: pregunta con `enFrase()`, no comparando `modo`.
- Recibir por wifi: `Recibidor.java` sirve `web/recibir.html` y manda el archivo por `/entrada/<n>`. El letrero de la TV: `node tools/letrero.mjs`, también si cambia el nombre.
- Seguir en otra pantalla: `paso.js` empaca y revisa el libro con su lugar; `Vecinos.java` encuentra los equipos (NSD) y `Recibidor.mandar` lo envía con el número de la pantalla. Un campo nuevo del libro se agrega en `empacarLibro` y en `revisarPaquete`, o se pierde en el camino.

## El nombre de la app
Solo en `package.json`, en `nombre`. En el código se escribe `__NOMBRE__`.

## La posición
`c` capítulo, `b` bloque, `o` letra dentro del bloque, `p` avance del capítulo. No depende del tamaño de la letra: nunca guardes el número de la hoja.

## El puente de Android
Página → `LBAndroid.orden(JSON)`: listo, tema, leyendo, voces, hablar, callar, avisos, vibra, archivo-ini, archivo-fin, ajustes-voz, afuera.
Android → `LBEvento({ k })`: voz, entrada, tecla, atras, aviso.

## Leyes de la lectura
Están en `docs/RELEVO.md`. La primera: mientras se lee no se mueve nada.

## Al terminar
`npm run -s construir && npm run -s prueba`, estados en `docs/PLAN-VIVO.md`, una línea en `docs/BITACORA.md`, `docs/RELEVO.md` al día y copia de esta skill en `.agents/skills/`.

- **Lo que se quita, vuelve (1.10.0):** `conVuelta(texto, volver)` en `app.js` pone «Deshacer». `quitarLibro()` devuelve la función que lo repone. Toda función nueva que borre algo pasa por ahí.
- **El puente con Like Music (1.11.0):** `hermana.js` es igual en los dos repositorios. En la web, `BroadcastChannel`; en Android, `likebook://` y `likemusic://` con las rutas permitidas en `MainActivity`. Las acciones `musica-*` viven en `app.js`; los libros de cada sentimiento, en `LIBROS_S`, y una prueba comprueba que existan en el catálogo.
- **Buscar como mapa (1.12.0):** toda función nueva necesita su línea en `FUNCIONES_L` (`vistas.js`), con las palabras que la gente usaría; una prueba revisa que su acción exista. Una pantalla vacía termina con `aLeer()`.
- **Para todas las personas (1.13.0):** reglas en `docs/PARA-TODAS-LAS-PERSONAS.md`. Lo que diga un lector de pantalla va por `anunciar()`. Un ajuste que cambie una lista de `LISTAS` también va en `base`; una prueba lo revisa. Lo que tape la hoja debe entrar en `ocupado()` (`sola.js`) para que la hoja no pase sola debajo.
- **Livianas (1.14.0):** R8 recorta el APK; lo que la página llame va con `@JavascriptInterface` y lo que se busque por nombre necesita su línea en `android/app/reglas.pro`. Toda copia grande sale por `enZip()` y al abrir se aceptan también las viejas en JSON.
- **Series, niveles y colores (1.10.0):** `deSerie()` y `gradosDe()` en `estado.js`; `TRAZOS` en `citas.js`: el puesto de cada color se guarda en la cita, así que no se reordena. `guardarSala()` en `biblioteca.js` guarda libros sin ponerlos en el estante.
- **La salida (1.9.0):** `salida.js` decide la mezcla con `mezclaPara({ por, hora, timbre })` y arma la cadena de la voz (`cadenaVoz`, `ponerCuarto`). El lugar y la música pasan por `entradaMesa()` de `ambiente.js`, nunca directo a la salida. `L.oye` dice si el sonido sigue al narrador (`sonarEn`) o a la hoja (`ambientar`). Al cambiar algo que afecte el sonido, llamar `repartirSonido()`.
- **El reparto (1.8.0):** `papelDe()` y `esPapelDeMujer()` en `preparar.js` dan la voz; `turnoDe()` dice a quién le toca; `recetaDePedazo()` en `voz.js` decide entre la voz puesta a mano, la del reparto y la del narrador.
- **Dos lenguas (1.15.0):** cada original de `L` con `con:` tiene su traducción. `tools/parejas.mjs` escribe `parejas.json` (cuántos párrafos de cada lado van juntos, en base 36, y `o` si los capítulos cambian de orden) y `tools/biblioteca.mjs` lo mete en el `.gz` del original. Si cambias cómo se pule un libro con pareja, corre los dos otra vez: una prueba avisa si ya no casan. En el lector, `L.par` y `l.doble`; lo traducido va en `.otra`, sin `data-b`, para que no entre en la voz ni en las citas.
- **Memorias desde Like Music (1.30.0):** `#/recuerdos/<texto apretado>` lo abre `alAbrirRecuerdos` (`publica.js`); `recuerdosLimpios` lo cuida y «Empezar a escribir» crea una obra `memorias`. La silueta que escoge la persona va en `libro.gente[k].d` (`a` mujer, `o` hombre).
- **Quién es quién (1.29.0):** `siluetas.js`, puro: `reparteS` arma `{ gente, sitios, rastro, col, cara, silueta }` hasta un lugar; `vGenteS`, `vRetratoS`, `vCrucesS` y `vEnQueIba` son sus pantallas. En `app.js`, `repartoDe` lo guarda y `enQueIba` abre la hoja. Un rasgo nuevo: su palabra en los nueve idiomas de `RASGOS_SI`, su dibujo en `perfilS` y su nombre en `NOMBRE_SI`. `lineasH` (`hilos.js`) dibuja las líneas de metro para el taller y para el libro.
- **Leer papel (1.28.0):** `lupa.js` (Tesseract y los decodificadores de pdf.js en un hilo; `leerHojaLu(lienzo, idioma)` da renglones) y `escaneado.js` (`#/papel`, `traerFotos`, pausa y libro). `abrirPdf` entrega `fotos`, `cajas` y `foto(x)`. Un renglón con `xi` y `xd` conoce su columna, y `aParrafos` lo usa. Las piezas se rehacen con `tools/lupa.mjs`; la prueba compara sus firmas.
- **El traductor (1.16.0):** `traductor.js` baja, guarda y traduce frases (`traducirT`); `jerga.js` las prepara (`deHoy`, `enLlano`) y marca dudas (`dudosa`); `maquina.js` lleva capítulos y libros enteros; `enlenguas.js` son sus pantallas. `L.l.doble`: 0, una lengua; 1, la de una persona; 2, la de la máquina. Un dicho nuevo es un renglón en `DICHOS_T`; con `?` al comienzo solo se explica, sin cambiar el texto. Las barras de los patrones van dobles y no se puede escribir `\\p{L}` dentro de un renglón, porque las llaves son para los verbos. Para probar con modelos: `node tools/traductor.mjs en-es fr-en`.
- **Tus palabras (1.16.0):** `palabras.js`; se guardan en `varios/palabras` y viajan en la copia.
- **Nueve idiomas (1.17.0):** el código se escribe en español. `node tools/idiomas.mjs` dice qué falta en cada `web/idiomas/<xx>.json` (texto en español → traducción; `archivo:texto` si solo vale en un archivo). Lo que no se traduce va en `igual.txt`; los datos que se leen al usar la app (ganchos del catálogo, dichos, países) van en `nombres.json` y pasan por `nombreU()`. `UI` es la lengua de los menús, `MIA` la lengua a la que se traduce. No unas pedazos de frase con `toLowerCase()`: el alemán escribe los nombres con mayúscula. Los textos de Android están en `values-*/textos.xml` y los de la página de envío en `web/recibir.html`. Si falta una traducción, las pruebas no pasan.
- **Países y lenguas (1.15.0):** `salaDe('pais-JP')`, `salaDe('en-fr')` y `salaDe('dos')` son listas como las demás. Las listas de `SALAS` solo traen lo que está en español. Un país nuevo va en `PAISES`, con un dato comprobado.
- **El taller (1.18.0):** `obra.js` es el modelo puro (`o.f` fichas, `o.p` partes con párrafos `{ x, s, h }`); `siguienteO` da el paso, `revisarO` las señales y `fielA` compara una cita con su fuente (1 igual, 0 cambiada, -1 no es esa). `mesa.js` son los gestos, `fuentes.js` las búsquedas (un servicio nuevo va en `SERVICIOS`, `LEER`, `pedidoDe` y en la CSP de `web/index.html`), `referencias.js` los estilos y `exportar.js` los archivos. Todo dato de una fuente que salga de la app pasa por `fuTapada`. Las obras se guardan en `varios/obra:<id>` y vuelven por `obraLimpia`: un campo nuevo se agrega ahí o se pierde. Lo de escribir (fase 16) usa esta misma mesa.
- **El taller de escribir (1.19.0):** `modoO(o)` da `''` (investigar), `prosa`, `dialogo` o `verso`. `escribir.js` son las pantallas; `elenco.js` la gente y sus limpiezas; `fabrica.js` los datos (se traducen, los ids no); `retrato.js` la cara (`PIEZAS`: agregar una forma es subir su número y dibujarla), `figura.js` el cuerpo y la fila con alturas, `verso.js` las sílabas del español. Lo escogido a mano va en `p.fi`; un color libre va en `v.xpi`, `v.xcp`… y solo pasa si es `#rrggbb`. Las entradas usan `data-g`.
- **El escritorio (1.20.0):** `HW` es la hoja abierta y `MANDOS` sus órdenes; otro archivo suma las suyas con `Object.assign(MANDOS, …)` y se conecta con `iniciar…(k)` desde `taller.js`. El texto vive en `o.p[].ps[] = { x, r:[[desde,hasta,marca,valor]], e:{…} }`, nunca en el HTML. Una forma nueva va primero en `formato.js` (limpiar), luego en `vBloque`, `documentoO`, `impreso.js` y `oficina.js` (ida y vuelta), y una prueba. Normas y reglas: `docs/NORMAS.md`.
- **1.21:** `acento.js` (datos de habla, sin textos de pantalla) → `habla.js` (pantalla y maneras de escribir); `sueltas.js` (notas: obras con `su: 1`; `abreDibujo(alListo, forma)` sirve para cualquier lienzo); `hilos.js` (mapa y huecos, puro) y `comic.js` (`o.vi`, `planaSvg`). `dictarEn(caja)` dicta en cualquier `textarea`.
- **Siempre gratis:** no proponer cobros.
- **1.22:** `ganas.js` (puro) → `rumbo.js`; `firmar.js` (puro: `enEnlace`, `deEnlace`, `firmarEpub`, `selloEpub`) → `publica.js`. Lo publicado se arma con `documentoO`; lo recibido entra solo por `deViajera` y `senasP`. Un libro que llegó así tiene `l.pub`. Rutas `#/obra/…`, `#/carta/…`, `#/rumbo` y `#/taller/estanteria`.
- **1.23:** `lexico.js` (diccionario, puro; datos en `web/diccionario/mundo-1.bin`, se rehace con `tools/diccionario.py` y se cambia `FIRMA_LX`) → `consulta.js`; `figuras.js` (datos y `hallaF`) → `aprende.js`; `arbol.js` (fuentes abiertas, puro) → `raices.js`. Los dos últimos son **idénticos en Like Music**: lo propio de cada app entra por `iniciarRaices(k)`. Una fuente nueva va en `PIDE`, `LEE`, la CSP y el texto de privacidad. Nunca enlazar copias sin permiso. Rutas `#/diccionario[/palabra]`, `#/arbol`, `#/taller/figuras`, `#/taller/oficio`.
- **1.24:** `limpia.js` (puro: `aLimpio`, `deMhtml`, `esPagina`, `deJats`; la marca `<!--likebook https://…-->` lleva la dirección) → `deweb.js` (`#/traer`, botón del navegador, orden `pagina` de Android). Modos de `raices.js`: `papel`, `tesis`, `dibujo`, `margen`; las puertas de afuera van en `SIGUE_EN`. Los sitios que no dejan sacar sus obras van en `CASA_PROPIA` y solo se enlazan.
- **1.25:** `publica.js` manda una letra a Like Music (`letraP`, `aprieta` → `abrirHermana('cantar/…')`). `jerga.js`, `traductor.js`, `arbol.js` y `raices.js` son idénticos en Like Music: se copian tal cual, con nombres que no choquen en ninguna de las dos.
- **1.26 · Aprender:** `laminario.js` (datos: palabras con dibujo, orden de letras, pares), `letrado.js`, `braille.js`, `serpiente.js` y `retos.js` son puros y tienen prueba. Las pantallas: `aprender.js` (`#/aprender/…`), `codigo.js`, `guion.js`. Una función de Python nueva va en `serpiente.js` con su prueba contra CPython; un error nuevo, en `explicaC` de `codigo.js`; un reto nuevo, en `RETOS_C` y su explicación en `codigo.js`. El armador no ve `export function*`: se exporta un envoltorio.

## La página oficial
`web/oficial/pagina.html` y `oficial.js`; las junta `tools/oficial.mjs` en `dist/oficial/` con las letras y `base.js`, `marca.js`, `laminas.js` de la app. Sus nombres terminan en `_` o en `_O` para no chocar con los de la app. Todo texto nuevo va en español y en inglés (`data-en`).
