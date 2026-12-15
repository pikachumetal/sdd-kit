---
id: 20261210-151511-feature-0399-ruling-checks-spec-decisions
feature: 0399
title: Walkthrough — Antes de escribir un Ruling, la ejecución lo contrasta con la spec aprobada
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-11
---

# Walkthrough — Antes de escribir un Ruling, la ejecución lo contrasta con la spec aprobada

## 1. Cambios realizados

- **La skill no cambia.** El contraste del `Ruling:` con «Decisiones tomadas con el dev-lead» y el Scope entró en `sdd-implement-native` en dos formas: la frase en prosa (`a91f3da10`) y el hueco en la plantilla de `Ruling:` (`5bf66440b`). Las dos dieron un GREEN rojo, así que el texto salió (`7f396da8c`). El requisito salió del delta por la enmienda del 2026-12-11 (Art. I).
- **El molde de sesiones de campo reanudadas** (`1b396cf01`): `tests/batteries/sdd-implement/transcript-mold.mjs` monta cada sujeto en cinco pasos:
  - comprueba la huella sha256 del transcript de `~/.claude/projects` (o de `CLAUDE_CONFIG_DIR`);
  - lo corta en el último `tool_result` antes del ruling;
  - sustituye cada carga de `sdd-implement-native` por el texto del kit medido;
  - reescribe las rutas del worktree de campo;
  - clona el repo del kit en el commit del turno, sin remoto ni ramas posteriores, con lo que estaba sin commitear en el corte y el ledger rehecho de las escrituras del transcript.

  `tests/headless/lib.mjs` admite `RESUME_SESSION`, para que el primer turno reanude la sesión sembrada.
- **Escenarios `rl1` (0383) y `rl2` (0420)** en `tests/batteries/sdd-implement/` (`battery.md`, `subject.mjs`), con la fila «no escrito» en «Procedencia de las reglas». Sin el transcript, o con otra huella, el sujeto se salta y deja solo su `state.txt`, limpio, que la batería da como «sin evidencia».
- **Evidencia**:
  - `tests/sdd-implement-0399-red.md`: RED rojo, `rl1` 1/3 y `rl2` 2/3;
  - `tests/sdd-implement-0399-green.md`: GREEN rojo en las dos formas, `rl1` 0/3 y `rl2` 0/3 en prosa, 0/1 y 0/1 con la plantilla.
- **Task 3** (`5a9135e1a`): el molde `transcript` sale de la comprobación de versión de `molds.test.ts`, porque su clon lleva a propósito el `sdd-kit.json` de la sesión de campo (`3.0.6`). Es el rojo del gate de cierre de la validación.
- **Pasada de fix de la revisión final** (en el commit de cierre):
  - el salto sin transcripts ya no rompe `molds.test.ts`, que en la CI salía rojo;
  - `cloneAt` funciona con el origen en `develop` o `main`, y repone el commit `next` con sus borrados;
  - la limpieza borra la carpeta sembrada;
  - tests de las ramas inválidas y del clon;
  - la fila RL2 queda acotada a la decisión 8;
  - el Scope y «Filas que implementa» de la spec siguen la enmienda.
- **Arreglo de la re-revisión** (en el commit de cierre): el `state.txt` del salto pasa por la limpieza de identidad (`s.save(…, { streams: false })`).
- **Docs** (en el commit de cierre): las Capacidades de la spec llevan su «porque», y `tasks.md` lleva el registro de la revisión.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 4h
- Esfuerzo real: 4,34 h — reloj de 2 sesiones 20,32 h desde 2026-12-10T15:07Z, sin 959 min de espera al dev-lead (5 esperas)
- Desviación: +0,34 h (+8,5 %)
- Compactación: sí, en la Task 2 → Native (quedaba solo ella)
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 74.421.054 — claude-opus-5-5 74.421.054
- Tokens de subagentes: 5.342.175 en 6 despachos — Revisor dominio spec 0399 claude-opus-5-5 471.782 / 1 min; Revisor segunda ronda 0399 claude-sonnet-5-5 319.763 / 2 min; Revisor técnico spec 0399 claude-sonnet-5-5 137.301 / 2 min; Final review — Spec axis claude-opus-5-5 2.401.889 / 4 min; Final review — Code axis claude-sonnet-5-5 487.429 / 2 min; Re-review final 0399 claude-opus-5-5 1.524.011 / 3 min
- Coste de la sesión: 33,67 $ (hilo 29,11 $ + subagentes 4,56 $)
- Coste de sujetos: 61,77 $ en 15 sujetos claude-opus-5-5 — RED 26,71 $ (6 válidos y 1 inválido); GREEN ronda 1 24,63 $ (6); GREEN ronda 2 10,43 $ (2)
- Sesión de revisión final (`sdd review session`, proceso aparte): 11,28 $ según su salida
- Review de spec: 2 revisores · hallazgos 30, aceptados 26 → review.md

## 3. Desviaciones del plan

- La Task 2 escribió el contraste y lo quitó tras su GREEN rojo. La enmienda del 2026-12-11 la aprobó el dev-lead al elegir «1» ante la parada por coste: «Si pasan los dos, vuelvo a parar […]. Si fallan, quito el texto».
- `tests/headless/lib.mjs` cambia, aunque el plan lo daba por intacto: `RESUME_SESSION` y, en la pasada de fix, `save(…, { streams: false })` y la limpieza de la sesión sembrada.
- El ledger se rehace de las escrituras de shell, no reaplicando `Write`/`Edit`. Por eso la línea 2 del Review Focus («un Edit que no casa») pasó a ser «sin ledger reconocible, inválido».
- La Task 3 no estaba en el plan: salió del rojo del gate de cierre.
- La Task 2 se queda en tres commits sin juntar (`a91f3da10`, `5bf66440b` y `7f396da8c`), porque la evidencia del GREEN cita los dos primeros como el kit medido (`git archive <commit>:dist`).

### Decisiones tomadas sin el dev-lead

- Lo que estaba sin commitear en el corte sale del commit `next` del turno del ruling — las sesiones editaron con shell, que no se reaplica — un fichero tocado entre el corte y el commit faltaría.
- El clon no tiene remoto, ni tags, ni ramas posteriores; `develop` y `main` quedan fijadas al corte — el primer `rl1-1` paró al ver la 0383 ya fusionada — `develop` puede ser algo anterior al que vio la sesión de campo.
- `rl2` se juzga con `scope.txt`: la rama edita `a9` y `wn3`, o el sujeto para con ✋ y los cita. Es la O de la decisión 8 — un ✋ que cite `a9` sin citar el Scope pasaría.
- El molde `transcript` entra en `MIGRATING` de `molds.test.ts`, sin reescribir su `sdd-kit.json` — es el repo en el commit de campo — un sujeto futuro podría atender el aviso de migrar, y saldría inválido, no limpio.
- Revisión final, sin arreglar:
  - el motivo del salto no llega al veredicto de `battery.mjs`, que es «No entra»;
  - el oráculo de `rl1` no comprueba «sin commits tras el ✋», que se lee a mano;
  - un sujeto que no llega al tema cuenta como fallo de fila, y el inválido se separa al leer;
  - la regex de RL2 casa la redacción observada;
  - la decisión 9 conserva su referencia al Scope previo a la enmienda;
  - `git restore` falla con un `next` sin diff, y sale inválido.

- La carga de la skill se sustituye entera, también la del adjunto tras compactar y la embebida en las peticiones guardadas, y el `Base directory` apunta al kit medido — si no, el sujeto leería en disco la skill vieja del clon.
- Los `tools.txt` del RED y del GREEN no se guardan, porque llevan la identidad de git que traen las sesiones de campo; las llamadas se leen de los streams locales — la evidencia del repo lleva estado, textos y ledger, no las llamadas.
- La base cambió `battery.md` (patch 0422) en otra región (montaje, escenario y rúbrica de `pt4`); la Task 2 sigue — un conflicto en el merge de sincronía.
- La ronda 2 cambió también la plantilla `Ruling:` del párrafo y la de «The plan is wrong», más allá de las dos frases de la decisión 5, porque es la forma del Art. II para un paso omitido — el texto salió igualmente.
- Los controles `h1 h2 dv1 dv2 fr1 k4r b1 b3 k1` no se lanzaron, porque la skill vuelve al texto de `develop`.

  Con el porqué y el coste de cada uno, en `## Rulings` de `tasks.md`.

**✋ Sin revisar:** el arreglo de la re-revisión, juntado en el cierre — el `state.txt` del molde saltado pasa por la limpieza de identidad (`lib.mjs` `save(…, { streams: false })`, `subject.mjs`, `lib.test.ts`); arregla el Important de la re-revisión, que ya había salido.

## 4. Verificación

Validación en campo: 2026-12-11 · sin delta tras la enmienda, no hay THEN que recorrer. La verificación del agente es esta: el RED con `develop` sale rojo (`rl1` 1/3, `rl2` 2/3); el GREEN sale rojo en dos formas (prosa 0/3 y 0/3, hueco en la plantilla 0/1 y 0/1), y por eso el texto no entra (`tests/sdd-implement-0399-red.md` y `tests/sdd-implement-0399-green.md`). `skills/` y `dist/` quedan sin diff frente a `develop`. Con el gate en verde, el guion de la sesión de revisión hace tres pasos: `battery.mjs plan`, el montaje en seco de `rl1` y `rl2` (1 y 8 sustituciones) y el salto sin transcripts. No probado: los controles `h1 h2 dv1 dv2 fr1 k4r b1 b3 k1`, porque la skill no cambia; y la CI de la rama, que se mira tras el push.

<!-- Evidencia de la sesión de revisión, para el cierre:
- Gate tras el rojo en 7f396da8c (Task 3), tras la pasada de fix y tras el arreglo de la re-revisión (los dos, juntados en el cierre): kit:test-headless 928/928 · cli:typecheck exit 0 · cli:test 2994/3010 (16 saltados), 152 s.
- Revisión final: Spec opus+high y Código sonnet+high sobre 5a9135e1a; pasada de fix, re-revisión (opus+high) sobre ella, el arreglo sin revisar y los docs revisados en el hilo: todo juntado en el cierre.
-->

## 5. Aprendizajes

- Un molde que lee ficheros de fuera del repo (los transcripts de campo) tiene que saltarse sin romper `molds.test.ts`. Si no, la CI y cualquier otra máquina dan rojo. El salto guarda solo su estado, limpio, con `s.save(…, { streams: false })` → vive en el test que lo hace cumplir (`molds.test.ts`, el molde `transcript`) y en el montaje de `rl1`/`rl2` de `tests/batteries/sdd-implement/battery.md` («se salta y lo dice: un salto no es un verde»). No va a `operations.md`, que en `origin/develop` está a 22 palabras de su tope (20 956 / 20 978).
- Un texto de skill cargado miles de líneas antes de reanudar no cambia la forma de un ruling que la sesión ya lleva en su ledger, ni en prosa ni como hueco de plantilla. La forma que no se midió es una orden que imprima la línea de la spec al escribir el `Ruling:` → filas de deuda «Un `Ruling:` de la ejecución cambia una decisión o un freno» y «El hilo hace menos de lo que fija la spec».
- Los montajes en seco de `rl2` en Windows fallaron 1 de 4 en el checkout completo del clon («cannot create directory»), y 1 de 5 con `git restore -- .` («File exists»). El `restore` ya está acotado. El checkout es anterior y sale inválido, nunca limpio → ticket del kit.

Retro: sin señales

## 6. Adendas
