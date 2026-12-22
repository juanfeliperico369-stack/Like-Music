# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Like‑Music

**Like‑Music** (nombre provisional) es un reproductor de música general con un conteo verdadero de reproducciones de
cada canción, álbum y artista, de todas las plataformas, en un solo lugar. Lee en este orden:
1. `docs/REGLAS-DE-TRABAJO.md`, las reglas del autor (mandan sobre todo);
2. `docs/RELEVO.md`, el estado y el prompt;
3. `docs/PLAN-FASES.md`, qué sigue, con sus estados;
4. `docs/DISENO.md`, el producto.

- **Skills:** la propia es `like-music-desarrollo`. Las compartidas del ecosistema (diseño de interfaz, web moderna,
  QA con Playwright, revisión de IA y skills externas) están en `.claude/skills/`, con su copia en `.agents/skills/`.
  Cómo instalarlas en cada IA: `docs/SKILLS.md`.
- **Ramas:** nadie sube directo a `main`. Se trabaja en rama y con PR.
- **Nunca** subas llaves de API, tokens ni datos personales.
- **Al terminar:** marca los estados en el plan, deja una línea en la bitácora y actualiza el relevo.
