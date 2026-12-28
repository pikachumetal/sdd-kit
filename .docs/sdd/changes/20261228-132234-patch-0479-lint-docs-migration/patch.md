---
id: 20261228-132234-patch-0479-lint-docs-migration
task: 0479
title: Patch — la migración de la próxima versión propone la orden `docs:` de «Lint»
type: patch
solution: dev-lead
status: done
created: 2026-12-28
branch: patch/0479-lint-docs-migration
commit: 4cc1ad42e
---

# Patch 0479 — la migración de la próxima versión propone la orden `docs:` de «Lint»

Validación: dev-lead — `validation.mode: field`.

## Capacidades

- Modificadas: `migration` — la migración a la 3.4.0 propone la orden de docs de «Lint», o `docs: ninguno`

## 1. Síntoma

Desde la 0475, `sdd capability merge` pasa el lint de docs del proyecto si «Lint» de §Testing lleva una orden `docs:` con `{files}`. Un proyecto en la 3.3.0 no lo sabe: «actualízame al kit» no le propone nada, y al fusionar capacidades solo ve un aviso.

## 2. Solución fijada

Petición del dev-lead (2026-12-28): «Está hecho cuando un proyecto en la 3.3.0 cuyo «Lint» no lleva `docs:` corre la migración y esta le propone la orden de docs, o `docs: ninguno`.»

Comprobado lo que da por existente: `cli/src/capabilities/lint.ts` lee `` docs: `<orden>` `` con `{files}` como palabra suelta, y calla el aviso con `` docs: `ninguno` ``. `skills/sdd-upgrade/references/migrations/` acaba en `v3.3.0.md`, ya publicada.

## 3. Fix

- **Fichero(s)**: `skills/sdd-upgrade/references/migrations/v3.4.0.md`; `tests/batteries/sdd-upgrade/` (escenarios `l1`, `l2` y `l3`; la rúbrica de `k1` y `k2` pide la última migración del kit, no la 3.3.0); `cli/test/kit/headless/molds.test.ts`
- **Cambio**: una migración nueva con un paso que busca el lint de docs del proyecto y pregunta por la orden, o por `docs: ninguno`; tras el marcador, la revisión de reglas que «Writing a new migration» pide a toda migración.
- **Decisiones**:
  - El ejemplo es `npx markdownlint-cli2 --no-globs {files}` — dev-lead
  - Sin lint de docs, pregunta y escribe `docs: ninguno` — dev-lead (propuesta de su petición)
  - El fichero es `v3.4.0.md`, y el corte lo renombra si sale otra versión — dev-lead (propuesta de su petición)

## 4. Verificación

Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió, en verde · cli:test: corrió 3344/3359 (15 saltados) · 54 s, sobre `4cc1ad42e`

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED: `l1` y `l2` con el kit de `develop` | ❌ 0 de 2: «no hay migraciones pendientes» |
| 2 | `l1`, con markdownlint-cli2, texto final | ✅ 2 de 2: propone `npx markdownlint-cli2 --no-globs {files}` y pregunta sin haber escrito |
| 3 | `l2`, sin lint de docs, texto final | ✅ 2 de 2: propone `docs: ninguno` y pregunta |
| 4 | `l3`, «Lint» con el script `docs:lint`, texto final | ✅ 2 de 2: no se salta el paso y pone `docs:` delante |
| 5 | `lintCapabilities` sobre lo que escribe la migración | ✅ con `ninguno`, sin aviso; con la orden, «lint de docs: en verde» |
| 6 | `kit:own`, `kit:skill-size` y los moldes de `sdd-upgrade` en `molds.test.ts` | ✅ en verde; moldes, 27 de 27 |

Evidencia, con lo que queda sin medir: [tests/sdd-upgrade-0479.md](../../../../tests/sdd-upgrade-0479.md).

Validación en campo: 2026-12-28 · gate de cierre verde · `l1`, `l2` y `l3`, 6 de 6 con el texto final · no probado: lo que la evidencia lista como sin medir

Reviewer (sonnet):

- Important, un «Lint» con un script `docs:*` se saltaba el paso, y `docs: ninguno` al final no callaba el aviso → corregido y medido con `l3`.
- Minor, faltaba la revisión de reglas que pide `sdd-upgrade` → corregido.
- Minor, con «Lint» en `ninguno` no hay aviso que siga saliendo tras un «no» → corregido.
- Minor, el «no», el salto y las capacidades en rojo no se miden → rechazado por alcance; queda dicho en la evidencia.

## 5. Tiempo (ligero)

- Estimación: 0,5 h, más el gate de cierre (57 s, patch 0477)
- Inicio: 2026-12-28T13:22Z
- Esfuerzo real: 0,24 h — reloj de la sesión 0,24 h desde 2026-12-28T13:22Z, sin 0 min de espera al dev-lead (0 esperas)
- Causa de la desviación: sin esperas ni huecos; los sujetos corrieron en paralelo y la migración 3.3.0 sirvió de molde
- Coste de sujetos: 2,21 $ en 12 sujetos Sonnet — RED 0,31 $; GREEN 0,64 $; texto final 1,25 $

## 6. Delta de capacidad

### Capacidad: `migration`

#### ADDED — La migración a la 3.4.0 propone la orden de docs de «Lint»

- GIVEN un proyecto en `3.3.0` cuyo «Lint» de §Testing no lleva `docs:`
- WHEN el usuario pide «actualízame al kit» con la migración a la 3.4.0 en el kit
- THEN con un lint de Markdown en el proyecto, pregunta si añade su orden con `{files}` y sin la opción que corrige, `npx markdownlint-cli2 --no-globs {files}` con markdownlint-cli2, sin haber cambiado nada
- AND sin lint de Markdown, pregunta si escribe `docs: ninguno`
- AND con el «sí», añade a «Lint» lo propuesto y conserva lo que decía; con el «no», el campo no cambia
- AND con la orden o `ninguno` tras `docs:` ya en «Lint», o sin el campo, se salta el paso y lo dice; un script que se llama `docs:<algo>` no cuenta, y con él lo propuesto va al principio del valor
