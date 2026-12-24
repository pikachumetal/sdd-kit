---
kit_version: 3.2.1
lane: patch
id: 20261224-095247-patch-0465-headless-test-timeouts
task: 0465
mode:
date: 2026-12-24
---

# Ticket para el kit — patch 0465: los tests que lanzan sujetos falsos usan el tope de su tarea

- Contexto: patch de fallo determinista, Opus 5.6, un revisor Sonnet 5.6.
- Coste: 0,22 h hasta el cierre frente a 0,5 h estimadas; 2.476.097 tokens en el hilo y 256.597 en un subagente; 1,53 $.
- Nada que reportar.

## Menores

- Un Bash que escribía a la vez `patch.md` y un `.test.ts` con heredoc lo paró `.claude/hooks/heredoc-guard.mjs`: la regla está en `operations.md` («El texto con escapes…») y no la apliqué. Un turno repetido.
- `kit:test-headless` tardó 5 min 11 s en el gate y `operations.md` §Suites le da ~60 s; no miré la carga de la máquina durante la pasada — `.docs/sdd/steering/operations.md`, «Suites».
