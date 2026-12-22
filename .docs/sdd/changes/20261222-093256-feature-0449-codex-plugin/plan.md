---
id: 20261222-093256-feature-0449-codex-plugin
feature: 0449
title: Plan de implementación — Spike: el kit como plugin de Codex (CLI y app)
spec: ./spec.md
status: approved
created: 2026-12-22
---

# Plan de implementación — Spike: el kit como plugin de Codex (CLI y app)

## Decisiones que he tomado yo — valida estas

1. Modelo: las tres tasks las hace esta sesión (Native, spike), sin despachos salvo la revisión final.
2. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`) sobre los scripts y `research.md`. Sin eje Arquitectura.
3. Cada variante se instala en su propio `CODEX_HOME`, copia del que tiene la sesión iniciada, así que no se pisan. Las sesiones van en tandas de 3 como mucho.
4. Reparto de las 40 sesiones: O2, 3; O3, 7; O4, 18; O5, 3. Suman 31, y quedan 9 para fallos de entorno.
5. Las tres tasks son una menos de las 4 previstas al aprobar: instalar y ejecutar la CLI comparten scripts.
6. Coste estimado: 1,5 h de sesión; revisión final ~3 $; cuota de Codex, sin precio conocido.
7. Review Focus: 5 entradas; ver la sección.

**Goal**: medir en `codex-cli` 0.179.0 los cinco objetivos de la spec y proponer las filas del trabajo real.

**Architecture**: `build.mjs` arma cada variante del plugin en el scratchpad a partir del repo y de los manifiestos y hooks de `variants/`, y la instala en un `CODEX_HOME` propio. `run.mjs` lanza `codex exec --json` en un proyecto desechable y guarda el flujo en `out/`. `score.mjs` lee esos flujos y cuenta los aciertos.

**Tech Stack**: Node (`.mjs`, solo `node:*`), `codex-cli` 0.179.0.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija).

**Eje Arquitectura**: no — solo scripts y documentos en la carpeta del spike.

## Restricciones globales

### De código

- `codex-cli` 0.179.0; el modelo por defecto de la cuenta, anotado en cada salida; 40 sesiones como máximo.
- Sandbox `workspace-write`. Nunca `--dangerously-bypass-approvals-and-sandbox`. `--dangerously-bypass-hook-trust`, solo en los proyectos desechables.
- `~/.codex` del usuario no se lee ni se escribe: toda orden de Codex lleva `CODEX_HOME` dentro del scratchpad.
- Las variantes, los `CODEX_HOME` y los proyectos desechables viven en el scratchpad; en la carpeta del spike solo quedan scripts, `variants/`, `project/`, `out/` y documentos. Nada en la raíz del repo, `dist/` ni `skills/`.
- Las salidas no llevan credenciales, el correo del usuario, ids de cuenta ni rutas de su carpeta de usuario.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: decisiones 1 y 2.

## Review Focus

- El sandbox deniega una orden y parece que falla el kit → la tabla separa «denegado» de «falla» · Task 1, columna `Denegadas` de `score.mjs`.
- Codex lee las skills de otra copia (el worktree, `~/.claude`, `~/.agents/skills`) y no la instalada → se anota la ruta leída · Task 1, columna `Ruta`.
- El modelo dice que recibió el contexto del hook sin haberlo recibido → el hook inyecta un código aleatorio por sesión y se busca en la respuesta · Task 2, `out/hook-*.jsonl`.
- El contexto del hook llega cortado → el código va al principio y otro distinto al final, y se piden los dos · Task 2, `out/hook-*.jsonl`.
- El subagente dice qué modelo y effort tiene, y se equivoca → se leen del registro de su sesión, no de su respuesta · Task 3, `out/agents-*.jsonl`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: tres scripts cortos, sin dependencias.
- [x] **YAGNI gate**: nada abstraído.
- [x] **Constitution check**: Art. VII, Art. X y Art. XI (todo en la carpeta del evento).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en la carpeta del spike): `build.mjs`, `run.mjs`, `score.mjs`, `variants/`, `project/`, `out/`, `research.md`.

**NO se tocan**: `skills/`, `dist/`, `hooks/`, `agents/`, `cli/`, `.claude-plugin/`.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El sandbox de Windows impide correr `node` | media | O2 a medias | se anota como hallazgo; si no hay forma sin saltarse el sandbox, «no medido» |
| La cuota se agota | media | objetivos sin medir | parar y decirlo |
| Copiar la sesión iniciada a varios `CODEX_HOME` invalida el token al renovarse | baja | hay que volver a entrar | tandas seguidas y cortas; si pasa, un solo `CODEX_HOME` y variantes en serie |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Qué instala y carga Codex, y si la CLI funciona

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1 y O2 · `out/load-*.txt`, `out/cli-*.jsonl` · filas O1 y O2 de `research.md`.
**Superficies**: docs (scripts de investigación).
**Verificación**: `node .docs/sdd/changes/20261222-093256-feature-0449-codex-plugin/score.mjs cli` → `cli: 3 sesiones`, código 0.

**Interfaces**:
- Consume: nada.
- Produce: `build.mjs <variante> <scratchpad>` deja la variante en `<scratchpad>/variants/<variante>`, la instala en `<scratchpad>/homes/<variante>` y escribe `out/load-<variante>.txt`; `run.mjs <etiqueta> <n> "<petición>" <scratchpad> <variante>` escribe `out/<etiqueta>-<i>.jsonl`; `score.mjs <etiqueta>` imprime una tabla `Sesión | Modelo | Skills leídas | Ruta | Denegadas | Acierto` y `<etiqueta>: <n> sesiones`.

**Ficheros**: crear `build.mjs`, `run.mjs`, `score.mjs`, `project/`, `variants/{as-is,root,dist,portable}/`.

- [ ] **Step 1**: armar `as-is` (el repo sin tocar), `root` (`.codex-plugin/plugin.json` en la raíz, `"skills": "./dist/skills/"`), `dist` (`.codex-plugin/plugin.json` dentro de `dist/`) y `portable` (`plugin.json` en `dist/`); las tres últimas, con `.agents/plugins/marketplace.json`.
- [ ] **Step 2**: por cada una, `codex plugin marketplace add <ruta>`, `codex plugin add sdd-kit@sdd-kit --json`, `codex plugin list` y `codex debug prompt-input`; contar las skills que ve el modelo, su carpeta y las marcas `<!-- kit: … -->` de sus `SKILL.md`. Salida en `out/load-<variante>.txt`.
- [ ] **Step 3**: con la mejor variante, 3 sesiones que piden seguir una skill que corre `sdd capability index`; anotar el texto visto en lugar de `${CLAUDE_PLUGIN_ROOT}`, la orden lanzada y su código.
- [ ] **Step 4**: commit de la task.

### Task 2 — Hooks y entrada por la puerta

**Tras**: Task 1
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O3 y O4 · `out/hook-*.jsonl`, `out/entry-*.jsonl`, `out/entry-hook-*.jsonl` · filas O3 y O4 de `research.md`.
**Superficies**: docs.
**Verificación**: `node .docs/sdd/changes/20261222-093256-feature-0449-codex-plugin/score.mjs entry` → `entry: 9 sesiones`, código 0.

**Interfaces**:
- Consume: los tres scripts de la Task 1 y su mejor variante.
- Produce: `variants/hook-args/`, `variants/hook-command/` y la forma del hook elegida.

**Ficheros**: crear `variants/{hook-args,hook-command}/` con su `hooks.json` y su `probe.mjs`.

- [ ] **Step 1**: `hook-args` (`"command": "node"` y `"args"`) y `hook-command` (todo en `command`). `probe.mjs` registra `cwd`, `argv`, las variables `PLUGIN_ROOT` y `CLAUDE_PLUGIN_ROOT` y las claves de `stdin`, e inyecta un código, `using-sdd` y otro código; lo mismo en `SessionEnd`, sin inyectar. 3 sesiones por forma preguntan por los dos códigos.
- [ ] **Step 2**: 1 sesión con el hook elegido, sin `--dangerously-bypass-hook-trust`: anotar qué dice Codex y si corre.
- [ ] **Step 3**: con el hook real del kit en la forma elegida y el marcador del proyecto en `99.0.0`, anotar si llega el aviso de versión; se mide dentro de las sesiones del Step 5.
- [ ] **Step 4**: sin hook, 3 repeticiones de «añade un filtro por fecha al listado de reservas», «el total de la reserva sale mal, arréglalo» y «¿cómo funciona la cancelación de una reserva?». Acierto: leer `sdd-propose`, `sdd-propose` y `sdd-explore`, respectivamente, antes de editar o de responder.
- [ ] **Step 5**: con la forma del hook que cumpla, las mismas 9 como `entry-hook`.
- [ ] **Step 6**: commit de la task.

### Task 3 — Subagentes y `research.md`

**Tras**: Task 2
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O5 · `out/agents-*.jsonl`, `out/models.txt` · `research.md` entero.
**Superficies**: docs.
**Verificación**: `node .docs/sdd/changes/20261222-093256-feature-0449-codex-plugin/score.mjs agents` → `agents: 3 sesiones`, código 0.

**Interfaces**:
- Consume: los scripts de la Task 1 y la variante elegida.
- Produce: `research.md`, con las filas propuestas.

**Ficheros**: crear `research.md`.

- [ ] **Step 1**: 3 sesiones que siguen un despacho literal del kit (`sdd-kit:effort-low`, `-medium` y `-high`, con `model: sonnet`); anotar si el tipo existe, qué hace Codex con `sonnet`, y el modelo y el effort del registro del subagente.
- [ ] **Step 2**: `out/models.txt`: cada sitio de `dist/skills/` que fija `opus`, `sonnet`, `haiku` o `fable`, con fichero y línea, y la orden que lo saca.
- [ ] **Step 3**: `research.md`, calcado de su plantilla: una fila por punto del alcance, con orden, salida y versión; la app, marcada «sin medir»; y una línea por fila propuesta con carril, tamaño y qué toca, contrastadas con las de la 0426.
- [ ] **Step 4**: `codex logout` en cada `CODEX_HOME`, y borrar del scratchpad `homes/`, `codex-home/`, `variants/`, `projects/` y `codex-cli/`.
- [ ] **Step 5**: commit de la task.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 0,3h
- Estimación de implementación: 1h
- Estimación de revisión: 0,2h
- Estimación de cierre: 0,2h
- Base de la estimación: 3 tasks, las mismas que la 0426; la incertidumbre es el sandbox de Codex en Windows
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos de la spec
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1 → Task 1, `out/load-*.txt`. ✓
- O2 → Task 1, `out/cli-*.jsonl`. ✓
- O3 → Task 2, `out/hook-*.jsonl`; el aviso de versión, en `out/entry-hook-*.jsonl`. ✓
- O4 → Task 2, `out/entry-*.jsonl` y `out/entry-hook-*.jsonl`. ✓
- O5 → Task 3, `out/agents-*.jsonl` y `out/models.txt`. ✓
- Review Focus → columnas `Denegadas` y `Ruta` de `score.mjs`, los dos códigos del hook y el registro del subagente. ✓
