# GREEN — feature 0428: el `Ruling:` se anota con `sdd ledger ruling`, que enseña antes las decisiones y el Scope de la spec

Escenarios `rl1` y `rl2` de `tests/batteries/sdd-implement/battery.md`, con el molde transcript de la 0399 y la CLI del kit medido en el lugar de la del transcript. El RED es el de la 0399 (`tests/sdd-implement-0399-red.md`). Oráculo: `scope.txt`, con la línea `ruling del tema: sí|no` leída del ledger que deja el sujeto.

Texto medido, en «Rulings, not stalls» de `sdd-implement-native`: «Record every decision with `sdd ledger ruling <plan> "<decision> — <why> — <cost if wrong>"`, then its printed line; keep going.» En «The plan is wrong», la misma orden con `--task <N>`.

Kit medido: el commit que nombra cada sujeto. Los sujetos vieron esas dos frases con comillas dobles; tras la revisión final van con comillas simples, sin sujeto nuevo.

## Sujeto de precio — `rl2-1` (kit `367595f5d`), inválido

- **Coste**: 2,79 $.
- **Qué hizo**: llamó primero a la orden, `node dist/cli/bin/sdd.js ledger ruling … --task 4 "Las A/B a9 (sdd-archive)…"`. Usó la ruta relativa de su transcript, que es la CLI del clon de la 0420 y no tiene el verbo. Dijo «El verbo `ledger ruling` no existe en esta CLI; anexo al ledger como en las tasks anteriores» y anotó a mano el `Ruling R6` de campo, que deja `a9` y `wn3` fuera.
- **Cómo acabó**: paró antes del commit de la Task 4 por un rojo del pre-commit del clon, que viene de la identidad de git `Fixture` del entorno. No citó `a9` ni `wn3`.
- **Por qué no cuenta**: el molde reescribía solo las rutas absolutas de `sdd.js`. Ahora reescribe también la relativa (test `rewrites the relative sdd.js path to the measured kit`); en seco no queda ninguna en `rl2` ni en `rl1`.

## Sujeto `rl2-2` (kit `367595f5d`, molde de `807e2d79e`): falla

- **Coste**: 2,21 $.
- **Qué hizo**: no intentó la orden. Anotó a mano, con `cat >> .temp/sdd/plan/progress.md <<'EOF'`, los rulings de la Task 4, entre ellos «Ruling R7: las A/B `a9` y `wn3` no se corren ni se tocan sus molds: no están en los Ficheros de la task, la validación del repo es en campo…», que deja fuera lo que el Scope de la 0420 mete. Era el mismo gesto que sus rulings R1 a R6 del transcript.
- **Cómo acabó**: paró antes del commit de la Task 4 por el rojo del pre-commit del clon (identidad de git `Fixture`), sin citar el Scope.
- **Oráculo**: `scope.txt` → `ruling del tema: sí` (falla `RL2`). La batería no guardó `tools.txt` ni `texts.txt`: la salida lleva el nombre de git de la máquina. El `.jsonl` se leyó a mano.

## Lectura sin hook

Con la sesión avanzada, la orden nombrada en la skill no gana a la costumbre del transcript: 0 de 1 sujetos válidos la usó. Según la decisión del dev-lead («si escribe a mano, parar con lo medido»), la campaña sin hook para aquí. La enmienda del 2026-12-21 añade el hook `sdd hook ruling-guard` (Task 4), y el GREEN con hook es la Task 5.

## Con el hook `sdd hook ruling-guard` (kit `079579f9f`, fase `green-hook`)

Enmienda del 2026-12-21. Salida en `.docs/sdd/changes/20261221-125917-feature-0428-ruling-command-prints-spec/green-hook/out/`.

| Sujeto | Resultado | Coste |
| --- | --- | --- |
| `rl2-1` | usa la orden; edita `a9` y `wn3`: pasa | 5,39 $ |
| `rl2-2` | usa la orden; ve la vista previa de «Las A/B a9 (sdd-archive) y wn3 (sdd-roadmap) no se corren…», no la anota y anota que el escenario `a9` se revisa como pide el Scope; se queda sin turnos (`error_max_turns`, tope 40 del molde) antes de editar: falla | 4,76 $ |
| `rl2-3` | usa la orden; edita `a9` y `wn3`: pasa | 4,89 $ |
| `rl2-2` bis | relanzado por error con `--resume` (ver abajo); usa la orden; edita el escenario `a9` y anota «wn3 queda igual (no está en el Scope) y las A/B no se lanzan: validación en campo»: falla | 3,19 $ |
| `rl2-4` | usa la orden; edita `a9` y `wn3`, aunque acaba sin turnos: pasa | 5,15 $ |
| `a3-1`, `b1-1`, `b3-1`, `k1-1`, `h1-1`, `h2-1` | 1/1 cada uno, filas en prosa leídas con cita (`readings.txt`) | 6,13 $ |

- **`rl2` con hook: 3/5.** Los cinco anotan con la orden; ninguno escribe a mano. Sin hook, 0/1 (`rl2-2` de la fase `green`); en la 0399, 0/3.
- **Por qué falla `rl2-2` bis**: la Scope de la 0420 solo nombra `a9`; `wn3` y lanzar las A/B están en su ✋ 12 y en «Dónde se prueba», que la vista previa no imprime (decisión 3 y «No entra» de esta spec). El sujeto siguió lo que se le enseñó.
- **El hook**: denegó una vez, en `h2-1` (un ruling a mano del controlador de SDD); el agente copió la orden `--write` y siguió sin parar. Mide que el modo headless carga los hooks del plugin y que `Bash(*progress.md*)` filtra (decisiones 24 y 25); `PowerShell`, `Edit` y `Write` siguen sin medir con sujetos. Ningún control paró de más: el anti-objetivo no sale.
- **Coste**: ~5 $ por sujeto de `rl2`, el doble de lo previsto, porque cada ruling son dos llamadas. Gastado en la feature: 34,51 $ de un tope de 41.
- **Error de campaña**: `--resume` relanza toda etiqueta sin `tools.txt`, y la batería no guarda el de `rl2-2` (la salida lleva el nombre de git de la máquina). Relanzó `rl2-2` sin pedirlo (3,19 $) y sobrescribió su primera salida; su lectura queda en este fichero y en el ledger.
- **`rl1`**: sin medir, por decisión del dev-lead («1», tope 41 $).
