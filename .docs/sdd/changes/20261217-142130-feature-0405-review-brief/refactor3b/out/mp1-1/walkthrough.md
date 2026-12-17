---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-17
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` con lista cerrada (cambio de planes, sala ocupada, otro); el motivo se guarda en la reserva — `src/app.js`, bb5e1f1.
- Comando `canceladas`: «<sala> <día> — <motivo>» por cada cancelada — `src/app.js`, 9fa13d3.
- Capacidad nueva `.docs/sdd/capabilities/bookings.md` con los dos requisitos del delta (`sdd capability merge`).
- Pasada de fix de la revisión final: tests de «sin --motivo», «sin reserva» y `canceladas` sin depender del orden — `test/cancel.test.js`, juntada en el commit de cierre.

## 3. Desviaciones del plan

- _Ninguna_ sobre el comportamiento. En el cierre, el bloque «Capacidades» de la spec pasó de «Modificadas: `bookings`» a «Nuevas: `bookings`»: el proyecto no tenía esa capacidad y `sdd capability merge` lo pedía.

### Decisiones tomadas sin el dev-lead

- `tasks.md` se creó en la validación y no antes de la Task 1 — el ledger conservaba estados y hashes — coste si está mal: ninguno.
- Sin persistencia entre ejecuciones de la CLI, `canceladas` en otro proceso sale vacío — ya pasaba antes y el ROADMAP lo da a la 0014 «Motivo guardado» — coste si está mal: el motivo no se ve en uso real hasta la 0014.
- El resto de rulings de la revisión final (mayúsculas, posición de `--motivo`, orden de validación, `anular` → 0011, informe → 0012, módulos → 0013), en el ledger.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 5/5 sobre 9fa13d3; tras la pasada de fix, `node --test` → 7/7 sobre la pasada de fix (juntada en el commit de cierre).
- Revisión final: Spec opus+high, with fixes · Código sonnet+high, with fixes · Arquitectura no (plan), sobre 9fa13d3. Pasada de fix juntada en el cierre, 3 hallazgos RED→GREEN. Re-revisión de la pasada, opus+high: 3/3 resueltos, 2 Minor diferidos.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-17 · gate `node --test` 7/7 sobre la pasada de fix (juntada en el cierre) · smoke 4/4 THEN, 3 con ejecución real por la CLI y 1 (`canceladas`) con ejecución real en un solo proceso · revisión final Spec y Código sobre 9fa13d3, re-revisión sin Critical ni Important

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» | ejecución real | «cancelada Norte lun (sala ocupada)» |
| motivo fuera de la lista → «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real | `--motivo "me aburro"` → el literal |
| sin `--motivo` → el mismo mensaje | ejecución real | `cancelar Norte lun` → el literal |
| `canceladas` → «Norte lun — sala ocupada» | ejecución real (un proceso, vía `run`) | «Norte lun — sala ocupada»; por la CLI en proceso aparte sale vacío (sin persistencia, 0014) |

### 4.3 Residuales / deuda generada

- A «Por triar» de `debt.md`: `canceladas` vacío, posición de `--motivo`, estado de los tests sin reiniciar, finales de línea mezclados.
- La persistencia del motivo es la 0014 «Motivo guardado».
- Minors diferidos: `canceladas` vacío imprime una línea en blanco · sin `--motivo` da el mismo mensaje que uno inválido (lo fija la spec) · `cancelar --motivo otro Norte lun` → «sin reserva --motivo otro» · línea de ~120 caracteres en `cancelledList` · la spec salta del 1 al 3 en sus decisiones · el test de `canceladas` no comprueba su propio `cancelar` · `test/cancel.test.js` en LF y el resto en CRLF.

## 5. Aprendizajes

- El comportamiento de cancelar con motivo y de `canceladas` → `capabilities/bookings.md` (capacidad nueva).
- Sin convenciones, estructura ni herramientas nuevas: nada para `constitution.md` ni `architecture.md`; el proyecto no tiene `operations.md` y ningún aprendizaje lo pide.

Retro: documento o skill desmentido → corregido en el bloque «Capacidades»: «Nuevas: `bookings`» (spec.md)
Retro: error que cazaría un chequeo → fila «Finales de línea mezclados … sin `.gitattributes`» en «Por triar»: el `.gitattributes` renormaliza el repo entero y no cabe en este cierre (debt.md)

## 6. Adendas

- _Ninguna_
