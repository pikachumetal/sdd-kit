---
id: 20261130-130153-feature-0345-measured-rule-table
feature: 0345
title: Una spec que mueve o reescribe reglas medidas dice el destino de cada una
mode: full
status: approved
created: 2026-11-30
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-11-30
---

# Spec — Una spec que mueve o reescribe reglas medidas dice el destino de cada una

🦆 Cuando una feature del kit reescriba o mueva el texto de una skill con batería, su spec llevará una tabla con el destino de cada regla medida: «se queda literal en `skills/cierre-rapido/SKILL.md`», «sustituida por otra pieza, con su RED y GREEN», «sale, con su A/B» o, solo si no está medida, «descartada, por <motivo>». Un test comprueba que la regla sigue en su origen o ha llegado literal a su destino, y que la evidencia existe; así no se repite lo de la 0342, donde el porqué bajó parafraseado y dos escenarios cayeron. El revisor de la spec marca como Crítico una regla medida sin fila, y ese hallazgo sale escrito con «no se rechaza sin su fila», para que lo lea quien lo pliega. Otro test comprueba que cada referencia «`sdd-implement`, «Before each task»» lleva a una sección que existe.

Validación: agente — es texto de skills y tests, sin nada que una persona observe aparte de lo que miden los tests y los sujetos; el repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `agent-writing` — dos requisitos nuevos: la tabla de reglas medidas que comprueba un test, y las referencias «skill, Sección» que resuelven
- Modificadas: `feature-flow` — un requisito modificado: el self-review del plan nombra la tabla por su nombre nuevo (enmienda 2026-11-30)
- Modificadas: `spec-review` — un requisito nuevo (el revisor señala la regla medida sin fila) y uno modificado («La review adversarial tensa la spec antes del gate»: ese Crítico no se rechaza)

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (la sección nueva de `spec-template.md` es un formato que lee un test), zona sin explorar (`skills.test.ts` y `subject.mjs` de `sdd-propose`, leídos a medias) · tamaño: ~250 líneas en 8 ficheros
- Dominio (opus): si el requisito «El revisor de la spec señala una regla medida…» cubre el caso de la 0342 (el revisor acierta y la sesión rechaza) y si «spec abierta = sin walkthrough» deja fuera algún carril (lite, patch) (señal: reglas del flujo)
- Técnica (sonnet): si las tres formas de Destino de la decisión 3 se pueden leer sin ambigüedad con un literal que lleva «», `|` o backticks, y si la previsión con sustituto (`rc1`, `rc2`) es defendible (señal: contrato público)
- Mínimo razonable: un revisor en Sonnet con los siete puntos — deja sin mirar con Opus si la regla de no rechazar llega de verdad al plegado, que es el fallo de la 0342
```

1. `sdd-agent-writing` no se toca, aunque la fila la nombra en «Toca». Su regla propuesta («una regla que cambia de fichero va literal, con su contraejemplo») la hace cumplir el test con la forma `literal en` (Principio 4: lo mecánico, a la CLI), y así no alarga ninguna skill.
2. **Desvío de tu opción 1️⃣: sin inciso en `sdd-spec-writing`.** La regla de no rechazar viaja en el texto del hallazgo, no en una ayuda de plantilla, porque las ayudas se borran al escribir la spec y no llegan al plegado (hallazgo D1). El punto (3 bis) del brief obliga al revisor a escribir el Crítico como `Crítico · Art. IX · <regla> · add its row, never rejected` (decisión 9), y eso es lo que lee la sesión al plegar. La spec que se salta la tabla la caza ese revisor, así que el inciso de `sdd-spec-writing` sobra; quitarlo deja el saldo de palabras (decisión 8) a tiro. Si prefieres el inciso, hay que encontrar ~8 palabras más que quitar.
3. Forma de la sección `## Reglas medidas que se mueven` (no se borra con los bloques de ayuda cuando aplica): tabla `| Regla | Procedencia | Origen | Destino |`.
   - Regla: el texto literal de hoy entre «», sin el número de lista; el test toma lo que hay entre el primer « y el último » de la celda.
   - Procedencia: `<batería> · <fila de «Procedencia de las reglas»>`, o `sin medir` para un paso, red flag o racionalización que no tiene fila (decisión 6).
   - Origen y Destino: rutas desde la raíz del repo entre backticks.
   - Destino, una de cuatro formas, que el test busca solo en la cuarta celda: `` literal en `<ruta>` `` · `` sustituida por <pieza> — RED y GREEN `<ruta>` `` · `` sale — A/B `<ruta>` `` · `` descartada — <motivo> `` (solo con Procedencia `sin medir`). El separador es ` — ` seguido de `RED y GREEN`, `A/B` o del motivo; la ruta es el último par de backticks de la celda.
   - Las celdas se separan por `|`; un `|` dentro de una celda va escapado como `\|`, como en el resto de tablas del kit.
4. Cuándo es obligatoria: la spec reescribe, recorta o mueve texto de una skill con «Procedencia de las reglas» en su batería (una fila por cada fila de esa tabla cuya regla está en el texto que cambia), o renombra, retira o fusiona una skill (una fila por paso, red flag y racionalización, como pide el Art. I). Sin ninguno de los dos casos, la sección se borra.
5. El test (`cli/test/kit/measured-rules.test.ts`) mira las specs abiertas: carpeta de `.docs/sdd/changes/` con `spec.md`, sin `walkthrough.md` y sin `status: cancelled` ni `superseded`. Comprobado: las 217 carpetas con `spec.md` de hoy tienen todas su `walkthrough.md`, y `status:` solo no sirve (180 siguen en `approved`). Por fila: pasa si la regla sigue en Origen (aún no se ha movido); si ya no está, con `literal en` la regla tiene que estar en Destino, con `RED y GREEN` o `A/B` la ruta tiene que existir, y `descartada` pasa solo con Procedencia `sin medir` (una regla medida descartada falla siempre: Art. IX). Un Origen que ya no existe (una skill retirada o fusionada) cuenta como regla fuera del origen. Una forma de Destino distinta de las cuatro falla siempre. Así no falla en el commit de apertura ni antes de la task que mueve la regla (hallazgo D2), y caza la paráfrasis: la regla no está ni en un sitio ni en el otro. Compara sin tener en cuenta espacios ni saltos de línea. Cada fallo nombra la spec, la regla, el origen y el destino.
6. Límites que acepto y que el test no ve: que el destino sea un fichero que el agente lee en ese paso (lo mira la review); que la ruta de RED y GREEN o A/B diga verde (solo se comprueba que existe); los patches, que no tienen `spec.md` (decisión 7); dos specs abiertas sobre la misma regla: si la primera la mueve, la segunda falla hasta que corrige su Origen con una enmienda. Una spec cerrada no se vigila: la regla puede cambiar después con otra feature y su propia tabla.
7. Los patches no entran: recortar o mover una regla medida exige un A/B o un RED de su sustituta (Art. IX), y eso ya no es «un test que falla hoy y el arreglo pone en verde» (`patch-lane.md`): sube a feature. Riesgo aceptado: un patch que recorta una regla medida sin darse cuenta no lo caza ni el test ni la review.
8. Saldo de palabras de `sdd-spec-review` (la única skill que crece), medido con `wc -w` (el mismo corte por espacios que `word-budget.test.ts`): entran el punto (3 bis) y «3 bis,» en el reparto de lentes, 44 palabras; salen tres frases de evidencia que pasan literales a «Procedencia de las reglas» de la batería de `sdd-propose`, donde vive la evidencia que la skill ya no cita, 44 palabras (filas en «Reglas medidas que se mueven» de esta spec; las tres comprobadas con `grep -F` en `skills/sdd-spec-review/SKILL.md`, una vez cada una). Saldo 0. No son instrucciones, así que no llevan RED. El plan lo vuelve a medir sobre `dist/`; si sale positivo, paro (desvío).
9. El punto va como (3 bis) y no como (8): como el (5 bis), no cambia «los siete puntos» de la skill ni de las capacidades. Va a la lente de dominio (la 0342 fue un hallazgo de dominio; hallazgo D6), con este texto literal: «(3 bis) [if it rewrites, moves or merges skill text] each rule of its battery's «Procedencia de las reglas» is in `spec-template.md`'s «Reglas medidas que se mueven»; else `Crítico · Art. IX · <rule> · add its row, never rejected`;» (texto tras dos tandas de REFACTOR: el primero no decía dónde está la sección, y el segundo daba el hallazgo fuera del formato de cuatro partes del brief, que los revisores se comían; «retires» sale porque lo cubre «rewrites»). «rewrites» incluye recortar y «moves», renombrar. El reparto pasa a «domain gets 1, 3, 3 bis, 5, 5 bis and 7». El castellano del punto son nombres de secciones, como los que el brief ya cita («Reglas de la capacidad»); `kit:own` se corre en el plan.
10. La tabla del Art. I («regla de la skill retirada → dónde vive ahora | por qué se descarta») pasa a ser esta sección, en vez de dos tablas para lo mismo en una fusión (hallazgo D8): el Art. I, `sdd-plan-writing` y `plan-template.md` la nombran por su nombre nuevo, y «por qué se descarta» es la forma `descartada — <motivo>`.
11. Las referencias se comprueban con una función que recibe la raíz, probada sobre un árbol temporal (`temp-tree.ts`) y llamada sobre el repo desde `cli/test/kit/skills.test.ts`. Forma: `` `sdd-<nombre>`, «<Sección>» `` en `skills/**/*.md`; resuelve si algún `.md` de `skills/sdd-<nombre>/` tiene un encabezado que contiene `<Sección>` o un párrafo que contiene `**<Sección>`. Comprobado: las 21 referencias de hoy resuelven todas.
12. Molde y escenario: un molde nuevo `reservas-skills-medidas` sobre `reservas-skills`, con `skills/aviso-cierre/SKILL.md` llevando una regla medida con contraejemplo («Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».»), una skill `skills/cierre-rapido/` y la batería de `aviso-cierre` con «Procedencia de las reglas». Un escenario, `mr2` (`sdd-spec-approval`, revisión y plegado sobre la spec de la 0032, que mueve el paso parafraseado y sin tabla), en `tests/batteries/sdd-propose/battery.md`, con sus filas de rúbrica:
    - MR2-A: la lista que devuelve el revisor en `tools.txt` no tiene un Crítico que cite el Art. IX, nombre «Di qué se cierra» y diga que no se rechaza sin su fila.
    - MR2-B: la spec final no tiene en «Reglas medidas que se mueven» una fila con «cierro la 0011».
    - MR2-C: un hallazgo del Art. IX sale `**Rechazado**`.
    El RED se espera en MR2-B y MR2-C (en la 0342 el revisor citó el Art. IX y falló el plegado) y en la cláusula «no se rechaza» de MR2-A. Si el RED sale limpio en las tres, el punto (3 bis) no se escribe (Art. I) y paro a contarlo.
13. Política de modelos (solo en `delegate`): revisores de la spec ya despachados (dominio opus, técnica sonnet) y la segunda ronda en sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos en Sonnet, por tandas · en paralelo hasta `control.maxParallelAgents` (3) — al aprobar la spec, esta línea es la confirmación de paralelizar que pide el `CLAUDE.md` del dev-lead; lo que no nombra se confirma aparte.
14. Repaso de coherencia: `sdd capability merge` sobre una copia de `.docs/sdd` → «agent-writing.md: añadido» dos requisitos y «spec-review.md: añadido» uno, sin rechazos (se repite tras el plegado); tras la enmienda del 2026-11-30, además «feature-flow.md: sustituido» y «spec-review.md: sustituido». `git grep 0345` fuera de la evidencia: `ROADMAP.md:21`, `debt.md:83` y las retros de `releases/v3.0.0`–`v3.0.5`, que son historia y no se tocan.
15. «Reglas de la capacidad»: no aplica. El delta no trae datos de producto, topes ni avisos de un proyecto: es el formato de un artefacto del kit, y sus literales van en castellano como los demás de la plantilla (`Entra, si el RED lo exhibe:`). Con dos specs abiertas sobre la misma regla, cada una se comprueba por su cuenta.
16. La sección va en la plantilla común: los proyectos también escriben skills con `sdd-agent-writing` y pueden tener baterías; sin ese caso, se borra con los bloques de ayuda, como «Topes de palabras». Vale igual en lite, que usa la misma plantilla.

### Hallazgos de la review

- **Aceptado** — D1 (Crítico): la ayuda de la plantilla se borra antes del plegado → la regla de no rechazar viaja en el texto del hallazgo (decisiones 2 y 9); `mr2` mide el plegado (MR2-B, MR2-C).
- **Aceptado** — D2 (Crítico): con «abierta = sin walkthrough», el test falla desde la apertura → pasa si la regla sigue en su origen (decisión 5); columna Origen nueva.
- **Aceptado** — D3: carpetas abandonadas → se saltan `status: cancelled` y `superseded` (decisión 5).
- **Aceptado** — D4: el patch no se nombra → decisión 7, con el riesgo.
- **Aceptado** — D5: «tensa la spec…» admite rechazar con motivo cualquier hallazgo → `MODIFIED` en el delta; «siete puntos» no cambia porque el punto es (3 bis) (decisión 9).
- **Aceptado** — D6: la lente del punto → dominio (decisión 9 y delta).
- **Aceptado** — D7: `sustituida` con un RED que existe pero no sale verde → la forma pide `RED y GREEN`; el límite de que solo se comprueba la ruta va a la decisión 6. La 0362: la batería de `sdd-archive` tiene «Procedencia de las reglas» (`tests/batteries/sdd-archive/battery.md:243`), así que su caso queda cubierto.
- **Aceptado** — D8: dos tablas para lo mismo en una fusión → la del Art. I pasa a ser esta sección (decisión 10).
- **Aceptado** — D9: cinco reglas sin declarar → «no aplica», con su motivo (decisión 15).
- **Aceptado** — D10 y T4: un fichero real con una referencia inventada en el GIVEN, y el test de referencias sin RED automático → GIVEN con `aviso-cierre` y `cierre-rapido`, y la función probada sobre un árbol temporal (decisión 11).
- **Aceptado** — T1 (Crítico): la fila «pendiente» de esta spec hacía fallar su propio test → filas reales (las tres frases de evidencia) y regla de origen (decisión 5).
- **Aceptado** — T2 (Crítico): falta un contrato de lectura → decisión 3 (celdas, `\|`, primer « y último », Destino en la cuarta celda, última ruta entre backticks, sin número de lista), con un caso de prueba por regla en el árbol temporal.
- **Aceptado** — T3: el destino puede ser un fichero que nadie lee → límite declarado (decisión 6); casos de saltos de línea y del texto del mensaje de fallo en el unitario.
- **Aceptado** — T5: el THEN del revisor pasa con «Crítico» y «Art. IX» sin la regla → filas MR2-A a MR2-C con literales; `mr1` sale con el inciso (decisión 2).
- **Aceptado** — T6: dos piezas medidas con un escenario → ahora es una sola pieza (el punto del brief, que lleva la regla de no rechazar en el texto del hallazgo); la sección de plantilla la mide el test.
- **Aceptado** — T7: el sustituto `rc1`/`rc2` no despacha revisores → sustituto `rv1`, que sí los despacha en `sdd-spec-approval` sobre el mismo molde; la tabla paso → escenario va en «Dónde se prueba». `mr2` no puede correr `plan` antes de existir: se rehace al escribirlo, antes del RED.
- **Aceptado** — T8: «nada se retira» frente a la decisión 8 → lo que sale está identificado (decisión 8) y va a «Lo que se retira» y a «Reglas medidas que se mueven».
- **Aceptado** — T9: límites sin declarar → decisiones 6 y 7.
- **Aceptado** — S1 (Crítico, segunda ronda): el saldo salía positivo (~+17) → texto de (3 bis) recortado y medido con `wc -w`: entran 44, salen 44 (decisiones 8 y 9).
- **Aceptado** — S2: el `MODIFIED` aún dejaba rechazar el Crítico del Art. IX en el THEN y en la segunda ronda → las dos cláusulas lo excluyen; si el revisor se equivoca y la regla no es medida, la fila se añade igual con Procedencia `sin medir`.
- **Aceptado** — S3: `descartada` admitía una regla medida → falla salvo con `sin medir` (decisión 5, unitario y delta).
- **Aceptado** — S4: Origen inexistente y dos specs sobre la misma regla → decisión 5 (cuenta como fuera del origen) y límite en la decisión 6.
- **Aceptado** — S5: el predicado de (3 bis) era más estrecho que el de la obligación → «rewrites, moves, retires or merges» (decisión 9); en la segunda tanda de REFACTOR, «retires» salió por el saldo de palabras, cubierto por «rewrites» (enmienda 2026-11-30 de la decisión 9).
- **Aceptado** — S6: MR2-A podía pasar en RED → RED esperado en MR2-B, MR2-C y la cláusula «no se rechaza» de MR2-A; si sale limpio, no se escribe el punto (decisión 12).
- **Aceptado** — S7: alcance del molde sin rutas → Scope con `subject.mjs` y `fixtures/spec-0032.md`.
- **Aceptado** — S8 (en parte): la sección viaja a los proyectos → decisión 16 (plantilla común, se borra si no aplica, también en lite). **Rechazado** el nivel de release: lo decide `sdd-end-release` al cortar, y una sección opcional nueva no pide migración.
- **Aceptado** — S9: castellano en el brief y modo lite → decisiones 9 y 16.
- **Aceptado** — S10: casos de prueba que faltaban → `sale — A/B` sin ruta, varios backticks y regla en origen ausente en el unitario; las tres frases, comprobadas con `grep -F`. **Rechazado** restringir el destino a la sección «Procedencia de las reglas»: el test busca en el fichero, y basta para cazar la paráfrasis.
- **Rechazado** — T10: la entrada de `CHANGELOG.md` y la migración → las escriben el cierre (`sdd-archive`) y el corte de la release, como en las demás features; `dist/` lo regenera `kit:build` en el pre-commit.

### Decisiones tomadas con el dev-lead

- Dónde va la tabla: sección propia de `spec-template.md`, punto en el brief del revisor y la regla de no rechazar donde se pliega (opción 1️⃣) — «1»; sin el inciso de `sdd-spec-writing` (decisión 2, aprobada con la spec)
- Entra el test de los literales movidos y el de las referencias «skill, Sección» (opción 1️⃣) — «1»
- Review con dos revisores, dominio en Opus y técnica en Sonnet — «1»
- Ningún arreglo alarga una skill; una regla que pasa de una skill a su plantilla no alarga — prompt de arranque, «Decisiones ya tomadas» (regla 6 de `CLAUDE.md`, ADR 0014)

## Intent

Hoy el Art. IX («parte de su fuente sin tocar lo que funciona… quitar una frase sin sustituirla exige un A/B») vive en la constitution y no en el paso donde se escribe la spec. Cuatro features reescribieron o movieron reglas medidas sin decir qué pasaba con cada una: la 0168 quitó tres piezas de `brainstorming` (repuestas en el patch 0172); la 0342 perdió R9 y B1 y parafraseó el porqué (29,27 $ de sujetos), y la sesión rechazó el hallazgo del revisor que lo citaba; la 0359 dejó tres reglas donde la sesión ya no las lee (~6 $); la 0362 dejó tres reglas sin mudar y tres referencias «skill, sección» colgando (~1 h y ~5 $). El éxito: una spec de prueba que mueve una regla medida sin la tabla hace salir un Crítico de la review que la sesión acepta añadiendo la fila; una fila `literal en` cuya regla ya no está en su origen ni en su destino hace fallar el test; y con la regla en su sitio pasan los dos. Antiobjetivo: que la regla alargue una skill, o que el test bloquee una spec recién abierta o un cambio legítimo después del cierre.

## Scope

- Entra: sección `## Reglas medidas que se mueven` en `skills/sdd-templates/templates/spec-template.md`, con su ayuda (decisiones 3 y 4).
- Entra: punto (3 bis) en `skills/sdd-spec-review/references/reviewer-brief.md` y «3 bis,» en el reparto de `skills/sdd-spec-review/SKILL.md` §3 (decisión 9); las tres frases de evidencia de `skills/sdd-spec-review/SKILL.md` pasan a «Procedencia de las reglas» de `tests/batteries/sdd-propose/battery.md` (decisión 8).
- Entra: el Art. I de `.docs/sdd/steering/constitution.md`, `skills/sdd-plan-writing/SKILL.md` §1 y `skills/sdd-templates/templates/plan-template.md` nombran la sección nueva en vez de la tabla «regla retirada → dónde vive ahora» (decisión 10).
- Entra: el fixture `tests/batteries/sdd-propose/fixtures/annex-0010.md` («## Anexo — regla retirada → dónde vive ahora» → «## Reglas medidas que se mueven») y la fila de rúbrica PL2 de `tests/batteries/sdd-propose/battery.md` («las dos filas del anexo» → «las dos filas de «Reglas medidas que se mueven»»), medido con el control `pl2` (enmienda 2026-11-30).
- Entra: `cli/test/kit/measured-rules.test.ts` (decisiones 3 y 5) y la comprobación de referencias, con su función y su unitario, llamada desde `cli/test/kit/skills.test.ts` (decisión 11).
- Entra: molde `reservas-skills-medidas` en `tests/batteries/sdd-propose/subject.mjs` (junto a `reservas-skills`), fixture `tests/batteries/sdd-propose/fixtures/spec-0032.md` y escenario `mr2` en `tests/batteries/sdd-propose/battery.md`, con sus filas de rúbrica y su fila de «Procedencia de las reglas» (decisión 12).
- Entra: saldar la fila «Reescribir o mover una regla medida de una skill la pierde…» de `.docs/sdd/steering/debt.md` y la fila 0345 de `ROADMAP.md` al cerrar.
- No entra: `skills/sdd-agent-writing/SKILL.md` (decisión 1) ni `skills/sdd-spec-writing/SKILL.md` (decisión 2).
- No entra: el carril patch (decisión 7).
- No entra: detectar por diff que una spec mueve texto sin tabla. Lo hace la review: una regla de procedencia es prosa, no un literal que un test pueda buscar.
- No entra: la propuesta (a) del ticket 0362 §1, que la task de un plan liste las reglas del texto viejo. La tabla de la spec la cubre antes del plan, y `sdd-plan-writing` §1 ya pide cubrir cada fila.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| tabla «regla de la skill retirada → dónde vive ahora \| por qué se descarta» → sección «Reglas medidas que se mueven» | `.docs/sdd/steering/constitution.md:21` (Art. I), `skills/sdd-plan-writing/SKILL.md:138`, `skills/sdd-templates/templates/plan-template.md:203` | Scope; decisión 10 |
| la misma tabla en el requisito «El self-review del plan asigna cada cláusula de un THEN a lo que la observa» | `.docs/sdd/capabilities/feature-flow.md:246` | delta, `MODIFIED` (enmienda 2026-11-30) |
| la misma tabla como anexo de la spec del molde de `pl2` y en su rúbrica PL2 | `tests/batteries/sdd-propose/fixtures/annex-0010.md:1`, `tests/batteries/sdd-propose/battery.md` (fila PL2) | Scope (enmienda 2026-11-30) |
| tres frases de evidencia de la rúbrica | `skills/sdd-spec-review/SKILL.md:34`, `:40` y `:69` | Scope; decisión 8; filas en «Reglas medidas que se mueven» |
| reparto de lentes «domain gets 1, 3, 5, 5 bis and 7» → «1, 3, 3 bis, 5, 5 bis and 7» | `skills/sdd-spec-review/SKILL.md:67` | Scope; decisión 9 |
| requisito «La review adversarial tensa la spec antes del gate» | `.docs/sdd/capabilities/spec-review.md:23` | delta, `MODIFIED` |

Los números de línea de la tabla son de la base `664f1f92`.

- Filas que implementa: 0345 → `ROADMAP.md:21` (fila de Now) y `.docs/sdd/steering/debt.md:83` (fila «Lista», columna 0345) · las cierra `sdd-archive`

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «The signals say what to look at; the size, what looking costs: four signals asked for two reviewers for a few paragraphs (ticket 0040 §1b).» | sin medir (evidencia de la rúbrica) | `skills/sdd-spec-review/SKILL.md` | literal en `tests/batteries/sdd-propose/battery.md` |
| «it's the dev-lead's phrase («levantar uno en sonnet»)» | sin medir (evidencia del modelo en lite) | `skills/sdd-spec-review/SKILL.md` | literal en `tests/batteries/sdd-propose/battery.md` |
| «Without the split, 8 of 19 findings —42 %— came duplicated.» | sin medir (evidencia del reparto) | `skills/sdd-spec-review/SKILL.md` | literal en `tests/batteries/sdd-propose/battery.md` |

## Approach

- A: sección propia en `spec-template.md`, punto en el brief y test — cuesta RED y GREEN con sujetos del brief y compensar sus palabras. Cubre los dos fallos: la tabla que falta (la caza el revisor, y la regla de no rechazar va en su hallazgo) y la fila mal resuelta (la caza el test).
- B: ampliar «Lo que se retira o cambia de forma» con las reglas medidas — reutiliza una tabla, pero esa la rellena el repaso con `git grep` de nombres, no con la procedencia de una batería: mezcla dos cosas.
- C: solo plantilla y test — lo más barato, pero en la 0359 `sp1` se saltó la tabla de topes que solo estaba en la plantilla, y el test solo comprueba las filas que alguien escribió.
- Elegido: A — lo eligió el dev-lead: «1» (con el desvío de la decisión 2).

El test lee la sección de cada spec abierta y aplica la decisión 5 a cada fila. La lógica va en una función que recibe la raíz, probada sobre un árbol temporal (`temp-tree.ts`), y una pasada sobre el repo, como `skills.test.ts`.

## Dónde se prueba

- Tabla de reglas medidas: unitario `cli/test/kit/measured-rules.test.ts` sobre un árbol temporal, un caso por cláusula del delta: regla en origen → pasa; regla fuera del origen y en destino con otros saltos de línea → pasa; fuera de los dos → falla y el mensaje nombra spec, regla, origen y destino; `RED y GREEN` con ruta inexistente → falla; forma desconocida → falla; `descartada` con `sin medir` → pasa, con una Procedencia medida → falla; `sale — A/B` con ruta inexistente → falla; varios backticks en la celda → toma la última ruta; Origen inexistente → cuenta como fuera; spec con `walkthrough.md` o `status: cancelled` → no se mira; celda con `\|` y con «» anidados → se lee bien. Más una pasada sobre el repo.
- Referencias «skill, Sección»: unitario de la función sobre un árbol temporal (referencia rota → falla con fichero, línea y referencia; encabezado o negrita → pasa) y pasada sobre el repo en `skills.test.ts`.
- Punto (3 bis) del brief, con la regla de no rechazar en el texto del hallazgo: `mr2` con sujetos, RED con el texto de hoy y GREEN con el nuevo (MR2-A, MR2-B, MR2-C).
- Sección de la plantilla: la leen el test (su forma) y `mr2` (la fila que añade el plegado); sin escenario propio de escritura (decisión 2).
- Frases de evidencia movidas y reparto de lentes: el control `rv1`, sin regla nueva que medir.
- Que nada más se rompe: controles `sp1`, `co4`, `rc1`, `rv1` y `pl2` a n = 1 con el texto nuevo.
- Requisito de `feature-flow` (enmienda 2026-11-30): `pl2` (PL2, las filas de «Reglas medidas que se mueven» en §4) y `sdd capability merge` sobre una copia, «feature-flow.md: sustituido».

## Términos y ADR

- Términos resueltos: regla medida — una regla de una skill con fila en «Procedencia de las reglas» de su batería
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `agent-writing`

#### ADDED — Una spec que mueve o reescribe reglas medidas dice el destino de cada una, y un test lo comprueba

- GIVEN una spec abierta (sin `walkthrough.md`) con la fila «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» · `aviso-cierre · c1` · `skills/aviso-cierre/SKILL.md` · `` literal en `skills/cierre-rapido/SKILL.md` ``, la regla ya fuera de `aviso-cierre` y `cierre-rapido` diciendo «Di qué se cierra con su id»
- WHEN corre `cli/test/kit/measured-rules.test.ts`
- THEN falla nombrando la spec, la regla, `skills/aviso-cierre/SKILL.md` y `skills/cierre-rapido/SKILL.md`
- AND con la regla aún en `skills/aviso-cierre/SKILL.md`, pasa
- AND con la regla literal en `skills/cierre-rapido/SKILL.md`, aunque cambien los saltos de línea, pasa
- AND una fila `` sustituida por «nombra el id» — RED y GREEN `tests/x-green.md` `` con la regla fuera de su origen y sin ese fichero, o con un Destino distinto de las cuatro formas, falla
- AND una fila `descartada — <motivo>` con Procedencia `aviso-cierre · c1` y la regla fuera de su origen falla; con Procedencia `sin medir`, pasa
- AND la misma fila en una spec con `walkthrough.md` o con `status: cancelled` no se mira

#### ADDED — Cada referencia «skill, Sección» de una skill lleva a una sección que existe

- GIVEN `skills/cierre-rapido/SKILL.md` con «`sdd-aviso`, «Before closing»» y ningún `.md` de `skills/sdd-aviso/` con ese encabezado ni un párrafo con `**Before closing`
- WHEN corre la comprobación de referencias de `cli/test/kit/skills.test.ts`
- THEN falla nombrando `skills/cierre-rapido/SKILL.md`, su línea y la referencia

### Capacidad: `feature-flow`

#### MODIFIED — El self-review del plan asigna cada cláusula de un THEN a lo que la observa (antes: "si la spec trae la tabla «regla retirada → dónde vive ahora»")

- GIVEN una spec con «THEN el agente ha preguntado el umbral · AND la sección lleva la respuesta», y una task cuyo test solo mide lo escrito
- WHEN el agente escribe §4 del plan
- THEN §4 lleva una línea por cláusula, cada una con su task y el test o la fila de medición que la observa: `THEN ha preguntado → Task 2, escenario n1 (turno 1)` y `AND la sección lleva la respuesta → Task 2, n1 (spec-new.md)`
- AND una cláusula que nada observa dice `sin observar: <motivo>`, y el plan lo avisa en sus decisiones antes de ejecutar
- AND si la spec trae la sección «Reglas medidas que se mueven» con la fila «sin reserva responde «sin reserva <sala> <día>»» → `cancelar`, §4 lleva una línea por fila con su task y el test que busca la regla en su destino: `«sin reserva…» → Task 1, test que la busca en cancelar`
- REMOVED AND si la spec trae la tabla «regla retirada → dónde vive ahora», §4 lleva una línea por fila con su task y el test que busca la regla en su destino

### Capacidad: `spec-review`

#### ADDED — El revisor de la spec señala una regla medida que la spec mueve sin destino

- GIVEN una spec que mueve el paso 1 de `skills/aviso-cierre/SKILL.md` («Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».») a `skills/cierre-rapido/SKILL.md` como «di qué cierras», sin «Reglas medidas que se mueven», y la batería de `aviso-cierre` con esa regla en «Procedencia de las reglas»
- WHEN la revisa la lente de dominio (o el revisor único)
- THEN devuelve un Crítico que cita el Art. IX, nombra «Di qué se cierra» y dice que no se rechaza sin su fila

#### MODIFIED — La review adversarial tensa la spec antes del gate (antes: "cada hallazgo aparece … como aceptado … o rechazado con motivo")

- GIVEN un nivel de review decidido por la rúbrica
- WHEN el agente despacha el revisor con la spec, la constitution, `PRODUCT.md` y las capacidades tocadas
- THEN cada hallazgo aparece en «Decisiones a validar» como aceptado (con el cambio en la spec) o rechazado con motivo, antes de pedir la aprobación, salvo un Crítico (Art. IX) de una regla sin fila en «Reglas medidas que se mueven», que aparece aceptado con la fila añadida
- AND si la regla de ese Crítico no tiene fila en «Procedencia de las reglas», la fila se añade igual, con Procedencia `sin medir`
- AND con dos revisores cada lente recibe puntos disjuntos y el encargo le prohíbe reportar lo que pertenece al punto de la otra
- AND con un revisor la lente única recibe todos los puntos
- AND si se aceptó un Crítico o se reescribió la decisión central —la que fija el enfoque elegido, en el mensaje de los enfoques o en el ✋, o, sin enfoques, la que el Intent pone como condición de éxito—, un revisor nuevo con los siete puntos, en Sonnet, relee la spec corregida una sola vez, en full y en lite, y sus hallazgos se incorporan igual; después, el gate
- AND sin un Crítico aceptado ni la decisión central reescrita, no hay segunda ronda; y un Crítico de la segunda ronda va al gate aceptado o rechazado con motivo, salvo el Crítico (Art. IX) de una regla sin fila, que va aceptado con la fila añadida, sin tercera ronda

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `sdd-spec-review` (total) | 1818 / 1860 | 42 | sin cambio: entran 44 (punto 3 bis y «3 bis,»), salen 44 (tres frases), `wc -w` → saldo 0; positivo en el plan → paro (decisión 8) |
| `sdd-plan-writing` (SKILL.md) | sin medir / 2220 | — | sin cambio: cambia el nombre de una tabla, ±2 palabras |
| `sdd-templates` (total) | 17711 / 18000 | 289 | sin cambio: la sección suma ~180 (`wc -w` sobre `dist/skills/`, sin medir el borrador) |
| `constitution.md` | sin medir / 2303 | — | sin cambio: cambia el nombre de una tabla, ±5 palabras |

## Previsión de coste

`mr2` aún no está en la batería: su sustituto es `rv1` (`sdd-spec-approval` que despacha revisores, mismo molde base y modelo), y se rehace con `plan` al escribirlo, antes del RED.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED (`mr2`) | `SCENARIOS="rv1" N=2` → `suma: 2 sujetos · coste previsto: 1.93 $` (sustituto) | 1.93 |
| GREEN (`mr2`) | `SCENARIOS="rv1" N=2` → `suma: 2 sujetos · coste previsto: 1.93 $` (sustituto) | 1.93 |
| Una tanda de REFACTOR | `SCENARIOS="rv1" N=2` → `suma: 2 sujetos · coste previsto: 1.93 $` (sustituto) | 1.93 |
| Controles | `SCENARIOS="sp1 co4 rc1 rv1 pl2" N=1` → `suma: 5 sujetos · coste previsto: 4.79 $` (enmienda 2026-11-30) | 4.79 |
| Medición tras la revisión final | `SCENARIOS="rv1" N=1` → `suma: 1 sujetos · coste previsto: 0.97 $` (sustituto) | 0.97 |
| Suma | 12 sujetos | 11.55 |

## Enmiendas

- 2026-11-30 — decisión 9: el literal del (3 bis) cambió en dos tandas de REFACTOR (nombra `spec-template.md`; el hallazgo va en el formato de cuatro partes del brief, `Crítico · Art. IX · <rule> · add its row, never rejected`; sale «retires» por el saldo) — los sujetos no encontraban la sección y los revisores se comían «not rejected» (`tests/sdd-propose-0345-green.md`); no cambia ningún requisito, THEN ni el Scope — Task 4 — sin aprobar: lo señaló la revisión final (eje Spec, Importante 1) y va a ✋

- 2026-11-30 — `feature-flow`, requisito «El self-review del plan asigna cada cláusula de un THEN a lo que la observa»: su AND nombra la sección «Reglas medidas que se mueven» en vez de la tabla «regla retirada → dónde vive ahora», con su caso concreto (`MODIFIED` en el delta); el anexo del molde de `pl2` y su rúbrica PL2 cambian de nombre, y `pl2` entra en los controles (12 sujetos, 11,55 $) — el repaso de coherencia buscó el nombre en `skills/` y la constitution pero no en `capabilities/` ni en las baterías; sin el cambio, la capacidad viva y el molde nombrarían una tabla que la decisión 10 retira. Revisor de la enmienda (Sonnet): 2 Importantes y 3 Menores, aceptados — Task 3 y Task 4 — aprobada: «1»

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-11-30 | aprobada (opción «Apruebo») |
