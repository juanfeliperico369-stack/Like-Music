# Like Music
Reproductor y contador de música para Android y web. Junta todas las versiones de una canción (la original, el video, la remasterizada, la del recopilatorio, la colaboración) y todo lo que escuchas, sin importar en qué aplicación suene.

> Escuchaste **Billie Jean** 125 veces.
> La versión que más escuchaste fue: la versión original del álbum Thriller de 1982.

| | Android | Web |
|---|---|---|
| Reproducir archivos propios | Sí, con la pantalla apagada | Sí |
| Contar lo que suena en Spotify, YouTube Music, Deezer y otras | Sí, sin llaves (acceso a notificaciones) | Sí: YouTube, Spotify, SoundCloud, Deezer y Apple Music suenan adentro; en su propia página, con la extensión |
| Ver un video de YouTube y contarlo | Sí | Sí |
| Traer el historial de Spotify, YouTube o Last.fm | Sí | Sí |
| El Corte, calendario, hitos y mezclas automáticas | Sí | Sí |
| Copia que se mantiene sola en un lugar tuyo, y varios equipos al día | Sí | Sí, en Chrome y Edge de computador |
| Listas automáticas por género y mapa de la música | Sí | Sí |
| Trivia con base propia, también sin internet | Sí | Sí |
| «¿Qué suena?»: reconoce tus archivos por el micrófono, sin internet | Sí | Sí |
| «Por oír»: guarda lo que compartes desde Shazam, Spotify o YouTube | Sí | Sí, instalada en Android |
| Resúmenes tipo Wrapped y El espejo | Sí | Sí |
| Acordes y partitura de tus canciones, tocar con ellas, aprender a cantar y a leer notas, afinador y grabadora | Sí | Sí |
| Modo DJ, estudio para hacer canciones y descargarlas, y Mr Music, el guía opcional | Sí | Sí |
| «Lo que sigue»: ver, ordenar y agregar sin salir | Sí, también en otras apps (según lo que cada una permita) | Sí |
| Cine, escenas, juegos con la canción que suena, Calma y Oír colores | Sí | Sí |
| Jam: pedir, votar y reaccionar entre amigos | Sí, abrir y entrar | Entrar; abrir solo por internet |
| Mezclar sola una canción con otra | Sí, tus archivos | Sí, tus archivos (en iPhone van pegadas) |
| Tele: inicio propio con el control remoto, Cine solo, karaoke gigante y Fiesta | Sí, Android TV y Google TV | Sí, con `?tv` en un computador por HDMI |
| Traer canciones, letras y copias por wifi, sin cable ni internet | Sí | No: un navegador no puede recibir |
| Carro: teclas enormes y cine | Sí; en Android Auto, listas y controles | Sí, en el navegador del carro |
| Métricas, ⓘ información y tarjetas para compartir | Sí | Sí |

**Abrirla:** https://juanfeliperico369-stack.github.io/Like-Music/
**Conocerla:** https://juanfeliperico369-stack.github.io/Like-Music/oficial/
**Armarla:** `npm run construir` y abre `dist/index.html`. La APK se arma con `docs/PUBLICAR.md`.
**Seguir el desarrollo:** `CLAUDE.md`, y de ahí `docs/RELEVO.md`.
**Todos los documentos:** [`docs/expediente/`](docs/expediente/README.md). **Auditarla:** [`docs/expediente/06-PROMPT-DE-AUDITORIA.md`](docs/expediente/06-PROMPT-DE-AUDITORIA.md).

Todo se guarda en el dispositivo. Solo salen títulos y artistas para consultar MusicBrainz, Wikipedia, Cover Art Archive y, si pides oír una canción en otra página, ListenBrainz o Apple, y se puede apagar. La base de la trivia viene de Wikidata (dominio público). No está afiliada a los servicios que menciona.
