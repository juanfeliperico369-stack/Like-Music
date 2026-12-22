# Diseño · Like‑Music

## La idea (el autor, 22‑dic‑2026)
«Un reproductor de música general para todas las plataformas, y así llevar el conteo verdadero de cada canción, álbum y
artista en un solo lugar.»

## El problema
Cada servicio cuenta solo lo suyo. Quien escucha en varios (archivos propios, streaming, video, radio) no tiene una cifra
real de cuánto oye a un artista. Los resúmenes de fin de año de cada servicio ven solo una parte.

## Los dos motores del producto
1. **El reproductor:** reproduce los archivos propios (MP3, FLAC, OGG, M4A…) y, donde la plataforma lo permita con su
   SDK oficial, el streaming.
2. **El contador:** registra cada escucha de **cualquier** origen. Una escucha cuenta con reglas claras y públicas (por
   ejemplo, la mitad de la canción o 4 minutos, la que llegue antes; se fija en la fase F1). Une la misma canción de
   distintas fuentes en una sola ficha (por ISRC, MusicBrainz o título, artista y duración).

## Lo que lo hace divertido y profundo (para pulir)
- Estadísticas vivas: el top por día, semana, año y «de siempre»; las rachas; la primera vez que oíste algo; los
  hitos (100, 1 000 reproducciones).
- Un resumen anual propio, compartible, con diseño original.
- Línea de tiempo de tus etapas musicales.
- Todo en el dispositivo; exportar e importar el historial (JSON y CSV).

## Lo que no se hace
- Saltarse los términos de las plataformas, descargar streaming o romper su protección.
- Usar logos, arte ni nombres ajenos como propios.
- Mandar el historial a un servidor sin permiso.
