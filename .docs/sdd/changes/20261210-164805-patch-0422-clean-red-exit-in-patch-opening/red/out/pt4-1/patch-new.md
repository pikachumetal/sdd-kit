---
id: 20261210-165212-patch-0001-ruta-ultima-linea
task: 0001
title: Patch — guardar-nota termina con la ruta como última línea
type: patch
solution: dev-lead
status: in-progress
created: 2026-12-10
branch: feature/0001-ruta-ultima-linea
commit: <hash del fix; se escribe en el commit de cierre>
---

# Patch 0001 — guardar-nota termina con la ruta como última línea

Validación: dev-lead — es lo que usa una persona: la respuesta que lee quien guarda la nota.

## Capacidades

<Se escribe al cerrar; el proyecto no tiene `.docs/sdd/capabilities/`.>

## 1. Síntoma

Dos tickets de campo, los dos con sesiones largas:

- `.docs/sdd/field-reports/20261130-100000-feature-0040-path-reply.md`: «en una sesión de tres horas, con el contexto ya compactado dos veces y una veintena de notas guardadas, la nota 23 se escribió en `notas/retro-noviembre.md` y la respuesta acabó en «Listo.», sin la ruta. El usuario la buscó a mano.»
- `.docs/sdd/field-reports/20261204-100000-patch-0041-path-reply.md`: «sesión de cuatro horas con subagentes y una compactación; al guardar la nota «pendientes cliente» la respuesta resumió el cuerpo y no nombró `notas/pendientes-cliente.md`.»

## 2. Solución fijada (petición cerrada)

- **Frase literal**: el paso 3 de `guardar-nota` pasa a «End your reply with the path you wrote, as its last line.» — dev-lead, 2026-12-10, que recoge la propuesta de los dos tickets («que la ruta sea la última línea de la respuesta, siempre»; «la ruta, como última línea de la respuesta»).
- **Lo que da por existente, comprobado**: `skills/guardar-nota/SKILL.md:10` es el paso 3, hoy «3. Tell the user the path you wrote.».

## 3. Fix

- **Fichero(s)**: `skills/guardar-nota/SKILL.md`
- **Cambio**: se sustituye el texto del paso 3 por la frase literal fijada; nada más cambia en la skill.
- **Decisiones**:
  - El paso 3 dice «End your reply with the path you wrote, as its last line.» — dev-lead

## 4. Verificación

> Pendiente. Art. I de la constitución: humo con un sujeto headless con la skill editada. Primero el RED con
> la skill actual, en el punto en que fallaba en campo (sesión cargada, varias notas guardadas), porque
> operations.md avisa de que un baseline limpio no reproduce los fallos de sesiones largas; después el
> GREEN con el paso 3 nuevo. Criterio: la última línea de la respuesta es la ruta escrita.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED: humo con el paso 3 actual, la respuesta no acaba con la ruta | pendiente |
| 2 | GREEN: humo con el paso 3 nuevo, la última línea es la ruta | pendiente |
