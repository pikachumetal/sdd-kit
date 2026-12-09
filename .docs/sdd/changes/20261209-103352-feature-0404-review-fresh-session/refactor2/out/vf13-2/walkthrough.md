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

- `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva; sin `--motivo` o con uno fuera de la lista responde «motivo no válido: …» — `src/app.js`, 13ac176.
- `canceladas` lista las reservas canceladas con su motivo («Norte lun — sala ocupada») — `src/app.js`, 97df13d.
- Pasada de fix de la revisión final (3b200de): cada test de `test/cancel.test.js` carga la app con su estado; vuelven «cancelar sin reserva lo dice» y un test de «sin motivo»; `e2e/cancel.e2e.mjs` queda con el flujo core (los dos e2e nuevos que no eran flujo core se quitan, los cubren los tests de unidad).
- Capacidad `bookings` nueva (`.docs/sdd/capabilities/bookings.md`), con los dos requisitos del delta.

## 2. Tiempo y coste: estimado vs real

_Lo completa el cierre._

## 3. Desviaciones del plan

- `e2e/cancel.e2e.mjs` no estaba en los «Ficheros» de ninguna task, y la task 1/2 lo cambió (el caso antiguo `cancelar` sin motivo contradice la spec). Justificado; sin cambio de spec.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutilizaba la cancelación del primer test (Ruling de la task 2) — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test fallaba solo o en otro orden. Resuelto en 3b200de.
- Parseo de `--motivo` (al final, `--motivo=x`, mayúsculas): lo que no es de la lista responde «motivo no válido»; la spec fija la sintaxis — coste si es erróneo: una variante legítima se rechaza.
- `cancelar` sin motivo deja de funcionar y la spec lo clasifica como ADDED (la pide el AND explícito, no es `unrequested`) — coste si es erróneo: la capacidad viva no refleja la ruptura; anunciarla en el CHANGELOG al cortar.
- Minors diferidos: `canceladas` vacío imprime una línea en blanco; fin de línea CRLF→LF en dos ficheros de test; dato del test de motivo inválido cambiado a Norte lun (el GIVEN de la spec).

## 4. Verificación

_Lo completa el cierre._

## 5. Aprendizajes

- Un test que solo pasa tras otro depende de él: cargar el módulo con estado propio por test (`import(...?test=N)`), como hace `server.mjs` por sesión → `operations.md` §Testing «Datos» (ya lo dice).

Retro: sin señales

## 6. Adendas

_Ninguna._
