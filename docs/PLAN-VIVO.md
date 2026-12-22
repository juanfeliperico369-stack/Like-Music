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
| Muchas más métricas | 🔄 | 1.0: hora, día, época, artistas, fuentes, versiones, racha. 1.1: comparar periodos, calendario, diario, hitos, recuerdos, el Corte |
| Lluvia de ideas y expandir la visión | ✅ | «Visión» y «Banco de ideas», abajo |
| Seguir mejorando el proyecto (1.1.0) | ✅ (falta probar en celular real) | `historia.js`, `relatos.js`, ListenBrainz en `puentes.js` |
| Documentos, relevo, skill compartida | ✅ | `docs/`, `.claude/skills/` y repositorios hermanos |
| Página web pública | ⏳ | Falta activar Pages (`docs/PUBLICAR.md`) |

| Mejorar los diseños: minimalista, intuitivo, neón, colores complementarios y amables con la vista | ✅ (1.2.0) | `estilos.css`, `arte.js`, `tools/paleta.mjs` |
| Propuestas artísticas a partir de una investigación sobre la música | ✅ (1.3.0) | `docs/INVESTIGACION-ARTISTICA.md`, `escenas.js`, `galeria.js`, `actos.js` |
| Trabajar junto con la otra IA | ✅ (1.4.0) | `docs/COORDINACION.md`: reparto y reglas |
| Una APK y un enlace web que funcione | ✅ APK de prueba y página de muestra · ⏳ web pública (falta el PR a `main` y activar Pages) | `tools/enlace.mjs` |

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
5. **Comparar versiones (1.4.0).** ✅ «Cara a cara»: dos versiones de tus archivos cambian en el mismo segundo, alineadas y con el volumen parejo; modo a ciegas, voto y veredicto frente a la que más escuchas. Notas en cada canción.
6. **Mejor música (1.5.0).** ✅ (falta probar en celular real) Sin pausas entre canciones, ecualizador de cinco bandas, volumen parejo, letras propias (`.lrc`, dentro del archivo o pegadas) con marcado de tiempos a mano, cola editable y widget de Android.
7. **Reconocer por el sonido.** ⏳ Huella acústica (AcoustID/Chromaprint) para archivos sin nombre.
8. **Sincronizar.** ⏳ Celular y web sin pasar archivos; enviar a ListenBrainz lo que se escucha.
9. **Cierre.** ⏳ Auditoría completa, tienda, documentos y links.

## Banco de ideas (sin compromiso; el autor escoge)
| Idea | Por qué | Esfuerzo |
|---|---|---|
| Árbol de una canción: samples, covers y quién la versionó (MusicBrainz) | Lleva la ⓘ a otro nivel | Medio |
| Etapas: detecta épocas de tu vida musical y les pone nombre | Convierte años de datos en un relato | Medio |
| Widget: hoy, racha e hito más cercano | Presencia diaria | Bajo |
| Corte entre dos personas: comparan archivos, sin servidor | Social sin ceder datos | Medio |
| Aviso de lanzamientos de tus artistas (MusicBrainz) | Utilidad semanal | Bajo |
| Disco de hueso: grabar una nota de voz sobre una canción, como los discos en radiografías | Memoria íntima, objeto único | Medio |
| Cadáver exquisito: varias personas pintan la misma canción por turnos y se arma una sola pieza | Arte colectivo sin servidor, por archivo | Medio |
| Concierto de sala: la Escena en el televisor y el celular como instrumento | Performance en vivo | Alto |
| Museo del año: doce carteles, uno por mes, listos para imprimir | Convierte el resumen anual en obra | Bajo |
| Limpieza de biblioteca: duplicados y etiquetas malas | Ordena los archivos locales | Medio |
| Modo carro: botones enormes | Uso real en la calle | Bajo |
| Conciertos: marcar a cuáles fuiste | Otra capa de la historia | Bajo |

## Preguntas para el autor (con lo que se decidió mientras tanto)
- ¿El nombre definitivo es Like Music? Se usa ese; el identificador de Android es `com.likemusic.app` y **no se puede cambiar** después de publicar sin perder datos.
- ¿Una escucha cuenta desde los 30 segundos? Se usó esa regla (la de Spotify). Se cambia en `cuenta()` de `metricas.js` y nada más.
- ¿Un cover de otro artista es la misma canción? Hoy no: es otra obra. Se puede unir a mano.
- ListenBrainz hace públicas las escuchas. Por eso es opcional y la pantalla lo advierte antes de conectar.
