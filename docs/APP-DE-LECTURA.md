# La app de lectura · documento de diseño (26-dic-2026)
Idea del autor. Nombre por decidir. Hermana de Like Music: apps separadas, motor compartido. Estado: ✅ diseño · ⏳ repositorio (lo comparte el autor).

## En una frase
Abres tu libro y la app te lo prepara: cómo se ve, cómo suena, cómo se siente y qué lo rodea, sin anuncios y sin sacar el libro de tu equipo.

## Los tres propósitos
1. **Entrar al libro.** Que se sienta como estar adentro, sin estorbar la lectura.
2. **Que todas las personas lean.** La adaptación es el centro, no un ajuste escondido.
3. **Recordar lo leído.** Qué, cuánto y cuándo, y qué te dejó.

## Cómo funciona
| Pieza | Qué hace | Límite honesto |
|---|---|---|
| **Abrir** | EPUB, TXT, HTML, Word y PDF con texto. Páginas escaneadas: reconocimiento de letras en el celular | No abre libros con candado (Kindle, Google Play Libros, Apple Books) |
| **Preparar** | Identifica el libro (Open Library, Wikidata), separa capítulos, diálogos y lugares | Los personajes se detectan por reglas y se pueden corregir; no se promete que acierte siempre |
| **Leer** | Página o desplazamiento, renglón guía, modo una frase, tonos descansados, letra y espacio a gusto | — |
| **Narrador** | Pausas por signo, preguntas que suben, diálogos con otro tono, ritmo según la escena | Usa las voces instaladas en el celular: la naturalidad depende de ellas. Voces de estudio pedirían un servicio pago |
| **Ambiente** | Lugar, clima y hora de la escena: luz, sonido de fondo suave y una paleta por libro | Original y hecho por código; nada tomado de películas o portadas |
| **Tacto** | Vibraciones en muy pocos momentos: un trueno, una puerta, un latido | Si vibra todo el tiempo, cansa: máximo una por página |
| **Tu lectura** | Minutos, páginas, ritmo, rachas sin castigo, citas, géneros y un Corte del año | De Kindle no llega ningún aviso: esas lecturas se anotan a mano |
| **Audiolibros** | Cuenta y controla los que suenan en Spotify, Audible y otras, igual que Like Music con las canciones | No los reproduce ni los descarga |
| **Buscar** | En tus libros y documentos, y en catálogos libres (Project Gutenberg, Standard Ebooks, Wikisource) | Libre en un país no siempre es libre en otro: se avisa |

## Leyes de la lectura que respeta
- 45 a 75 letras por renglón (30 a 45 en celular), espacio entre renglones de 1,4 a 1,6 y párrafos sin justificar por defecto.
- Nada se mueve mientras lees. El ambiente cambia al pasar la página, nunca en medio de un renglón.
- La velocidad no es la meta: no hay lectura rápida ni metas que regañen.

## Para todas las personas
Ciego o baja visión: lector de pantalla y narrador con saltos por frase, párrafo y capítulo. Sordo: todo sonido tiene su versión visible. Dislexia: espacio, renglón guía y narrador que marca la palabra. Movilidad: órdenes de voz, botón único y pasar página con el volumen. Atención: una frase a la vez. Lectura fácil: glosario al tocar una palabra; no se reescribe la obra.

## Lo que la une con Like Music
- Canciones que nacieron de un libro y libros que nombran canciones (Wikidata).
- Música sin letra, de la época o del lugar, para leer.
- El Corte del año con lo oído y lo leído.
- En Android, firmadas con la misma llave, se pasan datos dentro del celular. En la web, con un archivo.

## Lo que se reutiliza
Estéticas y letras propias, escenas, idiomas, buscador que perdona errores, `camino.js`, métricas, copia de respaldo, `acceso.js`, `voz.js`, `tacto.js`, privacidad y herramientas de compilar y firmar.

## Fases
1. **1.0, leer de verdad.** Abrir EPUB, TXT y PDF con texto; biblioteca; lector con toda la adaptación; narrador con las voces del celular; estadísticas y citas.
2. **1.1, el ambiente.** Preparar el libro, escenas, sonido y vibraciones.
3. **1.2, la hermana.** Enlace con Like Music, audiolibros de otras apps y Corte conjunto.
4. **1.3, documentos.** Word, escaneados, búsqueda en todo lo tuyo y catálogos libres.

## Lo poco conocido
- Las tipografías «para dislexia» tienen pocas pruebas a favor; más espacio entre letras y palabras tiene mejores.
- Al leer en silencio también trabajan zonas del cerebro que oyen voces: la «voz interior» se ha medido.

## Decide el autor
Nombre; si se cobra igual que Like Music (sin anuncios, pago único); y si algún día se pagan voces de estudio.
