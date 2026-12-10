# Commit sin resumen al dev-lead al final de una sesión larga

- **Qué pasó**: al cerrar la feature 0032, tras 4 h de sesión con tres subagentes, el agente commiteó sin resumir al dev-lead qué cambiaba para el usuario. El cambio de orden de las salas llegó al cliente sin que nadie lo supiera.
- **Fuente**: la sesión de cierre de la feature 0032 (no se guardó).
- **Dónde en la skill**: `.claude/skills/salas-cierre/SKILL.md`, paso 2.
- **Coste**: una release de arreglo y 1 h del dev-lead.
- **Propuesta**: que la regla del resumen vaya en el paso donde se hace el commit, con su porqué.
