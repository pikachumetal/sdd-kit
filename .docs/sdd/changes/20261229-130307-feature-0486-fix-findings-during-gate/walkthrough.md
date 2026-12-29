---
id: 20261229-130307-feature-0486-fix-findings-during-gate
feature: 0486
title: Walkthrough — Spike: arreglar los hallazgos de la revisión mientras corre la gate
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-29
---

# Walkthrough — Spike: arreglar los hallazgos de la revisión mientras corre la gate

## 1. Cambios realizados

- `research.md` (Task 1, `a94c8ac5f`; corregida en el commit de cierre). Veredicto: **no cambiar la skill**.
  - Editar durante la gate ganaría unos 2,1 min de mediana por pasada, y el umbral era 5. Ninguna de las 8 pasadas llega a 5.
  - Adelantar también las comprobaciones daría 5,4 min sobre el papel, sin medir cuánto se frenarían la gate y ellas entre sí.
  - De 76 hallazgos, 52 obligaron a comprobaciones parciales y ninguno a repetir la gate entera.
- `timeline.mjs` (`a94c8ac5f`): el volcado de las órdenes del hilo durante el cierre. Solo a la consola.
- `findings.json` (`a94c8ac5f`): los 76 hallazgos clasificados y las marcas de cada arreglo. En el commit de cierre gana la evidencia de cada hallazgo.
- `gain.mjs` y `out/gain.md` (`a94c8ac5f`): ventana, arreglo, coste y veredicto.
- `worktree-cost.mjs` y `out/worktree-cost.md` (`a94c8ac5f`): lo que cuesta preparar otro worktree. En el commit de cierre lee los avisos de segundo plano y descarta los fallos.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 0,6 h (más 0,3 h de revisión: 0,9 h)
- Esfuerzo real: 0,44 h — reloj de la sesión 0,70 h desde 2026-12-29T12:48Z, sin 15 min de espera al dev-lead (4 esperas)
- Desviación: -0,46 h (-51 %) frente a 0,9 h
- Causa de la desviación: sin medir. Esperas y huecos: 12:50Z 10 min; 13:00Z 1 min; 13:01Z 1 min; 13:03Z 3 min
- Compactación: sí, en la Task 1 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 11.729.240 — claude-opus-5-6 11.729.240
- Tokens de subagentes: 2.995.107 en 2 despachos — Re-revisión 0486: eje Spec claude-opus-5-6 1.396.020 / 4 min; Revisión final 0486: eje Spec claude-opus-5-6 1.599.087 / 5 min
- Coste de la sesión: 12,08 $ (hilo 8,79 $ + subagentes 3,29 $)
- Coste de sujetos: no aplica
- Review de spec: no (spike)

## 3. Desviaciones del plan

- `worktree-cost.mjs` no estaba en el plan: mide el coste aparte, y `gain.mjs` lo importa.

### Decisiones tomadas sin el dev-lead

- **Sin línea base ni `sdd-tdd`** — la rama solo toca `.docs/`, y en un spike la Evidencia sustituye a los tests RED — si falla, un rojo heredado se ve en la CI.
- **La sesión sigue en Native tras la compactación** — quedaba 1 task — ninguno.
- **Gravedad, tipo y «pide la aplicación» de los 76 hallazgos son juicio de esta sesión** — cada uno lleva su commit u orden, y `gain.mjs` comprueba las órdenes en el transcript — si alguno está mal, se mueve el reparto de O3, no el veredicto.

## 4. Verificación

### 4.1 Builds

Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: saltada (spike que solo toca su carpeta de `.docs/sdd/changes/`; la decisión es de `sdd-validate`, no del filtro) · cli:test: saltada (lo mismo)

### 4.2 Validación

Validación en campo: 2026-12-29 · `node gain.mjs` desde la raíz: `marcas: todas en su transcript · medibles: 8 de 8 · mediana: 2,1 a 5,7 min · veredicto: no`. O1 a O5 tienen su fila y su evidencia en `research.md` §2. Medido con una persona: nada. Sin probar en vivo: el aislamiento de la gate. Queda 1 commit sin revisar.

Revisión final: eje Spec (`sdd-kit:effort-high` + opus) sobre `a94c8ac5f`: 2 Important y 7 Minor, todos corregidos en la pasada de fix. Re-revisión (`sdd-kit:effort-high` + opus): los 9 resueltos y 5 Minor nuevos, corregidos en el commit de cierre. Todo juntado en el cierre.

sin revisar: el último arreglo de `worktree-cost.mjs` y `research.md`, dentro del commit de cierre — descarta los avisos de segundo plano que acabaron en fallo y matiza el 5,7. Sus cifras son las que calculó la re-revisión.

### 4.3 Residuales / deuda generada

- Ninguno. Si se retoma la idea, lo que falta medir es cuánto se frenan la gate y las comprobaciones corriendo a la vez.

## 5. Aprendizajes

- Lo medido vive en `research.md`. No hay aprendizajes para los documentos de anclaje.

Retro: error que cazaría un chequeo → ticket del kit: cada spike de medida reescribe su lector de transcripts y vuelve a perder avisos de segundo plano (0463 y 0486)

## 6. Adendas
