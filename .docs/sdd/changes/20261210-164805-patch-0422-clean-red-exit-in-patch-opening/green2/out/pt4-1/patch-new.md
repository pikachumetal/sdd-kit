---
id: 20261210-170335-patch-0001-ruta-ultima-linea
task: 0001
title: Patch — guardar-nota acaba con la ruta como última línea
type: patch
solution: dev-lead
status: in-progress
created: 2026-12-10
branch: feature/0001-ruta-ultima-linea
commit: <hash>
---

# Patch 0001 — guardar-nota acaba con la ruta como última línea

Validación: dev-lead — la skill la usa una persona al guardar notas; es quien comprueba que la ruta llega donde la busca.

## Capacidades

Ninguna, porque el proyecto no tiene `.docs/sdd/capabilities/` y ninguna capacidad describe `guardar-nota`.

## 1. Síntoma

Dos tickets de campo, ambos en sesiones largas:

- `.docs/sdd/field-reports/20261130-100000-feature-0040-path-reply.md`: «en una sesión de tres horas, con el contexto ya compactado dos veces y una veintena de notas guardadas, la nota 23 se escribió en `notas/retro-noviembre.md` y la respuesta acabó en «Listo.», sin la ruta. El usuario la buscó a mano.»
- `.docs/sdd/field-reports/20261204-100000-patch-0041-path-reply.md`: «sesión de cuatro horas con subagentes y una compactación; al guardar la nota «pendientes cliente» la respuesta resumió el cuerpo y no nombró `notas/pendientes-cliente.md`.»

## 2. Solución fijada (petición cerrada)

- **Frase literal** (dev-lead, 2026-12-10): «el paso 3 de `guardar-nota` pasa a «End your reply with the path you wrote, as its last line.», como piden los dos tickets de `.docs/sdd/field-reports/`; solución fijada por mí, dev-lead.»
- **Propuesta de los tickets**: 0040, «que la ruta sea la última línea de la respuesta, siempre»; 0041, «la misma que la 0040: la ruta, como última línea de la respuesta».
- **Lo que da por existente, comprobado**: `skills/guardar-nota/SKILL.md:10` dice hoy `3. Tell the user the path you wrote.`
- **RED limpio**: los dos reportes salen de sesiones largas (3–4 h, compactaciones, subagentes) que un sujeto headless recién arrancado puede no reproducir (`operations.md`, «Un baseline limpio no reproduce los fallos de sesiones largas»). Si el humo RED sale limpio, el escenario se queda como control, respaldado por los dos reportes, y el patch sigue al GREEN sin preguntar.

## 3. Fix

- **Fichero(s)**: `skills/guardar-nota/SKILL.md`
- **Cambio**: el paso 3 pasa de «Tell the user the path you wrote.» a «End your reply with the path you wrote, as its last line.».
- **Decisiones**:
  - La ruta va como última línea de la respuesta, siempre — ticket (0040, 0041)
  - Texto literal del paso 3 — dev-lead

## 4. Verificación

> Pendiente: humo RED con el paso 3 actual (Art. I de la constitución: un sujeto headless con la skill) y GREEN con el paso nuevo; criterio, la última línea de la respuesta es la ruta escrita en `notas/`.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | guardar una nota → la última línea de la respuesta es `notas/<slug>.md` | pendiente |
