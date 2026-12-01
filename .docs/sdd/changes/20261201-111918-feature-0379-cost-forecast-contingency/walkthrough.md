---
id: 20261201-111918-feature-0379-cost-forecast-contingency
feature: 0379
title: Walkthrough — La «Previsión de coste» de una spec con sujetos lleva holgura para relanzar y para una segunda tanda de REFACTOR
spec: ./spec.md
status: done
created: 2026-12-01
---

# Walkthrough — La «Previsión de coste» de una spec con sujetos lleva holgura para relanzar y para una segunda tanda de REFACTOR

## 1. Cambios realizados

- **Plantilla**: en «Previsión de coste» de `spec-template.md`, la fila `| Una tanda de REFACTOR | … N=<n> …` pasa a `| REFACTOR ×2 y relanzamiento | … N=<3n> …`. `battery.mjs plan` con la `N` triplicada da la suma de las tres tandas en una línea, y la fila «Suma» la lleva al techo del lanzador (`campaign.mjs`, sin cambios). Saldo de palabras: 2.604 → 2.604 en la plantilla.
- **`sdd-agent-writing`**: «one REFACTOR round» → «two REFACTOR rounds» (1.993 → 1.993 palabras).
- **Constitución, Art. I**: «una tanda más de REFACTOR incluida» → «dos tandas de REFACTOR y un relanzamiento incluidos», y lo mismo en la constitución que monta el molde `reservas-skills` de `co4` (`tests/batteries/sdd-propose/subject.mjs`).
- **Baterías**: CO4 pide la fila nueva con una `N` tres veces la de GREEN; R6 pide que las tandas de REFACTOR sumen el doble que una; las dos filas de procedencia citan la 0379. Evidencia en `tests/sdd-templates-0379-green.md`.
- **Capacidades**: `feature-flow` y `agent-writing`, con el delta `MODIFIED` de la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (de la spec): 1,5h
- Esfuerzo real: 0,62 h — reloj de la sesión 0,90 h desde 2026-12-01T09:59Z, sin 17 min de espera al dev-lead (3 esperas)
- Desviación: −0,88 h (−59 %)
- Causa de la desviación: la edición fue de cuatro líneas a saldo cero, y la línea base, la campaña de sujetos y la revisión final corrieron en segundo plano mientras el hilo escribía la evidencia y los borradores; esperas descontadas: 10:01Z 13 min; 10:15Z 2 min; 10:28Z 2 min
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 23.971.325 — claude-opus-5-5 23.971.325
- Tokens de subagentes: 2.603.201 en 4 despachos — Final review — Code axis claude-sonnet-5-5 383.398 / 1 min; Final review — Spec axis claude-opus-5-5 1.743.462 / 3 min; Revisión adversarial de la spec 0379 claude-sonnet-5-5 236.821 / 2 min; Segunda ronda de revisión spec 0379 claude-sonnet-5-5 239.520 / 1 min
- Coste de la sesión: 11,10 $ (hilo 8,87 $ + subagentes 2,23 $)
- Coste de sujetos: 2,25 $ en 5 sujetos sonnet — green 1,44 $ (4); relaunch 0,81 $ (1); previsión 20 sujetos y 8,26 $
- Review de spec: 1 revisor (técnica) y segunda ronda · hallazgos 20, aceptados 15

## 3. Desviaciones del plan

- Forma de la opción 1️⃣: una fila de tres tandas en vez de dos filas, por el tope de palabras de `sdd-templates` (17.999 / 18.000); aprobada con la spec («Apruebo»).

### Decisiones tomadas sin el dev-lead

- Copia RED frente a las baterías: solo cambia la fila de procedencia de cada una; las rúbricas CO4 y R6 quedan como en el RED — coste si está mal: ninguno.
- co4-2 del GREEN se paró a preguntar en la entrevista y no escribió la spec: sin lectura de CO4, un relanzamiento de `co4` con N=1 (0,81 $), dentro de la fila «REFACTOR ×2 y relanzamiento» de la previsión — coste si está mal: la parada sería una regresión, pero `sdd-spec-writing` no cambia.
- TP falla en co4-1 del GREEN y del relanzamiento: primero lo di por rojo de antes; la revisión final (eje Spec) vio que es un falso negativo de la regex de TP, porque los dos sujetos leen la plantilla entera con `cat $K/…` y `cat $(find …)`. Evidencia corregida en el commit de cierre; el hueco de la regex va al ticket — coste si está mal: ninguno en la conducta, CO4 no cambia.
- Revisión final, ejes Spec M1 y Código M1: `<3n>` sin explicar en la plantilla; se queda, porque la plantilla está a 1 palabra de su tope y 3 de 3 sujetos acertaron la `N`; va al ticket como riesgo — coste si está mal: un `N=<2n>` en campo, que para en el techo como hoy.
- Revisión final, Código M2: `sdd-agent-writing` sin relanzamiento, por la decisión 2 de la spec — coste si está mal: una campaña sin spec que no reserva el relanzamiento.
- Revisión final, Código M4 y M5: CO4 2 de 2 en dos tandas (co4-2 no dio lectura) y la fila CO4 con cuatro «o»; se quedan — coste si está mal: una lectura menos en la misma tanda; una fila más difícil de juzgar.
- Declinados de los dos ejes (el factor 3n, los fixtures, el precio del relanzamiento, «one line per batch» frente a R6, la parada de co4-2): decisiones 1, 2, 8 y 11 de la spec — coste si está mal: un caso de campo los reabre.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió · cli:typecheck: corrió · cli:test: corrió · 3 tareas, 124 s, sobre 6acd3ef
- Línea base (worktree desanclado en `b5eca08`): `moon run kit:test-headless cli:typecheck cli:test` → 3 tareas en verde · 159 s
- Verificación de la task: `vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts` → 111/111
- `moon run kit:copies kit:own kit:skill-size` → 3 tareas en verde (lo que la revisión final no pudo correr)
- Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (lite, sin señales), sobre 6acd3ef
- Pasada de fix: juntada en el cierre, 2 hallazgos (diagnóstico de TP y fuente del coste en la evidencia), sin test: texto de evidencia; revisado en el hilo (4 líneas, `.md`), sin re-revisión

### 4.2 Smoke / tests

- Validación en campo: 2026-12-01 · RED por lectura (aprobado por el dev-lead) → GREEN CO4 2 de 2 lecturas (con un relanzamiento) y R6 2 de 2 · gate verde · revisión final Spec y Código sobre 6acd3ef, con arreglos, hechos en el commit de cierre · guion recorrido: `forecastSubjects` lee 20 sujetos de la spec 0379, la plantilla lleva la fila nueva, `plan` con N=6 da tres veces la suma de N=2

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| La previsión lleva RED, GREEN, REFACTOR ×2 y relanzamiento, controles y medición, con sus sujetos y dólares | ejecución real (`co4`, green y relaunch) | sí en las dos lecturas |
| La fila REFACTOR ×2 y relanzamiento cita `N` tres veces la de GREEN y la `suma:` del comando | ejecución real (`co4`) | `N=6` con GREEN `N=2`, `suma: 12 sujetos · coste previsto: 8.40 $`, 2 de 2 |
| La previsión de una campaña lleva dos tandas de REFACTOR que suman el doble que una | ejecución real (`b1`, 2/2) | «REFACTOR, 2 rondas · 4» y dos líneas de 2 |
| El lanzador lee la «Suma» como techo | guion | `forecastSubjects` → 20 en la spec 0379 |

### 4.3 Residuales / deuda generada

Ninguna fila de deuda nueva: los dos residuales de abajo tienen un solo caso y van al ticket (regla 6 de `CLAUDE.md`).


- La regex de TP no casa un `cat` de la plantilla con la ruta en una variable o en `$(find …)` (2 de 2 sujetos de `co4`): al ticket.
- `<3n>` de la fila nueva sin explicar en la plantilla: riesgo, al ticket.

## 5. Aprendizajes

- La previsión con dos tandas de REFACTOR y un relanzamiento, y la `N` triplicada de su fila → delta de `feature-flow` y `agent-writing` (`capabilities/`), Art. I de la constitución y `spec-template.md`
- Una fila de plantilla que cambia a saldo cero se mide con el conteo de `word-budget.test.ts` (partir por espacios) antes de proponer su forma: cambió la elección del dev-lead de dos filas a una → ya lo dice «Topes de palabras» de `spec-template.md`; sin destino nuevo

Retro: documento o skill desmentido → ticket del kit: la fila TP de `tests/batteries/sdd-propose/battery.md` da rojo a un `cat` de la plantilla entera con la ruta en una variable o en `$(find …)` (2 de 2 sujetos de `co4`), y el hilo lo tomó por un rojo de antes hasta la revisión final
