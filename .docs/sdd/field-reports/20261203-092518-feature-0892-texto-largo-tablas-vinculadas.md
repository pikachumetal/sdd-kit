---
kit_version: 3.0.6
lane: feature
id: 20261203-092518-feature-0892-texto-largo-tablas-vinculadas
task: 0892
mode: full
date: 2026-12-03
---

# Ticket para el kit — feature 0892: desviación de +154 % y conflictos de código al cerrar

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución subagent
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-review, sdd-plan-writing, sdd-implement,
  sdd-implement-subagent, sdd-verify, sdd-validate, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web interna, backend .NET y frontend React con plugins de un editor de documentos, equipo pequeño
- Modelo del hilo: Opus 5.5, effort medium
- Modelos de los subagentes: implementadores y revisores en un modelo de otro proveedor; Haiku y Opus en una revisión
  triple pedida por el dev-lead
- Coste en reloj: 22,84 h frente a 9 h estimadas de implementación
- Coste en tokens: hilo 283.875.648; subagentes 44.961.626

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La estimación no previó tasks nacidas del recorrido con el caso real

- **Qué pasó**: el plan estimó 9 h de implementación; el cierre midió 22,84 h. Tras la revisión final, el recorrido del
  guion con el fichero real del cliente abrió dos tasks nuevas y hubo tres rondas de revisión final más una revisión
  triple con dos pasadas de fix.
- **Fuente**: `plan.md` §«Estimación y esfuerzo» (9 h); `sdd session tokens` → «Esfuerzo real: 22,84 h»;
  `tasks.md` filas de las Tasks 8 y 9 y líneas «Revisión final», «Re-revisión».
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md` (estimación del plan) y `plan-template.md`.
- **Por qué el kit no lo evitó**: la estimación no tiene un término para la validación con datos reales del cliente
  cuando la spec cierra otra fila condicionada a ese caso real.
- **Coste**: +13,84 h; causa respaldada por `tasks.md` (Tasks 8 y 9 añadidas) y el walkthrough §3.
- **Propuesta**: si la spec condiciona el cierre a un caso real o a otra fila, el plan suma una reserva explícita
  para tasks del recorrido y la nombra en «Base de la estimación».
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec que cierra otra fila solo si pasa un caso real, WHEN se escribe el plan,
  THEN «Estimación y esfuerzo» incluye una línea de reserva para el recorrido con ese caso.

### 2. sdd-archive para el cierre ante cualquier conflicto de código en la sincronización

- **Qué pasó**: `sdd merge --sync` dio «base: conflicto en» 13 ficheros (81 commits nuevos en la integración). El
  paso 6 manda que lo resuelva una persona; el dev-lead respondió que lo resolviera un agente y lo revisaran otros.
  La resolución (dos merges, por avance de la base) la revisaron dos revisores independientes con
  `git show --remerge-diff`, que hallaron un conflicto semántico sin marcador; luego pasó la gate.
- **Fuente**: salida de `sdd merge --sync` → «base: conflicto en …»; `skills/sdd-archive/SKILL.md` paso 6.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 6 y `references/merge-recipe.md` «Integrated base».
- **Por qué el kit no lo evitó**: solo prevé resolución por persona para código; no ofrece la vía agente + revisión
  independiente del remerge-diff + gate.
- **Coste**: una parada y una vuelta con el dev-lead; minutos sin medir (sin respaldo).
- **Propuesta**: en delegate, ofrecer como opción recomendada resolver con un agente, revisar el
  `--remerge-diff` con un revisor que no resolvió y pasar la gate después; la persona solo decide.
- **Verificada**: sí — aplicado en esta sesión: la revisión encontró un fallo real que la gate no veía.
- **Criterio de aceptación**: GIVEN conflicto de código en `--sync` con perfil delegate, WHEN el cierre para,
  THEN la pregunta ofrece «resuelve un agente y lo revisa otro» como opción con su revisión obligatoria.

### 3. Una anomalía del recorrido se dio por preexistente sin entorno real de la base

- **Qué pasó**: un subagente clasificó dos anomalías como preexistentes cambiando un solo módulo en el navegador. El
  dev-lead lo dudó; una repetición en un entorno completo de la base lo confirmó para una y dejó la otra sin reproducir.
- **Fuente**: informes del workspace del plan (diagnóstico y reproducción en la base).
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md` (recorrido del guion); «A red suite» de `merge-recipe.md` sí
  exige el contraste en un worktree de la base, pero solo para tests.
- **Por qué el kit no lo evitó**: no hay regla para clasificar una anomalía del recorrido como ajena a la rama.
- **Coste**: un diagnóstico repetido y dos agentes más; sin respaldo en minutos.
- **Propuesta**: «preexistente» solo con la misma acción en un entorno de la base, como el contraste de un rojo.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una anomalía del recorrido, WHEN se apunta como deuda preexistente, THEN la fila
  cita la reproducción en un entorno de la base con sus números.

## Lo que hice por iniciativa propia

- Guía de validación de 8 pasos solo con lo que necesita criterio humano; el resto lo recorrió un subagente sobre
  copias. Funcionó: validación 8/8 en un intento.

## Funcionó, no tocar

- El ledger y `sdd task brief` sobrevivieron varias compactaciones sin volver a despachar tasks hechas.

## Menores

- `sdd session tokens` lista cada espera de «Esperas y huecos» dos veces — `cli` de `sdd session tokens`.
