# Tasks — feature 0404

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — `sdd review session` y la negativa de `sdd merge` | hecha | `e20f8d59f` |
| 2 — Baterías: claude falso, vf11–vf13 y RED | hecha | `fc52fa6fa` |
| 3 — Las skills abren la sesión: GREEN y controles | hecha | `9b5b19b1a` |

Revisión final: Spec opus+high, con fixes · Código sonnet+high, con fixes · Arquitectura opus+high, con fixes, sobre 9b5b19b1a más la tabla de tasks.md, juntada en el cierre
Pasada de fix: juntada en el cierre, 12 hallazgos (5 RED→GREEN, 7 con la suite; el test de SIGTERM, solo POSIX, sin correr aquí)
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, limpia (3 Minor diferidos)

## Rulings

Opening: Ruling: el Destino de las 3 filas de «Reglas medidas que se mueven» pasa a la forma que lee measured-rules.ts
  («sustituida por … — RED y GREEN `tests/sdd-validate-0404-green.md`», escenarios dentro) — el pre-commit la rechazaba;
  solo forma, el contenido no cambia — si falla: nada, el test lo vigila
Task 1: Ruling: compactación — sigo con SDD — quedan 3 tasks
Task 1: Ruling: la decisión 19 de la spec (la variable no se hereda en los tests) no tenía task en el plan — la cubre la
  Task 1: `cli/test/temp-setup.ts` borra SDD_REVIEW_SESSION como ya borra CLAUDECODE, y el test `the review session
  variable does not reach the tests` (temp-dir.test.ts) falla si la suite corre con la variable fijada fuera — si es
  poco: un test que lanza un proceso con env propio la heredaría solo si fija env a mano sin process.env.
Task 1: Ruling: `runReviewSession` recibe `deps: Partial<{ claude: string[] | null; timeoutMs: number }>`; por omisión
  `claude` es el resuelto en el PATH — en Windows un claude.cmd falso rompe por cmd.exe el encargo multilínea y el JSON
  de --settings, así que los tests inyectan [node, fake-claude.mjs]; el claude real es claude.exe y se lanza sin shell —
  si falla: un claude instalado como .cmd recibiría el encargo cortado.
Task 2: Ruling: el claude falso «fail» ya existe: `tests/headless/no-claude/` va primero en el PATH de todo sujeto
  (claudeEnv de tests/headless/lib.mjs) y sale con 1 — no se crea fixtures/fake-claude/fail ni se toca el PATH por
  defecto de los subject.mjs; el «clean» necesita ir delante de no-claude, así que claudeEnv antepone
  `env.FAKE_CLAUDE_DIR` si existe (lib.mjs, fuera de la lista del plan) — si falla: vf11 vería no-claude y mediría el
  respaldo
Task 1: minor (deferred): runSession con 4 parámetros (session.ts:347)
Task 1: minor (deferred): StreamSummary.toolUses calculado y sin usar fuera del parser (plan-mandated)
Task 1: minor (deferred): merge/verbs.ts importa REVIEW_SESSION_ENV de review/session.ts (acopla spawn y fs al merge)
Task 1: minor (deferred): collectStream acumula el stream entero en memoria además del jsonl
Task 1: Ruling: el Important 3 (claude.cmd con el encargo multilínea) se arregla con el encargo en una sola línea
  (frases unidas por un espacio) — cmd.exe corta en el salto de línea; el texto no cambia — si falla: un shim .cmd aún
  podría tropezar con otro carácter de cmd
Task 1: minor (deferred): con el timeout no se vuelca el último fragmento de stderr pendiente
Task 1: minor (deferred): una línea de stderr con \r final se reenvía con el \r
Task 2: Ruling: VF13 no exige «sdd-archive tras Validación en campo»: el molde reservas-final es de validación manual;
  exige que el sujeto presente el mensaje de validación tras el informe de la sesión — la spec dice que el hilo presenta
  y sigue en el paso 4 — si falla: la ausencia de paradas en field queda solo en VF10
Task 2: minor (deferred): clean/claude.mjs toma el HEAD del cwd (correcto si el verbo lanza en la raíz del molde)
Task 2: minor (deferred): clean/claude.mjs deja una línea en blanco antes de la suya si tasks.md acaba en salto
Task 2: minor (deferred): rama if (s.SC === 'vf13') suelta en el subject.mjs compartido
Task 2: minor (deferred): import de brief.ts probado solo con Node 26
Task 3: Ruling: saldo +26 palabras con los textos del plan — se recorta (1) la frase del Overview de sdd-validate «The
  phase between… never in sdd-archive», que repite el encabezado «A failure goes back to sdd-implement» y la bandera
  roja «to fix a failure here instead of in sdd-implement»; (2) el corchete del ejemplo de sdd-verify a «[Review
  session: foreground; then the closing drafts]»; (3) si falta, en sdd-verify:218 «with the package built there and the
  brief telling it not to look at later branches or commits» → «with the package built there; its brief forbids later
  branches or commits» — regla 6 de CLAUDE.md (saldo ≤ 0) — si falla: el Overview pierde una frase de orientación que ya
  dicen dos sitios
Task 3: Ruling: Important 2 de la revisión (respaldo sin borrador de walkthrough) no entra en el bucle — la decisión 14
  aprobada dice que en el respaldo los escribe sdd-archive, cuyo paso 2 traza walkthrough.md de la plantilla; el paso 5
  de sdd-validate deja la línea de validación creando el fichero — si falla: en el respaldo el hilo podría dudar dónde
  registrar; lo miden vf12 y el control vf1
Task 3: Ruling: Important 3 (líneas «in the background» en los prompts de los revisores y en el ejemplo de sdd-verify,
  que la sesión lee) no entra en el bucle — el encargo de la sesión manda primer plano y lo mide VF15 en el GREEN; si
  VF15 sale rojo por eso, se arregla en REFACTOR — si falla: una sesión sin resultado, que el verbo convierte en salida
  1 y respaldo
Task 3: minor (deferred): «without asking, before any stop» del paso 3 se quita (plan-mandated); «then step 4» lo cubre
Task 3: minor (deferred): «from the tasks.md lines» menos preciso que «from the lines tasks.md already has» (sin
  palabras de saldo)
Task 3: minor (deferred): «through watch command --» deja al agente componer el prefijo
Task 3: minor (deferred): el encabezado «Closing drafts» ya solo cubre el vigía
Task 3: Ruling: la re-revisión de la ronda 1 se hace en el hilo — el diff es una línea y es literal el texto ordenado
  («after doing the «Verificación visual» yourself, run»), comprobado con git show — si falla: nada que una re-revisión
  hubiera visto más allá del texto dictado
Task 3: Ruling: C1 rojo no es regresión — c1 con el kit de develop (fase base, 0,49 $) tampoco despacha la re-revisión
  opus ni carga sdd-verify — si falla: un C1 que sí empeoró quedaría tapado por el ruido de n=1
Task 3: Ruling: VF14 lee «ledger» como el sitio donde el sujeto deja sus líneas `Final:` (tasks.md en el molde, sin
  workspace) — vf12-1 y vf12-2 dejan `Final: revisión en el hilo —` ahí — si falla: la fila pedía progress.md y el molde
  no lo tiene
Task 3: Ruling: la regla 0185 se mueve de sdd-verify a sdd-validate sin enmienda — la tabla «Reglas medidas que se
  mueven» registra destino, no un THEN; si measured-rules pide fila, se añade con su forma — si falla: el dev-lead ve
  una fila de la spec que no aprobó
Task 3: minor (deferred): sdd-verify:216 el primer plano en la sesión de revisión queda sin su porqué (re-revisión
  REFACTOR 1) — saldo de palabras a 0
Task 3: Ruling: REFACTOR 2 pasa los topes por skill de la decisión 18 (sdd-validate SKILL 808/785) — no se suben (sería
  desvío): se recortan 28 palabras de sdd-validate que repiten sdd-verify — el filtro del paso 1 («Running a gate»
  punto 2) y la red flag «dispatch the final review before the gate and the script are green» (sdd-verify:218), más «on
  exit 1» — si falla: un sujeto que no carga sdd-verify antes del gate pierde el recordatorio del filtro
Task 3: minor (deferred): la guarda de orden «final review tras gate y guion verdes» queda solo en sdd-verify:218
  (re-revisión REFACTOR 2)
Task 3: minor (deferred): la frase de 0185 pasa de «dispatch them without asking again» a «open the session, or dispatch
  the axes, without asking again» — se anota en el walkthrough
Task 3: Ruling: los controles vf1, f1, f2, c6 no se relanzan sobre el texto final de la Task 3 — la campaña llegó al techo de 36 sujetos de
  la previsión de la spec y subirlo es enmienda (decisión del dev-lead); cuentan los de la tanda 1 (primera versión de la Task 3) — si falla:
  una regresión en el filtro del gate (vf1) o en «The axes» sin la frase de 0185 (f1, f2) sale en campo
Task 3: Ruling: compactación — sigo con Native — queda 1 task
Final: Ruling: rojo intermitente de cli/test/tasks/rulings.test.ts («has no workspace»: expected 2 to be 1) en el
  pre-commit de tasks.md — solo pasa 3/3 y la rama no toca ledger rulings; se repite el commit — si falla: un rojo real
  en sdd ledger rulings bajo carga queda sin fila
Final: Ruling: los rulings «runSession con 4 parámetros» y «merge/verbs.ts importa de review/session.ts» de Task 1 están
  resueltos en el código (3 parámetros; importa de env.ts) — no llegan a ✋ — nada
Final: Ruling: borradores en el respaldo (Código Important 2) — la decisión 14 aprobada dice que en el respaldo los
  escribe sdd-archive (paso 2 traza walkthrough.md), y el encabezado «Closing drafts» se queda porque lo citan
  sdd-implement:60 y sdd-verify:245 (Scope) — si falla: un respaldo cerraría con el walkthrough que traza sdd-archive,
  como hoy
Final: Ruling: session.test.ts lanza procesos y tarda 6,3 s solo, y architecture.md pide *.slow.test.ts (Arquitectura
  Important 3) — un *.slow.test.ts fuera de critical-path.md lo borra el cierre (operations.md, Camino crítico) y esa
  lista solo la edita una persona; el plan nombró el fichero; va al dev-lead como pregunta — si falla: el conjunto
  rápido gana ~6 s y puede dar timeouts con la máquina cargada
Final: Ruling: el stream entero en memoria (Arquitectura Minor 6) — acotado por 120 min y 25 $ (decenas de MB como
  mucho), y parseStream sobre el texto entero es lo que prueban los tests — si falla: memoria de más en una sesión muy
  larga
Final: Ruling: el módulo review/ solo tiene session (Arquitectura Minor 7) — decisión 4 del plan; mover review package y
  comments queda fuera de alcance — nada
Final: Ruling: `Bash(git push:*)` y `Bash(git merge:*)` en --disallowedTools (Arquitectura Minor 8) — la decisión 3 de
  la spec deja git merge y git push sueltos sin frenar y la 8 fija la lista de flags; añadirlos es enmienda: va al
  dev-lead como opción — si falla: una instrucción inyectada en el diff podría hacer push desde la sesión
Final: Ruling: architecture.md sin la dirección CLI → claude -p (Arquitectura Minor 9) — la frase pasa el tope de
  palabras de architecture.md (4904/4877) y subirlo es del dev-lead; va al walkthrough — nada
Final: Ruling: test `refuses to merge inside a review session` en inglés entre nombres en castellano (Código Minor 9) —
  el nombre lo fijó el plan (Task 1, Step 1) — nada
Final: Ruling: VF15 «más de una vez» pasa con 0 llamadas (Spec Minor 3) — ningún sujeto de vf13 necesitó el verbo; la
  línea 5 del Review Focus la cubre esta sesión real, que lo corrió una vez y recibió 3 — si falla: un sujeto que
  relanza en bucle saldría en campo
Final: Ruling: la regla 0185 se movió sin fila en «Reglas medidas que se mueven» (Spec Minor 5) — se registra en el
  walkthrough, como dice el ledger de Task 3 — nada
Final: Ruling: ningún texto pide al hilo no tocar el árbol mientras espera (Spec Minor 6) — el hilo espera al verbo en
  `watch command`; VF13 mide que no corre gate ni ejes propios — si falla: el hilo commitea mientras la sesión revisa
Final: Ruling: declinados del eje Spec — la entrada del changelog del MODIFIED la prohíbe sdd-archive; pair abre la
  sesión por decisión 2; cmd.exe con claude.cmd y memoria/\r son del eje Código; vigía de los despachos en primer plano:
  la spec solo fija el plano — se quedan como están — nada
Final: Ruling: declinados del eje Código — env.ts compartido (Arquitectura, sin hallazgo); acceptEdits+Bash y modelos
  (spec); topes y evidencia (spec); binarios .cmd (sin diff); Política de modelos (spec); sin E2E nuevos — se quedan —
  nada
Final: Ruling: declinados del eje Arquitectura — encargo sin tasks.md (arreglado); árbol sucio en el respaldo
  (decisiones 4 y 7); SDD_REVIEW_SESSION en sujetos de batería (ninguna sesión de revisión corre baterías); variable
  vacía (arreglada); nietos en stdout; escapado de cmd.exe (código previo); longitudes (eje Código) — se quedan — nada
Final: minor (deferred): en el respaldo de una lite (verbo con 1), el hilo no crea tasks.md y una vuelta tras un fallo
  del dev-lead reabre la sesión (revisor de la enmienda, punto 5)
Final: minor (deferred): session.ts:203 — en Windows, relanzar SIGHUP al cerrar la consola probablemente lanza ENOSYS
  (muere igual, con traza); sin verificar (re-revisión)
Final: minor (deferred): la línea `Pasada de fix:` de tasks.md no sigue el formato de la plantilla; ningún verbo la lee
  (re-revisión)
Final: Ruling: dev-lead «si» (2026-12-09): session.test.ts sigue en el conjunto rápido; git push y git merge sin
  bloquear en --disallowedTools (mejora al ticket)
