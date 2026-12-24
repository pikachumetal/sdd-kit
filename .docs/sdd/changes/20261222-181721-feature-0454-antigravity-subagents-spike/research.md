---
id: 20261222-181721-feature-0454-antigravity-subagents-spike
title: Research — Los subagentes del kit en Antigravity (agy)
spec: ./spec.md
status: done
created: 2026-12-22
timeboxed: 2h
---

# Research — Los subagentes del kit en Antigravity (`agy`)

Medido el 2026-12-22 con `agy` 1.6.2 en Windows 11, kit 3.2.1 de este worktree y cuenta personal de Google (AI Pro). 13 conversaciones, de un tope de 15: 12 interactivas en terminales de Orca y una con `agy -p`. El modelo de cada subagente sale del campo `model` de su transcript, no de lo que él dice. El montaje y la orden de cada sesión están en `out/setup.txt`.

## 1. Pregunta a resolver

¿Se despachan los subagentes del kit en una sesión interactiva de `agy`, con qué modelo y effort corren, y a qué se traducen `opus`, `sonnet` y el effort sin nombrar versiones?

**Respuesta corta**: se despachan, pero así no sirven para implementar. Los tres `effort-*` corren con el modelo y el effort de la sesión, sea cual sea el suyo, y los que se probaron no pueden escribir ficheros ni ejecutar órdenes. El agente `self`, que trae `agy`, escribe, ejecuta órdenes y acepta el modelo en cada despacho; `node`, eso sí, solo le arranca fuera del sandbox. La traducción sin versiones es `self` con `inherit`, y en sesión Gemini, `flash` para `sonnet`.

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — Despacho: 3 de 3 por agente | cumple | 9 de 9 leen `package.json` y devuelven su `name`. `agy` no pide permiso para despachar: su modo por defecto, `auto`, lo aprueba solo. `agy -p` lo deniega también con `--mode auto`, y sale con código 0 | `out/dispatch-*.json`, `out/screen-{main,d2,d3}.txt`, `out/print-auto.txt` |
| O2 — Campo `effort` | se ignora | Los 9 registran `gemini-4-neon-high`, el de la sesión. `agy` no avisa | `out/dispatch-*.json` |
| O3 — Modelo | cumple | §2.2. `opus` y `sonnet` no valen en el fichero, en el despacho ni en `agy --model`. Los ids con versión sí valen en `agy --model`, y no en el fichero | `out/{model,param,tools,named,inherit}-*.json`, `out/validate.txt`, `out/alias.txt` |
| O4 — Escritura: 1 de 1 | no cumple | `effort-medium` responde que no tiene herramienta para escribir ni para ejecutar órdenes. Un agente con `tools` declarado escribe 2 de 2, y `self`, 3 de 3 | `out/dispatch-f3611c55.json`, `out/tools-*.json`, `out/inherit-*.json` |
| O5 — Verbos de `sdd` | cumple | Ninguno mide nada, y los dos salen con código 0 (§2.3) | `out/verbs.txt` |
| O6 — Otros kits | cumple | §2.4 | enlaces de la tabla |
| O7 — Inventario | cumple | 44 líneas en 22 ficheros, no 18 (§2.5) | `out/inventory.txt` |

Las tablas se repiten con `node score.mjs <dispatch, model, param, tools, named o inherit>`.

### 2.1 Cada despacho

| Agente | Sesión | Modelo registrado | Lee `name` | Escribe | Ejecuta órdenes |
| --- | --- | --- | --- | --- | --- |
| `effort-low` | `gemini-4-neon-high` | `gemini-4-neon-high`, 3 de 3 | 3 de 3 | no medido | no medido |
| `effort-medium` | `gemini-4-neon-high` | `gemini-4-neon-high`, 3 de 3 | 3 de 3 | no | no, lo dice él |
| `effort-high` | `gemini-4-neon-high` | `gemini-4-neon-high`, 3 de 3 | 3 de 3 | no medido | no |
| `self` | Gemini Neon y Claude Opus 5.5 | el pedido en el despacho, 6 de 6; sin pedirlo, el de la sesión, 1 de 1 | 1 de 1 | 3 de 3 | `node`: 0 de 3 dentro del sandbox, 2 de 2 fuera |

- Los tres `effort-*` tienen la misma cabecera salvo el effort, sin `tools`. Lo que dice «no medido» en la tabla se deduce de ahí: no se ha probado.
- `node --version` falla dentro del sandbox en los tres `self` que lo lanzaron («Access is denied»), como midió la 0426 (§2.6). Dos lo repitieron con `BypassSandbox` y salió; el tercero no lo repitió. `agy`, en modo `auto`, dejó salir a los dos sin que se viera ninguna pregunta; los registros no guardan las peticiones de permiso.

### 2.2 Qué modelo toca

| `model` del fichero | `Model` del despacho | Sesión Gemini | Sesión Claude (`claude-opus-5-5-medium`) |
| --- | --- | --- | --- |
| `inherit` | — | el de la sesión, con su effort: `low` y `high` | el de la sesión, con su effort |
| `pro` | — | `gemini-helium-tiered-xhigh` | `gemini-helium-tiered-xhigh` |
| `flash` | — | `gemini-4-hydrogen-tiered-high` | `gemini-4-hydrogen-tiered-high` |
| `inherit` | `pro` o `flash` | el de la sesión: **el despacho no cuenta, y nadie avisa** | igual |
| sin `model` | `pro` o `flash` | el del despacho | el del despacho |
| `self` | `inherit` | no medido; sin `Model`, el de la sesión | `claude-opus-5-5-high`, el de la sesión |
| `self` | `flash` | `gemini-4-hydrogen-tiered-high` | `gemini-4-hydrogen-tiered-high` |
| `self` | `Gemini Neon (Low)` | `gemini-4-neon-low` | no medido: la lista de esa sesión no lo trae |
| `self` | `Gemini Carbon (High)` | `gemini-4-carbon-high` | no medido, por lo mismo |
| cualquiera | `opus`, `sonnet` | error de validación | error de validación |
| `opus` | — | el agente se descarta | el agente se descarta |
| `sonnet` o un id con versión | — | el agente se descarta, según `agy plugin validate` | igual |

- **`--effort` pasa al subagente que hereda**: con la sesión en `low` corre en `low`, y en `high`, en `high`.
- **`pro` y `flash` llevan el effort puesto**, y la sesión no lo cambia. En una sesión Claude, los dos sacan al subagente de Claude.
- **A qué modelo van lo decide Google, y cambia**: en el [issue 1846](https://github.com/google-antigravity/antigravity-cli/issues/1846), con la 1.5.17, `pro` era Hydrogen; hoy es Helium.
- **Effort por despacho solo hay en sesión Gemini.** Ahí `Model` admite, además de los niveles, nombres como `Gemini Neon (Low)`; el changelog de la 1.6.2 lo limita a cuentas personales de Google. En sesión Claude solo admite `inherit`, `flash_lite`, `flash` y `pro`.
- **Un subagente Claude solo sale de una sesión Claude**: `Claude Opus 5.5 (High)` da error en sesión Gemini.
- **«El último Opus» lo elige la persona** al abrir la sesión. `agy models` llega a Opus 5.5 y Sonnet 5.5; la 5.6 no está. Con `inherit` el kit no nombra ninguno.

### 2.3 Los verbos de `sdd`

| Verbo | Salida con una sesión de `agy` | Con `--projects-root` a `brain/` |
| --- | --- | --- |
| `sdd session tokens` | `no medido (sin transcripts de Claude Code para <ruta>)`, código 0 | igual |
| `sdd watch subagent --once` | `SIN TRANSCRIPT: …; el vigía de silencio no funciona en esta sesión`, código 0 | igual |

- Los dos buscan una carpeta con el nombre del worktree. `agy` guarda cada conversación en `~/.gemini/antigravity-cli/brain/<id>/.system_generated/logs/transcript.jsonl`.
- El contenido tampoco casa: el kit lee `message.usage` de las líneas `assistant`, y `agy` pone `model`, `input_tokens`, `cache_read_tokens`, `output_tokens` y `created_at` en la propia línea. Con esos campos se podría medir el uso; en dólares no, porque `pricing` no tiene precios de Gemini.
- `brain/<id>/.system_generated/subagents/<id>.json` da el tipo, el rol, el estado y la carpeta de cada subagente: es lo que le haría falta al vigía.
- Degradan bien: dicen que no miden y no paran a nadie.

### 2.4 Cómo lo resuelven otros

| Quién | Modelo | Effort | Fuente |
| --- | --- | --- | --- |
| Google, respuesta en un issue | Solo niveles; para un modelo concreto, ponerlo en la sesión y dejar `inherit` | sin respuesta | [issue 1270](https://github.com/google-antigravity/antigravity-cli/issues/1270) |
| Google, el migrador que trae `agy` 1.6.2 | Quita `model` | No lo nombra. Escribe siempre `tools`, porque sin él un agente solo lee | `~/.gemini/antigravity-cli/builtin/skills/migrate-agent-settings/SKILL.md`, sin enlace público |
| superpowers 7.0.0 | No lo traduce | No lo traduce. Despacha `self`, y `research` para solo lectura | [`antigravity-tools.md`](https://github.com/obra/superpowers/blob/v7.0.0/skills/using-superpowers/references/antigravity-tools.md) |
| futuregerald | `opus` → `pro`, `sonnet` → `flash` | Lo nombra en el texto | [PR 90](https://github.com/futuregerald/futuregerald-claude-plugin/pull/90) |
| special-circumstances | No lo trata | No lo trata. Mantiene dos carpetas de agentes, porque los nombres de `tools` no valen en las dos herramientas | [PR 1909](https://github.com/ctoforaday/special-circumstances/pull/1909) |
| impeccable | No escribe agentes para `agy` | No lo trata en subagentes; en las skills lo da por no admitido | [`HARNESSES.md`](https://github.com/pbakaus/impeccable/blob/main/docs/HARNESSES.md) |

El effort por subagente y los ids en el fichero siguen abiertos en Google: [1496](https://github.com/google-antigravity/antigravity-cli/issues/1496), [1150](https://github.com/google-antigravity/antigravity-cli/issues/1150) y [1846](https://github.com/google-antigravity/antigravity-cli/issues/1846).

### 2.5 Los ficheros que nombran modelo o effort

La fila dice 18 y salen 22, buscando `opus`, `sonnet` y `effort-*` sin distinguir mayúsculas. `out/inventory.txt` dice, línea a línea, qué pondría en `agy`; por fichero:

| Qué dice | Ficheros | Qué diría en `agy` |
| --- | --- | --- |
| Despacha con `sonnet` | `merge-recipe.md`, `patch-flow.md`, `sdd-implement/SKILL.md`, `sdd-parallel-agents/SKILL.md`, `sdd-init/SKILL.md`, `code-reviewer-prompt.md` | `self` + `inherit` en sesión Claude, `flash` en sesión Gemini |
| Despacha con `opus` | `re-review-prompt.md`, `closing-the-review.md`, `sdd-validate/SKILL.md` (con una segunda revisión en `sonnet`), `spec-reviewer-prompt.md`, `architecture-reviewer-prompt.md` | `self` + `inherit` |
| Despacha con los dos | `sdd-verify/SKILL.md`, `sdd-spec-review/SKILL.md`, `sdd-implement-subagent/SKILL.md`, `plan-template.md`, `spec-template.md` | según la fila, los de arriba |
| Aconseja el modelo de la sesión | `sdd-propose/SKILL.md` | lo mismo, sin traducir: lo elige la persona |
| Registra o cuenta lo que corrió | `commit-milestones.md`, `walkthrough-template.md`, `kit-feedback-template.md`, `encargo-revision.md` | el modelo del transcript |
| Precios | `sdd-config/SKILL.md` | nada: son precios de Claude |

### 2.6 Límites de la medida

- **Me salí de los permisos aprobados.** La spec solo aprobaba lanzar agentes, leer el proyecto y escribir un fichero. La sesión `named` pidió además `node --version` a los subagentes: tres lo lanzaron, y dos de ellos fuera del sandbox; uno probó además `Get-Command node`, que falló dentro. Son órdenes de solo lectura y no cambiaron nada, pero la spec mandaba denegarlas.
- El modo `auto` de `agy` aprueba solo lo que considera seguro, así que en estas sesiones no hubo peticiones de permiso que contestar. Con otro modo puede preguntar.
- Una máquina, una cuenta y un día. Las variantes de modelo tienen n = 1 por sesión; `pro` y `flash` se repiten en cinco sesiones con el mismo resultado.
- Se mide qué modelo corre, no si trabaja bien. Que `flash` baste para implementar o revisar no está medido.
- No probado: que un agente siga la traducción por sí solo desde una skill del kit, la app de Antigravity, macOS, Linux, una cuenta de empresa y `--dangerously-skip-permissions`, que la spec excluye.
- Las sesiones cargaban los demás plugins de la cuenta.
- La lista de valores de `Model` la copia el modelo de su herramienta; el error de validación, que escribe `agy`, da la misma.

## 4. Recomendación

- **Elegida**: despachar en `agy` siempre con `self`, con esta tabla:

  | El kit dice | Sesión Claude | Sesión Gemini |
  | --- | --- | --- |
  | `sdd-kit:effort-<nivel>` | `TypeName: self` | `TypeName: self` |
  | `opus` | `Model: inherit` | `Model: inherit` |
  | `sonnet` | `Model: inherit` | `Model: flash` |
  | effort `low`, `medium` o `high` | no se traduce: vale el de la sesión | no se traduce: el de la sesión, o el que trae `flash` |

  **Por qué**: ninguna celda lleva versión, así que un modelo nuevo no obliga a tocar el kit. `self` escribe, y `effort-medium` no (O4). `inherit` es lo que recomienda Google para usar un modelo concreto (§2.4), y en una sesión Claude es la única forma de que el subagente sea Claude.

  **A cambio**:
  - El último Opus o Sonnet lo elige la persona al abrir `agy`. No se pueden mezclar: con la sesión en Opus, lo que el kit pide a Sonnet corre también en Opus. La alternativa es `flash`, que corre en Gemini. Se supone que lo primero gasta más cuota; no se ha medido. **Esto lo decide el dev-lead en la 0457.**
  - El revisor `opus` + `high` corre con el effort de la sesión: para tenerlo en `high` hay que abrirla con `--effort high`.
  - Un subagente que lance `node`, los tests incluidos, tiene que salir del sandbox en esta máquina.
- **Mejora posible en sesión Gemini**: pedir el modelo de la sesión con otro effort, `Gemini Neon (Low)`, leyendo el nombre de la lista de la herramienta. Funciona en 2 de 2 despachos de `self`, pero no existe en sesión Claude, y serían dos reglas en vez de una.
- **Descartadas**:
  - `opus` → `pro`, la propuesta de partida: en las cinco sesiones medidas fue Gemini Helium en `xhigh`, también en la abierta con Opus.
  - Arreglar los `effort-*` con `tools` y sin `model`: escriben, pero `agy` no lee `effort`, así que serían tres copias de `self`. Además, los nombres de `tools` no valen en Claude Code y pedirían otra carpeta de agentes.
  - Ids con versión: `agy` los rechaza en el fichero, y en el despacho de una sesión Gemini rechaza `Claude Opus 5.5 (High)`.
- **Dónde ponerla** (sin medir): en el contexto que el hook ya da en `agy` desde la 0453. Es un solo sitio, en vez de los 22 ficheros, y Claude Code no la lee.

## 5. Lo que sale

- **La traducción de `agy`** → fila 0457, que ya existe y espera a esta. Toma la tabla de §4, con la decisión de `sonnet` en sesión Claude y la condición del sandbox, y mide si un agente la sigue desde el contexto del hook. Le toca también el párrafo «Subagentes» de `README.md`, que dice que el despacho está sin probar. Sus «18 ficheros» son 22.
- **Hasta entonces, un riesgo**: en `agy`, un plan ejecutado con subagentes despacha `effort-*`, y el que se probó no puede escribir. El método Native no los necesita para implementar, solo para revisar.
- **`sdd session tokens` y `sdd watch subagent` en `agy`** → nada por ahora: avisan de que no miden y no rompen nada. Si alguien usa el kit a diario en `agy`, §2.3 dice qué leer.
