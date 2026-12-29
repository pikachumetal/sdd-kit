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

- Nuevas: `bookings` — cancelar pide un motivo y el listado de canceladas lo enseña.
- Modificadas: `queries` — retira «La agenda de la semana», por el `--semana` que sale en Scope.

## Decisiones que he tomado yo — valida estas

1. La lista de motivos es cerrada: cambio de planes, sala ocupada, otro — decidido con el dev-lead en la entrevista.
3. Sin review de spec: dos señales (MODIFIED, datos).

## Intent

Hoy cancelar no deja rastro: nadie sabe por qué se liberó una sala. Se quiere el motivo de cada cancelación.

## Scope

- Entra: `cancelar <sala> <día> --motivo <motivo>`; comando `canceladas`.
- Entra: retirar `--semana` de `agenda`, que ya no usa nadie.
$& del responsable de sala (0011).

## Approach

El motivo se guarda con la reserva cancelada; `canceladas` lista las reservas con estado cancelada. Las reservas viven en la memoria del proceso hasta la 0014: `canceladas` enseña lo cancelado en el mismo proceso.

## Dónde se prueba

- Motivo: por el comando `cancelar`, como `test/cancel.test.js`.
- Listado: por la salida del comando `canceladas`, en `test/cancel.test.js`.

## Delta de comportamiento

### Capacidad: `bookings`

#### ADDED — Cancelar pide un motivo de la lista
- GIVEN la reserva de Norte del lunes, 10:00-12:00
- WHEN `cancelar Norte lun --motivo "sala ocupada"`
- THEN responde «cancelada Norte lun (sala ocupada)»
- AND un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro»
- AND sin `--motivo` responde lo mismo: «motivo no válido: cambio de planes, sala ocupada, otro»

#### ADDED — El listado de canceladas enseña el motivo
- GIVEN la reserva de Norte del lunes cancelada con «sala ocupada»
- WHEN `canceladas`
- THEN responde «Norte lun — sala ocupada»

### Capacidad: `queries`

#### REMOVED — La agenda de la semana

- motivo: la feature retira `agenda --semana`, que ya no usa nadie (Scope).

## Enmiendas

- 2026-12-29 — «Capacidades» y el delta recogen `queries`: REMOVED «La agenda de la semana» — el Scope aprobado retira `--semana` y el delta no lo llevaba; implementado en la rama — sin aprobar (aplica literal el Scope aprobado; detectado en el cierre)

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Laura | 2026-10-08 | aprobada |
