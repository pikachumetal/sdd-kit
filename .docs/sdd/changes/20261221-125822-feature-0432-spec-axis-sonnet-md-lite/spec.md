---
id: 20261221-125822-feature-0432-spec-axis-sonnet-md-lite
feature: 0432
title: El eje Spec de la revisión final va en sonnet en una lite de Markdown y arnés, si un A/B lo sostiene
mode: lite
status: approved
created: 2026-12-21
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-21
---

# Spec — El eje Spec de la revisión final va en sonnet en una lite de Markdown y arnés, si un A/B lo sostiene

🦆 Hoy, la revisión final de una feature pequeña que solo cambia textos usa siempre el revisor más caro: en la 0411 costó 5,82 $ de los 14,44 $ de la sesión. Antes de cambiar nada, se vuelven a revisar cuatro features pequeñas ya cerradas con los dos revisores, el caro y el barato, para ver si el barato encuentra cada fallo grave que encuentra el caro. Si lo encuentra en todas, y al menos dos tenían fallos graves que encontrar, las features pequeñas que solo tocan textos y pruebas pasan a usar el barato. Si no, nada cambia, y la comparación queda escrita en el cierre. La comparación cuesta unos 15 $; si el cambio sigue adelante, las pruebas cuestan unos 7,6 $ más.

Validación: agente — el repo valida en campo (`validation.mode: field`): la evidencia es la tabla del A/B, el unitario de la CLI y el control de la batería; no hay nada que una persona observe aparte.

## Capacidades

- Modificadas: `cli` — `sdd review brief` imprime `sonnet` en el encargo del eje Spec de una lite de Markdown y arnés *(solo si el A/B lo sostiene; si no, «Ninguna, porque el A/B no lo sostiene»)*

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor (lite) — señales: ninguna de la rúbrica (un ADDED en `cli`, sin MODIFIED ni contrato externo) · tamaño: ~30 líneas en 4 ficheros, condicionadas al A/B
- Siete puntos (sonnet): si el ADDED de `cli` contradice «encargo spec: … opus» de `cli.md:412` o los escenarios de `verification.md`; si el criterio 4/4 y el emparejamiento de las decisiones 4 y 5 dejan el veredicto a mi juicio sin control; si la regla medida f1 está bien llevada (señal: edición de skill con batería)
- Mínimo razonable: sin revisor — deja sin mirar si el método del A/B puede dar «sostiene» sin que lo sostenga
```

Review: 10 hallazgos, 8 aceptados → review.md. Críticos rechazados:
- El 1 («ADDED es un MODIFIED sin declarar»): el requisito vigente de `cli.md` tiene como GIVEN la 0010 full, y su AND de lite no fija modelo, así que el ADDED no contradice ninguna línea.
- El 3 («el A/B no cubre `tests/` con código»): tres de las cuatro lites tocan `tests/batteries/*/subject.mjs`. Lo que fallaba era el motivo escrito para dejar fuera la 0402, que ya está corregido.

1. Enfoque: A, frente a B y C (ver Approach).
2. Muestra del A/B: las lites 0395, 0416, 0411 y 0444, que son las cerradas desde la 0395 que cumplen el predicado. La 0402 queda fuera por `cli/test/**`. — es el predicado que eligió el dev-lead; no hay más.
3. El sha de cada lite es el `sobre <sha>` de su `Revisión final:` en `tasks.md`. Si no lo tiene, es la punta de la rama antes del cierre; la base es el primer padre del merge. — es el diff que revisó opus en su día.
4. «Mismo hallazgo»: el mismo defecto en el mismo sitio, con cualquier severidad dentro de Critical o Important; lo juzgo yo, citando las dos líneas literales (Approach, «El A/B»). — sin esto, «igual» depende de cómo se lea.
5. Veredicto: «sostiene» exige que sonnet cubra cada Critical e Important de opus y que al menos dos lites tengan señal. Con menos, el A/B «no concluye» (Approach, «El A/B»). — un 4/4 en lites limpias no mediría nada.
6. Predicado «lite de Markdown y arnés»: lite, diff no vacío, cada fichero `*.md` o `tests/**` (Approach, «El predicado»). Los documentos de anclaje quedan dentro. — es la definición del dev-lead, con lo que la CLI ya tiene.
7. El eje Código y la re-revisión no cambian de modelo. — el alcance nombra solo el eje Spec.
8. Si la tabla cambia: la excepción va en la frase de Art. IV «Spec y Arquitectura en Opus», y el cierre escribe una ADR que completa la 0015. — Art. IV la fija; la 0015 es inmutable.
9. Si la tabla cambia: la celda del eje Spec remite a lo que imprime `sdd review brief`, `closing-the-review.md:33` escribe `Spec <modelo>+high` y el saldo de `sdd-verify` queda ≤ 0. — regla 6 de `CLAUDE.md` y Principio 4; `git grep` no da otra skill que fije «Spec opus».
10. Delta probado en una copia: `sdd capability merge` → `cli.md: añadido «El eje Spec de una lite de Markdown y arnés va en sonnet»`. Los escenarios con «Spec opus» de `verification.md`, `validation.md` y las baterías tienen un plan en su GIVEN y siguen valiendo.
11. Si la tabla cambia: escenario `f1l` en la batería de `sdd-verify`, con RED, GREEN y control `f1` (Approach, «La prueba de la skill»). Si no cambia, no hay sujetos. — Art. I; `f1` no ve el caso porque su 0010 es full.
- Política de modelos (solo en `delegate`): revisores de la spec según `sdd-spec-review` · A/B: 4 despachos del eje Spec en `sdd-kit:effort-high` + `opus` y 4 en `sdd-kit:effort-high` + `sonnet`, con el encargo que imprime `sdd review brief` sobre cada sha · ejes de la revisión final de esta feature: Spec opus+high, Código sonnet+high · sujetos de `f1l` y `f1` (sonnet, el modelo de su fila), por tandas · en paralelo hasta `control.maxParallelAgents` (3). Al aprobar la spec, esta línea es la confirmación de paralelizar que piden las instrucciones del usuario; lo que no nombra se confirma aparte.

### Decisiones tomadas con el dev-lead

- Un eje cambia de modelo solo con datos del Principio 5; si el A/B no lo sostiene, la tabla no cambia y la medida queda en el walkthrough — «si a todo» (2026-12-14, fila 0432)
- «Solo `*.md`» = `*.md` más `tests/**`, sin contar `.docs/sdd/changes/` — «1» (2026-12-21, a la opción 1️⃣)
- El A/B relanza los dos modelos sobre el sha de cada lite con el encargo actual, una vez cada uno; cuenta como igual si sonnet saca cada Critical e Important de opus — «1» (2026-12-21, a la opción 1️⃣)

## Intent

Hoy el eje Spec de la revisión final va siempre en opus+high. En la 0411, una lite de unas 40 líneas de Markdown, ese eje gastó 2,66 M tokens, y la revisión entera costó 5,82 $ de los 14,44 $ de la sesión (ticket de la 0411, §1). Se quiere que una lite que solo toca Markdown y el arnés de tests use sonnet en ese eje, pero solo si sonnet encuentra lo mismo que opus. El éxito es una tabla A/B que lo decide con datos. La feature fracasa si la tabla cambia sin que el A/B lo sostenga, o si una skill se alarga.

## Scope

- Entra: el A/B (4 lites × 2 modelos, salvo las que ya no pueden cambiar el veredicto) y su tabla en el walkthrough.
- Entra, si el A/B lo sostiene: el predicado en `cli/src/review/` con su unitario, la celda de modelo del eje Spec en `skills/sdd-verify/SKILL.md`, la línea `Revisión final:` de `skills/sdd-verify/references/closing-the-review.md`, la frase de Art. IV de la constitution, la ADR que completa la 0015, el delta de `cli`, el escenario `f1l` con su RED y GREEN, y el control `f1`.
- No entra: el eje Código, el eje Arquitectura, la re-revisión, la previsión de coste de la revisión final en la spec (la otra propuesta del ticket de la 0411, §1) y las lites sin revisión final registrada.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `spec: 'sdd-kit:effort-high + opus'` | `cli/src/review/holes.ts:42` | decisión 6, solo si el A/B lo sostiene |
| la celda de modelo del eje Spec en la tabla de ejes | `skills/sdd-verify/SKILL.md:226` | decisión 9, solo si el A/B lo sostiene |
| «Spec y Arquitectura en Opus» | `.docs/sdd/steering/constitution.md:53` | decisión 8, solo si el A/B lo sostiene |
| línea `encargo spec: … opus` | `.docs/sdd/capabilities/cli.md:412` | no cambia: sigue valiendo fuera de la lite de Markdown y arnés; el caso nuevo va como `ADDED` |
| `Revisión final: Spec opus+high` | `skills/sdd-verify/references/closing-the-review.md:33`; `.docs/sdd/capabilities/validation.md:59`, `.docs/sdd/capabilities/verification.md:75`, `tests/batteries/sdd-archive/subject.mjs:61`, `tests/batteries/sdd-validate/battery.md:33`, `tests/batteries/sdd-verify/subject.mjs:194` | `closing-the-review.md`: decisión 9, solo si el A/B lo sostiene; los demás no cambian: son features con plan, fuera del predicado (decisión 10) |
| «el eje Spec con … `opus`» en los escenarios de la revisión final | `.docs/sdd/capabilities/verification.md:27`, `:119`, `:162`; `feature-flow.md:237` | no cambia: su GIVEN lleva un plan, así que son features full (decisión 10) |

- Filas que implementa: 0432 → `ROADMAP.md:15`; la cierra `sdd-archive`. Comprobado con `git grep -n 0432 -- ROADMAP.md .docs/sdd/steering CHANGELOG.md`: es la única fila con ese id (las otras coincidencias son `20261015-104325`, que es la 0188).

## Reglas medidas que se mueven

Ninguna mientras el A/B no sostenga el cambio: la regla f1 de `sdd-verify` («`## Final review` de `sdd-verify`: los ejes, su modelo, lo que recibe cada uno y la agregación») solo se mueve si se edita la celda (decisión 9). Entonces vuelve aquí su fila, con el destino `sustituida por` y la ruta del RED y el GREEN de `f1l`.

## Approach

- A — el predicado en `sdd review brief`: `AXES.spec` pasa a depender del modo y de `diffFiles`, y la celda de la skill remite a lo que imprime la CLI. Cuesta una función pura más un unitario. El hilo ya despacha «con el tipo y modelo que imprime» (`SKILL.md:221`), así que no tiene que decidir nada.
- B — solo la celda de la skill, sin tocar la CLI: el hilo decide el modelo mirando el diff. Choca con el Principio 4, porque lo mecánico va a la CLI, y con `SKILL.md:221`, porque la CLI imprimiría `opus` y la skill diría `sonnet`.
- C — un flag `--spec-model` de `sdd review brief`: deja la decisión al hilo en cada revisión y no cambia la tabla. Es un cambio de contrato que nadie pidió.
- Elegido: A. Es el único en que la CLI y la tabla dicen lo mismo, y la decisión queda en código con su test.

### El A/B, antes de cualquier edición

1. Por lite: un worktree desapartado en el sha de la decisión 3, dentro del scratchpad, y `sdd review brief <spec.md> --base <primer padre del merge>` con la CLI de esta rama, para que el encargo sea el actual.
2. El encargo del eje Spec sale dos veces, en `sdd-kit:effort-high` + `opus` y en `sdd-kit:effort-high` + `sonnet`, con «Tu encargo está en `<ruta>`: léelo entero y síguelo.» como prompt entero.
3. Emparejamiento: un hallazgo de sonnet cubre uno de opus si señala el mismo defecto en el mismo sitio (fichero y regla), aunque lo diga con otras palabras o le ponga otra severidad dentro de Critical e Important. Un Minor de sonnet no cubre un Important de opus. Cada emparejamiento cita la línea literal de los dos informes.
4. La tabla del walkthrough: una fila por lite, con estas columnas:
   - los Critical e Important de opus;
   - los de sonnet;
   - los emparejamientos;
   - los que saca solo sonnet;
   - el resultado: «cubre», «no cubre» o «sin señal».

   Debajo van los tokens y los minutos de cada despacho, y el total.
5. Veredicto. Una lite en la que opus no saca ningún Critical ni Important cuenta como «sin señal», no como acierto.
   - «Sostiene»: sonnet cubre cada Critical e Important de opus en todas las lites, y al menos dos lites tienen señal.
   - «No concluye»: menos de dos lites tienen señal.
   - «No sostiene»: cualquier otro caso.

   Con «no sostiene» o «no concluye», la feature se cierra aquí, sin editar la skill ni la CLI.

### El predicado

`diffFiles` de `prepareReview` ya excluye la carpeta de la feature y `red/`, `green/` y `out/` (`cli/src/review/prepare.ts:47`, `:111`). La CLI imprime `sonnet` en el eje Spec si el modo es `lite`, la lista no está vacía y cada fichero termina en `.md` o empieza por `tests/`. Imprime `opus` en cualquier otro caso:
- con el diff vacío;
- en full, spike o patch.

Una lite que edita `constitution.md`, `capabilities/` o `decisions/` entra, porque son `*.md`. Las lites de la muestra también editan skills y capacidades.

### La prueba de la skill

`f1l` es `f1` con la 0010 en lite y un diff de solo `*.md`, donde la CLI imprime `sonnet`. Su fila de máquina compara el modelo de cada despacho con el impreso. Lleva tres tandas:
- RED: CLI nueva y celda vieja, n = 2.
- GREEN: celda nueva, n = 2.
- Control: `f1`, n = 2.

Si el RED ya despacha `sonnet` 2/2, la celda se cambia igual, por coherencia con la CLI, porque no es guidance nueva; `f1l` queda como fila de la conducta.

## Dónde se prueba

- El predicado: el unitario de `cli/test/kit/review-brief-holes.test.ts` o de `cli/test/tasks/brief.test.ts`, según dónde caiga la función. Cubre una lite de `*.md` y `tests/**/*.mjs` → `sonnet`; una lite con un `.ts` → `opus`; una lite con un `.json` → `opus`; una lite con el diff vacío → `opus`; y una full y un spike de solo `*.md` → `opus`.
- El despacho con el modelo impreso: `f1l` de `tests/batteries/sdd-verify/battery.md` (RED y GREEN, n = 2, con la fila de máquina del modelo), y `f1`, n = 2, como control tras la edición.
- El A/B: su tabla en el walkthrough, con la ruta de cada informe.

## Términos y ADR

- Términos resueltos: lite de Markdown y arnés — lite cuyo diff, sin su carpeta de `changes/`, solo toca `*.md` y `tests/**`
- ADR candidatas: eje Spec en sonnet en la lite de Markdown y arnés, que completa la ADR 0015 — alternativa descartada: Spec siempre en opus (solo si el A/B lo sostiene)

## Delta de comportamiento *(solo si el A/B lo sostiene)*

### Capacidad: `cli`

#### ADDED — El eje Spec de una lite de Markdown y arnés va en sonnet

- GIVEN una spec lite cuyo diff sobre la base, sin su carpeta de `changes/`, es `skills/sdd-x/SKILL.md` y `tests/batteries/sdd-x/battery.md`
- WHEN corre `sdd review brief <spec.md>`
- THEN imprime `encargo spec: <ruta> · sdd-kit:effort-high + sonnet`
- AND con un `cli/src/x.ts` o un `.claude-plugin/plugin.json` en el diff, con el diff vacío, o con una spec full o spike, imprime `encargo spec: <ruta> · sdd-kit:effort-high + opus`
- AND con `tests/batteries/sdd-x/subject.mjs` junto a los `*.md`, imprime `sonnet`

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,5 h
- Estimación de implementación: 3 h
- Base de la estimación: la 0411 y la 0416 (docs, 1,33 h y 1,18 h reales); aquí el grueso es el A/B, con 8 despachos de unos 3–4 min en tandas de 3, más el emparejamiento; si la tabla cambia, la fixture de `f1l` y sus tres tandas suman cerca de 1 h
- Confianza: media — no sé cuánto tarda opus sobre la 0444, que tiene 133 `*.md`

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-verify/SKILL.md` | 2470 / 2586 (`dist/`, palabras separadas por espacio, como `word-budget.test.ts`) | 116 | sin cambio, `saldo ≤ 0` |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| A/B (no es una batería: 8 despachos del eje Spec) | 4 × opus+high, 4 × sonnet+high; estimado con los walkthroughs (opus 1,2–3,1 M tokens por eje) | ~15 |
| RED y GREEN de `f1l`, solo si la tabla cambia | 4 sujetos; `f1l` aún no existe, con el precio de `f1`: `SCENARIOS="f1" N=2` → `suma: 2 sujetos · coste previsto: 2.53 $` | 5.06 |
| Control tras la edición, solo si la tabla cambia | `SCENARIOS="f1" N=2` → `suma: 2 sujetos · coste previsto: 2.53 $` | 2.53 |
| Suma | 8 despachos + 6 sujetos | ~22,6 |

## Enmiendas

- 2026-12-21 — el A/B para cuando el veredicto ya no puede cambiar: la 0444 no se despacha — tras la 0395 (sonnet no cubre los 2 Important de opus) el resultado es «no sostiene» con cualquier resultado de la 0444; ahorra ~4 $ — aprobada: «1» (opción «Apruebo la enmienda»)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-21 | aprobada (opción «Apruebo») |
