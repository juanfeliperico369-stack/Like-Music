# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Like Music
Lee en este orden:
1. `docs/RELEVO.md`: el prompt de relevo, las reglas del autor, el estado y lo que no se ha probado;
2. `docs/PLAN-VIVO.md`: cada pedido con su estado y las fases;
3. la skill `like-music-desarrollo` (`.claude/skills/`, copia en `.agents/skills/`): el mapa del código y sus reglas.

- **Comprobar (1 segundo):** `npm run construir && npm run prueba`. Las pruebas largas, solo cuando el autor las pida.
- **Ramas:** nadie sube directo a `main`. Rama y PR. Nunca `push --force`. Nunca llaves de firma en el repositorio.
- **Al terminar:** estados en el plan, una línea en `docs/BITACORA.md` y el relevo al día.
