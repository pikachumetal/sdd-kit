---
kit_version: 3.0.6
lane: feature
id: 20261202-105633-feature-0792-relink-table-keeps-format
task: 0792
mode: full
date: 2026-12-02
---

# Ticket para el kit — feature 0792: el cierre con un ledger que `ledger rulings` no lee y un merge sin `--push`

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing,
  sdd-implement, sdd-implement-native, sdd-tdd, sdd-verify, sdd-validate, sdd-archive, sdd-retro, sdd-roadmap,
  sdd-feedback
- Proyecto: aplicación web (backend .NET, frontend React, editor de documentos embebido), monorepo con moon, varias
  sesiones de agente en paralelo sobre worktrees
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-opus-5-5 y claude-sonnet-5-5 (revisión de la spec, revisión final y re-revisión)
- Coste en reloj: 16,47 h frente a 14 h estimadas (+18 %)
- Coste en tokens: 291.225.844 del hilo y 28.539.558 de subagentes en 8 despachos; 103,47 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd ledger rulings` no lee los rulings del ledger de Native

- **Qué pasó**: el paso 2 de `sdd-archive` saca las decisiones tomadas sin el dev-lead de `sdd ledger rulings <plan>`. Con
  la carpeta del plan responde `no such plan file: .temp/sdd/plan`; con el fichero, `Sin rulings`, y el ledger tiene 30
  líneas con `Ruling:`, todas con prefijo de fase (`Setup: Ruling: …`, `Task 2: Ruling: …`, `Final: Ruling: …`,
  `Validación: Ruling: …`). Las decisiones se copiaron a mano del ledger.
- **Fuente**: `node "<plugin>/cli/bin/sdd.js" ledger rulings .temp/sdd/plan/progress.md` en PowerShell → `Sin rulings`;
  `node "<plugin>/cli/bin/sdd.js" ledger rulings .temp/sdd/plan` → `no such plan file: .temp/sdd/plan`;
  `Select-String -Path .temp/sdd/plan/progress.md -Pattern "Ruling:"` → 30 coincidencias
- **Dónde en el kit**: `cli` (orden `ledger rulings`) y `skills/sdd-archive/SKILL.md` paso 2; el formato de las líneas lo
  fija `sdd-implement-native`
- **Por qué el kit no lo evitó**: el formato que escribe Native y el que lee la orden no casan, y ninguna comprobación los
  cruza
- **Coste**: ~10 min de copiar y adjudicar a mano; riesgo de un walkthrough con «Decisiones tomadas sin el dev-lead»
  vacío si se cree la salida
- **Propuesta**: que `ledger rulings` reconozca `<fase>: Ruling:` (o que Native escriba lo que la orden lee) y acepte la
  carpeta del plan además del fichero
- **Verificada**: sí — reproducido con las dos órdenes de «Fuente» en PowerShell
- **Criterio de aceptación**: GIVEN un `progress.md` con la línea `Task 2: Ruling: x — y — z` WHEN se corre
  `sdd ledger rulings <plan>` THEN la salida lista `x — y — z` con su fase, y no `Sin rulings`

### 2. El merge se lanzó sin `--push` con `merge.push: true`

- **Qué pasó**: en el paso 7 corrí `sdd merge --project-root … --verified-at <sha>`. Fusionó en local y no publicó:
  `dev` quedó `[ahead 21]` de su remoto. Al leer la receta («Pushing», regla 3: `merge.push: true` en `delegate` →
  `--push` sin preguntar) lo relancé con `--push`, que publicó.
- **Fuente**: `.docs/sdd/sdd-kit.json` → `"push": true`; `git status -sb` en el checkout de destino → `## dev...origin/dev
  [ahead 21]`; segunda salida de `sdd merge` → `publicado en origin`
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 7 y `skills/sdd-archive/references/merge-recipe.md`, «Pushing»
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué; el paso 7 remite a la receta sin nombrar `--push`, y
  el script lee `merge` de `sdd-kit.json` para `noFf` pero no para `push`
- **Coste**: ~3 min y una segunda ejecución de `sdd merge`
- **Propuesta**: que `sdd merge` publique por sí mismo con `merge.push: true` y perfil `delegate` o `unattended`, o que
  avise `push: no hecho: falta --push y merge.push lo autoriza` en lugar de callar
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN `merge.push: true` y perfil `delegate` WHEN se corre `sdd merge` sin `--push` THEN
  publica el destino, o su salida dice que no lo publicó y por qué

### 3. «No se repite» pide que la línea de error sea un plazo, y aquí lo era solo por el código

- **Qué pasó**: en la gate del paso 6 cayó un unitario que la rama no toca con una línea de aserción (`Expected: "…
  m***@…"`, `Actual: "***"`), no de plazo. Leyendo el código, ese `***` es lo que devuelve la función al saltar el plazo
  de 100 ms de su regex. Pasado solo, verde en la rama y en la base. La receta dice que, si la línea no es un plazo, se
  pase la tarea entera en los dos lados; no lo hice: lo di por plazo por el código y le pedí al dev-lead que decidiera
  (la regla del proyecto dice que un rojo no se fusiona), y dijo «merge».
- **Fuente**: salida guardada de `moon run backend:test`; `dotnet test … --filter …` en la rama y en un worktree
  desacoplado de la base → `Passed: 12` en los dos
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md`, «A red suite», «No se repite»
- **Por qué el kit no lo evitó**: la regla no prevé un plazo que se manifiesta como aserción; me salté su paso de pasar la
  tarea entera
- **Coste**: ~10 min de contraste y una pregunta al dev-lead
- **Propuesta**: aceptar como plazo una aserción cuyo valor obtenido es el que el código devuelve en su rama de plazo,
  citando esa línea del código, o decir que en ese caso se pasa la tarea entera
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un rojo cuya línea guardada es una aserción y cuyo valor sale del `catch` de un plazo
  WHEN se sigue «No se repite» THEN la receta dice sin ambigüedad si basta la cita del código o hay que pasar la tarea
  entera en los dos lados

### 4. El paso 5 pide juntar el cierre desde la última task, y el rango tiene merges de la base

- **Qué pasó**: entre la última task y el cierre la rama integró la base tres veces (antes de la gate de validación y
  durante la pasada de arreglos). Juntar ese rango en un commit rompe esos merges; dejé el commit de cierre aparte, sin
  juntar, y lo dije en su mensaje.
- **Fuente**: `git log --first-parent <última task>..HEAD` → tres commits `Merge remote-tracking branch
  'origin/dev'`
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 5 y paso 6 («a merge inside the squashed range breaks the
  history»)
- **Por qué el kit no lo evitó**: el paso 6 avisa del merge de sincronización, pero no de los que `sdd-validate` y la
  pasada de arreglos ya dejaron dentro del rango
- **Coste**: ~2 min y una decisión sin respaldo del kit
- **Propuesta**: que el paso 5 diga qué hacer con merges de la base dentro del rango (no juntar, o juntar solo desde el
  último merge)
- **Verificada**: sí — contrastado con `skills/sdd-archive/SKILL.md` paso 5
- **Criterio de aceptación**: GIVEN una rama con un merge de la base después de su última task WHEN el cierre llega al
  paso 5 THEN el paso dice qué juntar y qué no

## Lo que hice por iniciativa propia

- Metí la fila de deuda del test intermitente con `--amend` en el merge de sincronización, para que siguiera siendo el
  último commit de la rama, como pide la receta: funcionó, y `--verified-at` llevó ese sha.

## Funcionó, no tocar

- `sdd merge --sync` juntó los registros por id y dejó un solo conflicto de capacidad en que los dos lados solo añadían;
  la receta lo deja resolver al agente, y `capability check` validó el resultado.
- `capability merge` fundió seis `ADDED` y cinco `MODIFIED` sin tocar nada a mano.

## Menores

- La línea `Compactación:` de la plantilla del walkthrough sale de un `Ruling: compactación` del ledger; la compactación
  de esta sesión llegó en el cierre, sin esa línea, y la escribí a mano — `skills/sdd-templates/templates/walkthrough-template.md`
- La salida `push: también publica 21 commits de 'dev' que no son de <rama>` listó los 21 commits de la propia rama —
  `cli` (`sdd merge`)
