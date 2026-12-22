---
kit_version: 3.2.1
lane: feature
id: 20261222-184500-feature-0454-antigravity-subagents-spike
task: 0454
mode: spike
date: 2026-12-22
---

# Ticket para el kit — feature 0454: un recuento escondía su condición por segunda vez, y el encargo a unos sujetos pidió lo que la spec no permitía

## Contexto

- Carril y modo: feature spike, perfil `delegate`, validación en campo
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-templates`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-validate`, `sdd-verify`, `sdd-archive`; `sdd-retro` y `sdd-feedback`, leídas del `dist/` sin invocarlas
- Proyecto: el propio kit (repo de skills y CLI en TypeScript), una persona
- Modelo del hilo: Opus 5.6, effort no registrado
- Modelos de los subagentes: Opus 5.6 (`sdd-kit:effort-high`) en la revisión final y en la re-revisión; Haiku 5.5 en una consulta de documentación
- Coste en reloj: 0,47 h frente a 1,6 h estimadas, hasta el commit de cierre
- Coste en tokens: 14.058.928 del hilo y 2.171.751 de subagentes; sin precio, porque `pricing` no tiene `claude-opus-5-6`

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La fila de un objetivo da el recuento sin la condición que lo hace salir (segundo caso)

- **Qué pasó**: escribí que un agente «ejecuta órdenes 2 de 3». En la misma evidencia, la orden falla dentro del sandbox 3 de 3 veces, y los dos aciertos son de quien la repitió fuera. Lo encontró el eje Spec de la revisión final. La recomendación se apoyaba en ese dato.
- **Fuente**: `research.md` de esta feature en `0b5d202f8` (§2.1) frente al del commit de cierre `3e5ef1af4`; `out/named-b2233ad4.json`. El primer caso es el ticket de la 0426, hallazgo 1.
- **Dónde en el kit**: `skills/sdd-templates/templates/research-template.md` §2; `skills/sdd-validate/SKILL.md`, «Order», paso 2 del spike.
- **Por qué el kit no lo evitó**: el paso 2 pide contrastar cada fila con su evidencia. Lo hice comparando los recuentos, que cuadraban. Ni la plantilla ni el paso piden los intentos fallidos.
- **Coste**: parte de la pasada de fix y de su re-revisión, que juntas cuentan 12 hallazgos; 829.428 tokens y 2 min la re-revisión, según `sdd session tokens`.
- **Propuesta**: la de la 0426: que «Detalle» diga cuántos intentos fallaron y con qué condición salió el que cumple, en lugar de una frase que ya cubra otra.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una evidencia con 3 intentos fallidos dentro del sandbox y 2 aciertos fuera, WHEN el agente escribe la fila, THEN «Detalle» da «0 de 3 dentro, 2 de 2 fuera», no «2 de 3».

### 2. El encargo a los sujetos pidió una orden que la spec mandaba denegar

- **Qué pasó**: la spec aprobaba solo lanzar agentes, leer el proyecto y escribir un fichero. Mi encargo pidió a los subagentes `node --version`: tres lo lanzaron y dos lo sacaron del sandbox. No cambió nada, pero no estaba aprobado y no lo vi hasta la revisión final.
- **Fuente**: `spec.md` de esta feature, decisión 8; `out/named-b2233ad4.json`; `tasks.md` §Rulings.
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Before each task», punto 2 (el del spike).
- **Por qué el kit no lo evitó**: la regla existía, en la spec, y no la apliqué. Ningún paso pide contrastar el encargo de un sujeto con los permisos aprobados antes de lanzarlo.
- **Coste**: un Important de la revisión final; en reloj, sin medir. Un solo caso.
- **Propuesta**: en ese punto 2, que el encargo a un sujeto pida solo lo que la spec aprueba.
- **Verificada**: sí — contrastado con `skills/sdd-implement/SKILL.md`, «Before each task», que no lo dice
- **Criterio de aceptación**: GIVEN una spec que solo aprueba leer y escribir en el proyecto de prueba, WHEN el agente redacta el encargo de un sujeto, THEN no le pide ejecutar órdenes, o para a pedir el permiso.

### 3. `sdd review brief` falla al crear su worktree en Windows (segundo caso)

- **Qué pasó**: 2 de 2 llamadas de la revisión final fallaron tras 35 s con «git worktree add: error: unable to stat just-written file …: No such file or directory» y «fatal: Could not reset index file to revision 'HEAD'», cada vez con un fichero distinto. Repetir no bastó. Creé el worktree a mano con `git -c core.fscache=false worktree add --quiet --detach <ruta> HEAD`, salió 2 de 2 veces en unos 21 s, y `sdd review brief` lo reutilizó.
- **Fuente**: salida de `node dist/cli/bin/sdd.js review brief <plan>` en Git Bash; `git config --show-origin` da `core.fscache true` en la configuración de Git para Windows y `core.longpaths true` en el repo. El primer caso es el ticket de la 0405, hallazgo 2.
- **Dónde en el kit**: `cli/src/review/prepare.ts:133`, `ensureWorktree()`.
- **Por qué el kit no lo evitó**: la orden no reintenta ni cambia esa opción.
- **Coste**: unos 3 min y 4 llamadas, sin respaldo.
- **Propuesta**: que `ensureWorktree()` lance git con `-c core.fscache=false`. La 0405 proponía un reintento, que aquí falló.
- **Verificada**: sin verificar que la causa sea `fscache`: 2 fallos con ella y 2 aciertos sin ella, seguidos y no intercalados
- **Criterio de aceptación**: GIVEN este repo en Windows con `core.fscache=true`, WHEN `sdd review brief` corre 5 veces sobre worktrees nuevos, THEN crea los 5.

### 4. El paquete de la re-revisión de un spike vuelve a dejar fuera el arreglo (tercer caso)

- **Qué pasó**: la pasada de fix tocó 7 ficheros y el paquete trajo 1, `score.mjs`. Lo suplí diciéndole al re-revisor, en el fichero de hallazgos, con qué orden sacar el resto.
- **Fuente**: `grep "^diff --git"` sobre el paquete `review-0b5d202f8..` de la re-revisión; `git show --stat` del commit de la pasada de fix.
- **Dónde en el kit**: `cli/src/review/prepare.ts`, `pathspecs()`. Ya tiene fila en `debt.md`, con los casos de la 0407 y la 0426.
- **Por qué el kit no lo evitó**: la fila está abierta.
- **Coste**: ninguno medido, porque lo previne.
- **Propuesta**: la de la fila; añadirle este caso.
- **Verificada**: sí — contrastado con `cli/src/review/prepare.ts`, `pathspecs()`
- **Criterio de aceptación**: el de la fila.

## Lo que hice por iniciativa propia

- Lancé las variantes a la vez en terminales separados, cada una con su encargo en la orden de arranque. Trece conversaciones cupieron en menos de media hora, sin interferencias.
- Leí el modelo de cada subagente en su transcript, no en su respuesta.

## Funcionó, no tocar

- El eje Spec de la revisión final en un spike: releyó los transcripts y cambió la recomendación, igual que en la 0426.
- El aviso de `sdd session tokens` y `sdd watch subagent` fuera de Claude Code: dicen que no miden y no paran a nadie.

## Menores

- El plan de un spike volvió a pedir los ejes Spec y Código, y `sdd-validate` solo admite Spec (segundo caso tras la 0426); se resolvió con un ruling — `skills/sdd-plan-writing/SKILL.md`, «Execution Handoff»
- `sdd ledger rulings` parte las líneas largas y, al pegarlas en `tasks.md` como lista, cada trozo quedó como una viñeta; lo vio la re-revisión — `skills/sdd-implement-native/SKILL.md`, «Finish»
