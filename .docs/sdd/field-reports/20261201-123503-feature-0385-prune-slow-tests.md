---
kit_version: 3.0.5
lane: feature
id: 20261201-123503-feature-0385-prune-slow-tests
task: 0385
mode: lite
date: 2026-12-01
---

# Ticket para el kit — feature 0385: podar los tests lentos fuera del camino crítico

## Contexto

- Carril y modo: feature lite. La fila decía patch, y el dev-lead eligió lite en la pregunta de carril.
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-validate`, `sdd-verify`, `sdd-parallel-agents`, `sdd-archive`, `sdd-retro` y `sdd-feedback`.
- Proyecto: el propio kit (CLI en Node con Vitest y moon), una persona.
- Modelo del hilo: Opus 5.5.
- Modelos de los subagentes: sonnet para el revisor de la spec y el eje Código; opus para el eje Spec y la re-revisión.
- Coste en reloj: 1,10 h frente a 2 h estimadas.
- Coste en tokens: 61.065.284 del hilo y 19.974.061 de los subagentes, 26,85 $.

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Podar por el título se lleva los tests que guardan la premisa de una fila

- **Qué pasó**: la spec fijó un criterio de «se queda»: pérdida de datos, `develop` roto o sin verificar, privacidad, o el arnés sin avisar. Lo aplicó sobre los 551 títulos que da `vitest list`, sin leer el cuerpo de cada test. La revisión final encontró 9 tests podados que el criterio pedía conservar: 5 de arnés, 3 de pérdida de datos o privacidad y 1 que pedía la Confirmación de una ADR. En los de arnés, el patrón se repite: una fila nueva prueba un detector o un hook, y el test hermano que comprueba que ese detector mira algo, o que el hook está registrado, se iba. Ejemplos: «revisa también las salidas de las baterías…» para las filas de privacidad, «registra un hook SessionStart…» para la fila del aviso de `core.hooksPath` y «es ejecutable en git» para la fila del `pre-merge-commit`.
- **Fuente**: `walkthrough.md` §3 y §1 de la carpeta `changes/20261201-111859-feature-0385-prune-slow-tests`; las enmiendas de su `spec.md`.
- **Dónde en el kit**: `skills/sdd-templates/templates/critical-path-template.md`, bloque de ayuda (los criterios A, B, C y Arnés).
- **Por qué el kit no lo evitó**: el criterio Arnés dice «los tests que impiden que la suite dé verdes falsos». No dice que una fila cuyo test es un detector necesita también el test que prueba que el detector mira lo que dice mirar. Elegí por título y uno por comportamiento.
- **Coste**: una parada del dev-lead, una pasada de fix, una re-revisión con opus (1,8 M tokens) y una segunda pegada de filas (walkthrough §2 y §3).
- **Propuesta**: en el bloque de ayuda de la plantilla, junto a Arnés, añadir una línea: «una fila cuyo test vigila algo (un hook, un escaneo, un detector) lleva también el test que prueba que lo vigilado existe o se lee: su registro, su alcance, su lectura».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una poda con la fila «el escaneo no encuentra rutas de usuario en la evidencia» WHEN el agente propone las filas THEN propone también «el escaneo recorre las carpetas de salida de los sujetos», o explica por qué no.

### 2. La persona pega las filas a mano y falla con muchas filas largas

- **Qué pasó**: la plantilla manda que la sesión proponga las filas en el ✋ y que la persona las pegue en la rama. Con 29 filas largas, la primera vez el dev-lead contestó «1» (ya pegadas), pero el fichero no había cambiado. Con 9 filas más, pegó la tabla entera de la spec: 38 filas, 29 repetidas, y una de ellas con otro texto de evidencia. El check no avisó de las repetidas. Lo que funcionó fue un fichero completo para copiar encima. El dev-lead lo pidió así: «dame lo que tiene que haber joder...».
- **Fuente**: `critical-path-template.md` («la persona la pega en la rama durante la validación»). La salida del inventario de esta sesión: 99 líneas en `critical-path.md`, 29 filas repetidas. `node tests/critical-path/check.ts` con las repetidas pegadas → solo `lista-tocada:`, salida 0.
- **Dónde en el kit**: `skills/sdd-templates/templates/critical-path-template.md`, bloque de ayuda; y `tests/critical-path/check.ts` de este repo, que no cuenta repetidas.
- **Por qué el kit no lo evitó**: la plantilla supone que pegar unas pocas filas es trivial, y el check solo cuenta filas sin test y tests fuera de la lista.
- **Coste**: cinco turnos del dev-lead y su enfado; tres comprobaciones más del agente.
- **Propuesta**: que la sesión deje el `critical-path.md` completo propuesto en la carpeta del cambio y la persona lo copie encima (o revise el diff). Que el check falle con `fila-repetida: <id>`.
- **Verificada**: sí — reproducido: con las 29 repetidas pegadas, `node tests/critical-path/check.ts` sale con 0.
- **Criterio de aceptación**: GIVEN `critical-path.md` con una fila dos veces WHEN corre `moon run kit:critical-path` THEN sale con 1 y la línea `fila-repetida: <id>`.

### 3. `vitest list` no casa con lo que el check supone

- **Qué pasó**:
  - Fantasma: `vitest list` dio un test `testDir` que no existía. Era la llamada `testFiles(testDir)` dentro de un test, y el check la contaba `ya-en-base:`. Arreglarlo pidió renombrar el helper, fuera del Scope: una enmienda y una parada.
  - Invisibles: los bloques `describe.skipIf` e `it.runIf` (por ejemplo `claude plugin validate` y los tests solo de Windows) no salen en `vitest list`, así que el check no los ve ni para avisar.
  - Títulos con `|`: un título con `|` no se puede escribir en la lista, porque `dataRows` corta las celdas por `|`.
- **Fuente**: `vitest list` sobre `kit/git-env.slow.test.ts` → `78 Los tests que llaman a git limpian las variables de git > testDir`. `tests/critical-path/check.ts`, `dataRows`.
- **Dónde en el kit**: `tests/critical-path/check.ts` de este repo y la regla «Camino crítico» de `.docs/sdd/steering/operations.md`. En los proyectos, `skills/sdd-archive/references/closing-suite.md`, el camino crítico.
- **Por qué el kit no lo evitó**: el check se fía de `vitest list` como inventario completo y exacto.
- **Coste**: una enmienda con parada (walkthrough §3).
- **Propuesta**:
  - `test-fantasma: <id>` cuando la línea de un id no es una llamada `it`/`test`.
  - Aceptar `\|` en la celda Test.
  - Documentar en «Camino crítico» que los tests condicionales no se ven.
- **Verificada**: sí — el fantasma, reproducido con `vitest list` en PowerShell. Lo demás, sin verificar.
- **Criterio de aceptación**: GIVEN un test que llama a `testFiles(dir)` WHEN corre el check THEN no aparece `ya-en-base: … › dir`.

## Lo que hice por iniciativa propia

- Hice la poda con un script sobre el AST, con el `parseAst` de rolldown que ya trae vitest. Quita los `it`/`test` fuera de la lista y los `describe` vacíos, y borra el fichero que queda sin tests. Después, `tsc --noUnusedLocals` en pasadas hasta 0, y un barrido de exports y fixtures sin uso, comparado con la base para no tocar lo que ya estaba muerto. Funcionó para 518 de 522 en un solo paso. Lo que se escapó fue un `it` dentro de un `for` y las líneas en blanco que deja una sentencia quitada.
- Contrasté las filas propuestas con `vitest list` antes de presentar la spec, pasando `readListIds` sobre la propia spec. Cazó la fila de `manifests`, que no existía para el check.

## Funcionó, no tocar

- La revisión de la spec con un revisor sonnet cazó el `|` de un título y la falta de registro de los ids borrados.
- Los dos ejes de la revisión final encontraron cosas distintas, sin solaparse: el de Spec, los 9 tests; el de Código, el código muerto y los documentos viejos. La re-revisión única cerró limpia.
- `sdd merge --sync` y `sdd merge --push --verified-at` no repitieron la suite, y la CI de la rama y la de `develop` estaban en verde antes de fusionar.

## Menores

- En la pasada de fix, las frases nuevas de `operations.md` y `architecture.md` se pasaron de su tope de palabras por 4 y 6. Lo cazó `word-budget`, y se arregló recortando. Mido el tope antes de escribir solo en los aprendizajes, no en las ediciones de documentos de una pasada de fix — `skills/sdd-archive/references/learnings.md`.
- En `cli:test-min`, con la máquina cargada, se cayeron 7 workers de `merge/*.slow` («Worker exited unexpectedly with exit code 1»). En la medida previa, `git push` de un fixture falló con «nonexistent object». Ninguno de los dos se repitió. Es la familia de las filas de deuda de git con carga — no localizado.
