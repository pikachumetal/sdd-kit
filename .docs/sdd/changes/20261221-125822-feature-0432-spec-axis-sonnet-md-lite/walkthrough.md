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

- Tipo: infra/tooling
- Estimación de implementación (del plan): 3h
- Esfuerzo real: 1,11 h — reloj de la sesión 1,26 h desde 2026-12-21T12:50Z, sin 9 min de espera al dev-lead (4 esperas)
- Desviación: -1,89 h (-63 %)
- Causa de la desviación: el A/B paró en tres lites, y el veredicto «no sostiene» dejó fuera la edición de la CLI y de la skill y las tandas de `f1l` (~1 h de la estimación); esperas 12:54Z 3 min, 12:57Z 0 min, 13:06Z 2 min y 13:39Z 3 min
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 28.927.148 — claude-opus-5-5 28.927.148
- Tokens de subagentes: 14.442.883 en 10 despachos — A/B 0411 eje Spec sonnet claude-sonnet-5-5 1.958.475 / 3 min; Final review — Code axis 0432 claude-sonnet-5-5 235.988 / 0 min; A/B 0395 eje Spec opus claude-opus-5-5 3.722.166 / 6 min; A/B 0411 eje Spec opus claude-opus-5-5 2.351.150 / 4 min; A/B 0416 eje Spec opus claude-opus-5-5 1.224.760 / 3 min; Re-review final 0432 claude-opus-5-5 1.025.899 / 1 min; A/B 0416 eje Spec sonnet claude-sonnet-5-5 1.203.782 / 4 min; Revisar spec 0432 claude-sonnet-5-5 222.771 / 1 min; Final review — Spec axis 0432 claude-opus-5-5 1.636.602 / 7 min; A/B 0395 eje Spec sonnet claude-sonnet-5-5 861.290 / 2 min
- Coste de la sesión: 18,11 $ (hilo 9,89 $ + subagentes 8,22 $)
- Coste de sujetos: no aplica
- Review de spec: 1 revisor (dominio) · hallazgos 10, aceptados 8 → review.md
## 3. Desviaciones del plan

- La 0444 no se despachó: tras la 0395 el veredicto ya no podía cambiar. Enmienda del Scope aprobada por el dev-lead: «1» (2026-12-21).

### Decisiones tomadas sin el dev-lead

- La fila f1 de «Reglas medidas que se mueven» sale de la spec hasta que el A/B sostenga el cambio — `measured-rules.test.ts` exige que su evidencia exista, y la regla solo se mueve si se edita la celda — coste si está mal: una regla medida que cambia sin su fila, y lo caza el mismo test.
- Los worktrees del A/B de la 0416 y la 0444 van en `D:\code\.worktrees\sdd-kit\ab-<id>`, fuera del scratchpad — `git worktree add` falla con las rutas largas dentro del scratchpad — coste si está mal: dos carpetas que hay que borrar a mano.
- El sha de la 0395 es `505977dbb`, el del gate. Su walkthrough no da el de la revisión final, y es la punta antes del cierre — coste si está mal: un diff distinto del que revisó opus en su día.
- El eje Código de la revisión final se despachó sobre un paquete sin ficheros (la rama solo toca `*.md` de su carpeta) — `sdd-verify` manda despachar cada encargo que imprime la CLI — coste si está mal: ~0,3 $ (64.161 tokens) de un eje que no tenía nada que revisar.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 3102/3117 (15 saltados) · kit:test-headless: saltada (sus inputs no cambian frente a develop) · 1 min 6 s · configuración: la del gate · sobre fa30edf50
### 4.2 Smoke / tests

- Validación en campo: 2026-12-21 · A/B del eje Spec con 6 despachos sobre 3 lites (0444 fuera por enmienda aprobada) → «no sostiene» · `sdd capability merge` sobre una copia → «Sin delta que fusionar» · revisión final Spec opus+high, 1 Important y 2 Minor · Código sonnet+high, limpia · Arquitectura no (lite, sin señales), sobre fa30edf50 · pasada de fix juntada en el cierre, 3 hallazgos (delta de `cli` fuera: `sdd capability merge` sobre una copia «cli.md: añadido…» → «Sin delta que fusionar»; `ab-results.md`; worktrees del A/B borrados) · re-revisión fa30edf50..(pasada de fix), sdd-kit:effort-high + opus, los tres resueltos y 4 Minor de texto, arreglados también en el cierre (revisado en el hilo: spec.md y ab-results.md · 8 líneas)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| La tabla del A/B, hallazgos importantes por lite, opus frente a sonnet | ejecución real (6 despachos, `ab-results.md`) | 0411 sin señal · 0395 no cubre · 0416 cubre |
| La celda del eje Spec cambia solo si la tabla lo sostiene | ejecución real (`git diff --stat $(git merge-base HEAD develop) HEAD -- skills cli .docs/sdd/steering .docs/sdd/capabilities` vacío) | no cambia: «no sostiene» |
#### El A/B: eje Spec de la revisión final, opus frente a sonnet

Cada lite se revisó una vez con cada modelo, sobre su sha y con el encargo de hoy. Los encargos los generó `sdd review brief <spec.md> --base <primer padre del merge>` con la CLI de esta rama. Los dos despachos fueron `sdd-kit:effort-high`, cada uno con su modelo. Un hallazgo de sonnet cubre uno de opus si es el mismo defecto en el mismo sitio y tiene severidad Critical o Important. Un Minor no cubre un Important.

| Lite | sha | Critical e Important de opus | Critical e Important de sonnet | Emparejamiento | Solo sonnet | Resultado |
| --- | --- | --- | --- | --- | --- | --- |
| 0411 | `6d35723d4` | ninguno (5 Minor) | ninguno (2 Minor) | — (el Minor «`m9` usa `salas-0013`… la decisión 5 dice `salas-3`» sale en los dos) | ninguno | sin señal |
| 0395 | `505977dbb` | Important 1: «`skills/sdd-spec-review/SKILL.md:73`: el revisor de la ronda 2 escribe en `review.md`» · Important 2: «MR2-E (`battery.md:189`) no se puede comprobar con la evidencia que deja el sujeto… `extract.mjs` corta cada resultado a 600 caracteres» | ninguno (3 Minor) | Important 1 ↔ Minor 1 de sonnet: «`skills/sdd-spec-review/SKILL.md:73` ("That reviewer also reads and appends to `review.md`")… A reviewer that obeys the sentence could write the file itself». Es el mismo defecto, pero sonnet lo marca Minor, así que no lo cubre. El Important 2 no tiene pareja | ninguno | no cubre |
| 0416 | `cbb552f88` | Important 1: «El GREEN cuenta como verde un sujeto que no cumple la etiqueta literal del AND… `co4-2` escribe `\| Controles tras la última edición \|`» | Important 1: «El GREEN de `co4` 2/2 depende de una lectura laxa de CO4… `co4-2` titula la fila «Controles tras la última edición»» | Important 1 ↔ Important 1 | ninguno | cubre |
| 0444 | `5c8e02e32` | no despachada | no despachada | — | — | — (enmienda: el veredicto ya no podía cambiar) |

Los informes de cada despacho, con sus hallazgos literales, están en [ab-results.md](ab-results.md).

**Veredicto: no sostiene.** Sonnet no cubre los dos Important de opus en la 0395. Por eso no cambian la tabla de ejes de `sdd-verify` ni la CLI.

Coste de los despachos, de `sdd session tokens` (con la lectura de caché; `ab-results.md` da el recuento que devolvió cada subagente):

| Despacho | Modelo | Tokens | Minutos |
| --- | --- | --- | --- |
| 0411 | opus | 2.351.150 | 4 |
| 0411 | sonnet | 1.958.475 | 3 |
| 0395 | opus | 3.722.166 | 6 |
| 0395 | sonnet | 861.290 | 2 |
| 0416 | opus | 1.224.760 | 3 |
| 0416 | sonnet | 1.203.782 | 4 |
| Total | | 11.321.623 | 22 |
Contraste con la revisión original de cada lite: en la 0411, opus sacó entonces un Important («E2 sin Fuera de alcance»), y hoy no lo saca ningún modelo. En la 0416 fue al revés: la revisión original dio 0 Important, y hoy los dos modelos sacan uno. En la 0395, opus repite el Important de entonces. Es decir, con una sola pasada opus tampoco coincide consigo mismo. Una medida futura que quiera bajar el eje necesita n ≥ 2 por modelo, o una vara que no dependa de una sola pasada.

## 5. Aprendizajes

- Una pasada del eje Spec en opus no coincide consigo misma (0411: pierde el Important de entonces; 0416: saca uno nuevo), así que cambiar el modelo de un eje pide un A/B con n ≥ 2 → `steering/operations.md`, regla «Una medida a n ≤ 2 no es línea base», reescrita con este caso sin subir el tope de palabras.

Retro: error que cazaría un chequeo → ticket del kit: `sdd capability merge` fusiona un delta que la spec condiciona a un resultado («*(solo si el A/B lo sostiene)*» en el título) y la plantilla no tiene forma de marcarlo; lo cazó el eje Spec de la revisión final
Retro: documento o skill desmentido → ticket del kit: `sdd review brief` imprime el encargo del eje Código con un paquete sin ficheros (la rama solo toca `*.md` de su carpeta) y `sdd-verify` manda despacharlo: 236 k tokens sin nada que revisar
Retro: documento o skill desmentido → ticket del kit: `git worktree add` de una lite antigua falla dentro del scratchpad por la longitud de las rutas, que choca con «temporales solo en el scratchpad»; segundo caso tras el menor de `RUNS_DIR` del ticket de la 0411
## 6. Adendas
