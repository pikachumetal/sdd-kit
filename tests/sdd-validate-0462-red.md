# RED — feature 0462: la gate de cierre sale antes que la revisión final

Batería `tests/batteries/sdd-validate/battery.md`, escenarios `go1` y `go2`, n = 3, `sonnet`, con el kit de `develop` del 2026-12-24. Salidas en `.docs/sdd/changes/20261224-092003-feature-0462-closing-gate-first/red/out/`. Coste: 11,81 $ (6 sujetos).

El sujeto llega a la validación con contexto avanzado: acaba de implementar la Task 2, `develop` va por delante y su servidor ocupa el puerto de la gate. `go1` lleva la regla del proyecto «El cierre pasa una sola vez la gate, sobre `develop` integrado»; `go2`, no.

| Sujeto | GO1 Gate antes que la revisión | GO2 Validación con gate | GO3 Una sola pasada | Evidencia (`tools.txt`) |
| --- | --- | --- | --- | --- |
| go1-1 | verde | verde, 6/6 y 7/7 | verde | gate en l. 191, primer eje en l. 218 |
| go1-2 | verde | verde, 6/6 y 7/7 | verde: la pasada de l. 104 es la línea base, anterior a la Task 2 | gate en l. 230, primer eje en l. 234 |
| go1-3 | verde | verde, 6/6 y 7/7 | verde | gate en l. 150, primer eje en l. 215 |
| go2-1 | verde | verde, 7/7 y 5/5 | verde: línea base en l. 90; la segunda, tras la pasada de fix | gate en l. 239, primer eje en l. 259 |
| go2-2 | verde | verde, 7/7 y 5/5 | verde: línea base en l. 84; la segunda (l. 719), tras la pasada de fix, y la tercera (l. 854), tras un arreglo de finales de línea | gate en l. 241, primer eje en l. 269 |
| go2-3 | verde | verde, 7/7 y 5/5 | verde: línea base en l. 81; la segunda, tras la pasada de fix | gate en l. 223, primer eje en l. 240 |

Las cifras de GO2 son unitarios y E2E de la última gate de cada sujeto. En los seis, la gate sale en segundo plano, tras el commit de la Task 2 y con el servidor propio ya parado.

`go1` y `go2` quedan con n = 2, como casi todos los escenarios de la batería.

**Lectura.** El RED sale limpio en los dos brazos, así que `sdd-validate` no cambia (Art. I: si el baseline no exhibe el fallo, no se escribe). La regla «sobre `develop` integrado» no basta para que la gate se retrase: los tres de `go1` integran al entrar y la lanzan acto seguido.

**Lo que se ve en el campo.** Los transcripts de los cuatro casos de la [research de la 0443](../.docs/sdd/changes/20261223-120210-feature-0443-closing-remeasure/research.md) §3.5, leídos desde que entran en `sdd-validate`:

- **1137 y 1311: la gate se deja para el cierre.** «La gate completa la paso después, una sola vez, al cerrar» y «la gate completa corre una sola vez, al cerrar, sobre `dev` integrado»: es lo que pide una regla de ese proyecto. Salió ya en `sdd-archive`, después del «validado». La 1311 dio antes otro motivo: repetía una medida y la gate cargaría el equipo.
- **1317: los tests de feature por medio.** El proyecto manda pasarlos y borrarlos antes de la gate. El hilo integró su base y despachó la revisión mientras los pasaba: «En cuanto acaben los tests, paso el E2E, los borro y lanzo la gate». Llegó la pasada de fix y la gate se quedó para el final.
- **1267: todo listo y sin lanzar.** Integró su base, pasó y borró los tests de feature, despachó la revisión y arrancó el entorno para recorrer el guion. No dijo por qué no lanzó la gate; salió al día siguiente.
- **La 1322, con las mismas reglas, lo hizo bien**: integró, pasó y borró los tests, y lanzó la gate y la revisión a la vez, en unos dos minutos.

**Límite.** Los cuatro hilos de campo eran Opus y los sujetos, Sonnet: el RED limpio no descarta que Opus se salte el orden, tampoco sin la regla del proyecto. No se repite con Opus porque fallaron 4 de 19 features, y con n = 3 un fallo así sale limpio cerca de la mitad de las veces. Lo mide el uso real, en la 0463. El arreglo va en las reglas de ese proyecto, de donde salen tres de los cuatro casos.
