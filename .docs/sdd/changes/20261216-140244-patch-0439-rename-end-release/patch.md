---
id: 20261216-140244-patch-0439-rename-end-release
task: 0439
title: Patch — sdd-end-release pasa a llamarse sdd-release
type: patch
solution: dev-lead
status: done
created: 2026-12-16
branch: patch/0439-rename-end-release
commit: 09b0fa565
---

# Patch 0439 — `sdd-end-release` pasa a llamarse `sdd-release`

Validación: dev-lead — en campo (`validation.mode: field`): el uso real del nombre nuevo en los proyectos, a través de los tickets de `sdd-feedback`.

## Capacidades

- Ninguna, porque el patch solo cambia el nombre de la skill en el texto de `project-retro`, `release-flow`, `roadmap` y `routing`, sin cambiar ningún requisito (como el patch 0083 con los slugs `task-flow` y `task-ids`)

## 1. Síntoma

Dev-lead, 2026-12-16: «tenemos end-release que queda con la nomenclatura antigua de end-* me gustaria que se llame de otra forma release a secas». El prefijo `end-` es un resto de la pareja `sdd-start-task`/`sdd-end-task` que quitó la 0064; el resto de verbos del kit va sin él.

## 2. Solución fijada

`sdd-end-release` pasa a `sdd-release`, sin alias (dev-lead, 2026-12-16; aceptó `sdd-release` al pedir el prompt). Lo que da por existente, comprobado: `skills/sdd-end-release/` con `SKILL.md` y `references/{release-notes,versionado}.md`, y 67 ficheros que la nombran fuera de la historia (`git grep -l sdd-end-release`, sin `CHANGELOG.md`, `changes/`, `field-reports/`, `decisions/` ni `releases/`). `cli/src/` no la nombra.

## 3. Fix

- **Fichero(s)**: `git mv skills/sdd-end-release skills/sdd-release`; el nombre en `skills/` (`add-to-changelog`, `sdd-archive`, `sdd-propose/references/nombrado.md`, `sdd-retro`, `sdd-roadmap`, `sdd-templates` y tres plantillas, `using-sdd`), `.docs/sdd/capabilities/` (4), `.docs/sdd/steering/{architecture,operations}.md`, `.docs/workflow/` (3), `PRODUCT.md`, `README.md`, `upstream.json`, `tests/batteries/` (3), `cli/test/kit/{headless/battery,skills-3x-paths,word-budget}.test.ts`, la descripción de `.claude-plugin/plugin.json` (`end-release` → `release`); nuevos `skills/sdd-upgrade/references/migrations/v3.3.0.md` y `cli/test/kit/release-rename.test.ts`; `dist/` reconstruido.
- **Cambio**: la skill, su `name` y todas sus menciones vivas pasan a `sdd-release`; la migración v3.3.0 sustituye el nombre en los docs vivos y las skills propias de cada proyecto al actualizarse, como el paso 8 de la v2.0.0 hizo con `sdd-start-task`/`sdd-end-task`.
- **Decisiones**:
  - el nombre es `sdd-release`, sin alias — dev-lead
  - `upstream.json` la renombra: está en la lista `own`, rutas del kit, no de una fuente — sin el dev-lead (no cambia lo que ve el usuario)
  - la migración de los proyectos lleva un paso que sustituye el nombre, en vez de solo una línea en las release notes — dev-lead («vale, entiendo que me dices que para la migracion se enterern los agentes dle cambio ok»)
  - la migración se llama `v3.3.0.md`: la versión la confirma el corte, que renombra el fichero y su marcador si sale otra — sin el dev-lead (no cambia lo que ve el usuario)
  - la evidencia de `tests/*.md` (fuera de `tests/batteries/`) es historia y conserva el nombre, como dejó la 0064 y dice el patch 0083 §2; también la fila 0439 de `ROADMAP.md`, que enuncia el cambio, y `estimation-log.md`, que nombra carpetas — sin el dev-lead (no cambia lo que ve el usuario)
  - de `.docs/sdd/decisions/` solo cambia la ruta `skills/sdd-end-release/**` del frontmatter de la ADR 0020, por la nueva: es el enrutado con que `sdd decisions` la encuentra y `decision-routes.test.ts` exige que case con un fichero; su texto no se toca — sin el dev-lead (no cambia lo que ve el usuario)
  - la rama pasa de `hotfix/` a `patch/` para que `ci.yml` corra en ella (regla 7 del `CLAUDE.md`) — sin el dev-lead (método)

## 4. Verificación

- Fila propuesta: ninguna: `release-rename.test.ts` es de `cli:test` (unitario), fuera del alcance de `kit:critical-path`, que cubre `cli:test-slow`
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

RED: `npx vitest run test/kit/release-rename.test.ts` desde `cli/` antes del cambio → 3 failed (3): la skill vieja existe, los ficheros vivos la nombran y no hay migración v3.3.0. Copia del RED fuera del repo, en el scratchpad de la sesión.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `npx vitest run test/kit/release-rename.test.ts test/kit/word-budget.test.ts test/kit/skills-3x-paths.test.ts test/kit/migration-v3-2-0.test.ts test/kit/workflow-docs.test.ts` | ✅ 5 ficheros, 117/117 |
| 2 | `moon run kit:build` deja `dist/skills/sdd-release/SKILL.md` y no `dist/skills/sdd-end-release/` | ✅ |
| 3 | `moon run kit:own kit:copies kit:skill-size` | ✅ 3 tareas, «Copias al día: 32 ficheros» |
| 4 | `git grep -P "sdd-end-release(?![-\w])"` fuera de la historia | ✅ solo la fila 0439, la migración v3.3.0, el test del renombrado y la evidencia de `tests/*.md` |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 948/948 · cli:typecheck: corrió · cli:test: corrió 3060/3075 (15 skipped). Total: 242 s.

Validación en campo: 2026-12-16 · `release-rename.test.ts` 3/3 · gate 948/948 y 3060/3075 · `kit:build` deja `dist/skills/sdd-release/` · `kit:own`, `kit:copies` y `kit:skill-size` en verde · `git grep` del criterio limpio fuera de la historia. No probado: la migración v3.3.0 sobre un proyecto real (document-manager), que la prueba su próxima actualización al kit.

Revisor (sonnet, effort medium), dos menores:

- La búsqueda de la migración no cubría `.claude/settings*.json`, donde un permiso `Skill(sdd-kit:sdd-end-release)` fallaría en silencio — arreglado: entra `":(glob).claude/settings*.json"` en el paso 1.
- El test de la migración solo mira el texto, no corre su `git grep` — rechazado: es el mismo nivel que el test de la v3.2.0, y la búsqueda es un `git grep` sin lógica del kit.

## 5. Tiempo (ligero)

- Estimación: 0,8 h + 0,09 h del gate de cierre (329 s, patch 0430)
- Inicio: 2026-12-16T14:02Z
- Esfuerzo real: 0,25 h — reloj de la sesión 0,25 h desde 2026-12-16T14:02Z, sin 0 min de espera al dev-lead (0 esperas)
- Coste de sujetos: no aplica
