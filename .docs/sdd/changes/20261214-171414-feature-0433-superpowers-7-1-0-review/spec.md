---
id: 20261214-171414-feature-0433-superpowers-7-1-0-review
feature: 0433
title: Qué trae el kit de superpowers 7.1.0
mode: full            # era spike; sube por la enmienda del 2026-12-14
status: approved
created: 2026-12-14
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-14
---

# Spec — Qué trae el kit de superpowers 7.1.0

🦆 Para quien usa el kit no cambia nada: las skills que carga el agente quedan igual, palabra por palabra. La revisión de fuentes deja de salir en rojo antes de la 3.2.0, porque el kit pasa a decir que conoce la versión 7.1.0 de superpowers. Para eso se lee cada cambio nuevo de superpowers frente al texto que el kit copió de él, y se apunta en una tabla si se trae o por qué no. Lo nuevo entra en las copias marcado como quitado, así que no llega a lo que lee el agente. Cada cambio que arregla un fallo que el kit también tiene sale como fila nueva del roadmap.

Validación: agente — el spike solo deja documentos y pines en `upstream.json`, y todo lo que se observa lo miden órdenes: `kit:upstream`, `kit:copies` y `kit:dist-compare`.

## Capacidades

- Modificadas: `cli-tasks` — el brief de la última task y el paquete de revisión (enmienda del 2026-12-14)

## ✋ Decisiones que he tomado yo — valida estas

1. La tabla, con una fila por cambio, va en `upstream-review.md` de la carpeta del spike, calcada de la [revisión de la 0289](../20261102-210125-feature-0289-upstream-review/upstream-review.md): es el fichero que lee `kit:upstream` (`tests/upstream/check.ts:166-216`). `research.md` queda corto, con los objetivos, la recomendación y las filas que se abren, y enlaza la tabla. El alcance pedía `research.md`; así no se escribe la tabla dos veces.
2. El ámbito del `git diff --stat` de la sección son las rutas (`paths`) de todas las entradas de superpowers en `upstream.json`, más `RELEASE-NOTES.md`. Lo que cae en ese ámbito sin pieza del kit (tests, docs) va a una línea «Sin leer», con su porqué.
3. Un fichero nuevo de v7.1.0 que cae en la carpeta de una copia y que el kit no copia se mapea en `notCopied` de `upstream.json`, para que `kit:copies` no dé rojo por fichero sin mapear.
4. Los conflictos de `git merge-file` se resuelven quedándose con el texto del kit y marcando `quita` lo nuevo de la fuente. Ningún conflicto se resuelve con la versión de la fuente, porque eso cambiaría `dist/`.
5. `THIRD_PARTY_NOTICES.md` y los `NOTICE` no se editan a mano: los regenera `moon run kit:build` desde `upstream.json`.
6. Una fila nueva lleva la forma de las de Next, con su brief (`**Toca:**` incluido). Su id no se reserva aquí: lo reserva `sdd-archive` al cerrar (capacidad `spike`, «El cierre de un spike abre las filas que propone su `research.md`»).
7. Una fila «se trae» solo si su arreglo cabe con saldo de palabras ≤ 0 en las skills que toca. Si no cabe, el cambio queda «se mantiene» con ese motivo.

- Política de modelos (solo en `delegate`): ningún revisor de la spec más allá de lo que fije `sdd-spec-review` para un spike · ejes de la revisión final: Spec opus+high, Código sonnet+high · ningún sujeto · en paralelo hasta `control.maxParallelAgents`

### Decisiones tomadas con el dev-lead

- Revisar superpowers 7.1.0 antes de cortar la 3.2.0, por la regla 5 de `CLAUDE.md` — «revision» (2026-12-14, fila 0433)
- impeccable skill-v4.13.7 → skill-v4.13.15 no trae nada, porque es una línea de `skill/reference/init.md` sobre cómo sondear si hay quien conteste. Solo sube su pin — fila 0433 del roadmap
- Las 13 copias anotadas suben a v7.1.0 con `kit:copies-update`, marcando `quita` en todo lo nuevo, y `kit:dist-compare` da «igual» en cada fichero de `dist/` que sale de ellas — «1» (2026-12-14)
- Se trae lo que arregla un fallo que el kit también tiene, comprobado en su copia, y ninguna fila alarga una skill. Las filas se abren sin otra parada — «1» (2026-12-14)

## Forma spike

- **Pregunta**: ¿Qué cambios de superpowers v7.0.2 → v7.1.0 en las rutas que vigila el kit arreglan un fallo que el kit también tiene, y cómo suben los pines sin cambiar lo que carga el agente?
- **Objetivos**:
  - O1 — `upstream-review.md` cubre el 100 % de los ficheros que da `git diff --name-only v7.0.2..v7.1.0 -- <ámbito>`, cada uno con una fila o en «Sin leer»: `kit:upstream` no da ninguna línea `sin fila ni «Sin leer»`.
  - O2 — `moon run kit:upstream` solo da la línea de versión de `sdd-spec-writing`, que se queda en `v7.0.2` (enmienda del 2026-12-14).
  - O3 — `moon run kit:copies` sale con 0, `kit:skill-size` deja todo `SKILL.md` por debajo de 20.000 bytes, y el test de topes de palabras pasa con los topes subidos a lo medido (enmienda del 2026-12-14; antes: «`kit:dist-compare` escribe `igual`…»).
  - O4 — Cada cambio que abre fila cita la línea de la copia o de la pieza del kit que conserva el fallo, y dice dónde va su arreglo con saldo ≤ 0. Ninguna fila se abre sin esa cita.
- **Decisión que desbloquea**: cortar la 3.2.0 con `kit:upstream` en verde, y qué filas de superpowers 7.1.0 entran en el roadmap.

## Scope

- Entra:
  - `upstream-review.md` y `research.md` en la carpeta del spike.
  - `version` a `v7.1.0` en las 17 entradas de superpowers que marca `kit:upstream` y a `skill-v4.13.15` en la de impeccable. Si una entrada se renombra o se mapea, también sus `paths` y `notCopied`.
  - Las copias anotadas de `skills/`, fusionadas con `kit:copies-update -- superpowers v7.1.0`: el texto de v7.1.0 entra, y en cada conflicto se queda el bloque del kit (enmienda del 2026-12-14). `sdd-spec-writing` se queda en `v7.0.2`.
  - `cli/src/tasks/`: el brief de la última task, el paquete de revisión con el mensaje entero y `^{commit}`, con su test.
  - Los topes de palabras de `sdd-worktrees`, `sdd-agent-writing` y `sdd-debugging` en `cli/test/kit/word-budget.test.ts`.
  - `THIRD_PARTY_NOTICES.md` y los `NOTICE`, regenerados por el build.
  - Las filas nuevas del roadmap, una por cada cambio que se trae.
- No entra:
  - Cambiar una regla medida del kit por un cambio de v7.1.0: va a su fila (R2), y el porqué con «I think» se queda como está (0314).
  - Las fuentes que no son superpowers ni impeccable.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada | — | — |

- Filas que implementa: 0433 → `ROADMAP.md` (fila en Now), y ningún otro fichero la nombra: comprobado con `git grep -n 0433 -- ':!.docs/sdd/changes'`, cuyo otro resultado, en `estimation-log.md:324`, es la cifra `43970k`
- El brief de la fila 0433 dice «ningún `skills/` ni `cli/src/` cambia en el spike». La decisión «1» del dev-lead lo matiza: las 13 copias de `skills/` cambian solo en sus marcas, y `dist/` no cambia (O3). El brief se queda como está, porque cuenta cómo se abrió la fila, y manda esta spec.

## Approach

- Subir las 13 copias con `kit:copies-update` y marcar `quita` en todo lo nuevo. Cuesta tocar 13 ficheros de `skills/` solo con comentarios, más los conflictos de `git merge-file` que haya. A cambio, `kit:upstream` sale en verde y `dist/` queda igual, comprobable con `kit:dist-compare`.
- No tocar `skills/` y abrir otra fila para subir las copias. Cuesta que `kit:upstream` siga en rojo al cerrar, y que el corte de la 3.2.0 espere a esa fila.
- Fusionar v7.1.0 tal cual y marcar `quita` solo lo que no se trae. Cuesta que lo que se trae entre sin su fila y cambie lo que carga el agente: sería una feature, no un spike.
- Elegido: el primero — lo eligió el dev-lead: «1».

Partes del cómo que fija:

- Primero se lee cada diff contra su copia y se decide. Después se sube: así cada marca `quita` cita un cambio que ya tiene su fila en `upstream-review.md`.
- Las 4 entradas `concept` de superpowers (`sdd-archive`, `spec-template`, `sdd-grilling` y `cli/src/tasks/`) y la de impeccable suben cambiando solo `version`.
- `kit:copies-update` fusiona y cambia la `version` de cada copia. Después, lo nuevo de la fuente se quita del texto del kit y se cubre con su marca `quita`.
- Cada criterio de los objetivos se cierra con la salida en bruto de su orden, que se guarda en la carpeta del spike.

## Delta de comportamiento

### Capacidad: `cli-tasks`

#### ADDED — El brief de la última task acaba en el siguiente encabezado del plan

- GIVEN un plan con `### Task 1 — A`, `### Task 2 — B` con un `#### Paso 1` y un bloque de código que contiene `## Ejemplo dentro de la valla`, y después `---` y `## Estimación y esfuerzo`
- WHEN se ejecuta `sdd task brief plan.md 2`
- THEN el brief acaba en la valla que cierra el bloque, sin `---` ni `## Estimación y esfuerzo`
- AND lleva `#### Paso 1` y `## Ejemplo dentro de la valla`
- AND el brief de `1` sigue acabando en `### Task 2 — B`

#### ADDED — El paquete de revisión lleva el mensaje entero de cada commit

- GIVEN un repo con un commit `feat: añadir a` cuyo cuerpo es «Porque la Task 1 lo pide en su cuerpo.»
- WHEN se ejecuta `sdd review package plan.md <base> <head> <fichero>`
- THEN la sección «Commits» del fichero lleva el cuerpo del commit
- AND con el id de un árbol como BASE sale con código distinto de 0 y `bad BASE: <id>`

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Topes de palabras

Con la vía rápida (enmienda del 2026-12-14), el texto de v7.1.0 entra en `dist/`, que es lo que mide `cli/test/kit/word-budget.test.ts`. Los topes que se pasan suben a lo medido (dev-lead: «si»), y los demás se quedan como están, con el texto nuevo dentro de su margen.

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-debugging/SKILL.md` | 1676 / 1681 | 5 | 1681 |
| `dist/skills/sdd-debugging/` (total) | 3450 / 3426 | −24 | 3450 |
| `dist/skills/sdd-worktrees/SKILL.md` | 1709 / 1459 | −250 | 1709 |
| `dist/skills/sdd-verify/SKILL.md` | 2537 / 2586 | 49 | sin cambio, `saldo ≤ 0` |
| `dist/skills/sdd-agent-writing/` (total) | 9107 / 8949 | −158 | 9107 |
| `dist/skills/sdd-implement-native/SKILL.md` | 2940 / 3038 | 98 | 3038 |
| `dist/skills/sdd-implement-subagent/SKILL.md` | 2910 / 2951 | 41 | 2951 |
| `dist/skills/sdd-implement-subagent/` (total) | 8426 / 8462 | 36 | 8462 |
| `dist/skills/sdd-spec-writing/SKILL.md` | 3282 / 3450 | 168 | sin cambio, `saldo ≤ 0` |
| `dist/skills/sdd-plan-writing/SKILL.md` | 2125 / 2220 | 95 | sin cambio, `saldo ≤ 0` |

## Enmiendas

- 2026-12-14 — Enfoque: de «marcar `quita` en todo lo nuevo» a la vía rápida de la v3. `kit:copies-update` fusiona el texto de v7.1.0 y entra tal cual; en cada conflicto se queda el bloque del kit, y lo que choca con una regla del kit va con `quita` o `sustituye`: «Never on main», `branch-guard.md`, la cabecera del plan en el brief y el porqué con «I think», que es regla medida (0314). Cae O3 (`dist/` cambia), y la parte de `cli/src/tasks/` (R1) se porta en esta rama. Topes de palabras subidos a lo medido: `sdd-worktrees` 1709, `sdd-agent-writing` total 9107, `sdd-debugging` total 3450. `sdd-spec-writing` se queda en `v7.0.2`, porque con la fusión conserva el 48 % de `brainstorming` v7.1.0 y por debajo del 50 % es propia; se abre la fila «`sdd-spec-writing` pasa a propia». O2 pasa a ser «`kit:upstream` solo da la línea de versión de `sdd-spec-writing`» — el dev-lead, al ver la primera parada: «no no, aqui no publicamos nada si cambio superpowers... se supone que hicimos todo el cambio de v3 para que cuando cambie superpowers sea rapido», y a la integración propuesta, «ok»; a los topes y a `sdd-spec-writing`, «si»; y sobre los topes, «el unico limite que me preocupa es el de los caracteres maximos que hace que claude corte al limpiar contexto» — aprobada: «si»

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-14 | aprobada (opción «Apruebo») |
