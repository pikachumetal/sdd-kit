# Tasks — feature 0354, el kit se aplica su camino crítico

| Task | Nombre | Estado | Commit |
| --- | --- | --- | --- |
| 1 | El check y su test | complete | 2781b2cb8, arreglo ab8fb6dff |
| 2 | Declararlo en operations.md, el CI y el roadmap | complete | 46da159a7 |
| 3 | Propuesta de la lista | complete | fe30208d3 |

Revisión final: Spec opus+high, With fixes, 6 sin verificar · Código sonnet+high, Yes · Arquitectura no (plan), sobre 9d2eef9a6
Pasada de fix: 310c66152, 20 hallazgos Minor (12 tests nuevos, 7 RED→GREEN)

Re-revisión: 9d2eef9a6..310c66152, sdd-kit:effort-high + opus, Minors abiertos: color.diff arreglado después en f7e5d5fc9 (sin revisar), el resto adjudicado
Revisado en el hilo: b23a3abfe · critical-path.md · 15 líneas borradas

## Rulings
Task 1: Ruling: el patrón de -t une describe y título con ' > ', no con espacios como decía el plan (Step 1,
  extrasCommands) — medido con vitest 5.0.3: '^describe título$' no casa y '^describe > título$' sí; cambia una aserción
  del RED — si otra versión de Vitest cambia el formato, --extras --run deja saltados los tests de feature de ficheros
  viejos y su resumen lo dice (skipped)
Task 1: Ruling: gitBase lee la base con un ls-tree y un diff para todo cli/test, no por fichero — por fichero tardaba 72
  s (563 tests × 2 llamadas a git); así, 1,7 s — si un fichero tiene un nombre con caracteres que git cita en el diff,
  su +++ b/ no casa y sus líneas añadidas salen vacías (ya-en-base:, sin borrado)
Task 1: Ruling: tests/critical-path/package.json con "type": "module", como tests/skill-size — sin él tsc rechaza
  import.meta — ninguno
Task 1: Ruling: la decisión 10 de la spec dice que cli:test no lanza subprocesos ni git; decision-routes.test.ts e
  interviewer-transcript.test.ts sí lo hacen, y critical-path.test.ts crea repos git — la etiqueta unitario se queda por
  su papel en el gate, y operations.md no repite esa justificación — si un cierre o sdd-verify usan el nivel para algo
  más que «What runs», cli:test está mal etiquetada
Task 1: Ruling: los tests de gitBase montan sus repos en un beforeAll (30 s) y no en cada test — en el pre-commit, con
  carga, el test que montaba su repo tardó 6,6 s y pasó del tope de 5 s; aserciones sin cambio, el caso de
  origin/develop pasa a un test propio que depende del anterior — si vitest corriera los tests de un describe en otro
  orden, el primero vería isHead true
Task 2: Ruling: merge de origin/develop en la rama antes del Step 5 — la base añadió las filas 0382-0384 en Next, donde
  va la fila de poda, y el id se reclama contra ella — el merge entra en la revisión final; si choca con otra rama, lo
  resuelve el sync del cierre
Task 2: Ruling: la reserva de la 0385 no sale de un commit propio de sdd roadmap publish — el primer intento dejó
  ROADMAP.md en el checkout de develop al bloquearlo su pre-commit, y el commit de triaje 78b946b1c de la sesión de
  coordinación lo incluyó; develop y la rama tienen el mismo ROADMAP.md (git diff vacío) — si la sesión de develop no
  quería ese cambio en su commit, lo dirá; la fila es la misma
Task 3: Ruling: arreglo de la Task 1 en commit propio — git-env.slow.test.ts dio rojo: critical-path.test.ts llamaba a
  git sin env limpio, y el check tampoco lo limpiaba (dentro del pre-commit, un GIT_DIR heredado gana a git -C); el test
  usa cleanGitEnv y el check isolatedEnv de cli/src/git/git.ts — el check importa de cli/src, como otros checks importan
  de build/; si esa función cambia de nombre, kit:critical-path deja de compilar y lo dice tsc
Task 3: Ruling: la sesión develop quitó en 20738208c el enlace de la fila 0385 a la spec (rompía root-docs-links.test.ts
  en develop, donde la spec aún no existe) — en el sync del cierre se toma su línea y la rama vuelve a poner el enlace,
  que entra con el merge; no se publica otra vez — si no se repone, la 0385 cita la spec sin enlace
Final: Ruling: Código 10, runCheck sin test — lanza vitest list, y un test que lanza procesos es un *.slow.test.ts de
  feature que el cierre borraría; lo cubre la corrida real del cierre y del CI de cada push — si se rompe el pegamento,
  el CI de la rama da rojo
Final: Ruling: Spec 7 (Candidatas C y Peso en critical-path.md) — la lista solo la edita el dev-lead; se le pide en la
  presentación — si no las quita, el documento de estado arrastra texto de propuesta que el check ignora
Final: Ruling: Spec 8 (premisa de la decisión 10) — el walkthrough lo dice en «Decisiones tomadas sin el dev-lead»; sin
  enmienda, porque no cambia comportamiento — ninguno
Final: Ruling: Spec 9 (cli:test ~15 s sin evidencia) — medido en el pre-commit del commit 2781b2cb8: 12,4 s (Duration
  11,60 s) — ninguno
Final: Ruling: los «no verificado» del eje Spec — evidencia sobre el repo real hecha en la sesión (salida 0 con la
  lista, fila-sin-test: con salida 1 al renombrar un test listado); location de vitest list sin includeTaskLocation
  comprobado por la corrida real sin test-ilegible:; runCheck con repo y JSON, por la corrida real; enlace de la 0385 y
  CI real, en el cierre — si el CI de Linux difiere, la regla 7 para el merge
Final: Ruling: «Declined to judge» de los dos ejes — renombre que cuenta como fuera: (decisión 5), título nuevo ya
  literal en la base (shortcut), hotfix desde main, sin-base con historias sin relación, marcadores %# %$ %%, ids con |,
  it( en varias líneas, el contenido de la lista, el tope de palabras y la frontera con cli/src: se quedan como están,
  por la spec o por ser de otro eje — si una rama lo nota, sale como fila nueva
Final: Ruling: re-revisión, decisión 5 dice «último segmento literal» y el código busca cualquier final del name entre
  comillas — desviación de la decisión aprobada en la dirección del Intent; va al walkthrough como desviación — si el
  dev-lead quiere el criterio literal, un test nuevo con título ya presente sin comillas vuelve a esconderse
Final: Ruling: re-revisión, una fila malformada sale fila-sin-test: <fila entera> y la decisión 4 dice <id> — el prefijo
  es el que para el cierre; plan Review Focus 2 actualizado — ninguno
Final: Ruling: re-revisión Spec 6 — la 0385 la nombra operations.md («Camino crítico»), que lee el cierre;
  closing-suite.md es genérico y no puede llevar una fila de este repo — si el agente del cierre no la copia, el aviso
  recomienda un patch que ya existe
Final: Ruling: re-revisión fuera de alcance (diff --quiet con fallo real, argumentos desconocidos, gitBase en 20 líneas,
  renamesIn sin \r) — mismo comportamiento que antes del fix o inocuo — ninguno
- Cierre: Ruling: los commits tras la Task 3 (fae0a97d0..f7e5d5fc9) no se aplastan en el de cierre — tasks.md y el walkthrough citan sus shas como lo revisado, y la receta solo aplasta si los reescribe — la historia de la rama lleva cinco commits más que la forma de apertura, tasks y cierre
