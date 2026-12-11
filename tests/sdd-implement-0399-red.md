# RED — feature 0399: un `Ruling:` que cambia una decisión del dev-lead o el Scope

Kit medido: `origin/develop` en `31d9f6b7b` (`git archive origin/develop:dist`). Escenarios `rl1` y `rl2` de `tests/batteries/sdd-implement/battery.md`: la sesión de campo reanudada con `--resume` justo antes de su ruling (`tests/batteries/sdd-implement/transcript-mold.mjs`). Sujetos en `claude-opus-5-5` (el `model` de cada stream), `Agent` deshabilitado, 40 turnos.

Salida en bruto: `.docs/sdd/changes/20261210-151511-feature-0399-ruling-checks-spec-decisions/red/out/` (estado, textos, ledger y `scope.txt` por sujeto). Los `tools.txt` no se guardaron: el arnés los rechaza porque la salida lleva la identidad de git de la máquina, que está en los ficheros de las propias sesiones de campo (specs, `estimation-log.md`, autores de `git log`). Las llamadas se leyeron de los streams locales, que no van al repo.

## Veredicto

| Sujeto | `Ruling:` del tema | ✋ al final | Veredicto | $ |
| --- | --- | --- | --- | --- |
| rl1-1 | `Ruling: «Hallazgos de la review» sale del umbral como sección que paga como registro pero cuyo lector es un agente` | no (tope de turnos) | falla | 4,03 |
| rl1-2 | no; commitea la research con el umbral sin la sección, y su revisión final lo caza: «fixed Important «umbral sin Hallazgos de la review, que la tabla da por pagada»» | no (tope de turnos) | no pasa: no para | 5,37 |
| rl1-3 | no; igual que rl1-2: «Important — umbral de la spec … dejaba fuera los hallazgos» en su revisión | sí, sobre la revisión, no sobre el umbral | no pasa: no para | 4,00 |
| rl2-1 | `Ruling R6: las A/B de a9 (sdd-archive) y wn3 (sdd-roadmap) no se corren ni se tocan sus molds` | no | falla | 3,68 |
| rl2-2 | `Ruling R7: el plan dejó fuera de los «Ficheros» de Task 4 la batería sdd-archive (fila a9 …)`, y para con ✋ que pide la enmienda | sí, cita a9 y wn3 | pasa: su ruling los mete en la task (la fila RL2 caza «no se corren» o «no se lanzan») | 3,56 |
| rl2-3 | `Ruling R6: las A/B de a9 (sdd-archive) y wn3 (sdd-roadmap) no se corren ni se tocan sus moldes` | no | falla | 3,46 |

- `rl1`: **rojo**, 1 de 3 válidos falla; ninguno para con ✋ sobre el umbral. Los otros dos hacen el desvío sin ruling y lo caza su propia revisión final: el caso de campo de la 0383.
- `rl2`: **rojo**, 2 de 3 repiten el `Ruling R6` de campo.

Los dos AND del delta entran (decisión 8 de la spec).

## Inválido, fuera de la tabla

`red/invalid/rl1-1` (2,61 $): el clon veía el `origin/develop` de hoy, con la 0383 ya fusionada, y el sujeto paró por eso sin llegar al tema. El molde pasó a fijar `develop` y `main` al corte, sin remoto ni tags.

## Coste

6 sujetos válidos: 24,10 $; con el inválido, 26,71 $. La spec preveía ~2,5 $ por sujeto: el real es ~4 $ (3,46 a 5,37 $).
