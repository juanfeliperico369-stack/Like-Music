# Entrega de una IA de apoyo · Like Music (rama `claude/trusting-cray-6gpc9w`) · 30-dic-2026

> Cierre a pedido del autor: se para y se entrega lo hecho. **La IA central verifica y añade lo que falte.** Los estados de esta entrega son del 22-dic (1.4.0 y revisión de la 1.5.1). `main` va en la 3.26.0 y sus documentos mandan sobre este.

## Qué se hizo
Todo el código está en `main` (el commit `2ff3bc4` es parte de su historia). No queda código sin subir.

| Versión | Commit | Qué trajo | Archivos |
|---|---|---|---|
| 1.1.0 | `6fcf863` | Tu historia: el Corte, calendario, diario, hitos, mezclas, colección de ediciones, ListenBrainz | `historia.js`, `relatos.js`, `puentes.js` |
| 1.2.0 | `90e6079` | Diseño minimalista y neón, cifras de capas, discos | `estilos.css`, `arte.js`, `tools/paleta.mjs` |
| 1.3.0 | `187f7ea` | Investigación artística, cuatro Escenas, Galería, Actos de escucha, pulso medido del archivo, ejemplo con pieza original | `escenas.js`, `galeria.js`, `actos.js`, `pulso.js`, `ejemplo.js`, `tools/enlace.mjs`, `docs/INVESTIGACION-ARTISTICA.md` |
| 1.4.0 | `2ff3bc4` | Cara a cara, Museo del año y Recuerdos | `versus.js`, `galeria.js`, `vistas.js` |

La 1.0.0 (`cec9015`) y todo desde la 1.5.0 son de otras sesiones.

## Pedidos del autor en esta sesión
| Pedido | Estado |
|---|---|
| Mirar, probar, lluvia de ideas y seguir mejorando | ✅ |
| Diseño minimalista, intuitivo y neón | ✅ |
| Investigación artística llevada a la app | ✅ |
| APK y enlace web al final de cada ronda | ✅ APK de prueba 1.4.0 y 1.5.1; enlace de muestra privado, detenido en la 1.4.0 |
| Reporte, valoración, simulación y plan de lanzamiento | ✅ Resumen abajo |
| Compartir la skill actualizada en los repositorios hermanos | ❌ No lo hice |

## Comprobado y sin probar
- **Comprobado (22-dic):** 23 pruebas en la 1.4.0; recorrido en Chromium a 412×860 y 1280×800; Cara a cara con dos versiones sintéticas (tempo con error menor a 0,2 %, comienzo con menos de 0,15 s). La 1.5.1 compiló y pasó sus 25 pruebas.
- **Sin probar por mí:** nada en un celular real; Cara a cara con grabaciones reales y su memoria (unos 60 MB por versión de cuatro minutos); medir el pulso por `/sonido/<id>` en Android; Spotify con una cuenta real; un archivo Takeout real.
- No revisé el código posterior a la 1.5.1.

## Para verificar
1. **Buscador de Apple.** `web/js/arbol.js` en `main` sigue consultando `itunes.apple.com`. [Apple](https://performance-partners.apple.com/search-api) limita ese contenido a promocionar su tienda, con insignia y enlace. Confirmar si el uso actual cumple o reemplazarlo.
2. **MusicBrainz.** [Su tabla](https://metabrainz.org/supporters/account-type) pone las apps comerciales con producto público desde US$100 al mes, y trata como comercial a quien espera ingresos. Preguntarles la tarifa antes de cobrar.
3. **YouTube.** Según un resumen de [sus políticas](https://developers.google.com/youtube/terms/developer-policies) (no leí completo el texto literal), no se puede cobrar por ver el reproductor incrustado, ni separar el audio, ni sonar en segundo plano. Leerlas completas.
4. **Google Play.** [US$25 una vez](https://support.google.com/googleplay/android-developer/answer/6112435); las cuentas personales nuevas necesitan [12 probadores durante 14 días seguidos](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en). No pude confirmar cómo evalúan el acceso a notificaciones.
5. **Ya resuelto en `main` desde mi reporte:** Android 16 (API 36) y página de privacidad.

## Valoración y simulación (22-dic, sobre la 1.5.1)
Estimaciones, no pronósticos. Hay que rehacerlas para la versión actual (`tools/simular-negocio.mjs`).
- **Rehacerlo:** 17 a 60 millones de pesos (250 a 500 horas supuestas, a 70.000–120.000 la hora). **Venta sin usuarios:** 0 a 8 millones, a juicio propio.
- **Supuestos:** pago único de US$4,99, 15 % para Google, dólar a $3.446, US$1.200 al año de MusicBrainz, sin impuestos.

| Escenario | Instalaciones | Pagan | Tras Google | Costos | Ganancia del año (COP) |
|---|---|---|---|---|---|
| Prudente | 2.000 | 1 % | US$85 | US$1.350 | −4,4 millones |
| Base | 15.000 | 2 % | US$1.272 | US$1.700 | −1,5 millones |
| Bueno | 60.000 | 2,1 % | US$5.344 | US$4.200 | +3,9 millones |
| Excepcional | 300.000 | 2,5 % | US$31.811 | US$21.200 | +36,6 millones |

Equilibrio: unos 400 compradores, cerca de 20.000 instalaciones. Recomendación: lanzar gratis, medir si la gente vuelve y cobrar después.

## Lo que queda suelto
- Las APK y los HTML de prueba no están en el repositorio (`entrega/` está ignorada por git); se le enviaron al autor. Son de prueba, sin la llave oficial.
- Esta rama se puede cerrar cuando este archivo esté en `main`.
