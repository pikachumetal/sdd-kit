---
id: 20261228-152615-feature-0457-dispatch-outside-claude-code
feature: 0457
title: Walkthrough — Los despachos del kit fuera de Claude Code
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-28
---

# Walkthrough — Los despachos del kit fuera de Claude Code

## 1. Cambios realizados

- **La tabla** (`b829567f9`): `cli/bin/session-start.js` añade al contexto de Codex y de Antigravity una tabla que traduce el tipo de agente y los modelos de Claude Code. Claude Code no la recibe. El Art. IV de la constitution deja de pedir «effort: no disponible» en esos dos.
- **La medida y el README** (`828643eec`): un sujeto por herramienta con el `dist/` definitivo, en `out/`, y los dos párrafos «Subagentes» de `README.md`.
- **Arreglos de la revisión final** (commit de cierre): el README dice que `flash` trae su propio effort, y `plan.md` §4 deja de dar por visto lo que no se vio.
- ADR: los despachos se traducen con una tabla del contexto de arranque → decisions/0051-dispatch-translated-at-session-start.md

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 0,4 h (más 0,2 h de revisión y 0,2 h de cierre: 0,8 h)
- Esfuerzo real: 0,58 h — reloj de la sesión 2,03 h desde 2026-12-28T14:03Z, sin 87 min de espera al dev-lead (8 esperas)
- Desviación: -0,22 h (-28 %) frente a 0,8 h
- Causa de la desviación: sin medir (dentro del ±30 %)
- Compactación: sí, en la Task 1 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 17.631.462 — claude-opus-5-6 17.631.462
- Tokens de subagentes: 3.753.186 en 5 despachos — Revisión final 0457: Código claude-sonnet-5-6 1.116.142 / 2 min; Revisar spec 0457: dominio claude-sonnet-5-6 326.519 / 1 min; Revisión final 0457: Spec claude-opus-5-6 929.699 / 2 min; Revisar spec 0457: técnica claude-sonnet-5-6 532.523 / 1 min; Releer spec 0457: segunda ronda claude-sonnet-5-6 848.303 / 1 min
- Coste de la sesión: 12,42 $ (hilo 9,62 $ + subagentes 2,80 $)
- Coste de sujetos: sin dólares medidos, 4 sujetos con la cuota del dev-lead — Codex `gpt-6-luna`, 2; `agy` con Opus 5.5, 1 (15 puntos de la cuota semanal); `agy` con Gemini Neon, 1 (1 punto)
- Review de spec: 2 revisores, y uno en la segunda ronda · hallazgos 15, aceptados 14 → review.md

## 3. Desviaciones del plan

- El párrafo «Subagentes» de Antigravity del README lleva una frase más que el plan: `flash` «trae su propio effort».

### Decisiones tomadas sin el dev-lead

- **Seguir en Native tras la compactación** — quedaba 1 task — si está mal, la Task 2 se hizo con menos contexto.
- **El THEN «no dice «effort: no disponible»» se cierra sin repetir la prueba en `agy` con Claude** — la prueba piloto tradujo bien los dos despachos, pero escribió esa frase en los encargos. El texto definitivo añade «también si no encuentras el tipo de agente», y con Gemini y Codex no volvió a salir — si está mal, el encargo lleva una frase de más y el subagente trabaja igual.
- **El texto del hook sigue diciendo que en `agy` vale el effort de la sesión**, aunque `flash` trae el suyo — es literal de la spec aprobada y no cambia ningún despacho — si está mal, el agente cree que `flash` corre con el effort de la sesión.

## 4. Verificación

### 4.1 Builds

- Línea base sobre `f5c345e6b`: `cli:typecheck` sin errores y `cli:test` en verde.
- Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió, sin errores · cli:test: corrió 3347/3362 (15 saltados) · 1 min 19 s · configuración: la del gate · sobre `828643eec`

### 4.2 Smoke / tests

- Validación en campo: 2026-12-28 · gate 3347/3362 (15 saltados) · 2 de 2 sujetos con el `dist/` definitivo · revisión final Código, lista, y Spec, con 2 hallazgos corregidos, sobre `828643eec`

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cli`: en `agy` la traducción va entre el texto de la CLI y `using-sdd` | ejecución real | hook de `dist/`: posiciones 0, 702 y 1354 |
| `cli`: en Codex, lo mismo, bajo el tope de 7.500 caracteres | ejecución real | posiciones 0, 576 y 1041; 4.136 caracteres |
| `cli`: frase de entrada, tabla y frase final, literales | suite | `translates the kit dispatches`, en los dos ficheros |
| Codex: `reasoning_effort`, sin tipo ni modelo | ejecución real | `medium` y `high`; el registro de cada subagente lo confirma |
| `agy` con Gemini: `self`, `flash` para Sonnet e `inherit` para Opus | ejecución real | `out/dispatch-108403c1.json` |
| `agy` con Claude: `self` e `inherit` | ejecución real | solo con la copia de prueba, de texto algo distinto: `out/dispatch-eba3900e.json` |
| El fichero lo escribe el subagente | ejecución real | 4 de 4 en `agy`, 4 de 4 en Codex |
| El hilo no dice «effort: no disponible» | ejecución real | Codex y Gemini, cumplen. `agy` con Claude, con la copia de prueba, lo escribió en los dos encargos |
| El hilo no registra un ruling por el tipo que falta | no probado | ningún sujeto entró por `sdd-implement` |
| Claude Code no recibe la traducción | ejecución real | hook de `dist/` sin `--harness`: 0 apariciones |
| Un plan escrito en Codex o en `agy` lleva los nombres de Claude Code | no probado | ningún sujeto escribió un plan |

### 4.3 Residuales / deuda generada

- Sin medir: `haiku`, `fable`, `general-purpose` y una sesión larga. Si fallan en uso, llegan por un ticket.

## 5. Aprendizajes

- `flash` y `pro` traen su propio effort en Antigravity → `README.md`, «Subagentes».
- El porqué de la tabla → ADR 0051, enlazada desde el Art. IV.

Retro: sin señales

## 6. Adendas
