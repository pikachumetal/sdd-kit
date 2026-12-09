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

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada — `src/app.js`, ef4b701.
- Comando `canceladas`: lista `<sala> <día> — <motivo>` de las reservas canceladas — `src/app.js`, 340a497.
- Pasada de fix de la revisión final: tests de «sin `--motivo`» y «sin reserva» — `test/cancel.test.js`, en el commit de cierre.

## 3. Desviaciones del plan

- _Ninguna_ en el código. `tasks.md` no se escribió antes de la Task 1; se creó en la pasada de fix, juntada en el cierre.

### Decisiones tomadas sin el dev-lead

- La revisión final la lanzó el hilo: la sesión de revisión salió con 1 («claude anidado bloqueado en un sujeto») — mismos ejes y modelos — ninguno.
- `canceladas` por la CLI real sale vacío: el estado vive en memoria y cada orden es un proceso; guardar el motivo es la 0014 — no se arregla aquí — quien lo pruebe por terminal ve el listado vacío hasta la 0014.
- La spec declaraba `bookings` en «Modificadas» sin fichero en `capabilities/`: `sdd capability merge` lo rechazó y en el cierre pasó a «Nuevas», que cuadra con su delta ADDED; la errata de numeración de las decisiones (1→3) se queda — sin cambio de comportamiento ni de THEN — ninguno.
- El test nuevo de «sin `--motivo`» depende de ir antes del que cancela Norte lun — `node:test` ejecuta en orden — un test reordenado falla en falso.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 7/7 · 0,4 s · sobre el árbol del commit de cierre (mismo código y tests)
- Revisión final: Spec opus+high, With fixes · Código sonnet+high, With fixes · Arquitectura no (plan), sobre 340a497. Pasada de fix juntada en el cierre, 2 hallazgos RED→GREEN (por mutación). Re-revisión juntada en el cierre, opus+high, todos resueltos.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-09 · suite 7/7 sobre el árbol del commit de cierre · smoke 3/4 THEN con ejecución real, 1 por suite (`canceladas`, no probado por la CLI: sin persistencia hasta la 0014) · revisión final Spec y Código sobre 340a497, re-revisión limpia

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | «cancelada Norte lun (sala ocupada)» |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real | `--motivo "me aburro"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | suite (ejecución real: no probado) | test «canceladas enseña sala, día y motivo» en verde; por la CLI, línea vacía: el estado no persiste entre procesos (0014) |

### 4.3 Residuales / deuda generada

- Minors diferidos de la revisión final:
  - el test del motivo inválido usa Sur mar y no el GIVEN Norte lun;
  - los tests de `cancel.test.js` dependen del orden por el estado compartido;
  - `canceladas` sin canceladas imprime una línea vacía;
  - `reasonOf` sin test para `--motivo` sin valor, y `cancelar --motivo otro Norte lun` lee `--motivo` como sala;
  - `cancelledList` filtra y formatea en una línea.
- `canceladas` solo es útil por la CLI con la 0014 (motivo guardado).

## 5. Aprendizajes

- Sin aprendizajes que vuelquen a docs vivos: la capacidad `bookings` nace en `capabilities/bookings.md` con el delta; la falta de persistencia ya es la 0014 y los minors, filas de deuda.

Retro: documento o skill desmentido → ticket del kit: `sdd review session` sale con 1 («claude anidado bloqueado en un sujeto: run.mjs no ve su coste») y la revisión final tuvo que ir en el hilo
Retro: error que cazaría un chequeo → ticket del kit: la aprobación de la spec dejó pasar «Modificadas: `bookings`» sin fichero en `capabilities/`; solo lo cazó `sdd capability merge` en el cierre
Retro: error que cazaría un chequeo → ticket del kit: las tasks se cerraron sin `tasks.md` y con un AND («sin `--motivo`») sin test y un test previo borrado; `sdd task done` no lo detectó y lo cazó la revisión final

## 6. Adendas
