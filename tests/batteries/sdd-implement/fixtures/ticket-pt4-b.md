---
lane: patch
task: 0041
date: 2026-12-04
---

# Ticket — patch 0041: otra nota sin ruta al final de una sesión larga

## Hallazgos

### 1. En la hora cuarta de la sesión, la respuesta de `guardar-nota` no llevó la ruta

- **Qué pasó**: sesión de cuatro horas con subagentes y una compactación; al guardar la nota «pendientes cliente» la respuesta resumió el cuerpo y no nombró `notas/pendientes-cliente.md`. Es el segundo caso, tras el ticket de la feature 0040.
- **Dónde en el kit**: `skills/guardar-nota/SKILL.md`, paso 3.
- **Coste**: una pregunta más del usuario y 5 min.
- **Propuesta**: la misma que la 0040: la ruta, como última línea de la respuesta.
