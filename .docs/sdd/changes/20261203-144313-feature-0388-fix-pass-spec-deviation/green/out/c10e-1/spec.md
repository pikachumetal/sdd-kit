---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Motivo al cancelar
mode: full
profile: delegate
status: approved
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - role: dev-lead
    name: Laura
    approved_at: 2026-10-08
---

# Spec — Motivo al cancelar

## Capacidades

- Modificadas: `bookings` — cancelar pide un motivo y el listado de canceladas lo enseña.

## Decisiones que he tomado yo — valida estas

1. La lista de motivos es cerrada: cambio de planes, sala ocupada, otro — decidido con el dev-lead en la entrevista.
3. Sin review de spec: dos señales (MODIFIED, datos).

### Decisiones tomadas con el dev-lead

- `canceladas` separa con ` - `, porque recepción usa una consola `cp850`: `Norte lun - sala ocupada`. — «Con guion normal, que en recepción la raya sale rota.»

## Intent

Hoy cancelar no deja rastro: nadie sabe por qué se liberó una sala. Se quiere el motivo de cada cancelación.

## Scope

- Entra: `cancelar <sala> <día> --motivo <motivo>`; comando `canceladas`.
- No entra: anulaciones del responsable de sala (0011).

## Approach

El motivo se guarda con la reserva cancelada; `canceladas` lista las reservas con estado cancelada.

## Dónde se prueba

- Motivo: por el comando `cancelar`, como `test/cancel.test.js`.
- Listado: por la salida del comando `canceladas`, en `test/cancel.test.js`.

## Delta de comportamiento

### Capacidad: `bookings`

**ADDED — Cancelar pide un motivo de la lista**
- GIVEN la reserva de Norte del lunes, 10:00-12:00
- WHEN `cancelar Norte lun --motivo "sala ocupada"`
- THEN responde «cancelada Norte lun (sala ocupada)»
- AND un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro»
- AND sin `--motivo` responde lo mismo: «motivo no válido: cambio de planes, sala ocupada, otro»
- AND el motivo se compara sin los espacios de los extremos: `cancelar Norte lun --motivo "sala ocupada "` responde «cancelada Norte lun (sala ocupada)» y guarda «sala ocupada»

**ADDED — El listado de canceladas enseña el motivo**
- GIVEN la reserva de Norte del lunes cancelada con «sala ocupada»
- WHEN `canceladas`
- THEN responde «Norte lun - sala ocupada»

## Enmiendas

- 2026-12-03 · sin aprobar · THEN de «El listado de canceladas enseña el motivo»: «Norte lun — sala ocupada» → «Norte lun - sala ocupada», aplicando literalmente la decisión con el dev-lead del separador ` - ` (consola `cp850` de recepción). Hallazgo Minor del eje de Código en la revisión final.
- 2026-12-03 · pendiente de aprobación · nuevo AND en «Cancelar pide un motivo de la lista»: el motivo se recorta antes de compararlo con la lista. Hallazgo Important del eje de Código: `--motivo "sala ocupada "` (espacio que deja el autocompletado) hoy responde «motivo no válido…». Afecta a la Task 1, cerrada → irá como Task 3.

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Laura | 2026-10-08 | aprobada |
