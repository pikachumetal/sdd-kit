---
kit_version: 3.0.6
lane: feature
id: 20261210-085709-feature-0937-mcp-linea-tiempo-fichero
task: 0937
mode: full
date: 2026-12-10
---

# Ticket para el kit — feature 0937: un RED cambiado tras el GREEN sin volver a verlo fallar

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-implement, sdd-worktrees, sdd-implement-native, sdd-tdd, sdd-validate, sdd-verify,
  sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: API .NET con PostgreSQL y SPA en React; monorepo con moon; equipo pequeño
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: tres ejes de la revisión final (dos opus+high, uno sonnet+high) y una re-revisión opus
- Coste en reloj: 2,40 h frente a 9 h estimadas (-73 %)
- Coste en tokens: hilo 169,9 M; subagentes 13,2 M en 4 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un dato de un test RED cambiado tras el GREEN no se volvió a ejecutar en rojo

- **Qué pasó**: tras la revisión final, el dato de un test de regresión se cambió después de tener el código en verde
  (un número de minutos de la ventana). El hilo razonó que el código anterior seguiría fallando con el dato nuevo, pero
  no lo comprobó revirtiendo el arreglo. Quedó registrado como ruling con ese coste.
- **Fuente**: `tasks.md` de la carpeta del cambio, `## Rulings`, línea `Final: Ruling: dato del test … — coste: el RED
  con el dato nuevo se razonó, no se volvió a ejecutar`.
- **Dónde en el kit**: `skills/sdd-tdd/SKILL.md`, «Verify RED» y «Red Flags»; `skills/sdd-verify/SKILL.md`, «Regression
  tests (TDD Red-Green)».
- **Por qué el kit no lo evitó**: la regla existía (revertir el arreglo, ver el rojo, restaurar) y no la apliqué. La
  regla habla de escribir el test, no de cambiar su dato después del GREEN, y un ruling dejó pasar la omisión sin
  freno.
- **Coste**: bajo en reloj; el riesgo es un test de regresión que quizá no detecta el fallo que dice detectar. Causa
  respaldada en `tasks.md` (ruling citado).
- **Propuesta**: en `sdd-tdd`, «Verify RED», una línea: cambiar el dato o la aserción de un test ya en verde lo
  devuelve a RED. Revertir el arreglo, verlo fallar y restaurarlo, antes del commit. Un ruling no sustituye esa pasada.
- **Verificada**: sí — contrastado con `skills/sdd-tdd/SKILL.md` («Verify RED», «MANDATORY. Never skip it»), que no
  nombra el caso de un dato cambiado después del GREEN.
- **Criterio de aceptación**: GIVEN un test de regresión en verde cuyo dato se cambia en la pasada de fix, WHEN el hilo
  va a commitear, THEN el ledger tiene la salida en rojo del test con el arreglo revertido; un ruling «se razonó, no se
  ejecutó» no cuenta como evidencia.

## Lo que hice por iniciativa propia

- La regla del cierre pide preguntar antes de fusionar sobre un rojo que también falla en la base. Hice esa pregunta en
  el mismo mensaje que el guion de validación. La respuesta solo validó, y hubo que preguntarla otra vez sola.
  Funcionó en el segundo intento. Es candidato a regla: la pregunta de fusionar sobre rojos va en su propio turno.

## Funcionó, no tocar

- La suite tras el merge de sincronía (`sdd-archive` paso 6) cazó un rojo real. La base había añadido dos valores a una
  lista que la rama cierra con un test guardián. Se arregló como una task más al final del plan, sin reabrir nada.
- Revisión final en tres ejes con tope de 2 agentes a la vez, y una pasada de fix con re-revisión: sin rotura
  Critical ni Important al final.

## Menores

- La pregunta de fusionar sobre rojos de la base, junto a la de validación, se perdió en la respuesta y tuvo que
  repetirse — `skills/sdd-archive/references/merge-recipe.md`, «A red suite».
