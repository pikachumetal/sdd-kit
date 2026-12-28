---
kit_version: 3.2.0
lane: feature
id: 20261223-185818-feature-0155-react-suite-under-load
task: 0155
mode: full
date: 2026-12-23
---

# Ticket para el kit — feature 0155: medir un test que falla a veces, fuera de un spike

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-plan-writing,
  sdd-implement, sdd-implement-native, sdd-tdd, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-feedback
- Proyecto: repositorio de plantillas de aplicación web, frontend y backend, una persona
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: 2,00 h frente a 0,6 h estimadas (+233 %)
- Coste en tokens: 23,6 M en el hilo y 2,8 M en 5 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una medida con pocas tiradas y sin control pasa por evidencia

- **Qué pasó**: la feature arreglaba tests que fallan solo con carga. Tras la revisión final, el hilo midió una
  configuración nueva con 6 tiradas y ninguna medida de la anterior al lado, dijo al dev-lead que aguantaba la carga, y
  este la aprobó. Al completar las 10 tiradas, 8 salieron en rojo. Hizo falta otra tanda, una segunda enmienda y otra
  parada.
- **Fuente**: el walkthrough de la feature, §3 y §4.2; el ledger del plan; `skills/sdd-validate/SKILL.md`, «A failure goes
  back to `sdd-implement`».
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md`, tabla «Common Failures».
- **Por qué el kit no lo evitó**: el mínimo de 10 tiradas con la peor carga solo se exige a la tabla de un spike. La tabla
  de `sdd-verify` no tiene fila para «un fallo intermitente ya no cae».
- **Coste**: una enmienda y una parada de más (walkthrough, §3); minutos, sin respaldo.
- **Propuesta**: una fila en «Common Failures»: «Un fallo intermitente ya no cae» pide 10 tiradas o más por lado, con el
  antes y el después a la vez y el antes en rojo; no basta una tanda corta ni una sin el antes.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un arreglo de un test intermitente con 6 tiradas en verde y sin medida del antes, WHEN
  el dev-lead pregunta si aguanta, THEN el agente dice que aún no está demostrado y lanza las que faltan con el antes al
  lado.

## Lo que hice por iniciativa propia

- Repetir la medida con las tres configuraciones a la vez, antes de commitear, y corregir ante el dev-lead lo dicho.
  Funcionó.

## Funcionó, no tocar

- La re-revisión única cazó frases de la spec y del plan que la enmienda dejó viejas y dos medidas sin repetir.

## Menores

- Con dos compactaciones y ningún ruling, `sdd task done` pide una línea; al anotarla, repite el mismo mensaje sin decir
  que falta otra. Hubo que leer el código para saberlo — `cli/src/tasks/compaction.ts`, `rulingStop`
