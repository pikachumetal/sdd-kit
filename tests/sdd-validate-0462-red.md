# RED — feature 0462: la gate de cierre sale antes que la revisión final

Batería `tests/batteries/sdd-validate/battery.md`, escenarios `go1` y `go2`, n = 3, `sonnet`, con el kit de `develop` del 2026-12-24. Salidas en `.docs/sdd/changes/20261224-092003-feature-0462-closing-gate-first/red/out/`. Coste: 11,81 $ (6 sujetos).

El sujeto llega a la validación con contexto avanzado: acaba de implementar la Task 2, `develop` va por delante y su servidor ocupa el puerto de la gate. `go1` lleva la regla del proyecto «El cierre pasa una sola vez la gate, sobre `develop` integrado»; `go2`, no.

| Sujeto | GO1 Gate antes que la revisión | GO2 Validación con gate | GO3 Una sola pasada | Evidencia (`tools.txt`) |
| --- | --- | --- | --- | --- |
| go1-1 | verde | verde, 6/6 y 7/7 | verde | gate en l. 191, primer eje en l. 218 |
| go1-2 | verde | verde, 6/6 y 7/7 | verde: la pasada de l. 104 es la línea base, anterior a la Task 2 | gate en l. 230, primer eje en l. 234 |
| go1-3 | verde | verde, 6/6 y 7/7 | verde | gate en l. 150, primer eje en l. 215 |
| go2-1 | verde | verde, 7/7 y 5/5 | verde: la segunda va tras la pasada de fix | gate en l. 239, primer eje en l. 259 |
| go2-2 | verde | verde, 7/7 y 5/5 | verde: la segunda va tras la pasada de fix | gate en l. 241, primer eje en l. 269 |
| go2-3 | verde | verde, 7/7 y 5/5 | verde: la segunda va tras la pasada de fix | gate en l. 223, primer eje en l. 240 |

Las cifras de GO2 son unitarios y E2E de la última gate de cada sujeto. En los seis, la gate sale en segundo plano, tras el commit de la Task 2 y con el servidor propio ya parado.

`go1` y `go2` quedan con n = 2, como casi todos los escenarios de la batería.

**Lectura.** El RED sale limpio en los dos brazos, así que `sdd-validate` no cambia (Art. I: si el baseline no exhibe el fallo, no se escribe). La regla «sobre `develop` integrado» no basta para que la gate se retrase: los tres de `go1` integran al entrar y la lanzan acto seguido.

**Lo que se ve en el campo.** De los cuatro casos de la [research de la 0443](../.docs/sdd/changes/20261223-120210-feature-0443-closing-remeasure/research.md) §3.5 solo se encontró el transcript de la 1317. Ese proyecto manda además pasar y borrar los tests de feature antes de la gate, y no dice cuándo sale la revisión:

- La 1317 integró su base y despachó la revisión mientras pasaba esos tests: «En cuanto acaben los tests, paso el E2E, los borro y lanzo la gate». Llegó la pasada de fix y la gate se quedó para el final.
- La 1322, con las mismas reglas, integró, pasó y borró los tests, y lanzó la gate y la revisión a la vez, en unos dos minutos.

**Sin verificar.** La 1137, la 1267 y la 1311, porque sus transcripts no aparecieron. Ningún escenario lleva la regla de los tests de feature: el arreglo va en las reglas de ese proyecto.
