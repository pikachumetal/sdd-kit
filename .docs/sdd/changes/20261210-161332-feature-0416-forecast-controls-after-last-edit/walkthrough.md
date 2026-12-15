---
id: 20261210-161332-feature-0416-forecast-controls-after-last-edit
feature: 0416
title: Walkthrough — La previsión reserva los controles tras la última edición de la guía
spec: ./spec.md
plan: ./spec.md
status: done
created: 2026-12-10
---

# Walkthrough — La previsión reserva los controles tras la última edición de la guía

## 1. Cambios realizados

- **Plantilla** (`skills/sdd-templates/templates/spec-template.md:177-178` y su `dist/`): la tabla «Previsión de coste» cambia dos etiquetas. «Controles» pasa a «Controles tras el último REFACTOR» y «Medición tras la revisión final» pasa a «Medición y controles tras el fix de la revisión final». No hay texto de ayuda nuevo — cbb552f.
- **Batería de `sdd-propose`** (`tests/batteries/sdd-propose/battery.md`): CO4 pide las dos filas nuevas, cada una con `c3` y una `N` de 1 o más; un `0`, o solo `c1` y `c2`, falla. La fila de «Procedencia» de `spec-template.md` cita la 0416 — cbb552f.
- **Molde `reservas-skills`** (`tests/batteries/sdd-propose/subject.mjs:147`): la batería de `aviso-cierre` gana el control `c3 | gate (control) | 2 | sonnet` — cbb552f.
- **Evidencia**: `tests/sdd-templates-0416-green.md` lleva el RED por lectura (excepción al Art. I aprobada con la spec, decisión 6), el GREEN de `co4` 2/2 y el control `cr1` 1/1; las lecturas citadas están en `green/out/readings.txt` — cbb552f, con las citas completadas en la pasada de fix, juntada en el commit de cierre.
- **Capacidad**: el delta `MODIFIED` de `feature-flow`, «La spec que edita una skill con sujetos prevé su coste», está fusionado con `sdd capability merge`. Su THEN nombra las dos filas y añade el AND de `c3`; el literal viejo solo aparecía en ese requisito.
- **Spec**: la fila de «Topes de palabras» queda con la forma que lee `sdd task done` — commit de cierre.
- **Pasada de fix de la revisión final** — commit de cierre: `readings.txt` cita la fila parafraseada de co4-2; la decisión 7 de la spec dice `c1` y `c2`, como la batería, y la 8 va en su propia línea; la evidencia GREEN cita entera la ruta de `readings.txt` y la suma de co4-1.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 0,8h (más 0,5h de spec: 1,3h)
- Esfuerzo real: 1,18 h — reloj de 2 sesiones 1,48 h desde 2026-12-10T15:07Z, sin 18 min de espera al dev-lead (3 esperas)
- Desviación: −0,12h (−9 %) frente a las 1,3h de spec e implementación
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 21.003.037 — claude-opus-5-5 21.003.037
- Tokens de subagentes: 1.982.713 en 4 despachos — Revisar spec 0416 claude-sonnet-5-5 136.804 / 1 min; Re-review fix pass 0416 claude-opus-5-5 205.757 / 1 min; Final review — Spec axis claude-opus-5-5 1.228.344 / 3 min; Final review — Code axis claude-sonnet-5-5 411.808 / 1 min
- Coste de la sesión: 10,97 $ (hilo 9,00 $ + subagentes 1,97 $)
- Coste de sujetos: 2,80 $ en 3 sujetos sonnet — GREEN `co4` 1,86 $; control `cr1` 0,94 $
- Review de spec: 1 revisor (técnica y dominio) · hallazgos 10, aceptados 6 → review.md

## 3. Desviaciones del plan

- La decisión 5 decía `c3 | gate | 2 | sonnet`; el molde lleva `c3 | gate (control) | 2 | sonnet`. Solo es más explícito: `scripts/plan.mjs` lee las celdas 1 y 3, y los sujetos obtuvieron `suma: 2 sujetos · coste previsto: 1.40 $`.
- No hizo falta REFACTOR: el GREEN salió 2/2, así que el control `cr1` corrió sobre el texto del GREEN. Se usaron 3 sujetos (2,80 $) de los 11 previstos (7,18 $).

### Decisiones tomadas sin el dev-lead

- co4-2 cuenta como pasa CO4 aunque escribe la etiqueta «Controles tras la última edición». Su decisión 4 quinquies sitúa esa pasada «tras la última edición (el GREEN, o el último REFACTOR si lo hay)», aparte de la fila del fix, con `c3` y `N=2` en las dos filas — los dos ejes y la re-revisión sostienen el ruling — si el criterio es la letra, CO4 sale 1/2 y pediría una REFACTOR que fije la etiqueta.
- CO4 no se amplía para aceptar paráfrasis: aflojar el criterio después de ver el GREEN sería mover la portería — si en campo la paráfrasis lleva a una fila a 0, la frase de ayuda que evitó la decisión 2 vuelve a estar sobre la mesa.
- Las fixtures `spec-0031.md` y `spec-0032.md` siguen con las etiquetas viejas (decisión 8): son entradas de `rc1`, `rc2` y `mr2`, medidas con ese texto — un sujeto de esos escenarios que las calque pondría la etiqueta vieja donde CO4 no mide.
- CO4 es más estricto que la «fila a cero, su porqué» de la plantilla: el molde lleva `c3`, así que un 0 en esas filas es el fallo de la 0415 — si el molde perdiera `c3`, CO4 daría un falso rojo, que se vería en la primera tanda.
- La línea base salió roja la primera vez (un worker de vitest caído en `cli/test/tasks/done.test.ts` mientras el pre-commit corría `cli:test`) y verde la segunda, sola: 105/105 y 913/913. Lo traté como carga de la máquina — si es un rojo real, saldrá en la CI de la rama.
- La fila de «Topes de palabras» se reescribió con la forma que lee `sdd task done` (juntada en el commit de cierre); medido tras el cambio, 17958 de 18010 (+9) — es un commit de formato de la spec, revisado en el hilo.
- La errata de la decisión 7 («solo `co4`» → «solo `c1` y `c2`») se corrige sin enmienda: el AND del delta y la batería ya pedían eso. La re-revisión la da por errata.

## 4. Verificación

Gate de cierre en `tasks.md`: verde sobre el árbol previo a la pasada de fix, juntado en el cierre. La pasada de fix solo tocó texto de evidencia y de la spec, y su suite dio 2981/2997.

| THEN / AND | Evidencia |
| --- | --- |
| «Previsión de coste» lleva las filas RED, GREEN, REFACTOR ×2 y relanzamiento, controles tras el último REFACTOR y medición y controles tras el fix de la revisión final | ejecución real: `co4` 2/2 y `cr1` 1/1 (`tests/sdd-templates-0416-green.md`) |
| con `c3` en la batería, las dos filas de controles citan `c3` con `N` ≥ 1 | ejecución real: co4-1, co4-2 y cr1-1, `c3` con `N=2` en las dos filas |
| la fila REFACTOR cita una `N` tres veces la de su GREEN | ejecución real: co4-1 y co4-2, `N=6` con GREEN `N=2` |
| cada fila cita la línea `suma:` del comando de previsión, y el total es la suma de las filas | ejecución real: co4-1 (38), co4-2 (42) y cr1-1 (30), sumas que cuadran; 10 y 11 llamadas a `scripts/plan.mjs` |
| sin comando de previsión en `operations.md`, cada cifra cita su batería y el precio | no probado: no cambia en esta feature |
| una spec que no edita una skill probada con sujetos no lleva la sección | no probado: no cambia en esta feature |

Validación en campo: 2026-12-10 · GREEN `co4` 2/2 y control `cr1` 1/1 sobre `dist/` con el cambio, gate verde, revisión final y re-revisión limpias; no probado: los dos AND que la feature no cambia.

## 5. Aprendizajes

- De 2 sujetos, 1 escribió la etiqueta del enfoque B descartado («tras la última edición»), aunque mantuvo las dos pasadas de `c3`. La ventaja de A, poner el momento en el nombre, depende de que el sujeto copie la etiqueta → punto a vigilar en campo. Con un segundo caso, una fila de controles a 0 con la etiqueta parafraseada, el ticket abre la fila de la frase de ayuda.

- El aprendizaje anterior es un punto a vigilar en campo, no una convención ni una herramienta: va al ticket del kit.
- Retro: error que cazaría un chequeo → ticket del kit: la fila de «Topes de palabras» con texto en las celdas pasó el repaso de coherencia y la aprobación, y solo la rechazó `sdd task done` («sin tope en «Medido / tope» ni en «Tope propuesto»»); el repaso de `sdd-spec-approval` no corre `sdd spec words` tras editar la tabla. Costó un commit de formato.
- Retro: documento o skill desmentido → ticket del kit: `operations.md` §Testing («dos gates a la vez caben en la máquina», 0251) — la línea base y el `cli:test` del pre-commit a la vez tiraron un worker de vitest en `cli/test/tasks/done.test.ts`; sola, verde. Un caso.

## 6. Adendas
