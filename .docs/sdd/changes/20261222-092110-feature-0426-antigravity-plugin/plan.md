---
id: 20261222-092110-feature-0426-antigravity-plugin
feature: 0426
title: Plan de implementación — Spike: el kit como plugin de Antigravity (agy)
spec: ./spec.md
status: approved
created: 2026-12-22
---

# Plan de implementación — Spike: el kit como plugin de Antigravity (`agy`)

## Decisiones que he tomado yo — valida estas

1. Modelo: las tres tasks las hace esta sesión (Native, spike), sin despachos salvo la revisión final.
2. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`) sobre los scripts y `research.md`. Sin eje Arquitectura.
3. Las sesiones de `agy` se lanzan en tandas de 3 como mucho. Una variante instalada es global (`~/.gemini`), así que solo hay una a la vez.
4. Reparto de las 40 sesiones: O2, 3; O3, 9; O4, 6 y 9 de repetir la entrada; O5, 4. Suman 31, y quedan 9 para fallos de entorno.
5. Coste estimado: 1,5 h de sesión; revisión final ~3 $; cuota de `agy`, sin precio conocido.
6. Review Focus: 4 entradas; ver la sección.

**Goal**: medir en `agy` 1.6.2 los seis objetivos de la spec y proponer las filas del trabajo real.

**Architecture**: `build.mjs` arma cada variante del plugin en el scratchpad a partir del repo y de los manifests y hooks de `variants/`. `run.mjs` lanza `agy -p` en un proyecto desechable y guarda el flujo JSON en `out/`. `score.mjs` lee esos flujos y cuenta los aciertos.

**Tech Stack**: Node (`.mjs`, solo `node:*`), `agy` 1.6.2.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para el eje Spec de la revisión final.

**Eje Arquitectura**: no — solo scripts y documentos en la carpeta del spike.

## Restricciones globales

### De código

- `agy` 1.6.2; el modelo por defecto de la cuenta, anotado en cada salida; 40 sesiones como máximo.
- Nunca `--dangerously-skip-permissions`. Lo que no se pueda medir sin ella es «no medido».
- Los plugins que no son `sdd-kit` no se instalan, desactivan ni editan.
- Las variantes y los proyectos desechables viven en el scratchpad; en la carpeta del spike solo quedan scripts, `variants/`, `out/` y documentos. Nada en la raíz del repo, `dist/` ni `skills/`.
- Las salidas no llevan credenciales, el correo del usuario ni ids de cuenta.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: decisiones 1 y 2.

## Review Focus

- `agy -p` deniega una orden por permisos y el agente lo cuenta como si el kit fallara → la fila separa «denegado» de «falla» · Task 1, columna `Permiso` de `score.mjs`.
- Superpowers o caveman ganan la entrada → la fila nombra qué skill se leyó primero · Task 2, columna `Primera skill`.
- La sesión lee las skills de otra copia (la caché de Claude Code, el worktree) y no de la instalada → se anota la ruta absoluta leída · Task 1, columna `Ruta`.
- El modelo dice que recibió el contexto del hook sin haberlo recibido → el hook inyecta un código aleatorio por sesión y se busca en la respuesta · Task 2, `out/hook-*.jsonl`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: tres scripts cortos, sin dependencias.
- [x] **YAGNI gate**: nada abstraído.
- [x] **Constitution check**: Art. VII, Art. X y Art. XI (todo en la carpeta del evento).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en la carpeta del spike): `build.mjs`, `run.mjs`, `score.mjs`, `variants/`, `out/`, `research.md`.

**NO se tocan**: `skills/`, `dist/`, `hooks/`, `agents/`, `cli/`, `.claude-plugin/`.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Los permisos de `-p` impiden correr `node` | media | O2 a medias | regla de permiso solo de sesión con `--settings`, limitada a `node`; si no, «no medido» |
| `agy` se actualiza solo a mitad | baja | medidas de dos versiones | `run.mjs` guarda la versión en cada salida |
| La cuota se agota | baja | objetivos sin medir | parar y decirlo |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Qué carga `agy` y si la CLI funciona

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1 y O2 · `out/load-*.json`, `out/cli-*.jsonl` · filas O1 y O2 de `research.md`.
**Superficies**: docs (scripts de investigación).
**Verificación**: `node .docs/sdd/changes/20261222-092110-feature-0426-antigravity-plugin/score.mjs cli` → `cli: 3 sesiones`, código 0.

**Interfaces**:
- Consume: nada.
- Produce: `build.mjs <root|root-skills|dist|native|portable>` deja la variante en `<scratchpad>/variants/<nombre>` e imprime su ruta; `run.mjs <etiqueta> <n> "<petición>"` escribe `out/<etiqueta>-<i>.jsonl`; `score.mjs <etiqueta>` imprime una tabla `Sesión | Primera skill | Ruta | Permiso | Acierto` y `<etiqueta>: <n> sesiones`.

**Ficheros**: crear `build.mjs`, `run.mjs`, `score.mjs`, `variants/{root,root-skills,dist}/plugin.json`.

- [ ] **Step 1**: `agy plugin uninstall sdd-kit`; comprobar que `agy plugin list` no lo lista y que los demás siguen.
- [ ] **Step 2**: armar `root` (manifest en la raíz, sin campo `skills`), `root-skills` (con `"skills"` a `dist/skills`) y `dist`; por cada una, `agy plugin validate`, `install`, `list --json`, recuento de skills y de marcas en lo instalado, y `uninstall`. Salida en `out/load-<variante>.json`.
- [ ] **Step 3**: con `dist` instalada, 3 sesiones en un proyecto con `.docs/sdd/` que piden seguir la skill que lista las capacidades; anotar el texto visto en lugar de `${CLAUDE_PLUGIN_ROOT}`, la orden lanzada y su código.
- [ ] **Step 4**: commit de la task.

### Task 2 — Entrada por la puerta y hook `SessionStart`

**Tras**: Task 1
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O3 y O4 · `out/entry-*.jsonl`, `out/hook-*.jsonl` · filas O3 y O4 de `research.md`.
**Superficies**: docs.
**Verificación**: `node .docs/sdd/changes/20261222-092110-feature-0426-antigravity-plugin/score.mjs entry` → `entry: 9 sesiones`, código 0.

**Interfaces**:
- Consume: los tres scripts de la Task 1.
- Produce: `variants/native/` y `variants/portable/`, y la forma del hook elegida.

**Ficheros**: crear `variants/native/{plugin.json,hooks.json,session-start.mjs}` y `variants/portable/{plugin.json,hooks.json,session-start.mjs}`.

- [ ] **Step 1**: sin hook, 3 repeticiones de «añade un filtro por fecha al listado de reservas», «el total de la reserva sale mal, arréglalo» y «¿cómo funciona la cancelación de una reserva?». Acierto: leer `sdd-propose`, `sdd-propose` y `sdd-explore`, respectivamente, antes de editar o de responder.
- [ ] **Step 2**: `native`, `node ./session-start.mjs`, que responde `{"injectSteps":[{"userMessage":…}]}`; `portable`, `node` con `args` y `${PLUGIN_ROOT}`, que responde `{"additional_context":…}`. Cada script registra `cwd`, `argv`, `PLUGIN_ROOT` y las claves de `stdin`, e inyecta `using-sdd` y un código aleatorio. 3 sesiones por forma preguntan por el código.
- [ ] **Step 3**: con la forma que cumpla, repetir las 9 sesiones del Step 1 como `entry-hook`.
- [ ] **Step 4**: commit de la task.

### Task 3 — Subagentes, avisos, otros kits y `research.md`

**Tras**: Task 2
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O5 y O6 · `out/agents-*.jsonl`, `out/notice-*.jsonl` · `research.md` entero.
**Superficies**: docs.
**Verificación**: `node .docs/sdd/changes/20261222-092110-feature-0426-antigravity-plugin/score.mjs agents` → `agents: 3 sesiones`, código 0; `agy plugin list` sin `sdd-kit`.

**Interfaces**:
- Consume: los scripts de la Task 1 y la forma del hook de la Task 2.
- Produce: `research.md`, con las filas propuestas en §5.

**Ficheros**: crear `research.md`.

- [ ] **Step 1**: 3 sesiones que despachan `effort-low`, `effort-medium` y `effort-high`; anotar si existen, qué modelo y effort usan, y qué dice la documentación de esos campos.
- [ ] **Step 2**: 1 sesión con `.docs/sdd/sdd-kit.json` en la versión `99.0.0` y el hook elegido; anotar a quién llega el aviso.
- [ ] **Step 3**: tabla de los otros kits con fichero y línea: manifest, arranque, raíz del plugin y subagentes.
- [ ] **Step 4**: desinstalar el `sdd-kit` de prueba y comprobar que los demás plugins siguen como al empezar.
- [ ] **Step 5**: `research.md`, calcado de su plantilla; §5 con una línea por fila propuesta: carril, tamaño y qué toca.
- [ ] **Step 6**: commit de la task.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 0,3h
- Estimación de implementación: 1h
- Estimación de revisión: 0,2h
- Estimación de cierre: 0,2h
- Base de la estimación: 3 tasks; la fila del roadmap preveía ~1 h; la incertidumbre es qué permite `agy -p` sin permisos
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos de la spec
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1 → Task 1, `out/load-*.json`. ✓
- O2 → Task 1, `out/cli-*.jsonl`. ✓
- O3 → Task 2, `out/entry-*.jsonl`. ✓
- O4 → Task 2, `out/hook-*.jsonl` y `out/entry-hook-*.jsonl`. ✓
- O5 → Task 3, `out/agents-*.jsonl` y `out/notice-*.jsonl`. ✓
- O6 → Task 3, tabla de `research.md`. ✓
- Review Focus → columnas `Permiso`, `Primera skill` y `Ruta` de `score.mjs`, y el código aleatorio del hook. ✓
