---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-11-30
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- **Cancelar con motivo** (`ef31117`, `src/app.js`, `test/cancel.test.js`): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro), lo guarda con la reserva cancelada y responde «cancelada Norte lun (sala ocupada)». Un motivo fuera de la lista, o sin `--motivo`, responde «motivo no válido: cambio de planes, sala ocupada, otro».
- **Listado de canceladas** (`4e1c9c0`, `src/app.js`, `test/cancel.test.js`): el comando `canceladas` lista las reservas canceladas como «Norte lun — sala ocupada».
- **Capacidad** `bookings` (nueva): `.docs/sdd/capabilities/bookings.md`, con los dos requisitos de la spec fusionados con `sdd capability merge`.
- Sin «ADR candidata» en la spec.

## 3. Desviaciones del plan

- _Ninguna_ en tasks ni en ficheros: las dos tasks del plan, en Native y en el orden previsto.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` sobre el árbol del cierre (código idéntico al de `4e1c9c0`: lo posterior son commits de documentación): **6/6 en verde** en la rama. En el contraste de la base (`develop`, worktree desprendido) la suite entera da 5/5.
- La primera pasada de esta sesión salió **roja** por `test/ids.test.js` («una reserva nueva lleva su id»): ese test es de la base (`550cd2a`, el merge-base), la rama no lo toca, y falla cuando aún no existe el fichero `ids-store` del directorio común de git, que él mismo escribe en esa primera pasada. Las dos pasadas siguientes, en la rama y en la base, en verde: «No se repite», con su fila en «Por triar» de `debt.md`.
- Gate: `node --test` → suite: corrió 6/6 · sobre el commit de cierre

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde · verificado por el agente en el cierre: suite 6/6 (ver 4.1), los 4 THEN con ejecución real por `node src/app.js …`, revisión final de Spec y Código limpia sobre `4e1c9c0` (sin commits de código después)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | suite (`test/cancel.test.js`) · ejecución real | «cancelada Norte lun (sala ocupada)» |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | suite · ejecución real con `--motivo "me aburro"` | la respuesta literal |
| sin `--motivo` responde lo mismo | ejecución real (ningún test lo cubre) | la respuesta literal |
| `canceladas` responde «Norte lun — sala ocupada» | suite · ejecución real en un mismo proceso tras cancelar | «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- `canceladas` solo enseña lo cancelado en el mismo proceso: las reservas viven en memoria hasta la 0014 (límite de la spec, ya con fila en el roadmap).
- Tres deudas nuevas en «Por triar» de `debt.md`: el test de `canceladas` acoplado al primero, el test de ids de la base que depende de un fichero que él mismo escribe, y la rama con ningún test de `cancelar` sin `--motivo`.

## 5. Aprendizajes

- Ningún aprendizaje estructural ni de convención: la feature no cambia la arquitectura ni las herramientas. El comportamiento nuevo vive en `capabilities/bookings.md`.

Retro: sin señales
