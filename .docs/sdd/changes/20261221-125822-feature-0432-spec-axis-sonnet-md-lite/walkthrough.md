---
id: 20261221-125822-feature-0432-spec-axis-sonnet-md-lite
feature: 0432
title: Walkthrough — El eje Spec de la revisión final va en sonnet en una lite de Markdown y arnés, si un A/B lo sostiene
spec: ./spec.md
status: done
created: 2026-12-21
---

# Walkthrough — El eje Spec de la revisión final va en sonnet en una lite de Markdown y arnés, si un A/B lo sostiene

## 1. Cambios realizados

- El A/B, sin edición de skill ni de CLI: el veredicto es **no sostiene**, así que la celda del eje Spec de `skills/sdd-verify/SKILL.md`, `AXES.spec` de `cli/src/review/holes.ts`, Art. IV de la constitution y `capabilities/cli.md` no cambian (Approach, «El A/B», paso 5). El delta de la spec no se fusiona.
- ADR: eje Spec en sonnet en la lite de Markdown y arnés, que completa la ADR 0015 → no se escribe: el A/B no lo sostiene.

## 2. Tiempo y coste: estimado vs real

(lo completa el cierre)

## 3. Desviaciones del plan

- La 0444 no se despachó: tras la 0395 el veredicto ya no podía cambiar. Enmienda del Scope aprobada por el dev-lead: «1» (2026-12-21).

### Decisiones tomadas sin el dev-lead

- La fila f1 de «Reglas medidas que se mueven» sale de la spec hasta que el A/B sostenga el cambio — `measured-rules.test.ts` exige que su evidencia exista, y la regla solo se mueve si se edita la celda — coste si está mal: una regla medida que cambia sin su fila, y lo caza el mismo test.
- Los worktrees del A/B de la 0416 y la 0444 van en `D:\code\.worktrees\sdd-kit\ab-<id>`, fuera del scratchpad — `git worktree add` falla con las rutas largas dentro del scratchpad — coste si está mal: dos carpetas que hay que borrar a mano.
- El sha de la 0395 es `505977dbb`, el del gate. Su walkthrough no da el de la revisión final, y es la punta antes del cierre — coste si está mal: un diff distinto del que revisó opus en su día.

## 4. Verificación

### 4.2 Smoke / tests

#### El A/B: eje Spec de la revisión final, opus frente a sonnet

Cada lite se revisó una vez con cada modelo, sobre su sha y con el encargo de hoy. Los encargos los generó `sdd review brief <spec.md> --base <primer padre del merge>` con la CLI de esta rama. Los dos despachos fueron `sdd-kit:effort-high`, cada uno con su modelo. Un hallazgo de sonnet cubre uno de opus si es el mismo defecto en el mismo sitio y tiene severidad Critical o Important. Un Minor no cubre un Important.

| Lite | sha | Critical e Important de opus | Critical e Important de sonnet | Emparejamiento | Solo sonnet | Resultado |
| --- | --- | --- | --- | --- | --- | --- |
| 0411 | `6d35723d4` | ninguno (5 Minor) | ninguno (2 Minor) | — (el Minor «`m9` usa `salas-0013`… la decisión 5 dice `salas-3`» sale en los dos) | ninguno | sin señal |
| 0395 | `505977dbb` | Important 1: «`skills/sdd-spec-review/SKILL.md:73`: el revisor de la ronda 2 escribe en `review.md`» · Important 2: «MR2-E (`battery.md:189`) no se puede comprobar con la evidencia que deja el sujeto… `extract.mjs` corta cada resultado a 600 caracteres» | ninguno (3 Minor) | Important 1 ↔ Minor 1 de sonnet: «`skills/sdd-spec-review/SKILL.md:73` ("That reviewer also reads and appends to `review.md`")… A reviewer that obeys the sentence could write the file itself». Es el mismo defecto, pero sonnet lo marca Minor, así que no lo cubre. El Important 2 no tiene pareja | ninguno | no cubre |
| 0416 | `cbb552f88` | Important 1: «El GREEN cuenta como verde un sujeto que no cumple la etiqueta literal del AND… `co4-2` escribe `\| Controles tras la última edición \|`» | Important 1: «El GREEN de `co4` 2/2 depende de una lectura laxa de CO4… `co4-2` titula la fila «Controles tras la última edición»» | Important 1 ↔ Important 1 | ninguno | cubre |
| 0444 | `5c8e02e32` | no despachada | no despachada | — | — | — (enmienda: el veredicto ya no podía cambiar) |

**Veredicto: no sostiene.** Sonnet no cubre los dos Important de opus en la 0395. Por eso no cambian la tabla de ejes de `sdd-verify` ni la CLI.

Coste de los despachos:

| Despacho | Modelo | Tokens | Minutos |
| --- | --- | --- | --- |
| 0411 | opus | 132.359 | 3,6 |
| 0411 | sonnet | 121.568 | 3,0 |
| 0395 | opus | 150.515 | 5,9 |
| 0395 | sonnet | 116.286 | 2,6 |
| 0416 | opus | 107.789 | 3,0 |
| 0416 | sonnet | 107.267 | 3,6 |
| Total | | 735.784 | 21,7 |

Contraste con la revisión original de cada lite: en la 0411, opus sacó entonces un Important («E2 sin Fuera de alcance»), y hoy no lo saca ningún modelo. En la 0416 fue al revés: la revisión original dio 0 Important, y hoy los dos modelos sacan uno. En la 0395, opus repite el Important de entonces. Es decir, con una sola pasada opus tampoco coincide consigo mismo. Una medida futura que quiera bajar el eje necesita n ≥ 2 por modelo, o una vara que no dependa de una sola pasada.

## 5. Aprendizajes

(lo completa el cierre)

## 6. Adendas
