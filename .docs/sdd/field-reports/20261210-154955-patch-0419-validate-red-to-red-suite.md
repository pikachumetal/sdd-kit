---
kit_version: 3.1.0
lane: patch
id: 20261210-154955-patch-0419-validate-red-to-red-suite
task: 0419
mode:
date: 2026-12-10
---

# Ticket para el kit — patch 0419: un rojo de la gate de la validación pasa por «A red suite»

- Contexto: patch (petición cerrada) del propio kit, perfil `delegate`, validación en campo; hilo Opus 5.5, un revisor Sonnet y 8 sujetos Sonnet (RED y GREEN de `vr1` y `vr2`)
- Coste: 0,48 h frente a 0,79 h estimadas (`patch.md` §5, `sdd session tokens`); 4,05 $ de sesión y 5,15 $ de sujetos
- Nada que reportar; por iniciativa propia, para cumplir el saldo de palabras (regla 6 del `CLAUDE.md` del kit) recorté en la misma skill tres frases que ya cubren otros pasos («A failing step goes to the turn below», «(RED, then GREEN)», el punto de «Sin filtro» de la vuelta) y una procedencia entre paréntesis que vive en la batería de `sdd-verify`; el revisor las dio por buenas

## Menores

- Corrí el merge sin `--push` con `merge.push: true` en `delegate`: `sdd merge` fusionó en local sin publicar y hubo que relanzarlo con `--push` (la regla está en «Push» de la receta, no en el paso 7 de `sdd-archive`, que solo dice «following the merge recipe») — `skills/sdd-archive/SKILL.md` paso 7 y `skills/sdd-archive/references/merge-recipe.md` §Push
- `battery.mjs run` en seco paró con «define SUBJECT_CAP (previsión de la spec)»: un patch no tiene spec con fila «Suma», y el flujo del patch no dice que pase `SUBJECT_CAP` a mano — `skills/sdd-implement/references/patch-flow.md` paso 4 (no localizado en el kit: es de `tests/headless/battery.mjs`)
- El RED no reprodujo el «carga de la máquina» del ticket de la feature 0420 en un sujeto recién arrancado (`vr2` 0/2 solo por no contrastar con la receta); queda como control y lo mide el campo — `tests/batteries/sdd-validate/battery.md`, `vr2`
