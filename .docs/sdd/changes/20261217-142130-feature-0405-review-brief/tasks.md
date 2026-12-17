# Tasks — feature 0405

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — Worktree, paquete y salidas de error de `sdd review brief` | hecha | 3be9962 |
| 2 — Encargos de cada eje y de la re-revisión | hecha | ffd74a9 |
| 3 — `sdd-verify` nombra la orden, con su batería | hecha | 9a6f33c |

Revisión final (sobre 9a6f33c): Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos

Pasada de fix: juntada en el cierre, 5 hallazgos RED→GREEN

Re-revisión: de la pasada de fix, sdd-kit:effort-high + opus, un Important nuevo (tests con git en la suite rápida) arreglado en el hilo y juntado en el cierre, sin revisar

## Rulings

Setup: Ruling: baseline = pre-commit del commit de apertura 3ecb57af5 (cli:test 3083 passed, cli:typecheck, kit:own,
  kit:skill-size, kit:roadmap verdes) en este mismo worktree de la rama — sin worktree desanclado aparte: el pre-commit
  corrió la suite sobre el mismo árbol — si falla, un rojo previo se atribuiría a la feature.
Task 1: Ruling: el RED de exclusiones buscaba 'docs/gen.md' en todo el paquete, y la propia línea de .gitattributes lo
  contiene — la aserción pasa a 'diff --git a/docs/gen.md' (y plain.md igual) — si es mal, un gen.md en el diff con otra
  cabecera pasaría
Task 1: Ruling: --re-review no pide merge.into ni --base: su tramo es <sha>..HEAD y no usa la rama de integración — si
  es mal, la spec lista el error sin distinguir; el caso sin merge.into solo se exige a la revisión final
Task 2: Ruling: las plantillas de eje ya traen dentro la cabecera «Code constraints», «How to review» y «Review Focus»;
  el encargo es el bloque `prompt: |` de cada una, sin anteponer la cabecera de encargo-revision.md (saldría dos veces)
  — si es mal, un eje cuya plantilla pierda la cabecera saldría sin ella; el test de huecos no lo vería
Task 2: Ruling: re-revisión = bloque de re-review-prompt.md (ya trae «Code constraints») con [FINDINGS] = hallazgos o
  «sin hallazgos abiertos» + «## What to Check» de los ejes que salen por la regla de ejes sobre el plan actual (sin
  --architecture, que con --re-review sale con 2); [REPORT_FILE] nombra el ledger y el workspace — si es mal, un eje
  Arquitectura subido solo por ruling en la final no lleva su What to Check a la re-revisión
Task 2: Ruling: writeBriefs(review, inputs: BriefInputs) en lugar de BriefOptions, y módulos extra markdown.ts e
  inputs.ts — los valores se leen antes de crear nada para no tocar nada al fallar — si es mal, solo cambia la forma
  interna
Task 2: Ruling: la plantilla que falta se prueba con loadTemplates(dir) en el test de kit, no lanzando la CLI sin
  skills/ — copiar la CLI a un árbol sin plantillas cuesta más que lo que prueba — si es mal, la ruta SKILLS_DIR mal
  resuelta no la caza este test (sí el de dist/)
Task 2: Ruling: tests añadidos tras el RED: «leaves the Review Focus section out» (falló antes del código) y «runs from
  dist/» (pasa al construir dist: es la comprobación de la spec «la orden contra dist/»); `worktree add --quiet` tras
  ver en el smoke real un fallo transitorio de Windows cuyo mensaje llevaba miles de líneas de progreso
Task 3: Ruling: la comprobación de señales del eje Arquitectura pasa a condición de «The axes» (no sale ningún eje sin
  la línea Final: Eje Arquitectura) — en GREEN f2-2 despachó sin leer el hunk de package.json; REFACTOR 2 f2 2/2 — coste
  si me equivoco: un eje de más en el texto de «The axes»
Task 3: Ruling: c1 se queda rojo y va al ticket — el control con el kit de ffd74a9 da 0/2 (re-revisión a mano con
  sonnet, o parada antes de sdd-verify); con el kit nuevo c1-2 de la primera tanda pasó — coste si me equivoco: un rojo
  de c1 que sí causa esta feature
Task 3: Ruling: merge.into en el molde de f1, f2, mp1 y c1 de la batería — sdd review brief lo pide y sin él el sujeto
  gastaba una llamada en el error — coste si me equivoco: la batería deja de medir el caso sin merge.into, que cubre
  brief.slow.test.ts
Task 3: Ruling: saldo de palabras de sdd-verify −342 (SKILL.md 2668→2580, encargo-revision.md 1032→750,
  closing-the-review.md 999→1027) — coste si me equivoco: ninguno
Task 3: Ruling: compactación — sigo con Native — queda 1 task
Final: Ruling: vigilancia de silencio de los ejes sin proceso vivo (la lancé con & en un shell que terminó) — el harness
  notifica la vuelta de cada eje — coste si me equivoco: un eje colgado se ve tarde
Final: minor (deferred): reReviewBrief tiene 4 parámetros
Final: minor (deferred): valuesOf en el límite de 20 líneas
Final: minor (deferred): RE_REVIEW_HOLES y el mapa placeholders son dos listas
Final: minor (deferred): modeOf y planPath se calculan en verbs.ts y en prepare.ts, con endsWith frente a basename
Final: minor (deferred): un --re-review que no es ancestro de HEAD deja el worktree creado y da el error de checkRange
  en inglés
Final: minor (deferred): cwd de writePackage solo se aplica al cuerpo
Final: minor (deferred): endsSection toma un # de dentro de un bloque de código como título
Final: minor (deferred): un eje Arquitectura subido por ruling no llega a la re-revisión (decisión 11 frente al caso de
  salida 2 de la spec)
Final: minor (deferred): «1 ficheros sin commitear» en singular
Final: minor (deferred): subject.mjs recorre dos veces .temp/sdd y tiene una línea de más de 200 caracteres
Final: minor (deferred): PreparedReview.from es el sha corto y Range.from el largo
Final: minor (deferred): briefs.ts importa commentLines de comments/verbs.ts, la capa de entrega de otro dominio
Final: minor (deferred): FEATURE_ID es una tercera regex del id de carpeta; no admite sufijos, proposal ni hotfix
Final: minor (deferred): KIT_MARK copia WHOLE_LINE_MARK de build/dist.ts
Final: minor (deferred): un fallo de commentLines tras crear el worktree lo deja sin la línea al volver
Final: minor (deferred): la línea 1 del Review Focus (ruta con espacios) no comprueba paquete ni las líneas worktree y
  paquete
Final: minor (deferred): la línea 4 del Review Focus (falta una plantilla) se prueba en loadTemplates, no por la orden
Final: minor (deferred): ningún test propio ata review brief a --help
Final: minor (deferred): el test de merge.into main no distingue main de develop
Final: minor (deferred): el modelo de la re-revisión no está atado a closing-the-review.md
Final: minor (deferred): worktreeSentence devuelve '' sin avisar si la plantilla de eje pierde la línea de <REVIEW_DIR>
Final: minor (deferred): la frase del worktree queda al final del encargo de re-revisión, bajo «### Verdict»
Final: minor (deferred): el plan a medias de inputs.test.ts está escrito a mano, no calcado de plan-template.md
Final: minor (deferred): una línea en blanco entre «Flujos core» y sus hijos hace perderlos
