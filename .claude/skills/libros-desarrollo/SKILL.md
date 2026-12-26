---
name: libros-desarrollo
description: Trabajar en Libros (repositorio Libros), la app de lectura de Infinite Tree para Android y web. Cubre el mapa del código, las leyes de la lectura, cómo se abre un archivo, cómo se preparan lugares y personajes, los grabados, el lector, el narrador, el servicio de Android, las pruebas y el relevo. Úsala antes de cambiar cualquier archivo de ese repositorio.
---
# Libros: cómo se trabaja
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
| `zip`, `marcado`, `pdf`, `abrir` | Del archivo a capítulos: `{ t, n, b: [{ k, x, m }] }`. `k`: p, h, q, v, li, sep, img |
| `preparar` | `frases`, `sentir`, `mapaDe` (lugar por tramos), `voces`, `quienHabla`, `personajes`, `guion` (lo que dice el narrador) |
| `laminas` | Grabados y carátulas, con semilla. Un lugar nuevo: palabras en `LUGARES`, escena en `ESCENAS`, tintas en `GUSTO`, sonido en `HACE`, color en `[data-lugar]` |
| `estado`, `almacen` | IndexedDB: libros, textos, imagenes, notas, dias, varios |
| `lector` | Hojas por columnas CSS, posición `{ c, b, o, p }`, guía, selección, seguimiento de la voz |
| `voz`, `ambiente` | La cola del narrador y el sonido del lugar |
| `vistas`, `app` | Pantallas (solo HTML) y acciones (`data-a` → `A`) |
| `Narrador.java` | Servicio en primer plano con la voz de Android. `MainActivity.java`: puente con clave, archivos, teclas |

## La posición
`c` capítulo, `b` bloque, `o` letra dentro del bloque, `p` avance del capítulo. No depende del tamaño de la letra: nunca guardes el número de la hoja.

## El puente de Android
Página → `LBAndroid.orden(JSON)`: listo, tema, leyendo, voces, hablar, callar, avisos, vibra, archivo-ini, archivo-fin, ajustes-voz, afuera.
Android → `LBEvento({ k })`: voz, entrada, tecla, atras, aviso.

## Leyes de la lectura
Están en `docs/RELEVO.md`. La primera: mientras se lee no se mueve nada.

## Al terminar
`npm run -s construir && npm run -s prueba`, estados en `docs/PLAN-VIVO.md`, una línea en `docs/BITACORA.md`, `docs/RELEVO.md` al día y copia de esta skill en `.agents/skills/`.
