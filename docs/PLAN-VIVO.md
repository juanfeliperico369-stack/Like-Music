# Plan vivo · Like Music
Estados: ✅ Completado · 🔄 En proceso · ⏳ No completado. El plan cambia: se vuelve atrás a pulir y entran ideas nuevas.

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
| Muchas más métricas | 🔄 | Ya: hora, día, época, artistas, álbumes, fuentes, versiones, racha, hallazgos. Siguen en la fase 2 |
| Documentos, relevo, skill compartida | ✅ | `docs/`, `.claude/skills/` y repositorios hermanos |
| Página web pública | ⏳ | Falta activar Pages (`docs/PUBLICAR.md`) |

## Fases
1. **La base (1.0.0).** ✅ Todo lo de arriba.
2. **Pulir con lo que diga el autor.** ⏳ Fallos que encuentre en el celular; resumen anual por capítulos; comparar periodos; calendario de escuchas; metas.
3. **Mejor música.** ⏳ Sin pausas entre canciones, ecualizador, volumen parejo (ReplayGain), letras `.lrc`, widget de Android.
4. **Reconocer por el sonido.** ⏳ Huella acústica (AcoustID/Chromaprint) para archivos sin nombre.
5. **Sincronizar.** ⏳ Celular y web sin pasar archivos; ListenBrainz y Last.fm en vivo.
6. **Cierre.** ⏳ Auditoría completa, tienda, documentos y links.

## Preguntas para el autor (con lo que se decidió mientras tanto)
- ¿El nombre definitivo es Like Music? Se usa ese; el identificador de Android es `com.likemusic.app` y **no se puede cambiar** después de publicar sin perder datos.
- ¿Una escucha cuenta desde los 30 segundos? Se usó esa regla (la de Spotify). Se cambia en `cuenta()` de `metricas.js` y nada más.
- ¿Un cover de otro artista es la misma canción? Hoy no: es otra obra. Se puede unir a mano.
