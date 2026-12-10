---
id: 20261204-121800-feature-0395-review-findings-to-walkthrough
feature: 0395
title: «Hallazgos de la review» sale de la spec a review.md
mode: lite
status: approved
created: 2026-12-04
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-04
---

# Spec — «Hallazgos de la review» sale de la spec a review.md

🦆 Hoy, cuando revisas una spec para aprobarla, una cuarta parte de lo que lees es la lista de lo que dijo el revisor automático y qué se hizo con cada cosa, unas 778 palabras de mediana. Con el cambio, esa lista va a un fichero aparte, `review.md`, en la misma carpeta, y en la spec queda una línea: «Review: 7 hallazgos, 5 aceptados → review.md». Lo único que sigue a la vista es un hallazgo grave que se rechazó, con su motivo, porque eso sí puede cambiar tu aprobación. La segunda ronda de review lee ese fichero y añade la suya, y el walkthrough apunta a él al cerrar.

Validación: agente — cambia texto de skills, plantillas y baterías que mide el humo; el uso real lo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `spec-review` — dónde quedan los hallazgos («La review adversarial tensa la spec antes del gate») y qué apunta el walkthrough («El walkthrough registra la review de spec»)
- Modificadas: `commit-history` — la apertura commitea `review.md` («La apertura de una feature queda en un commit»)

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: 1 revisor con los siete puntos (sonnet) — señales: `MODIFIED` (dos requisitos de `spec-review`) · tamaño: ~30 líneas en 8 ficheros
- Técnica y dominio (sonnet): si el `MODIFIED` de «La review adversarial tensa la spec antes del gate» conserva el Crítico (Art. IX) que va aceptado con su fila, y si algo del kit trata `review.md` o su ausencia como señal (Scope, «Quién lee los artefactos de la carpeta»)
- Mínimo razonable: este mismo nivel, porque en lite no hay menos de un revisor

1. Enfoque: `review.md` en la carpeta del cambio, frente al walkthrough creado en la review y a mover los hallazgos al cerrar (ver Approach).
2. `review.md` **se queda** en la carpeta y el §2 del walkthrough apunta a él (`→ review.md`); no se copia al §2 ni se borra. Te propuse que `sdd-validate` lo volcara y lo borrara, pero un `review.md` borrado sin commitear para el cierre en el paso 1 de `sdd-archive` («any other path stops the close»), y evitarlo obliga a editar `sdd-archive`, cuya batería es completa (Art. I). Por eso tampoco cambian `sdd-validate` ni `sdd-archive`.
3. Por la decisión 2, el §2 del walkthrough recibe solo `→ review.md` en su línea `Review de spec:`, no la lista. Tu alcance decía «la plantilla del walkthrough, §2: recibir los hallazgos».
4. La regla sale de `sdd-spec-review` §4, no de `sdd-spec-approval`: esa skill solo dice «Fold its findings in as its §4 says», y su texto no cambia.
5. La forma de `review.md`: un encabezado `## Ronda <n>` por ronda y, debajo, una línea por hallazgo con la forma de hoy (`**Aceptado** — <hallazgo> → <cambio hecho en la spec>` · `**Rechazado** — <hallazgo> → <motivo>`). La segunda ronda añade la suya sin tocar la anterior, y el revisor nuevo lee `review.md` además de la spec. Hay una ronda o dos, porque la regla de hoy no tiene tercera. Un cambio que pides en el gate es una enmienda de la spec y no reescribe `review.md`. `<n>` cuenta líneas de hallazgo, también las que se repiten entre rondas.
6. La línea del ✋ es `Review: <n> hallazgos, <m> aceptados → review.md`, con el total de todas las rondas o partida ronda a ronda (enmienda del 2026-12-04), y se sustituye en cada ronda. Debajo va una línea por Crítico rechazado, con su motivo. Un Crítico aceptado ya cambió la spec y no se repite.
7. La tabla de documentos de `architecture.md` no cambia: su fila `changes/<carpeta>/` ya cubre cualquier fichero que escriben el arranque y el cierre de una feature.
8. Quién lee los artefactos de la carpeta, comprobado con `git grep`: `cli/src/estimation/artifacts.ts` y `releases.ts` solo leen `walkthrough.md`, `patch.md` y `hotfix.md`; `sdd-end-release` l. 21 mira `walkthrough.md` y `patch.md`; `.githooks/pre-commit` no nombra la carpeta. Ninguno lee `review.md`.
9. El saldo de palabras de las skills que toca, contadas juntas, queda en ≤ 0. En `sdd-spec-review` §4 se quitan «Críticos aren't rejected without a written reason.» y «the user reads the decisions and the findings, nothing more» (queda «Then the gate.»: lo que lee la persona en el gate lo dice `sdd-spec-approval` §3). Con lo que entra en §4 y en `commit-milestones.md`, el saldo previsto es de ~+2. «and doesn't approve or edit the spec» se queda, porque `feature-flow` la repite como requisito. Se mide en la task y, si sale > 0, se reescribe la frase nueva de §4 hasta que no lo sea. «A config change has no spec, so no review either.» se queda, porque es una regla medida (Procedencia de `sdd-propose`, fila de `review-spec.md` de la 0306: spike y config sin review).
10. El paso del commit de apertura (`commit-milestones.md` l. 9) no se mide con sujetos: es un literal de una lista, y un `review.md` sin commitear lo para igualmente el paso 1 de `sdd-archive`, que corta el cierre por cualquier fichero que no sea un borrador.
11. El humo cuesta ~2,75 $ en 4 sujetos, por encima de los 1–2 $ de la fila del roadmap, porque la segunda ronda (`rr1`) también cambia y entra en el GREEN.
12. Las specs ya cerradas que llevan la sección no se tocan, y tampoco la fixture `tests/batteries/sdd-propose/fixtures/spec-0011-round1.md`: es la entrada del molde, no lo que se comprueba.
13. Una spike no tiene review, así que no lleva `review.md`. Un patch revisa en su `patch.md` §4, que no cambia.
14. `sdd capability merge` sobre una copia de `.docs/sdd`: «sustituido «La review adversarial tensa la spec antes del gate»» y «sustituido «El walkthrough registra la review de spec»» y, en `commit-history.md`, «sustituido «La apertura de una feature queda en un commit»», exit 0.
15. La línea `Review de spec: … → review.md` de `walkthrough-template.md` no se mide con sujetos: es un literal de una línea de plantilla, y la comparación de `dist/` con la fuente de `cli/test/kit/` vigila que llegue.
16. El revisor de una enmienda (`control-profiles`, «su ✋ trae sus hallazgos») no cambia: ese ✋ es el mensaje de la parada, no `spec.md`, y no engorda la spec.
17. `**Aceptado**`, `**Rechazado**`, `## Ronda <n>` y la línea `Review:` son literales en castellano entre backticks en `sdd-spec-review`, como lo son hoy `### Hallazgos de la review` y `**Aceptado** — …` en su §4. `kit:own` se corre en la task.
- Política de modelos: revisor de la spec, 1 en sonnet (y el de la segunda ronda, en sonnet) · revisión final: Spec opus+high, Código sonnet+high, sin eje de Arquitectura (lite, sin plan) · sujetos del humo en tandas de hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que piden las instrucciones del usuario

### Decisiones tomadas con el dev-lead

- Carril lite con perfil `delegate` — «1»
- Los hallazgos van a `review.md`, no al walkthrough creado en la review: lo propuse al ver que la CLI da por cerrada una carpeta con `walkthrough.md` — «sigue», a «¿Sigo con la 1 (`review.md`, en lite) o con la 2 (walkthrough temprano, en full)?»
- En la spec queda una línea con el recuento y la ruta, más cada Crítico rechazado como línea del ✋ — «1»

### Hallazgos de la review

Ronda 1 (sonnet, siete puntos):
- **Aceptado** — Crítico · Art. IX: el recorte de «A config change has no spec, so no review either.» quita una regla medida → el recorte sale (decisión 9); la regla del ✋ exhaustivo de `spec-template.md` (fila `s1`) va en «Reglas medidas que se mueven»
- **Aceptado** — Importante: MR2-D pasa aunque no se escriba ningún hallazgo → fila MR2-E: el recuento del puntero y las líneas de `review.md` coinciden con la lista del revisor
- **Aceptado** — Importante: la segunda ronda no dice qué lee ni cómo escribe → decisión 5 y un AND del delta
- **Aceptado** — Importante: no se dice qué pasa si el registro ya existe al repetir la review → decisión 5 (añadir ronda) y decisión 6 (sustituir la línea del ✋)
- **Aceptado** — Importante: el walkthrough temprano rompe a quien lo trata como señal de cierre → comprobado en `releases.ts:52-63`, `artifacts.ts:86-108` y `sdd-end-release` l. 21; el enfoque cambia a `review.md` (decisión 1, con el dev-lead) y la decisión 8 lista a quién lee la carpeta
- **Aceptado** — Importante: Art. XI, falta la fila de `architecture.md` → decisión 7, la fila `changes/<carpeta>/` ya lo cubre
- **Aceptado** — Importante: `commit-milestones.md` cambia sin escenario, y no se sabe qué pasa en full → decisión 10, y la línea nombra `review.md` en full y en lite
- **Rechazado** — Menor: la V1B-W solo comprueba una línea → con la decisión 2, `sdd-validate` ya no cambia y la fila sale
- **Aceptado** — Menor: el Approach tiene decisiones que no están en el ✋ → decisiones 2, 3 y 13
- **Aceptado** — Menor: el saldo de palabras ≤ 0 no está medido → decisión 9, con lo que entra y sale de cada fichero

Ronda 2 (sonnet, siete puntos):
- **Aceptado** — Crítico: `capabilities/commit-history.md:13` dice «spec, hallazgos de la review de spec… (en lite, solo la spec)», un `MODIFIED` sin declarar → `commit-history` en Capacidades, con su `MODIFIED`
- **Rechazado** — Importante: `control-profiles.md:55`, «su ✋ trae sus hallazgos», los vuelve a meter en el ✋ → ese ✋ es el mensaje de la parada de la enmienda, no `spec.md` (decisión 16)
- **Aceptado** — Importante: la segunda ronda cambia y `rr1` no está en el GREEN → `rr1` entra, su fixture lleva `review.md` con la ronda 1 y entra la fila RR1-R; la previsión sube a 2,75 $
- **Aceptado** — Importante: el THEN del walkthrough no tiene fila → decisión 15, y sale «sigue en la carpeta»
- **Rechazado** — Importante: los literales en castellano chocan con `kit:own` → §4 ya lleva hoy literales así entre backticks y pasa; se comprueba en la task (decisión 17)
- **Aceptado** — Importante: falta la regla de conflicto y el límite de rondas → decisión 5: una o dos rondas, el gate enmienda la spec sin tocar `review.md`, `<n>` cuenta líneas; sale «review repetida tras un «Cambios»», que el kit no tiene
- **Rechazado** — Importante: la fila `changes/<carpeta>/` de `architecture.md` no nombra la review → la review de spec es parte del arranque, que la fila ya nombra, y la lee «su propia sesión» (decisión 7)
- **Aceptado** — Menor: MR2-D pasa sin la línea del Crítico rechazado → MR2-D la exige
- **Aceptado** — Menor: «and doesn't approve or edit the spec» la repite `feature-flow` → se queda, y el saldo sale de otra frase (decisión 9)
- **Aceptado** — Menor: faltan el pre-commit y `sdd-archive` en la búsqueda → decisión 8; el `review.md` olvidado lo para el paso 1 de `sdd-archive` (decisión 10)

## Intent

Hoy `sdd-spec-review` §4 manda escribir cada hallazgo en `### Hallazgos de la review`, dentro del ✋ de la spec. Es una mediana de 778 palabras (entre 238 y 992), el 20 % de lo que revisa la persona en el gate, y lo lee sobre todo un agente ([research de la 0383](../20261203-142716-feature-0383-spec-plan-size-and-cost/research.md) §3.1 y §5, R1). El éxito: la spec deja de llevar esa sección, y la persona sigue viendo en el gate lo único que puede cambiar su aprobación, que es un Crítico rechazado. Sería un fracaso que un hallazgo se perdiera entre la review y el cierre, o que la re-revisión no encontrara la ronda anterior.

## Scope

- Entra:
  - `skills/sdd-spec-review/SKILL.md` §4: los hallazgos van a `review.md` (decisión 5), el ✋ lleva la línea del recuento y los Críticos rechazados (decisión 6), el revisor de la segunda ronda lee `review.md`, el gate deja de nombrar los hallazgos, y entran los recortes de la decisión 9.
  - `skills/sdd-templates/templates/spec-template.md` l. 44: la frase final del bloque de ayuda del ✋.
  - `skills/sdd-templates/templates/walkthrough-template.md` l. 36: la línea `Review de spec:` termina en `→ review.md`.
  - `skills/sdd-implement/references/commit-milestones.md` l. 9: la apertura commitea `review.md`, en full y en lite.
  - `PRODUCT.md` l. 55, glosario «Nivel de review»: dónde quedan los hallazgos.
  - `tests/batteries/sdd-propose/battery.md`: las filas RC1, RC2 y MR2-C pasan a mirar `review.md`; entran MR2-D (la spec ya no lleva la sección, y su ✋ lleva el puntero y cada Crítico rechazado), MR2-E (el recuento cuadra) y RR1-R (la ronda 1 sigue literal y la 2 se añade).
  - La fixture de `rr1`: un `review.md` con la ronda 1, y su spec sin la sección.
  - El delta de `spec-review`.
- No entra: el aviso de tamaño de la spec (0396); los tokens por fase en `timing.json` (0397); los hallazgos de la revisión final (`sdd-verify`), que ya viven en `tasks.md` y en el walkthrough; `sdd-validate` y `sdd-archive` (decisión 2).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «### Hallazgos de la review» en la spec | `skills/sdd-templates/templates/spec-template.md:44` · `skills/sdd-spec-review/SKILL.md:73` · `tests/batteries/sdd-propose/battery.md:183`, `:184`, `:187` · `tests/batteries/sdd-propose/fixtures/spec-0011-round1.md:34` | Scope; la fixture se queda (decisión 12) |
| «Decisiones a validar» como destino de los hallazgos | `.docs/sdd/capabilities/spec-review.md:27` · `PRODUCT.md:55` · `.docs/sdd/capabilities/capabilities.md:32` | delta, `MODIFIED` · Scope; `capabilities.md:32` se queda: habla de la creación de una capacidad, no de los hallazgos |
| «the user reads the decisions and the findings» | `skills/sdd-spec-review/SKILL.md:73` | Scope: la frase queda en «Then the gate.» (decisión 9) |
| «Críticos aren't rejected without a written reason.» | `skills/sdd-spec-review/SKILL.md:73` | Scope: lo lleva la línea del ✋ por Crítico rechazado, «with its reason» |
| «findings of the spec review» | `skills/sdd-implement/references/commit-milestones.md:9` · `.docs/sdd/capabilities/commit-history.md:13` («hallazgos de la review de spec») | Scope · delta, `MODIFIED` |
| «(lite: the spec alone)» | `skills/sdd-implement/references/commit-milestones.md:9` · `.docs/sdd/capabilities/commit-history.md:13` («en lite, solo la spec») | Scope · delta, `MODIFIED` |

- Filas que implementa: 0395 → `ROADMAP.md:16` (la cierra `sdd-archive`); la 0383 (`ROADMAP.md:15`) la nombra como salida y la 0396 (`ROADMAP.md:17`) como dependencia y en «4.875,5 tras la 0395», y eso no cambia — comprobado con `git grep -n "0395" -- ':!.docs/sdd/changes'`.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Then the second round, if it applies: with a Crítico accepted or the central decision rewritten —the one that fixes the chosen approach, in the approaches message or in the ✋, or, without approaches, the one the Intent makes the condition of success—, a new reviewer with the seven points, dispatched as in §3 with `model: sonnet`, rereads the corrected spec once, in full and in lite, and its findings are folded in the same way; a Crítico of that round goes to the gate accepted or rejected with its reason, with no third round.» | sdd-propose · `review-spec.md` §4 y paso 4 (feature 0306) | `skills/sdd-spec-review/SKILL.md` | literal en `skills/sdd-spec-review/SKILL.md`; solo se añade «and `review.md`» tras «the corrected spec» |
| «**Exhaustiva**: cada valor de la spec sale de la entrevista, del roadmap o de ti, y los tuyos están todos aquí» | sdd-propose · `spec-template.md`: el ✋ exhaustivo, cada texto con su literal | `skills/sdd-templates/templates/spec-template.md` | literal en `skills/sdd-templates/templates/spec-template.md`; solo cambia la última frase del bloque |
| «A config change has no spec, so no review either.» | sdd-propose · `review-spec.md` (feature 0306): spike y config sin review | `skills/sdd-spec-review/SKILL.md` | literal en `skills/sdd-spec-review/SKILL.md` (decisión 9) |
| «This skill returns the findings and doesn't approve or edit the spec» | `sin medir` (la repite `feature-flow`) | `skills/sdd-spec-review/SKILL.md` | literal en `skills/sdd-spec-review/SKILL.md` (decisión 9) |

## Approach

- **A. `review.md` en la carpeta del cambio.** Lo escribe la review, se commitea con la spec en la apertura y se queda; el walkthrough apunta a él. Cuesta un fichero más por carpeta. Ninguna herramienta lo lee como señal (decisión 8).
- **B. El walkthrough nace en la review, solo con su §2.** `releases.ts` tomaría el commit de apertura como el de cierre, `artifacts.ts` metería en `estimation-log.md` la fila de una feature a medias y `sdd-end-release` daría por cerrada una feature abierta. Arreglarlo es código de la CLI y un carril full.
- **C. Los hallazgos siguen en la spec y el cierre los mueve.** La persona los sigue leyendo en el gate, que es lo que se quiere quitar.
- Elegido: A — lo eligió el dev-lead: «sigue», tras descartar B por la review.

## Dónde se prueba

- Los hallazgos van a `review.md`, la spec lleva solo el puntero y el recuento cuadra: escenario `mr2` de `tests/batteries/sdd-propose/battery.md`, con MR2-C reescrita, MR2-D («la spec final lleva `### Hallazgos de la review`, o su ✋ no lleva una línea `Review:` con el recuento, en total o ronda a ronda, que acabe en `→ review.md`, o un Crítico `**Rechazado**` de `review.md` no tiene su línea con motivo en el ✋») y MR2-E («el número de líneas `**Aceptado**` y `**Rechazado**` de `review.md` no es el de la lista que devuelve el revisor en `tools.txt`, o los recuentos de la línea del ✋ no cuadran con ellas, en total o ronda a ronda»). Y `rc1`, con RC1 reescrita.
- La segunda ronda lee `review.md` y añade la suya: escenario `rr1`, con su fixture con `review.md` y la fila RR1-R («el `review.md` final no conserva literal la `## Ronda 1` de la fixture, o no tiene `## Ronda 2`»).
- La línea `→ review.md` del walkthrough: sin sujetos (decisión 15).
- Plantillas, topes y reglas medidas: `cli/test/kit/` (`word-budget.test.ts`, `measured-rules.test.ts` y la comparación de `dist/` con la fuente).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `spec-review`

#### MODIFIED — La review adversarial tensa la spec antes del gate (antes: "cada hallazgo aparece en «Decisiones a validar»")

- GIVEN un nivel de review decidido por la rúbrica
- WHEN el agente despacha el revisor con la spec, la constitution, `PRODUCT.md` y las capacidades tocadas
- REMOVED THEN cada hallazgo aparece en «Decisiones a validar» como aceptado (con el cambio en la spec) o rechazado con motivo, antes de pedir la aprobación, salvo un Crítico (Art. IX) de una regla sin fila en «Reglas medidas que se mueven», que aparece aceptado con la fila añadida
- THEN cada hallazgo aparece en `review.md` de la carpeta del cambio, bajo el `## Ronda <n>` de su ronda, como aceptado (con el cambio en la spec) o rechazado con motivo, antes de pedir la aprobación, salvo un Crítico (Art. IX) de una regla sin fila en «Reglas medidas que se mueven», que aparece aceptado con la fila añadida
- AND el ✋ de la spec lleva una línea `Review:` con el recuento de hallazgos y de aceptados, en total o ronda a ronda, que acaba en `→ review.md`, y una línea por Crítico rechazado con su motivo: con 7 hallazgos, 5 aceptados y un Crítico rechazado, dos líneas y ninguna `### Hallazgos de la review`
- AND si la regla de ese Crítico no tiene fila en «Procedencia de las reglas», la fila se añade igual, con Procedencia `sin medir`
- AND con dos revisores cada lente recibe puntos disjuntos y el encargo le prohíbe reportar lo que pertenece al punto de la otra
- AND con un revisor la lente única recibe todos los puntos
- AND si se aceptó un Crítico o se reescribió la decisión central —la que fija el enfoque elegido, en el mensaje de los enfoques o en el ✋, o, sin enfoques, la que el Intent pone como condición de éxito—, un revisor nuevo con los siete puntos, en Sonnet, relee la spec corregida una sola vez, en full y en lite, y sus hallazgos se incorporan igual; después, el gate
- AND el revisor nuevo lee también `review.md`, y su ronda se añade como `## Ronda 2` sin tocar la `## Ronda 1`
- AND sin un Crítico aceptado ni la decisión central reescrita, no hay segunda ronda; y un Crítico de la segunda ronda va al gate aceptado o rechazado con motivo, salvo el Crítico (Art. IX) de una regla sin fila, que va aceptado con la fila añadida, sin tercera ronda

#### MODIFIED — El walkthrough registra la review de spec (antes: "· hallazgos N, aceptados M»")

- GIVEN una feature cerrada
- WHEN se escribe el bloque de tiempo del walkthrough
- REMOVED THEN lleva la línea «Review de spec: no | 1 revisor (lente) | 2 revisores · hallazgos N, aceptados M»
- THEN lleva la línea «Review de spec: no | 1 revisor (lente) | 2 revisores · hallazgos N, aceptados M → review.md»

### Capacidad: `commit-history`

#### MODIFIED — La apertura de una feature queda en un commit (antes: "con spec, hallazgos de la review de spec")

- GIVEN una feature con la spec aprobada y, en full, `plan.md` y `tasks.md` escritos, con uno o más commits desde el `merge-base` con la rama de integración
- WHEN el hilo va a escribir los RED de la primera task (en Native, antes de su `sdd task start`; en lite, a empezar la implementación)
- REMOVED THEN desde el `merge-base` la rama tiene un solo commit, con spec, hallazgos de la review de spec, `plan.md` y `tasks.md` (en lite, solo la spec)
- THEN desde el `merge-base` la rama tiene un solo commit, con spec, `review.md`, `plan.md` y `tasks.md` (en lite, la spec y `review.md`)

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,7h
- Estimación de implementación: 1,2h
- Base de la estimación: la mediana de lite de la research de la 0383 §5 (1,1 h, 14 $). Sin `sdd-validate`, el texto es corto; el riesgo está en las filas nuevas de `mr2` y en la fixture de `rr1`.
- Confianza: media

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-spec-review/SKILL.md` | 1387 / 1460 | 73 | sin cambio |
| `dist/skills/sdd-implement` | 6450 / 6620 | 170 | sin cambio |
| `PRODUCT.md` | 1799 / 1799 | 0 | sin cambio, `saldo ≤ 0` |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="mr2" N=1` → `suma: 1 sujetos · coste previsto: 0.73 $` | 0,73 |
| GREEN | `SCENARIOS="mr2 rc1 rr1" N=1` → `suma: 3 sujetos · coste previsto: 2.02 $` | 2,02 |
| REFACTOR ×2 y relanzamiento | 0: solo si el GREEN sale rojo; entonces para y decide el dev-lead (Art. I) | 0 |
| Controles | 0: `rc1` es el control de que el revisor sigue viendo la fila floja | 0 |
| Medición tras la revisión final | `SCENARIOS="rr1" N=1` → `suma: 1 sujetos · coste previsto: 0.61 $` (RR1-W; aprobada por el dev-lead: «1») | 0,61 |
| Suma | 5 sujetos | 3,36 |

## Enmiendas

- 2026-12-04 — la línea `Review:` del ✋ vale en total o ronda a ronda (AND del requisito «La review adversarial tensa la spec antes del gate», decisión 6, MR2-D y MR2-E) — en el GREEN, 2 de los 2 sujetos con dos rondas propias (`mr2` y `rc1`) la partieron por ronda; es una línea y sirve al Intent; implementada en la Task 1 — aprobada: «1», a «Enmienda: aceptar la línea partida por ronda (Recomendada)»

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-04 | aprobada (opción «Apruebo») |
