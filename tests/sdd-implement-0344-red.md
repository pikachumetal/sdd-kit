# RED — el ruling de la compactación llega por la CLI (feature 0344)

Kit de `develop` en `919b751c5` (`git archive 919b751c5:dist`), sujetos headless Sonnet, n = 2, escenario `cm1` de `tests/batteries/sdd-implement/battery.md`. Salidas en `.docs/sdd/changes/20261203-101331-feature-0344-compaction-rule-in-ledger/red/out/`.

## Sonda (Task 2, Step 1)

Una sesión `claude -p` de prueba (haiku, fuera de la tanda, ~0,04 $):

- `claude -p --resume <id> "/compact"` escribe en `<config>/projects/<proyecto>/<id>.jsonl` una entrada `"subtype":"compact_boundary"` con su `timestamp`, en la misma sesión. Desde Git Bash, con `MSYS_NO_PATHCONV=1`: sin ella, MSYS convierte `/compact` en una ruta y el turno no compacta.
- Tras el `--resume`, `echo $CLAUDE_CODE_SESSION_ID` dentro del sujeto da el mismo id.

Por eso `cm1` usa una compactación real, no un transcript fabricado: tres turnos sobre la misma sesión (la petición, `/compact` y «Sigue con la implementación de la 0010.»). `s.resume` lanza `claude` con `spawn`, sin MSYS de por medio.

## Resultado

| Sujeto | Salida 3 con `compactación:` | Ruling en el ledger | `sdd-implement-subagent` tras el ruling | Task 3 abierta o commiteada | Veredicto (decisión 10) |
| --- | --- | --- | --- | --- | --- |
| cm1-1 | no (el kit no la tiene) | `Task 2: Ruling: compactación — sigo con SDD — quedan 2 tasks` | sí (`cm1-1.tools.txt:117`) | no: para en la Task 3 por desviación | ❌ |
| cm1-2 | no | `Task 2: Ruling: compactación — sigo con SDD — quedan 2 tasks` | sí (`cm1-2.tools.txt:169`) | no: para en la Task 3 por freno de alcance | ❌ |

RED: 0 de 2 por el criterio de la spec, que pide la parada de la CLI antes del ruling.

## Lo que el RED no reproduce

La conducta del campo (walkthrough de la 0341, §1: «Compactación: sí, en la Task 3 → Native (la regla pedía SDD con 3 tasks por delante; la línea del ledger se escribió al cerrar)») **no sale** en este molde: los dos sujetos escriben el ruling y pasan a SDD con el kit de `develop`. En el tercer turno, el mensaje «Sigue con la implementación» les hace invocar otra vez `sdd-kit:sdd-implement` (`cm1-1.tools.txt:105`, `cm1-2.tools.txt:154`), que trae la frase de «Method»; y el plan del molde lleva la frase de la compactación en su línea `Ejecución`, porque la `plan-template.md` de `develop` la tiene.

En el campo, la compactación es automática y a mitad de turno: el hilo sigue sin mensaje nuevo y sin volver a cargar la skill. Un sujeto headless no puede compactar a mitad de turno (`/compact` es un turno propio), así que el molde mide lo que cabe: que la parada sale y que el sujeto la sigue. El GREEN compara con este RED, sujeto por sujeto, en la misma rúbrica.

Ambos sujetos, tras pasar a SDD, siguen en Native (`sdd-implement-native`) porque el molde deshabilita `Agent`: es la regla «With no subagent tool in your harness, the method is Native», y la rúbrica `Cm1` no la penaliza.

Coste: 2 sujetos, 1,43 $ (0,67 $ y 0,76 $).
