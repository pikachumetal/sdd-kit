---
id: 20261222-093256-feature-0449-codex-plugin
title: Research — El kit como plugin de Codex
spec: ./spec.md
status: done
created: 2026-12-22
timeboxed: 2h
---

# Research — El kit como plugin de Codex

Medido con `codex-cli` 0.179.0 en Windows 11 y el kit 3.2.1 de este worktree. Modelo de las sesiones: `gpt-6-luna` con su effort por defecto (`medium`), porque la cuenta usada solo ofrece `gpt-6-luna` y `gpt-5.6-luna`. 36 sesiones con modelo real, de las 40 de tope. Los scripts están en esta carpeta; `<s>` es una carpeta temporal.

## 1. Pregunta a resolver

¿Qué le falta al kit para que, instalado como plugin de Codex, cargue sus skills, ejecute su CLI, entre por la puerta de cada petición y despache sus subagentes?

**Respuesta corta**: hoy ya se instala y carga las 29 skills sin cambiar nada, pero nadie las usa: sin hook, 0 de 9 sesiones entran por su puerta. Le faltan un hook con otra forma, la ruta de la CLI resuelta y una traducción de los despachos de subagentes.

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — Skills: 29 de 29 y 0 marcas en una variante | cumple | El repo tal cual: 29 y 0 marcas, desde `dist/`. También con `.codex-plugin/` en `dist/` y con `plugin.json` portable en `dist/`. Con el manifiesto en la raíz el modelo ve las 29 de `dist/skills/`, pero se copia el repo entero a la caché: 60 `SKILL.md`, 24 con marcas | `out/load-{as-is,dist,portable,root}.txt` |
| O2 — CLI: 3 de 3 verbos con código 0 | no cumple | 2 de 3. Codex no sustituye `${CLAUDE_PLUGIN_ROOT}` en el `SKILL.md` y la variable no está en la terminal del agente. Dos pusieron la ruta de la carpeta de la skill; el tercero lanzó `D:\cli\bin\sdd.js` y falló con `MODULE_NOT_FOUND`. Con una petición natural, 0 de 3 lanzaron la CLI: buscaron el dato a mano | `out/cli-{1..3}.jsonl`, `out/cli-natural-{1..3}.jsonl`, `out/score-cli.md`, `out/score-cli-natural.md` |
| O3 — Hooks: 3 de 3 en al menos una forma | cumple | Con `command` y `args`, la forma actual: 0 de 3, sin ningún error. Con todo en `command`: 3 de 3, y `using-sdd` llega entero. Detalle en §2.1 | `out/capture-hook-*.txt`, `out/capture-kit-hook-notice.txt` |
| O4 — Entrada: 9 de 9 sin hook y 9 de 9 con él | no cumple | Sin hook, 0 de 9: ninguna lee una skill. Con hook, 6 de 9: los 3 arreglos y las 3 features leen `sdd-propose` sin editar antes; las 3 preguntas anuncian `sdd-explore` y acaban el turno sin leerla | `out/entry-*.jsonl`, `out/score-entry.md`, `out/score-entry-hook.md` |
| O5 — Subagentes: 3 de 3 despachados con su effort | no cumple | 0 de 3. `spawn_agent` rechaza `sonnet` («Unknown model `sonnet` for spawn_agent») y ninguna sesión pudo pedir el tipo `sdd-kit:effort-*`. Pidiendo solo el effort, 1 de 1 sale y con `high` en su registro | `out/agents-*.jsonl`, `out/score-agents.md`, `out/models.txt` |

La app de Codex está **sin medir**: no está instalada en esta máquina.

Órdenes, desde la raíz del repo y con `D` la carpeta del spike:

| Objetivo | Orden |
| --- | --- |
| O1 | `node $D/build.mjs <as-is, root, dist o portable> <s>`, que corre `codex plugin marketplace add <ruta>`, `codex plugin add sdd-kit@sdd-kit --json` y `codex debug prompt-input` |
| O3 | `node $D/capture.mjs <etiqueta> <variante> <s> [versión del marcador] [opciones]`: un servidor local hace de modelo y guarda la petición real de `codex exec`, sin gastar cuota |
| O2, O4 y O5 | `node $D/run.mjs <etiqueta> <n> "<petición>" <s> <variante> [opciones]` y `node $D/score.mjs <etiqueta>` |

### 2.1 Los hooks

| Caso | Qué pasa |
| --- | --- |
| `"command": "node"` y `"args"`, como hoy | El hook de prueba no deja registro ni contexto, y Codex no lo dice. `args` no figura en su documentación |
| Todo en `command` | Corren `SessionStart` y `SessionEnd`. `${CLAUDE_PLUGIN_ROOT}` se resuelve ahí, y el hook recibe `PLUGIN_ROOT` y `CLAUDE_PLUGIN_ROOT`. Arranca en la carpeta del proyecto, así que el `session-start` del kit funciona sin cambios |
| Sin aprobar | No corre, y `codex exec` no avisa. La documentación pide aprobarlo con `/hooks`, y otra vez cuando cambia |
| Marcador del proyecto en `99.0.0` | El aviso de versión llega al agente, pero le manda ejecutar `claude plugin update` y reiniciar Claude Code |
| `.codex-plugin/plugin.json` en `dist/` con `"hooks": "./hooks/codex-hooks.json"` | Codex usa ese fichero (1 de 1) y el `hooks.json` de Claude Code queda intacto |

### 2.2 Por qué no basta la descripción

- Codex 0.179.0 trae encendida la opción `omit_skill_descriptions`: el modelo recibe los nombres y las rutas de las skills, sin su descripción (`out/capture-as-is.txt`).
- Con `--disable omit_skill_descriptions` las descripciones salen (`out/capture-descriptions.txt`), pero solo acierta 1 de 3 (`out/score-described.md`). Además, la opción es de cada usuario: el plugin no puede cambiarla.

### 2.3 Subagentes

- La documentación de Codex solo lee agentes propios de `~/.codex/agents/` y `.codex/agents/`, en TOML. Un plugin no tiene campo para ellos: `agents/effort-*.md` se copia a la caché y no se usa.
- `spawn_agent` admite `reasoning_effort`, así que el effort que pide el kit se puede pasar sin tipo propio.
- Codex no despacha subagentes salvo que lo pidan el usuario, un `AGENTS.md` o una skill. Los despachos del kit entran en esa excepción.
- 18 ficheros de `skills/` nombran `opus`, `sonnet`, `haiku` o `fable` (`out/models.txt`).

### 2.4 Límites de la medida

- Un solo modelo, y el más barato de la familia: no se sabe cuánto suben O2 y O4 con otro mayor.
- El acierto mide que se lee la puerta, no que la tarea avance. De las 6 que leen `sdd-propose`, 5 se paran diciendo que faltan `PRODUCT.md` y `ROADMAP.md`: los buscan en `.docs/sdd/` y están en la raíz del proyecto.
- El sandbox de Codex no puede arrancar el `pwsh` de la Microsoft Store («CreateProcessAsUserW failed: 5»). Las sesiones corren con `windows.sandbox="unelevated"` y Windows PowerShell. A un compañero con ese `pwsh` le puede fallar toda orden, con el kit o sin él.
- En la primera sesión tras iniciar sesión, el kit desapareció de `config.toml` y de la lista de skills. Dos reinstalaciones no lo repitieron: visto una vez, sin causa.
- `codex plugin list` se quedó colgado dos veces con la sesión recién iniciada.
- Codex leyó también las 8 skills personales de `~/.agents/skills` de esta máquina, aunque la carpeta de usuario estaba aislada. En una sesión de subagentes el agente se fue a una de ellas (`orchestration`).
- No probado: macOS y Linux, la sesión interactiva, la aprobación con `/hooks` y la instalación desde GitHub.

### 2.5 Frente a Antigravity (0426)

| | Codex | `agy` |
| --- | --- | --- |
| Instalar sin tocar nada | Sí, con el marketplace de Claude Code | Sí, por conversión, que rompe el hook |
| Entrada sin hook | 0 de 9 | 9 de 9 |
| Hook del kit | Basta cambiar cómo se declara | Hay que adaptar también la carpeta y la salida |
| Ruta de la CLI | Falla 1 de 3 | 3 de 3 la deducen |
| Subagentes | Rechaza el modelo; con effort solo, sale | Sin medir |

En Codex el hook es imprescindible; en `agy`, una mejora. Los dos comparten el aviso de versión escrito para Claude Code, la ruta de la CLI y los nombres de modelo.

## 4. Recomendación

- **Elegida**: distribuir el kit para Codex desde `dist/`, con `.codex-plugin/plugin.json` y un fichero de hooks propio, generados por el build · **Por qué**: O1 cumple desde `dist/`, O3 cumple con todo en `command`, y O4 pasa de 0 a 6 de 9 con ese hook. El hook de Claude Code no cambia.
- **Descartadas**:
  - Dejarlo como está: se instala, pero O4 da 0 de 9 y nadie avisa de que el hook no corre.
  - Manifiesto en la raíz: copia el repo entero a la caché de cada usuario.
  - `plugin.json` portable en `dist/`: carga igual, pero no se probó con hooks y convive peor con el formato de Claude Code.
  - Sin hook, con las descripciones encendidas: 1 de 3, y depende de la configuración de cada usuario.

## 5. Lo que sale

- **Instalar el kit en Codex con su hook** → fila por abrir. Carril feature, tamaño S. Toca `build/dist.ts` (manifiesto y `codex-hooks.json`), `cli/bin/session-start.js` (raíz del plugin en el contexto, para que la CLI no dependa de la variable, y texto del aviso para Codex), README (instalar, aprobar con `/hooks`, el `pwsh` de la Store), `architecture.md` y una ADR que amplíe la 0011. Comparte `session-start.js` y `build/dist.ts` con la primera fila de la 0426: van una detrás de otra, o juntas.
- **Despachos del kit fuera de Claude Code** → fila por abrir, detrás de la anterior y común con la segunda de la 0426. Carril feature, tamaño M. Una tabla que diga, por herramienta, a qué se traducen el tipo `effort-*` y los modelos de los 18 ficheros; en Codex, `reasoning_effort` y el modelo heredado.
- **Lo que pasa después de la puerta** (preguntas que no leen `sdd-explore`, documentos de la raíz que no se encuentran) → nada por ahora: solo está visto con el modelo más barato. Se repite con otro mayor al cerrar la primera fila.
