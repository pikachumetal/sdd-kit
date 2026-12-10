---
kit_version: 3.0.6
lane: feature
id: 20261203-180857-feature-0391-task-done-word-balance
task: 0391
mode: full
date: 2026-12-03
---

# Ticket para el kit — feature 0391: `sdd task done` mide «Topes de palabras» sobre la rama

## Contexto

- Carril y modo: feature full, perfil `delegate`, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-rubber-duck, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (CLI en Node/TypeScript con Vitest, skills en Markdown, baterías headless), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: revisores de spec opus y sonnet (más una segunda ronda sonnet), ejes de la revisión final Spec opus y Código sonnet, re-revisión opus, sujeto del humo sonnet
- Coste en reloj: 1,44 h frente a 1,5 h estimadas (`walkthrough.md` §2, de `sdd session tokens`)
- Coste en tokens: hilo 51.923.082 y subagentes 3.529.634 en 6 despachos; 21,77 $ de sesión y 0,60 $ de un sujeto

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una expresión `file:` de batería que lee una previsión se probó solo con la forma del sumando, y el humo salió rojo sobre una previsión bien contada

- **Qué pasó**: la decisión 13 de la spec fijó CO2P-C en `/^[\|].*docs.plantillas.*[^0-9.]4[123]([^0-9]\|$)/`, y la probé con `node -e` solo contra filas inventadas con «42» suelto. El sujeto `co2p-1` escribió la fila con el total contado (`52 / 60 → 94 tras el cambio … 114`) y CO2P-C salió rojo: `co2p · 0/1 · umbral 1/1 · rojo · CO2P-C falla en co2p-1`. Fue un desvío de la spec, con parada del dev-lead («1»), enmienda de la decisión 13 (acepta también 93-95) y veredicto recalculado sobre la misma salida.
- **Fuente**: `tests/sdd-templates-0391-smoke.md`; `.docs/sdd/changes/20261203-164008-feature-0391-task-done-word-balance/spec.md`, «Enmiendas»; la salida del sujeto en `smoke/out/co2p-1/spec-new.md` de esa carpeta.
- **Dónde en el kit**: `skills/sdd-agent-writing/references/skill-testing.md` (cómo se escribe una fila de máquina de una batería). No hay un paso que pida probar una fila nueva contra las salidas guardadas del escenario.
- **Por qué el kit no lo evitó**: ninguna regla pide contrastar una expresión `file:` con las salidas de tandas anteriores del mismo escenario. Las de la feature 0387 ya tenían la forma del total.
- **Coste**: 0,60 $ de sujeto, una parada del dev-lead y una enmienda (`tests/sdd-templates-0391-smoke.md`).
- **Propuesta**: al cambiar o escribir una fila `file:` o `text:` de un escenario que ya tiene salidas guardadas en `.docs/sdd/changes/*/…/out/`, pasar la expresión por todas ellas y apuntar en la spec cuántas casan antes y después.
- **Verificada**: sí — contrastado con las salidas `co2p` de la feature 0387: dos filas con el total casan con la expresión enmendada y no con la original.
- **Criterio de aceptación**: GIVEN un escenario con salidas guardadas de tandas anteriores y una fila `file:` nueva WHEN el agente la escribe THEN la spec lleva el recuento de esas salidas que casan con la fila vieja y con la nueva, y una salida correcta que no case se ve antes de lanzar sujetos.

### 2. El comando del humo que deja el plan no lanza nada: `battery.mjs` pide las variables de una en una

- **Qué pasó**: el plan traía `SCENARIOS="co2p" N=1 node tests/headless/battery.mjs run tests/batteries/sdd-propose/battery.md`. Hicieron falta cinco lanzamientos:
  - `define BATTERY (nombre de la skill)`;
  - `Define SPEC_DIR`;
  - `define SUBJECT_CAP (previsión de la spec)`;
  - con `COST_CAP=0.54`, `techo de 0.54 $ alcanzado (0.00 $ gastados, 0 en curso a 0.54177 $)`: el techo se queda por debajo del precio de plan redondeado;
  - la pasada en seco que exige la marca `checked/<id>.txt`.

  Todo en PowerShell 7.
- **Fuente**: la cabecera de `tests/headless/battery.mjs` (líneas 5-10) y las salidas de esos lanzamientos en la sesión; el comando, en `plan.md` Task 2 «Verificación».
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md` («What a Step Contains», paso de verificación) y la plantilla del plan, que dejan escribir un comando de humo incompleto; y `tests/headless/campaign.mjs`, que corta en la primera variable que falta.
- **Por qué el kit no lo evitó**: `operations.md` las nombra repartidas en varias viñetas, y el plan copió solo `SCENARIOS` y `N`.
- **Coste**: ~10 min y cinco lanzamientos; sin respaldo en un commit.
- **Propuesta**:
  - `battery.mjs run` lista de una vez todas las variables que faltan;
  - `COST_CAP` se compara con el precio de plan redondeado a céntimos;
  - la verificación de un humo en el plan lleva el comando entero con sus variables.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un `battery.mjs run` sin `BATTERY`, `SPEC_DIR`, `KIT_DIR`, `RUNS_DIR`, `COST_CAP` ni `SUBJECT_CAP` WHEN se lanza THEN sale con un solo mensaje que las nombra todas; y con `COST_CAP=0.54` y un precio de plan de 0,54177 $ lanza el sujeto.

### 3. Con la máquina cargada, tres rojos que en solitario pasan

- **Qué pasó**:
  - Línea base: 3 timeouts de 5 s en `critical-path.test.ts > gitBase`; el fichero solo pasa 32/32 en 16,8 s.
  - Gate tras la revisión: `molds.test.ts > sdd-archive construye en seco el molde reservas-cap (c1)` dio `extract.mjs salió con 1`; solo pasa 2/2.
  - Primer intento del commit de cierre: el pre-commit bloqueó con `Commit bloqueado: fallan las comprobaciones del kit`, y al correrlas solas dieron `2843 passed | 15 skipped`.

  La CPU estaba al 90 % con 43 procesos `node` de otras sesiones, y un `git rev-parse` tardaba 480 ms.
- **Fuente**: ledger del plan (rulings de la Task 1 y `Final:`), `walkthrough.md` §3 y §4.1, y las salidas de `moon run` en la sesión.
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md` («A red suite») ya pide el contraste en solitario y frente a la base. Para el pre-commit no hay paso.
- **Por qué el kit no lo evitó**: la regla del contraste existe y la apliqué; lo que falta es que el pre-commit y el gate distingan un timeout por carga.
- **Coste**: ~10 min de contrastes y un commit repetido; sin respaldo.
- **Propuesta**: que el pre-commit, ante un rojo, relance solo los ficheros que fallaron antes de bloquear, y diga «pasa solo: carga» si pasan.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un test que da timeout con la CPU saturada y pasa solo WHEN corre el pre-commit THEN relanza ese fichero y no bloquea el commit, y nombra el test que pasó en la segunda vuelta.

## Lo que hice por iniciativa propia

- Los tests de `task done` corren en proceso (`process.chdir` y `run`), como `sddIn` de `rulings.test.ts`, con un repo compartido y una rama por caso: lanzar la CLI por caso llevaba el fichero a 46 s con la máquina cargada. Funcionó, y la re-revisión no puso pegas.
- Recalculé el veredicto del humo con `battery.mjs verdict` sobre la salida guardada tras la enmienda, en vez de lanzar otro sujeto: ahorró ~0,60 $.

## Funcionó, no tocar

- La parada de compactación de `sdd task done` pidió su ruling en la Task 2 y siguió en Native sin perder nada.
- El eje Código de la revisión final cazó un defecto real (`requireWordBudget` medía desde `process.cwd()`), que el eje Spec había descartado.
- `sdd merge --sync`, el gate sobre el merge y `sdd merge --push` fusionaron sin intervención.

## Menores

- La decisión 12 decía que la frase nueva tenía 19 palabras, contadas a mano, y eran 21: es justo el fallo que esta feature hace medir a la CLI — `skills/sdd-templates/templates/spec-template.md` («Topes de palabras»).
- En el cierre, un `.Replace()` global de PowerShell sobre `ROADMAP.md` marcó ✅ cinco filas ajenas; lo vi en el diff y lo deshice — no localizado.
- La fila de la feature estaba en «Next», no en «Now». `sdd roadmap check` lo detectó cuando le puse ✅ y la moví a «Now» — `skills/sdd-archive/references/records.md` (Roadmap).
- La firma que el plan daba para `requireWordBudget` no recibía la raíz del repo, y la revisión lo convirtió en un Important — `skills/sdd-plan-writing/SKILL.md` («Self-Review»).
