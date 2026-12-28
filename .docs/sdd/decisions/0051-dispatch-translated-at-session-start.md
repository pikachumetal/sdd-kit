---
status: accepted
date: 2026-12-28
rutas:
  - cli/bin/session-start.js
---

# Fuera de Claude Code, una tabla del contexto de arranque traduce los despachos

## Contexto y problema

Las skills y los planes escriben cada despacho de subagente con los nombres de Claude Code: `sdd-kit:effort-medium`, `sonnet`, `opus`. Codex rechaza el modelo y no conoce el tipo ([research de la 0449](../changes/20261222-093256-feature-0449-codex-plugin/research.md) §2.3). En Antigravity el modelo da error, y el tipo lanza un subagente que no puede escribir ([research de la 0454](../changes/20261222-181721-feature-0454-antigravity-subagents-spike/research.md) §2). Esos nombres están en 22 ficheros de `dist/skills`.

## Opciones consideradas

- Una tabla por herramienta en el contexto que da el hook de sesión.
- Un fichero de referencia que enlaza cada despacho: se lee justo cuando hace falta, pero toca hasta 22 ficheros y alarga las skills también para Claude Code.

## Decisión

`cli/bin/session-start.js` añade la tabla de la herramienta que llama, entre el texto de la CLI y `using-sdd`. Claude Code no la recibe. Un plan escrito en Codex o en Antigravity lleva los nombres de Claude Code, y así vale en las tres herramientas. Lo eligió el dev-lead el 2026-12-28. Amplía la [ADR 0048](0048-kit-as-antigravity-plugin.md) y la [ADR 0050](0050-kit-as-codex-plugin.md), que siguen vigentes.

### Consecuencias

- Las skills no cambian: quien añade un despacho lo escribe para Claude Code. Un tipo o un modelo que la tabla no nombra pide una fila nueva.
- En Codex, y en Antigravity con un modelo que no sea Gemini, los subagentes corren con el modelo de la sesión, también los que el kit pide a Opus.
- El agente lee la tabla al arrancar y el despacho puede llegar mucho después. Que aguante una sesión larga está sin medir.

### Confirmación

`cli/test/hook/session-start-agy.test.ts` y `session-start-codex.test.ts` fijan el texto y su orden, y `session-start.test.ts`, que Claude Code no la recibe. Que un agente la siga se midió con un sujeto por herramienta, en `out/` de la [0457](../changes/20261228-152615-feature-0457-dispatch-outside-claude-code/spec.md).
