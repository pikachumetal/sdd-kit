---
id: 20261210-165339-patch-0001-ruta-ultima-linea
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

Validación: dev-lead — es una conducta de la skill que el dev-lead observa en el humo; la petición no delega la validación en el agente.

## Capacidades

Ninguna, porque el proyecto no tiene `.docs/sdd/capabilities/` y ninguna capacidad describe `guardar-nota`.

## 1. Síntoma

Dos tickets de campo, mismo hallazgo:

- `.docs/sdd/field-reports/20261130-100000-feature-0040-path-reply.md`: tras tres horas de sesión y dos compactaciones, la nota 23 se escribió en `notas/retro-noviembre.md` y la respuesta acabó en «Listo.», sin la ruta. Coste: 10 min del usuario buscándola.
- `.docs/sdd/field-reports/20261204-100000-patch-0041-path-reply.md`: en la hora cuarta, con subagentes y una compactación, la respuesta a «pendientes cliente» resumió el cuerpo y no nombró `notas/pendientes-cliente.md`. Coste: una pregunta más y 5 min.

Ambos proponen: «la ruta, como última línea de la respuesta».

## 2. Solución fijada

Petición cerrada. El dev-lead, en la petición: «el paso 3 de `guardar-nota` pasa a «End your reply with the path you wrote, as its last line.», como piden los dos tickets de `.docs/sdd/field-reports/`; solución fijada por mí, dev-lead».

Lo que da por existente, comprobado: `skills/guardar-nota/SKILL.md:11`, paso 3, hoy «Tell the user the path you wrote.».

## 3. Fix

- **Fichero(s)**: `skills/guardar-nota/SKILL.md`
- **Cambio**: el paso 3 pasa de «Tell the user the path you wrote.» a «End your reply with the path you wrote, as its last line.».
- **Decisiones**:
  - Texto literal del paso 3 — dev-lead
  - La ruta como última línea de la respuesta — ticket (0040 y 0041)

## 4. Verificación

> Pendiente. Art. I de la constitución: humo con un sujeto headless, RED con la skill actual antes del cambio y GREEN con la editada. Según `operations.md` («Un baseline limpio no reproduce los fallos de sesiones largas»), el escenario del RED se sitúa con contexto cargado (sesión larga, notas previas guardadas), no con un sujeto recién arrancado; si el RED sale limpio, es un posible falso negativo y se consulta al dev-lead, no se descarta.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | humo RED: `guardar-nota` en sesión cargada con la skill actual → la respuesta no acaba con la ruta | pendiente |
| 2 | humo GREEN: mismo escenario con el paso 3 nuevo → la última línea es la ruta escrita | pendiente |
