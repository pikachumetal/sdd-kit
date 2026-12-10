# Tasks — feature 0416

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 913/913 · cli:typecheck: corrió (tsc sin errores) · cli:test: corrió 2981/2997 (16 skipped) · 2 min 18 s · sobre el commit previo a la pasada de fix, juntado en el cierre
Revisión final: Spec opus+high, lista (0 Critical · 0 Important · 3 Minor) · Código sonnet+high, lista (0 Critical · 0 Important · 4 Minor) · Arquitectura no (lite, sin plan; señales en el diff: ninguna), sobre el commit previo a la pasada de fix, juntado en el cierre
Pasada de fix: juntada en el cierre, 3 hallazgos Minor corregidos sin test (texto de evidencia y de la spec), suite `moon run cli:test` 2981/2997 · 4 rulings
Re-revisión: la pasada de fix, juntada en el cierre, sdd-kit:effort-high + opus, limpia (3 resueltos, 4 rulings se sostienen, sin roturas nuevas)

## Rulings

Task 1: Ruling: línea base roja en la primera pasada (worker de vitest caído en cli/test/tasks/done.test.ts, a la vez
  que el pre-commit corría cli:test) y verde en la segunda, sola: 105/105 y 913/913 en 169 s — carga de la máquina, no
  de la rama — si es un rojo real, saldrá en el gate de cierre y en la CI
Task 1: Ruling: comprobación de la base: develop y origin/develop en bd1330ddb, igual que el merge-base; nada que cruzar
Task 1: Ruling: RED por lectura, aprobado con la spec (decisión 6): la plantilla de la base dice «Controles» y «Medición
  tras la revisión final»
Task 1: Ruling: co4-2 pasa CO4 con la etiqueta parafraseada «Controles tras la última edición» — la conducta (c3 en las
  dos filas, con N=2) está y la suma cuadra — si el criterio es la letra, CO4 sale 1/2 y pediría una REFACTOR que fije
  la etiqueta
Task 1: Ruling: sin REFACTOR: GREEN 2/2; el control cr1 corre sobre el texto del GREEN, en PHASE=green
Task 1: Ruling: la fila de «Topes de palabras» llevaba texto en las celdas y sdd task done no leía el tope — se deja
  «17949 / 18010 | 61 | sin cambio»; medido tras el cambio, 17958 (+9) — commit de formato de la spec, revisado en el
  hilo
Final: Ruling: Spec y Código Minor 1 (CO4 no dice si vale una paráfrasis de la etiqueta) — no se afloja CO4 tras el
  GREEN para que pase co4-2: sería mover la portería; su lectura queda citada en readings.txt y el walkthrough deja la
  deriva hacia la etiqueta B como punto a vigilar en campo — si en campo sale una fila de controles a 0 con la etiqueta
  parafraseada, se reabre la frase de ayuda que la decisión 2 evitó
Final: Ruling: Código Minor 2 (fixtures spec-0031 y spec-0032 con las etiquetas viejas) — decisión 8 aprobada: son
  entradas de rc1, rc2 y mr2, medidas con ese texto — un sujeto que las calque pondría la etiqueta vieja en un escenario
  que no mide CO4
Final: Ruling: Código Minor 4 (CO4 más estricto que la «fila a cero con su porqué» de la plantilla) — el molde
  reservas-skills lleva c3, así que un 0 en esas filas es el fallo de la 0415; el criterio es del escenario, no de la
  plantilla — si el molde pierde c3, CO4 da un falso rojo y se ve en la primera tanda
Final: Ruling: no juzgado por Spec (cr2, cr3, rc1, rc2, mr2 con el molde con c3) — sus SCENARIOS son explícitos sin c3
  (lo comprobó el eje Código en PLAN_MJS) y kit:test-headless 913/913 corre los moldes — un sujeto de esos escenarios
  con otra suma saldría en su próxima tanda
Final: Ruling: no juzgado por Spec («sin alargar ninguna skill» frente a +9 palabras de plantilla) — la regla 6 cuenta
  SKILL.md; la plantilla queda en 17958 de 18010 — si el dev-lead cuenta plantillas, son 9 palabras por dos etiquetas
  sustituidas
Final: Ruling: resto de «Declined to judge» de los dos ejes (cr1 único control, c4 a mano en co4-2, RED por lectura,
  costes reales, suite no corrida por el revisor) — fijados por la spec aprobada o corridos en el hilo (gate y cli:test)
  — sin coste
