---
id: 20261211-142506-feature-0402-battery-missing-vars-at-once
feature: 0402
title: battery.mjs run nombra de una vez las variables que faltan, y COST_CAP compara en céntimos
mode: lite
status: approved
created: 2026-12-11
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-11
---

# Spec — battery.mjs run nombra de una vez las variables que faltan, y COST_CAP compara en céntimos

Validación: agente — es una herramienta de pruebas del kit: lo que se observa (el mensaje y si el sujeto se lanza) lo miden sus tests unitarios, y el proyecto valida en campo (`validation.mode: field`).

## Capacidades

- Ninguna, porque herramientas: `tests/headless/` es el lanzador de sujetos del repo, no una conducta del kit en los proyectos.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor (lite) — señales: ninguna de la tabla · tamaño: ~40 líneas en 4 ficheros
- Siete puntos (sonnet): si el Scope cubre lo que promete el Intent (BATTERY vive en battery.mjs) y si la decisión 4 deja fuera algo que el criterio de hecho pide
- Mínimo razonable: sin review — deja sin mirar si alguna decisión del cuerpo falta en ✋
```

Review: 17 hallazgos en dos rondas, 15 aceptados → review.md

1. Forma del mensaje: `define ` y las variables ausentes separadas por `, `, cada una con la pista que lleva hoy y ninguna más (pistas de hoy: `BATTERY (nombre de la skill)`, `COST_CAP (previsión de la spec)`, `RUNS_DIR (scratchpad)`, `SUBJECT_CAP (previsión de la spec)`; `SPEC_DIR` y `KIT_DIR`, sin pista), salvo `SUBJECT_CAP` cuando también falta `SPEC_DIR`, que lleva la pista nueva de la decisión 3. Con las seis: `define BATTERY (nombre de la skill), SPEC_DIR, KIT_DIR, COST_CAP (previsión de la spec), RUNS_DIR (scratchpad), SUBJECT_CAP (si la spec de SPEC_DIR no trae previsión)`. Con una sola, el texto literal de hoy (`define SPEC_DIR`, `define BATTERY (nombre de la skill)`…), así `campaign.test.ts:119,165,166,255` y la nota de `operations.md:258` siguen valiendo.
2. Orden del mensaje: `BATTERY`, después el de `REQUIRED` de `campaign.mjs` (`SPEC_DIR`, `SUBJECT_SH`, `KIT_DIR`, `SCENARIOS`, `COST_CAP`, `RUNS_DIR`) y `SUBJECT_CAP` al final — el orden en que hoy se piden. `batteryPlan` pide la lista con `SUBJECT_SH` y `SCENARIOS` ya puestos, porque los pone él (`subject.mjs` de la batería y los ids de su tabla): desde `battery.mjs run` nunca salen como ausentes.
3. `SUBJECT_CAP` cuenta como ausente si falta y la spec de `SPEC_DIR` no da previsión legible — la regla de `resolveSubjectCap`. Si también falta `SPEC_DIR`, no se puede saber: se nombra con la pista `(si la spec de SPEC_DIR no trae previsión)`, porque el criterio de hecho pide nombrarla y en la 0391 hizo falta tras `SPEC_DIR`; la pista evita que se defina sin necesidad.
4. Precedencia: las ausentes paran antes que cualquier otra comprobación, también las de `batteryPlan` (`sin batería: …`, la tabla de escenarios) y las de valor de `readConfig` (`RUNS_DIR` fuera del scratchpad, `COST_CAP` no numérico, `SUBJECT_SH` sin `.mjs`, la copia del kit sin `cli/`), que siguen parando de una en una — hoy `SUBJECT_CAP` se pide después de validar `RUNS_DIR` y `MAX_PARALLEL`, y la tabla de la batería se lee antes de `readConfig`; el ticket solo midió ausentes, y juntar las de valor cambiaría más mensajes sin evidencia.
5. `refuseSpentCap` (`battery.mjs:437`, «van X $ gastados») sigue comparando sin redondear (`gastado < COST_CAP` o para) — es la parada previa a la tanda y solo mira lo gastado; el techo de cada sujeto lo decide `capReached`. En el borde (0,5404 $ gastados con `COST_CAP=0.54`) para antes de lanzar, más estricta que `capReached`, nunca más permisiva.
6. El cambio toca además, fuera del «Toca» de la fila (que no se edita), `tests/headless/battery.mjs` y `cli/test/kit/headless/battery.test.ts` — el criterio de hecho nombra `BATTERY`, que hoy comprueba `batteryDir` (`battery.mjs:385`) antes de `readConfig`; con el cambio la nombra la lista que `batteryPlan` pide antes de `batteryDir`, también cuando es la única ausente.
7. `COST_CAP` en céntimos: el sujeto se lanza si `Math.round((gastado + (en curso + 1) × precio) × 100) <= Math.round(COST_CAP × 100)`, y para si es mayor — el `<=` es el de hoy en `campaign.mjs:185`; solo cambia que los dos lados van en céntimos.
- Política de modelos: sin revisores de la spec en paralelo (ver la propuesta de review) · revisión final en Native, sin despachos · sin sujetos: el cambio no toca skills · en paralelo hasta `control.maxParallelAgents` (3), sin uso previsto.

### Decisiones tomadas con el dev-lead

- Carril lite en vez de patch, por ser dos comportamientos con dos tests — «1» (2026-12-11, a la pregunta de carril).
- `COST_CAP` compara el total previsto redondeado a céntimos (gastado + en curso + el nuevo), no el precio de plan de cada sujeto redondeado — «1» (2026-12-11, a «Qué se redondea a céntimos»).

## Intent

Hoy `battery.mjs run` para en la primera variable de entorno que falta, y el humo de un plan se lanza una vez por variable: cinco lanzamientos en la 0391 y tres en la 0388, ~13 min entre los dos (fila 0402; tickets de la [0391](../../field-reports/20261203-180857-feature-0391-task-done-word-balance.md) §2 y de la [0388](../../field-reports/20261203-151417-feature-0388-fix-pass-spec-deviation.md) §4). Además, `capReached` compara el gasto previsto con `COST_CAP` sin redondear, y `COST_CAP=0.54` rechaza un sujeto de 0,54177 $. El éxito: un lanzamiento sin variables da la lista entera de una vez, y un techo escrito en céntimos admite el precio que redondea a él. Anti-objetivo: alargar una skill para avisarlo; lo dice la herramienta.

## Scope

- Entra: `tests/headless/campaign.mjs` (`readConfig`, `capReached`) y `tests/headless/battery.mjs` (`batteryPlan`), con sus tests en `cli/test/kit/headless/`.
- No se editan: `ROADMAP.md:22` y `debt.md:30` (los cierra `sdd-archive`) ni `operations.md:258` (su ejemplo `define SPEC_DIR` sigue siendo literal).
- No entra: el techo de sujetos que cuenta lo que no corrió (0413, va tras esta); `run.mjs` y `lib.mjs` (`lib.mjs:233` es la comprobación del sujeto, no del lanzador); ninguna skill.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Mensaje `define <VAR>` de una variable → lista de las que faltan | `campaign.mjs:9-15,52`, `battery.mjs:385`, `campaign.test.ts:119,165,166,255`, `operations.md:258` | decisión 1: con una sola variable el texto no cambia |

- Filas que implementa: 0402 → `ROADMAP.md:22` y `.docs/sdd/steering/debt.md:30`, las cierra `sdd-archive`; `ROADMAP.md:23` (la 0413 va tras la 0402) y `.docs/sdd/releases/v3.1.0/retro.md:84` (historia de la release) no cambian.

## Approach

- A — `campaign.mjs` exporta la lista de variables ausentes (las de `REQUIRED` más `SUBJECT_CAP` sin previsión); `readConfig` la usa para su único mensaje, y `batteryPlan` la pide antes de `batteryDir`, con `BATTERY` delante. Una función con el `fs` inyectado (lee la spec para la previsión), como `resolveSubjectCap`; se prueba sola, y la lista de nombres vive en un sitio.
- B — Correr cada comprobación capturando su error y juntar los textos. Mezcla ausentes con valores mal escritos y depende del orden de los `throw`.
- C — Que `battery.mjs` repita su propia lista de variables. Duplica `REQUIRED`, y las dos listas se separan.
- Elegido: A — un solo origen de los nombres y un cambio mínimo en los dos llamantes.

COST_CAP: la comparación de la decisión 7; el aviso «techo de X $ alcanzado» no cambia.

## Dónde se prueba

Cada test compara el mensaje entero (`toThrow(new …Error('<literal>'))`, como los de hoy), no un fragmento.

- GIVEN `battery.mjs run` sin `BATTERY`, `SPEC_DIR`, `KIT_DIR`, `RUNS_DIR`, `COST_CAP` ni `SUBJECT_CAP` WHEN `batteryPlan` THEN `define BATTERY (nombre de la skill), SPEC_DIR, KIT_DIR, COST_CAP (previsión de la spec), RUNS_DIR (scratchpad), SUBJECT_CAP (si la spec de SPEC_DIR no trae previsión)` — `battery.test.ts`, como sus tests de `BatteryError`.
- GIVEN solo falta `BATTERY` WHEN `batteryPlan` THEN `define BATTERY (nombre de la skill)` — `battery.test.ts`.
- GIVEN faltan `KIT_DIR` y `SUBJECT_CAP`, y la spec de `SPEC_DIR` no trae previsión WHEN `readConfig` THEN `define KIT_DIR, SUBJECT_CAP (previsión de la spec)`; con previsión legible, THEN `define KIT_DIR` — `campaign.test.ts`, como sus tests de `define …`.
- GIVEN falta `COST_CAP` y `RUNS_DIR` está fuera del scratchpad WHEN `readConfig` THEN `define COST_CAP (previsión de la spec)` (decisión 4) — `campaign.test.ts`.
- Con una sola ausente, los cuatro tests de hoy (`campaign.test.ts:119,165,166,255`) siguen en verde sin tocarlos.
- GIVEN falta `COST_CAP` y `BATTERY` nombra una batería que no existe WHEN `batteryPlan` THEN `define COST_CAP (previsión de la spec)`, no `sin batería: …` (decisión 4) — `battery.test.ts`.
- GIVEN `COST_CAP=0.54`, nada gastado y precio de plan 0,54177 $ WHEN la campaña lanza THEN lanza el sujeto; con precio 0,54577 $ (redondea a 0,55) THEN `techo de 0.54 $ alcanzado …` y no lo lanza — `campaign.test.ts`, como sus tests de techo de coste de `runCampaign`.
- GIVEN `COST_CAP=0.49`, nada gastado, un sujeto en curso y precio 0,24577 $ WHEN se pide el siguiente THEN lo lanza (total 0,49154 → 49 céntimos; redondear cada precio daría 0,50 y pararía) — `campaign.test.ts`.
- GIVEN 0,5404 $ gastados y `COST_CAP=0.54` WHEN `battery.mjs run` THEN `refuseSpentCap` para con `COST_CAP=0.54 es el techo de toda la campaña …` (decisión 5) — `battery.test.ts`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,2 h
- Estimación de implementación: 1 h + 0,08 h del gate de cierre (280 s, patch 0414)
- Base de la estimación: una función exportada nueva, dos llamantes (`readConfig`, `batteryPlan`), `capReached` y nueve tests nuevos (los escenarios de «Dónde se prueba» con sus ramas); referencia, patch 0254 (`campaign.mjs`, 0,5 h estimadas, 0,1 h reales) y feature 0280 (techo de sujetos, 1,2 h estimadas, 0,36 h reales)
- Confianza: media — no he leído aún cómo prueban `campaign.test.ts` el techo de coste

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-11 | aprobada (opción «Apruebo») |
