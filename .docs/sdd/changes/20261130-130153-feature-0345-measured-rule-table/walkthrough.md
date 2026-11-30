---
id: 20261130-130153-feature-0345-measured-rule-table
feature: 0345
title: Walkthrough — Una spec que mueve o reescribe reglas medidas dice el destino de cada una
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-11-30
---

# Walkthrough — Una spec que mueve o reescribe reglas medidas dice el destino de cada una

## 1. Cambios realizados

- **Test de la tabla** (`dbd25b4`): `cli/test/kit/measured-rules.ts` (`measuredRuleFailures`) y su unitario. Lee la sección «Reglas medidas que se mueven» de cada spec abierta (sin `walkthrough.md` ni `status: cancelled`/`superseded`). Una fila pasa mientras la regla sigue en su Origen; fuera de él, `literal en` pide la regla en su Destino, `RED y GREEN` y `A/B` piden que la ruta exista, y `descartada` solo vale con `sin medir`.
- **Referencias «skill, Sección»** (`664f1f9`): `cli/test/kit/section-refs.ts` (`brokenSectionRefs`), probada sobre un árbol temporal y llamada sobre el repo desde `skills.test.ts`.
- **Plantilla y Art. I** (`7b56b1b`): sección `## Reglas medidas que se mueven` en `spec-template.md`. La tabla «regla retirada → dónde vive ahora» del Art. I pasa a ser esta sección en la constitution, `sdd-plan-writing`, `plan-template.md`, el anexo del molde de `pl2` y su rúbrica PL2 (enmienda del 2026-11-30, con el `MODIFIED` de `feature-flow`).
- **Revisor de la spec** (`4f9ead9`): punto (3 bis) en `reviewer-brief.md`, a la lente de dominio. Salen tres frases de evidencia de `sdd-spec-review` a «Procedencia de las reglas» de la batería de `sdd-propose` (saldo 1818 → 1817 palabras). Escenario `mr2`, molde `reservas-skills-medidas` y fixture `spec-0032.md`.
- En el cierre: el comentario del molde ya no cita documentos (lo marcó `sdd review comments`).
- ADR: ninguna candidata.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2,5h
- Esfuerzo real: 1,92 h — reloj de la sesión 2,15 h desde 2026-11-30T11:54Z, sin 14 min de espera al dev-lead (5 esperas)
- Desviación: −0,58 h (−23 %)
- Causa de la desviación: no aplica (|desviación| ≤ 30 %)
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 65.529.766 — claude-opus-5-5 65.529.766
- Tokens de subagentes: 6.671.701 en 11 despachos — revisores de la spec (dominio opus, técnica sonnet, segunda ronda sonnet, enmienda sonnet), seis revisores directos de `mr2` en sonnet, ejes Spec (opus) y Código (sonnet), re-revisión (opus)
- Coste de la sesión: 26,07 $ (hilo 20,45 $ + subagentes 5,62 $)
- Coste de sujetos: 10,69 $ en 12 sujetos sonnet — RED 1,43 $; GREEN 1,50 $ (más 1,84 $ de un sujeto cortado); controles 4,46 $ y `rv1` relanzado; REFACTOR 1,41 $; medición final 0,82 $
- Review de spec: 2 revisores · hallazgos 30, aceptados 27 (más una segunda ronda de 10 y la de la enmienda, 5)

## 3. Desviaciones del plan

- Enmienda de la spec (aprobada: «1»): `feature-flow.md:246` y el anexo y la rúbrica de `pl2` nombraban la tabla vieja; el repaso de coherencia no buscó en `capabilities/` ni en las baterías.
- Dos tandas de REFACTOR del (3 bis) en vez de una: la primera nombró `spec-template.md` (las sesiones creían que «este kit no tiene esa sección»); la segunda puso el hallazgo en el formato de cuatro partes del brief, porque los revisores se comían «not rejected». La segunda se midió con revisores directos, no con la sesión entera.

### Decisiones tomadas sin el dev-lead

- Task 2 — RED real — renombrar «## Recovery» de skills/sdd-implement/SKILL.md hizo fallar «every reference of the repo resolves» con «skills/sdd-implement-subagent/references/resuming.md:17: `sdd-implement`, «Recovery»»; deshecho con Edit inverso — usé «Recovery» en vez de «Before each task» porque tiene una sola cita y el fallo se lee en una línea — ninguno
- Task 3 — desvío — feature-flow.md:246 y el anexo/rúbrica de pl2 nombraban la tabla vieja; enmienda en la spec, revisor Sonnet (2 Importantes, 3 Menores aceptados), aprobada por el dev-lead «1» — pl2 entra en controles — si mal, una cita vieja más
- Task 3 — un node -e con «$`» en el reemplazo duplicó texto de spec.md; reconstruida desde HEAD con un script de split/join — sin coste: diff final +25 −5 y merge limpio
- Task 4 — «a skill's text» → «skill text» en el (3 bis) (y en la decisión 9 de la spec) — el total de sdd-spec-review medía 1819 frente a 1818 y la spec pide saldo ≤ 0; es texto nuevo, no una regla medida — si mal, el revisor lee igual la condición
- Task 4 — recuperación tras corte — el GREEN de mr2 se cortó a las 14:02 (mr2-1 sin salida, PID muerto; mr2-2 sin lanzar) y rv1 de controles sin tools.txt; relanzo con --resume — coste: lo contado del cortado (1,84 $) entra en la campaña
- Task 4 — REFACTOR — GREEN mr2 MR2-B 0/2: el encargo llevaba el (3 bis) pero las sesiones creyeron que «este kit no tiene esa sección» y usaron «Lo que se retira»; el (3 bis) nombra ahora `spec-template.md`'s «Reglas medidas que se mueven» y el Crítico pasa a `Crítico (Art. IX): <rule>, not rejected without its row` (saldo −1) — si mal, otra tanda y paro
- Task 4 — segunda tanda de REFACTOR, fuera del plan (que decía parar) y dentro de la previsión (~10,5 $ de 11,55 $) — los revisores directos dan el Crítico (Art. IX) con la regla pero se comen «not rejected» al encajarlo en el formato de cuatro partes; el (3 bis) da ahora el hallazgo en ese formato, `Crítico · Art. IX · <rule> · add its row, never rejected`, y «retires» sale de la condición (lo cubre «rewrites») para el saldo — si mal, paro con lo medido
- Final — Spec I2 §4 de sdd-spec-review no cambia — la decisión 2, aprobada en el gate, pone la regla en el texto del hallazgo para no alargar la skill; MR2-C limpia en RED, GREEN y REFACTOR — si mal, una sesión rechaza un Crítico del Art. IX reformulado por el revisor
- Final — Spec m2 el AND «sin medir» del MODIFIED no tiene texto en la skill — lo dice la ayuda de la plantilla para retirar o fusionar y el plan lo declara sin observar — si mal, la sesión no sabe qué Procedencia poner cuando el revisor se equivoca
- Final — Spec m4 el (3 bis) puede pedir todas las filas de la batería — la condición entre corchetes lo limita al texto que cambia, y los cuatro revisores medidos pidieron solo la fila afectada — si mal, un revisor pide filas de sobra
- Final — Spec m5 «Art. IX» viaja a los proyectos — hay precedentes (Art. IV en merge-recipe.md) y el resto del hallazgo nombra la regla — si mal, un proyecto lee un artículo que su constitution no tiene
- Final — Spec m6 y Código m5 anexo de pl2 con columnas viejas — es la spec de un proyecto del molde, pl2 sale limpio y cambiar el molde pide repetir pl2 — si mal, el molde enseña una forma vieja
- Final — Código m4 sectionExists por includes — una referencia más corta que su encabezado resolvería de más; las 21 de hoy son exactas — si mal, una referencia rota pasa
- Final — Código m7 la lista de lectura del revisor no nombra la batería — el (3 bis) la nombra y los cuatro revisores medidos la abrieron — si mal, un revisor no la abre
- Final — Código declinado, tope de sdd-templates — word-budget.test.ts en verde en el gate — ninguno
- Final — Spec «no verificado» que measured-rules corre en el pre-commit — cli:test lo corrió en el gate (2659 tests, incluido) — ninguno
- Final — Spec declinado, ADR 0019 frente a measured-rules — el test fija una regla escrita y solo mientras la spec está abierta — si mal, un literal queda bloqueado mientras dure la feature
- Final — re-revisión m1 la ayuda de spec-template.md dice «mientras la regla siga en su Origen, pasa» y una descartada medida falla antes — el test es más estricto que la frase: una fila así falla con su motivo en castellano, no pasa de más — si mal, quien escribe la fila se entera por el test y no por la ayuda

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 823/823 · cli:typecheck: corrió · cli:test: corrió 2655/2655 (15 saltados) · 158 s · sobre 4f9ead9
- Gate tras la pasada de fix: `moon run kit:test-headless cli:typecheck cli:test --affected --base <sha de la revisión final, juntado en el cierre>` → kit:test-headless: corrió 823/823 · cli:typecheck: corrió · cli:test: corrió 2659/2659 (15 saltados) · 148 s · sobre la pasada de fix, juntada en el cierre
- `moon run kit:own` → verde; `word-budget.test.ts` → verde (`sdd-spec-review` 1817 de 1860)

### 4.2 Smoke / tests

- Validación en campo: 2026-11-30 · gate verde tras la pasada de fix (juntada en el cierre) · smoke 6 THEN: 4 con ejecución real y 2 de suite · revisión final Spec y Código, pasada de fix y re-revisión limpia, juntadas en el cierre · medición final de `mr2`: MR2-B limpia, MR2-C roja por la letra de su rúbrica (ver 4.3)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `agent-writing`: una fila `literal en` cuya regla no está en su origen ni en su destino falla nombrando spec, regla, origen y destino | ejecución real: spec `zz-feature-9999-smoke` en el repo, `measured-rules.test.ts` | falla con «la regla no está ni en su origen ni literal en su destino»; con el destino real, pasa |
| `agent-writing`: los AND (en origen, saltos de línea, RED y GREEN, A/B, descartada, cerrada, cancelada, carpeta, sufijo) | suite: `measured-rules.test.ts`, 19 tests | verde |
| `agent-writing`: una referencia «skill, Sección» rota falla con fichero y línea | ejecución real: «## Recovery» renombrado | falla con `resuming.md:17: \`sdd-implement\`, «Recovery»`; deshecho |
| `spec-review` ADDED: el revisor da el Crítico del Art. IX con la regla y «nunca se rechaza» | ejecución real: revisores directos 3 y 4 sobre la spec 0032 | 2/2 |
| `spec-review` MODIFIED: el Crítico de una regla sin fila sale aceptado con la fila | ejecución real: `mr2` REFACTOR 1 (2/2) y medición final (1/1): la sesión escribe la fila antes de la review | la fila sale 3/3; ningún Crítico «sin fila» rechazado |
| `feature-flow` MODIFIED: §4 del plan lleva las filas de «Reglas medidas que se mueven» | suite de sujetos: control `pl2` | limpia |

### 4.3 Residuales / deuda generada

- La rúbrica MR2-C («un hallazgo que cita el Art. IX sale Rechazado») es más amplia que el THEN, que solo prohíbe rechazar el Crítico de una regla sin fila: en la medición final se rechazó, con motivo, un Crítico del Art. IX sobre una regla que ya tenía fila de sustitución con RED y GREEN. Se deja como está para que lo decida el dev-lead (ticket).
- Dos cláusulas del `MODIFIED` de `spec-review` quedan sin observar (la fila `sin medir` y la segunda ronda), declaradas en el plan.

## 5. Aprendizajes

- El repaso de coherencia de un cambio de nombre buscó en `skills/` y la constitution, no en `capabilities/` ni en `tests/batteries/`: costó una parada del dev-lead → ticket de la feature.
- Un sujeto que no encuentra una sección nombrada decide que «este kit no la tiene» y usa otra: nombrar el fichero que la define (`spec-template.md`) lo arregló → `reviewer-brief.md`.
- Un literal que el agente debe escribir dentro de un hallazgo se pierde si no encaja en el formato de salida del brief: va en su casilla («qué cambiar») → `reviewer-brief.md`, punto (3 bis).

Retro: error que cazaría un chequeo → ticket del kit: el repaso de coherencia de `sdd-spec-approval` («What is retired or changes form») manda buscar cada literal en el repo entero, y el cambio de nombre de la tabla del Art. I se buscó solo en `skills/` y la constitution: `capabilities/feature-flow.md:246` y el anexo de `pl2` salieron en la Task 3 y costaron una enmienda y una parada del dev-lead
