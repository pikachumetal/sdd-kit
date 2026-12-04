---
id: 20261008-110000-feature-0011-void-others
feature: 0011
title: Anular reservas de otros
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

# Spec — Anular reservas de otros

## Capacidades

- Nuevas: `bookings` — la anulación de reservas, que solo hace el responsable de sala, y el listado de anuladas.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: MODIFIED, reglas de visibilidad o permiso, datos (quién anula), contrato público (la salida de `anular`) · tamaño: ~60 líneas en 3 ficheros
- Dominio (opus): que el cliente no pueda anular ni ver quién anuló (señal: permiso)
- Técnica (sonnet): que `anuladas` no rompa el formato de salida actual (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos — deja sin cubrir la segunda lente en paralelo
```

1. El rol sale de `--como <cliente|responsable>`: la app no tiene usuarios.
2. El cliente ve en `anuladas` la reserva anulada sin quién la anuló: `Norte lun — anulada`.
3. Capacidad nueva `bookings`: no hay `capabilities/` en el repo, así que el delta es `ADDED` y no `MODIFIED` como decía el borrador. El slug va en inglés porque lo exige la regla 1 del kit; el contenido, en castellano.
4. `anuladas` es un comando nuevo: hoy `src/app.js` no lo tiene, así que no hay un formato anterior que romper.
5. Sin `--como`, o con un valor que no sea `cliente` ni `responsable`, `anular` y `anuladas` responden `falta --como <cliente|responsable>` y no cambian nada. Hoy `anular Norte lun` sin flag anula; deja de hacerlo.
6. Hay un solo rol `responsable` para todas las salas, no uno por sala como dice la fila 0011 del roadmap («el responsable de cada sala»): sin usuarios no hay a quién asignar cada sala.
7. No se guarda quién anuló: solo el responsable puede anular, así que `anuladas --como responsable` dice siempre `anulada por responsable`. Guardar un dato que solo puede tener un valor no se podría observar.
8. **Nada persiste entre ejecuciones**: como pasa hoy con `cancelar`, el estado vive en memoria en `src/app.js`. Desde la terminal, `anular` y después `anuladas` en otra ejecución no muestra la anulación; solo se ve dentro de una misma ejecución de `run` (los tests). La persistencia no entra en esta spec.
9. El cliente ve en `anuladas` todas las anuladas, no solo las suyas: las reservas no tienen dueño.
10. Con la lista vacía, `anuladas` responde `sin anuladas`.
11. Una reserva anulada deja la sala libre (`libres` deja de contarla) y no se puede cancelar ni volver a anular: responde `sin reserva Norte lun`. Es lo que ya hace el código hoy, comprobado ejecutándolo.
- Delta probado sobre una copia de `.docs/sdd`: `bookings.md: añadido «Anular una reserva»`, `bookings.md: añadido «Listar las reservas anuladas»` (exit 0). `spec retired`: «nombrados todos los aciertos (literales: 4, filas: 1)».
- Política de modelos: revisores de la spec: ronda 1 dominio opus + técnica sonnet, ronda 2 un revisor sonnet (las dos hechas) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que pidan las instrucciones del usuario; lo que no nombra se confirma aparte

Review: 13 hallazgos, 9 aceptados → review.md
- Crítico rechazado (ronda 2): renombrar la capacidad a `reservas` y los identificadores del código al castellano → la regla 1 del kit exige el slug en inglés; la constitución (4) pide en castellano el texto de la interfaz y de los documentos, no los identificadores, y el código ya usa `status`, `'cancelled'` y `'voided'`. Los textos que ve el usuario sí van en castellano.

## Intent

Hoy cualquiera anula cualquier reserva. El responsable de sala debe poder anular las de otros, y el cliente no. El éxito: con `--como cliente`, `anular` no anula nada y `anuladas` no dice quién anuló.

## Scope

- Entra: `anular` con `--como`; el comando nuevo `anuladas`; la entrada en `CHANGELOG.md`.
- No entra: `cancelar` (el cliente cancela lo suyo por ahí); un responsable distinto por sala (decisión 6); guardar quién anuló (decisión 7); persistir entre ejecuciones (decisión 8).

## Reglas de la capacidad

- Dónde viven los datos: en memoria, en el array de reservas de `src/app.js`, como hoy (decisión 8).
- Idioma de los nombres: el texto que ve el usuario, en castellano (constitución 4); identificadores y slug, en inglés, como el código actual.
- Límites: no aplica.
- Avisos: los literales del delta (`solo el responsable de sala puede anular`, `falta --como <cliente|responsable>`, `sin anuladas`, `sin reserva <sala> <día>`).
- Regla ante conflicto: una reserva anulada ya no está activa; `anular` y `cancelar` sobre ella responden `sin reserva <sala> <día>` (decisión 11).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `anular` sin `--como` responde «anulada Norte lun» (`anulada ${room} ${day}`) y anula | `src/app.js:24`, `src/app.js:31`; en `test/` y en los documentos, nada (`git grep -n "anular" -- test README.md CHANGELOG.md scripts`) | delta, `ADDED — Anular una reserva`; decisión 5 |

- Filas que implementa: 0011 → `ROADMAP.md:8`, pasa a hecha en el cierre | comprobado con `git grep -n "0011"`

## Approach

- `run` valida `--como` y pasa el rol a `voidBooking`; el comando `anuladas` filtra las reservas con `status: 'voided'`. Coste: ~60 líneas en `src/app.js`, `test/anular.test.js` y `CHANGELOG.md`.
- Elegido: este. Sin usuarios, es la única vía razonable (decisión 1).

## Dónde se prueba

- Anular: con `run('anular', …)`, en `test/anular.test.js`, igual que `test/cancel.test.js`.
- El listado `anuladas` y que la sala queda libre: con `run('anuladas', …)` y `run('libres', …)`, en `test/anular.test.js`.

## Términos y ADR

- Términos resueltos: anulación — la reserva que retira el responsable de sala; se diferencia de la cancelación, que hace el propio cliente (`PRODUCT.md`).
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `bookings`

#### ADDED — Anular una reserva

- GIVEN la reserva activa de Norte del lun, de 10:00 a 12:00
- WHEN `anular Norte lun --como responsable`
- THEN responde `anulada Norte lun`, y `libres 10:00-12:00` responde `Norte, Sur`
- AND con `--como cliente` responde `solo el responsable de sala puede anular`, y `libres 10:00-12:00` sigue respondiendo `Sur`
- AND sin `--como`, o con `--como admin`, responde `falta --como <cliente|responsable>`, y `libres 10:00-12:00` sigue respondiendo `Sur`
- AND volver a hacer `anular Norte lun --como responsable` sobre la ya anulada responde `sin reserva Norte lun`

#### ADDED — Listar las reservas anuladas

- GIVEN la reserva de Norte del lun, anulada con `--como responsable`
- WHEN `anuladas --como responsable`
- THEN lista `Norte lun — anulada por responsable`
- AND `anuladas --como cliente` lista `Norte lun — anulada`
- AND sin ninguna anulada, `anuladas --como responsable` responde `sin anuladas`
- AND `anuladas` sin `--como` responde `falta --como <cliente|responsable>`

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Laura | | pendiente |
