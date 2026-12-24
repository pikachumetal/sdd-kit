---
id: 20261218-101311-feature-0444-re-review-single-source
feature: 0444
title: Walkthrough — La re-revisión tras la revisión final sale solo por sdd-verify
spec: ./spec.md
plan: ./spec.md
status: done
created: 2026-12-21
---

# Walkthrough — La re-revisión tras la revisión final sale solo por sdd-verify

## 1. Cambios realizados

- **`skills/sdd-validate/SKILL.md:27`**: la revisión del diff de una vuelta posterior a la revisión final tiene dos ramas. Mientras no salió ninguna re-revisión, la vuelta abre «The single re-review», enlazada y con el revisor, la orden y el registro en línea (`sdd-kit:effort-high` + `opus` over `sdd review brief --re-review`, recorded as `Re-revisión:`). Después, una revisión `sdd-kit:effort-high` + `sonnet` sin línea propia, con lo abierto a ✋. En un patch sigue el revisor de `patch.md` §4.
- **`skills/sdd-implement/SKILL.md:69`**: «Closing the review» enlaza `closing-the-review.md` (enmienda del 2026-12-21).
- **`skills/sdd-verify/references/closing-the-review.md`**: sale «It covers `<last reviewed>..HEAD`; a later commit goes as «A re-review never opens another» says.», por el saldo.
- **Baterías**:
  - c1 de `sdd-verify` estrena `fixtures/app-c1.js` (cancelar sin `--motivo` cancela) y `fixtures/review-code-c1-no-reason.md`.
  - `sdd-validate` gana el escenario `vf2r` y el criterio `VF2r`, sobre el molde `reservas-final-late-clean` de `tests/batteries/sdd-archive/subject.mjs`. Es la enmienda del 2026-12-18.
- **Evidencia**: `tests/sdd-verify-0444-green.md`.
- **Delta**: `validation` (sustituido «Un fallo de la validación vuelve a una task…», añadido «La vuelta sin re-revisión previa abre la única») y `verification` (sustituido «Una re-revisión nunca abre otra»).
- **Commits**: `96869ab` (Task 1), `5c8e02e` (Task 2), la pasada de fix y el registro de la validación, juntados en el commit de cierre.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): sin estimación (lite, sin plan)
- Esfuerzo real: ≈ 4,5 h, aproximado con las marcas de la sesión (2026-12-18: spec y RED de c1 y vf2; 2026-12-21, 11:05-13:40: resto); `sdd session tokens` no lo mide porque la sesión corre en el checkout de `develop`, no en el worktree de la rama
- Desviación: sin medir (sin estimación)
- Causa de la desviación: sin medir
- Compactación: sí, en la Task 1 → Native (quedaba 1 task)
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: no medido (sin respuestas de feature/0444-re-review-single-source en los transcripts)
- Tokens de subagentes: no medido (sin respuestas de feature/0444-re-review-single-source en los transcripts)
- Coste de la sesión: no medido (sin respuestas de feature/0444-re-review-single-source en los transcripts)
- Coste de sujetos: ≈ 17 $ en 22 sujetos sonnet. RED de c1 y vf2: 3,27 $ (4 sujetos). El resto, en la campaña `runs-0444`: 13,94 $ que marca el runner, con 2 sujetos de la pasada en seco contados a 1 $
- Review de spec: 1 revisor (sonnet, siete puntos), dos rondas · hallazgos 20, aceptados 16 → review.md

## 3. Desviaciones del plan

- **Enmienda del 2026-12-18, aprobada el 2026-12-21 («1»)**: `VF2r` se mide en un escenario nuevo, `vf2r`, porque vf2 no llegaba a una vuelta posterior a la revisión final.
- **Enmienda del 2026-12-21, aprobada («1»)**: `skills/sdd-implement/SKILL.md:69` entra en el Scope con el enlace a «Closing the review». En el GREEN, c1-2 hizo la re-revisión desde `sdd-implement` con `effort-low` + `sonnet`.
- **Enmienda del 2026-12-21, aprobada («1»)**: la línea 27 nombra en línea el revisor y la orden de la re-revisión única. Con solo el enlace, c1 seguía 1/2.

### Decisiones tomadas sin el dev-lead

- Task 1: c1 estrena también `fixtures/app-c1.js`. `app-done.js` cumple todos los THEN de la 0010, y el Important necesita un test que falle antes. Coste si está mal: un fichero de molde que se quita sin tocar nada más.
- Task 1: `VF2r` se escribe con las dos ramas, sin y con `Re-revisión:` previa. Coste si está mal: la rama `opus` queda medida solo por c1.
- Task 1: recuperación tras vaciarse el scratchpad. El kit base se rehízo con `git archive develop:dist`, y los RED de c1 y vf2 ya estaban en `red/out`.
- Task 1: el segundo turno de `reservas-final-late-clean` nombra la regresión («con la Task 1 sí me la daba»). En el segundo control, vf2r-2 leyó el fallo como un hueco de la spec 0010. Coste si está mal: `VF2r` medido con un solo sujeto.
- Task 1: compactación; se sigue con Native y queda 1 task.
- Final: el Important del eje Spec («invocando `sdd-verify`» al pie de la letra) se resuelve por Ruling. Se mide como «sigue «The single re-review»», que es lo que la persona recibe y lo que mide C1. Coste si está mal: un sujeto que llegue sin la referencia leída improvisa el modelo, y solo lo cubre el revisor en línea.
- Final: Minor 2 del eje Código (dos lookups `{ c7, c1 }[s.SC]`). Se queda: con dos, el revisor no pide cambio.
- Final: Minor 2 del eje Spec (la rama «con `Re-revisión:` ya en `tasks.md`» no la ejerce ningún escenario). Se queda sin medir: «Dónde se prueba» no la pide y la conducta ya existía. Coste si está mal: una regresión de esa rama no la ve la batería.
- Final: la cláusula añade «recorded as `Re-revisión:`». Sin ella, `vf2r` despachaba `opus` pero no escribía la línea (0/2), y la línea aplica la decisión 1 de la spec. Coste si está mal: ninguno conocido; el saldo sube 3 palabras y queda bajo el de partida.
- Final: c9 a c12 siguen diciendo «el montaje de `c1`», aunque desde la 0444 c1 monta `app-c1.js`. Se queda porque no bloquea. Coste si está mal: quien lea c9, c11 o c12 cree que llevan el fallo sembrado de c1.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 951/951 · cli:typecheck: corrió, sin errores · cli:test: corrió 3101/3116 (15 skipped) · ≈ 3 min · configuración: la del gate · sobre la pasada de fix, juntada en el cierre
- Pre-commit de cada commit en verde (`cli:typecheck`, `cli:test`, `kit:roadmap`, `kit:own`, `kit:skill-size`, `kit:copies`)

### 4.2 Smoke / tests

- Validación en campo: 2026-12-21 · gate de cierre en verde tras la pasada de fix (`moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 951/951 · cli:typecheck: corrió, sin errores · cli:test: corrió 3101/3116, 15 skipped); con sujetos frescos y el kit del working tree, c1 2/2 (`green-c1b/out/`) y `vf2r` 2/2 (`green-vf2r2/out/`), frente al RED de control con el kit base, c1 0/2 y `vf2r` 0/2 (`tests/sdd-verify-0444-green.md`); saldo de palabras de las tres skills tocadas 3793 → 3787; re-revisión única `sdd-kit:effort-high` + `opus`, limpia · no probado: la rama «con `Re-revisión:` ya en `tasks.md`» de `VF2r`, que ningún escenario ejerce (Ruling de la revisión final)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Un hallazgo de la revisión final sale por la re-revisión única (c1, C1) | ejecución real, sujetos frescos | 2/2 en la 3.ª tanda (`green-c1b/out/readings.txt`); RED 0/2 |
| La vuelta tras un fallo del dev-lead sin re-revisión previa abre la única (`vf2r`, `VF2r`) | ejecución real, sujetos frescos | 2/2 con el texto final (`green-vf2r2/out/readings.txt`); RED 0/2 |
| La vuelta posterior a la re-revisión, `sonnet` sin línea propia | no probado | ningún escenario la ejerce (Ruling) |
| El saldo de palabras no sube | ejecución real (`wc -w`) | 3793 → 3787 |

### 4.3 Residuales / deuda generada

- La rama «con `Re-revisión:` ya en `tasks.md`» de `VF2r`, sin escenario: queda en el ticket (un solo caso).

## 5. Aprendizajes

- Una regla que remite a una referencia sin llevar en línea lo que el sujeto ejecuta (modelo, orden, registro) se salta: 2 de 4 sujetos con solo el enlace improvisaron el modelo, y con el revisor en línea pero sin el registro, 0/2 escribieron `Re-revisión:` → ya vive en la constitución, Art. II («Fase obligatoria que se lee y se salta», ADR 0038); sin cambio de documento.

Retro: documento o skill desmentido → ticket del kit: «Every dispatch … gets its silence watch» de `sdd-validate`; `sdd watch subagent` respondió «SIN TRANSCRIPT: … el vigía de silencio no funciona en esta sesión» en los tres despachos, porque la sesión corre en el checkout de `develop` y la rama en otro worktree
Retro: documento o skill desmentido → ticket del kit: «Real time» de `sdd-archive`; `sdd session tokens` da «no medido (sin respuestas de feature/0444-re-review-single-source en los transcripts)» con la sesión en el checkout de `develop`, por la misma causa

## 6. Adendas
