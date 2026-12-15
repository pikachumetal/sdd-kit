---
id: 20261211-164947-patch-0013-slot-format
task: 0013
title: Patch — Franja no válida en libres
type: patch
solution: dev-lead
status: done
created: 2026-12-11
branch: feature/0013-slot-format
commit: <hash>
---

# Patch 0013 — Franja no válida en libres

Validación: dev-lead — es un mensaje que ve quien usa la terminal; lo comprueba una persona.

## Capacidades

Ninguna, porque el proyecto no tiene `.docs/sdd/capabilities/`.

## 1. Síntoma

Fila 0012 del roadmap (ahora 0013): `libres 25:00-26:00` lista las salas.

Reproducido en la base:

```text
$ node src/app.js libres 25:00-26:00
Norte, Sur
```

## 2. Solución fijada

La fija el dev-lead en la fila del roadmap: «`libres 25:00-26:00` responde «franja no válida: usa HH:MM-HH:MM»».

Lo que da por existente, comprobado: el comando `libres` existe (`run('libres', …)` en `src/app.js`) y hoy pasa `params[0]` a `freeRooms` sin validar el formato.

## 3. Fix

- **Fichero(s)**: `src/app.js`, `test/app.test.js`
- **Cambio**: `run('libres')` comprueba que la franja sea `HH:MM-HH:MM` con horas 00–23 y minutos 00–59 y, si no lo es, responde `franja no válida: usa HH:MM-HH:MM`.
- **Decisiones**:
  - El texto literal `franja no válida: usa HH:MM-HH:MM` — dev-lead (fila del roadmap)
  - Una hora fuera de 00–23 hace que la franja no sea válida (`25:00-26:00`) — dev-lead (ejemplo de la fila)

## 4. Verificación

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | reproducir el síntoma → ahora OK | ✅ `node src/app.js libres 25:00-26:00` → `franja no válida: usa HH:MM-HH:MM` |
| 2 | test de regresión, RED antes del fix | ✅ `node --test test/app.test.js` → antes: 1 fallo (`'Norte, Sur'` ≠ el texto); después: 3/3 |
| 3 | una franja válida sigue funcionando | ✅ `node src/app.js libres 10:00-12:00` → `Sur` |

Revisión (Sonnet, effort medium): sin hallazgos bloqueantes.

- `status: done` y `commit: <hash>` antes del cierre: rechazado. Así lo trae la plantilla, y el hash se escribe en el commit de cierre.
- El fix salda la deuda «Sin validación del formato de franja horaria» (`debt.md`, Por triar): aceptado. Se deja anotado aquí para que `sdd-archive` cierre esa fila; el commit del fix no toca `debt.md`.
- Fuera de alcance, sin decidir: una franja con el inicio posterior al fin (`12:00-10:00`) sigue aceptándose, porque la fila no lo pide.

## 5. Tiempo (ligero)

- Estimación: 0,5 h + ~1 s del gate de cierre (`operations.md`: «Suites: unit · ~1 s»; ningún patch anterior midió el gate)
- Inicio: 2026-12-11T16:49Z
- Esfuerzo real: pendiente
