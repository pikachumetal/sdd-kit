---
id: 20261230-205031-patch-0016-slot-format
task: 0016
title: Patch — validación del formato de franja en `libres`
type: patch
solution: causa raíz
status: done
created: 2026-12-30
branch: feature/0016-slot-format
commit: 
---

# Patch 0016 — validación del formato de franja en `libres`

Validación: dev-lead — cambia lo que ve quien usa `libres`.

## Capacidades

Ninguna, porque ninguna capacidad describe `libres`.

## 1. Síntoma

«`libres 25:00-26:00` lista las salas; debe responder «franja no válida: usa HH:MM-HH:MM»». Reproducido sobre `6121bcd`: `run('libres', ['25:00-26:00'])` devuelve `"Norte, Sur"`.

## 2. Causa raíz

`run` (`src/app.js`) pasa `params[0]` a `freeRooms` sin comprobarlo. `freeRooms` solo compara la franja por igualdad con la de cada reserva activa: una franja imposible no coincide con ninguna y todas las salas salen libres.

## 3. Fix

- **Fichero(s)**: `src/app.js`, `test/app.test.js`
- **Cambio**: `libres` comprueba que la franja sea `HH:MM-HH:MM`, con horas 00-23 y minutos 00-59, y si no responde «franja no válida: usa HH:MM-HH:MM». Sin franja responde como antes.
- **Decisiones**:
  - Texto de la respuesta: «franja no válida: usa HH:MM-HH:MM» — dev-lead

## 4. Verificación

Verificado por el agente. RED antes del fix: `node --test test/app.test.js` → 2 pasan, 1 falla (`actual: 'Norte, Sur'`). Después:

`node --test && node scripts/lint.mjs` → `tests 5 · pass 5 · fail 0` · `lint: sin hallazgos`

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `libres 25:00-26:00` | ✅ `franja no válida: usa HH:MM-HH:MM` |
| 2 | `libres 10:00-12:00` | ✅ `Sur` |
| 3 | `libres 9:00-10:00` | ✅ rechazada (hora sin dos cifras) |
| 4 | `libres 00:00-23:59` | ✅ `Norte, Sur` |
| 5 | `libres` sin franja | ✅ `Norte, Sur`, como antes |

Revisión del patch (un revisor `sonnet`): sin hallazgos bloqueantes. Menores:

- `12:00-10:00` (fin antes que inicio) se acepta — rechazado: cumple el formato; el orden sería una regla nueva que nadie ha pedido.
- `22:00-24:00` se rechaza — se mantiene: horas 00-23.
- Solo hay test de la hora fuera de rango — rechazado: el test reproduce el síntoma; los demás casos quedan medidos en la tabla.
- La fila de deuda sigue en «Por triar» — la salda el cierre (`sdd-archive`).

## 5. Tiempo (ligero)

- Estimación: 0,2h (más el gate de cierre, unos segundos)
- Inicio: 2026-12-30T20:50Z
- Esfuerzo real: pendiente
- Coste de sujetos: no aplica
