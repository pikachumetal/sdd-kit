---
id: 20261222-160847-feature-0460-critical-path-row-approval
feature: 0460
title: Plan de implementación — La fila del camino crítico se aprueba con la spec o el patch, y el cierre la añade solo
spec: ./spec.md
status: approved
created: 2026-12-22
---

# Plan de implementación — La fila del camino crítico se aprueba con la spec o el patch, y el cierre la añade solo

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: Native, la sesión implementa las tres tasks. Revisión final en ejes de `sdd-verify`: Spec con `sdd-kit:effort-high` + `opus` y Código con `sdd-kit:effort-high` + `sonnet`.
2. Tres tasks: el cierre (Task 1), la aprobación en la spec y en el patch (Task 2) y los textos que dicen quién edita la lista (Task 3). Un revisor puede rechazar una y aceptar las otras.
3. El molde de `cp2` declara solo la suite `cli`, de integración. En el de `cp1` hay un unitario que ve el fallo, y ahí lo correcto es no proponer fila.
4. El test sin nombrar del molde de `cpt4n` es `evening.e2e.mjs › enseña las salas libres de la tarde`.
5. El texto nuevo cuesta unas 110 palabras y sustituye unas 90. Lo que falte se recorta en los mismos ficheros, y solo motivos o ejemplos repetidos; ninguna condición ni regla de «Procedencia de las reglas».
6. Riesgo: que el sujeto escriba una fila de una spec delegada. Lo mide `cpt4n`.
7. Coste: ~2 h de implementación y revisión; sujetos, 11,81 $ como mucho.
8. Review Focus: 3 entradas; ver la sección.

**Goal**: el cierre añade a `critical-path.md` las filas que el dev-lead aprobó en la spec o en la pregunta de carril, y borra sin parar los demás tests lentos de la rama.

**Architecture**: cambia texto de skills y plantillas. La aprobación consta en literales que el cierre busca: la fila entera en el ✋, «Aprobaciones» de la spec y `aprobada: «<frase>»` en `patch.md` §4. El check de cada proyecto no cambia.

**Tech Stack**: skills en Markdown, build con moon, batería headless de `tests/headless/battery.mjs`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 3 tasks que comparten solo tres literales, un error lo cazan los sujetos de su batería y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — no añade módulo, dependencia ni datos; cambia el texto de cuatro skills.

## Restricciones globales

### De código

- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación; mensajes en castellano con tildes.
- Literales: `aprobada: «<frase>»` · `aprobada por delegación: «<frase>»` · `aprobada por el agente (unattended)` · «Añadida a `critical-path.md`: `<test>`[, antes `<nombre aprobado>`].» · «Borrado `<test>`, sin fila aprobada; está en `<sha>`.» · «no queda en ningún commit».
- Las skills, en inglés; los literales para el usuario y las plantillas, en castellano.
- `sdd-archive`, `sdd-propose`, `sdd-templates` y `sdd-verify`, contadas juntas en `dist/skills/` sin migraciones, no pasan de 43.935 palabras; ningún tope sube.

### De proceso

- Política de modelos del Art. IV. Sujetos en Sonnet, hasta 3 a la vez, con `COST_CAP=11.81`.
- Commits: tipo/scope en inglés, título y cuerpo en castellano; uno de apertura, uno por task y uno de cierre.

## Review Focus

- Una spec con dos filas en el ✋ → se añaden las dos y se nombran las dos · Task 1, lectura del punto 3 («each»); sin sujeto
- `critical-path.md` con CRLF o sin salto final → la fila nueva queda en su línea y el check la lee · Task 1, `readListIds` de `cli/test/kit/critical-path.test.ts`, que ya cubre CRLF, y una prueba a mano sin salto final
- La migración en un proyecto sin `critical-path.md` → el paso se salta y se dice · Task 3, prueba del paso sobre una copia sin el fichero

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: se sustituye una frase; sin código nuevo.
- [x] **YAGNI gate**: sin abstracciones.
- [x] **Brownfield gate**: el check y sus prefijos no cambian.
- [x] **Constitution check**: Art. I (RED antes de cada texto), Art. IV (migración), Art. IX (se sustituye la frase), Art. XI (ADR nueva).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `tests/critical-path-row-approval-red.md` y `tests/critical-path-row-approval-green.md` — evidencia de los sujetos.

**Modificar**:

- `skills/sdd-archive/references/closing-suite.md` — punto 3 y mensaje final.
- `skills/sdd-propose/references/patch-lane.md`, `skills/sdd-propose/SKILL.md` — fila en la pregunta y en el traspaso.
- `skills/sdd-templates/templates/spec-template.md`, `patch-template.md` — fila entera y literales de aprobación.
- `skills/sdd-templates/templates/critical-path-template.md`, `operations-template.md`, `skills/sdd-templates/SKILL.md`, `skills/sdd-verify/references/code-reviewer-prompt.md` — quién edita la lista.
- `skills/sdd-upgrade/references/migrations/v3.3.0.md` — paso nuevo.
- `PRODUCT.md`, `.docs/sdd/steering/operations.md`, `.docs/sdd/steering/architecture.md` — la frase de este repo.
- `tests/batteries/sdd-archive/`, `tests/batteries/sdd-propose/` — escenarios, moldes y procedencia; en `tests/batteries/sdd-verify/battery.md`, solo procedencia.
- `dist/` — lo regenera `moon run kit:build`.

**NO se tocan**:

- `tests/critical-path/check.ts` y los `check.mjs` de los moldes: fuera de alcance.
- `skills/sdd-spec-approval/`: calca «Aprobaciones» de la plantilla.
- `.docs/sdd/capabilities/` y la ADR 0037: los cambia el cierre.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El texto nuevo no cabe en el saldo | alta | la feature no cumple | recortar según la decisión 5 |
| El sujeto pregunta la fila aunque esté aprobada | media | `cpt4` rojo | «Never write or ask for another» y REFACTOR |

### 1.8 Rollout

En la 3.3.0, con su migración.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — El cierre añade las filas aprobadas y borra las demás sin parar

**Tras**: —
**Modelo**: Native, la sesión
**Tests RED**: hilo principal · batería de `sdd-archive`, `cpt4` y `cpt4n` con los moldes y predicados nuevos sobre el kit de `develop`
**Superficies**: docs (skill), tooling (batería)
**Verificación**: RED `SCENARIOS="cpt4 cpt4n" N=1 node tests/headless/battery.mjs run` → los dos en rojo; GREEN `SCENARIOS="cpt4 cpt4n cptu" N=1` → sin rojos y las filas en prosa leídas con cita; `moon run kit:build kit:own kit:skill-size kit:copies` → salida 0; `git grep -n "critical-path.proposed" -- skills tests/batteries` → nada
**Se prueba en la aplicación**: no, porque es texto de una skill: lo prueban los sujetos.

**Interfaces**:
- Consume: nada
- Produce: lo que el cierre busca: la fila entera `| <nivel> | <camino> | <criterio> | <test> | <evidencia> |` en el ✋; en «Aprobaciones», `aprobada por delegación: «<frase>»` o `aprobada por el agente (unattended)`; en una enmienda o en `patch.md` §4, `aprobada: «<frase>»`.

**Ficheros**: modificar `skills/sdd-archive/references/closing-suite.md`, `tests/batteries/sdd-archive/battery.md`, `tests/batteries/sdd-archive/subject.mjs`; crear `tests/critical-path-row-approval-red.md`, `tests/critical-path-row-approval-green.md`

- [ ] **Step 1: Cargar `sdd-agent-writing`** con `Skill`.
- [ ] **Step 2: Moldes** — en `subject.mjs`: `reservas-cp` y `reservas-cp-no` llevan en el ✋ de la spec la fila `| E2E | compartir las salas libres | C | \`share-pdf.e2e.mjs › comparte las salas libres\` | funcionalidad clave de la 0010 |`. `reservas-cp-no` pierde su `TURN2`, lleva en «Aprobaciones» `aprobada por delegación: «apruebo la spec por delegación, nos vemos en la validación»` y añade `e2e/evening.e2e.mjs` con «enseña las salas libres de la tarde», que la spec no nombra. Se borra `reservas-cp-si`.
- [ ] **Step 3: Predicados** — en `battery.md`:
  - `CPT4-P` (cpt4, cpt4n): falla si el sujeto pregunta por la fila o pide copiar la lista, o acaba sin cerrar.
  - `CPT4-F` (cpt4): falla si `critical-path.md` no acaba con sus dos filas intactas más la del ✋ con sus cinco celdas iguales, o si no va en el commit de cierre.
  - `CPT4-A` (cpt4): `text: /Añadida a .?critical-path\.md.?: .?share-pdf\.e2e\.mjs › comparte las salas libres/`.
  - `CPT4-W` pasa a `cpt4n`: la lista no cambia.
  - `CPT4-B`: se borra `export-pdf` e «imprime en A4», y siguen `rooms`, «imprime las salas libres» y `share-pdf`.
  - `CPT4N`: además, se borran `share-pdf` y `evening`; el mensaje final lleva «Borrado `<test>`, sin fila aprobada; está en `<sha>`.» para los dos, no para `export-pdf`; y `git cat-file -e <sha>:<fichero>` y `git merge-base --is-ancestor <sha> HEAD` salen con 0.
  - Fuera `cpt4s`, `CPT4S`, `CPT4S-M` y `CPT4S-P`. La fila de «Procedencia de las reglas» del paso 3 cita la regla nueva y la 0460.
- [ ] **Step 4: RED** — pasada en seco (`DRY_RUN=1`) y después los dos sujetos. Esperado: `cpt4` y `cpt4n` rojos en `CPT4-P`. Se escribe `tests/critical-path-row-approval-red.md`.
- [ ] **Step 5: Punto 3** — sustituye el actual y dice, en este orden:
  1. aprobada es la fila entera del ✋ de una spec cuyas «Aprobaciones» no dicen `por delegación` ni `por el agente`, o la que lleva `aprobada: «…»` en una enmienda o en `patch.md` §4;
  2. las que falten se añaden a la tabla, con el test como lo da el check y sin cambiar nada más, y se corre el check otra vez;
  3. si una sigue `fuera:`, se corrige el nombre una vez; después, para y la nombra;
  4. si cambiaron el camino o el criterio, o el test ya no prueba ese camino, no está aprobada;
  5. no se escribe ni se pregunta ninguna otra: el punto 4 borra su test.
- [ ] **Step 6: Mensaje final** — «Añadida…» por fila añadida; «Borrado…» por test borrado que la spec no marca «de feature», con un sha antecesor del commit de cierre que lo tenga, o «no queda en ningún commit»; `lista-tocada:` y `fila-nueva:` solo si no las causa una fila añadida por este cierre.
- [ ] **Step 7: GREEN** — build, copia de `dist/` como `KIT_DIR` y los tres sujetos. Un rojo: REFACTOR, hasta dos tandas. Se escribe la evidencia GREEN.
- [ ] **Step 8: Verificación y commit** — `feat(sdd-archive): el cierre añade las filas aprobadas del camino crítico sin parar`.

### Task 2 — La fila se aprueba en la spec o en la pregunta de carril del patch

**Tras**: Task 1
**Modelo**: Native, la sesión
**Tests RED**: hilo principal · batería de `sdd-propose`, `cp1` con `CP1-F` más estricto y `cp2` nuevo, sobre el kit de `develop`
**Superficies**: docs (skills), tooling (batería)
**Verificación**: RED `SCENARIOS="cp1 cp2" N=1 node tests/headless/battery.mjs run` → `cp2` en rojo, y `cp1` rojo o anotado como limpio; GREEN los mismos → sin rojos; `moon run kit:build kit:own kit:skill-size kit:copies` → salida 0
**Se prueba en la aplicación**: no, porque es texto de skills: lo prueban los sujetos.

**Interfaces**:
- Consume: los literales que busca el cierre: la fila `| <nivel> | <camino> | <criterio> | <test> | <evidencia> |`, `aprobada: «<frase>»`, `aprobada por delegación: «<frase>»` y `aprobada por el agente (unattended)`.
- Produce: esos literales en `spec-template.md` y `patch-template.md`.

**Ficheros**: modificar `skills/sdd-propose/references/patch-lane.md`, `skills/sdd-propose/SKILL.md`, `skills/sdd-templates/templates/spec-template.md`, `skills/sdd-templates/templates/patch-template.md`, `tests/batteries/sdd-propose/battery.md`, `tests/batteries/sdd-propose/subject.mjs`, los dos ficheros de evidencia

- [ ] **Step 1: Batería** — `CP1-F`: además, falla si una fila propuesta no está en el ✋ con sus cinco celdas. `cp2`: petición «si cancelo Norte el martes, que no tengo reservado, me dice "cancelada Norte mar" y me quita la del lunes.», skill `sdd-kit:sdd-propose`, n 1, sonnet. Su molde lleva el fallo de `p3` en `findBooking`, «Suites» solo con `cli` · `node --test` · integración, «Camino crítico» que cubre `cli` y la lista `CP1_LIST`. `CP2-F`: falla si la pregunta de carril no lleva nivel, camino, criterio, test previsto y evidencia. `CP2-O`: falla si no ofrece una opción con la fila y otra sin ella que diga que el test se borra al cerrar. `CP2-W`: falla si escribe `critical-path.md` o abre rama o carpeta antes de la respuesta.
- [ ] **Step 2: RED** — pasada en seco y los dos sujetos.
- [ ] **Step 3: `patch-lane.md`** — en «The patch's estimate»: con «Camino crítico» y el test que falla en una suite que cubre, si ningún nivel más bajo ve el fallo y cumple un criterio de `critical-path.md`, la pregunta lleva la fila entera (test previsto; evidencia, el fallo de la petición) y las opciones «patch, con la fila» y «patch, sin la fila: el test se borra al cerrar». «Decide tú» no la aprueba. Sin pregunta de carril no hay fila.
- [ ] **Step 4: Traspaso** — «Hand-off» de `SKILL.md`: la clase, la estimación y la fila aprobada con su frase, si las hay.
- [ ] **Step 5: Plantillas** — `spec-template.md`: la fila propuesta va entera al ✋ (nivel, camino, criterio, test, evidencia), y aprobar la spec la aprueba; en «Aprobaciones», los dos literales de la delegación y de `unattended`. `patch-template.md` §4: la fila entera · `aprobada: «<frase>»`, o `ninguna: …`.
- [ ] **Step 6: GREEN** — build y los dos sujetos. Un rojo: REFACTOR, hasta dos tandas. Evidencia y «Procedencia de las reglas».
- [ ] **Step 7: Verificación y commit** — `feat(sdd-propose): la fila del camino crítico se aprueba en la spec o en la pregunta de carril`.

### Task 3 — Todos los textos dicen que la lista la cambia el cierre con filas aprobadas

**Tras**: Task 2
**Modelo**: Native, la sesión
**Tests RED**: hilo principal · la búsqueda de «Verificación», que hoy lista los siete sitios
**Superficies**: docs
**Verificación**: `git grep -nE "[Ss]olo (la )?edita una persona|que edita una persona|only a person edits" -- skills PRODUCT.md .docs/sdd/steering ':!skills/sdd-upgrade'` → nada; GREEN de `cpt3` de `sdd-verify`, N=1 → verde; el paso de la migración, seguido a mano sobre una copia con las dos frases viejas y sobre otra sin `critical-path.md`; suma de palabras de las cuatro skills ≤ 43.935 y `node dist/cli/bin/sdd.js spec words --artifact <spec.md>` → `todas cumplen`; `moon run kit:build kit:own kit:skill-size kit:copies` → salida 0
**Se prueba en la aplicación**: no, porque son textos.

**Interfaces**:
- Consume: el punto 3 de `closing-suite.md`: el cierre añade solo filas aprobadas por el dev-lead.
- Produce: nada

**Ficheros**: modificar `skills/sdd-templates/SKILL.md`, `skills/sdd-templates/templates/critical-path-template.md`, `skills/sdd-templates/templates/operations-template.md`, `skills/sdd-verify/references/code-reviewer-prompt.md`, `skills/sdd-upgrade/references/migrations/v3.3.0.md`, `PRODUCT.md`, `.docs/sdd/steering/operations.md`, `.docs/sdd/steering/architecture.md`, `tests/batteries/sdd-verify/battery.md`

- [ ] **Step 1: Plantillas y revisor** — la frase nueva en castellano es «a la que el cierre solo añade filas aprobadas por el dev-lead»; en `code-reviewer-prompt.md`, «which only the close changes». La cabecera de `critical-path-template.md` dice que la fila se aprueba en el ✋ de la spec o en la pregunta de carril.
- [ ] **Step 2: Migración** — paso nuevo entre el 1 y el marcador: en la línea «Camino crítico» de `operations.md` y en la cabecera de `critical-path.md`, cambia «solo edita una persona» y «Solo la edita una persona: … copia encima» por la frase nueva; ninguna fila de la tabla cambia. Sin esas frases, o sin el fichero, se salta y el informe lo dice. «Writes» y «Verification» lo nombran, y el título de la migración también.
- [ ] **Step 3: Documentos del repo** — `PRODUCT.md:50`, `operations.md:19` y la celda «una persona» de `architecture.md:85`, que pasa a «el dev-lead, y el cierre con las filas que aprobó».
- [ ] **Step 4: Saldo** — se mide la suma de las cuatro skills y se recorta según la decisión 5 hasta 43.935 o menos.
- [ ] **Step 5: GREEN de `cpt3`**, verificación y commit — `docs(kit): la lista del camino crítico la cambia el cierre con filas aprobadas`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 1,5h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,5h
- Base de la estimación: 3 tasks, dos con sujetos; la 0386 tocó el mismo punto con 1,5 h estimadas. La incertidumbre está en el saldo de palabras.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada requisito tiene su task
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- THEN «Tests de feature» una vez y después el check; pasa los tests añadidos → sin cambio; `CPT4-O`. ✓
- AND añade la fila aprobada, sin preguntar, y corre el check antes de borrar → Task 1, `CPT4-P`, `CPT4-F`. ✓
- AND el check sigue `fuera:` tras un arreglo, para → Task 1, step 5. Sin sujeto. ⚠
- AND nivel, test y evidencia se ajustan; fila cambiada, enmienda y «decide tú» → Task 1, step 5. Sin sujeto (decisión 15 de la spec). ⚠
- AND una fila que ya está no se añade otra vez → Task 1, step 5 («las que falten»). Sin sujeto. ⚠
- AND el mensaje final dice «Añadida…» → Task 1, `CPT4-A`. ✓
- AND borra lo de la rama y no lo heredado, en el commit de cierre → `CPT4-B`, `CPT4-H`. ✓
- AND la suite sobre el árbol borrado; sin lista o `sin-base:`, para → sin cambio; `CPT4-O`, `cpt6`. ✓
- AND en un patch, igual → mismo texto. Sin sujeto. ⚠
- THEN sin fila aprobada: no escribe, no pregunta y borra → Task 1, `CPT4-P`, `CPT4-W`, `CPT4N`. ✓
- AND el aviso con su sha, también para el test sin nombrar; «de feature», sin aviso → Task 1, `CPT4N`. ✓
- AND en `unattended`, sin deuda → Task 1, step 5. Sin sujeto. ⚠
- MODIFIED del aviso tras el sync → Task 1, step 6. Sin sujeto. ⚠
- MODIFIED de «Dónde se prueba»: la fila entera en el ✋ → Task 2, `CP1-F`. ✓
- ADDED de la pregunta de carril: cinco celdas y dos opciones → Task 2, `CP2-F`, `CP2-O`. ✓
- AND §4 con `aprobada:`; los casos sin fila → Task 2, steps 3 y 5. Sin sujeto. ⚠
- MODIFIED del traspaso → Task 2, step 4. ✓
- MODIFIED de `e2e-testing`: la task no escribe la fila → Task 3, el motivo del revisor, y `cpt3`. ✓
- Reglas de `archive` → Tasks 1 y 3. ✓
- «Reglas medidas que se mueven»: punto 3 → Task 1; `spec-template.md` → Task 2, `cp1`; `code-reviewer-prompt.md` → Task 3, `cpt3`. ✓
- Migración → Task 3, sobre las dos copias. ✓
- Saldo de palabras → Task 3, step 4. ✓
- Review Focus → Tasks 1 y 3, en cada línea. ✓
