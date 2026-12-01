---
id: 20261201-111918-feature-0379-cost-forecast-contingency
feature: 0379
title: La «Previsión de coste» de una spec con sujetos lleva holgura para relanzar y para una segunda tanda de REFACTOR
mode: lite
profile: delegate
status: approved
created: 2026-12-01
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-01
---

# Spec — La «Previsión de coste» de una spec con sujetos lleva holgura para relanzar y para una segunda tanda de REFACTOR

🦆 Hoy, cuando una spec prevé cuántos sujetos va a gastar en probar una skill, solo reserva una ronda de corrección y ninguna repetición, y el lanzador para al dev-lead en cuanto la campaña pasa de ahí: en la 0375 paró con 16 sujetos y otra vez con 22, y acabó en 24 y 12,90 $ en vez de 8,08 $. Con este cambio, la previsión reserva de entrada dos rondas de corrección y una repetición: donde antes ponía `N=2` para la ronda de corrección, ahora pone `N=6` y la suma ya las cuenta. El techo sigue siendo un freno: si la campaña pasa de ahí, para igual. La plantilla y la guía de escribir skills no ganan ni una palabra.

Validación: agente — el cambio solo toca texto de plantilla, de una skill y de la constitución, y dos rúbricas; lo observable es la previsión que escriben los sujetos, que mide el agente, y el uso real llega por los tickets de campo (`validation.mode: field`).

## Capacidades

- Modificadas: `feature-flow` — «La spec que edita una skill con sujetos prevé su coste»: la fila de REFACTOR pasa a tres tandas, una de ellas el relanzamiento
- Modificadas: `agent-writing` — «La previsión de una campaña lleva sus partidas»: dos tandas de REFACTOR

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor (lite) — señales: MODIFIED (un requisito de `feature-flow` y uno de `agent-writing`) · tamaño: ~15 líneas en 8 ficheros (una fila de plantilla, media línea de una skill, media del Art. I y de la constitución del molde, dos rúbricas, dos requisitos)
- Técnica (sonnet), siete puntos: si CO4 y R6 reescritas fallan sin la conducta (un sujeto que deja `N=<n>` en la fila de tres tandas), si las dos filas de «Reglas medidas que se mueven» llevan su procedencia real y si el saldo de palabras de `sdd-templates` (17.999 / 18.000) queda en cero
- Mínimo razonable: ninguno — deja sin mirar si la fila nueva se lee como tres tandas o como dos, que es donde un GREEN engaña
```

1. **Una fila, no dos** — elegiste dos filas («REFACTOR (dos tandas)» y «Relanzamiento», la tanda más cara), pero `sdd-templates` mide 17.999 palabras de un tope de 18.000 (`cli/test/kit/word-budget.test.ts:39`) y la regla 6 de `CLAUDE.md` no deja alargar una skill: la fila «Relanzamiento» son 21 palabras. Va una sola fila, «REFACTOR ×2 y relanzamiento», con `N=<3n>`, del mismo número de palabras que la de hoy (el conteo del test parte por espacios: `| Una tanda de REFACTOR |` y `| REFACTOR ×2 y relanzamiento |` son 6; «REFACTOR y relanzamiento (tres tandas)» serían 7). Lo que se pierde: el relanzamiento se precia con los escenarios de REFACTOR y no con los de la tanda más cara; en la 0375 la repetición fue de un RED de 2 sujetos y cada tanda de REFACTOR de 2 a 3, así que la diferencia es de un sujeto como mucho. Si prefieres las dos filas, hay que subir el tope de `sdd-templates` o recortar otra cosa de la plantilla, y lo dices en el gate.
2. **`sdd-agent-writing` entra en el alcance** — su `SKILL.md:24` dice «one REFACTOR round» para la previsión de una campaña, y con la plantilla en tres tandas las dos reglas se contradirían en la misma sesión (una spec que edita una skill carga `sdd-agent-writing`). Cambia a «two REFACTOR rounds», con el mismo número de palabras (8.948 de 8.949). El relanzamiento no se añade ahí: su línea de controles, pasada de fix y cambio de modelo (~20 % de los sujetos) ya reserva repeticiones, y nombrarlo costaría palabras que la skill no tiene. No se cuenta dos veces: en una spec, la previsión sigue las filas de la plantilla, y la línea de `sdd-agent-writing` es para la campaña sin spec.
3. **Medir también `b1`** (`sdd-agent-writing`) además del `co4` que aprobaste: 2 sujetos, 0,17 $ más en el GREEN, porque la decisión 2 cambia una regla medida (fila «Partidas de la previsión» de su batería) y el Art. IX pide su RED y su GREEN.
4. **RED por lectura, sin sujetos** — con las rúbricas nuevas, la base falla a la vista: la plantilla de hoy no tiene la fila de tres tandas (CO4) y `sdd-agent-writing` dice «one REFACTOR round» (R6). Se deja escrito en la evidencia con la cita literal de cada fichero, junto con su límite: muestra que el texto cambia, no que un sujeto con la base suspenda (podría escribir `N=6` por casualidad), y el GREEN no lo descarta.
5. **Controles a cero** — ningún otro escenario de las baterías lee la fila de REFACTOR de la previsión ni la línea de `sdd-agent-writing` (búsqueda: `git grep -n "REFACTOR" tests/batteries`, solo CO4 y R6).
6. **Art. I de la constitución**: «una tanda más de REFACTOR incluida» pasa a «dos tandas de REFACTOR y un relanzamiento incluidos» (+2 palabras; 2.249 de 2.303), y lo mismo en la constitución que el molde `reservas-skills` de `co4` monta (`tests/batteries/sdd-propose/subject.mjs:148`), para que el sujeto no lea dos reglas distintas.
7. **`battery.mjs` y `campaign.mjs` no cambian** — `plan` con la `N` triplicada ya da la suma de las tres tandas (`suma: 6 sujetos · coste previsto: 4.45 $` para `co4` con `N=6`), y el lanzador sigue leyendo la fila «Suma» (`tests/headless/campaign.mjs:35-44`).
8. **Los fixtures `spec-0031.md` y `spec-0032.md` de la batería de `sdd-propose` no cambian** — son specs antiguas que los sujetos leen como entrada; su fila «Una tanda de REFACTOR» refleja la plantilla de su fecha.
9. **Repaso de coherencia** — `sdd spec retired` pedía nombrar `ROADMAP.md:21`, `debt.md:84` y `subject.mjs:148`: añadidos a la tabla, y ahora pasa («nombrados todos los aciertos (literales: 3, filas: 3)»).
10. **Delta sobre una copia** — `sdd capability merge`: «feature-flow.md: sustituido «La spec que edita una skill con sujetos prevé su coste»» y «agent-writing.md: sustituido «La previsión de una campaña lleva sus partidas»», código 0.
11. **Riesgo del precio del relanzamiento** — con un RED más caro que una tanda de REFACTOR, la fila de tres tandas se queda corta y el lanzador para igual. Hay un solo caso medido (0375). Si vuelve a pasar, sale en un ticket de campo y la fila se parte en dos, subiendo antes el tope de `sdd-templates`.
12. **La medición tras la revisión final entra en la Suma** — aunque sea condicional. La Suma es el techo del lanzador, y sacarla devolvería el caso de la 0371.
- Política de modelos (solo en `delegate`): revisores de la spec según `sdd-spec-review` · sin plan (lite): revisión final según `sdd-validate` · sujetos en Sonnet, por tandas · en paralelo hasta `control.maxParallelAgents` (3)

### Hallazgos de la review

Primera ronda (sonnet, siete puntos):

- **Aceptado** (Crítico) — el THEN de `agent-writing` («lleva dos tandas») es una palabra que se escribe a ojo → el THEN pide cada tanda con sus sujetos y un AND «las dos tandas suman el doble de sujetos que una»; R6 falla si no.
- **Aceptado** — CO4 aprobaba una `N` cualquiera → el AND de `feature-flow` y CO4 exigen `N` tres veces la de GREEN y la `suma:` del comando (`N=4` no vale).
- **Aceptado** — Topes sin el conteo de las filas → la fila de `sdd-templates` cita el conteo (6 y 6) y dice que una pasada de fix también queda a saldo cero.
- **Aceptado en parte** — la evidencia `tests/sdd-templates-0379-green.md` no estaba en el Scope → añadida a Scope y a «Dónde se prueba». La forma de la Procedencia se queda: `measured-rules.test.ts` solo exige que la regla siga en su origen o tenga su evidencia, y la columna sigue la forma de la spec 0378. Las demás reglas de «Procedencia de las reglas» de `co4` y `b1` no se tocan: solo cambian las dos líneas de la tabla.
- **Aceptado** — el relanzamiento preciado como REFACTOR descansa en un solo caso → riesgo en la decisión 11; el cambio de dos filas a una consta en «Decisiones tomadas con el dev-lead» como pendiente del gate.
- **Rechazado** — declarar las cinco «Reglas de la capacidad» → el techo es una regla del lanzador (`operations.md`, `campaign.mjs`) que no cambia; el delta cambia las filas de la previsión, no un límite de producto.
- **Rechazado** — RED con salidas reales de sujetos → el dev-lead aprobó el RED por lectura («1», 2026-12-01).
- **Aceptado** — la medición condicional entra en la Suma sin decirlo → decisión 12.
- **Aceptado** — «cinco ficheros» frente a ocho → unificado en la Estimación.
- **Aceptado** — la numeración de ✋ desordenada → reordenada; el repaso de coherencia, partido en las decisiones 9 y 10. Las cifras del Intent vienen de los tickets que cita la fila 0379.

Segunda ronda (sonnet, siete puntos; sin críticos):

- **Rechazado** — fijar en `b1` un total positivo → la `n` de una tanda de REFACTOR depende de cuántas reglas nuevas escriba el sujeto («n = 2 per new rule»), y el prompt de `b1` no lo fija; R6 compara las tandas del propio sujeto, y cambiar el prompt de `b1` sería alcance nuevo.
- **Aceptado** — la cuenta de la 0375 no estaba hecha → el Intent la hace: unos 21 sujetos frente a 24, una parada en vez de dos, y los controles nuevos quedan fuera.
- **Rechazado** — llevar la holgura a «Límites» de `feature-flow` → la fila «una tanda de REFACTOR» vive hoy en el THEN del requisito, no en «Límites»; moverla cambiaría de forma y de sitio una regla que el delta solo actualiza.
- **Aceptado** — una ADR para el cambio del Art. I → no hace falta, y ahora se dice por qué en «Términos y ADR».
- **Aceptado** — el relanzamiento se solapaba con la medición tras el fix → la definición se acota a repetir RED o GREEN.
- **Aceptado** — el saldo de palabras no estaba medido → medido sobre copias: plantilla 2.604 → 2.604, `SKILL.md` 1.993 → 1.993, constitución 2.249 → 2.251.
- **Aceptado** — `dist/skills/` no estaba en el Scope → añadido, regenerado con `moon run kit:build`.
- **Rechazado** — poner en «Regla» la línea entera → la unidad medida de `co4` es la etiqueta de la fila y la de `b1`, la frase; `measured-rules.test.ts` las busca en su origen como texto.
- **Aceptado** — doble cuenta entre la plantilla y `sdd-agent-writing` → la decisión 2 dice cuál se aplica en cada caso.
- **Aceptado** — el límite del RED por lectura → escrito en la decisión 4.

### Decisiones tomadas con el dev-lead

- Qué cubre la previsión: dos tandas de REFACTOR y un relanzamiento (opción 1️⃣ frente a la fila del ticket 0375 §1 sola y a repetir la medición sin enmienda del ticket 0371 §3, descartada porque quita el freno del techo) — «1» (2026-12-01)
- Cómo se mide: GREEN de `co4` con N=2, 1,48 $, y RED por lectura — «1» (2026-12-01)
- La forma de la opción 1️⃣ cambia: una fila de tres tandas en vez de dos filas, por el tope de palabras (decisión 1) — aprobada con la spec, opción «Apruebo» (2026-12-01)

## Intent

La «Previsión de coste» de `spec-template.md` fija una sola tanda de REFACTOR y ninguna repetición, y su fila «Suma» es el techo de sujetos del lanzador. Una pasada de fix que falla (0371: 10 → 12 sujetos) o una segunda tanda de REFACTOR y un RED repetido (0375: 16 → 24 sujetos, 8,08 → 12,90 $) paran al dev-lead y obligan a enmendar la spec: cuatro paradas en dos features. La 0372 puso a mano una contingencia y no paró. Éxito: una spec que edita una skill con batería prevé, sin escribirlo a mano, dos tandas de REFACTOR y un relanzamiento. Con la regla nueva, la 0371 (2 sujetos de más) no habría parado. La 0375 habría previsto unos 21 sujetos en vez de 16: cubre el RED repetido (2) y las dos tandas extra de REFACTOR (5), pero no los 3 controles nuevos (el de la base y el de la revisión final), así que habría parado una vez en vez de dos. Los controles nuevos que pide una revisión siguen siendo decisión del dev-lead. Antiobjetivo: quitar el freno del techo (que una campaña pueda crecer sin enmienda) o alargar una skill.

## Scope

- Entra: la fila de REFACTOR de «Previsión de coste» en `skills/sdd-templates/templates/spec-template.md`; el Art. I de `.docs/sdd/steering/constitution.md`; «one REFACTOR round» de `skills/sdd-agent-writing/SKILL.md:24`; la constitución del molde `reservas-skills` (`tests/batteries/sdd-propose/subject.mjs:148`); las rúbricas CO4 (`tests/batteries/sdd-propose/battery.md:177`) y R6 (`tests/batteries/sdd-agent-writing/battery.md:35`); los requisitos de `feature-flow` y `agent-writing`; la evidencia `tests/sdd-templates-0379-green.md`; `dist/skills/` regenerado con `moon run kit:build`, sin editarlo a mano.
- No entra: la comprobación previa en seco del escenario (0380); cambiar `battery.mjs` o `campaign.mjs` (decisión 7); repetir la medición sin enmienda (ticket 0371 §3, descartado); el relanzamiento en `sdd-agent-writing` (decisión 2).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| fila «Una tanda de REFACTOR» de la previsión | `skills/sdd-templates/templates/spec-template.md:176`; `capabilities/feature-flow.md:260`; `tests/batteries/sdd-propose/battery.md:177` (CO4); `tests/batteries/sdd-propose/fixtures/spec-0031.md:77` y `spec-0032.md:78`; `ROADMAP.md:21`; `.docs/sdd/steering/debt.md:84` | plantilla y CO4: «REFACTOR ×2 y relanzamiento»; `feature-flow`: delta `MODIFIED`; fixtures: decisión 8; roadmap y deuda: se quedan, son el enunciado de la fila 0379 que cierra `sdd-archive` |
| «una tanda más de REFACTOR incluida» | `.docs/sdd/steering/constitution.md:20`; `tests/batteries/sdd-propose/subject.mjs:148` (la constitución del molde `reservas-skills` de `co4`) | Scope: «dos tandas de REFACTOR y un relanzamiento incluidos» en los dos (decisión 6) |
| «one REFACTOR round» | `skills/sdd-agent-writing/SKILL.md:24`; `capabilities/agent-writing.md:27`; `tests/batteries/sdd-agent-writing/battery.md:35` (R6) | «two REFACTOR rounds»; `agent-writing`: delta `MODIFIED`; R6 (decisión 2) |

- Filas que implementa: 0379 → `ROADMAP.md:21` y la fila «Lista» de `.docs/sdd/steering/debt.md:84`; las cierra `sdd-archive`.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Una tanda de REFACTOR» | `tests/batteries/sdd-propose/battery.md` · `spec-template.md`: hueco «Previsión de coste» (`co4`) | `skills/sdd-templates/templates/spec-template.md` | sustituida por la fila «REFACTOR ×2 y relanzamiento» con `N=<3n>` — RED y GREEN `tests/sdd-templates-0379-green.md` |
| «one REFACTOR round» | `tests/batteries/sdd-agent-writing/battery.md` · Partidas de la previsión (`b1`) | `skills/sdd-agent-writing/SKILL.md` | sustituida por «two REFACTOR rounds» — RED y GREEN `tests/sdd-templates-0379-green.md` |

## Approach

- **Dos filas** («REFACTOR (dos tandas)» y «Relanzamiento», la tanda más cara) — la que elegiste; +20 palabras en una skill a 1 palabra de su tope, contra la regla 6.
- **Una fila de tres tandas** («REFACTOR ×2 y relanzamiento», `N=<3n>`) — mismo número de palabras que hoy; el relanzamiento se precia como una tanda de REFACTOR.
- **La fila del ticket 0375 §1** («REFACTOR y contingencia (dos tandas)») — una sola tanda de holgura: no cubre a la vez el relanzamiento y la segunda tanda de REFACTOR del criterio de hecho.
- Elegido: una fila de tres tandas — cumple el criterio de hecho y la opción que elegiste en lo que cubre, sin pasar el tope (decisión 1).

La fila nueva en la plantilla:

```text
| REFACTOR ×2 y relanzamiento | `SCENARIOS="<escenarios>" N=<3n>` → `suma: <n> sujetos · coste previsto: <x> $` | <x> |
```

La `N` triplicada es lo que hace que `battery.mjs plan` dé la suma de las tres tandas en una línea y que la fila «Suma» la lleve al techo del lanzador.

## Dónde se prueba

- La previsión de una spec lleva la fila de tres tandas con su `N` triplicada y su línea `suma:`: escenario `co4` de `tests/batteries/sdd-propose/`, rúbrica CO4 actualizada; falla si la fila falta, si su `N` no es tres veces la de GREEN o si su `suma:` no es la del comando.
- La previsión de una campaña cuenta dos tandas de REFACTOR: escenario `b1` de `tests/batteries/sdd-agent-writing/`, rúbrica R6 actualizada; falla si las tandas de REFACTOR no suman el doble de sujetos que una.
- Evidencia: `tests/sdd-templates-0379-green.md`, con el RED por lectura (cita de la base) y el GREEN de `co4` y `b1`.
- Palabras de `sdd-templates`, `sdd-agent-writing` y la constitución: `cli/test/kit/word-budget.test.ts`.
- La tabla «Reglas medidas que se mueven»: `cli/test/kit/measured-rules.test.ts`.

## Términos y ADR

- Términos resueltos: relanzamiento — repetir una tanda RED o GREEN que no vale (un molde mal montado, un rojo que sale en otro paso), distinto de una tanda de REFACTOR, que mide una redacción nueva, y de la medición tras la revisión final, que tiene su fila.
- ADR candidatas: ninguna — el Art. I conserva su regla (el techo, quién decide al superarlo y sus tres salidas); solo cambia cuánta holgura cuenta la previsión, y repetir la medición sin enmienda (la alternativa real) ya se descarta en la spec.

## Delta de comportamiento

### Capacidad: `feature-flow`

#### MODIFIED — La spec que edita una skill con sujetos prevé su coste (antes: "una tanda de REFACTOR")

- GIVEN un repo con `tests/batteries/aviso-cierre/`, `steering/operations.md` con «un sujeto de `aviso-cierre` cuesta ~0,70 $» y con la previsión de una tanda en `SCENARIOS="<escenarios>" N=<n> node scripts/plan.mjs <battery.md>`, y una spec que edita `skills/aviso-cierre/SKILL.md`
- WHEN el agente escribe la spec
- THEN «Previsión de coste» lleva las filas RED, GREEN, REFACTOR ×2 y relanzamiento, controles y medición tras la revisión final, cada una con sus sujetos y sus dólares
- AND la fila REFACTOR ×2 y relanzamiento cita el comando con una `N` tres veces la de su GREEN (GREEN `N=2` → `N=6`; `N=4` no vale) y la línea `suma:` que ese comando imprime
- AND cada fila cita la línea `suma: <n> sujetos · coste previsto: <x> $` del comando de previsión para sus escenarios y su n, y el total es la suma de las filas
- AND con un `steering/operations.md` que no nombra comando de previsión, cada cifra cita su batería y el precio por sujeto de `steering/operations.md`
- AND una spec que no edita una skill probada con sujetos no lleva la sección

### Capacidad: `agent-writing`

#### MODIFIED — La previsión de una campaña lleva sus partidas (antes: "una tanda de REFACTOR")

- GIVEN tres escenarios, RED con n = 1 y GREEN con n = 2, a 0,5 $ por sujeto
- WHEN el agente escribe la previsión con `sdd-agent-writing`
- THEN además de RED (3 sujetos) y GREEN (6) lleva dos tandas de REFACTOR, cada una con sus sujetos, y una partida de controles, pasada de fix y cambio de modelo
- AND las dos tandas de REFACTOR suman el doble de sujetos que una: dos líneas, o una con sus sujetos doblados
- AND el total no sale en 4,50 $

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,75h
- Estimación de implementación: 1,5h (ocho ficheros: plantilla, constitución, `SKILL.md`, `subject.mjs`, dos baterías y dos capacidades; GREEN de 4 sujetos y evidencia)
- Base de la estimación: 0371, lite del mismo tamaño con una campaña de sujetos; la incertidumbre es si los sujetos triplican la `N`
- Confianza: media

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `sdd-templates` (total) | 17.999 / 18.000 | 1 | sin cambio: medido sobre una copia con la fila nueva, con el conteo de `word-budget.test.ts` (partir por espacios), `spec-template.md` 2.604 → 2.604; una pasada de fix que toque la plantilla también queda a saldo cero (regla 6), sin subir el tope |
| `sdd-agent-writing` (total) | 8.948 / 8.949 | 1 | sin cambio: medido sobre una copia, `SKILL.md` 1.993 → 1.993 |
| `.docs/sdd/steering/constitution.md` | 2.249 / 2.303 | 54 | sin cambio: medido sobre una copia, 2.249 → 2.251 |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | 0: por lectura (decisión 4) | 0 |
| GREEN | `SCENARIOS="co4" N=2` → `suma: 2 sujetos · coste previsto: 1.48 $`; `SCENARIOS="b1" N=2` → `suma: 2 sujetos · coste previsto: 0.17 $` | 1,65 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="co4" N=6` → `suma: 6 sujetos · coste previsto: 4.45 $`; `SCENARIOS="b1" N=6` → `suma: 6 sujetos · coste previsto: 0.51 $` | 4,96 |
| Controles | 0: ningún otro escenario lee las líneas que cambian (decisión 5) | 0 |
| Medición tras la revisión final | solo si la revisión toca las líneas: `SCENARIOS="co4" N=2` → `suma: 2 sujetos · coste previsto: 1.48 $`; `SCENARIOS="b1" N=2` → `suma: 2 sujetos · coste previsto: 0.17 $` | 1,65 |
| Suma | 20 sujetos | 8,26 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-01 | aprobada (opción «Apruebo») |
