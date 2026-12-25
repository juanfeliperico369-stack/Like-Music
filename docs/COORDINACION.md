# Coordinación entre las IA
**Antes de empezar:** `git fetch --all`, une a tu rama la rama más nueva y mira esta tabla. **Al empezar:** pon tu línea y súbela. **Al cerrar:** cámbiale el estado.
Las versiones se numeran por orden de llegada, no por fase. Lo común (`app.js`, `vistas.js`, `estilos.css`) se toca con cambios pequeños; lo nuevo va en un archivo propio.

| Quién (rama) | Qué toma | Archivos propios | Estado |
|---|---|---|---|
| `claude/trusting-cray-6gpc9w` | 1.1.0 «Tu historia», 1.2.0 diseño neón , 1.3.0 arte y escucha, 1.4.0 cara a cara, museo y recuerdos | `historia.js`, `relatos.js`, `actos.js`, `versus.js`, `pulso.js`, `escenas.js`, `ejemplo.js`, `galeria.js`, `paleta.mjs`, `enlace.mjs` | ✅ Unido a `claude/epic-darwin-sdneeh` |
| `claude/epic-darwin-sdneeh` | 1.4.0: «Cara a cara» y notas | | ⏹ Queda la versión de `trusting-cray` (`versus.js`) |
| `claude/epic-darwin-sdneeh` | 1.5.0 «Mejor música»: sin pausas, ecualizador, volumen parejo, letras `.lrc`, editar la cola, widget | `sonido.js`, `letra.js`, `reproductor.js`, `ServicioMusica.java`, `Volumen.java`, `Widget.java` | ✅ |
| `claude/epic-rubin-683oqk` | F0: licencia, seguridad, reglas del autor y guía de skills | `LICENSE`, `SECURITY.md`, `docs/REGLAS-DE-TRABAJO.md`, `docs/SKILLS.md` | ✅ Unido. Su plan y su relevo no entraron: partían de un repositorio sin código |
| `claude/epic-darwin-sdneeh` | 1.6.0 «Ordenar y vestir»: retiros, bienvenida, privacidad, Android 16 y estéticas | `esteticas.js`, `acogida.js`, `privacidad.js` | ✅ |
| `claude/epic-darwin-sdneeh` | 1.7.0 «Cultura»: base propia y trivia | `saber.js`, `cultura.js`, `trivia.js`, `tools/base.mjs`, `web/base.json` | ✅ |
| `claude/epic-darwin-sdneeh` | 1.8.0 «Tu cuenta» y «Abrir y contar» | `nube.js`, `cuenta.js`, `salida.js`, `Cuenta.java`, `Archivo.java` | ✅ |
| `claude/epic-darwin-sdneeh` | 1.10.0: inglés y portugués (`web/idiomas/`, `tools/idiomas.mjs`, `Idioma.java`). 1.9.0: letras y dibujos, «¿Qué suena?», «Por oír», resúmenes y El espejo | `rastro.js`, `oido.js`, `deseos.js`, `espejo.js`, `trazos.js`, `letras.css`, `tools/letras.py` | ✅ |
| libre (sugerida para `trusting-cray`) | Árbol de una canción (las raíces ya están en `web/base.json`), inglés y portugués | | ⏳ |

**Aprendido el 22-dic:** las dos IA hicieron lo mismo porque la tabla solo estaba en una rama. Antes de escribir código, trae la rama de la otra con `git fetch` y lee su tabla.
