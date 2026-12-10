---
kit_version: 3.0.6
lane: feature
id: 20261204-144724-feature-0395-review-findings-to-walkthrough
task: 0395
mode: lite
date: 2026-12-04
---

# Ticket para el kit — feature 0395: los hallazgos de la review de spec salen a review.md

## Contexto

- Carril y modo: feature lite, perfil `delegate`, validación en campo
- Skills del kit usadas: sdd-propose, sdd-grilling, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (skills en Markdown, CLI en TypeScript, baterías headless)
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: revisores de spec en Sonnet; revisión final, Spec en Opus y Código en Sonnet; re-revisión en Opus
- Coste en reloj: 1,11 h frente a 1,2 h estimadas
- Coste en tokens: hilo 40.031.284, subagentes 5.559.443; sesión 17,97 $ y sujetos 3,73 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una acción con sujeto «that reviewer» la ejecuta el subagente, no el hilo

- **Qué pasó**: la frase nueva de §4, «That reviewer also reads and appends to `review.md`.», hizo que los 3 revisores de segunda ronda del GREEN (`mr2`, `rc1`, `rr1`) editaran `review.md` ellos mismos; en `rr1` escribieron entradas `**Pendiente**` y en `rc1` la ronda quedó con hallazgos sin decidir. No lo cazó ninguna fila del GREEN: lo encontró el eje Spec de la revisión final. Con «Give that reviewer `review.md` too; you append its round.», el sujeto de `rr1` solo hizo `Read` de `review.md` y la ronda la escribió el hilo.
- **Fuente**: walkthrough de la 0395, §3 y §4.2; `green/out/rr1-1.tools.txt:227` y `:230` (`>>> Edit: …/review.md` dentro del despacho); `green-final/out/rr1-1.tools.txt:216` (`cat >> "$D/review.md"` del hilo).
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md` (cómo se escribe una instrucción que reparte trabajo entre el hilo y un subagente); el caso, `skills/sdd-spec-review/SKILL.md` §4.
- **Por qué el kit no lo evitó**: ninguna regla de escritura dice que la acción del hilo va en segunda persona y la del subagente en su encargo; la tabla «Reglas medidas que se mueven» de la spec fijaba «solo se añade «and `review.md`»», y la implementación añadió otra frase que el GREEN no midió.
- **Coste**: una pasada de arreglos, una re-revisión en Opus (950.527 tokens), un sujeto más (0,65 $) y dos paradas del dev-lead (walkthrough §2 y §3).
- **Propuesta**: en `sdd-agent-writing`, sustituir una regla existente por: «lo que hace el hilo va en segunda persona; lo que hace un subagente, en su encargo, nunca como frase de la skill con «that reviewer» de sujeto».
- **Verificada**: sí — `green-final/out/rr1-1` con el texto corregido: 0 `Edit` o `Write` de `review.md` en el despacho.
- **Criterio de aceptación**: GIVEN una skill cuya frase asigna una escritura a «that reviewer» WHEN corre un sujeto con segunda ronda THEN el despacho del revisor no contiene `>>> Edit` ni `>>> Write` del fichero (fila RR1-W de la batería de `sdd-propose`).

### 2. Recortar palabras para cuadrar el saldo cambió la conducta y costó una enmienda

- **Qué pasó**: para dejar el saldo de palabras de las skills en ≤ 0 se quitó «over all rounds» de la línea `Review:`; en el GREEN, 2 de 2 sujetos con dos rondas propias partieron la línea por ronda, la fila MR2-D salió roja y hubo enmienda con parada del dev-lead.
- **Fuente**: spec de la 0395, «Enmiendas» (2026-12-04); walkthrough §3, «Decisiones tomadas sin el dev-lead», tercera línea.
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, «Lo que se retira o cambia de forma»; regla 6 de `CLAUDE.md` del repo del kit (saldo de palabras).
- **Por qué el kit no lo evitó**: el recorte para el saldo se hizo en la implementación, fuera de la tabla «Lo que se retira o cambia de forma», así que no pasó por `sdd spec retired` ni por la review de spec.
- **Coste**: una parada del dev-lead y una enmienda; sin cifra separada en dólares (sin respaldo).
- **Propuesta**: que una frase quitada por el saldo durante la implementación sea un `Ruling:` que nombra la fila de batería que la mide antes del GREEN.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una task que quita una frase de una skill para cuadrar el saldo WHEN escribe su `Ruling:` THEN la línea nombra la fila de batería que mide esa frase, o «sin fila».

### 3. La tabla «Topes de palabras» pasó el gate sin que nada la leyera

- **Qué pasó**: la tabla, escrita con «(`wc -w`)» en las celdas, pasó la coherencia y la aprobación; la rechazó `sdd task done` al cerrar la Task 1 («no se puede leer»), y hubo que reescribirla con las rutas y medidas de `sdd spec words`.
- **Fuente**: walkthrough de la 0395, §3, última línea de «Decisiones tomadas sin el dev-lead»; commit `505977dbb`.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1 (coherence pass); `skills/sdd-templates/templates/spec-template.md`, «Topes de palabras».
- **Por qué el kit no lo evitó**: la pasada de coherencia corre `sdd spec retired` y `capability merge`, pero no `sdd spec words`.
- **Coste**: ~15 min y un commit más (`505977dbb`).
- **Propuesta**: en el §1 de `sdd-spec-approval`, sustituir «run `sdd spec retired` until it passes» por correr también `sdd spec words --artifact <spec.md>` hasta que lea todas las filas.
- **Verificada**: sí — `node dist/cli/bin/sdd.js spec words --artifact <spec.md>` en Git Bash → «Topes de palabras: 3 filas, todas cumplen» tras reescribirla.
- **Criterio de aceptación**: GIVEN una spec con una fila de «Topes de palabras» que `sdd spec words` no lee WHEN corre la pasada de coherencia THEN el gate no se presenta hasta que la fila se lee.

### 4. La evidencia de la batería no guarda el encargo del `Agent`

- **Qué pasó**: la fila RR1-R exige que el encargo del revisor nuevo nombre `review.md`, pero `tools.txt` solo guarda la cabecera del `Agent`; en la revisión final quedó «no verificado» y en `green-final` tampoco se pudo citar.
- **Fuente**: `green-final/out/rr1-1.tools.txt:127` (`>>> Agent: subagent_type=sdd-kit:effort-medium model=sonnet · Segunda ronda review spec 0011`, sin el prompt); walkthrough §4.3.
- **Dónde en el kit**: `tests/headless/` (volcado de `tools.txt` del sujeto).
- **Por qué el kit no lo evitó**: el volcado resume el `Agent` en una línea.
- **Coste**: un «no verificado» del eje Spec y una cláusula de fila sin cita en dos tandas.
- **Propuesta**: volcar el `prompt` del `Agent` en `tools.txt`, o en un `<etiqueta>.agents.txt`.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un sujeto que despacha un `Agent` con un prompt que contiene «review.md» WHEN termina la tanda THEN una cita de 3 palabras del prompt casa en la evidencia y `verdict` la acepta en `readings.txt`.

## Lo que hice por iniciativa propia

- Escribí la fila RR1-W y la comprobé roja sobre la evidencia del GREEN ya guardada, sin lanzar sujetos; funcionó y ahorró una tanda RED.

## Funcionó, no tocar

- `sdd capability merge` sobre una copia en la coherencia y en el cierre: los tres `MODIFIED` entraron sin tocar nada a mano.
- `sdd merge --sync` y `--verified-at` con una base que solo trajo `.docs/`: no corrió nada y lo dijo.

## Menores

- En un sujeto, la ronda 2 trajo una línea `**Aceptado en parte** — …`, una forma que §4 no admite; caso único, el dev-lead cerró así — `skills/sdd-spec-review/SKILL.md` §4.
- `COST_CAP` es el techo de toda la campaña, y la previsión de la spec suma lo previsto, no lo gastado: con 3,08 $ gastados y 3,36 $ previstos, el sujeto aprobado no cabía en 3,4 — `tests/headless/battery.mjs`.
- Las pasadas en seco de un `RUNS_DIR` gastaron su techo y el GREEN tuvo que ir a otro `RUNS_DIR` — `tests/headless/battery.mjs`.
