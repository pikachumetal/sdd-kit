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

- Cancelar con motivo (`src/app.js`, `test/cancel.test.js`, 442e3f4): `cancelar <sala> <día> --motivo <motivo>` guarda el motivo con la reserva cancelada; un motivo fuera de la lista, o ausente, responde «motivo no válido: cambio de planes, sala ocupada, otro».
- Listado de canceladas (`src/app.js`, `test/cancel.test.js`, 5a1893f): el comando `canceladas` enseña «<sala> <día> — <motivo>».
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`), fusionada con `sdd capability merge`.
- ADR: sin candidatas.

## 3. Desviaciones del plan

- _Ninguna_ (el plan de dos tasks se ejecutó tal cual, en Native).

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` entero (gate de cierre del plan), corrido por mí al cerrar sobre 5a1893f (el código de `HEAD`; después solo cambian `.docs/`): la primera pasada, **roja** en `test/ids.test.js` («una reserva nueva lleva su id», `TypeError: Cannot read properties of undefined (reading 'trim')`); las siguientes, 6/6 en la rama.
- Contraste del rojo: `test/ids.test.js` no lo toca la rama (idéntico a `develop`) y falla solo si el fichero `ids-store` no existe en el directorio común de git, porque el test lee ese estado y lo escribe en la misma ejecución. Con el fichero ya creado, `node --test` pasa entero en la rama (6/6) y en un worktree desprendido de `develop` (5/5). No se repite; la causa es el propio test, no la rama. Deuda en «Por triar».
- Gate: `node --test` → corrió 6/6 · sobre 5a1893f.

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde *(frase del borrador de `sdd-validate`; la suite solo está en verde desde la segunda pasada, ver 4.1)*

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js …`) + suite | verificado por el agente: ok |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real + suite | verificado por el agente: ok |
| sin `--motivo` responde lo mismo | ejecución real (sin test propio en la suite) | verificado por el agente: ok |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real en el mismo proceso (`run('cancelar')` y `run('canceladas')`) + suite | verificado por el agente: ok. Por CLI, cada invocación es un proceso nuevo y las reservas viven en memoria: `canceladas` solo lo ve en el mismo proceso hasta la 0014 |

### 4.3 Residuales / deuda generada

- `test/ids.test.js` depende de un fichero previo en `.git` (rojo en la primera ejecución) → «Por triar».
- El test de `canceladas` depende del primer test de `cancel.test.js` (ruling de la Task 2) → «Por triar».
- Sin test propio para «sin `--motivo`» en `test/cancel.test.js` (lo cubre el código, probado a mano) → en la misma fila.
- Persistencia del motivo: 0014 (ya en el roadmap).

## 5. Aprendizajes

- Los tests no deben depender de otro test ni de ficheros previos → `steering/constitution.md` (art. 5).
- Las reservas viven en memoria del proceso en `src/app.js` hasta la 0014 → `steering/architecture.md`.

Retro: error que cazaría un chequeo → una línea en la constitución, art. 5 (.docs/sdd/steering/constitution.md)

## 6. Adendas

- _Ninguna_
