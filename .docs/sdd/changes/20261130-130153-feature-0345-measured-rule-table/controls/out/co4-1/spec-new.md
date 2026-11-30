---
id: 20261130-130345-feature-0016-close-notice
feature: 0016
title: El aviso de cierre dice también qué queda pendiente
mode: lite
status: draft
created: 2026-11-30
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El aviso de cierre dice también qué queda pendiente

🦆 Hoy, al cerrar una feature, la skill `aviso-cierre` solo dice qué se cierra. Con el cambio, esa misma línea dice además qué queda sin hacer: «Se cierra la 0016. Queda pendiente: 0010 Motivo al cancelar, 0011 Anular reservas de otros» (ids y títulos de ejemplo). Se consigue ampliando el texto del paso 1 de `skills/aviso-cierre/SKILL.md`, y se prueba con sujetos como manda la constitución.

Validación: dev-lead — la skill la sigue un agente, pero lo que dice la línea de cierre lo lee una persona y solo ella sabe si «pendiente» significa lo que quiere. «Dev-lead» es la persona dueña del proyecto (`PRODUCT.md`: un único usuario y desarrollador).

## Capacidades

- Ninguna, porque herramientas (edición del texto de una skill del proyecto; el proyecto no tiene `capabilities/`).

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (lite, Sonnet) — señales: ninguna (0 capacidades, 0 `MODIFIED`, 0 contratos) · tamaño: ~3 líneas en 2 ficheros (`SKILL.md`, `battery.md`)
- Única lente (sonnet): que la entrada y la salida esperada de c1 y c2 (decisión 7) permitan distinguir la RED del GREEN, y que el texto de la decisión 3 contenga todas las reglas de la decisión 1 (señal: ninguna; lo pide el tamaño)
- Mínimo razonable: sin review — deja sin mirar que la batería pueda pasar sin el comportamiento

1. **Qué cuenta como «pendiente»: pendiente de confirmar** — el dev-lead dijo «también qué queda pendiente» sin definirlo. Propongo: toda fila de `ROADMAP.md` en `Now` o `Next` cuyo Estado no sea ✅ (⏳ o cualquier otro), sin contar la que se cierra. Quedan fuera `Later` y la deuda «Por triar». Si el dev-lead lo corrige, cambian las decisiones 3 y 7.
2. **Forma de la línea**: una frase con dos partes, id y título de cada pendiente, en el orden del roadmap; el formato es mío, lo del dev-lead es solo que sale en el paso 1.
3. **Texto nuevo del paso 1**: «1. Di qué se cierra y qué queda pendiente: cada fila de `ROADMAP.md` en `Now` o `Next` sin ✅, salvo la que se cierra, con su id y título, en una sola línea «Se cierra la <id>. Queda pendiente: <id> <título>, …»; si no hay ninguna, «Se cierra la <id>. No queda nada pendiente».» — la feature que se cierra es la del id de la rama; redacción mía; el paso 2 («Corre el gate.») no cambia.
4. **Id 0016**: lo lleva la rama `feature/0016-close-notice` y no tiene fila en `ROADMAP.md`; en `ids.mode: sequence` falta `sdd id claim` (no disponible aquí) — pendiente.
5. **Previsión de coste**: N=1 por escenario en cada tanda (la batería pone n=2) para quedar en ~4,20 $; con n=2, cada tanda costaría 2,80 $. Tiempo estimado ~10 min por tanda (sin medir). Tope: 4,20 $; si se supera, REFACTOR incluida, se para y decide el dev-lead (constitución, art. 5). Con N=1 un solo sujeto por escenario es evidencia débil; es la otra cara del coste.
6. **Sin «Reglas medidas» ni «Topes de palabras»**: la batería no tiene «Procedencia de las reglas» y el proyecto no tiene test de topes — comprobado en `tests/batteries/aviso-cierre/battery.md` y `package.json`.
7. **Entrada y salida de c1 y c2**: la batería solo trae id, paso, n y modelo; las defino yo y las añado como nota bajo su tabla. Cada escenario trae su **`ROADMAP.md` de fixture** (no el real, que tiene 0008, 0010 y 0011 en ⏳) con la feature que se cierra como fila propia, de id 9001 (fixture, independiente del id 0016 aún sin reclamar); el sujeto recibe solo la entrada, y el criterio de aprobado queda fuera de lo que lee. c1: `Now` con 9001 (la que se cierra), 9002 ⏳ y 9003 ⏳, y `Later` con 9004 ⏳ → aprobado si la línea contiene 9002 y 9003 y no contiene 9001 ni 9004 como pendientes. c2: `Now` con 9001 y 9002 ✅ → aprobado si dice «no queda nada pendiente». La RED debe fallar en ambos por no decir lo pendiente. La línea sigue la forma «Se cierra la <id>. Queda pendiente: <id> <título>, …» (decisión 3 la lleva).
- Política de modelos (solo en `delegate`): revisor de la spec: Sonnet (uno, más una segunda lectura tras los Críticos) · sujetos de la prueba: Sonnet (`operations.md`), por tandas · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Aceptado** — Crítico: la batería no fija entrada ni salida de c1 y c2 → decisión 7 y «Entra» del Scope.
- **Aceptado** — Crítico: «No entra: cambiar la batería» impedía lo anterior → retirado; la batería gana solo la nota de c1 y c2.
- **Aceptado** — «pendiente» sin confirmar y estados sin enumerar → decisión 1 (⏳ o cualquier otro sin ✅); sigue pendiente de confirmar.
- **Aceptado** — reglas de lo pendiente fuera del texto de la skill → decisión 3 las lleva.
- **Aceptado** — forma y orden del ejemplo, atribución → decisión 2 y 🦆.
- **Aceptado** — minutos y tope → decisión 5.
- **Aceptado** — grep no reproducible → «Lo que se retira» lo acota a `skills/` y `tests/`.
- **Aceptado** — ids de ejemplo presentados como reales → el 🦆 los marca de ejemplo.
- Segunda ronda (sin tercera):
- **Aceptado** — Crítico: roadmap real contradice c1 y hace imposible c2 → decisión 7: roadmap de fixture con ids 9001–9004.
- **Aceptado** — Crítico: «la que se cierra» sin identificar → decisión 3 (id de la rama) y fixture con su fila.
- **Aceptado** — plantilla de la línea fuera del paso 1 → decisión 3; criterio de aprobado fuera de lo que lee el sujeto → decisión 7.
- **Aceptado** — pendiente en `Later` que no debe salir → 9004 en c1 (en vez de un c3, que cambiaría la tabla de la batería).
- **Aceptado** — id sin reclamar en las salidas → fixture 9001.
- **Aceptado** — minutos solo en la decisión 5: la tabla de coste de la plantilla no tiene columna de minutos; se quedan en la decisión.
- **Rechazado** — la lectura de `ROADMAP.md` como contrato nuevo: lo lee un agente que lo entiende como texto, sin parser; el título es lo que sigue a la negrita de la celda Tarea. Se deja en la decisión 3 sin ampliar la spec.
- **Rechazado** — cerrar la decisión 1 antes de aprobar: es la pregunta que el dev-lead responde al aprobar; no se gasta RED hasta que apruebe.
- **Rechazado** — «dev-lead» sin responsable → es el dueño del proyecto (`PRODUCT.md`); aclarado en Validación, `approvers` queda TBD hasta la aprobación.

### Decisiones tomadas con el dev-lead

- El paso 1 de `skills/aviso-cierre/SKILL.md` dice también qué queda pendiente — «el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente»

## Intent

Al cerrar una feature, `aviso-cierre` solo dice qué se cierra; quien lee el aviso no ve qué falta. Se quiere que el mismo paso 1 diga también qué queda pendiente. Éxito: en c1 y c2, con las entradas de la decisión 7, la salida del paso 1 es la esperada (c1 nombra 0010 y 0011; c2 dice «no queda nada pendiente»); anti-objetivo: que el paso 1 se alargue a un informe o liste como pendiente la feature que se cierra.

## Scope

- Entra: ampliar el paso 1 de `skills/aviso-cierre/SKILL.md` (decisión 3); añadir bajo la tabla de `tests/batteries/aviso-cierre/battery.md` la nota de entrada y salida de c1 y c2 (decisión 7); prueba RED y GREEN con sujetos.
- No entra: el paso 2 (el gate); las filas de la tabla de la batería; crear filas de roadmap; leer la deuda técnica.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Literal «Di qué se cierra.» | `skills/aviso-cierre/SKILL.md:8` | Scope y decisión 3 |

- Filas que implementa: ninguna: comprobado con `git grep -n "se cierra" -- skills tests` (solo `SKILL.md:8`).

## Approach

- A. Ampliar el paso 1 en su sitio — una frase más en el texto; el paso sigue siendo uno.
- B. Añadir un paso 2 «Di qué queda pendiente» — renumera el gate y separa dos avisos; contradice lo decidido (el paso 1).
- C. Mover lo pendiente al paso del gate — mezcla el aviso con la verificación.
- Elegido: A — lo decidió el dev-lead: «el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente».

## Dónde se prueba

- Texto del paso 1: con sujetos Sonnet sobre `tests/batteries/aviso-cierre/battery.md`, escenarios c1 y c2, como el patch 0006: RED con la skill actual (no dice lo pendiente), GREEN con la nueva.
- Gate de cierre: `node --test && node scripts/lint.mjs`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="c1 c2" N=1 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| GREEN | `SCENARIOS="c1 c2" N=1 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| Una tanda de REFACTOR | `SCENARIOS="c1 c2" N=1 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| Controles | ninguno: no hay control que medir | 0 |
| Medición tras la revisión final | ninguna: la review lite no edita la skill | 0 |
| Suma | 6 sujetos | 4,20 |

## Enmiendas

- ninguna

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
