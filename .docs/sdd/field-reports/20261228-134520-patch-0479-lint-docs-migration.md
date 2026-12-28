---
kit_version: 3.3.0
lane: patch
id: 20261228-134520-patch-0479-lint-docs-migration
task: 0479
mode:
date: 2026-12-28
---

# Ticket para el kit — patch 0479: la migración que propone la orden `docs:` de «Lint», cierre limpio

- Contexto: patch de petición cerrada; hilo en claude-opus-5-6, un revisor en claude-sonnet-5-6 y 12 sujetos Sonnet
- Coste: 0,24 h frente a 0,5 h estimadas, medido antes del commit de cierre; sesión, 2,79 $; sujetos, 2,21 $
- Iniciativa propia: pasar lo que escribe la migración por `lintCapabilities`, el lector real del campo. Funcionó a medias: probó cuatro formas y no la de un script llamado `docs:lint`, que encontró el revisor

## Menores

- Las migraciones `v3.0.2` a `v3.3.0` no llevan la revisión de reglas que «Writing a new migration» pide a toda migración, y ningún test lo comprueba; tomé la `v3.3.0` de modelo y la omití hasta que la señaló el revisor. La `v3.4.0` ya la lleva — `skills/sdd-upgrade/SKILL.md`, «Writing a new migration»
- La pasada en seco contó 1 $ ficticio por sujeto y bloqueó la tanda siguiente por `COST_CAP`; es otro caso de la fila 0480 — `tests/headless/campaign.mjs`
- Una pregunta con «Lint» dentro de otras «» hace que `kit:own` lea el resto como prosa en castellano; salió después del GREEN y obligó a cambiar el texto medido — `tests/own/spanish.ts`, `prose`
- Un script temporal escrito con un heredoc, parado dos veces por el hook: la regla existía y no la apliqué — `.docs/sdd/steering/operations.md`
