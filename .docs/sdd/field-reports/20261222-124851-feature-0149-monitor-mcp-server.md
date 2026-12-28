---
kit_version: 3.2.0
lane: feature
id: 20261222-124851-feature-0149-monitor-mcp-server
task: 0149
mode: full
date: 2026-12-22
---

# Ticket para el kit — feature 0149: el delta se prueba en copia sin lint y nadie busca los «la única» que la feature rompe

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-templates, sdd-spec-approval, sdd-spec-review,
  sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate,
  sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: repositorio de plantillas de aplicación, backend .NET y dos frontends, una persona
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: 1,98 h al empezar el cierre, frente a 7 h estimadas de implementación
- Coste en tokens: 40,2 M en el hilo y 10,1 M en subagentes al empezar el cierre

El proyecto declara la versión 3.2.0 y el plugin cargado es el 3.2.1.

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El delta se fusiona en una copia, pero nadie pasa el lint de docs sobre el resultado

- **Qué pasó**: el delta llevaba una línea de 121 columnas. La pasada de coherencia lo fusionó en una copia sin rechazos, y
  en el cierre `sdd capability merge` y `sdd capability check` lo dieron por bueno. Lo cazó el gate entero sobre el merge
  de sincronización, con seis rojos: `error MD013/line-length Line length [Expected: 120; Actual: 121]`.
- **Fuente**: salida de `pnpm test` (`ℹ pass 389`, `ℹ fail 6`, `ℹ duration_ms 527290`); la segunda pasada, 395/395 en
  `ℹ duration_ms 421249`.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md`, «The delta on a copy», y `skills/sdd-archive/SKILL.md`,
  paso 3, «The capability delta».
- **Por qué el kit no lo evitó**: los dos pasos validan la forma del delta, no el Markdown que deja. El error es también
  mío: el documento de operaciones del proyecto ya avisaba de escribir el delta a 120, y en el cierre vi la línea larga y
  la di por buena sin pasar el lint. El ticket de la feature 0150 cuenta el mismo fallo tras resolver un conflicto.
- **Coste**: una pasada entera del gate de más, 7 min, y un commit de arreglo tras el merge de sincronización.
- **Propuesta**: tras fusionar el delta, en la copia y en el cierre, pasar el lint de docs del proyecto sobre las
  capacidades que cambian, y arreglar el delta antes de seguir.
- **Verificada**: sí — el lint sobre una copia de esas capacidades señala la línea en segundos, antes del gate
- **Criterio de aceptación**: GIVEN un proyecto con lint de docs y un delta con una línea más larga que su tope, WHEN
  `sdd-spec-approval` prueba el delta en la copia, THEN la línea sale antes de presentar la spec, y no en el gate de cierre.

### 2. La pasada de coherencia no busca las frases «la única» que la feature deja falsas

- **Qué pasó**: la feature añadió una segunda ruta fuera del prefijo de la API. Una capacidad que la spec no nombraba decía
  que la existente era «la única». No lo vieron la coherencia ni dos rondas de revisión de la spec. Salió en la revisión
  final, y costó una enmienda y otra parada del dev-lead. El arreglo corrigió una frase de la documentación y dejó otras
  dos iguales en cada plantilla, que encontró la re-revisión.
- **Fuente**: las líneas de «Enmiendas» de la spec y `Re-revisión:` de `tasks.md` de la feature.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md`, «Coherence pass», y
  `skills/sdd-spec-review/references/reviewer-brief.md`.
- **Por qué el kit no lo evitó**: la búsqueda parte de cada `MODIFIED` y de lo que se retira. Un requisito nuevo que rompe
  una exclusiva ajena no es ninguna de las dos cosas.
- **Coste**: una enmienda, una parada del dev-lead y tres commits de documentación; minutos sin medir.
- **Propuesta**: por cada superficie nueva de un `ADDED` (ruta, comando, fichero, rol), buscar en las capacidades y en los
  documentos de anclaje «único», «única», «solo», «siempre» y «ningún» junto al nombre de su clase, y llevar cada frase que
  deje de ser cierta al delta o al Scope.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una capacidad que dice «la única ruta fuera del prefijo es X» y una spec que añade la
  ruta Y fuera del prefijo sin nombrarla, WHEN corre la pasada de coherencia, THEN esa capacidad entra en el delta antes de
  la parada de la spec.

### 3. Otro caso: con «Camino crítico», el gate de la validación sale rojo por diseño

- **Qué pasó**: el gate de la validación dio 389/395 por los tests de feature que borra el cierre. La orden de tests de cada
  plantilla se cortó por lo mismo, y hubo que lanzar sus tareas una a una para tener evidencia.
- **Fuente**: §4.1 del walkthrough de la feature.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Order» paso 1.
- **Por qué el kit no lo evitó**: es el hallazgo 1 del ticket de la feature 0150, todavía sin arreglar.
- **Coste**: una pasada del gate leída a mano y dos pasadas de tareas sueltas; minutos sin medir.
- **Propuesta**: la de ese ticket.
- **Verificada**: sin verificar
- **Criterio de aceptación**: el de ese ticket.

## Lo que hice por iniciativa propia

- Ensayé el guion con el agente real como cliente. Una de las preguntas la contestó por otro MCP del proyecto, así que la
  cambié para que nombrara la herramienta. Sin ese ensayo, el dev-lead habría validado un paso que no probaba la feature.

## Funcionó, no tocar

- La re-revisión única con contexto fresco: encontró las frases que el arreglo se había dejado.
- `--verified-at`: el merge no repitió el gate que acababa de pasar.
- `sdd merge --sync` unió la deuda sin conflicto, aunque la base había vaciado la tabla en la que la rama añadía filas.
