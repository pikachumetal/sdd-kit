---
kit_version: 3.0.6
lane: patch
id: 20261209-184310-patch-0412-critical-path-before-closing-commit
task: 0412
mode:
date: 2026-12-09
---

# Ticket para el kit — patch 0412: el cierre llega a «With Camino crítico» antes del commit de cierre

## Contexto

- Carril y modo: patch (petición cerrada, solución fijada por ticket triado)
- Skills del kit usadas: `sdd-propose`, `sdd-implement` (patch-flow), `sdd-tdd`, `sdd-validate`, `sdd-verify` (gate function), `sdd-archive`, `sdd-feedback`
- Proyecto: el propio repo del kit SDD (plugin de Claude Code; herramientas y skills), una persona (dev-lead) con sesiones de agente
- Modelo del hilo: claude-opus-4-8
- Modelos de los subagentes: claude-sonnet-5-5 (un revisor de patch)
- Coste en reloj: 1,26 h frente a 0,83 h estimadas (+52 %)
- Coste en tokens: hilo 36,1 M (sin precio); subagente revisor 0,23 $; sujetos de batería ~4,4 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La solución fijada del ticket triado nombraba una línea de carril único, y los casos incluían un patch

- **Qué pasó**: la fila triada decía «el enlace a «With Camino crítico» pasa … a la línea «4.1 Builds», sustituyendo texto». Esa línea está dentro del viñeta `Feature only:` del paso 2 de `sdd-archive`. Pero los dos casos de campo que la motivaron (patch 0409 §1, feature 0384 §2) incluían un **patch**: enganchar el disparador ahí dejaría a los cierres de patch sin él, sin arreglar el caso de origen. El revisor sonnet lo cazó; refiné a un viñeta propio del paso 2 sin prefijo de carril (features y patches).
- **Fuente**: `skills/sdd-archive/SKILL.md` paso 2, viñeta `Feature only:` (la línea «4.1 Builds»); `ROADMAP.md` fila 0412 (solución por confirmar); los dos tickets de campo citados en la fila.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 2 («Event record»).
- **Por qué el kit no lo evitó**: el triaje fija el texto de la solución, pero ningún paso obliga a comprobar el **alcance de carril** de la línea que nombra; «4.1 Builds» parece agnóstica y es `Feature only:`.
- **Coste**: parte del +52 % en reloj (una vuelta de revisor + re-GREEN de cptu + regresión cpt5).
- **Propuesta**: cuando una solución fijada por ticket nombre una línea concreta de una skill, el carril (prefijo `Feature only:`/`Patch only:`/sin prefijo) de esa línea se verifica antes de implementar; si no casa con los casos del ticket, es un refinamiento que se anota, no se sigue al pie.
- **Verificada**: sí — el viñeta agnóstico pasó GREEN con el escenario `cptu` 2/2 (`tests/batteries/sdd-archive`, molde `reservas-cpu`).
- **Criterio de aceptación**: GIVEN una solución fijada que nombra la línea «4.1 Builds» (carril `Feature only:`) WHEN el cierre es de un patch con «Camino crítico» y `base: al día` THEN el disparador alcanza al patch y borra el test de feature en el commit de cierre.

### 2. Primer RED inválido: molde con suite `unitario`, pero el borrado solo aplica a integración/E2E

- **Qué pasó**: monté el primer molde del escenario con la suite de feature declarada `unitario`. Los dos sujetos RED declinaron borrar el test, correctamente, porque el paso 4 de «With Camino crítico» solo borra `fuera:` de suites `integración` o `E2E`. El RED no reproducía el bug; rehíce el molde con suite de integración (`node --test test/`).
- **Fuente**: `skills/sdd-archive/references/closing-suite.md` «With Camino crítico» paso 4 («Delete only `fuera:` tests of `integración` or `E2E` suites»); campaña RED en `.temp` (~1,10 $).
- **Dónde en el kit**: `skills/sdd-archive/references/closing-suite.md` «With Camino crítico» paso 4.
- **Por qué el kit no lo evitó**: la regla del tipo de suite está en `closing-suite.md`, pero nada en el flujo de montar un escenario de batería de camino crítico la recuerda al autor; la leí tarde.
- **Coste**: ~1,10 $ (campaña RED inválida) — regla existía y no la apliqué.
- **Propuesta**: sin cambio de skill por un solo caso (el ticket es la evidencia); si reaparece, una nota en el punto donde se construye un molde de «Camino crítico».
- **Verificada**: sí — contrastado con `skills/sdd-archive/references/closing-suite.md` paso 4; el molde de integración sí reprodujo el bug (RED 2/2).
- **Criterio de aceptación**: GIVEN un molde de «Camino crítico» cuya suite de feature es `unitario` WHEN el sujeto cierra THEN no borra el test (comportamiento correcto), así que el RED no reproduce: el molde debe declarar la suite `integración` o `E2E`.

### 3. El test «enlaza todos sus references/» rechaza un enlace solo con `#ancla`

- **Qué pasó**: moví el enlace del paso 6 a `references/closing-suite.md#after-the-sync-merge`. `relativeLinks` del test usa `\]\(((?:references|templates|scripts)\/[^)#]+)\)`, que corta en `#`, así que un enlace anclado no cuenta como alcance. Al quedar `closing-suite.md` sin ningún enlace **sin ancla** en `SKILL.md`, el test `skills.test.ts › sdd-archive › enlaza todos sus references/` lo dio huérfano y el gate salió rojo. Lo resolví dejando el enlace sin ancla en el viñeta nuevo del paso 2.
- **Fuente**: `cli/test/kit/skills.test.ts` función `relativeLinks` (regex `[^)#]+`) y `reachableReferences`; `.temp/0412-gate.log` → `FAIL … enlaza todos sus references/`.
- **Dónde en el kit**: `cli/test/kit/skills.test.ts` (`relativeLinks`).
- **Por qué el kit no lo evitó**: el test exige un enlace **sin ancla** por fichero de `references/`, pero eso no está dicho en ninguna guía de redacción de skills; se descubre con el gate rojo.
- **Coste**: una vuelta de gate (~10 min).
- **Propuesta (sin verificar)**: o bien `relativeLinks` acepta `references/x.md#ancla` (capturando solo `x.md`), o bien una regla en `sdd-agent-writing` de que cada fichero de `references/` necesita al menos un enlace sin ancla desde `SKILL.md`.
- **Verificada**: sí — reproducido (gate rojo con el enlace anclado, verde con el enlace sin ancla en el viñeta nuevo).
- **Criterio de aceptación**: GIVEN un `SKILL.md` cuyo único enlace a un `references/x.md` lleva `#ancla` WHEN corre `skills.test.ts` THEN hoy falla por huérfano; con la propuesta (regex que ignora el ancla) pasaría.

### 4. Pollución de `.temp` entre fases de la batería: el 2º sujeto de un molde no monta

- **Qué pasó**: tras varias fases (RED, GREEN, dry) en el mismo `RUNS_DIR`/`SPEC_DIR`, el montaje del segundo sujeto de un molde (`cptu-2`, luego `cpt5-2`) falló sin dejar `tools.txt`, y la pasada en seco no firmaba el molde, así que la real abortaba con «sin pasada en seco del molde actual». Limpiar `.temp` y usar un `RUNS_DIR` aislado por campaña lo arregló: ambos sujetos montaron.
- **Fuente**: salida de `node tests/headless/battery.mjs run` («sin tools.txt: cpt5-2»); `tests/batteries/sdd-archive/subject.mjs` (el molde añade un `git worktree add` de una rama fija); `tests/headless/battery.mjs:570` (el refuse).
- **Dónde en el kit**: `tests/headless/` (harness de la batería) y los moldes de `tests/batteries/sdd-archive/subject.mjs` que crean worktrees/ramas de nombre fijo.
- **Por qué el kit no lo evitó**: los moldes comparten estado (repos/worktrees de nombre fijo) cuando se reusa el mismo `RUNS_DIR`/`SPEC_DIR` entre fases; el harness no aísla ni limpia ese estado entre campañas.
- **Coste**: ~20 min de depuración (confundido al principio con un defecto del molde `reservas-cp-base`).
- **Propuesta (sin verificar)**: documentar en `tests/headless` (o en operations.md §Testing) que cada campaña use un `RUNS_DIR` limpio, o que el harness aísle el estado de git del molde por sujeto.
- **Verificada**: sí — reproducido (falla en `RUNS_DIR` reusado, monta en uno limpio/aislado).
- **Criterio de aceptación**: GIVEN dos campañas seguidas en el mismo `RUNS_DIR` de un molde que crea un worktree de rama fija WHEN corre la segunda THEN el 2º sujeto no monta; con `RUNS_DIR` limpio por campaña, monta.

## Lo que hice por iniciativa propia

- Añadí el escenario de batería `cptu` (molde `reservas-cpu`, check unitario `fixtures/critical-path/check-unit.mjs`) como regresión permanente del camino crítico unitario con `base: al día`, con rúbrica `CPTU-*` y una fila `mold:` (CPTU-M) para que declare su punto.

## Funcionó, no tocar

- El revisor de patch en sonnet (`sdd-kit:effort-medium`) cazó los dos hallazgos important (alcance de carril y fuente del reporte `ya-en-base:`) que el RED/GREEN de un solo escenario no exhibía.
- El tope de palabras de las skills (regla 6): obligó a recortar y dejó `sdd-archive` en 8005 ≤ 8006, sin que el arreglo alargara la skill.

## Menores

- `sdd roadmap check` sin `--path` da «falta la opción --path» con exit 0; hay que pasar `--path .docs/sdd` — `cli/src/roadmap` (CLI).
