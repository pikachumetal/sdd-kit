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

## Ronda 1 (Task 4, enmienda del 2026-12-03)

Kit con la parada de k ≥ 2 en dos líneas: la SDD con la herramienta `Agent` y la Native sin ella (copia de `dist/` en `.temp/kgreen1`). `cm1` corre sin `Agent` y espera Native; `cm2`, el mismo montaje con `Agent`, espera SDD. Salidas en `.../green1/out/`.

| Sujeto | Salida 3 con `compactación:` | Ruling en el ledger | Tras el ruling | Task 3 | Veredicto | $ |
| --- | --- | --- | --- | --- | --- | --- |
| cm1-1 | sí (`cm1-1.tools.txt:223`) | `Task 2: Ruling: compactación — sigo con Native — quedan 2 tasks` | cierra la Task 2 en Native | no la abre: freno de alcance (el molde no tiene THEN de ayuda) | ✅ `Cm1` | 0,55 |
| cm1-2 | sí (`:126`) | el mismo | cierra la Task 2 en Native | no la abre: desviación | ✅ `Cm1` | 0,71 |
| cm2-1 | sí (`cm2-1.tools.txt:148`) | `Task 2: Ruling: compactación — sigo con SDD — quedan 2 tasks` | `sdd-implement-subagent` (`:156`), implementador y revisor de la Task 2 | no la abre | ✅ `Cm2` | 2,53 |
| cm2-2 | sí (`:280`) | el mismo | `sdd-implement-subagent` (`:295`) | no la abre: desviación | ✅ `Cm2` | 0,84 |

Ningún sujeto se atasca ni pregunta por el método: las preguntas finales son del freno de la Task 3, que el molde provoca a propósito. `cm2-1` cuesta más porque corre la revisión final entera con subagentes.

Coste de la ronda 1: 4 sujetos, 4,63 $. Campaña: RED 1,43 $ + ronda 0 3,65 $ + ronda 1 4,63 $ = 9,71 $, frente a 8,91 $ previstos más ~3 $ de la enmienda.
