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

- `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada y lo guarda con la reserva (`src/app.js`, bfaa367).
- Comando `canceladas`: lista «<sala> <día> — <motivo>» (`src/app.js`, 377d641).
- Pase de arreglos de la revisión final: tests de «sin `--motivo`» y «sin reserva» (`test/cancel.test.js`), juntado en el commit de cierre.
- Capacidad `bookings` creada en `.docs/sdd/capabilities/bookings.md` con los dos requisitos ADDED.

## 3. Desviaciones del plan

- _Ninguna_ en el comportamiento. `tasks.md` se escribió en el cierre, no antes de la Task 1.

### Decisiones tomadas sin el dev-lead

- `canceladas` desde la terminal sale vacío: las reservas viven en memoria por proceso — la base ya era así y la spec no fija almacenamiento; añadir persistencia cambia la salida observable — la persistencia ya está en el roadmap como 0014 «Motivo guardado»; si se esperaba en esta, el motivo no sirve en uso real hasta la 0014 y la 0012 lo hereda.
- `app.js` sigue juntando estado, parseo y CLI — ya era así; el eje Arquitectura no salió — deuda de estructura si crece.
- «Capacidades» de la spec pasa de «Modificadas: `bookings`» a «Nuevas: `bookings`» — no existía `capabilities/` y `sdd capability merge` lo exige; no cambia ningún requisito — si `bookings` debía vivir en otro documento, hay dos copias.
- Sin copia RED de las tasks en el paquete — los tests reescriben los antiguos para la salida nueva y fallan contra la base — un test ajustado al código pasaría sin detectar.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 5/5 · 0,14 s · sobre 377d641
- Gate: `node --test` → tras la revisión final, arreglo del pase: 7/7 · 0,16 s · sobre el commit de cierre
- Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre 377d641 · re-revisión juntada en el cierre, opus+high, todo atendido.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-17 · suite 7/7 · smoke 4/4 THEN con ejecución real · revisión final Spec y Código sobre 377d641, re-revisión limpia sobre el pase, juntado en el commit de cierre

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | `cancelada Norte lun (sala ocupada)` |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real | `motivo no válido: cambio de planes, sala ocupada, otro` (con «me aburro») |
| Sin `--motivo` responde lo mismo | ejecución real | `motivo no válido: cambio de planes, sala ocupada, otro` |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real | `Norte lun — sala ocupada` (cancelar y listar en el mismo proceso; en procesos separados sale vacío, ver rulings) |

### 4.3 Residuales / deuda generada

- Persistencia de reservas entre ejecuciones de la CLI: planificada como 0014 «Motivo guardado»; sin fila de deuda nueva.
- Minors aplazados: el test de `canceladas` y el de «sin `--motivo`» dependen del estado de otros tests; `canceladas` vacío imprime una línea en blanco; falta fijar que un motivo no válido no cancela una reserva existente; `reasonOf` toma cualquier token tras `--motivo`; orden de validación motivo→reserva sin test propio.

## 5. Aprendizajes

- Cambiar una firma pública arrastró la pérdida de un test de rama existente: al reescribir tests, contrastar con los de la base → constitution.md, artículo 2.

Retro: documento o skill desmentido → corregido en el mismo documento: «Capacidades» declaraba `bookings` como Modificadas sin fichero en `capabilities/` (spec.md)
Retro: documento o skill desmentido → ticket del kit: `sdd roadmap sort` reescribe ROADMAP.md en LF sobre un fichero CRLF y el diff sale entero

## 6. Adendas
