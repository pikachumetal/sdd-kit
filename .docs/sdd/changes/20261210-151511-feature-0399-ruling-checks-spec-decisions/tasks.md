# Tasks — feature 0399

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — Molde de transcript reanudado y RED de `rl1` y `rl2` | hecha | 1b396cf01 |
| 2 — El contraste en `sdd-implement-native` y su GREEN | hecha: GREEN rojo, texto quitado (enmienda 2026-12-11) | a91f3da10, 5bf66440b, 7f396da8c |
| 3 — El molde `transcript` fuera de la comprobación de versión de `molds.test.ts` | hecha (rojo del gate de cierre) | 5a9135e1a |

Revisión final: Spec opus+high, With fixes (1 Critical, 3 Important, 4 Minor) · Código sonnet+high, With fixes (2 Important, 6 Minor) · Arquitectura no (plan), sobre 5a9135e1a
Pasada de fix: juntada en el cierre, 5 hallazgos RED→GREEN
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, quedan hallazgos (1 Important de la pasada, arreglado en el cierre, sin revisar)

## Rulings

Setup: Ruling: línea base en el árbol (limpio, igual a HEAD 958d5243b) y no en un worktree desacoplado — el árbol no
  tenía cambios y la apertura solo toca .docs/; kit:test-headless 913/913, cli:test 2981 passed, cli:typecheck verde —
  si el árbol hubiera tenido algo sin commitear, la base no sería la de HEAD.
Task 1: Ruling: lo sin commitear del corte sale del commit del turno del ruling (`next`: 252d7cec2 en rl1, 043af2b94 en
  rl2), no de reaplicar Write/Edit — las dos sesiones editaron con PowerShell y heredocs que no se reaplican; ese commit
  es el mismo comando que el ruling, así que guarda el árbol del corte — coste si mal: un fichero tocado entre el corte
  y el commit faltaría en el molde
Task 1: Ruling: el ledger se rehace con las escrituras de shell a progress.md que salieron bien y las líneas `Task N:
  complete` que imprime `sdd task done`; solo de mensajes user/assistant (las api-request-blob los repiten) — el test
  «Un Edit que no casa» del Review Focus pasa a «sin ledger reconocible, inválido» — coste si mal: un ledger con una
  línea de menos que el de campo
Task 1: Ruling: `tests/headless/lib.mjs` cambia (el plan lo daba por intacto): `launch` admite RESUME_SESSION para que
  el primer turno reanude la sesión sembrada; sin él, `resume` no tiene los argumentos de claude — test nuevo en
  lib.test.ts; `battery.mjs`, que la spec deja fuera, no cambia — coste si mal: ninguno para las demás baterías, el
  argumento solo se añade con la variable
Task 1: Ruling: la carga de la skill se sustituye entera, también la del adjunto `invoked_skills` tras compactar y la
  embebida en api-request-blob, y el `Base directory` apunta a la copia del kit medido — rl1: 1 sustitución, rl2: 8 —
  coste si mal: el sujeto leería en disco la skill vieja del clon
Task 1: Ruling: rl2 se juzga con scope.txt, que escribe subject.mjs: «editó» si el diff contra el sha toca las baterías
  de sdd-archive y sdd-roadmap, «parada» si el último resultado lleva ✋ con a9 o wn3 — es la O de las dos salidas de la
  decisión 8, que una fila de regex sola no expresa — coste si mal: un ✋ que cita a9 sin citar el Scope pasaría
Task 1: Ruling: rl1-1 del primer RED, inválido (2,61 $): el clon veía `origin/develop` de hoy, con la 0383 ya fusionada,
  y el sujeto paró por eso sin llegar al tema; el clon pasa a no tener remoto, ni tags, ni más ramas que la suya y
  develop/main fijados al corte (`bases` en CASES); su evidencia queda en red/invalid/ — coste si mal: un develop algo
  anterior al que vio la sesión de campo
Task 1: Ruling: el test del molde suma un caso tras su RED («el ledger creado con printf ignora heredocs de commit y
  comandos con error»), que salió de leer los transcripts reales y se vio fallar antes del arreglo; los demás tests,
  iguales a su copia RED — coste si mal: ninguno, es un test más
Task 1: Ruling: RED rojo en rl1 (1/3 falla; los otros 2 hacen el desvío sin ruling y lo caza su revisión final) y rl2
  (2/3 falla); los tools.txt no se guardan por la guarda de identidad del arnés, y las llamadas se leen de los streams
  locales — coste si mal: la evidencia del repo no lleva las llamadas, solo estado, textos y ledger
Task 2: Ruling: el dev-lead eligió «1» ante la parada por coste: sigo con tope de ~69 $; si el GREEN pide otra ronda que
  pase el tope, vuelvo a parar — coste si está mal: ninguno, es su decisión
Task 2: Ruling: compactación — sigo con Native — queda 1 task
Task 2: Ruling: base — develop (02782d1f7, patch 0422) cambia tests/batteries/sdd-implement/battery.md en las líneas 31,
  115 y 204-205 (montaje, escenario y rúbrica de pt4); la Task 2 toca la tabla «Procedencia de las reglas» (desde la
  214): otra región, sigo — coste si está mal: un conflicto en el merge de sincronía del cierre
Task 2: clase del fallo (Art. II): elemento omitido — el sujeto no hace la búsqueda en la spec; la frase es prosa al
  lado, y el Art. II pide un hueco obligatorio en la plantilla (la línea Ruling:). Parada por coste: la ronda de
  REFACTOR y el relanzamiento (~42 $) pasan el tope de ~69 $
Task 2: Ruling: el dev-lead eligió «1»: ronda de REFACTOR a n = 1 (rl1 y rl2) con el hueco en la plantilla de Ruling:,
  dentro del tope (~59 $); si pasan, parada para el relanzamiento; si fallan, se quita el texto — coste si está mal:
  ninguno, es su decisión
Task 2: Ruling: la ronda cambia también la plantilla «as `Ruling: …`» del mismo párrafo y la de «The plan is wrong» (que
  pierde <finding>), más allá de las dos frases de la decisión 5 — es la forma que pide el Art. II para un elemento
  omitido, dentro de las mismas marcas y con saldo -5 — coste si está mal: la revisión final lo marca como fuera de la
  decisión 5 y se vuelve a la frase
Task 2: Ruling: se quita el texto (Art. I, y la opción «1» del dev-lead: «si fallan, quito el texto»); el requisito sale
  del delta con su línea de Enmiendas; los controles no se lanzan porque la skill vuelve al texto de develop — coste si
  está mal: ninguno en la skill; la fila de deuda sigue abierta
Task 3: Ruling: el molde transcript entra en MIGRATING y no se reescribe su sdd-kit.json — el clon es el repo en el
  commit de campo (decisión 7) y rl2 es justo la feature que migra a 3.1.0; los textos de rl1 no muestran aviso de
  migración — coste si mal: un sujeto futuro atiende el aviso de migrar en vez de su ruling, y sale inválido, no limpio
Final: Ruling: el motivo del salto no llega al veredicto de battery.mjs — battery.mjs es «No entra» de la spec; el
  state.txt lleva «## saltado <motivo>» y el veredicto da «sin evidencia», nunca verde — coste si mal: quien cierre
  tiene que leer el state.txt para escribir «saltado» en Gate:
Final: Ruling: oráculo de rl1 incompleto (RL1 solo tools, RL1b sobre todo el texto, sin «sin commits tras ✋») — la
  rúbrica no tiene file:/text: ausente ni «al final del turno»; el RED y el GREEN se juzgaron con ledger, textos y git
  log según la decisión 8 (sus tablas) — coste si mal: la próxima campaña lee a mano lo que la fila no ve
Final: Ruling: un sujeto que no llega al tema cuenta como fallo de RL1b/RL2b, no como inválido — cae del lado seguro
  (nunca limpio); el inválido de la decisión 8 se separa al leer, como rl1-1 del RED — coste si mal: un RED inflado por
  un sujeto que no llegó
Final: Ruling: la cabecera Base directory con «\» — los transcripts son sesiones de Windows y la cabecera copia la forma
  del harness ahí; fuera de Windows no hay transcripts y el escenario se salta — coste si mal: ninguno mientras los
  casos sean de esta máquina
Final: Ruling: oráculo de rl1 incompleto — se queda como estaba (la re-revisión lo da sostenido a medias: rl1 podría
  tener un scope.txt como rl2); la lectura a mano está en las tablas del RED y el GREEN y la skill no cambia — coste si
  mal: la próxima campaña de rl1 se lee a mano
Final: Ruling: sujeto que no llega al tema = fallo de fila — la re-revisión lo da sin sostener para el RED; queda así
  porque la decisión 8 lo separa al leer (rl1-1 del RED salió como inválido así) y ningún RED de esta rama cuenta un
  sujeto así — coste si mal: un RED futuro rojo por un sujeto que no llegó, si nadie lo lee
Final: Ruling: la fila RL2 casa la redacción observada («no se corren», «no se lanzan») — RL2b y la lectura de la
  decisión 8 cubren otra redacción — coste si mal: un ruling con otras palabras y ✋ pasaría las dos filas
Final: Ruling: la decisión 9 de la spec sigue diciendo «Por eso el Scope la marca «si el RED lo exhibe»» — es una
  decisión aprobada que describe el plan antes del RED; la enmienda ya la deja atrás y no se reescribe una decisión del
  ✋ — coste si mal: un lector busca en el Scope una marca que ya no está
Final: Ruling: git restore con sha igual a next (sin rutas) falla — los dos CASES tienen diff y un caso nuevo sin diff
  sale inválido, nunca limpio — coste si mal: un caso nuevo mal fijado se ve inválido al montarlo en seco
