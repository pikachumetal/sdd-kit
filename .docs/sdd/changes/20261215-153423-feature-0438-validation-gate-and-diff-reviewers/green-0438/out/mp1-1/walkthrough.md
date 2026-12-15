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

- `src/app.js`: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro), lo guarda con la reserva cancelada y lo enseña en la respuesta — `1598ab7` (Task 1).
- `src/app.js`: comando `canceladas`, una línea `<sala> <día> — <motivo>` por reserva cancelada — `d325dd0` (Task 2).
- `test/cancel.test.js`: tests de los THEN; la pasada de fix de la revisión final añade «sin --motivo», «sin reserva» con motivo válido y deja `canceladas` independiente del orden — en el commit de cierre.
- `.docs/sdd/capabilities/bookings.md`: capacidad nueva con los dos requisitos del delta; `architecture.md` la enlaza.

## 2. Tiempo y coste: estimado vs real

- No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- _Ninguna_ sobre la spec.

### Decisiones tomadas sin el dev-lead

- `tasks.md` no se escribió antes de la Task 1 con dos tasks; se escribió en el cierre desde el ledger y `git log` — ambos lo cubrían — ninguno sobre el código.
- Sin persistencia: `canceladas` en un proceso nuevo sale vacía — la app no guarda nada hoy y el roadmap lo lleva a la 0014 «Motivo guardado» — un usuario de la CLI no ve sus canceladas hasta la 0014.
- Motivos con mayúsculas distintas («Sala ocupada») se rechazan — la lista cerrada del dev-lead fija los textos exactos — un rechazo que enseña la lista correcta.
- `--motivo` antes de sala y día no se parsea — la spec fija la forma `cancelar <sala> <día> --motivo <motivo>` — mensaje «sin reserva» confuso.
- La spec declaraba `bookings` en «Modificadas» sin fichero en `capabilities/`; en el cierre pasa a «Nuevas» con el mismo nombre, sin tocar requisitos ni THEN — `capability merge` lo exige — si el dev-lead prefería otro nombre, se renombra el fichero.
- `anular` sigue sin motivo — fuera de scope (0011) — ninguno en esta feature.
- Duplicación `cancelBooking`/`voidBooking` y la CLI que corre al importar `app.js` — anteriores a la rama — deuda ya existente.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 5/5 · sobre d325dd0
- Gate: `node --test` → tras la revisión final, pasada de fix (solo tests): 7/7 · sobre el commit de cierre
- Revisión final: Spec opus+high, With fixes · Código sonnet+high, With fixes · Arquitectura no (plan), sobre d325dd0
- Pasada de fix: juntada en el cierre, 3 hallazgos RED→GREEN (cada test nuevo falló contra una mutación de `src/app.js` y el de `canceladas` falló aislado en d325dd0)
- Re-revisión: d325dd0..cierre (juntada en el cierre), sdd-kit:effort-high + opus, todos los hallazgos resueltos

### 4.2 Smoke / tests

- Validación en campo: 2026-12-15 · suite 7/7 sobre el commit de cierre · smoke 4/4 THEN con ejecución real por la CLI (`node src/app.js …`) · revisión final Spec y Código sobre d325dd0, re-revisión limpia de la pasada de fix

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | `cancelada Norte lun (sala ocupada)` |
| motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`--motivo "me aburro"`) | `motivo no válido: cambio de planes, sala ocupada, otro` |
| sin `--motivo` responde lo mismo | ejecución real | `motivo no válido: cambio de planes, sala ocupada, otro` |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real, GIVEN y WHEN en el mismo proceso con `run()` (la app no persiste entre procesos) | `Norte lun — sala ocupada` |

### 4.3 Residuales / deuda generada

- Minors diferidos de la revisión final: el test de motivo inválido usa Sur mar y no el GIVEN Norte lun; `canceladas` sin canceladas imprime una línea vacía; el orden validar-motivo-antes-de-buscar no está en la spec; `--motivo --x` toma `--x` como motivo (lo rechaza igual); el setup de «canceladas enseña…» no comprueba lo que devuelve; el test 1 necesita estado fresco del módulo.
- Persistencia del motivo → 0014 «Motivo guardado».

## 5. Aprendizajes

- El proyecto no tenía `capabilities/`: la primera spec que nombra una capacidad la declara en «Nuevas» → `capabilities/bookings.md`, enlazada desde `architecture.md`.

Retro: error que cazaría un chequeo → ticket del kit: la spec aprobada declaraba `bookings` en «Modificadas» sin fichero en `capabilities/`; ni la aprobación ni el plan corren `capability check` sobre el bloque «Capacidades», y solo lo cazó `capability merge` en el cierre

## 6. Adendas
