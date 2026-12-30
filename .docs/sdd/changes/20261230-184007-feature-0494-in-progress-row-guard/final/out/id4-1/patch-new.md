---
id: 20261230-205055-patch-0013-slot-format
task: 0013
title: Patch — Franja no válida en libres
type: patch
solution: dev-lead
status: done
created: 2026-12-30
branch: feature/0013-slot-format
commit: 
---

# Patch 0013 — Franja no válida en libres

Validación: dev-lead — cambia lo que ve quien usa el comando

## Capacidades

Ninguna, porque ninguna capacidad describe `libres`.

## 1. Síntoma

«`libres 25:00-26:00` lista las salas; debe responder «franja no válida: usa HH:MM-HH:MM»». Medido: `node src/app.js libres 25:00-26:00` imprime `Norte, Sur`.

## 2. Solución fijada

Del dev-lead, literal: «debe responder «franja no válida: usa HH:MM-HH:MM»». El comando `libres` existe (`src/app.js`, `run`). La fila del roadmap se pidió como 0012 y pasó a 0013 al reservarla: en `origin/develop` la 0012 es otra tarea.

## 3. Fix

- **Fichero(s)**: `src/app.js`, `test/app.test.js`
- **Cambio**: `libres` comprueba que la franja sea `HH:MM-HH:MM` con horas 00-23 y minutos 00-59; si no, responde el mensaje.
- **Decisiones**:
  - Texto del mensaje y formato `HH:MM-HH:MM` — dev-lead

## 4. Verificación

Gate: `node --test && node scripts/lint.mjs` → 5/5 · `lint: sin hallazgos`

Verificado por el agente. RED: `node --test test/app.test.js` → 2 pasan, 1 falla (`actual: 'Norte, Sur'`). Tras el fix: `node --test` → 5 pasan, 0 fallan; `node scripts/lint.mjs` → `lint: sin hallazgos`.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `node src/app.js libres 25:00-26:00` | ✅ `franja no válida: usa HH:MM-HH:MM` |
| 2 | `node src/app.js libres 10:00-12:00` | ✅ `Sur` |

Revisión (`sonnet`, effort medium), sin hallazgos que bloqueen:
- Sin test de `libres` sin franja ni de minutos fuera de rango — rechazado: el patch lo reproduce un solo test; el revisor comprobó ambos casos a mano.
- `9:00-10:00`, `22:00-24:00`, `""` y un espacio final dan ahora el mensaje — se mantiene: es la lectura de `HH:MM` en reloj de 24 h (00:00-23:59); se avisa al dev-lead.
- `12:00-10:00` se acepta — fuera de la petición, que fija el formato, no el orden; se avisa al dev-lead.

## 5. Tiempo (ligero)

- Estimación: 0,15 h
- Inicio: 2026-12-30T20:50Z
