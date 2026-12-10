---
kit_version: 3.0.6
lane: feature
id: 20261210-102026-feature-0420-roadmap-rows-by-state
task: 0420
mode: full
date: 2026-12-10
---

# Ticket para el kit — feature 0420: cada fila del roadmap en la sección y el orden de su estado

## Contexto

- Carril y modo: feature full, perfil `delegate`, validación en campo, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate (sesión de revisión con `sdd review session`), sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (CLI en TypeScript, skills en Markdown, baterías headless), una persona
- Modelo del hilo: Opus 4.8 (spec, plan, Tasks 1-4, validación) → Opus 5.5 (Task 5, cierre, Task 6)
- Modelos de los subagentes: sonnet (review de spec, eje Código, re-revisiones), opus (eje Spec, re-revisión de la pasada de fix)
- Coste en reloj: 3,98 h frente a 3,5 h estimadas (+14 %), sin las Tasks 5 y 6 en la estimación
- Coste en tokens: hilo 83.591.035; subagentes 4.688.095 en 7 despachos; la sesión de revisión, 16,22 $ aparte

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La sesión de revisión dio por carga de la máquina un rojo determinista de la rama

- **Qué pasó**: el gate de cierre de la sesión de revisión (`moon run kit:test-headless cli:typecheck cli:test --affected --base develop`, sobre 5f3e4a065) dio 1 rojo en `kit:test-headless` y lo clasificó «flaky, carga de máquina: cada uno pasa aislado». Era `molds.test.ts` «el molde salas3-current de sdd-upgrade (r1) no queda por debajo de la última migración», que falla siempre desde que la rama añade la migración `v3.1.0`: lo destapó la suite tras el merge de sincronización del cierre. Hizo falta una Task 6 en el cierre (molde a la versión del kit), su re-revisión y otra pasada de suite.
- **Fuente**: informe de la sesión de revisión (`.temp/sdd/watch/20261209-190031-268084.log`, «Gate (paso 1)… 1 fallo flaky… son carga de máquina»); reproducido en un worktree detached en 5f3e4a065 con `SDD_KIT_HEADLESS=1 pnpm --dir cli exec vitest run test/kit/headless/molds.test.ts -t "salas3-current"` en Git Bash → `expected '3.0.6' to be '3.1.0'`, `1 failed`.
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md` «Running a gate» (lo que hace la revisión al ver un rojo) y `skills/sdd-validate/SKILL.md` paso 1; el contraste que lo habría cazado está en `skills/sdd-archive/references/merge-recipe.md` «A red suite» (correr el fichero en la rama y en un worktree detached de la base), pero solo en el cierre.
- **Por qué el kit no lo evitó**: el gate de `sdd-validate` deja clasificar un rojo como de entorno con «pasa aislado»; no exige el contraste con la base antes de llamarlo flaky. Aquí el relanzado aislado no fue de ese test (o se leyó mal): no hay salida que lo muestre en verde.
- **Coste**: Task 6 y una pasada extra de `kit:test-headless` + `cli:test-slow` (~25 min de reloj, commits 530c055df, a546a187b, ac4ef6426); el rojo llegó a un paso de fusionar.
- **Propuesta**: en el paso 1 de `sdd-validate`, un rojo solo se apunta como «carga» o «flaky» con la salida en verde de ese mismo test (nombre completo) relanzado solo en la rama; si no, contraste con la base como «A red suite» de `sdd-archive`, y si falla en la rama y no en la base, es de la rama y vuelve a `sdd-implement`.
- **Verificada**: sí — reproducido con el comando de «Fuente» en Git Bash sobre 5f3e4a065.
- **Criterio de aceptación**: GIVEN una rama cuya suite de cierre da un rojo determinista en un test que la rama hace fallar, WHEN la revisión corre el paso 1 en una máquina cargada, THEN el registro del gate no lo da por carga sin la salida verde de ese test aislado, y el rojo vuelve a `sdd-implement` antes de la revisión final.

### 2. Dejé fuera dos filas del Scope aprobado como «ruling» y el plan las marcaba ✓

- **Qué pasó**: el Scope aprobado metía revisar el escenario `a9` de la batería de `sdd-archive` y la decisión 12 metía `wn3` de `sdd-roadmap` con un fixture nuevo. La Task 4 las listaba en «Tests RED» pero no en «Ficheros»; las salté con una ruling (R6: «validación en campo, no son ficheros de la task»). El self-review del plan las marcaba ✓. La revisión final lo reclasificó como desvío, el dev-lead tuvo que parar y elegir, y la Task 5 lo hizo; su re-revisión cazó un Important (el helper del molde de `a9` lo compartían tres escenarios de release y uno habría fallado siempre).
- **Fuente**: `tasks.md` y `walkthrough.md` de la feature (§3, R6 y «Desviación al dev-lead (cerrada)»); `plan.md` §4 (líneas de `a9` y `wn3` con ✓); commits 3e634d9d5 y 41b8b71f7.
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md` «Deviations and rulings» (un ítem del Scope que no se hace es desvío salvo «si el RED lo exhibe»); `skills/sdd-plan-writing/SKILL.md` «Self-Review» punto 1 (cobertura).
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué: leí «validación en campo» como permiso para no editar en rama lo que el Scope nombraba. El self-review del plan no cruza que el fichero que cubre una cláusula esté en los «Ficheros» de alguna task.
- **Coste**: una parada del dev-lead, la Task 5 (~25 min) y su re-revisión (1,8 M tokens de sonnet).
- **Propuesta**: en el self-review de `sdd-plan-writing`, una cláusula marcada ✓ cita la task y un fichero de sus «Ficheros»; y en «Deviations and rulings» de `sdd-implement`, una línea: «validación en campo» no saca del Scope la edición en rama de una batería o un molde: solo la campaña de sujetos.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un Scope que mete editar un escenario de batería y un plan cuya task lo nombra en «Tests RED» pero no en «Ficheros», WHEN se escribe el self-review, THEN la cláusula no sale ✓ hasta que un fichero de la batería entra en «Ficheros»; y WHEN el hilo ejecuta con `validation.mode: field`, THEN edita el escenario y solo deja la medida A/B al campo.

## Lo que hice por iniciativa propia

- Pedí la comprobación de cada arreglo de una re-revisión al mismo revisor con `SendMessage` en vez de despachar otro: dos comprobaciones de ~8 s y ~45 s, con el contexto ya cargado.
- Pegué en `tasks.md` todas las líneas `Ruling` del ledger con un script, porque `sdd ledger rulings` no sacaba las `Ruling R<n>:` (ver «Menores»).

## Funcionó, no tocar

- La sesión de revisión nueva (`sdd review session`) cazó un Important real (`sort` perdía en silencio una fila movida a un Later vacío al final del fichero) que la suite no tenía, y lo arregló RED→GREEN con su re-revisión.
- En el cierre, `sdd roadmap sort` llevó la fila de la propia feature, `✅` en Next, a Now: el caso de campo que motivó la feature, resuelto por la herramienta nueva.
- `sdd merge --sync` integró la base sin conflictos y `sdd merge --push` fusionó y publicó a la primera.

## Menores

- `sdd ledger rulings <plan>` solo sacó 6 de las 15 líneas `Ruling` del ledger: omite las de la forma `Task N: Ruling R<n>: …`; «Finish» de `sdd-implement-native` dice que pegar su salida basta — `cli/src` del verbo `ledger rulings`, no localizado el fichero.
- Cambiar un helper de molde que comparten varios escenarios (`onlyRow0010`) dejó un escenario de release que fallaría siempre, y la suite siguió en verde: nada monta los moldes de las baterías ni prueba las regex de su rúbrica en el gate — `tests/batteries/*/subject.mjs`, sin regla en el kit.
- El patch 0412 llegó con la base en mitad del cierre y movió «Camino crítico» al paso 2 de `sdd-archive`, antes del commit de cierre que ya estaba hecho: corrió después y el borrado de tests fue en su propio commit — `skills/sdd-archive/SKILL.md` paso 2.
- El hook de Bash bloqueó escribir un fichero con `node -e` y un script con escapes; lo hice con Edit — no localizado (hook del entorno).
