---
id: 20261222-092110-feature-0426-antigravity-plugin
title: Research — El kit como plugin de Antigravity (agy)
spec: ./spec.md
status: done
created: 2026-12-22
timeboxed: 2h
---

# Research — El kit como plugin de Antigravity (`agy`)

Medido con `agy` 1.6.2 en Windows 11, modelo `gemini-4-neon-high` (el de defecto de la cuenta), kit 3.2.1 de este worktree. 40 sesiones, el tope de la spec. Los scripts están en esta carpeta; `<s>` es una carpeta temporal.

## 1. Pregunta a resolver

¿Qué le falta al kit para que, instalado como plugin de `agy`, cargue sus skills, ejecute su CLI, entre por la puerta de cada petición y despache sus subagentes?

**Respuesta corta**: le faltan un manifest propio en `dist/` y un hook que hable el formato de `agy`. Las skills, la CLI y la entrada por la puerta ya funcionan sin tocar ninguna skill. El despacho de subagentes no se ha podido medir.

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — Skills: 29 de 29 y 0 marcas en una variante | cumple | Tres variantes, las tres con 29 skills y 3 agentes. Manifest en `dist/`: 0 marcas. Manifest en la raíz: 24 `SKILL.md` con marcas `<!-- kit: -->`. Raíz con `"skills": "dist/skills"`: 0 marcas, con 29 avisos de duplicado porque `skills/` se lee también | `out/load-dist.txt`, `out/load-root.txt`, `out/load-root-skills.txt` |
| O2 — CLI: 3 de 3 verbos con código 0 | cumple | `agy` **no** sustituye `${CLAUDE_PLUGIN_ROOT}`: llega literal al modelo, y la variable no está en el entorno. Aun así, 3 de 3 deducen la ruta de la carpeta de la skill y `capability index` sale con 0 | `out/cli-{1..3}.jsonl`, `out/score-cli.md` |
| O3 — Entrada sin hook: 9 de 9 | cumple | 9 de 9. Todas leen `using-sdd` y después la puerta correcta | `out/entry-*.jsonl`, `out/score-entry.md` |
| O4 — Hook `SessionStart`: 3 de 3 en una forma | cumple | Nativa 3 de 3 y portable 3 de 3, con un hook de prueba. El hook real del kit no inyecta nada sin adaptarlo (§2.1). Con él adaptado, la entrada repite 9 de 9 y el modelo va directo a la puerta | `out/hook-*`, `out/score-entry-hook.md` |
| O5 — Subagentes y avisos: 3 de 3 despachados y aviso visible | no medido | `agy agents` lista los tres. El modelo los invoca con el `TypeName` correcto, pero `agy -p` deniega `invoke_subagent` en 7 de 7 sesiones. El aviso de versión llega al modelo; que lo vea el usuario no se ha visto (§2.2) | `out/agents-list.txt`, `out/agents-dispatch-args.txt`, `out/agents-denied-*.jsonl`, `out/notice-1.jsonl` |
| O6 — Otros kits: tabla con fichero y línea | cumple | §2.3 | ficheros citados |

Órdenes, desde la raíz del repo y con `D` la carpeta del spike:

| Objetivo | Orden |
| --- | --- |
| O1 | `node $D/load.mjs <dist, root o root-skills> <s>` |
| O2 a O5 | `agy plugin install "$(node $D/build.mjs <variante> <s>)"`, `node $D/run.mjs <etiqueta> <n> "<petición>" <s> [versión]` y `node $D/score.mjs <etiqueta>` |

### 2.1 El hook, forma a forma

| Forma | Sesiones | Qué pasa |
| --- | --- | --- |
| La que deja la conversión del plugin de Claude Code (`"command": "node"`, sin `args`) | en local | `node` lee la entrada JSON como programa: `SyntaxError`, código 1, en 1 s. No espera al `timeout` (`out/hook-converted-local.txt`) |
| Hook real en forma de shell (`node ./cli/bin/sdd.js hook session-start`) | 2 | Arranca y no inyecta nada: busca el proyecto en `process.cwd()` (`cli/bin/session-start.js`, `runSessionStart`), que en `agy` es la carpeta del plugin |
| Lo mismo, dándole la carpeta del proyecto | 2 | Genera su salida, y `agy` la ignora: es la de Claude Code (`hookSpecificOutput`), no `injectSteps` |
| Lo mismo, traduciendo además la salida a `injectSteps` | 10 | El contexto llega en las 10 (`variants/shared/bridge.mjs`) |

La hipótesis de la fila, que la forma de shell sobrevive, es cierta solo a medias: el proceso arranca, pero faltan las otras dos piezas.

`agy` da la carpeta del proyecto en el campo `cwd` de `stdin` y ejecuta el hook en la raíz del plugin, como dice su documentación (`hooks`, `build-plugins`).

Nativa y portable empatan. Se elige la **nativa** porque `agy plugin validate` avisa de que la portable solo carga con los flags `enable-agent-plugins-spec` y `enable-agent-plugins-spec-1-1` encendidos (`out/hook-portable-install.txt`).

### 2.2 Subagentes y aviso

- `agy` no tiene `effort` por agente. El frontmatter que documenta admite `model` con `inherit`, `flash` o `pro` (`subagents`, «Custom subagents»); `effort` no figura. Qué hace con el campo no se ha medido.
- La denegación es del modo sin pantalla: «permission check failed for custom "tool:invoke_subagent"». Probé en `permissions.allow` `custom(tool:invoke_subagent)` (3 sesiones) y `custom(*)` (1): ninguna casa, y la documentación de permisos no nombra ninguna acción `custom`. La otra salida, `--dangerously-skip-permissions`, la excluye la spec. En una sesión interactiva `agy` puede preguntar; no se ha probado.
- El aviso entra como mensaje al modelo, no como aviso al usuario. Además su texto manda ejecutar `claude plugin update` y reiniciar Claude Code, que en `agy` no sirve.
- No hay evento `SessionEnd`: lo que hace el hook `session-end` del kit no corre en `agy`.

### 2.3 Cómo lo hacen los otros kits

| Kit | Manifest | Arranque | Raíz del plugin | Subagentes |
| --- | --- | --- | --- | --- |
| superpowers v7.0.0 | `.antigravity-plugin/plugin.json` en la raíz | Descripción de `using-superpowers`, sin hook: `docs/porting-to-a-new-harness.md:295`, `:806` | No la usa | `invoke_subagent` con `self` o `research`: `skills/using-superpowers/references/antigravity-tools.md:7` |
| caveman 5.1.0 | `plugin.json` mínimo que genera su instalador: `installer/install.js:1252-1296` | `rules/AGENTS.md`, regla siempre activa | No la usa | — |
| ponytail 5.3.3 | `plugin.json` en la raíz: `docs/agent-portability.md:33` | `AGENTS.md` copiado al proyecto: `INSTALL.md:115-121` | No la usa | — |
| pragma 1.1.0 | `plugin.json` en la raíz | `hooks.json` nativo, `sh ./hooks/report.sh SessionStart` | Ruta relativa | — |
| impeccable 4.13.7 | Ninguno: copia skills a `.agent/skills` (`README.md:320-327`) o se convierte desde Claude Code | Hook convertido, en forma de shell | `./skills/…` y `$env:CLAUDE_PLUGIN_ROOT` | Los cuatro suyos salen en `agy agents` |
| OpenSpec | Ninguno: escribe `.agent/skills` y `.agent/workflows` (`docs/supported-tools.md:68`) | Descripción de la skill | — | — |
| spec-kit | Ninguno: escribe `.agents/skills` (`src/specify_cli/integrations/agy/__init__.py:3`) | Descripción de la skill | — | — |

mattpocock-skills no nombra Antigravity.

Contraste con la documentación oficial (<https://antigravity.google/docs/build-plugins>, <https://antigravity.google/docs/hooks>):

- superpowers y caveman dicen que `agy` no tiene evento de arranque. Lo comprobaron con la 1.3.1 y la 1.2.17; en la 1.6.2 existe y funciona.
- La documentación recomienda `.antigravity-plugin/plugin.json` para repos que sirven a varias herramientas, que es lo que hace superpowers y lo que necesita el kit.
- En `SKILL.md` recomienda rutas relativas a la carpeta de la skill, y no documenta ninguna variable.

### 2.4 Instalación desde GitHub

`agy plugin install https://github.com/pikachumetal/sdd-kit/tree/main/dist` funciona hoy: instala 29 skills y 3 agentes desde la subcarpeta, con la conversión que rompe el hook. `agy plugin validate` rechaza esa misma ruta por falta de manifest, y no sabe leer el `marketplace.json` de Claude Code (`out/load-marketplace.txt`). Sin manifest propio, el kit no puede salir en el marketplace de Antigravity.

### 2.5 Límites de la medida

- 12 de las 18 sesiones de entrada acabaron por tiempo (180 s): 4 de 9 sin hook y 8 de 9 con él. El acierto mide la entrada por la puerta, no que la tarea termine. Con hook corrían 13 sesiones a la vez y sin él 9, así que las duraciones no se comparan.
- El sandbox de `agy` falla en esta máquina al cargar el perfil de PowerShell («Access is denied») y cada orden pierde de 11 s a 75 s. No es del kit.
- No probado: macOS y Linux, otros modelos, la app de Antigravity, una sesión interactiva y `dist/` con manifest propio instalado desde GitHub.

## 4. Recomendación

- **Elegida**: distribuir el kit para `agy` desde `dist/`, con manifest `.antigravity-plugin/plugin.json` y `hooks.json` nativo generados por el build · **Por qué**: O1 (29 de 29, sin marcas ni avisos de duplicados), O2 y O3 cumplen sin tocar skills, y O4 da el contexto y el aviso de versión con un hook adaptado.
- **Descartadas**:
  - Manifest en la raíz, como superpowers: carga las skills con las marcas sin expandir, o 29 avisos de duplicado si apunta a `dist/skills`.
  - Hook portable: depende de dos flags de `agy` y no da nada más.
  - Sin hook, solo con la descripción: la entrada cumple 9 de 9, pero se pierden el aviso de versión y el de migraciones. Vale como red si el hook falla.

## 5. Lo que sale

- **Instalar el kit en `agy` desde `dist/`** → fila por abrir. Carril feature, tamaño M. Toca `build/dist.ts` (manifest y `hooks.json`), `cli/bin/session-start.js` (proyecto desde el `cwd` de `stdin`, respuesta `injectSteps`, raíz del plugin en el contexto para que la ruta de la CLI no se adivine, y texto del aviso para `agy`), README, `architecture.md` y una ADR que amplíe la 0011.
- **Subagentes del kit en `agy`** → fila por abrir, detrás de la anterior. Carril spike, tamaño S. Mide en una sesión interactiva el despacho de `effort-*` y qué hace `agy` con `effort`, y decide a qué se traducen `opus`, `sonnet` y el effort en los 17 ficheros de `dist/skills` que los nombran. Mira también `sdd session tokens` y `sdd watch subagent`, que leen transcripciones de Claude Code.
- Cambiar `${CLAUDE_PLUGIN_ROOT}` en los `SKILL.md` → nada: O2 cumple sin ello, y la primera fila da la ruta en el contexto.
