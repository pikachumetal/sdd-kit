---
kit_version: 3.2.1
lane: feature
id: 20261222-154542-feature-0458-docs-commit-fast-gate
task: 0458
mode: lite
date: 2026-12-22
---

# Ticket para el kit — feature 0458: un commit de documentación corre solo los tests que leen documentación

## Contexto

- Carril y modo: feature lite, perfil `delegate`, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: herramienta de desarrollo en TypeScript con hooks de git, un dev-lead
- Modelo del hilo: Sonnet 5.6
- Modelos de los subagentes: sonnet (review de spec, eje Código), opus (eje Spec, re-revisión)
- Coste en reloj: 1,30 h frente a 1 h estimada
- Coste en tokens: hilo 22.048.965; subagentes 2.766.630 en 4 despachos; sin precio

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un `Ruling:` estrechó la lista de la spec y dejó fuera el control de datos personales

- **Qué pasó**: la spec traía 14 ficheros candidatos. Tras medir, el hilo quitó 7 con un `Ruling:`; uno era el test que busca datos personales en la evidencia staged, que solo lee algo cuando hay ficheros staged. Los dos ejes de la revisión final lo marcaron Critical.
- **Fuente**: `walkthrough.md` §3 de la feature 0458; informes de los dos ejes de la sesión.
- **Dónde en el kit**: `skills/sdd-implement-native/SKILL.md`, «Rulings, not stalls».
- **Por qué el kit no lo evitó**: el ruling no pide contrastar, para cada elemento que se quita de una lista de la spec, qué dejaría de comprobarse.
- **Coste**: una pasada de arreglos y una re-revisión de 1.012.107 tokens (`walkthrough.md` §2).
- **Propuesta**: segundo caso de la fila de deuda «Un `Ruling:` de la ejecución cambia una decisión o un freno de la spec aprobada y nadie para»; sin propuesta nueva.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec con una lista de candidatos WHEN la implementación quiere quitar uno THEN para, o el ruling nombra qué comprobaba y quién lo sigue comprobando.

### 2. La spec afirmó que un test existente ya veía la regla, y no la veía

- **Qué pasó**: «Dónde se prueba» decía que un test de enlaces ya veía un enlace roto en el README. No miraba ese fichero. Se vio al escribir los tests.
- **Fuente**: `spec.md` «Dónde se prueba» y `walkthrough.md` §3 de la feature 0458.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1, la pasada de coherencia.
- **Por qué el kit no lo evitó**: la regla de correr cada caso real contra su THEN existía y el hilo no la aplicó; el revisor de la spec tampoco lo comprobó.
- **Coste**: un desvío resuelto con ruling; sin parada.
- **Propuesta**: ninguna; queda como primer caso.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec que dice «el test X ya ve la regla» WHEN se presenta el gate THEN hay una ejecución que lo muestra o va marcado `sin medir`.

### 3. «Dónde se prueba» no decía si los tests lentos eran de feature o fila del camino crítico

- **Qué pasó**: con «Camino crítico» declarado, la spec puso casos nuevos en un `*.slow.test.ts` sin la etiqueta «de feature» ni «fila propuesta». El cierre paró para que el dev-lead copiara la lista.
- **Fuente**: `spec.md` de la feature 0458; salida de `moon run kit:critical-path` en el cierre.
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, ayuda de «Dónde se prueba».
- **Por qué el kit no lo evitó**: la regla existe en la plantilla y el hilo no la aplicó; ni la pasada de coherencia ni la review la miran.
- **Coste**: una parada más del dev-lead en el cierre.
- **Propuesta**: que la pasada de coherencia busque esa etiqueta en cada línea de «Dónde se prueba» que nombre un test lento.
- **Verificada**: sí — contrastado con `skills/sdd-templates/templates/spec-template.md`, sección «Dónde se prueba».
- **Criterio de aceptación**: GIVEN un proyecto con «Camino crítico» y una línea de «Dónde se prueba» con un test de su alcance WHEN se presenta el gate THEN la línea lleva una de las dos etiquetas.

## Lo que hice por iniciativa propia

- Medir qué tests leen documentación borrando los documentos en una copia. Encontró los que listan o leen siempre, y no el que solo lee con ficheros staged.
- Trazar con `GIT_TRACE` por qué `sdd roadmap publish` seguía tardando 61 s con el hook ya rápido.

## Funcionó, no tocar

- Los dos ejes de la revisión final, por separado, dieron el mismo Critical.

## Menores

- `sdd roadmap publish` con la rama destino sin checkout tarda 61-76 s: 25 s en crear el worktree temporal y 35 s en quitarlo (medido con `GIT_TRACE` en un clon) — `cli/src/merge/integration.ts`.
- `sdd ledger ruling` sin `--write` solo previsualiza: el hilo anotó un ruling así y no quedó escrito hasta que lo repitió — `skills/sdd-implement-native/SKILL.md`, «Rulings, not stalls».
