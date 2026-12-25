# Skills y plugins: cómo instalarlos en cada IA

**Dónde están:** `.claude/skills/<nombre>/SKILL.md`, con una copia idéntica en `.agents/skills/`.

| Skill | Para qué | De dónde viene |
|---|---|---|
| `like-music-desarrollo` | Trabajar en este proyecto | Propia |
| `motor-city-diseno-ui` | Auditoría de diseño sin clichés de IA, para portadas y HUD | Ecosistema (Hallmark, MIT) |
| `motor-city-web-moderna` | HTML, CSS y JS modernos con compatibilidad Baseline | Ecosistema (Modern Web Guidance, Apache‑2.0) |
| `motor-city-qa-playwright` | Pruebas en el navegador del celular (412 × 860) | Ecosistema (MIT) |
| `motor-city-revision-ia` | Revisar los cambios hechos por IA | Ecosistema |
| `motor-city-skills-externas` | Cuándo usar las skills de terceros | Ecosistema |

## Instalación por IA
| IA | Cómo |
|---|---|
| **Claude Code** | Las lee solo desde `.claude/skills/`. Para tenerlas en cualquier proyecto: `cp -r .claude/skills/* ~/.claude/skills/` |
| **Codex (ChatGPT)** | Lee `AGENTS.md` y `.agents/skills/`. Para todos tus proyectos: `cp -r .agents/skills/* ~/.codex/skills/` |
| **Gemini CLI y Antigravity** | Leen `GEMINI.md` y `.agents/skills/`. Para todos tus proyectos: `cp -r .agents/skills/* ~/.gemini/skills/` |
| **Cursor** | Lee `AGENTS.md`. Para que también lea las skills, copia cada `SKILL.md` a `.cursor/rules/<nombre>.mdc` |
| **Otra IA** | Pega el `SKILL.md` que necesites al inicio de la conversación |

## Integración automática (ecosistema)
- Desde una carpeta con `motorcity` al lado:
  `node ../motorcity/motor.mjs skills --integrar --agente <claude-code|codex|antigravity|gemini-cli|cursor>`.
- **Al cambiar una skill:** edita `.claude/skills/` y copia a `.agents/skills/` con
  `cp -r .claude/skills/. .agents/skills/`.
