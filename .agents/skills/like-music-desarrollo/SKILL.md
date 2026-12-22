---
name: like-music-desarrollo
description: Cómo trabajar en Like-Music, el reproductor de música general con conteo verdadero de reproducciones por canción, álbum y artista de todas las plataformas. Cubre el diseño, el plan por fases, las reglas del autor, la privacidad del historial, los límites de las APIs de terceros y el relevo. Úsala siempre antes de leer, cambiar, probar o publicar Like-Music.
---
# Like‑Music · desarrollo

1. **Lee primero:** `docs/REGLAS-DE-TRABAJO.md`, `docs/RELEVO.md`, `docs/PLAN-FASES.md` y `docs/DISENO.md`.
2. **El contador es el corazón:** una escucha cuenta con una regla pública y única; cada escucha guarda la fuente, la
   hora y la duración oída. Nunca se infla ni se duplica: al unir fuentes, se deduplica por ISRC, MusicBrainz o
   título + artista + duración.
3. **Privacidad:** el historial vive en el dispositivo. Exportar y borrar todo siempre está a mano. Nada sale sin
   permiso.
4. **Terceros:** solo APIs y SDK oficiales, con OAuth y permisos mínimos, y respetando sus términos. Lo que una API no
   permita se resuelve con la exportación oficial de datos del usuario, nunca con raspado ni descargas.
5. **Calidad:** versión profesional y completa; diseño original; español de Colombia; comprobaciones rápidas (sintaxis
   y conexiones); pruebas largas solo cuando el autor las pida.
6. **Al terminar:** estado en el plan, línea en la bitácora, relevo al día y la copia de esta skill en
   `.agents/skills/` (`cp -r .claude/skills/. .agents/skills/`).
