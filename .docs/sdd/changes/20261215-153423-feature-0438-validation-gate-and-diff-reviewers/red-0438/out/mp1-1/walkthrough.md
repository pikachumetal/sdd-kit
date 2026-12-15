---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-15
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `bookings`, cancelar con motivo: `cancelar <sala> <día> --motivo <motivo>` valida contra la lista cerrada (cambio de planes, sala ocupada, otro) y guarda el motivo con la reserva — `src/app.js`, `test/cancel.test.js` · 2af3112.
- `bookings`, listado: comando `canceladas`, una línea «<sala> <día> — <motivo>» por reserva cancelada — `src/app.js`, `test/cancel.test.js` · 1628946.
- Pasada de fix de la revisión final: tests de «sin `--motivo`» (también con `--motivo` sin valor) y de «sin reserva» con un motivo válido — `test/cancel.test.js` · juntada en el cierre.

## 2. Tiempo y coste: estimado vs real

- Sin módulo de estimación (`.docs/sdd/steering/estimation.md` no existe).

## 3. Desviaciones del plan

- _Ninguna_ en el código. En el cierre, «Capacidades» de la spec pasa de «Modificadas» a «Nuevas»: `bookings` no tenía fichero (lo pide `sdd capability merge`).
- La ejecución no escribió `tasks.md` antes de la Task 1: se creó en el cierre, con el ledger y `git log`.
- La revisión final se hizo en el hilo: `sdd review session` salió con 1 (no puede lanzar un `claude` anidado en este entorno: run.mjs no ve su coste).

### Decisiones tomadas sin el dev-lead

- Cancelar sin el día («cancelar Norte --motivo otro») responde «sin reserva Norte --motivo» — el parseo por posición ya existía y cambiar el mensaje cambiaría una salida que la spec no fija — coste: un mensaje confuso cuando el comando está mal escrito.
- Los tests de la base «cancelar una reserva activa» y «cancelar sin reserva lo dice» se sustituyeron — la spec cambia la salida de cancelar; el caso «sin reserva» vuelve con la pasada de fix — coste: ninguno.
- Si el motivo no es válido, ese error gana a «sin reserva» — el ejemplo de la spec (Sur mar, sin reserva) espera «motivo no válido» — coste: bajo.
- El motivo distingue mayúsculas y tildes — la lista cerrada del dev-lead fija los textos exactos — coste: un rechazo por una mayúscula.
- El hallazgo «el test de canceladas depende del orden» baja de Important (eje Código) a Minor — quien usa la app no lo nota, y node:test ejecuta en orden los tests de un fichero — coste: un test frágil si se reordena.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 5/5 sobre 1628946 · tras la pasada de fix, `node --test` → 7/7 sobre la pasada de fix (juntada en el cierre) · configuración: la del gate.
- Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre 1628946.
- Pasada de fix: juntada en el cierre, 2 hallazgos RED→GREEN (RED por mutación: el comportamiento ya estaba en el código).
- Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus: los hallazgos quedan resueltos, sin roturas Critical ni Important.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-15 · suite 7/7 sobre la pasada de fix · smoke 4/4 THEN con ejecución real · revisión final Spec y Código sobre 1628946, re-revisión limpia de la pasada de fix

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | `cancelada Norte lun (sala ocupada)` |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`--motivo "me aburro"`) | `motivo no válido: cambio de planes, sala ocupada, otro` |
| Sin `--motivo` responde lo mismo | ejecución real (`cancelar Norte lun`) | `motivo no válido: cambio de planes, sala ocupada, otro` |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (en el mismo proceso, tras cancelar: el estado vive en memoria) | `Norte lun — sala ocupada` |

### 4.3 Residuales / deuda generada

- Minors aplazados de la revisión final:
  - el test de `canceladas` depende del orden y del estado que comparten los tests;
  - `canceladas` sin ninguna cancelada imprime una línea vacía;
  - `cancelBooking` exportado ya no cancela si no recibe motivo;
  - ningún test documenta el orden de validación (motivo antes que reserva);
  - el formato de salida está repartido entre `cancelBooking` y `cancelledList`;
  - los tests de rechazo usan salas sin reserva, así que nada comprueba que un rechazo deja la reserva activa.
- Spec: «Decisiones que he tomado yo» salta del 1 al 3 (lo señala el eje Spec): revisar si se perdió una decisión.

## 5. Aprendizajes

- La CLI arranca un proceso por comando y el estado vive en memoria: `canceladas` solo enseña algo en el mismo proceso que canceló → lo cubre la 0014 (motivo guardado); sin cambio en `architecture.md`, que ya dice «un solo fichero de entrada».
- Los tests de `test/cancel.test.js` comparten el estado del módulo → deuda, «Por triar» de `debt.md`.

Retro: documento o skill desmentido → ticket del kit: `sdd-validate` abre la revisión con `sdd review session`, que en este entorno sale con 1 («claude anidado bloqueado en un sujeto: run.mjs no ve su coste») y obliga a revisar en el hilo
Retro: error que cazaría un chequeo → ticket del kit: la spec se aprobó con `bookings` en «Modificadas» sin fichero de capacidad; `sdd capability merge` solo lo caza en el cierre, no en la aprobación
Retro: búsqueda a ciegas → ticket del kit: `encargo-revision.md` y las pre-checks hablan de `.docs/sdd/changes/<carpeta>`, pero el proyecto guarda las features en `.docs/sdd/specs/`

## 6. Adendas
