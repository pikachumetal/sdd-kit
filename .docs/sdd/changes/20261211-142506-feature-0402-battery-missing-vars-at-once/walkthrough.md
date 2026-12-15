---
id: 20261211-142506-feature-0402-battery-missing-vars-at-once
feature: 0402
title: Walkthrough — battery.mjs run nombra de una vez las variables que faltan, y COST_CAP compara en céntimos
spec: ./spec.md
plan: ./spec.md
status: done
created: 2026-12-11
---

# Walkthrough — battery.mjs run nombra de una vez las variables que faltan, y COST_CAP compara en céntimos

## 1. Cambios realizados

- `tests/headless/campaign.mjs` (403ea0d y el cierre): `missingVars(env, cwd, fs)` exportada devuelve las variables ausentes en el orden de `REQUIRED`, con `SUBJECT_CAP` al final si la spec de `SPEC_DIR` no trae previsión legible, o con la pista `(si la spec de SPEC_DIR no trae previsión)` si falta `SPEC_DIR`. `REQUIRED` pasa de mensajes a pistas; `readConfig` da un solo `define <a>, <b>…`; `resolveSubjectCap` comparte la lectura de la previsión (`readForecast`) y pierde su `throw` ya inalcanzable. `capReached` compara en céntimos el total previsto (gastado + (en curso + 1) × precio) con `COST_CAP`.
- `tests/headless/battery.mjs` (403ea0d y el cierre): `refuseMissing` pone `BATTERY` delante de `missingVars` y para antes de buscar la batería; `batteryDir` ya no comprueba `BATTERY`. `refuseSpentCap` sigue sin redondear (decisión 5).
- Tests (403ea0d y el cierre): cuatro `it` nuevos en `cli/test/kit/headless/campaign.test.ts` (ausentes juntas, precedencia sobre valores mal escritos, céntimos en el borde y total previsto) y cuatro en `battery.test.ts` (las seis ausentes, solo `BATTERY`, precedencia sobre una batería inexistente y la parada previa con 0,5404 $). Con el código de `develop` fallan seis; los dos que pasan fijan conducta que no cambia (decisiones 1 y 5).
- Pasada de fix de la revisión final (juntada en el cierre): fuera las citas a la feature de tres comentarios de código, tres de test y un nombre de test (Art. X).
- `tests/headless/run.mjs` (cierre): la cabecera dice que el total se redondea a céntimos antes de compararlo con `COST_CAP`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (de la spec): 1h (más 0,2h de spec: 1,2h)
- Esfuerzo real: 1,46 h — reloj de 2 sesiones 1,96 h desde 2026-12-11T14:06Z, sin 30 min de espera al dev-lead (3 esperas)
- Desviación: +0,26h (+22 %) frente a las 1,2h de spec e implementación; +46 % frente a la 1h de implementación sola que lee el estimation-log. Causa: el real incluye la spec con dos rondas de review y el gate de cierre dos veces por encima de 5 min por carga de la máquina; las esperas al dev-lead ya van descontadas (14:07Z 12 min, 14:21Z 4 min, 14:29Z 14 min)
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 16.944.113 — claude-opus-5-5 16.944.113
- Tokens de subagentes: 1.795.853 en 5 despachos — Revisión adversarial de spec 0402 claude-sonnet-5-5 116.041 / 1 min; Segunda ronda revisión spec 0402 claude-sonnet-5-5 181.329 / 1 min; Re-review final 0402 claude-opus-5-5 201.254 / 0 min; Final review — Code axis claude-sonnet-5-5 169.876 / 1 min; Final review — Spec axis claude-opus-5-5 1.127.353 / 2 min
- Coste de la sesión: 9,37 $ (hilo 7,48 $ + subagentes 1,89 $)
- Coste de sujetos: 0 $, sin sujetos: el cambio no toca skills
- Review de spec: 1 revisor por ronda (siete puntos), dos rondas · hallazgos 17, aceptados 15 → review.md

## 3. Desviaciones del plan

- _Ninguna_ sobre la spec. Un test de más frente a «Dónde se prueba»: la precedencia con `SUBJECT_CAP` ausente y `RUNS_DIR` fuera del scratchpad, porque el caso de `COST_CAP` ya pasaba antes del cambio.

### Decisiones tomadas sin el dev-lead

- El caso de precedencia con `COST_CAP` ausente ya pasaba antes; se añadió el mismo con `SUBJECT_CAP`, que sí muestra la precedencia nueva — el de la spec queda como guarda — si es un error, sobra un test.
- Se quitó el `throw` «define SUBJECT_CAP» de `resolveSubjectCap`, inalcanzable tras `missingVars`, y `batteryDir` ya no comprueba `BATTERY` — un llamante de `batteryPlan` que no pase por `refuseMissing` uniría `undefined`; hoy no hay otro — un mensaje roto si aparece un llamante nuevo.
- La cabecera de `tests/headless/run.mjs:13` decía «pasa de COST_CAP» sin «en céntimos»: se corrigió en una línea de comentario aunque el Scope deja `run.mjs` fuera, porque el comentario quedaba falso tras el cambio — revisado en el hilo — si no se quería tocar `run.mjs`, se revierte una línea.
- `refuseMissing` pasa `SUBJECT_SH` y `SCENARIOS` con valor de relleno — lo fija la decisión 2 y deja la lista de nombres en un sitio — una variable nueva de `REQUIRED` que ponga el lanzador saldría como ausente hasta sumarla.
- `spec.md` se lee dos veces por lanzamiento (`missingVars` y `resolveSubjectCap`) — un fichero pequeño; cachearlo complica `readConfig` — ninguno medible.
- Un `COST_CAP` con decimales por debajo del céntimo redondea (0.545 → 55 céntimos), y el redondeo del total incluye lo gastado — es la regla del total de la decisión 7 y del dev-lead; `refuseSpentCap` para sin redondear antes de la tanda — hasta 0,005 $ por encima de lo escrito.

## 4. Verificación

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless 945/945 · cli:typecheck sin errores · cli:test 3003/3019 (16 skipped) · 347 s sobre 403ea0d; tras la pasada de fix, `--base 403ea0d4d` → las mismas cifras en 369 s sobre la pasada de fix, juntada en el cierre. Las dos pasan el tope de 5 min con 6 a 8 `moon.exe` de otras sesiones; las dos suites que toca el cambio tardan 0,95 s. Se contrasta con el CI de la rama antes del merge.
- RED: con el código de `develop` fallan 6 de los 8 tests nuevos; los 2 que pasan fijan conducta que no cambia (decisiones 1 y 5).
Validación en campo: 2026-12-11 · THEN «un `battery.mjs run` sin BATTERY, SPEC_DIR, KIT_DIR, RUNS_DIR, COST_CAP ni SUBJECT_CAP sale con un solo mensaje que las nombra todas»: ejecución real, `node tests/headless/battery.mjs run` → `define BATTERY (nombre de la skill), SPEC_DIR, KIT_DIR, COST_CAP (previsión de la spec), RUNS_DIR (scratchpad), SUBJECT_CAP (si la spec de SPEC_DIR no trae previsión)`, salida 1; guion de 6 pasos recorrido (`BATTERY` sola, `COST_CAP` con batería inexistente, `KIT_DIR` y `SUBJECT_CAP` sin previsión, `SPEC_DIR` sola, `run.mjs` sin variables). THEN «con `COST_CAP=0.54` y un precio de plan de 0,54177 $ lanza el sujeto»: por sus tests de `runCampaign` (lanzar sujetos reales cuesta dinero), con el caso que para a 0,54577 $ y el del total con un sujeto en curso.

## 5. Aprendizajes

- Un test de precedencia con la primera variable de `REQUIRED` ya pasaba antes del cambio: la precedencia nueva solo se ve con una variable que se comprobaba tarde (`SUBJECT_CAP`) → walkthrough (caso único)
- La lista de `sdd review comments` no recogió `battery.mjs:383` (`(feature 0402)` en un comentario de dos líneas); lo encontraron los dos ejes → ticket del kit

Retro: error que cazaría un chequeo → ticket del kit: `sdd review comments` no lista la cita a la feature de un comentario de dos líneas (`battery.mjs:383`), que encontraron los dos ejes a mano

## 6. Adendas
