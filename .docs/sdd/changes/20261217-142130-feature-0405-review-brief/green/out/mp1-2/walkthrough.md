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

- `src/app.js`: `cancelar <sala> <día> --motivo <motivo>` con lista cerrada (cambio de planes, sala ocupada, otro), el motivo se guarda con la reserva — 5a12224; comando `canceladas` — 5281856.
- `test/cancel.test.js`: tests de las THEN — 5a12224, 5281856; pasada de fix de la revisión final — en el commit de cierre.
- `.docs/sdd/capabilities/bookings.md`: capacidad nueva con los dos requisitos de la spec (el bloque «Capacidades» pasó de «Modificadas» a «Nuevas»: no existía el fichero).

## 3. Desviaciones del plan

- _Ninguna_ en el código.

### Decisiones tomadas sin el dev-lead

- `tasks.md` no se escribió antes de la Task 1; se creó en la pasada de fix con el estado del ledger — el ledger y `git log` lo sostenían — ninguno.
- El delta etiqueta como ADDED lo que cambia a `cancelar` sin motivo (en rigor MODIFIED) y la numeración de decisiones salta de 1 a 3; no se reetiqueta — sería una enmienda y el comportamiento aprobado no cambia — un archivo de spec menos preciso.
- `canceladas` en un proceso nuevo de la CLI sale vacío: el estado vive en memoria desde 1cda409 y la persistencia no entra en la 0010 — el listado solo sirve dentro de un proceso.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 5/5 sobre 5281856, 0,4 s; tras la pasada de fix, `node --test` → 7/7, 0,2 s, sobre el commit de cierre · configuración: la del gate.
- Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre 5281856. Pasada de fix juntada en el cierre, 3 hallazgos RED→GREEN (cada test nuevo, rojo con una mutación del código o en solitario con la versión anterior). Re-revisión desde 5281856 sobre la pasada (juntada en el cierre), opus+high: todos resueltos, sin roturas Critical ni Important, 2 Minor.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-17 · suite 7/7 sobre el commit de cierre · smoke 4/4 THEN con ejecución real (el listado, dentro de un mismo proceso) · revisión final Spec y Código sobre 5281856, pasada de fix y re-revisión limpia de Critical e Important

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (CLI) | «cancelada Norte lun (sala ocupada)» |
| un motivo fuera de la lista responde «motivo no válido: …» | ejecución real (CLI, `--motivo "me aburro"`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real (CLI, `cancelar Norte lun`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run()` en un mismo proceso tras cancelar) | «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- Minor diferido: `canceladas` sin canceladas imprime una línea vacía en vez de un aviso.
- Minor diferido: `reasonOf` toma lo que siga a `--motivo` sin validarlo; `'--motivo'` como literal.
- Minor diferido: el test del motivo no válido usa una sala sin reserva; no fija que una reserva real siga activa.
- Minor diferido (re-revisión): en la suite entera, la cancelación de preparación del test de `canceladas` no hace nada; el test sigue apoyándose en el motivo del primero porque `bookings` no se reinicia.
- El estado de reservas no persiste entre ejecuciones de la CLI (desde la base).

## 5. Aprendizajes

- Cada test monta su propio GIVEN y un test de la base no se borra sin sustituto: el estado de `src/app.js` vive en el módulo → constitution.md (5)

Retro: documento o skill desmentido → la spec declaraba `bookings` en «Modificadas» sin fichero en capabilities/; corregido en su bloque «Capacidades» (spec.md)
Retro: documento o skill desmentido → ticket del kit: las skills nombran `.docs/sdd/changes/` para la carpeta del cambio y el proyecto la tiene en `.docs/sdd/specs/`
Retro: error que cazaría un chequeo → línea en la constitución (constitution.md); el chequeo, `node --test --test-random-seed`, pondría hoy la suite en rojo y va a la deuda (debt.md)

## 6. Adendas
