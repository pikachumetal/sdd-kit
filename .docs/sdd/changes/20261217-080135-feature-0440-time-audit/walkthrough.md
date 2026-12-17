---
id: 20261217-080135-feature-0440-time-audit
feature: 0440
title: Walkthrough — Spike: auditoría de tiempo del flujo en document-manager
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-17
---

# Walkthrough — Spike: auditoría de tiempo del flujo en document-manager

## 1. Cambios realizados

- `steps.mjs`, `out/steps.md`, `out/phases.md` y `out/words.md` (Task 1, `f194318`, retocado en las Tasks 2 y 3). Parte cada feature de document-manager con transcript en esta máquina (38 de 144) en sus pasos y da, por paso, los minutos de modelo, herramientas, espera e inactividad, más los tokens de salida. Saca también las medianas por fase de las 143 con `timing.json`, las palabras de spec, plan y walkthrough y el tiempo de escribirlos. La suma de los pasos cuadra con el reloj de cada feature.
- `reviews.mjs`, `out/reviews.md` y `out/escapes.md` (Task 2, `05e2f62`). Cuenta los hallazgos por ronda de revisión de spec, lo que registran la revisión final, la pasada de fix y la re-revisión, y los escapes. De 63 candidatos leídos a mano, 11 son escapes: 5 de spec y 6 de revisión final.
- `research.md` (Task 3, `d42b2c4`). El modelo es el 16 % del reloj, las herramientas el 38,7 % y la espera a una persona el 38,9 %. La ceremonia activa (129,5 min) es 2,5 veces las tasks (51,3 min). Ninguna revisión admite quitarse con lo medido, y escribir menos ahorra 5,2 min por feature. Sale R1: un spike que parte por herramienta el guion, los documentos y el gate.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación (del plan): 3 h (spec + plan 0,5 h, implementación 1,8 h, revisión 0,4 h, cierre 0,3 h)
- Esfuerzo real: ~2,7 h, aproximado. `session tokens` da 13,98 h (reloj de la sesión 14,70 h desde 2026-12-16T18:58Z, sin 43 min de espera al dev-lead, 2 esperas), pero no descuenta la noche entre la pregunta de la entrevista del 2026-12-16 y la respuesta del 2026-12-17 (~12 h). Los commits van de 08:13Z a 09:38Z del 2026-12-17.
- Desviación: −0,3 h (−10 %) con el aproximado
- Causa de la desviación: sin medir (dentro del ±30 %)
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 54.390.968 — claude-opus-5-5 54.390.968
- Tokens de subagentes: 5.467.532 en 2 despachos — Re-review final fix 0440 claude-opus-5-5 1.284.840 / 4 min; Final review — Spec axis claude-opus-5-5 4.182.692 / 9 min
- Coste de la sesión: 23,28 $ (hilo 19,49 $ + subagentes 3,79 $)
- Coste de sujetos: no aplica
- Review de spec: no (spike)

## 3. Desviaciones del plan

- La integración de document-manager es `dev`, no `develop`.
- La gate de cada feature es la de `operations.md` en la base de su merge: `backend:test-unit`, después `root:critical-path` y desde el 2026-12-12 `root:gate`.
- La muestra se fija en las carpetas del 2026-12-02 al 2026-12-16 fusionadas en `dev` antes de arrancar el spike: 144 features, no las 134 del recuento de la fila, porque document-manager siguió fusionando.
- La sesión de revisión headless de la 3.1.0 y la 3.2.0 (`sdd review session`, `entrypoint: sdk-cli`) cuenta sus propios pasos, y la espera del hilo mientras corre va a un paso aparte. Así salió a la luz que `timing.json` la cuenta dos veces: 67,4 min de mediana en 13 features.
- `out/escapes.md` va sin títulos de patch ni citas de validación. El pre-commit (`subject-output-privacy`) paró un commit con el nombre del dev-lead, y los títulos llevan nombres de clientes.

### Decisiones tomadas sin el dev-lead

- **Titular por paso = activo (modelo + herramientas)**, con la espera y lo inactivo en columnas aparte. Con el reloj entero, una noche de inactividad pasaba a la cabeza.
- **Papel de cada subagente por su `description`**: revisión de spec, revisión final y re-revisión, o revisión de task. Un subagente con una descripción ambigua no abre ronda.
- **Cada patch va a una sola feature**: la que cita y, si no cita ninguna, la más reciente con la que comparte código. Con todas las parejas salían 177 candidatos.
- **Los fallos del dev-lead salen de las líneas «Validado:»** del walkthrough, no de §4.3, que en la 3.0.6 es «Residuales».
- **La revisión final se lee de `tasks.md` y del walkthrough** (114 features), no solo del walkthrough (30).
- **La re-revisión se clasifica por palabras** («nuevo» o «rotura», sin «sin» delante): heurística, y la research lo dice.
- **Los veredictos de escape son míos**, uno por fila de `out/escapes.md`, con su motivo.
- **La doble cuenta de `timing.json` no abre fila**: la 0438 (Unreleased) retira `sdd review session`.

## 4. Verificación

### 4.1 Builds

Gate: no corre: la rama solo toca su carpeta de `.docs/sdd/changes/`.

### 4.2 Validación

Validación en campo: 2026-12-17 · `node .docs/sdd/changes/20261217-080135-feature-0440-time-audit/steps.mjs` → `features: 38 con transcript · 143 con timing · pasos = reloj: sí · otro: 1 % de mediana`; `node .docs/sdd/changes/20261217-080135-feature-0440-time-audit/reviews.mjs --tally` → `escapes: 11 (spec 5, final 6) · descartados: 52 · sin veredicto: 0`. Cada objetivo de `research.md` §2 tiene su fila y su evidencia en `out/`. Medido con una persona: nada; los veredictos de escape son lectura mía.

Revisión final: eje Spec (`sdd-kit:effort-high` + opus) sobre `d42b2c4`, 4 Important y 9 Minor, en la pasada de fix, juntada en el cierre (12 corregidos; el comparador de la gate, mantenido con ruling). Re-revisión de esa pasada (`sdd-kit:effort-high` + opus): los cuatro Important resueltos, un Minor a medias y 4 Minor nuevos, cerrados en el cierre (11 líneas de docs, revisado en el hilo) o con ruling (el falso positivo de la 0897, que la research cita).

## 5. Aprendizajes

- Lo medido vive en `research.md`, y el arreglo que propone es la fila R1 del roadmap. No hay aprendizajes para los documentos de anclaje: el spike no cambia convenciones, estructura ni herramientas del kit.
- Retro: documento o skill desmentido → ticket del kit: `sdd session tokens` da 13,98 h de esfuerzo real a una sesión de ~2,7 h. No descuenta la noche entre la pregunta de la entrevista (2026-12-16) y la respuesta (2026-12-17). Causa sin verificar

## 6. Adendas
