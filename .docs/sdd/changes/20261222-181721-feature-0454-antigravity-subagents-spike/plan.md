---
id: 20261222-181721-feature-0454-antigravity-subagents-spike
feature: 0454
title: Plan de implementación — Spike: los subagentes del kit en Antigravity (agy)
spec: ./spec.md
status: approved
created: 2026-12-22
---

# Plan de implementación — Spike: los subagentes del kit en Antigravity (`agy`)

## Decisiones que he tomado yo — valida estas

1. Modelo: las tres tasks las hace esta sesión (Native, spike), sin despachos salvo la revisión final.
2. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`). Sin eje Arquitectura.
3. Un solo script, `score.mjs`: lee los transcripts que deja `agy` y saca la tabla. La sesión se lleva con órdenes de `orca terminal`, apuntadas en `out/`, sin script que las envuelva.
4. Reparto de las 15 conversaciones: 3 en la Task 1, 9 en la Task 2 y 3 de margen. Una conversación despacha varios subagentes, y cuenta una.
5. Coste estimado: 1,5 h de sesión; revisión final ~3 $; cuota de `agy`, sin precio conocido.
6. Review Focus: 4 entradas; ver la sección.

**Goal**: medir en una sesión interactiva de `agy` 1.6.2 los siete objetivos de la spec y recomendar una traducción de modelo y effort sin versiones.

**Architecture**: el plugin se instala desde `dist/`. `agy` corre en un terminal de Orca sobre un proyecto de prueba del scratchpad. `score.mjs` lee los `transcript.jsonl` de la conversación y de sus subagentes, los copia sin datos de la cuenta a `out/` e imprime la tabla.

**Tech Stack**: Node (`.mjs`, solo `node:*`), `agy` 1.6.2, `orca terminal`.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para el eje Spec de la revisión final.

**Eje Arquitectura**: no — solo un script y documentos en la carpeta del spike.

## Restricciones globales

### De código

- `agy` 1.6.2; 15 conversaciones como máximo; modelo y effort solo con `--model` y `--effort`, nunca con `/model` ni `/effort`.
- Nunca `--dangerously-skip-permissions` ni «permitir siempre». Se aprueban solo tres cosas: lanzar los agentes de prueba, leer el proyecto de prueba y escribir en él un fichero.
- El modelo de un subagente se lee del campo `model` de su transcript, nunca de lo que diga él.
- Los plugins que no son `sdd-kit` no se instalan, desactivan ni editan. Al acabar, `sdd-kit` no está en `agy` y `settings.json` es igual a su copia previa.
- El proyecto y los agentes de prueba viven en el scratchpad; en la carpeta del spike quedan `score.mjs`, `out/` y documentos.
- Las salidas no llevan credenciales, el correo del usuario ni ids de cuenta.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: decisiones 1 y 2.

## Review Focus

- El hilo principal responde él mismo en vez de despachar, y la respuesta parece correcta → la fila exige un transcript de subagente, no solo el `name` · Task 1, columna `Transcript` de `score.mjs`.
- `agy` reutiliza un subagente ya abierto en la segunda petición → cada repetición cuenta un transcript distinto · Task 1, columna `Transcript`.
- Un agente de prueba descartado por su `model` hace que se despache otro (`self`) → la fila lleva el tipo que se despachó · Task 2, columna `Tipo`.
- El modelo registrado no lleva effort en el nombre → la celda dice «sin effort en el registro», no el de la sesión · Tasks 1 y 2, columna `Modelo`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un script, sin dependencias.
- [x] **YAGNI gate**: nada abstraído.
- [x] **Constitution check**: Art. VII, Art. X y Art. XI (todo en la carpeta del evento).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en la carpeta del spike): `score.mjs`, `out/`, `research.md`, `tasks.md`.

**NO se tocan**: `skills/`, `dist/`, `hooks/`, `agents/`, `cli/`, `README.md`.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| La pantalla de `agy` no responde a `orca terminal send` | media | sin O1 a O4 | tres intentos; después, guion para el dev-lead |
| Los transcripts de los subagentes no se guardan aparte | media | sin modelo por subagente | buscar en `conversations/*.db`; si no está, «no medido» |
| La cuota de Claude o de Gemini se agota | baja | O3 a medias | parar y decirlo |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Los tres `effort-*` se despachan, y con qué

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1, O2 y O4 · `out/dispatch-*.jsonl`, `out/screen-*.txt`, `out/setup.txt` · filas O1, O2 y O4 de `research.md`.
**Superficies**: docs (script de investigación).
**Verificación**: `node score.mjs dispatch` → `dispatch: 9 subagentes`, código 0.

**Interfaces**:
- Consume: nada.
- Produce: `score.mjs collect <etiqueta> <id de conversación>` copia a `out/<etiqueta>-<n>.jsonl` los transcripts de la conversación y de sus subagentes; `score.mjs <etiqueta>` imprime `Tipo | Sesión | Modelo | Transcript | Respuesta` y `<etiqueta>: <n> subagentes`.

**Ficheros**: crear `score.mjs`, `out/`.

- [ ] **Step 1**: copiar `settings.json` al scratchpad; `agy plugin install <repo>/dist`; comprobar 29 skills y 3 agentes. Proyecto de prueba con un `package.json` de `name` aleatorio.
- [ ] **Step 2**: abrir `agy` en un terminal de Orca, con el modelo por defecto, y pedir que despache los tres agentes para leer `name`. Guardar la pantalla con la petición de permiso antes de contestar.
- [ ] **Step 3**: repetir hasta 3 despachos por agente; escribir `score.mjs` con la forma real de los transcripts.
- [ ] **Step 4**: pedir a `effort-medium` que cree `out.txt` con el texto `ok`. Si no puede, repetir con un agente de prueba que declare `tools`.
- [ ] **Step 5**: commit de la task.

### Task 2 — Qué modelo toca con cada traducción

**Tras**: Task 1
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O3 · `out/model-*.jsonl`, `out/validate.txt`, `out/alias.txt` · fila O3 de `research.md`.
**Superficies**: docs.
**Verificación**: `node score.mjs model` → una fila por variante y `model: <n> subagentes`, código 0.

**Interfaces**:
- Consume: `score.mjs collect <etiqueta> <id de conversación>` y `score.mjs <etiqueta>`.
- Produce: la tabla de modelos registrados por variante.

**Ficheros**: `out/`.

- [ ] **Step 1**: `agy plugin validate` sobre un plugin de prueba con agentes `model: opus`, `sonnet`, `claude-opus-5-5-high`, `pro` y `flash`. Salida en `out/validate.txt`.
- [ ] **Step 2**: `agy -p` con `--model opus` y `--model sonnet`, sin despacho: si arranca y con qué modelo. Salida en `out/alias.txt`.
- [ ] **Step 3**: en una sesión Gemini con `--effort low` y otra con `--effort high`, despachar un agente con `inherit`, otro con `pro` y otro con `flash`.
- [ ] **Step 4**: lo mismo en una sesión Claude (el último Opus de `agy models`), y pedir el despacho de `effort-high` con `opus` como modelo, para ver si `invoke_subagent` lo admite.
- [ ] **Step 5**: commit de la task.

### Task 3 — Los verbos de `sdd`, los otros kits y la recomendación

**Tras**: Task 2
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O5, O6 y O7 · `out/verbs.txt`, `out/inventory.txt` · filas O5, O6 y O7 y la recomendación de `research.md`.
**Superficies**: docs.
**Verificación**: `grep -c '^| O[1-7] ' research.md` → `7`; `agy plugin list` sin `sdd-kit`; `settings.json` igual a su copia.

**Interfaces**:
- Consume: los `out/` de las Tasks 1 y 2.
- Produce: `research.md`, calcado de `research-template.md`.

**Ficheros**: crear `research.md`, `out/verbs.txt`, `out/inventory.txt`.

- [ ] **Step 1**: `sdd session tokens` y `sdd watch subagent --once` desde el proyecto de prueba, tal cual y con `--projects-root` a la carpeta `brain` de `agy`. Orden, salida y código en `out/verbs.txt`.
- [ ] **Step 2**: `git grep` de `opus`, `sonnet` y `effort-*` en `dist/skills`, sin distinguir mayúsculas. En `out/inventory.txt`, fichero, línea y qué diría en `agy`.
- [ ] **Step 3**: `research.md` con la tabla de despachos, la de otros kits con sus enlaces, la recomendación, los límites y las filas que salgan.
- [ ] **Step 4**: `agy plugin uninstall sdd-kit`, comparar `settings.json` y cerrar el terminal de Orca.
- [ ] **Step 5**: commit de la task.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 0,5h
- Estimación de implementación: 1h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,3h
- Base de la estimación: 3 tasks; los spikes 0398 y 0371 costaron 1,41 h y 1,16 h; la incertidumbre es la pantalla de `agy` por Orca
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los umbrales de la spec
- [ ] Spec satisfecha: cada objetivo tiene su fila en `research.md`
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1, despacho y petición de permiso → Task 1, `score.mjs dispatch` y `out/screen-*.txt`. ✓
- O2, campo `effort` → Task 1, columna `Modelo`. ✓
- O3, `inherit`, `pro`, `flash`, alias, parámetro del despacho y `validate` → Task 2, `score.mjs model`, `out/alias.txt`, `out/validate.txt`. ✓
- O4, escritura → Task 1, Step 4. ✓
- O5, verbos → Task 3, `out/verbs.txt`. ✓
- O6, otros kits → Task 3, tabla con enlaces. ✓
- O7, inventario → Task 3, `out/inventory.txt`. ✓
- `agy` queda como estaba → Task 3, Step 4. ✓
- Review Focus → Tasks 1 y 2, columnas `Transcript`, `Tipo` y `Modelo`. ✓
