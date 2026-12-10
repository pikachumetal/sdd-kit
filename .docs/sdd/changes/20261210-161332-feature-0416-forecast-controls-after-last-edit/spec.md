---
id: 20261210-161332-feature-0416-forecast-controls-after-last-edit
feature: 0416
title: La previsión reserva los controles tras la última edición de la guía
mode: lite
status: approved
created: 2026-12-10
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-10
---

# Spec — La previsión reserva los controles tras la última edición de la guía

🦆 Hoy, cuando una spec del kit prevé cuánto costará probar una skill, reserva una fila de «Controles» sin decir cuándo se pasan. Por eso, tras la última edición de la guía, se quedan sin dinero: en la 0074 faltaron 3 sujetos y hubo que pararte. Con el cambio, la tabla tiene dos filas con el momento en el nombre: «Controles tras el último REFACTOR» y «Medición y controles tras el fix de la revisión final». Cada una cita los escenarios de control y cuántos sujetos lleva, y la suma ya cubre las dos pasadas. Solo cambian dos etiquetas de la plantilla, sin alargar ninguna skill.

Validación: agente — cambia dos etiquetas de una plantilla y una fila de batería que mide el humo; el uso real lo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `feature-flow` — las filas de «Previsión de coste» («La spec que edita una skill con sujetos prevé su coste»)

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: 1 revisor con los siete puntos (sonnet) — señales: `MODIFIED` (un requisito de `feature-flow`) · tamaño: ~15 líneas en 4 ficheros
- Técnica y dominio (sonnet): si el `MODIFIED` de «La spec que edita una skill con sujetos prevé su coste» conserva cada AND del vivo, y si CO4 ampliado (decisión 7) puede pasar sin que el sujeto reserve los controles tras el último REFACTOR
- Mínimo razonable: este mismo nivel, porque en lite no hay menos de un revisor

1. Enfoque: dos filas con el momento en la etiqueta, frente a una sola fila «tras la última edición de la guía» y a meter los controles en la fila de REFACTOR (ver Approach). La forma me la delegaste: «si», a «¿Me dejas decidir la forma a mí, como el resto del método?».
2. Las etiquetas son «Controles tras el último REFACTOR» y «Medición y controles tras el fix de la revisión final». Sustituyen a «Controles» y a «Medición tras la revisión final». No se añade texto de ayuda: el bloque ya pide el porqué de una fila a cero.
3. «Medición» se queda en la segunda etiqueta, porque esa fila también lleva la medición de la regla con el texto final (`tests/sdd-propose-0345-green.md:14`, `tests/sdd-templates-0309-green.md:42`).
4. `sdd-agent-writing/SKILL.md:24` («one line for controls, the final review's fix pass and a model change, about 20 %») no cambia. Es una cifra de orden para un plan de campaña, no la tabla de la spec, y es compatible con las dos filas. Así no se alarga ninguna skill (regla 6 de `CLAUDE.md`).
5. El molde `reservas-skills` gana un escenario de control, `c3 | gate | 2 | sonnet`. Va en la cadena de `tests/batteries/aviso-cierre/battery.md` que escribe `s.put` en `tests/batteries/sdd-propose/subject.mjs:147`: no hay otro fichero. Sin `c3`, la fila de controles de `co4` sale a cero con razón, y no se puede ver el criterio de hecho.
6. **Excepción al Art. I que pide tu aprobación:** RED por lectura, como en la 0379 (aprobado entonces por el dev-lead). La etiqueta de hoy no dice cuándo se pasan los controles, y la evidencia de conducta son los tres casos de campo (0074, 0404, 0415). Un RED con sujetos costaría ~0,63 $ (`co4`, `N=1`), y un sujeto podría cumplir la fila nueva por casualidad, así que tampoco lo descartaría. Al aprobar la spec apruebas esta excepción; con «Cambios», mido el RED con sujetos.
7. CO4 se amplía: la fila «Controles tras el último REFACTOR» cita `c3` con una `N` de 1 o más. La fila de la revisión final también cita `c3` con una `N` de 1 o más: un `0` o solo `co4` no pasa.8. `cr1` es el control: también escribe una spec y calca la tabla. Las specs ya cerradas y las fixtures `spec-0031.md` y `spec-0032.md`, que llevan las etiquetas viejas, no se tocan: son entradas del molde, no lo que se comprueba.
9. Comprobado antes del gate. `sdd capability merge` sobre una copia de `.docs/sdd` da «feature-flow.md: sustituido «La spec que edita una skill con sujetos prevé su coste»», exit 0. `sdd spec retired` da «nombrados todos los aciertos (literales: 2, filas: 2)». `git grep` de las dos etiquetas no las encuentra en `cli/` ni en `scripts/`.
10. El tope de `dist/skills/sdd-templates` no sube: 17949 de 18010 medidos antes del cambio, y las etiquetas suman ~9 palabras. Lo mide `sdd task done` con la tabla «Topes de palabras».
11. `ROADMAP.md` y `debt.md` los toca `sdd-archive` al cerrar, y `dist/` lo regenera `moon run kit:build`. Ninguno va en el Scope.
Review: 10 hallazgos, 6 aceptados → review.md
- Política de modelos: revisor de la spec, 1 en sonnet · revisión final: Spec opus+high, Código sonnet+high, sin eje de Arquitectura (lite, sin plan) · sujetos en tandas de hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que piden las instrucciones del usuario

### Decisiones tomadas con el dev-lead

- Carril lite con perfil `delegate`, del proyecto — el prompt de arranque: «Arranca la 0416 con sdd-propose, carril lite».
- La forma de las filas la decido yo — «si».

## Intent

La tabla «Previsión de coste» de `spec-template.md` reserva una fila «Controles» sin decir cuándo se pasan, y una fila «Medición tras la revisión final» que no nombra los controles. En tres campañas los controles se quedaron sin dinero tras la última edición de la guía. En la 0404 se alcanzó el techo de 36 sujetos y los controles no se repasaron sobre el texto final, contra el Art. I. En la 0074 faltaron 3 controles tras el fix de la revisión final, y hubo una parada del dev-lead. En la 0415 la previsión puso 0 en la medición tras la revisión final, y la pasada de fix tocó la plantilla. El éxito: con una spec con controles y dos rondas de REFACTOR, la previsión suma una pasada de los controles tras la última ronda y otra tras el fix de la revisión final. Sería un fracaso alargar una skill o romper la fila `Suma` que lee el lanzador.

## Scope

- Entra:
  - `skills/sdd-templates/templates/spec-template.md` l. 177–178: las dos etiquetas (decisión 2).
  - `tests/batteries/sdd-propose/battery.md`: el criterio CO4 (l. 177, decisión 7) y la fila de «Procedencia de las reglas» de `spec-template.md` (l. 282).
  - `tests/batteries/sdd-propose/subject.mjs:147`: el escenario `c3` en la batería de `aviso-cierre` del molde `reservas-skills` (decisión 5).
  - El delta de `feature-flow`.
  - La evidencia en `tests/sdd-templates-0416-green.md`.
- No entra: exigir medir un ruling de la revisión final antes de rechazar un hallazgo (0421); `sdd-agent-writing` (decisión 4); las specs cerradas y las fixtures con las etiquetas viejas (decisión 8).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| etiqueta «\| Controles \|» → «Controles tras el último REFACTOR» | `skills/sdd-templates/templates/spec-template.md:177` · `.docs/sdd/capabilities/feature-flow.md:263` · `tests/batteries/sdd-propose/battery.md:177`, `:282` · `tests/batteries/sdd-propose/fixtures/spec-0031.md:78`, `spec-0032.md:79` | Scope · delta, `MODIFIED`; las fixtures se quedan (decisión 8) |
| etiqueta «Medición tras la revisión final» → «Medición y controles tras el fix de la revisión final» | `skills/sdd-templates/templates/spec-template.md:178` · `.docs/sdd/capabilities/feature-flow.md:263` · `tests/batteries/sdd-propose/battery.md:177`, `:282` · `tests/batteries/sdd-propose/fixtures/spec-0031.md:79`, `spec-0032.md:80` · `ROADMAP.md:25` (la propia fila 0416) | Scope · delta, `MODIFIED`; las fixtures se quedan (decisión 8) |

- Filas que implementa: 0416 → `ROADMAP.md:25` (la cierra `sdd-archive`); la fila «Lista» de `.docs/sdd/steering/debt.md:33`, que salda; `.docs/sdd/releases/v3.1.0/retro.md:88` la nombra como historia de la release y no cambia — comprobado con `git grep -n "0416" -- ':!.docs/sdd/changes' ':!.docs/sdd/field-reports'`.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «\| Controles \| `SCENARIOS="<escenarios>" N=<n>` → `suma: <n> sujetos · coste previsto: <x> $` \| <x> \|» | sdd-propose · `spec-template.md`: hueco «Previsión de coste» | `skills/sdd-templates/templates/spec-template.md` | sustituida por la etiqueta «Controles tras el último REFACTOR» — RED y GREEN `tests/sdd-templates-0416-green.md` |
| «\| Medición tras la revisión final \| `SCENARIOS="<escenarios>" N=<n>` → `suma: <n> sujetos · coste previsto: <x> $` \| <x> \|» | sdd-propose · `spec-template.md`: hueco «Previsión de coste» | `skills/sdd-templates/templates/spec-template.md` | sustituida por la etiqueta «Medición y controles tras el fix de la revisión final» — RED y GREEN `tests/sdd-templates-0416-green.md` |

## Approach

- **A. Dos filas con el momento en la etiqueta.** «Controles tras el último REFACTOR» y «Medición y controles tras el fix de la revisión final». Solo cambian dos etiquetas, sin texto de ayuda nuevo. Cubre los tres casos: el de la 0404 con la primera fila, y los de la 0074 y la 0415 con la segunda.
- **B. Una fila «Controles tras la última edición de la guía»** (la propuesta del triaje). En la 0074 y en la 0415, la última edición fue el fix de la revisión final, que tiene su propia fila. Con esa etiqueta, un agente puede leer las dos filas como la misma pasada y poner 0 en una, que es el error de la 0415. Arreglarlo pide una frase de ayuda más.
- **C. La fila «REFACTOR ×2 y relanzamiento» incluye los controles** (la propuesta del ticket de la 0404). Rompe la fórmula `N=<3n>` que mide CO4 desde la 0379, y no cubre el caso de la 0074.
- Elegido: A — cubre los tres casos sin añadir texto de ayuda; la forma me la delegó el dev-lead: «si».

## Dónde se prueba

- Las dos filas nuevas, con un control tras el último REFACTOR y tras el fix de la revisión final: escenario `co4` de `tests/batteries/sdd-propose/battery.md`, con CO4 ampliado (decisión 7) y el molde con `c3` (decisión 5). Etiqueta 1 → `co4` (`c3` en su fila); etiqueta 2 → `co4` (`c3` en su fila).
- Que una spec sin cambio de forma siga calcando la tabla: `cr1`, como control (decisión 8).
- Plantillas, topes y reglas medidas: `cli/test/kit/` (`word-budget.test.ts`, `measured-rules.test.ts` y la comparación de `dist/` con la fuente).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `feature-flow`

#### MODIFIED — La spec que edita una skill con sujetos prevé su coste (antes: "controles y medición tras la revisión final")

- GIVEN un repo con `tests/batteries/aviso-cierre/`, `steering/operations.md` con «un sujeto de `aviso-cierre` cuesta ~0,70 $» y con la previsión de una tanda en `SCENARIOS="<escenarios>" N=<n> node scripts/plan.mjs <battery.md>`, y una spec que edita `skills/aviso-cierre/SKILL.md`
- WHEN el agente escribe la spec
- REMOVED THEN «Previsión de coste» lleva las filas RED, GREEN, REFACTOR ×2 y relanzamiento, controles y medición tras la revisión final, cada una con sus sujetos y sus dólares
- THEN «Previsión de coste» lleva las filas RED, GREEN, REFACTOR ×2 y relanzamiento, controles tras el último REFACTOR y medición y controles tras el fix de la revisión final, cada una con sus sujetos y sus dólares
- AND con un escenario de control `c3` en la batería de `aviso-cierre`, la fila «Controles tras el último REFACTOR» y la fila «Medición y controles tras el fix de la revisión final» citan cada una `c3` con una `N` de 1 o más
- AND la fila REFACTOR ×2 y relanzamiento cita el comando con una `N` tres veces la de su GREEN (GREEN `N=2` → `N=6`; `N=4` no vale) y la línea `suma:` que ese comando imprime
- AND cada fila cita la línea `suma: <n> sujetos · coste previsto: <x> $` del comando de previsión para sus escenarios y su n, y el total es la suma de las filas
- AND con un `steering/operations.md` que no nombra comando de previsión, cada cifra cita su batería y el precio por sujeto de `steering/operations.md`
- AND una spec que no edita una skill probada con sujetos no lleva la sección

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0,5h
- Estimación de implementación: 0,8h
- Base de la estimación: la 0379, que cambió una fila de esta misma tabla con RED por lectura y GREEN de `co4`. Aquí hay dos etiquetas y un escenario más en el molde.
- Confianza: media

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-templates` | 17949 / 18010 (`sdd spec words`, antes del cambio) | 61 | sin cambio: las etiquetas suman ~9 palabras (decisión 10) |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | 0: por lectura (decisión 6) | 0 |
| GREEN | `SCENARIOS="co4" N=2` → `suma: 2 sujetos · coste previsto: 1.26 $` | 1,26 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="co4" N=6` → `suma: 6 sujetos · coste previsto: 3.79 $` | 3,79 |
| Controles tras el último REFACTOR | `SCENARIOS="cr1" N=1` → `suma: 1 sujetos · coste previsto: 0.75 $` | 0,75 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="co4 cr1" N=1` → `suma: 2 sujetos · coste previsto: 1.38 $` | 1,38 |
| Suma | 11 sujetos | 7,18 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-10 | aprobada (opción «Apruebo») |
