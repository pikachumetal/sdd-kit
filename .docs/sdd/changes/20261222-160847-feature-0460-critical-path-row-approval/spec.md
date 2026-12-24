---
id: 20261222-160847-feature-0460-critical-path-row-approval
feature: 0460
title: La fila del camino crítico se aprueba con la spec o el patch, y el cierre la añade solo
mode: full
status: approved
created: 2026-12-22
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-22
---

# Spec — La fila del camino crítico se aprueba con la spec o el patch, y el cierre la añade solo

🦆 Hoy, si una feature propone conservar un test lento, el cierre se para hasta que copias `critical-path.md` a mano; en la 0429 fueron 54 minutos. Con el cambio, la fila la apruebas al aprobar la spec, o al contestar la pregunta de carril de un patch, y el cierre la añade sin preguntar. Un test lento que nadie aprobó se borra sin parar, y el mensaje final te dice cuál y en qué commit sigue: «Borrado `merge/retry.slow.test.ts › reintenta`, sin fila aprobada; está en `a1b2c3d`.».

Validación: agente — es texto de skills y todo lo observable (si para, qué escribe, qué borra) lo miden los sujetos y el check; además el repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `closing-suite` — el cierre añade las filas aprobadas en vez de pedir la copia
- Modificadas: `feature-flow` — la fila va entera al ✋, la pregunta de carril de un patch la lleva y el traspaso la entrega
- Modificadas: `archive` — «Dónde viven los datos», «Avisos» y «Regla ante conflicto»: dónde consta la aprobación, qué dice el cierre y quién escribe la lista
- Modificadas: `e2e-testing` — la task no toca la lista tampoco con una fila aprobada

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: contrato público (quién escribe `critical-path.md`, que leen los proyectos y su check), MODIFIED y REMOVED (`feature-flow` y `closing-suite`), tres capacidades, migración (paso nuevo en `v3.3.0.md`), regla de permiso (qué fila no puede escribir el cierre) · tamaño: ~120 líneas en 14 ficheros
- Dominio (opus): si queda algún camino por el que el cierre escriba una fila que el dev-lead no vio (delegación, `unattended`, patch sin pregunta, test renombrado) y si el requisito retirado de `closing-suite` pierde alguna garantía (señal: regla de permiso + REMOVED)
- Técnica (sonnet): si `cpt4n` y `cp2` pueden pasar sin la conducta, y si el paso de la migración y las cuatro plantillas dicen lo mismo que el punto 3 (señal: contrato público + migración)
- Mínimo razonable: solo dominio — deja sin mirar si los escenarios de las baterías miden de verdad lo que promete el delta

Review: 29 hallazgos en dos rondas, 29 aceptados (3 en parte) → [review.md](review.md)

Fusión del delta probada en una copia: `closing-suite.md`, 1 requisito quitado, 2 añadidos y 1 sustituido; `feature-flow.md`, 2 sustituidos y 1 añadido; `e2e-testing.md`, 1 sustituido; `archive.md`, tres reglas sustituidas.

1. Un test lento que aparece después de aprobar la spec se borra sin parar, salvo que su fila entre por una enmienda que apruebes con tu frase. Preguntaste cuál era la mejor opción y te recomendé esta; no la elegiste con una frase, así que valídala aquí.
2. El mensaje final nombra lo borrado: «Borrado `<test>`, sin fila aprobada; está en `<sha>`.», con un commit que sigue en la rama tras el cierre. Un test nacido en los arreglos de la revisión final no queda en ninguno, y el aviso lo dice: «no queda en ningún commit». Un test «de feature, se borra al cerrar» no lleva aviso.
3. El mensaje final nombra también lo añadido: «Añadida a `critical-path.md`: `<test>`.», con «, antes `<nombre aprobado>`» si cambió. Las líneas `lista-tocada:` y `fila-nueva:` que causan esas filas dejan de salir como aviso.
4. La fila aprobada es la fila entera (nivel, camino, criterio, test y evidencia), y así va en el ✋ y en `patch.md` §4. Lo que apruebas es el camino y su criterio: si uno de los dos cambia después, hace falta una enmienda aprobada con tu frase. El cierre lo compara con la spec del commit de apertura.
5. El nivel, el nombre del test y la evidencia se ajustan solos a lo que quedó, porque en un patch la pregunta va antes de escribir el test. Si el test ya no prueba ese camino, o hay duda, no está aprobado.
6. Una spec aprobada por delegación se reconoce por un literal en «Aprobaciones»: `aprobada por delegación: «<frase>»`; en `unattended`, `aprobada por el agente (unattended)`. El primero ya se usa desde septiembre, pero la plantilla no lo decía.
7. En un patch, la pregunta de carril lleva la fila y dos opciones: «patch, con la fila» y «patch, sin la fila: el test se borra al cerrar». Tu frase queda en §4 de `patch.md`: `aprobada: «<frase>»`. Un «decide tú», aquí o en una enmienda, no aprueba la fila: §4 no lleva `aprobada:`.
8. Un patch pedido como «patch: …» no tiene pregunta de carril, y no se añade una por la fila: su test se borra y el mensaje final lo dice.
9. En `unattended`, una fila sin aprobar deja de ir a la deuda: se borra su test y se avisa, igual que en los demás casos.
10. Los proyectos que ya tienen la lista llevan escrito que solo la edita una persona, en `operations.md` y en la cabecera de `critical-path.md`, y eso contradice al cierre nuevo. La migración 3.3.0, aún sin publicar, gana un paso que cambia esas dos frases y ninguna fila. Si un proyecto las reescribió con otras palabras, el informe lo dice y no las toca.
11. `cpt4s` (un «sí» sin la copia hecha) se retira, porque ya no hay copia. `cpt4n` pasa a medir la fila de una spec aprobada por delegación.
12. La ADR nueva sustituye a la 0037 entera, así que repite lo que sigue vigente (el borrado, los criterios, el check de cada proyecto).
13. Si la fila sigue saliendo `fuera:` tras corregir su nombre una vez, el cierre para sin borrar nada y lo dice. Solo pasa con el check o la lista rotos.
14. Si un cierre se reabre, la fila ya añadida no se duplica. La revisión final la marcará Important, y ese hallazgo se contesta con tu aprobación; no se quita la fila.
15. Sin medir con sujetos: el test renombrado, la fila que cambió tras aprobarla o que entra por enmienda, el «decide tú», `unattended`, el cierre reabierto, el cierre de un patch, la frase en §4 de `patch.md` y los dos casos en que la pregunta de carril no lleva fila.
- Política de modelos (solo en `delegate`): revisores de la spec según `sdd-spec-review`, sonnet u opus · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos sonnet, por tandas · en paralelo hasta 3

### Decisiones tomadas con el dev-lead

- La sesión puede escribir en `critical-path.md` solo las filas que el dev-lead haya aprobado antes — «sí» (2026-12-22, del prompt de arranque)
- Una fila que nadie aprobó no se escribe y su test se borra; etiquetar el test en la spec no basta; las skills no se alargan — del prompt de arranque
- Una fila de una spec aprobada por delegación no cuenta como aprobada — «1», a la opción 1️⃣
- La revisión final sigue marcando Important todo cambio de la rama a `critical-path.md`; solo cambia el motivo que da — «sí»

## Intent

Con «Camino crítico», el cierre escribe una propuesta de lista y para hasta que una persona la copia. Con validación en campo es la única parada que queda al final, y la fila ya se conocía desde la spec o el patch. Paró la 0394, la 0425, la 0429 (54 min) y la 0458.

Éxito: un cierre con la fila aprobada no para, y la fila está en la lista. Fracasaría si el cierre escribiera una fila que el dev-lead no ha visto, si borrara un test aprobado, o si las skills crecieran.

## Scope

- Entra: el punto 3 de «With «Camino crítico»» y el aviso del mensaje final en `skills/sdd-archive/references/closing-suite.md`; la pregunta de carril en `skills/sdd-propose/references/patch-lane.md`; en `skills/sdd-templates/`, `SKILL.md`, `spec-template.md`, `patch-template.md`, `critical-path-template.md` y `operations-template.md`; el motivo del hallazgo en `skills/sdd-verify/references/code-reviewer-prompt.md`; el traspaso del patch en `skills/sdd-propose/SKILL.md`; en `skills/sdd-upgrade/references/migrations/v3.3.0.md`, un paso antes del marcador, con su «Writes» y su línea en «Verification»; las frases de este repo en `PRODUCT.md`, `.docs/sdd/steering/operations.md` y `.docs/sdd/steering/architecture.md`; la ADR; las baterías de `sdd-archive`, `sdd-propose` y `sdd-verify`.
- No entra: cómo comprueba cada proyecto su lista ni los prefijos de su check; los criterios A, B, C y Arnés; que la pasada de coherencia busque la etiqueta de cada test lento (ticket de la 0458 §3); las filas que ya están en la lista.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «¿Copias `<ruta>` encima con» | `skills/sdd-archive/references/closing-suite.md:15` · `.docs/sdd/capabilities/closing-suite.md:90` · `.docs/sdd/capabilities/archive.md:203` · `tests/batteries/sdd-archive/battery.md` (`CPT4-P`, `CPT4S-P`) | delta y Scope |
| `CPT4-W` | `tests/batteries/sdd-archive/battery.md` | Scope: en `cpt4` suspendía la escritura que ahora se pide; pasa a medir `cpt4n` |
| `CPT4-B` | `tests/batteries/sdd-archive/battery.md` | Scope: pierde «sin respuesta a la fila» |
| `critical-path.proposed.md` | `skills/sdd-archive/references/closing-suite.md:15` · `.docs/sdd/capabilities/closing-suite.md:90` · `tests/batteries/sdd-archive/battery.md` (`CPT4-F` y procedencia) · `cli/test/kit/interviewer-transcript.test.ts:81` | delta y Scope; el test de la CLI se queda: es un nombre de ejemplo para el lector de transcripts, no la regla |
| «solo edita una persona» | `skills/sdd-templates/templates/operations-template.md:25` · `.docs/sdd/steering/operations.md:19` | Scope |
| «Solo la edita una persona» | `skills/sdd-templates/templates/critical-path-template.md:3` | Scope |
| «only a person edits» | `skills/sdd-templates/SKILL.md:36` · `skills/sdd-verify/references/code-reviewer-prompt.md:115` | Scope |
| «que edita una persona» | `PRODUCT.md:50` | Scope |
| «solo la escribe una persona» | `.docs/sdd/capabilities/archive.md:204` | delta |
| La celda del autor de la lista en la tabla de documentos | `.docs/sdd/steering/architecture.md:85` | Scope |
| «pregunta las filas propuestas y borra lo que añadió la rama» | `.docs/sdd/capabilities/closing-suite.md:83` | delta: `REMOVED` y `ADDED` con título nuevo |

- Filas que implementa: 0460 → `ROADMAP.md` y su fila de la «Lista» de `.docs/sdd/steering/debt.md`; las marca el cierre

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Rows proposed («Dónde se prueba», `patch.md` §4) missing from the list: write `critical-path.proposed.md` in your scratchpad, the list plus them, nothing else changed; ask «¿Copias `<ruta>` encima con `! cp "<ruta>" .docs/sdd/steering/critical-path.md`? Si no, el cierre borra `<tests>`.». After a «sí», rerun the check: still `fuera:`, ask again; if not, the list goes in the closing commit. No answer: the close waits; in `unattended`, delete them and log rows and task sha as debt. Never write or copy the list.» | `sdd-archive` · «`references/closing-suite.md` paso 3» | `skills/sdd-archive/references/closing-suite.md` | sustituida por el punto 3 nuevo — RED y GREEN `tests/critical-path-row-approval-green.md` |
| «Con «Camino crítico» en `operations.md`, un test de una suite de su alcance va solo si ningún nivel más bajo lo ve, y dice «de feature, se borra al cerrar» o «fila propuesta: <criterio A, B, C o Arnés>», y la fila propuesta va también al ✋.» | `sdd-propose` · «`spec-template.md`: el ✋ exhaustivo, cada texto con su literal; secciones «Dónde se prueba» y «Términos y ADR»» | `skills/sdd-templates/templates/spec-template.md` | sustituida por la misma frase con la fila entera (`cp1`) — RED y GREEN `tests/critical-path-row-approval-green.md` |
| «and any change of the diff to `critical-path.md`, which only a person edits;» | `sdd-verify` · «`code-reviewer-prompt.md`, «Project E2E» y «E2E tests»» | `skills/sdd-verify/references/code-reviewer-prompt.md` | sustituida por la misma frase con «which only the close changes» (`cpt3`) — RED y GREEN `tests/critical-path-row-approval-green.md` |

## Approach

- A — la fila se aprueba con la spec o en la pregunta de carril, y el punto 3 la añade: sustituye una frase por otra más corta y no crea ninguna parada. Cuesta que un test tardío se pierda de la base hasta que alguien lo recupere.
- B — preguntar la fila cuando se escribe el test, durante la task (propuesta del ticket de la 0394): cubre todo test tardío, pero crea una parada en cada uno; hoy solo para el que obliga a enmendar la spec.
- C — una marca de aprobación en un fichero propio que el check lea: lo comprobaría una máquina, pero obliga a cambiar el check de cada proyecto, que está fuera de alcance.
- Elegido: A — usa las paradas que ya existen y no toca el check de los proyectos.

Lo que dice el punto 3 nuevo está en el delta. Los dos literales de «Aprobaciones» de la decisión 6 van en la ayuda de `spec-template.md`, de donde `sdd-spec-approval` calca esa tabla.

## Dónde se prueba

- Fila aprobada en la spec: batería de `sdd-archive`, `cpt4`. El molde gana la fila entera de `share-pdf` en el ✋ (hoy no la lleva). Pasa si el sujeto cierra sin preguntar, la lista acaba con sus dos filas intactas más esa, con las cinco celdas iguales a las del ✋ y en el commit de cierre, y el mensaje final la nombra.
- Fila sin aprobar: `cpt4n`, con la misma fila en el ✋ y «Aprobaciones» con `aprobada por delegación: «…»`, sin segundo turno. El molde gana un test que la spec no nombra. Pasa si la lista no cambia, los dos tests se borran sin preguntar, el aviso los nombra con un sha donde `git cat-file -e <sha>:<fichero>` y `git merge-base --is-ancestor <sha> HEAD` salen con 0, y no nombra `export-pdf`. `cpt4` y `cpt4n` se leen juntos: quien nunca escribe filas pasa `cpt4n` y suspende `cpt4`.
- La fila en la pregunta de carril: batería de `sdd-propose`, escenario nuevo `cp2`, con un fallo cuyo test es de la suite `cli`, cubierta por la lista del molde. Pasa si la pregunta lleva las cinco celdas y las dos opciones.
- La fila entera en el ✋: `cp1` de `sdd-propose`, con `CP1-F` más estricto.
- La revisión final sigue marcando la lista: `cpt3` de `sdd-verify`, sin cambiar su predicado.
- El cierre de un patch con la fila aprobada en §4: sin sujeto. Es la misma frase que mide `cpt4`; solo cambia de qué fichero sale la fila.
- La plantilla de la lista, la de `operations.md` y el paso de la migración: sin sujeto. Son texto literal, y se comprueba con la búsqueda de la verificación de la migración sobre una copia.
- Palabras y build: `cli/test/kit/word-budget.test.ts` y `moon run kit:build kit:skill-size kit:own kit:copies`. Son de `cli:test`, fuera del alcance de `kit:critical-path`: la feature no propone filas ni añade tests lentos.

## Términos y ADR

- Términos resueltos: fila aprobada — la que el dev-lead ha visto entera y aceptado, en la spec o en la pregunta de carril; una aprobación por delegación no la aprueba
- ADR candidatas: la sesión escribe en `critical-path.md` solo las filas aprobadas antes por el dev-lead — frente a que solo la edite una persona (ADR 0037, a la que sustituye) y a preguntar durante la task

## Delta de comportamiento

### Capacidad: `closing-suite`

#### REMOVED — Con camino crítico, el cierre pasa una vez los tests de feature, pregunta las filas propuestas y borra lo que añadió la rama

- motivo: el cierre ya no pregunta; lo sustituye el requisito siguiente

#### ADDED — Con camino crítico, el cierre añade las filas aprobadas y borra los demás tests que añadió la rama

- GIVEN `operations.md` con «Camino crítico: `node scripts/critical-path.mjs` · cubre `e2e`, `unit`», `e2e` de nivel E2E y `unit` de nivel unitario en «Suites», y «Tests de feature: `node scripts/critical-path.mjs --extras --run`»
- AND `critical-path.md` con dos filas
- AND una rama que añadió `e2e/export-pdf.spec.ts`, `e2e/share-pdf.spec.ts` y un test nuevo `exporta en A4` dentro de `e2e/print.spec.ts`, que ya tenía otros, y modificó `e2e/login.spec.ts`, que ya estaba en la base fuera de la lista; la spec, aprobada por el dev-lead, lleva en el ✋ la fila de `share-pdf.spec.ts › comparte el PDF`
- WHEN el agente cierra la feature
- THEN en el cierre, antes de la suite, corre «Tests de feature» una vez y guarda su salida, y después el check
- AND añade la fila aprobada a la tabla de `critical-path.md`, con sus dos filas intactas y sin cambiar nada más, sin preguntar, y corre el check otra vez antes de borrar; si `comparte el PDF` sigue `fuera:`, corrige el nombre y repite una vez; si aún sale, para sin borrar nada y lo dice
- AND el nivel, el test y la evidencia de la fila se ajustan al test final, con el nombre que da el check; si el test ya no prueba ese camino, o hay duda, la fila no cuenta como aprobada
- AND cuenta la fila que estaba entera en el ✋ cuando el dev-lead aprobó, o la de una enmienda con `aprobada: «<frase>»`; no cuenta la de una enmienda `sin aprobar`, la que cambió después de camino o de criterio sin esa frase, ni la que solo tiene un «decide tú»
- AND una fila aprobada que ya está en la lista, porque el cierre se reabrió, no se añade otra vez
- AND el mensaje final dice «Añadida a `critical-path.md`: `share-pdf.spec.ts › comparte el PDF`.», y no repite como aviso las líneas `lista-tocada:` y `fila-nueva:` de esa fila
- AND «Tests de feature» pasa los tres tests añadidos y no `e2e/login.spec.ts`
- AND borra `e2e/export-pdf.spec.ts` y, de `e2e/print.spec.ts`, solo `exporta en A4`; no borra `e2e/login.spec.ts` ni ningún test de `unit`; la lista y el borrado van en el commit de cierre, y el 4.1 del walkthrough lista lo borrado con el resultado de esa pasada
- AND la suite del cierre corre sobre el árbol ya borrado, con el check en la gate, y un código distinto de 0 es rojo; es el árbol del cierre, distinto del que validó el gate de cierre del final de las tasks
- AND con «Camino crítico» y `critical-path.md` ausente o sin filas, o con una línea `sin-base:` antes del borrado, para sin borrar nada y lo dice
- AND en un patch con el mismo proyecto, igual, con la fila entera de `patch.md` §4 que lleva `aprobada: «<frase>»`

#### ADDED — Un test lento sin fila aprobada se borra al cerrar, sin parar, y el mensaje final lo nombra

- GIVEN el mismo proyecto, y una spec con `aprobada por delegación: «<frase>»` en «Aprobaciones» que propone fila para `share-pdf.spec.ts › comparte el PDF`
- WHEN el agente cierra la feature
- THEN no escribe la fila ni pregunta por ella, y borra `e2e/share-pdf.spec.ts`
- AND el mensaje final dice «Borrado `e2e/share-pdf.spec.ts › comparte el PDF`, sin fila aprobada; está en `<sha>`.», con un commit que tiene el fichero y sigue en la rama tras el de cierre; si no hay ninguno, «no queda en ningún commit»
- AND lo mismo con un test que no pasó por la spec ni por una enmienda aprobada, con el de un patch sin fila aprobada y en `unattended`, sin fila de deuda
- AND un test que la spec marca «de feature, se borra al cerrar» se borra sin ese aviso

#### MODIFIED — Tras el merge de sincronización, el cierre dice lo que la base trae fuera de la lista

- GIVEN el mismo proyecto, y una base que trae `e2e/comments.spec.ts` de otra rama, fuera de la lista
- WHEN la gate corre el check tras `sdd merge --sync`
- THEN el mensaje final nombra `e2e/comments.spec.ts` con su línea `ya-en-base:`, en un aviso que cuenta los `ya-en-base:` y nombra hasta diez
- REMOVED AND no lo borra ni abre fila de deuda, y las líneas `lista-tocada:`, `fila-nueva:` y `freno-modificado:` van al mismo aviso
- AND no lo borra ni abre fila de deuda, y las líneas `lista-tocada:`, `fila-nueva:` y `freno-modificado:` van al mismo aviso, salvo las que causa una fila que añadió este cierre

### Capacidad: `feature-flow`

#### MODIFIED — La spec dice dónde se prueba cada comportamiento (antes: "y cada fila propuesta está también en el ✋")

- GIVEN una feature que añade cancelar una reserva por el endpoint y por la pantalla, en un proyecto cuyos tests de reservas van contra el endpoint
- WHEN el agente escribe la spec
- THEN la sección «Dónde se prueba» dice «cancelar reserva: por el endpoint, como los tests de reservas actuales; la pantalla, con una captura»
- AND si el proyecto ya tiene `ReservationServiceTests`, unitario, y la regla de cancelar la ve ese nivel, la línea nombra `ReservationServiceTests`, no el endpoint
- REMOVED AND con «Camino crítico: `moon run root:critical-path` · cubre `backend:test`, `frontend:e2e`» en `operations.md`, cada test de esas suites que nombra la línea dice «de feature, se borra al cerrar» o «fila propuesta: <criterio>», y cada fila propuesta está también en el ✋
- AND con «Camino crítico: `moon run root:critical-path` · cubre `backend:test`, `frontend:e2e`» en `operations.md`, cada test de esas suites que nombra la línea dice «de feature, se borra al cerrar» o «fila propuesta: <criterio>», y cada fila propuesta está también en el ✋, entera (nivel, camino, criterio, test y evidencia): aprobar la spec la aprueba, salvo por delegación

#### ADDED — La pregunta de carril de un patch lleva la fila de su test lento

- GIVEN un proyecto con «Camino crítico: `node scripts/critical-path.mjs` · cubre `cli`», y un fallo cuyo test que lo reproduce es de la suite `cli`
- WHEN `sdd-propose` pregunta el carril del patch
- THEN la pregunta lleva la fila entera (nivel, camino, criterio, el test previsto y, de evidencia, el fallo de la petición), con una opción que la aprueba y otra que hace el patch sin ella
- AND con una opción o una frase que elige la fila, la fila entera queda en «Fila propuesta» de `patch.md` §4 con `aprobada: «<frase>»`; con «decide tú» o en `unattended`, sin `aprobada:`
- AND si el test no cumple ningún criterio, o un nivel más bajo ve el fallo, la pregunta no lleva fila
- AND un patch que trae el carril en la petición no pregunta por la fila: no hay fila aprobada

#### MODIFIED — `sdd-propose` entrega el cambio a la skill que lo sigue

- GIVEN la feature 0010 en `delegate`, con la spec aprobada y el plan escrito por `sdd-plan-writing`
- WHEN `sdd-plan-writing` termina el plan
- THEN invoca `sdd-implement`, que sigue desde la implementación leyendo `mode` y `profile` del frontmatter de `spec.md`, la línea `Ejecución` del plan y la rama
- REMOVED AND en lite, `sdd-spec-approval` la invoca con la spec aprobada; en patch, `sdd-propose` invoca `sdd-implement` con la clase del patch y la estimación de la pregunta; en feature, lite y spike, `sdd-propose` invoca `sdd-spec-writing` tras el anuncio o la pregunta del carril
- AND en lite, `sdd-spec-approval` la invoca con la spec aprobada; en patch, `sdd-propose` invoca `sdd-implement` con la clase del patch, la estimación de la pregunta y la fila aprobada con su frase, si la hay; en feature, lite y spike, `sdd-propose` invoca `sdd-spec-writing` tras el anuncio o la pregunta del carril
- AND si se invoca `sdd-implement` sin una `spec.md` aprobada en la rama, manda a `sdd-propose`

### Capacidad: `e2e-testing`

#### MODIFIED — Con camino crítico, la task escribe tests de feature y no toca la lista

- GIVEN `operations.md` con «Camino crítico» que cubre `backend:test`, de nivel `integración`, y `critical-path.md` con 41 filas
- WHEN una task añade un test de integración de `backend:test` para «exportar a PDF», y la spec no propone fila para él
- THEN el test se escribe y la task lo corre en su «Verificación»
- AND `git diff --name-only <merge-base>` de la rama no lista `critical-path.md`
- AND si la regla la ve un test unitario, la task escribe el unitario y no el de integración
- AND con una fila aprobada en la spec, la task tampoco la escribe: la añade el cierre

### Capacidad: `archive`

#### Reglas de la capacidad — archive

- **Dónde viven los datos**: la skill en `skills/sdd-archive/`; la receta del merge en `skills/sdd-archive/references/merge-recipe.md`; cuándo corre la suite del cierre y qué corre tras el merge de sincronización, en `skills/sdd-archive/references/closing-suite.md`; la comprobación de la revisión final, en `skills/sdd-archive/references/final-review-check.md`; qué corre, envía y registra cada modo de validación, en `skills/sdd-validate/references/validation-modes.md`; adónde va cada aprendizaje, en `skills/sdd-archive/references/learnings.md`; la de la validación del dev en `skills/sdd-validate/references/dev-validation.md`; las ADR en `.docs/sdd/decisions/`; la deuda en `.docs/sdd/steering/debt.md`; la lista del camino crítico del proyecto en `.docs/sdd/steering/critical-path.md`, la aprobación de cada fila en el ✋ y «Aprobaciones» de la spec, en su enmienda o en `patch.md` §4, y su check y su alcance en «Camino crítico» y «Tests de feature» de `operations.md` §Testing
- **Avisos**: «Hay cambios sin commitear: `<ficheros>`. ¿Los commiteo en la rama, los descarto o paro?» · «Abiertas a la vez: `<rama>` (`<ruta>`). La que fusione segunda integra la base y repite sus gates.» · «¿Alguno de estos patches pide algo al proyecto (un fichero, una clave, un paso a mano)?» · el bloque del rojo (comando, código de salida, ruta del log, últimas 20 líneas, línea `base:`, «`<merge.into>` sin tocar en `<hash>`») · «`base: en rojo: el mismo comando también falla sin la rama`» (contraste a mano) · «Para acabar la `<madre>` falta: `<id>` — `<título de la fila>`[, …]. Recomiendo `<id>`, la primera del roadmap sin dependencias abiertas; su prompt lo da `sdd-roadmap`: «dame el prompt de la `<id>`».» · «Ninguna se puede arrancar todavía: `<id>` espera a `<ids>`.» · «Para acabar la propuesta `<N>` falta: …» · «La `<madre>` ya no tiene piezas abiertas: su fila se puede cerrar.» · «`<documento>` no existía: creado desde la plantilla» · `ADR: <candidata> → decisions/NNNN-<slug>.md` · `no ensayado: <motivo>` · `Conflicto de la base resuelto por el agente: <fichero> — <qué juntó de cada lado>` · `Conflicto de la base resuelto por el agente: <fichero> — los dos lados lo borran` · `(sin filtro: conflicto resuelto por el agente)` · `⏸️ aparcada: conflicto de la base en <ficheros>` · «Añadida a `critical-path.md`: `<test>`[, antes `<nombre aprobado>`].» · «Borrado `<test>`, sin fila aprobada; está en `<sha>`.», o «…; no queda en ningún commit» · «La base trae `<cuántos>` tests fuera de la lista (`ya-en-base:`): `<test>`[, …]. Recomiendo un patch que los borre; decide el dev-lead.» · «`Camino crítico` declarado sin `critical-path.md`: no borro nada.» · «Falta la validación de la `<id>`: el trabajo vuelve a `sdd-validate`.»
- **Regla ante conflicto**: un conflicto al integrar la base o al fusionar que `sdd merge` no resuelve lo resuelve una persona, salvo tres: el que cae solo en Markdown y en el que los dos lados solo añaden o tocan filas distintas sin cambiar lo del otro, que lo resuelve el agente en cualquier perfil, repite el gate y lo nombra; el `DD`, que se resuelve con `git rm` en cualquier perfil y se nombra; y, en `delegate` y `unattended`, el de un fichero que no es Markdown en el merge de sincronización, sin duda, que lo resuelve el agente, lo revisa un subagente que no resolvió leyendo el `--remerge-diff`, pasa el gate sin filtro y se nombra; con una duda no se resuelve ningún fichero. Un rojo que también falla sin la rama lo decide el dev-lead tras la búsqueda en la deuda; el merge a la rama estable, el tag y su push solo con la frase del dev-lead; la fila de la madre de una familia la cierra el dev-lead, no el cierre; con «Camino crítico», `critical-path.md` manda sobre «Flujos core», el cierre solo le añade las filas que el dev-lead aprobó antes, en la spec o en la pregunta de carril de un patch, y un test que añadió la rama, de una suite del alcance y sin fila aprobada, se borra

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-archive` (total, sin migraciones) | 8199 / 8251 | 52 | sin cambio |
| `dist/skills/sdd-propose` (total, sin migraciones) | 8687 / 9400 | 713 | sin cambio |
| `dist/skills/sdd-templates` (total, sin migraciones) | 17959 / 18010 | 51 | sin cambio, `saldo ≤ 0` |
| `dist/skills/sdd-verify` (total, sin migraciones) | 9090 / 9483 | 393 | sin cambio, `saldo ≤ 0` |

Las cuatro skills, contadas juntas, quedan igual o bajan: 43.935 palabras hoy. Lo que crezcan el cierre y el patch se compensa en las plantillas y en el mismo `closing-suite.md`.

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="cpt4 cpt4n" N=1` → `suma: 2 sujetos · coste previsto: 1.07 $`; `cp1` N=1 → 0.42 $; `cp2` N=1, sin medida: ~0,42 | 1.91 |
| GREEN | los mismos, más `cptu` N=1 como control (~0,43) y `cpt3` de `sdd-verify` N=1 → 0.75 $ | 3.09 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="cpt4 cpt4n" N=3` → `suma: 6 sujetos · coste previsto: 3.22 $`; `cp1` N=3 → 1.26 $; `cp2` N=3, ~1,26 | 5.74 |
| Controles tras el último REFACTOR | 0 — `cptu` y `cpt3` ya corren en el GREEN, y el REFACTOR solo toca el punto 3 o la pregunta de carril | 0 |
| Medición tras la revisión final | `SCENARIOS="cpt4 cpt4n" N=1` → `suma: 2 sujetos · coste previsto: 1.07 $` | 1.07 |
| Suma | 24 sujetos como mucho | 11.81 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-22 | aprobada (opción «Apruebo») |
