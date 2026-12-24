---
id: 20261224-093739-patch-0465-headless-test-timeouts
task: 0465
title: Patch — los tests que lanzan sujetos falsos usan el tope de su tarea
type: patch
solution: causa raíz
status: done
created: 2026-12-24
branch: patch/0465-headless-test-timeouts
commit:
---

# Patch 0465 — los tests que lanzan sujetos falsos usan el tope de su tarea

Validación: dev-lead — `validation.mode: field`.

## 1. Síntoma

`run.test.ts › lanza, cuenta e informa con un sujeto en node`: `Error: Test timed out in 30000ms.` con la máquina cargada, en los tickets de la 0432 y la 0461; en la 0456 cayó otro test del mismo fichero, «la lista de procesos trae el padre…». En la 0461 se repitió el gate entero.

## 2. Causa raíz

`moon.yml` da 120 s a `kit:test-headless` con `--test-timeout 120000`, pero en Vitest el `timeout` de un test gana al de la línea de órdenes. Seis tests de `cli/test/kit/headless/run.test.ts` fijan el suyo: 30 s en cinco y 60 s en «no deja vivo ningún proceso del sujeto». Lanzan procesos de node y, con otras sesiones en marcha, pasan de ese tope sin que falle nada más.

## 3. Fix

- **Fichero(s)**: `cli/test/kit/headless/run.test.ts`
- **Cambio**: los seis tests pierden su `timeout`, así que manda el de la tarea. Un test nuevo del mismo fichero falla y nombra al que fije uno menor.
- **Decisiones**:
  - Quitar los topes propios en vez de subirlos — dev-lead (propuesta de la petición).

## 4. Verificación

Sonda temporal, ya retirada: el sujeto `a-1` de «lanza, cuenta e informa con un sujeto en node» espera 37 s. Las dos pasadas, con `moon run kit:test-headless -- -t "un sujeto"`.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | sujeto de 37 s, con los topes de antes | ❌ `Error: Test timed out in 30000ms.` (41,7 s) |
| 2 | sujeto de 37 s, sin ellos | ✅ 11 passed, 954 skipped |
| 3 | test nuevo, con los topes de antes | ❌ nombra los seis tests |
| 4 | test nuevo, sin ellos | ✅ |

## 5. Tiempo (ligero)

- Estimación: 0,5 h, más el gate de cierre (4 min 49 s, feature 0461)
- Inicio: 2026-12-24T09:37Z

Reviewer (sonnet): el síntoma atribuía a la 0456 el test que no era → corregido. El test nuevo no mira dentro de un `describe` → rechazado: el fichero no tiene ninguno.
