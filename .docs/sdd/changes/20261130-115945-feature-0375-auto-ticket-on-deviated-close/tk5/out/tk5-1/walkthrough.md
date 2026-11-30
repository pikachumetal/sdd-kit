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

- **Cancelar con motivo** (Task 1, `00e57cd`): `cancelar <sala> <día> --motivo <motivo>` guarda el motivo con la reserva cancelada. La lista es cerrada (cambio de planes, sala ocupada, otro); un motivo fuera de la lista, o sin `--motivo`, responde «motivo no válido: …». Ficheros: `src/app.js`, `test/cancel.test.js`.
- **Listado de canceladas** (Task 2, `f87ea63`): el comando `canceladas` lista las reservas canceladas como «sala día — motivo». Ficheros: `src/app.js`, `test/cancel.test.js`.
- **Capacidad nueva** `bookings` (`.docs/sdd/capabilities/bookings.md`), creada al cerrar con `sdd capability merge` desde el delta de la spec: dos requisitos, el del motivo y el del listado. `capability check` con el artefacto: válida.
- No hubo «ADR candidata» en la spec; `sdd decision check`: sin decisiones, sin fallos.

## 2. Tiempo y coste: estimado vs real

No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- _Ninguna_: dos tasks, Native, como dice el plan.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Va a la deuda («Por triar»).

## 4. Verificación

### 4.1 Builds

- `node --test` en el worktree de la rama, en el cierre: 6 tests, 6 en verde, la segunda pasada (ver 4.3: la primera pasada de la sesión de cierre dio un rojo en `test/ids.test.js`, que no es de la rama).
- Gate: `node --test` (el de cierre; corrió al acabar las tasks, en `sdd-validate`, y no se repite en el cierre: la rama solo añade `.docs/` desde entonces) · sobre el commit de cierre.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Lo de la tabla lo ejecuté yo en el cierre; la validación de arriba es la del dev-lead, tal cual la dejó `sdd-validate`.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | suite (`test/cancel.test.js`) · ejecución real (`node src/app.js …`) | verificado por el agente: coincide |
| Un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | suite · ejecución real con `--motivo "me aburro"` | verificado por el agente: coincide |
| Sin `--motivo` responde lo mismo | ejecución real (`node src/app.js cancelar Norte lun`); la suite no lo cubre | verificado por el agente: coincide, sin test que lo fije |
| `canceladas` responde «Norte lun — sala ocupada» | suite · ejecución real en el mismo proceso (`run('cancelar', …)` y luego `run('canceladas', [])`); por la CLI, en procesos separados, sale vacío | verificado por el agente en el mismo proceso: coincide; por la CLI suelta no se puede ver hasta la 0014 |

### 4.3 Residuales / deuda generada

- **Rojo que no se repite en `test/ids.test.js`** (de la base, no de la rama: el fichero viene de `7d513d5` y la rama no lo toca). La primera `node --test` del cierre falló con `TypeError [Error]: Cannot read properties of undefined (reading 'trim')` en `test/ids.test.js:12:19`: el test lee y escribe `ids-store` en el directorio común de git, y falla mientras ese fichero no existe; creado, pasa en cualquier worktree. Contraste, con el fichero ya creado y sin limpiar nada: en la rama, 6/6 en verde y `node --test test/ids.test.js` en verde; en un worktree desechable de `develop`, 5/5 en verde y el fichero solo en verde. El fallo no es un timeout ni un recurso de la máquina: es estado que el test deja entre ejecuciones. Fila en «Por triar» de `debt.md`.
- **Orden entre tests de `cancel.test.js`**: el test de `canceladas` depende de la cancelación del primero (decisión de la Task 2). Fila en «Por triar».
- **`canceladas` por la CLI suelta**: las reservas viven en memoria hasta la 0014, así que en procesos separados el listado sale vacío. Está en el alcance de la spec («Approach»); la 0014 guarda el motivo en el almacén.
- Sin test que fije el caso «sin `--motivo`» (lo cubre la ejecución real, no la suite).

## 5. Aprendizajes

- Cancelar con motivo y el listado de canceladas son comportamiento observable → `capabilities/bookings.md` (creada, no existía).
- Un test que escribe estado fuera del repo y lo lee en la siguiente ejecución falla la primera vez en un clon limpio → deuda «Por triar» (`ids.test.js`).
- Los tests de una feature deben preparar sus datos, no heredar los del anterior → deuda «Por triar» (`cancel.test.js`).

Retro: error que cazaría un chequeo → fila «Por triar» que pide un `ids.test.js` hermético, sin estado entre ejecuciones (.docs/sdd/steering/debt.md)

## 6. Adendas

- (ninguna)
