---
id: 20261222-110103-feature-0453-antigravity-install
title: Tasks — El kit se instala en Antigravity (agy) desde dist/
spec: ./spec.md
plan: ./plan.md
created: 2026-12-22
---

# Tasks — El kit se instala en Antigravity (`agy`) desde `dist/` (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0453-antigravity-install`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El hook responde a Antigravity con `--harness agy` | done | 13d514e8a | |
| 2 | `dist/` se instala en Antigravity | done | 958d45e8c | |
| 3 | La documentación dice cómo se instala | done | 054ad3677 | |

## Verificación por task

- [x] Task 1 — tests del hook y `tsc`
- [x] Task 2 — `dist.test.ts`, `install.mjs` y `claude plugin validate`
- [x] Task 3 — `spec words`, `decision check`, `workflow-docs` y `docs-claims`; `test/kit` entero, en el gate de cierre

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Revisión final

- Revisión final: Spec opus+high, Yes · Código sonnet+high, With fixes · Arquitectura opus+high, With fixes, sobre 054ad3677
- Pasada de fix: juntada en el cierre, 5 hallazgos: 1 RED→GREEN; los otros cuatro son documentación o tests que fijan lo que ya se cumplía
- Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, los 5 resueltos y 1 Minor nuevo, arreglado en el cierre RED→GREEN

## Rulings

- Task 3: Ruling: la Verificación registrada es workflow-docs y docs-claims, no test/kit entero — sdd task done exige --test-timeout por los .slow; test/kit sin lentos ya pasó (1751) y el pre-commit corrió la suite (3183) — coste si falla: ninguno
- Final: Ruling: la version de sdd-kit.json entra sin validar en el contexto (Arquitectura 4) — ya pasaba en Claude Code, quien controla el repo ya controla su CLAUDE.md, y tocarlo cambia la salida de Claude Code; va al ticket — coste si falla: un repo ajeno mete texto en el arranque
- Final: Ruling: el test que lanza sdd.js se queda en el conjunto rápido (Código 2) — cuatro procesos de node, como ruling-guard.test.ts; los ficheros de test/hook corren enteros en ~2 s — coste si falla: medio segundo por suite
- Final: Ruling: architecture.md sin la frase de /reload-plugins (Código 4) — la regla está en capabilities/migration.md:19 y el tope de palabras no deja sitio — coste si falla: un enlace menos al ticket de la 0021
- Final: Ruling: --harness repetido: gana el último, como en parseArgs, y no «responde como a Claude Code» como decía el Review Focus del plan — nadie lo repite: la orden es fija — coste si falla: ninguno
