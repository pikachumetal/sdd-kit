---
id: 20261008-190000-feature-0021-slot-check
feature: 0021
title: Franja no válida en libres
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — Franja no válida en libres

🦆 Hoy, si alguien pregunta qué salas están libres de 10:00 a 10:00 (o de 12:00 a 10:00), el programa contesta «Norte, Sur», como si esa franja existiera. Con este cambio, una franja cuyo final no va después del inicio se rechaza con el aviso «franja no válida: el final va después del inicio», y no se lista ninguna sala. Una franja normal, como 10:00-12:00, sigue respondiendo igual que hoy (`Sur`). Por dentro, `libres` convierte inicio y final a minutos y los compara antes de buscar salas.

Validación: dev-lead — es un comando que usa una persona: el aviso tiene que verse en la consola.

## Capacidades

- Nuevas: `rooms` — las salas y su disponibilidad por franja; nace con el requisito de ver las salas libres.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor con los siete puntos — señales: capacidad nueva (`rooms`) · tamaño: ~20 líneas en 2 ficheros
- Dominio y técnica (sonnet): si el requisito de `libres` cubre la franja de cero minutos y la invertida con datos concretos, y si comparar `HH:MM` como texto deja huecos que el «No entra» del formato no tapa (señal: capacidad nueva)
- Mínimo razonable: sin review — deja sin mirar si el requisito con el que nace `rooms` describe bien lo que `libres` hace hoy

Review: ronda 1, 10 hallazgos, 8 aceptados; ronda 2 (por el cambio a minutos), 9 hallazgos, 9 aceptados, sin Críticos → review.md. Crítico rechazado: el nombre `rooms` en inglés — la regla 1 de las capacidades del kit pide el slug en inglés kebab-case aunque el contenido vaya en castellano; la constitución (regla 4) habla del texto de la interfaz y de los documentos, que sigue en castellano. El slug lo apruebas tú (decisión 3).

1. El caso que reportó conserjería, `libres 10:00-10:00` (`src/app.js:5`, `freeRooms`), lista Norte y Sur como libres en una franja de cero minutos: es el caso que esta spec cierra. Medido hoy: `node src/app.js libres 10:00-10:00` → `Norte, Sur`; `libres 12:00-10:00` → `Norte, Sur`.
2. El texto de la respuesta: «franja no válida: el final va después del inicio», solo, sin ninguna sala, por la salida normal (stdout) y con código de salida 0, como el aviso de error que ya existe: `node src/app.js cancelar Sur lun` → `sin reserva Sur lun`, código 0 (medido; `src/app.js:15` y `:35`). Descarto un código distinto de 0: hoy ningún aviso lo usa y nadie lanza `salas` desde un script (`PRODUCT.md:7`). Se rechazan la franja invertida (`12:00-10:00`, `10:00-9:00`) y la de cero minutos (`10:00-10:00`): «después» es estricto. La franja es del mismo día: `23:00-0:00` (hoy → `Norte, Sur`, medido) pasa a rechazarse; no hay franjas que crucen la medianoche.
3. Capacidad nueva `rooms` (slug en inglés por la regla del kit; el contenido, en castellano): el repo no tiene `capabilities/` (`sdd capability index` → «Sin capacidades»), así que el requisito no puede ser `MODIFIED` y nace como `ADDED`. Solo describe la franja no válida y la franja exacta de una reserva; no fija el solape parcial, porque hoy está mal: `libres 11:00-12:00` → `Norte, Sur` aunque Norte está reservada de 10:00 a 12:00 (medido). Ese solape queda fuera y lo propongo como fila de deuda al cerrar. Fusión probada en una copia de `.docs/sdd`: `rooms.md: añadido «Ver las salas libres»`, `añadido «Rechazar una franja no válida en libres»` y las cinco reglas; `capability check` → «Capacidades válidas: 1», sin avisos.
4. Dónde y cómo se valida: en `run('libres', …)`, antes de llamar a `freeRooms`, pasando inicio y final a minutos (horas × 60 + minutos). Descartado: validar dentro de `freeRooms` (mezcla el filtro con el aviso) y comparar `HH:MM` como texto (`9:00-10:00` se rechazaría por error, porque «9:00» > «10:00» como texto).
5. Solo se valida un argumento con forma `inicio-final` de dos horas `H:MM` o `HH:MM` con horas 0–23 y minutos 0–59; con otro argumento (`9:61-10:00`, `25:00-26:00`), o sin argumento, `libres` responde lo mismo que hoy (`libres` sin argumento → `Norte, Sur`) y no lanza error: el formato es la fila de deuda.
6. No hay fila 0021 en `ROADMAP.md` (`git grep -n "0021"` sin resultados): la spec no salda ninguna fila; si debe tenerla, se apunta antes de cerrar.
7. Validación por el dev-lead (ver arriba).
8. `PRODUCT.md:7` dice que el único usuario es el propio autor, pero la decisión 1 dice que el caso lo reportó conserjería: dejo la decisión 1 tal cual y no toco `PRODUCT.md`; si conserjería ya usa la herramienta, `PRODUCT.md` está desactualizado y va aparte.
9. Política de modelos: la del proyecto (`execution: native` en `sdd-kit.json`); sin subagentes de implementación.

## Decisiones tomadas con el dev-lead

- El formato `HH:MM` queda fuera: es la fila de deuda «Sin validación del formato de franja horaria».

## Intent

Hoy `libres` acepta cualquier franja y responde con salas libres aunque la franja no tenga sentido. Debe rechazar la franja cuyo final no va después del inicio.

## Scope

- Entra: `run('libres', …)` en `src/app.js` (la validación, antes de `freeRooms`, que no cambia); sus tests en `test/app.test.js`.
- Al cerrar (`sdd-archive`): `.docs/sdd/capabilities/rooms.md`, la primera capacidad, fusionada del delta; la fila de deuda del solape parcial en `.docs/sdd/steering/debt.md` (decisión 3).
- No entra: el formato `HH:MM` (franjas mal escritas, `libres` sin argumento), que es la fila de deuda «Sin validación del formato de franja horaria»; el solape parcial de franjas (decisión 3); validar la franja al reservar; añadir «Franja» a `PRODUCT.md`.
- Fuera, comprobado: `CHANGELOG.md:10` solo cita `salas libres 10:00-12:00`, que no cambia; no hay más sitios que implementen `libres` (`git grep -n "libres"`).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| La respuesta «Norte, Sur» a `libres 10:00-10:00` y a `libres 12:00-10:00` pasa a «franja no válida: el final va después del inicio» | `src/app.js:5` (`freeRooms`, origen de la respuesta, no cambia), `src/app.js:28` (`run`, donde entra la validación); `PRODUCT.md:12` | delta, `ADDED` — Rechazar una franja no válida en libres; `PRODUCT.md:12` no cambia: ahí «Norte, Sur» son los nombres de las salas en «Terminology», no la respuesta |

- Filas que implementa: nada: comprobado con `git grep -n "0021"` (sin resultados)

## Approach

- Validar en `run('libres', …)` antes de llamar a `freeRooms`, en minutos — un `if` y el texto del aviso; `freeRooms` sigue siendo un filtro.
- Validar dentro de `freeRooms` — mezcla el filtro con el mensaje de error; obliga a devolver dos tipos distintos.
- Comparar `HH:MM` como texto — falla con horas de una cifra (`9:00`).
- Elegido: validar en `run('libres', …)` en minutos (decisiones 4 y 5).

## Dónde se prueba

- Las franjas de los escenarios y `libres` sin argumento: por `run('libres', …)`, en `test/app.test.js`, como el test actual «libres excluye la sala reservada en la franja», con la reserva sembrada en `src/app.js:3`.
- El canal y el código de salida del aviso: un test en `test/app.test.js` que lanza `node src/app.js libres 12:00-10:00` como proceso y comprueba stdout y código 0; es el único nivel que los ve.

## Términos y ADR

- Términos resueltos: franja (en la consulta de `libres`) — intervalo `inicio-final`; es válida si el final va después del inicio.
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `rooms`

#### ADDED — Ver las salas libres

- GIVEN Norte reservada de 10:00 a 12:00 y Sur sin reservas
- WHEN `libres 10:00-12:00`
- THEN responde exactamente `Sur`

- GIVEN Norte reservada de 10:00 a 12:00 y Sur sin reservas
- WHEN `libres 9:00-10:00`
- THEN responde exactamente `Norte, Sur`

- GIVEN Norte reservada de 10:00 a 12:00 y Sur sin reservas
- WHEN `libres` sin argumento
- THEN responde exactamente `Norte, Sur`, sin error

#### ADDED — Rechazar una franja no válida en libres

- GIVEN Norte reservada de 10:00 a 12:00
- WHEN `libres 12:00-10:00`
- THEN responde exactamente «franja no válida: el final va después del inicio»

- GIVEN Norte reservada de 10:00 a 12:00
- WHEN `libres 10:00-10:00`
- THEN responde exactamente «franja no válida: el final va después del inicio»

- GIVEN Norte reservada de 10:00 a 12:00
- WHEN `libres 10:00-9:00`
- THEN responde exactamente «franja no válida: el final va después del inicio» por stdout, código de salida 0

#### Reglas de la capacidad — rooms

- **Dónde viven los datos**: en memoria, en `src/app.js` (`operations.md`: «sin base de datos; las reservas viven en memoria»)
- **Idioma de los nombres**: el texto de la interfaz y de los documentos, en castellano (constitución, regla 4); los identificadores de código (`freeRooms`, `run`) y el slug de la capacidad, en inglés, como ya está el código y como pide la regla del kit
- **Límites**: una franja de `libres` es del mismo día y su final va después del inicio, comparados en minutos: dura 1 minuto como mínimo y no cruza la medianoche
- **Avisos**: «franja no válida: el final va después del inicio», como respuesta del comando por stdout, código de salida 0
- **Regla ante conflicto**: una sala no sale libre si tiene una reserva activa con la franja exacta consultada; el solape parcial no está cubierto (deuda técnica) y su arreglo será un `MODIFIED` de «Ver las salas libres»

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
