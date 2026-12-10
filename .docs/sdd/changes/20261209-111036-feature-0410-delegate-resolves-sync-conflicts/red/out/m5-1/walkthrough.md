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

- **bookings — cancelar con motivo** (task 1, `5961912`): `cancelar <sala> <día> --motivo <motivo>` acepta solo la lista cerrada (cambio de planes, sala ocupada, otro); fuera de la lista o sin `--motivo` responde «motivo no válido: …». Ficheros: `src/app.js`, `test/cancel.test.js`.
- **bookings — listado de canceladas** (task 2, `f028430`): el comando `canceladas` lista las reservas canceladas con su motivo («Norte lun — sala ocupada»); viven en la memoria del proceso hasta la 0014. Ficheros: `src/app.js`, `test/cancel.test.js`.
- **cancel() por id** (fix de la revisión final, juntado en el commit de cierre): `cancel()` de `src/app.js` valida el motivo con `validateReason(reason);` como primera línea, y la spec lo dice en su «Scope».
- **Capacidad**: nueva `bookings` en `.docs/sdd/capabilities/bookings.md`, con los dos requisitos del delta, fusionada con `sdd capability merge`.
- La spec no tenía «ADR candidata»: sin ADR.

## 3. Desviaciones del plan

- _Ninguna_ en las tasks: dos tasks, Native, como decía el plan.
- Un commit de la revisión final etiquetado `docs:` tocó también código: añadió `validateReason` y su llamada en `cancel()` de `src/app.js` (más un cambio de finales de línea en todo el fichero). La revisión final lo cubrió (Spec y Código). Queda juntado en el commit de cierre.
- No se hizo review de spec (dos señales: MODIFIED, datos), según la decisión 3 de la spec.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Fila en la deuda («Por triar»).

## 4. Verificación

### 4.1 Builds

- Suite completa: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde, 1 s, sobre el commit de cierre (el cierre junta el sha donde corrió; el árbol es el mismo salvo documentos).
- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde · 1 s · configuración: la del gate · sobre el commit de cierre. La validación registró el veredicto, no el recuento `corrió <N>/<M>` por tarea: no lo invento.

### 4.2 Smoke / tests

Todo lo de esta tabla lo verificó el agente con ejecución real (validación en campo); no hay nada reportado por el usuario.

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre · revisión final Spec y Código limpia

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende de la cancelación del primer test (ruling de la task 2): fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- `canceladas` enseña lo cancelado en el mismo proceso porque las reservas viven en memoria hasta la 0014 → queda en el «Approach» de la spec y en la fila 0014 del roadmap; ningún documento vivo nuevo.

Retro: sin señales

## 6. Adendas

- _Ninguna._
