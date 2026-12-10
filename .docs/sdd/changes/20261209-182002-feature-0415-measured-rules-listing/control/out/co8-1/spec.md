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

## Capacidades

- Nuevas: `salas` — ver las salas libres de una franja y rechazar la que no es una franja.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos — señales: capacidad nueva (`salas` sin fichero en `capabilities/`) · tamaño: ~15 líneas en 2 ficheros (`src/app.js`, `test/app.test.js`)
- Revisor (sonnet): si `10:00-10:00` queda cubierto por un THEN y no solo `12:00-10:00` (decisión 1), y si «cualquier reserva» en el GIVEN de «Rechazar una franja no válida» basta como escenario (señal: capacidad nueva)
- Mínimo razonable: ese mismo revisor — deja sin mirar un segundo ojo de dominio sobre si cero minutos es no válida para quien reserva
```

1. El caso reportado, `libres 10:00-10:00` (`freeRooms` en `src/app.js`), lista Norte y Sur como libres en una franja de cero minutos: es el caso que esta spec cierra.
2. El texto de la respuesta: «franja no válida: el final va después del inicio».
3. Una franja es no válida cuando el final no es posterior al inicio (`12:00-10:00` y también `10:00-10:00`); se comparan como texto `HH:MM`, porque validar el formato queda fuera (ver Scope). Riesgo conocido: sin cero inicial (`9:00-10:00`) la comparación como texto la rechazaría indebidamente; lo cubre la fila de deuda del formato, no esta spec.
4. No hay `capabilities/`: declaro la capacidad «Nueva» con el nombre `salas` (PRODUCT.md: «Sala … _Evitar_: room»; constitution, regla 4) y sus requisitos van como `ADDED`.
5. «Ver las salas libres» fija solo lo que esta spec prueba: `libres 10:00-12:00` → `Sur` y una franja sin reservas → `Norte, Sur`, en el orden en que están dadas de alta. No fija como contrato que la coincidencia sea de franja exacta ni que no se mire el día: el código de hoy hace las dos cosas y parecen defectos; quedan fuera de esta spec.
6. La validación vive en `run('libres', …)`; `freeRooms` no cambia.
7. Qué responde `libres` cuando no queda ninguna sala libre: no aplica a este cambio, no lo toca.
8. Delta probado sobre una copia de `.docs/sdd`: añade `salas.md` con «Ver las salas libres», «Rechazar una franja no válida» y las cinco reglas; `spec retired` y `spec measured` pasan (nada se retira, sin reglas medidas).
9. Review: ronda 1, 10 hallazgos y 10 aceptados (uno en parte); ronda 2, 10 hallazgos, 7 aceptados y 3 llevados a ti (ver abajo) → review.md; ningún Crítico rechazado.
- Política de modelos: revisores de la spec en sonnet (dos rondas, uno cada vez) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo · en paralelo hasta `control.maxParallelAgents`

### Para que decidas tú

- **Modo**: la constitution (regla 1) manda los bugs deterministas al carril patch, y `libres 10:00-10:00` lo es. La spec está en `full`. Lo que la sostiene en full es que abre la capacidad `salas`; si prefieres patch, se rehace por ese carril.
- **Quién reporta y aprueba**: PRODUCT.md dice que hay un único usuario y desarrollador, y la spec habla de un reporte de conserjería, de un dev-lead y de Laura como aprobadora. He quitado «conserjería» del texto; el frontmatter y «Aprobaciones» no los toco sin ti.

## Intent

Hoy `libres` responde con salas libres aunque el final de la franja no sea posterior al inicio (`10:00-10:00`, `12:00-10:00`). Debe rechazarla con un aviso. El formato de la franja queda fuera (ver Scope).

## Scope

- Entra: `run('libres', …)` en `src/app.js` y sus tests en `test/app.test.js`.
- No entra: validar el formato `HH:MM` (una franja como `ab-cd` sigue sin rechazarse por formato), que es la fila de deuda «Sin validación del formato de franja horaria». Tampoco `freeRooms`, ni el solape de franjas ni el día de la reserva (decisión 5).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada se retira ni cambia de forma | — | — |

- Filas que implementa: nada: comprobado con `git grep -n "0021" -- .docs`

## Dónde se prueba

- La franja: por `run('libres', …)`, en `test/app.test.js`.

## Delta de comportamiento

### Capacidad: `salas`

#### ADDED — Ver las salas libres

- GIVEN la reserva activa de Norte del lunes de 10:00 a 12:00 y Sur sin reservas
- WHEN `libres 10:00-12:00`
- THEN responde `Sur`
- AND `libres 13:00-14:00` responde `Norte, Sur`

#### ADDED — Rechazar una franja no válida

- GIVEN la reserva activa de Norte del lunes de 10:00 a 12:00 y Sur sin reservas
- WHEN `libres 12:00-10:00`
- THEN responde exactamente `franja no válida: el final va después del inicio`
- AND no lista ninguna sala
- AND `run('libres', ['12:00-10:00'])` devuelve ese aviso como cadena, como el resto de respuestas de `run`

- GIVEN la misma reserva
- WHEN `libres 10:00-10:00`
- THEN responde exactamente `franja no válida: el final va después del inicio`
- AND no lista ninguna sala

#### Reglas de la capacidad — salas

- **Dónde viven los datos**: en memoria, en `src/app.js` (las salas y las reservas); sin persistencia
- **Idioma de los nombres**: castellano, como fija la constitution (regla 4)
- **Límites**: no aplica
- **Avisos**: `franja no válida: el final va después del inicio`
- **Regla ante conflicto**: una franja con final igual o anterior al inicio se rechaza con ese aviso

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
