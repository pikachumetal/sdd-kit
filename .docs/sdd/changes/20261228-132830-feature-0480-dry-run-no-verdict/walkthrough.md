---
id: 20261228-132830-feature-0480-dry-run-no-verdict
feature: 0480
title: Walkthrough — El ensayo en seco de una batería no cuenta dinero ni da veredicto
spec: ./spec.md
status: done
created: 2026-12-28
---

# Walkthrough — El ensayo en seco de una batería no cuenta dinero ni da veredicto

## 1. Cambios realizados

- **El final en seco** (`484f59843` y el commit de cierre): en `tests/headless/battery.mjs`, `finishDry` escribe una línea por escenario y la última con lo que falta, y deja la marca del molde con el mismo dato. `judge`, que decide las tandas reales, no se toca.
- **Sin techos ni importes en seco**: `refuseSpentCap` (`battery.mjs`) y `capReached` (`campaign.mjs`) no frenan, y el resumen de `campaign.mjs`, que comparte `run.mjs`, sale sin dólares.
- **Tests**: los que usaban `DRY_RUN=1` de atajo para mirar veredictos y techos pasan a tanda real, con su ensayo previo y los mismos textos esperados. Pasaron 229 de 230 con el código viejo; el que faltaba necesitaba el ensayo sin techo.
- **`.docs/sdd/steering/operations.md`**: la comprobación previa de un escenario pide que todos digan `molde listo`, en lugar de avisar de que «en seco todo sale rojo».

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1h
- Esfuerzo real: 0,57 h — reloj de la sesión 0,71 h desde 2026-12-28T13:20Z, sin 9 min de espera al dev-lead (4 esperas)
- Desviación: −0,43h (−43 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir; los 9 min de espera al dev-lead ya están descontados
- Compactación: sí, en el cierre, sin tasks pendientes → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 11.704.254 — claude-opus-5-6 11.704.254
- Tokens de subagentes: 3.859.025 en 4 despachos — Re-revisión 0480 pasada de fix claude-opus-5-6 473.830 / 1 min; Review adversarial spec 0480 claude-sonnet-5-6 869.661 / 2 min; Revisión final 0480 eje Código claude-sonnet-5-6 1.567.425 / 2 min; Revisión final 0480 eje Spec claude-opus-5-6 948.109 / 2 min
- Coste de la sesión: 10,26 $ (hilo 7,37 $ + subagentes 2,90 $)
- Coste de sujetos: no aplica
- Review de spec: 1 revisor (los siete puntos) · hallazgos 9, aceptados 9 → review.md

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- «su sujeto no acabó, mira su error más arriba» se queda como está, aunque manda a un error que no existe si el molde se saltó (`rl1` y `rl2` de `sdd-implement`, sin transcripts) o la tanda se paró — es el texto literal aprobado en la decisión 4, y la línea sigue diciendo qué etiqueta falta — si es un error, quien lo lea busca un error que no está; el motivo queda en `<etiqueta>.state.txt`.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → `cli:typecheck`: corrió 1/1 · `cli:test`: corrió 3349/3349 (15 saltados por el propio test) · 2 min. Tras la pasada de fix, con `--base 484f59843`: `cli:typecheck`: corrió 1/1 · `cli:test`: corrió 3351/3351 (15 saltados) · 2 min 17 s · configuración: la del gate · sobre el commit de cierre
- `moon run kit:test-headless` → 986/986 antes de la pasada de fix; 988/988 después, sobre el commit de cierre

### 4.2 Smoke / tests

- Validación en campo: 2026-12-28 · suite 3351/3351 · ensayo real de la batería de `sdd-archive`, con `SUBJECT_CAP=1` y `COST_CAP=0.5` · revisión final Spec y Código sobre `484f59843`: 4 hallazgos menores, 3 arreglados y 1 que queda como decisión · re-revisión: los 3 resueltos, nada nuevo

El ensayo real, repetido tras la pasada de fix, usó una copia desechable del repo con dos escenarios añadidos: `z1`, nuevo sin declarar su punto, y `z2`, con una fila `mold:` que casa.

| Comportamiento | Evidencia | Resultado |
| --- | --- | --- |
| Corren todos los sujetos aunque a 0,5 $ no quepan en `COST_CAP` | ejecución real | 5 de 5 (`m1` ×2, `m3` ×2, `m9`) |
| `<id> · en seco: molde listo`, y la última línea con lo que falta; sale con 0 | ejecución real | cumple |
| Molde roto: `z2 · en seco: molde roto en z2-1: package.json casa /./ (fila Z2-M)`; sale con 1 | ejecución real | cumple |
| Escenario nuevo sin declarar su punto; sale con 3 | ejecución real | cumple |
| Ninguna línea en seco lleva «rojo», «umbral» ni un importe | ejecución real | cumple |
| La tanda real de un escenario sin declarar se niega como antes, con 4 | ejecución real | cumple |
| Un sujeto que no acabó, y lo ensayado con otro molde al usar `--resume` | suite | cumple |
| Los cortados y el techo de sujetos en seco; los veredictos y los techos de una tanda real | suite | cumple |
| Una tanda real de pago | no probado | cuesta dinero y su código no cambia |

### 4.3 Residuales / deuda generada

- `battery.mjs verdict` lanzado a mano sobre una carpeta en seco sigue dando un veredicto: la spec lo dejó fuera.

## 5. Aprendizajes

- Ninguno nuevo: lo que cambia para quien prepara una batería está en `operations.md`, en la comprobación previa de cada escenario.

Retro: corrección repetida → ticket del kit: `sdd-spec-writing` manda preguntar al dev-lead todo punto de «Abierto», también uno de método, y el dev-lead dijo dos veces que no entendía la pregunta de los techos
