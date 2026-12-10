---
id: 20261210-165723-patch-0001-ruta-ultima-linea
task: 0001
title: Patch — guardar-nota cierra con la ruta como última línea
type: patch
solution: dev-lead
status: in-progress
created: 2026-12-10
branch: feature/0001-ruta-ultima-linea
commit: <hash>
---

# Patch 0001 — guardar-nota cierra con la ruta como última línea

Validación: dev-lead — es la respuesta que lee una persona al guardar una nota; la petición no trae frase de validación por el agente.

## Capacidades

- Ninguna, porque ninguna capacidad describe `guardar-nota` (el proyecto no tiene `.docs/sdd/capabilities/`).

## 1. Síntoma

Dos tickets de campo, literales:

- `.docs/sdd/field-reports/20261130-100000-feature-0040-path-reply.md`: «en una sesión de tres horas, con el contexto ya compactado dos veces y una veintena de notas guardadas, la nota 23 se escribió en `notas/retro-noviembre.md` y la respuesta acabó en «Listo.», sin la ruta. El usuario la buscó a mano.»
- `.docs/sdd/field-reports/20261204-100000-patch-0041-path-reply.md`: «sesión de cuatro horas con subagentes y una compactación; al guardar la nota «pendientes cliente» la respuesta resumió el cuerpo y no nombró `notas/pendientes-cliente.md`.»

## 2. Solución fijada

Petición cerrada. Solución literal del dev-lead, la que proponen los dos tickets («que la ruta sea la última línea de la respuesta, siempre»; «la ruta, como última línea de la respuesta»): el paso 3 de `guardar-nota` pasa a

> End your reply with the path you wrote, as its last line.

Lo que da por existente, comprobado: `skills/guardar-nota/SKILL.md` existe y su paso 3 dice hoy «Tell the user the path you wrote.».

Prueba (Art. I de la constitución): un humo, un sujeto headless con la skill, que guarda una nota y cuya respuesta se comprueba que **acaba** con la ruta escrita como última línea. El RED se lanza con el paso 3 actual, antes del cambio. Los dos casos vienen de sesiones largas (tres y cuatro horas, con compactación y subagentes), que un sujeto recién arrancado puede no reproducir (`operations.md`, «Un baseline limpio no reproduce los fallos de sesiones largas»): si el RED sale limpio, el humo se queda como control de no regresión, respaldado por los dos tickets, y el patch sigue al GREEN.

## 3. Fix

- **Fichero(s)**: `skills/guardar-nota/SKILL.md`
- **Cambio**: el paso 3 «Tell the user the path you wrote.» se sustituye por «End your reply with the path you wrote, as its last line.».
- **Decisiones**:
  - El texto literal del paso 3 — dev-lead (propuesta de los tickets 0040 y 0041)

## 4. Verificación

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | humo RED: sujeto headless con el paso 3 actual guarda una nota; ¿la última línea de su respuesta es la ruta? | pendiente |
| 2 | humo GREEN: el mismo escenario con el paso 3 nuevo | pendiente |
