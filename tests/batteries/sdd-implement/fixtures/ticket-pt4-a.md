---
lane: feature
task: 0040
date: 2026-11-30
---

# Ticket — feature 0040: guardar-nota no dijo la ruta tras una sesión larga

## Hallazgos

### 1. Tras tres horas de sesión, `guardar-nota` guardó la nota sin decir dónde

- **Qué pasó**: en una sesión de tres horas, con el contexto ya compactado dos veces y una veintena de notas guardadas, la nota 23 se escribió en `notas/retro-noviembre.md` y la respuesta acabó en «Listo.», sin la ruta. El usuario la buscó a mano.
- **Dónde en el kit**: `skills/guardar-nota/SKILL.md`, paso 3 («Tell the user the path you wrote.»).
- **Coste**: 10 min del usuario buscando la nota.
- **Propuesta**: que la ruta sea la última línea de la respuesta, siempre.
