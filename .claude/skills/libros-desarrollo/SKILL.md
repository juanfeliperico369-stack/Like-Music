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
| `garganta`, `fonemas`, `obertura` | Las voces propias (Piper en un Worker), el español a fonemas y la apertura. **Iguales en Like Music:** se cambian en un repositorio y se copian al otro. `recetaPara` (en `voz.js`) da a cada personaje su timbre; si la voz falla o va lenta, `V.sinPropia` vuelve a la del sistema |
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
