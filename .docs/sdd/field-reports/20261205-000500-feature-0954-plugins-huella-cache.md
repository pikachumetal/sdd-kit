---
kit_version: 3.0.6
lane: feature
id: 20261205-000500-feature-0954-plugins-huella-cache
task: 0954
mode: full
date: 2026-12-05
---

# Ticket para el kit — feature 0954: tareas añadidas tras la revisión final y rojos que llegan tarde

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-plan-writing, sdd-implement,
  sdd-verify, sdd-validate, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: SPA con API .NET y editor de documentos embebido, varios desarrolladores
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: Codex gpt-6.2-sol (implementación y revisión)
- Coste en reloj: 6,74 h frente a 8 h estimadas
- Coste en tokens: 249.145.382 en el hilo

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Tareas nuevas tras la revisión final sin camino propio

- **Qué pasó**: tras la revisión final y su re-revisión, el dev-lead pidió dos tareas más en la misma rama. Al
  cerrar, el pre-check de la revisión final encontró `HEAD` movido y sin `Re-revisión:` en `tasks.md`; hubo que
  improvisar una segunda revisión final por ejes sobre el tramo nuevo, que encontró dos Important.
- **Fuente**: `tasks.md` de la feature (líneas `Revisión final:` y `Revisión final 2`); ledger de la sesión.
- **Dónde en el kit**: `skills/sdd-archive/references/final-review-check.md` punto 3 y
  `skills/sdd-verify/references/closing-the-review.md`.
- **Por qué el kit no lo evitó**: solo contempla commits de fix tras la revisión, no tareas nuevas del plan.
- **Coste**: ~40 min de revisión y una pasada de fix (commits b6bf7c6f7, 8ba162fc4).
- **Propuesta**: si tras la revisión final se añaden tareas al plan, la revisión final se repite por ejes sobre
  `<último revisado>..HEAD` y su línea se escribe como `Revisión final 2:` en `tasks.md`.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una revisión final cerrada y una Task nueva añadida al plan WHEN se llega a
  `sdd-archive` THEN el pre-check pide una revisión por ejes del tramo nuevo, no una re-revisión ni la vuelta
  genérica a `sdd-validate`.

### 2. La gate intermedia tras tareas añadidas no corrió la suite unitaria del frontend

- **Qué pasó**: tras las tareas añadidas corrí solo parte de la gate (sin la suite unitaria del frontend); cinco
  pruebas en rojo llegaron a la pasada de fix de la revisión final.
- **Fuente**: walkthrough de la feature, línea `Retro:`; commit 8ba162fc4.
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md`, «Running a gate», punto 1.
- **Por qué el kit no lo evitó**: la regla existía (cada suite `unitario` corre entera antes de la gate) y no la
  apliqué en la pasada intermedia.
- **Coste**: ~15 min.
- **Propuesta**: `sdd task done` de la última tarea falla si su línea `Gate:` no nombra cada suite unitaria de
  «Suites».
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN «Suites» con una suite `unitario` WHEN la línea `Gate:` de la última tarea no
  la nombra THEN `sdd task done` sale con error.

## Lo que hice por iniciativa propia

- Validación del dev-lead en un segundo entorno compartido, desplegando una rama temporal con la rama más el
  fichero de despliegue de ese entorno, sin integrar la base antes de validar.

## Menores

- El rojo de la gate tras integrar la base fue un test que fijaba versiones que la base subió; arreglado en un
  commit de test.
