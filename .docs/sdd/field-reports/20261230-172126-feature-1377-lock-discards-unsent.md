---
kit_version: 3.3.2
lane: feature
id: 20261230-172126-feature-1377-lock-discards-unsent
task: 1377
mode: full
date: 2026-12-31
---

<!-- markdownlint-disable MD013 -->

# Ticket para el kit — feature 1377: la política de modelos aprobada no decía qué pasa con la re-revisión

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web con un motor de terceros modificado; frontend en JavaScript y backend en .NET; varias sesiones a la vez en la misma máquina
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6
- Coste en reloj: 2,19 h frente a 3 h estimadas
- Coste en tokens: 40.747.845 en el hilo y 5.442.498 en dos subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La política de modelos se aprueba sin decir si incluye la re-revisión

- **Qué pasó**: la spec aprobada decía «un solo revisor con los ejes Spec y Código · otros despachos: ninguno». La revisión final encontró dos críticos y la pasada de arreglos cambió más de 20 líneas. El kit pide entonces una re-revisión, y el cierre manda volver a la validación si falta. La sesión tuvo que elegir entre incumplir lo aprobado y saltarse el paso, y cerró con el arreglo como `sin revisar`.
- **Fuente**: `.docs/sdd/sdd-kit.json` → `"version": "3.3.2"`; `skills/sdd-archive/references/final-review-check.md`, punto 3; la spec y el walkthrough de la feature
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1 (línea `Política de modelos:`) y `skills/sdd-archive/references/final-review-check.md`, punto 3
- **Por qué el kit no lo evitó**: la línea `Política de modelos:` no tiene un hueco para la re-revisión, y el punto 3 no contempla que el dev-lead la haya excluido
- **Coste**: ningún minuto medido; el arreglo de dos críticos queda sin otro par de ojos
- **Propuesta**: que la línea `Política de modelos:` diga siempre si la re-revisión entra y con qué modelo, y que el punto 3 acepte `sin revisar:` cuando la spec aprobada la excluye
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec aprobada con «otros despachos: ninguno» y una revisión final con un crítico arreglado, WHEN el cierre llega a la comprobación de la revisión, THEN o la política ya dice qué se hace con la re-revisión, o el cierre sigue con `sin revisar:` sin contradecir ninguna regla

## Funcionó, no tocar

- La revisión final con contexto nuevo encontró dos críticos que 26 pruebas por editor no veían.
- El registro del plan bastó para retomar tras tres compactaciones y un apagado del equipo.
