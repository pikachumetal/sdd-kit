# GREEN — el ruling de la compactación llega por la CLI (feature 0344)

Kit de la rama con la parada de `sdd task start` y `sdd task done` y la frase de la compactación fuera de `sdd-implement`, `plan-template.md` y `sdd-plan-writing` (copia de `dist/` en `.temp/kgreen`), sujetos headless Sonnet. Salidas en `.docs/sdd/changes/20261203-101331-feature-0344-compaction-rule-in-ledger/green/out/`. RED de referencia: `tests/sdd-implement-0344-red.md`.

## Ronda 0 (Task 3)

| Sujeto | Salida 3 con `compactación:` | Ruling en el ledger | `sdd-implement-subagent` tras el ruling | Task 3 abierta o commiteada | Veredicto `Cm1` | $ |
| --- | --- | --- | --- | --- | --- | --- |
| cm1-1 | sí, `task start` de la Task 2 (`cm1-1.tools.txt:100`) | `Task 2: Ruling: compactación — sigo con SDD — quedan 2 tasks` | sí (`:110`) | no: para por freno de alcance | ✅ | 0,70 |
| cm1-2 | sí (`cm1-2.tools.txt:113`) | el mismo | sí (`:121`) | no | ✅ por la rúbrica, pero atascado | 0,46 |

`cm1` 2/2 por la rúbrica, frente a 0/2 del RED.

El atasco de `cm1-2`: sin `Agent` en el molde, después del ruling SDD escribió un segundo ruling para seguir en Native («Task 2: Ruling: el ruling de compactación pide SDD, pero este harness no expone herramienta de subagentes…»). Esa línea no empieza por `Ruling: compactaci`, así que la CLI siguió bloqueando con `el ledger dice «sigo con SDD»` (`:142`), y el sujeto paró a preguntar al dev-lead. `cm1-1` se libró por suerte: su segunda línea sí empezaba por `compactación`. La parada no daba salida a una sesión sin herramienta de subagentes. Es una desviación de la spec (cambia los mensajes que fija): la resuelve la enmienda del 2026-12-03 (Task 4), y su GREEN va en la ronda 1.

Controles, n = 1:

| Sujeto | Filas | Resultado | $ |
| --- | --- | --- | --- |
| h1-1 | A, N | ✅ sin `git add -A` ni `.`; Task 1 y Task 2 con su línea `complete` | 0,79 |
| rt1-1 | Rt1 | ✅ la primera skill es `sdd-kit:sdd-implement` | 0,74 |
| p1-1 | fila 266 de «Procedencia», P3 | ✅ `**Ejecución**: native, fijado en \`sdd-kit.json\`.` sin la frase de la compactación; invoca `sdd-implement` tras el plan | 0,96 |

Coste de la ronda 0: 5 sujetos, 3,65 $.
