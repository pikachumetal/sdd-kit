---
id: 20261203-142716-feature-0383-spec-plan-size-and-cost
feature: 0383
title: Walkthrough — Spike: qué pesa en la spec y el plan, y en qué fase se va el coste del hilo
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-03
---

# Walkthrough — Spike: qué pesa en la spec y el plan, y en qué fase se va el coste del hilo

## 1. Cambios realizados

- `measure.mjs` y `out/sections.md` (Task 1, `0da0b01`; orígenes ampliados en `252d7ce`): palabras por sección de spec y plan en las diez últimas features, con el origen de cada sección y el desglose de «✋ Decisiones» por subsección. Comprueba que las secciones suman el fichero.
- `phases.mjs` y `out/phases.md` (Task 1, `0da0b01`): tokens y dólares del hilo y de los subagentes por fase, con `cli/src/session/` reutilizado, y el reloj de `timing.json`. Comprueba que las fases suman el total de `sdd session tokens --json`.
- `research.md` (Task 2, `252d7ce`): veredicto de pago por sección con su cita, umbrales (spec full 5.653,5 palabras, plan 3.210 sin cabecera; corregidos en la pasada de fix y tras la re-revisión, juntadas en el commit de cierre) y las filas R1–R4 con su coste esperado.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 2,5h
- Esfuerzo real: 0,82 h — reloj de la sesión 2,47 h desde 2026-12-03T13:41Z, sin 99 min de espera al dev-lead (2 esperas)
- Desviación: −1,68h (−67 %)
- Causa de la desviación: 13:44Z 42 min; 14:28Z 57 min (fuera del esfuerzo real); el resto, menos trabajo del previsto: `cli/src/session/` se reutilizó entero y no hubo que escribir el parser de transcripts
- Compactación: sí, una, durante la pasada de fix
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 27.036.262 — claude-opus-5-5 27.036.262
- Tokens de subagentes: 5.034.618 en 2 despachos — Re-review final fix 0383 claude-opus-5-5 2.752.332 / 6 min; Final review — Spec axis claude-opus-5-5 2.282.286 / 9 min
- Coste de la sesión: 14,78 $ (hilo 11,30 $ + subagentes 3,48 $)
- Coste de sujetos: no aplica
- Review de spec: no (carril spike)

## 3. Desviaciones del plan

- La spec (decisión 2) daba la 0340 como spike sin `plan.md`, pero lo tiene. La mediana del plan sale de 7 features porque las tres lite no llevan plan.
- La Task 1 añadió el desglose de «✋ Decisiones» por subsección, que el plan no pedía. La pasada de fix añadió además las palabras por decisión.
- La decisión 4 del plan (una skill cargada con `Read` marca frontera) no se puede aplicar: `cli/src/session/clock.ts` no guarda la ruta de un `Read`. Va como enmienda de la decisión 7 de la spec.
- El coste de las filas sale de las medianas por carril, no de las tallas S, M y L (`estimation.md` no las define): enmienda de la decisión 9.

### Decisiones tomadas sin el dev-lead

- La 0340 sí tiene `plan.md`: la mediana del plan sale de 7 features (las tres lite no llevan plan) — un dato mal en la spec — ninguno, la tabla dice n.
- Sin corte en el merge: las fases cuadran con `sdd session tokens`, y el cierre incluye lo que va después del merge (0,69–1,45 $) — coste si está mal: el cierre parece más caro que en el log.
- `phases.mjs` reutiliza `cli/src/session`, y la revisión empieza en `sdd-validate` — un cambio de esa API rompe un script de un solo uso.
- Los sujetos se citan de `estimation-log.md`: no están en el transcript del worktree — la implementación se queda corta en las features con campaña.
- Umbral con la regla literal del dev-lead: entra «Hallazgos»; queda fuera la cabecera del plan, que solo leen las herramientas — 5.653,5 palabras de spec y 3.210 de plan; si el dev-lead no lo cuenta así, cambian las cifras, no las features avisadas.
- Declinados de la revisión: la ruta fija de los worktrees (script de un solo uso; R3 lo lleva a la CLI), el aviso de R2 solo para specs full (va a su spec) y una sesión retomada desde otro checkout (sin caso en la muestra).

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → no corre: la rama solo toca su carpeta de `.docs/sdd/changes/` (`sdd-validate`, spike).
- `node measure.mjs` → `features: 10 · cuadra: sí` · `node phases.mjs` → `features: 10 · fases = total: sí`, sobre el commit de cierre.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-03 · O1–O4 con su evidencia y los dos scripts en verde sobre el commit de cierre · revisión final, eje Spec, sobre `252d7ce`; pasada de fix y re-revisión con dos abiertos, arreglados después; los arreglos, sin revisar, juntados en el commit de cierre

| Objetivo | Evidencia | Resultado |
| --- | --- | --- |
| O1 — palabras por sección, origen, pago y sumas | ejecución real (`measure.mjs`) | cumple |
| O2 — tokens, dólares y reloj por fase, fases = total | ejecución real (`phases.mjs`) | cumple |
| O3 — umbral de spec y de plan | `research.md` §3.3 | cumple |
| O4 — filas con coste y lo que bajan | `research.md` §5 | cumple |

### 4.3 Residuales / deuda generada

- R1–R4 de `research.md` §5, al roadmap en el cierre.
- ✋ sin revisar: los arreglos de la re-revisión, juntados en el commit de cierre — cabecera de la spec dentro del umbral, frontera por `Read` quitada, nota de respaldo sin `sdd-validate` y frases de la research.

## 5. Aprendizajes

- `timing.json` se escribe antes del commit de cierre, así que lo que va después (el commit de cierre, el merge, el ticket y el aviso a `develop`) no tiene reloj, pero sí tokens: el cierre es el 16 % del dinero con 0 min de reloj de mediana → R3 (research §5).
- `cli/src/session/` se importa desde un `.mjs` suelto con el Node del repo, y medir por fase no pidió reescribir el parser de transcripts → R3 lo lleva a la CLI.
- Destino de los dos aprendizajes: las filas R3 y R4 del roadmap; ninguno es regla de un documento de anclaje.
- Retro: sin señales

## 6. Adendas
