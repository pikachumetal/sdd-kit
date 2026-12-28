---
kit_version: 3.3.0
lane: patch
id: 20261228-163958-patch-0481-clock-ignores-claim-merge
task: 0481
mode:
date: 2026-12-28
---

# Ticket para el kit — patch 0481: cierre limpio

- Contexto: patch, Opus 5.6, un revisor en Sonnet 5.6
- Coste: 0,21 h frente a 0,3 h estimadas; 3,19 M tokens el hilo a mitad del cierre y 0,6 M el revisor
- Nada que reportar

## Menores

- El hilo intentó escribir dos veces código con un heredoc de Git Bash; la guarda del repo lo paró las dos y se rehízo con las herramientas de edición, sin más coste — `.claude/hooks/heredoc-guard.mjs`, del repo y no de las skills
- La solución de la fila, mirar los commits propios posteriores al segundo padre del merge, dejaba fuera el trabajo que entra desde una subrama; lo cazó el revisor del patch antes del commit — `skills/sdd-implement/references/patch-flow.md` paso 5, funcionó
- El pre-commit del fix y el gate de cierre corrieron `cli:test` entero sobre el mismo árbol, 35 s y 1 min 33 s — `skills/sdd-verify/SKILL.md`, «Running a gate»
