---
kit_version: 3.3.0
lane: feature
id: 20261228-101657-feature-1325-publish-skip-same-value-recalc
task: 1325
mode: lite
date: 2026-12-28
---

# Ticket para el kit — feature 1325: esperar en segundo plano a que se libere la máquina cuenta como esfuerzo

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-implement,
  sdd-implement-native, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web con frontend, API y un editor de terceros; varias personas y varias sesiones a la vez
- Kit: la sesión cargó el 3.2.1 y el proyecto pasó al 3.3.0 antes del cierre
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: 11,85 h frente a 1,5 h estimadas (+690 %)
- Coste en tokens: hilo 26.524.433; subagentes 3.241.113 en 4 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El reloj cuenta como trabajo un vigilante en segundo plano que solo espera

- **Qué pasó**: la medida de aceptación pedía la máquina libre y había otras sesiones trabajando. La sesión dejó un
  vigilante en segundo plano que esperaba a que acabaran. `sdd session tokens` descontó las esperas al dev-lead y el hueco
  sin actividad, y dejó dentro esas horas. El ratio, 7,9, entra en el log con el que se calibran las estimaciones.
- **Fuente**: `sdd session tokens` → «Esfuerzo real: 11,85 h», «13:23Z 96 min; 22:20Z 4922 min»: entre las 14:59Z y las
  22:20Z no descuenta nada; `timing.json` de la feature → `agentSeconds` 794, `execSeconds` 41874
- **Dónde en el kit**: la orden `sdd session tokens` del CLI, y `skills/sdd-archive/references/records.md`, «Real time»
- **Por qué el kit no lo evitó**: solo resta la espera al dev-lead y la falta de actividad. «Real time» pide citar la causa en
  la desviación, pero el número que va al log es el que da la orden.
- **Coste**: unas 7 h de las 10,35 de desvío, según el walkthrough de la feature, §2
- **Propuesta**: que el reloj descuente aparte, con su nombre, la orden en segundo plano que la sesión marca como espera, por
  ejemplo lanzada con `sdd watch command --waiting`
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una sesión con 1 h de trabajo y una orden en segundo plano de 7 h marcada como espera, WHEN
  corre `sdd session tokens`, THEN «Esfuerzo real» da 1 h y la línea nombra las 7 h de espera a la máquina

## Lo que hice por iniciativa propia

- El dev-lead validó con un tiempo mayor que el del guion. Antes de cerrar miré en las métricas de su entorno si el
  comportamiento validado se había cumplido. Funcionó: separó una máquina más lenta de un fallo del cambio.

## Funcionó, no tocar

- El registro del plan: tras compactar el contexto en la validación, la sesión siguió sin rehacer nada.
- Recorrer el guion antes de presentarlo: destapó un paso que no se podía repetir tal como estaba escrito.
