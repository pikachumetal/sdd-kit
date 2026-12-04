---
id: 20261203-192853-feature-0398-review-cost-spike
feature: 0398
title: Walkthrough — Spike: en qué se van los dólares del hilo en la revisión
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-04
---

# Walkthrough — Spike: en qué se van los dólares del hilo en la revisión

## 1. Cambios realizados

- `review.mjs` y `out/review.md` (Task 1, `2d1de36`): parte la revisión del hilo de las diez features de la muestra de la 0383 en gate, espera, plegado, fix, re-revisión y registro, con turnos, contexto por turno y $ por tramo y por categoría, y cuadra la suma con la revisión de `phases.mjs` (tokens y $, al céntimo). Añade qué hace cada turno, el contexto a lo largo de la rama, las pausas y dos escenarios de ahorro.
- `research.md` (Task 2, `e8024f4`): el coste es turnos × contexto (46 turnos de mediana a 411 k, 0,11 $ cada uno); re-revisión 32 %, plegado 24 %, gate 15 %, fix 15 %, espera 12 %, registro 2 %. Filas R1 (revisión en una sesión nueva: cota de 2,05 $ por feature, empata a 193 k de arranque, cifra por medir), R2 (`sdd review brief`, 0,52 $), R3 (ejes en primer plano, 0,42 $) y R4 (spike del contexto que entra en la spec, sin cifra cerrada).

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 0,8h (más 0,3 h de revisión)
- Esfuerzo real: 1,41 h — reloj de la sesión 15,47 h desde 2026-12-03T19:26Z, sin 844 min de espera al dev-lead (2 esperas)
- Desviación: +0,61 h (+76 %) sobre la implementación; +0,31 h (+28 %) sobre implementación y revisión juntas
- Causa de la desviación: sin medir. `Esperas y huecos` solo da 0 min y 844 min, ya descontados; el reloj incluye la revisión final y su re-revisión, estimadas aparte en 0,3 h
- Compactación: sí, en la pasada de fix de la revisión final → Native (no quedaban tasks)
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 23.573.455 — claude-opus-5-5 23.573.455
- Tokens de subagentes: 3.411.951 en 2 despachos — Final review — Spec axis 0398 claude-opus-5-5 2.215.804 / 6 min; Re-review final fix 0398 claude-opus-5-5 1.196.147 / 3 min
- Coste de la sesión: 14,37 $ (hilo 11,60 $ + subagentes 2,77 $)
- Coste de sujetos: no aplica
- Review de spec: no (spike)

## 3. Desviaciones del plan

- Las rondas se cierran con el transcript de cada subagente, no con su `tool_result`: los ejes van en segundo plano.
- `out/review.md` lleva tablas que el plan no pedía (qué hace cada turno, el contexto a lo largo de la rama, el ahorro de arrancar de cero, el precio en Sonnet 5.5): son la evidencia de O3. La primera medida de una sesión nueva usaba el contexto de la apertura de la implementación y salió negativa (−1,08 $); la revisión final pidió la cota baja (primer turno de la rama), que da +2,05 $ y empata hasta 193 k.

### Decisiones tomadas sin el dev-lead

- **Rondas** por el transcript de cada subagente, no por su `tool_result` (los ejes van en segundo plano). Si un subagente ajeno arranca en la ventana de 120 s, alarga la espera.
- **Fix por comando** solo con `sed -i`, `vitest`, `moon run` o `pnpm|npm test`; **registro** solo al escribir `walkthrough.md` o `timing.json`. Un registro con otro fichero cae en plegado (2 % del $).
- **Tablas de más** en `out/review.md` como evidencia de O3; las marcas por regex son heurísticas y la research lo dice.
- **Pre-commit rojo por carga** tres veces (timeouts de 5 s con varios procesos moon); en verde al repetir. Fila de deuda L50.
- **Revisión final**: «carril feature» se queda (feature es el carril; full, su modo); cuatro hallazgos declinados por no darse en la muestra; `spanOf` sin transcript podría abrir una ronda falsa en otra muestra; el plan nombraba un eje Código y se siguió la skill (spike: solo Spec).

## 4. Verificación

### 4.1 Builds

Gate: no corre: la rama solo toca `.docs/` y `ROADMAP.md`.

### 4.2 Validación

Validación en campo: 2026-12-04 · `node .docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/review.mjs` → `features: 10 · tramos = revisión: sí` (cuadra con su ventana y con `out/phases.md` de la 0383). Cada objetivo de `research.md` §2 tiene su fila y su evidencia en `out/review.md`. Sin gate: el spike no cambia ficheros fuera de su carpeta.

Revisión final: eje Spec (`sdd-kit:effort-high` + opus) sobre `e8024f4`, 2 Important y 8 Minor, arreglados en la pasada de fix, juntada en el cierre (m7 mantenido con ruling). Re-revisión de esa pasada: un Important nuevo (R1 con una cifra interpolada) y el resto de m4, arreglados en el cierre (9 líneas de docs, revisado en el hilo).

## 5. Aprendizajes

- El contexto del hilo ya está en 150–315 k al empezar la implementación, frente a 73 k del primer turno: lo que entra durante la spec lo relee cada turno posterior → R4 (research §5).
- La receta de `encargo-revision.md` y el relleno a mano de las plantillas cuestan 6 turnos y 0,78 $ de mediana por feature → R2 (research §5).
- Retro: sin señales

## 6. Adendas
