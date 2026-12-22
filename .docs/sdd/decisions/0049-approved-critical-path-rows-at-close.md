---
status: accepted
date: 2026-12-22
rutas:
  - skills/sdd-archive/references/closing-suite.md
  - skills/sdd-propose/references/patch-lane.md
  - skills/sdd-templates/templates/critical-path-template.md
  - skills/sdd-templates/templates/operations-template.md
  - skills/sdd-templates/templates/patch-template.md
  - skills/sdd-templates/templates/spec-template.md
  - skills/sdd-verify/references/code-reviewer-prompt.md
  - skills/sdd-tdd/references/writing-e2e.md
---

# El cierre escribe en la lista del camino crítico solo las filas que el dev-lead aprobó antes

## Contexto y problema

Los tests de integración y E2E crecían con cada feature y se quedaban para siempre; en un proyecto del equipo, el cierre pasó más de 40 minutos de tests. Por eso los tests de feature se borran al cerrar y en la base quedan los unitarios y una lista, `critical-path.md`. Esa lista solo la editaba una persona: el cierre paraba a pedirle que copiara la fila, aunque se conocía desde la spec o desde el patch. La 0429 esperó 54 minutos, y también pararon la 0425, la 0394 y la 0458.

## Opciones consideradas

- Seguir igual: solo una persona edita la lista y el cierre espera.
- Preguntar la fila durante la task que escribe el test.
- Aprobar la fila en una parada que ya existe, la spec o la pregunta de carril del patch, y que el cierre la añada.

## Decisión

La tercera. La sesión escribe en `critical-path.md` solo en el cierre, y solo filas que el dev-lead aprobó antes: la que está entera (nivel, camino, criterio, test y evidencia) en el ✋ de la spec cuando la aprueba, o la que lleva `aprobada: «<frase>»` en una enmienda o en `patch.md` §4. Una spec aprobada por delegación, un «decide tú» y una enmienda `sin aprobar` no aprueban filas. Una fila sin aprobar no se escribe ni se pregunta: su test se borra y el mensaje final lo nombra con un commit que lo tiene.

Sigue vigente lo demás. Con «Camino crítico» en `operations.md`, cada test se escribe en el nivel más bajo que ve el fallo. Los tests de las suites del alcance que no están en la lista son de feature: el cierre los pasa una vez y borra los que añadió la rama, en el commit de cierre. El kit no parsea tests: cada proyecto tiene su check, y el kit lee los prefijos de su salida.

### Consecuencias

- El cierre no para por una fila que ya se conocía.
- Quien aprueba la spec aprueba también sus filas: tienen que ir enteras en el ✋.
- Un test que alguien quería conservar se borra si nadie aprobó su fila; se recupera del commit que nombra el mensaje final.
- Un patch pedido como «patch: …» no tiene pregunta de carril, así que su test lento se borra.
- Un cambio de la lista fuera del cierre sigue siendo un hallazgo Important de la revisión final.
- Lo que la base trae fuera de la lista solo se avisa: borrarlo es decisión del dev-lead.

### Confirmación

Los escenarios `cpt4`, `cpt4n`, `cpt4a`, `cpt4d`, `cpt5` y `cpt6` de la batería de `sdd-archive`, `cp1`, `cp2` y `cp3` de `sdd-propose` y `cpt3` de `sdd-verify`; la revisión final comprueba que ninguna task escribe `critical-path.md`.
