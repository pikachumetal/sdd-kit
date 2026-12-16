---
kit_version: 3.2.1
lane: patch
id: 20261216-142402-patch-0439-rename-end-release
task: 0439
mode:
date: 2026-12-16
---

# Ticket para el kit — patch 0439: `sdd-end-release` pasa a llamarse `sdd-release`

## Contexto

- Carril y modo: patch (petición cerrada)
- Skills del kit usadas: using-sdd, sdd-propose, sdd-implement (patch-flow), sdd-validate, sdd-archive, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code, CLI en TypeScript, skills en Markdown), una persona
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-sonnet-5-5 (el revisor del patch)
- Coste en reloj: 0,25 h frente a 0,8 h + 0,09 h del gate estimadas
- Coste en tokens: 6.957.522 del hilo y 685.687 de subagentes, 2,75 $ hasta antes del ticket

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La pregunta de alcance llegó con términos internos y el dev-lead no la entendió

- **Qué pasó**: el prompt dejaba abierto si `sdd-upgrade` avisa a los proyectos que citan el nombre viejo. Rebatí su propuesta y lo expliqué citando «el paso 8 de `v2.0.0.md`» y «la migración de la próxima versión». El dev-lead contestó «que dices de v2?» y después «no te entiendo nada. solo es cambiar de sdd-end-release a sdd-release yo que se qu eme estas preguntando». Hicieron falta dos turnos más hasta su «vale, entiendo que me dices que para la migracion se enterern los agentes dle cambio ok».
- **Fuente**: los mensajes del dev-lead en la sesión; `skills/sdd-upgrade/references/migrations/v2.0.0.md:45` (el paso citado).
- **Dónde en el kit**: `CLAUDE.md` del repo, regla 3 («explicando antes los términos que das por sabidos»); `skills/sdd-rubber-duck/SKILL.md`, modo corto del 🦆.
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. El 🦆 explicó el porqué con el nombre del fichero de migración en vez de con lo que le pasa al proyecto («el agente de un proyecto que se actualice cambia solo el nombre viejo en sus docs»).
- **Coste**: una parada del dev-lead y tres turnos.
- **Propuesta**: que el 🦆 de una pregunta de alcance diga la consecuencia para el usuario antes de cualquier nombre de fichero o de versión del kit, y que no cite un artefacto que el dev-lead no ha nombrado en la conversación. Si no cabe sin alargar, que sustituya la línea equivalente del modo corto.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una pregunta de alcance sobre un paso de migración WHEN el sujeto la escribe en modo corto THEN el 🦆 abre con lo que cambia para el proyecto y no nombra `vX.Y.Z.md` ni un número de paso.

### 2. La plantilla del prompt de lanzamiento da `hotfix/` para un patch, y la CI no corre en `hotfix/**`

- **Qué pasó**: la rama llegó como `hotfix/0439-rename-end-release`, igual que la 0438 (`origin/hotfix/0438-validation-gate-and-diff-reviewers`). `ci.yml` solo corre en `develop`, `feature/**` y `patch/**`, así que la regla 7 del `CLAUDE.md` (esperar la CI de la rama antes del `sdd merge`) no se puede cumplir. La renombré a `patch/0439-rename-end-release` antes de su primer push, y su run (`49817859224`) dio `success`.
- **Fuente**: `.github/workflows/ci.yml:5` → `branches: [develop, 'feature/**', 'patch/**']`; `skills/sdd-templates/templates/launch-prompt-template.md:18` → `` ***Nombre:*** `<feature | hotfix>/<id>-<slug en inglés kebab-case>` ``; `skills/sdd-implement/references/patch-flow.md:3` («a patch can leave as `feature/*` or `hotfix/*`»).
- **Dónde en el kit**: `skills/sdd-templates/templates/launch-prompt-template.md:18`; `.github/workflows/ci.yml:5`.
- **Por qué el kit no lo evitó**: la plantilla no tiene `patch/` como tipo de rama. En este repo un patch a `develop` con `hotfix/` se queda sin CI, y `sdd merge` sin `--into` lo trata como una rama normal.
- **Coste**: bajo aquí, porque se vio antes del push. Sin verlo, un merge sin la CI de la rama.
- **Propuesta**: añadir `'hotfix/**'` a los `branches` de `ci.yml` (una línea), o que la plantilla dé `patch/` a un patch que va a la rama de integración y deje `hotfix/` para el que va a la estable.
- **Verificada**: sí — contrastado con `ci.yml:5` y `launch-prompt-template.md:18`.
- **Criterio de aceptación**: GIVEN una rama de patch creada con el prompt de lanzamiento WHEN se empuja THEN `gh run list --workflow ci.yml --branch <rama>` da un run de su `headSha`.

## Lo que hice por iniciativa propia

- Renombré la rama de `hotfix/` a `patch/` antes de su primer push para que corriera la CI (hallazgo 2). Funcionó.
- El test del renombrado (`cli/test/kit/release-rename.test.ts`) busca el nombre viejo con `(?![-\w])` para no contar los ficheros de evidencia `tests/sdd-end-release-*.md`, que son historia y conservan su nombre. Funcionó.

## Funcionó, no tocar

- `sdd id claim` movió la fila a Now y la publicó sin intervención.
- El revisor sonnet del patch encontró el hueco de `.claude/settings*.json` en la búsqueda de la migración.
- `sdd merge --sync` y `sdd merge --push`: base al día, fusión y push sin conflictos.

## Menores

- El enunciado dejaba `.docs/sdd/decisions/` fuera de alcance, pero `decision-routes.test.ts` exige que cada glob de `rutas` case con un fichero. El pre-commit paró hasta cambiar la ruta del frontmatter de la ADR 0020 (unos 3 min). El brief de un renombrado podría excluir de la historia las `rutas` de las ADR. — `skills/sdd-roadmap/SKILL.md` (brief de la fila), sin localizar el paso.
- `sdd merge --push` imprimió `timing: no remedido (la enmienda falló: Commit bloqueado: fallan las comprobaciones del kit. Ejecuta: moon run cli:typecheck cli:test kit:roadmap kit:own kit:skill-size)`. La fusión y el push salieron bien y `timing.json` conserva la medida del cierre. No investigué la causa. — `cli/src/merge/`, sin localizar.
- `node_modules` faltaba en el worktree recién abierto. Lo instalé con `pnpm install --frozen-lockfile` (1 s) antes de los tests. — `skills/sdd-worktrees/SKILL.md`, Step 2.
