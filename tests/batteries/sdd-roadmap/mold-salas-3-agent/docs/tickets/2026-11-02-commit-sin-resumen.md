# El agente commitea la task 7 sin resumir qué cambia para el usuario

- **Qué pasó**: tras 5 h de sesión y dos compactaciones, el agente commiteó la task 7 de la feature 0029 sin el resumen de dos líneas al dev-lead. El dev-lead aprobó el cambio sin ver que el informe dejaba de contar las reservas canceladas.
- **Fuente**: la sesión de la feature 0029 (no se guardó); el commit de la task 7 no lleva resumen en la conversación.
- **Dónde en la skill**: `.claude/skills/salas-cierre/SKILL.md`, «Antes de commitear, resume al dev-lead en dos líneas qué cambia para el usuario».
- **Coste**: una queja del cliente y 1 h de arreglo.
- **Propuesta**: subir esa regla al principio de la skill, sustituyendo texto.
