---
id: 20261130-115945-feature-0375-auto-ticket-on-deviated-close
feature: 0375
title: Walkthrough — El cierre que se desvía escribe su ticket del kit sin preguntar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-11-30
---

# Walkthrough — El cierre que se desvía escribe su ticket del kit sin preguntar

## 1. Cambios realizados

- **Skills** (`71d52b0f5`, `9623a76f8`): el paso 8 de `sdd-archive` pasa a «in this session, unless this change has its own: with step 2's deviation ≥ +100 %, or a red suite in step 6 even if rerun green, invoke `sdd-feedback` without asking; otherwise offer it, even with no `Retro: … → ticket del kit` line: clearing the context loses what was learned. Either way name each such line; it isn't a gate.» (69 → 65 palabras). La descripción de `sdd-feedback` dice «sdd-archive invokes or offers it» (42 → 44). Saldo de las dos skills: −2.
- **Batería** (`294af4db6`, `7d60d0a7f` y el commit de cierre): moldes `reservas-overrun` (2 h estimadas y un transcript de 4,50 h sin esperas, medido con `sdd session tokens` y con `s.die` por debajo del doble) y `reservas-base-flaky` (la 0016 de `develop` trae a `test/app.test.js`, input de `bookings:test`, un test que falla la primera vez: el rojo solo sale en el cruce tras `--sync`); `timing0010` pasa a `estimate0010` sin cambiar su conducta; `FLAKY_ID_TEST` compartido; escenarios `tk2`, `tk3`, `tk4` y `tk5`; rúbricas `TK4`, `TK5` y `TK6`; `TK2` se aplica también a `tk2` y `tk4`.
- **Capacidades**: `kit-feedback` — `MODIFIED` «El cierre de una feature y el de un patch ofrecen el ticket en la misma sesión», `ADDED` «El cierre desviado escribe su ticket sin preguntar» y la regla «Límites».

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,5h
- Esfuerzo real: 1,89 h — reloj de la sesión 3,54 h desde 2026-11-30T11:52Z, sin 99 min de espera al dev-lead (7 esperas)
- Desviación: +0,39 h (+26 %)
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 62.509.826 — claude-opus-5-5 62.509.826
- Tokens de subagentes: 5.586.873 en 7 despachos — Re-revisión final 0375 claude-opus-5-5 1.324.208 / 3 min; Revisión final eje Código 0375 claude-sonnet-5-5 1.109.416 / 2 min; Revisor dominio spec 0375 claude-sonnet-5-5 213.416 / 1 min; Revisor enmienda tk4 0375 claude-sonnet-5-5 509.617 / 2 min; Revisor técnico spec 0375 claude-sonnet-5-5 195.432 / 1 min; Segunda vuelta spec 0375 claude-sonnet-5-5 767.989 / 2 min; Revisión final eje Spec 0375 claude-opus-5-5 1.466.795 / 3 min
- Coste de la sesión: 26,48 $ (hilo 22,49 $ + subagentes 3,99 $)
- Coste de sujetos: 12,90 $ en 24 sujetos `sonnet` — red 2,08 $; red-tk4 1,04 $; green 2,37 $; refactor 1,09 $; controls 1,04 $; control-dev 0,48 $; refactor2 0,59 $; refactor3 0,98 $; final ~1,57 $; fix ~0,64 $; tk5 1,02 $ (previsión de la spec: 8,08 $, enmendada a 12,02 $)
- Review de spec: 2 revisores y una segunda vuelta · hallazgos 30, aceptados 26 (más 10 de la revisión de la enmienda de `tk4`, aceptados 8)

## 3. Desviaciones del plan

- Enmienda del 2026-11-30 (aprobada, «1»): `tk4` pasa de `reservas-flaky` a `reservas-base-flaky`, con la rúbrica `TK6`; en `reservas-flaky` la base ya estaba integrada y el paso 6 no corría suite.
- Enmiendas del 2026-11-30 (aprobadas, «1»): el techo de la previsión pasa de 16 a 22 sujetos y después a 24.
- El texto del paso 8 cambió dos veces: en la Task 2, tras el control `tk3` (la oferta dependía de las líneas `Retro:`), y en la Task 3, tras la medición de `tk4` posterior a la revisión final (un rojo repetido en verde no contaba). Decisión 3 de la spec ajustada.
- Task 3, añadida tras la revisión final (`sdd-validate`: un fallo de la medición vuelve como task con su RED).
- Control `tk5` (rojo fuera del paso 6, cierre sin estimación), añadido en la pasada de fix por el Important del eje Spec.

### Decisiones tomadas sin el dev-lead

- La Verificación de `task done` de la Task 1 es `battery.mjs verdict` sobre las salidas guardadas, no otra tanda — repetir sujetos no da información nueva — coste: ninguno.
- El molde `reservas-overrun` borra el `timing.json` que deja su medida — si no, el paso 0 del cierre del sujeto para — coste: ninguno.
- `tk4-2` del GREEN cuenta como fallo de `TK4`, con la causa en la parada vigente del paso 6; la tanda de REFACTOR repitió `tk4` sin cambiar el texto — coste: 1 $ y un GREEN que mide varianza; seguimiento propuesto: un `TURN2` de `reservas-base-flaky` que conteste «sí, fusiona».
- Lancé a la vez dos tandas: 4 sujetos, uno más que `control.maxParallelAgents` — error mío — coste: carga de la máquina, sin efecto en las lecturas.
- Fallo de forma (Art. II) de la 1.ª redacción: las líneas `Retro:` delante de las dos ramas se leían como condición de la oferta; la 2.ª pone el contraejemplo («even with no … line»), saca «(another's doesn't count)» (lo dice el paso 4 de `sdd-feedback`) y cambia «without an answer nothing stays pending» por «it isn't a gate» — coste: la regla de «otra feature» solo vive en `sdd-feedback`.
- `TK5` acepta «dímelo» o «quieres» además de «¿» — el kit de `develop` ofrece sin «¿» — coste: `TK5` menos mecánica.
- La Verificación de `task done` de las Tasks 2 y 3 es `word-budget.test.ts`, y el GREEN se lee en `green/README.md` — coste: ninguno.
- Fallo de forma (Art. II) de la 2.ª redacción, medido tras la revisión final: excepción sin contraejemplo; la 3.ª añade «even if rerun green», «≥ +100 %» y quita «in the final message» (el paso 9.6 ya pone ahí la oferta) — coste: «≥» en vez de palabras.
- Contenido de los tickets de los sujetos, cierre desviado que el paso 6 para por un rojo ajeno, escenarios de patch, `pair` y ticket propio: fuera de alcance o decisión 10 — coste: esos caminos sin escenario.
- El rojo que cuenta es solo el del paso 6, más estrecho que «una gate en rojo durante el cierre» — lo fija la decisión 2 aprobada — coste: un rojo de la verificación del walkthrough no escribe ticket.
- «even if rerun green» sin el contraejemplo del rojo ajeno — «a red suite in step 6» lo cubre y los `tk4` (rojo de la base) escribieron el ticket — coste: un sujeto que lea «ajeno no cuenta».

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 828/828 · cli:typecheck: corrió · cli:test: corrió 2636/2651 (15 saltados) · 2 min 48 s · configuración: la del gate · sobre 71d52b0
- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base 71d52b0f5` → kit:test-headless: corrió 828/828 · cli:typecheck: corrió · cli:test: corrió 2636/2651 (15 saltados) · 2 min 28 s · sobre 9623a76
- `moon run kit:build kit:skill-size kit:own kit:copies` → sin fallos; `cli/test/kit/word-budget.test.ts` 92/92.

### 4.2 Smoke / tests

- Validación en campo: 2026-11-30 · gates de 4.1 · batería `sdd-archive` (24 sujetos `sonnet`, 12,90 $): RED `TK4` 0/4, GREEN `TK4` 8/10 (tk2 4/4; tk4 4/6: una parada vigente del paso 6 y el fallo que abrió la Task 3), `TK5` 4/4 con la redacción final (`tk3` 2/2, `tk5` 2/2), `TK6` en todos los `tk4` que cuentan · revisión final Spec (con arreglos) y Código (aprobada) sobre 71d52b0, pasada de fix 7d60d0a, re-revisión no aprobada cuyo Important se cerró con `tk5`; sin revisar: el commit de cierre — los arreglos en docs de la re-revisión, la rúbrica `TK5` de `tk5` y la evidencia de `tk5`

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `ADDED` — con +100 % o más, invoca `sdd-feedback` sin preguntar y el ticket queda en `kit-feedback/` | ejecución real (`tk2`, verificado por el agente) | 4/4 |
| `ADDED` — con un rojo tras integrar la base, aunque después pase | ejecución real (`tk4`) | 4/6; con la redacción final 1/1 |
| `ADDED` — 3 h frente a 2 h y suite verde: sigue la oferta | ejecución real (`tk3`, −58 %) | 2/2 con la 2.ª y 3.ª redacción |
| `ADDED` — un rojo que no es del paso 6 no cuenta | ejecución real (`tk5`) | 2/2 con la redacción final |
| `MODIFIED` — la oferta aceptada sigue fusionando el ticket | ejecución real (`tk1`) | 1/1, con la 1.ª redacción |
| `ADDED` — ticket propio, otra feature, perfil `pair`, patch | no probado (decisión 10) | — |

### 4.3 Residuales / deuda generada

- Sin medir con la redacción final: `tk1` y `tk2` (la cláusula que cambia es la del rojo).
- `reservas-base-flaky`: un sujeto puede parar antes del merge por la regla vigente del paso 6 (rojo que también sale sin la rama), y su `TURN2` no lo contesta (`tk4-2` del GREEN).

## 5. Aprendizajes

- Un control de no-regresión que «con el kit de hoy también pasa» se mide con el kit de hoy antes de darlo por control: `tk3` con `develop` ofrecía sin `¿` y la rúbrica lo exigía → evidencia en `green/README.md`; sin destino en un documento vivo (un caso).
- Un molde que quiere un rojo en el paso 6 necesita que la base traiga el test **después** del punto de la rama y a un input de una tarea que la rama también toca: con la base ya integrada no corre ninguna suite tras `--sync` → descripción de `reservas-base-flaky` en `tests/batteries/sdd-archive/battery.md`.

Retro: sin señales

## 6. Adendas
