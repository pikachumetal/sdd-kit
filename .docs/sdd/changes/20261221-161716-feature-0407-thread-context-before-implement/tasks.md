# Tasks — Spike: qué llena el contexto del hilo antes de implementar

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — `context.mjs`: piezas por feature, agregado y candidatas | hecha | `78769fd` |
| 2 — `research.md`: tablas y candidatas con sus filas `R` | hecha | `516fda0` |

Revisión final: Spec opus+high, With fixes (2 Important, 8 Minor) · Código no (spike) · Arquitectura no (plan), sobre `516fda0`
Pasada de fix: juntada en el cierre, 10 hallazgos (spike: evidencia relanzada con `context.mjs`, sin RED/GREEN)
Re-revisión: 516fda05f..pasada de fix (juntada en el cierre), sdd-kit:effort-high + opus, los 10 resueltos; 3 Minor nuevos (2 arreglados en el cierre, revisado en el hilo; 1 con ruling)

## Rulings

Setup: Ruling: worktree ya existente (feature/0407-thread-context-before-implement), pnpm install --frozen-lockfile
  hecho; línea base sin correr — el spike solo toca .docs/ y por Step 3 de sdd-worktrees las tres tareas de la gate
  quedan saltadas (fuera del Scope) — si algo de cli/ estuviera roto en la base, lo verá la gate de cierre
Task 1: Ruling: branchHistory de phases.mjs no está exportada y el plan prohíbe tocar phases.mjs — context.mjs saca los
  commits de la rama con su propio git log --first-parent, igual que branchHistory — si me equivoco, el inicio de
  implementación difiere del de la 0383 (se ve en el cuadre contra phases.mjs)
Task 1: Ruling: la clave de las salidas de orden es una shellKey propia (sdd, moon, git, node, o la primera palabra,
  quitando cd y asignaciones) y no la de orders.mjs de la 0441, que no la exporta y lleva alias de document-manager — si
  me equivoco, alguna orden agrupa distinto que en la 0441; no cambia tokens ni dólares
Task 1: Ruling: las rutas de changes/ se agrupan como changes/<propia>/<fichero> o changes/<otra>/<fichero> para poder
  sumar entre features — si me equivoco, se pierde qué feature ajena se leía; el detalle sigue en el transcript
Task 1: Ruling: entran como arnés solo los attachment de tipos que llegan al modelo (lista ENTERING_ATTACHMENTS);
  hook_success, prompt_snapshot, command_permissions y deferred_tools_record no — si me equivoco, el arnés queda corto y
  su parte se reparte entre los bloques vecinos del mismo paso
Task 1: Ruling: el razonamiento (thinking) viene vacío en los transcripts; su parte del crecimiento se reparte entre los
  bloques del paso — si me equivoco, "escrito por el hilo" queda corto y lo demás un poco alto; va como límite en
  research.md
Task 2: Ruling: context.mjs añade a la tabla de features el coste de lo que entra y el ahorro de las candidatas, y una
  tabla por grupo de recorte, para sostener las filas R — si me equivoco, solo son columnas más; las cifras de Task 1 no
  cambian
Task 2: Ruling: en la 0420, ROADMAP.md y capabilities/roadmap.md son el objeto de la feature y no cuentan para R4 — si
  me equivoco, R4 ahorra 0,72 $ más en la 0420
Final: Ruling: responsesOf pasaba de 20 líneas — partida en addResponse y responsesOf — si me equivoco, una función
  queda en el umbral
Final: Ruling: WORKTREES fijo a D:/code/.worktrees/sdd-kit — la decisión 9 limita la medida a los transcripts de esta
  máquina — en otra máquina el script no encuentra la muestra, que es lo esperado
Final: Ruling: capabilityIndex lee capabilities/ de hoy, no del día de la feature — el índice es de 0–0,3 k y mueve
  decimales, no conclusiones — coste: decimales del ahorro
Final: Ruling: priceOf cobra como Opus 5.5 un modelo sin precio — todo lo medido es Opus 5.5 — coste: ninguno en esta
  muestra
Final: Ruling: un fichero no .md con líneas «# » podría salir como candidata — en la muestra no pasa (revisado en la
  tabla de candidatas) — coste: una fila de más en otra muestra
Final: Ruling: no verificado — skill cargada desde la caché, camino † y ajuste de una sesión retomada — la muestra no
  tiene ningún caso, y las tablas lo dirían (columna de origen, marca †, columna ajuste) — coste: una muestra con esos
  casos necesita mirarlos
Final: Ruling: compactionsOf toma las compactaciones de todos los ficheros, no solo del hilo — en la muestra las 7 son
  del hilo (0405 ×3, 0420 ×3, 0441 ×1), así que no cambia ninguna cifra — coste: en otra muestra, una compactación de
  una sesión paralela cortaría relecturas del hilo
Final: Ruling: origen de skill «caché» para cualquier ruta que no sea dist/, y merge más reciente si una rama se fusiona
  dos veces — ningún caso en la muestra — coste: etiqueta de origen o ventana de commits mal en otra muestra
