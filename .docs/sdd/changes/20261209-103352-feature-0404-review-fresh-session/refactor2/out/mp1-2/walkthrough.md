---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-09
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `src/app.js`: lista cerrada `reasons`; `cancelar` exige `--motivo` de la lista y guarda el motivo en la reserva (`daad337`); comando `canceladas` (`acd9379`).
- `test/cancel.test.js`: tests de los THEN (`daad337`, `acd9379`); pasada de fix de la revisión final y arreglo del acoplamiento de orden que señaló la re-revisión (juntados en el cierre).

## 3. Desviaciones del plan

- _Ninguna_ en la spec. La revisión final añadió dos commits de tests fuera de las tasks.

### Decisiones tomadas sin el dev-lead

- Revisión final en el hilo y no en sesión nueva — `review session` salió con 1 (claude anidado bloqueado) — bajo: los ejes salieron igual, como subagentes.
- Eje Arquitectura no sale — sin módulo, manifiesto ni contrato nuevos; el motivo vive en el array en memoria — bajo.
- El test de `canceladas` monta su GIVEN en una instancia aislada del módulo (`import('../src/app.js?canceladas')`) — añade la preparación sin cambiar aserción, nombre ni dato, y no toca el estado de los demás tests — bajo.
- `sin revisar`: el arreglo del acoplamiento de orden del test de `canceladas` (4+/3− en `test/cancel.test.js`), juntado en el cierre — la re-revisión es única y ya había salido — bajo: RED reproducido con el orden invertido, suite 8/8.
- Bloque «Capacidades» de la spec corregido de «Modificadas» a «Nuevas: `bookings`» — no existía `capabilities/` y la fusión del delta lo rechazaba — bajo: no cambia ningún requisito.
- Sin test de regresión de la 0007 (otro día, misma hora) — ya faltaba antes de esta rama — medio: queda en «Por triar» de la deuda.
- Declinados de la revisión, sin arreglo: persistencia del motivo (fila 0014), mayúsculas o espacios en el motivo (lista cerrada pactada), `--motivo` antes de sala y día (la spec fija el orden), motivo de varias palabras sin comillas (lo resuelve el shell), motivo en `anular` (0011), estado global en memoria (previo a la feature) — bajo.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 8/8 · sobre el commit de cierre

### 4.2 Smoke / tests

- Validación en campo: 2026-12-09 · suite 8/8 sobre el commit de cierre · smoke 4/4 THEN con ejecución real · revisión final Spec opus+high (With fixes) y Código sonnet+high (With fixes) sobre acd9379, Arquitectura no (plan) · pasada de fix juntada en el cierre (3 hallazgos RED→GREEN) · re-revisión desde acd9379 de la pasada de fix, opus+high: 5/5 resueltos, 1 Important nuevo arreglado después (juntado en el cierre) · 1 sin revisar: el arreglo del acoplamiento de orden

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | `cancelada Norte lun (sala ocupada)` |
| motivo fuera de la lista responde «motivo no válido: …» | ejecución real | `motivo no válido: cambio de planes, sala ocupada, otro` |
| sin `--motivo` responde lo mismo | ejecución real | `motivo no válido: cambio de planes, sala ocupada, otro` |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (cancelar y listar en el mismo proceso: la CLI no guarda estado entre llamadas) | `Norte lun — sala ocupada` |

### 4.3 Residuales / deuda generada

- Falta el test de regresión de la 0007 → fila en «Por triar» de `debt.md`.
- Minors diferidos: `canceladas` vacío imprime una línea en blanco; `reasonOf` toma cualquier token tras `--motivo`; literales de estado repetidos; `reason` indefinido en anuladas (0011); la spec etiqueta ADDED un requisito que modifica `cancelar`; falta la regresión de la 0007.

## 5. Aprendizajes

- Las reservas viven en memoria del módulo y los tests las comparten: un GIVEN que muta estado va en una instancia propia del módulo → `steering/constitution.md` (regla 5).
- El comportamiento de cancelar con motivo y de `canceladas` → `capabilities/bookings.md` (capacidad nueva, creada por la fusión del delta).

Retro: error que cazaría un chequeo → regla 5 de la constitución, que el eje Código aplica (constitution.md)
Retro: documento o skill desmentido → corregido el bloque «Capacidades» de la spec: decía «Modificadas: bookings» sin fichero de capacidad (spec.md)
