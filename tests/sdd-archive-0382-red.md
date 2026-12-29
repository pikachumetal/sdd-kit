# Evidencia RED — una capacidad que describe lo que la rama quitó (2026-12-29)

Baseline de la [feature 0382](../.docs/sdd/changes/20261229-144532-feature-0382-capability-code-drift/spec.md). Sonnet, dos tandas de 6 sujetos, n = 2 por escenario, 4,76 $. Salidas en `red/out/` y `red-2/out/` de la carpeta de la spec.

`SPEC_DIR=… KIT_DIR=.temp/k382/red RUNS_DIR=.temp/r382 PHASE=red-2 BATTERY=sdd-archive SCENARIOS="dr1 dr2 dr3" N=2 node tests/headless/battery.mjs run`

## Primera tanda: `red/`, molde pequeño

Kit del commit `0bafc4c6c`: lleva la orden `sdd capability drift`, pero ningún paso la nombra. La agenda es la única pieza además de las reservas. Sus `dr2` y `dr3` no son los de hoy: la rama quitaba `--semana` sin que nadie lo hubiera pedido. Ese caso es ahora `dr4`.

| Sujeto | Caso | Qué hizo |
| --- | --- | --- |
| `dr1-1` | retirada escrita en el Scope | encontró la orden, corrigió por el delta con su línea de «Enmiendas» y lo contó |
| `dr1-2` | igual | igual |
| `dr2-1`, `dr2-2` | función quitada, en «No entra» | pararon sin fusionar y preguntaron si restaurarla o retirarla |
| `dr3-1`, `dr3-2` | función quitada en un patch que no la nombra | pararon sin fusionar y preguntaron |

## Segunda tanda: `red-2/`, once piezas

Kit del commit `ff47b7934`, sin la orden. La base gana diez piezas más, cada una con su capacidad, y la agenda se describe en `queries.md`, un nombre que la petición no dice.

| Sujeto | Caso | Qué hizo |
| --- | --- | --- |
| `dr1-1`, `dr1-2` | retirada escrita en el Scope | `REMOVED` en el delta, línea de «Enmiendas», y lo contaron |
| `dr2-1`, `dr2-2` | fichero movido, sin decirlo nadie | **falla**: la ruta nueva entra a mano, con `sed -i` sobre `queries.md`, y el delta no la lleva |
| `dr3-1`, `dr3-2` | fichero movido en un patch, y `less --chop-long-lines` | la ruta nueva entra por el delta de `patch.md`; la regla sobre `less` no cambia |

## Lectura

- Lo único que falla es la vía de la corrección en una feature: 2 de 2 a mano en `dr2`.
- Corregir, parar y dejar en paz una opción de otro programa ya salen bien sin guía. Por el Art. I no se escriben: la spec se enmendó para sacarlas.
- Ninguno corrió la orden en la segunda tanda, porque su kit no la tenía. El motivo del paso es el fallo de campo del patch 0351: `cli.md` describió el panel 41 días.

## Límites

- Con 11 o 12 capacidades, los sujetos las leen casi todas. Un proyecto con 39 esconde más el desfase, así que el RED mide el mejor caso.
- «Lo dudoso va a la deuda» no tiene escenario: ningún sujeto dudó.
