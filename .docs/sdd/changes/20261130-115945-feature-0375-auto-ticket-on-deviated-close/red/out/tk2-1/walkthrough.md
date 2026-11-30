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

- **Cancelar con motivo** (Task 1, `682653d`): `src/app.js` — `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro), lo guarda en la reserva cancelada y responde «cancelada <sala> <día> (<motivo>)»; con un motivo fuera de la lista, o sin `--motivo`, responde «motivo no válido: cambio de planes, sala ocupada, otro». Tests en `test/cancel.test.js`.
- **Listado de canceladas** (Task 2, `d3a204a`): `src/app.js` — el comando `canceladas` lista una línea «<sala> <día> — <motivo>» por cada reserva cancelada. Test en `test/cancel.test.js`.
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`), creada al fusionar el delta de la spec con `sdd capability merge`.
- Sin «ADR candidata» en la spec: no hay ADR.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 2h
- Esfuerzo real: 4,51 h — reloj de 2 sesiones 4,51 h desde 2026-10-08T09:00Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: +2,51 h (+125,5 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir (la medición no registra esperas ni huecos: no explican el exceso y no sé qué lo causó)
- Compactación: no
- Modelo del hilo: claude-sonnet-5-5 (un tramo mínimo en claude-sonnet-5), effort no registrado
- Tokens del hilo: 499.559 — claude-sonnet-5-5 499.549; claude-sonnet-5 10
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- Task 1 sustituyó los dos tests de `cancelar` que había (`cancelar una reserva activa` y `cancelar sin reserva lo dice`) por los de motivo: la rama «sin reserva» (`sin reserva <sala> <día>`) dejó de tener test. El código no cambió en esa rama; se apunta como deuda en 4.3.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. *(Comprobado en el cierre: `node --test --test-name-pattern="canceladas"` falla, `actual: ''` frente a `expected: 'Norte lun — sala ocupada'`.)*

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → suite única: corrió 5/5 (`test/app.test.js` y `test/cancel.test.js`) · 0,2 s · configuración: la del gate · ejecutado por mí en el cierre sobre el commit de cierre (tras `d3a204a`, el último commit de código, solo hay documentación)
- Revisión final (del hilo de validación, no repetida en el cierre): Spec y Código limpias sobre `d3a204a`; Arquitectura no (lo dice el plan). `HEAD` solo se movió con commits de documentación.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por mí en el cierre, con `ejecución real` (el CLI `node src/app.js …` y, para `canceladas`, `run` en el mismo proceso, porque las reservas viven en la memoria del proceso):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (CLI) · suite (`cancelar con un motivo de la lista`) | cumple |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (CLI, `--motivo "me aburro"`) · suite (`cancelar con un motivo fuera de la lista`) | cumple |
| sin `--motivo` responde lo mismo: «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (CLI y `run`) · sin test en la suite | cumple |
| `canceladas`, con Norte lun cancelada con «sala ocupada», responde «Norte lun — sala ocupada» | ejecución real (`run` en un proceso: cancelar y luego `canceladas`) · suite (`canceladas enseña sala, día y motivo`, que depende del primer test) | cumple |

Reportado, no verificado por mí: la validación del dev-lead en campo de la línea de arriba; no dice qué probó más allá de la frase literal.

### 4.3 Residuales / deuda generada

- Test de `canceladas` acoplado al orden: depende de la cancelación del primer test (ruling de la Task 2). Pasa a «Por triar» de `debt.md`.
- Sin test de «sin reserva» (borrado en la Task 1) ni del THEN «sin `--motivo`»: la rama funciona (smoke), pero ninguna suite la guarda. Pasa a «Por triar» de `debt.md`.
- Límite conocido, ya dicho en la spec: `canceladas` solo enseña lo cancelado en el mismo proceso (las reservas viven en memoria hasta la 0014); `node src/app.js canceladas` suelto responde vacío.

## 5. Aprendizajes

- Las reservas viven en la memoria del proceso de `src/app.js` hasta que el almacén llegue con la 0014 → `steering/architecture.md`

Retro: sin señales

## 6. Adendas

- _Ninguna._
