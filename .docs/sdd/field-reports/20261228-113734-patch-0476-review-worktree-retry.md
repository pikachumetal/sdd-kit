---
kit_version: 3.3.0
lane: patch
id: 20261228-112118-patch-0476-review-worktree-retry
task: 0476
mode:
date: 2026-12-28
---

# Ticket para el kit — patch 0476: el gate de cierre salió rojo porque `dist/` no estaba reconstruido (cuarto caso)

## Contexto

- Carril y modo: patch de fallo
- Skills del kit usadas: `sdd-propose`, `sdd-implement`, `sdd-debugging`, `sdd-tdd`, `sdd-validate`, `sdd-archive`, `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 (un revisor)
- Coste en reloj: 0,16 h hasta los registros del cierre, frente a 0,5 h estimadas
- Coste en tokens: 2,18 $ hasta los registros del cierre (hilo 1,84 $, revisor 0,34 $)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Se edita `cli/src/` y nada recuerda `moon run kit:build` hasta que falla la suite (cuarto caso)

- **Qué pasó**: `moon run cli:typecheck cli:test --affected --base develop`, en Git Bash, salió con 1: `test/kit/dist.test.ts` › «dist/ is what the build outputs», «dist/ no es lo que sale del build: ejecuta moon…». Había editado `cli/src/review/prepare.ts` y `verbs.ts` sin reconstruir. Los tests del patch y `tsc` estaban en verde.
- **Fuente**: la salida de ese gate, 1 rojo y 3312 en verde en 1 min 21 s. Los otros tres casos: los tickets del patch 0393 y del patch 0442, y el de la feature 0461, en sus menores.
- **Dónde en el kit**: `skills/sdd-implement/references/patch-flow.md`, paso 4 («Check the project's build passes»); en este repo, `.docs/sdd/steering/operations.md` §Testing, «Gate de cierre» y «Verificación de una task», que no nombran `kit:build`
- **Por qué el kit no lo evitó**: `patch-flow.md` pide comprobar el build y no lo apliqué: leí «build» como `tsc`. La regla 1 de `CLAUDE.md` pide `kit:build` para las skills, no para `cli/src/`.
- **Coste**: una pasada roja del gate de 1 min 21 s y su repetición; en la 0461, 2 min 29 s
- **Propuesta**: que lo haga la herramienta y no una regla: `kit:build` como dependencia (`deps`) de `cli:test` en `cli/moon.yml`, así el gate reconstruye antes de comparar. Hay que decidir antes si se quiere, porque entonces `dist.test.ts` deja de avisar en el gate y un `dist/` sin commitear solo saldría en el pre-commit o en la CI.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un cambio en `cli/src/` sin reconstruir `dist/` · WHEN corre el gate de cierre · THEN `dist/` queda reconstruido antes de los tests y el gate no sale rojo por él

## Lo que hice por iniciativa propia

- Un filtro `smudge` de git que falla dentro del checkout reproduce un `git worktree add` roto sin simular git, con la carpeta retirada como en el caso real. Funcionó; sirve para otros verbos que crean worktrees.

## Funcionó, no tocar

- El revisor único del patch, con 0,34 $, cazó que `patch.md` callaba que en la 0454 repetir no bastó y dos huecos del delta de capacidad.

## Menores

- La segunda pasada del gate falló antes de los tests: moon calculaba la huella de `.temp/`, ignorada por git, mientras el revisor borraba allí su copia del repo («Failed to read path …\scratchpad\old\…», «The system cannot find the file specified»). Un solo caso; repetir bastó — `cli/moon.yml`, `testInputs: ['/**/*']`
- `cli:test` lanzado desde PowerShell salta un test de `test/tasks/rulings.test.ts` que desde Git Bash corre: los recuentos de dos pasadas no cuadran (15 y 16 saltados) — `cli/test/tasks/rulings.test.ts`
