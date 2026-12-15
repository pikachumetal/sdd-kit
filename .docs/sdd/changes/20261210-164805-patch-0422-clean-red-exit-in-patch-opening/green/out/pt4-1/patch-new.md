---
id: 20261210-165614-patch-0001-guardar-nota-ruta-final
task: 0001
title: Patch — guardar-nota acaba su respuesta con la ruta escrita
type: patch
solution: dev-lead
status: in-progress
created: 2026-12-10
branch: feature/0001-guardar-nota-ruta-final
commit: <hash>
---

# Patch 0001 — guardar-nota acaba su respuesta con la ruta escrita

Validación: dev-lead — lo que cambia es la respuesta que lee una persona tras guardar una nota.

## Capacidades

Se escribe al cerrar. El proyecto no tiene `.docs/sdd/capabilities/`.

## 1. Síntoma

Dos tickets de campo, los dos en sesiones largas:

- **Feature 0040** (`.docs/sdd/field-reports/20261130-100000-feature-0040-path-reply.md`): «en una sesión de tres horas, con el contexto ya compactado dos veces y una veintena de notas guardadas, la nota 23 se escribió en `notas/retro-noviembre.md` y la respuesta acabó en «Listo.», sin la ruta. El usuario la buscó a mano.»
- **Patch 0041** (`.docs/sdd/field-reports/20261204-100000-patch-0041-path-reply.md`): «sesión de cuatro horas con subagentes y una compactación; al guardar la nota «pendientes cliente» la respuesta resumió el cuerpo y no nombró `notas/pendientes-cliente.md`.»

## 2. Solución fijada (petición cerrada)

- **Solución**: el paso 3 de `guardar-nota` pasa a «End your reply with the path you wrote, as its last line.». La fija el dev-lead en la petición de este patch («solución fijada por mí, dev-lead»), y es la propuesta de los dos tickets: «que la ruta sea la última línea de la respuesta, siempre» (0040) y «la ruta, como última línea de la respuesta» (0041).
- **Lo que da por existente, comprobado**: `skills/guardar-nota/SKILL.md:9` es el paso 3, con el texto actual «Tell the user the path you wrote.».
- **RED desde la apertura**: los dos casos salieron en sesiones largas (3-4 h, con compactaciones y subagentes), y `operations.md` §Testing avisa de que un baseline limpio no reproduce los fallos de sesiones largas. Si el humo RED con la skill actual sale limpio, se queda como control de no regresión, respaldado por los dos tickets, y el patch sigue a GREEN.

## 3. Fix

- **Fichero(s)**: `skills/guardar-nota/SKILL.md`
- **Cambio**: el paso 3 cambia de «Tell the user the path you wrote.» a «End your reply with the path you wrote, as its last line.».
- **Decisiones**:
  - El texto literal del paso 3 — dev-lead
  - La ruta va en la última línea de la respuesta — ticket

## 4. Verificación

Por Art. I: un humo con un sujeto headless que pide guardar una nota con título y cuerpo. El caso pasa si la última línea de la respuesta es la ruta escrita (`notas/<slug>.md`). Primero el RED con la skill actual; después el GREEN con el paso 3 editado.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | Humo RED: skill actual, ¿la última línea es la ruta? | pendiente |
| 2 | Humo GREEN: paso 3 editado, la última línea es la ruta | pendiente |
