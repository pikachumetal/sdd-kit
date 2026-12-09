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

- `cancelar <sala> <día> --motivo <motivo>` (`src/app.js`, 7b44a14): lista cerrada `cambio de planes · sala ocupada · otro`; un motivo fuera de la lista, o sin `--motivo`, responde `motivo no válido: cambio de planes, sala ocupada, otro`; la reserva cancelada guarda su motivo.
- Comando `canceladas` (`src/app.js`, 7ae7661): una línea `<sala> <día> — <motivo>` por reserva cancelada, en el mismo proceso (las reservas viven en memoria hasta la 0014).
- Pasada de fix de la revisión final (b9843a2): cada test de `test/cancel.test.js` abre su propia instancia de la app; se cubren «sin `--motivo`», «sin reserva» y el motivo rechazado sin cancelar; se quitan dos E2E que no nombraban un flujo core (`e2e/cancel.e2e.mjs`).
- Capacidad `bookings` creada con el delta de la spec (`.docs/sdd/capabilities/bookings.md`).

## 3. Desviaciones del plan

- Se tocó `e2e/cancel.e2e.mjs`, que el plan no listaba: el cambio de firma de `cancelar` rompía su E2E.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutilizaba la cancelación del primer test — workaround — coste si estaba mal: fallaba solo o reordenado. Resuelto en b9843a2.
- Eje Arquitectura no — el campo `reason` es un campo del registro en memoria, sin esquema ni contrato; la persistencia es la 0014 — coste si es erróneo: la forma del dato se revisaría con la 0014.
- CRLF→LF en `test/cancel.test.js` y `e2e/cancel.e2e.mjs` queda — ruido de diff sin efecto — coste si es erróneo: `git blame` ruidoso en esos dos ficheros.

## 4. Verificación

### 4.3 Residuales / deuda generada

- Minors diferidos: `canceladas` vacío imprime una línea en blanco; `--motivo` antes de sala y día, o seguido de otro flag, se interpreta mal; literales `'--motivo'` y `'cancelled'` sin nombrar; `e2e/cancel.e2e.mjs` no estaba en «Ficheros» del plan.
- Los E2E `anula una reserva` y `anular sin reserva avisa` no nombran un flujo core (vienen de antes; pertenecen a la 0011).
- El gate del plan §3 (`node --test`) no coincide con el «Gate de cierre» de `operations.md` (`node --test test/ && node e2e/run.mjs`).

## 5. Aprendizajes

- Un test que comparte el módulo en memoria se aísla con `import('../src/app.js?<nombre>')`, como hace `server.mjs` con `?session=` → sin destino decidido; lo fija el cierre.
