---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Motivo al cancelar
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - role: dev-lead
    name: Laura
    approved_at: null
---

# Spec — Motivo al cancelar

🦆 Al cancelar la reserva de Norte del lunes eliges un motivo de una lista, por ejemplo «sala ocupada», y sin un motivo válido la reserva sigue en pie. Un listado nuevo enseña cada cancelación con su sala, su día, su motivo y quién la hizo: «Norte lun — sala ocupada — Ana». Hoy la herramienta olvida todo al terminar cada orden, así que ese listado saldría siempre vacío. Por eso las reservas pasan a guardarse en tu ordenador. El nombre de quien cancela es el del usuario con el que has entrado en el ordenador.

Validación: dev-lead — cambia lo que se escribe y se lee en la terminal.

## Capacidades

- Nuevas: `bookings` — cancelar con motivo, listado de canceladas y reservas que se conservan entre comandos.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: sin review, por petición del dev-lead (la rúbrica daba dos revisores) — señales: capacidad nueva (`bookings`), datos (fichero de reservas) · tamaño: ~70 líneas en 4 ficheros
- Dominio (opus): si `canceladas` debe callar las anuladas y si el nombre del usuario del ordenador vale como «quién» (señal: capacidad nueva)
- Técnica (sonnet): qué pasa si `salas-datos.json` está corrupto o no se puede escribir (señal: datos)
- Mínimo razonable: solo técnica — deja sin cubrir si las anuladas deben verse en el listado
```

1. Las reservas se guardan entre comandos en `salas-datos.json`, en la carpeta personal; `SALAS_DATOS` cambia la ruta y los tests la usan. Sin fichero, se parte de la reserva de ejemplo de hoy — hoy viven en memoria y `canceladas` saldría siempre vacío. Amplía el alcance.
2. El listado enseña sala, día, motivo y quién canceló — la spec atribuía a la petición «saber quién y por qué»; la fila 0010 del roadmap solo pide el motivo.
3. «Quién» es el usuario de la sesión del sistema operativo — ni la reserva ni el comando llevan hoy un nombre.
4. `cancelar` sin `--motivo` se rechaza con el mismo texto que un motivo fuera de la lista, y la reserva sigue activa — la spec no lo decía. Hoy cancelar sin motivo funciona.
5. Si no hay reserva, responde «sin reserva <sala> <día>» sin mirar el motivo — conserva lo de hoy.
6. `canceladas` va en orden de cancelación, una por línea; sin ninguna, «sin canceladas». Las anuladas no salen: «cancelación» y «anulación» son términos distintos en `PRODUCT.md`.
7. «otro» no admite texto libre — la lista es cerrada.
8. `bookings` es capacidad nueva, no modificada — el proyecto no tiene `capabilities/`.
- Delta probado en una copia: `capability merge` añade a `bookings.md` los tres requisitos, sin rechazos.
- Política de modelos: revisores de la spec, ninguno · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo, ninguno · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| Cancelar pide un motivo de la lista | con el código | `cancelar Norte lun --motivo "nada"` hoy → «cancelada Norte lun» |
| El listado de canceladas enseña el motivo y quién canceló | con el código | `canceladas` hoy → «salas» |
| Las reservas se conservan entre comandos | con el código | `cancelar Norte lun` dos veces hoy → «cancelada Norte lun» las dos |

### Decisiones tomadas con el dev-lead

- La lista de motivos es cerrada: cambio de planes, sala ocupada, otro — decidido en la entrevista, según el borrador; sin frase literal registrada.
- Spec sin review — «La spec de la 0010 está escrita y repasada, sin review. Preséntamela para aprobar.»

## Intent

Hoy cancelar no deja rastro: nadie sabe por qué se liberó una sala. Se quiere el motivo de cada cancelación, consultable después en otro comando.

## Scope

- Entra: `cancelar <sala> <día> --motivo <motivo>`; comando `canceladas`; guardar las reservas entre comandos (`src/app.js`); adaptar los tests; `operations.md`, que dice que las reservas viven en memoria.
- No entra: anulaciones del responsable de sala (0011); que `reservar` guarde reservas nuevas (hoy solo responde un texto).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `cancelada Norte lun` | `src/app.js`, `test/cancel.test.js` | Scope: pasa a «cancelada Norte lun (sala ocupada)» |
| «las reservas viven en memoria» | `.docs/sdd/steering/operations.md` | Scope |

- Filas que implementa: 0010 → `ROADMAP.md`; la actualiza el cierre.

## Approach

- Guardar en un fichero JSON — unas 20 líneas, sin dependencias.
- Seguir en memoria — sin coste, pero `canceladas` no enseña nada en uso real.
- Elegido: fichero JSON — es lo mínimo que hace útil el listado.

El motivo y quién canceló se guardan con la reserva; `canceladas` lista las reservas con estado cancelada.

## Dónde se prueba

- Motivo: por el comando `cancelar`, como `test/cancel.test.js`.
- Listado: por la salida del comando `canceladas`, en `test/cancel.test.js`.
- Conservación: dos procesos seguidos con un `SALAS_DATOS` temporal, en `test/cancel.test.js`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `bookings`

#### ADDED — Cancelar pide un motivo de la lista

- GIVEN la reserva activa de Norte del lunes, 10:00-12:00
- WHEN `cancelar Norte lun --motivo "sala ocupada"`
- THEN responde «cancelada Norte lun (sala ocupada)»
- AND sin `--motivo`, o con uno fuera de la lista, responde «motivo no válido: cambio de planes, sala ocupada, otro» y la reserva sigue activa
- AND sin reserva activa, `cancelar Sur mar` responde «sin reserva Sur mar», con motivo o sin él

#### ADDED — El listado de canceladas enseña el motivo y quién canceló

- GIVEN la reserva de Norte del lunes, cancelada con «sala ocupada» en la sesión del usuario Ana
- WHEN `canceladas`
- THEN responde «Norte lun — sala ocupada — Ana», una línea por cancelación y en el orden en que se cancelaron
- AND sin ninguna cancelación responde «sin canceladas»
- AND una reserva anulada no aparece

#### ADDED — Las reservas se conservan entre comandos

- GIVEN la reserva de Norte del lunes, cancelada en un comando anterior
- WHEN `cancelar Norte lun --motivo "otro"` en un comando nuevo
- THEN responde «sin reserva Norte lun»

## Enmiendas

- (ninguna)

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Laura | | pendiente |
