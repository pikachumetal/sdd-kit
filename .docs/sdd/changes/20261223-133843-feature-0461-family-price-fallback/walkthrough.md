---
id: 20261223-133843-feature-0461-family-price-fallback
feature: 0461
title: Walkthrough — Un modelo sin fila en pricing toma el precio de su familia, y el coste lo avisa
spec: ./spec.md
status: done
created: 2026-12-23
---

# Walkthrough — Un modelo sin fila en `pricing` toma el precio de su familia

## 1. Cambios realizados

- `cli/src/session/cost.ts`: `priceSource` elige la fila de un modelo, la suya o la de su familia; `costOfModel` la usa, y con él el total, la tabla por modelo y el coste por fase (`6cb08b6b3`).
- `cli/src/session/format.ts`: la línea de coste termina con «(<modelo> con precio de <modelo>)» (`6cb08b6b3`).
- `cli/src/session/measure.ts`: `--json` lleva `cost.borrowedPrices` (`6cb08b6b3`).
- Arreglos de la revisión final, en el commit de cierre: un test directo de `toMoney`, el nombre de un test y la salida explícita de `priceSource` sin filas de la familia.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 0,4h
- Esfuerzo real: 0,66 h — reloj de la sesión 1,49 h desde 2026-12-23T12:47Z, sin 50 min de espera al dev-lead (5 esperas)
- Desviación: +0,26 h (+65%)
- Causa de la desviación: `Esperas y huecos`: 12:49Z 4 min; 12:54Z 34 min; 13:28Z 1 min; 13:28Z 8 min; 13:41Z 3 min (ya descontados del real). El resto, sin medir por separado: el real incluye la entrevista y la spec, y el gate corrió dos veces (5 min 47 s en rojo por un timeout y 4 min 49 s en verde).
- Compactación: `no`
- Modelo del hilo: claude-opus-5-6, effort no registrado
- Tokens del hilo: 9.443.189 — claude-opus-5-6 9.443.189
- Tokens de subagentes: 1.926.219 en 4 despachos — Revisión final 0461 eje Spec claude-opus-5-6 684.146 / 3 min; Revisión final 0461 eje Código claude-sonnet-5-6 601.071 / 2 min; Segunda revisión 0461 claude-opus-5-6 418.016 / 1 min; Revisión spec 0461 claude-sonnet-5-6 222.986 / 1 min
- Coste de la sesión: 7,21 $ (hilo 5,21 $ + subagentes 1,99 $)
- Coste de sujetos: no aplica
- Review de spec: 1 revisor (los siete puntos) · hallazgos 10, aceptados 9 → review.md

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Eje Arquitectura de la revisión final: no sale — solo cambian tres ficheros del mismo módulo, sin módulo, dependencia, contrato ni datos nuevos — si está mal, falta una mirada de arquitectura.
- El precio prestado no se marca en la tabla por modelo, en `timing.json` ni en el log — lo fijan las decisiones 5, 6 y 9 de la spec — si está mal, una cifra aproximada se lee como exacta fuera de la línea de coste.
- El aviso nombra también un modelo con 0 tokens — la cifra es correcta y no se ha visto un caso real — si está mal, un aviso de más.
- La suite con Node 22.18.0 queda para la CI de la rama — la corre `cli:test-min` antes del merge — si está mal, la CI sale en rojo.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base 6cb08b6b3` → tras el rojo en `6cb08b6b3`, arreglo en el commit de cierre: kit:test-headless: corrió 964/964 · cli:typecheck: corrió sin errores · cli:test: corrió 3250/3265 (15 saltados por la suite) · 4 min 49 s · configuración: la del gate · sobre el commit de cierre.
- La pasada roja, con `--base develop`: kit:test-headless 963/964, `run.test.ts` («lanza, cuenta e informa con un sujeto en node»), `Error: Test timed out in 30000ms.`. Solo, en verde en la rama (7/7, 10 s) y en `origin/develop` (7/7, 22 s): no se repite.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

### 4.2 Smoke / tests

- Validación en campo: 2026-12-23 · cli:test 3250 en verde · 15 casos con la CLI construida sobre la fixture de sesión, y esta misma sesión medida con la tabla real y sin las filas 5.6 (3,64 $ en las dos) · revisión final Spec y Código sobre `6cb08b6b3` y segunda revisión de los arreglos, limpias

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Un modelo sin fila cuesta como la versión anterior, con aviso | ejecución real | `1,25 $ (…) (claude-opus-5-7 con precio de claude-opus-5-6)` |
| La fila de la tabla por modelo, sin marca | ejecución real | `… 510.010 \| 0,30` |
| Dos modelos prestados, línea partida a 120 columnas | ejecución real | la cifra, en la primera línea |
| Versión anterior más cercana y orden numérico | ejecución real | la 5-3 toma la 5; la 5-12, la 5-10 |
| Sin versión anterior, la más antigua | ejecución real | `1,45 $`, con precio de `claude-opus-5` |
| La fecha final no es versión | ejecución real | `1,05 $`, con precio de `claude-haiku-4-5-20251001` |
| `claude-sonnet-4-20250514` es la versión 4 | suite | `cost.test.ts` |
| Familia ausente, u otra forma de id | ejecución real | `sin precio (modelos sin precio: …)` |
| `:fast` solo toma otro `:fast`, y un modelo normal no toma un `:fast` | ejecución real | `1,55 $` con fila `:fast`; «sin precio» en los otros dos casos |
| Fila incompleta, propia o que presta | ejecución real | «sin precio» |
| `cost.borrowedPrices` en `--json` | ejecución real | el par prestado, y `[]` si queda «sin precio» |
| Coste por fase con precio prestado | suite | `phase-cost.test.ts`, `usd` 1,2 |
| `sdd estimation log` lee la cifra con aviso | suite | `fields.test.ts`, 1.25 |

### 4.3 Residuales / deuda generada

- `run.test.ts` agota 30 s con la máquina cargada: segundo caso tras el de la 0432 → fila en `debt.md`, «Por triar».
- Recalcular los cierres que quedaron «sin precio» sigue fuera de alcance.

## 5. Aprendizajes

- Ninguno que cambie un documento.

Retro: sin señales
