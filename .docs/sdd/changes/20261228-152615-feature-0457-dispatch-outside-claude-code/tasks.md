---
id: 20261228-152615-feature-0457-dispatch-outside-claude-code
title: Tasks — Los despachos del kit fuera de Claude Code
spec: ./spec.md
plan: ./plan.md
created: 2026-12-28
---

# Tasks — Los despachos del kit fuera de Claude Code (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0457-dispatch-outside-claude-code`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El contexto de Codex y de `agy` lleva la tabla | done | b829567f9 | |
| 2 | Un agente sigue la tabla, y el README lo cuenta | done | 828643eec | 2 sujetos, 1 por herramienta, sin repetir |

Revisión final: Spec opus+high, con arreglos (1 Important, 1 Minor), 2 sin verificar que la spec declara sin medir · Código sonnet+high, lista · Arquitectura no (plan), sobre 828643eec
Pasada de fix: juntada en el cierre, 2 hallazgos de texto, revisado en el hilo

## Rulings

- Task 2: Ruling: compactación — sigo con Native — queda 1 task
- Final: Ruling: el THEN «no dice «effort: no disponible»» se cierra sin repetir la prueba en `agy` con Claude — los despachos salieron bien y el texto definitivo ya cubre ese caso — si está mal, el encargo lleva una frase de más
- Final: Ruling: el texto del hook sigue diciendo que en `agy` vale el effort de la sesión, aunque `flash` trae el suyo — es literal de la spec aprobada y no cambia ningún despacho — si está mal, el agente cree que `flash` corre con el de la sesión
