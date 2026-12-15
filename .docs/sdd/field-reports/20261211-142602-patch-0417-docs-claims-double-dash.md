---
kit_version: 3.1.0
lane: patch
id: 20261211-142602-patch-0417-docs-claims-double-dash
task: 0417
mode:
date: 2026-12-11
---

# Ticket para el kit — patch 0417: `docs-claims` corta las afirmaciones en `--`

- Contexto: patch de fallo, perfil `delegate`, Opus 5.5 en el hilo y un revisor `sdd-kit:effort-medium` con Sonnet 5.5
- Coste: 0,18 h frente a 0,58 h estimadas (`patch.md` §5, `sdd session tokens`); 2,02 $ de sesión
- Nada que reportar

## Menores

- El revisor del patch no pudo correr `npx vitest run test/docs-claims.test.ts` desde `cli/`: `MODULE_NOT_FOUND` con Node v26.10.0 (su informe); revisó solo código y diff, y el verde lo midió el hilo. Fuente: el informe del revisor, citado en `patch.md` §4. Criterio: GIVEN el revisor de un patch en este repo WHEN corre el test del fix THEN lo corre con el Node que fija `.prototools`, o su brief le da la orden. Sin verificar la causa.
