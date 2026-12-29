---
kit_version: 3.3.1
lane: feature
id: 20261229-130721-feature-0483-detector-scans-painted-page
task: 0483
mode: full
date: 2026-12-29
---

# Ticket para el kit — feature 0483: la evidencia dio por buenos sujetos que no cumplían la spec, y la limpieza dejó pasar el usuario de la máquina

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 (revisión de la spec y eje Código) y Opus 5.6 (eje Spec y re-revisión)
- Coste en reloj: 0,85 h frente a 0,7 h estimadas de implementación; el real cuenta también la spec y el plan
- Coste en tokens: 27,3 M en el hilo y 6,0 M en subagentes; 19,40 $ de sesión y 6,82 $ en 23 sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El hilo puntuó como 4/4 un GREEN que cumplía 2 de 4

- **Qué pasó**: la spec pedía que el sujeto pasara solo con «un puerto que el script elige libre». `list-1` y `dialog-2` fijaban el 9333. El hilo miró la salida del detector, no el puerto, escribió 2/2 y 2/2 y commiteó la task. Lo vio el eje Spec de la revisión final.
- **Fuente**: `green/out/list-1.tools.txt` y `green/out/dialog-2.tools.txt` de la carpeta de la feature; `tests/frontend-verification-green.md`, «Tras la revisión final: el puerto».
- **Dónde en el kit**: `tests/headless/run.mjs`: los sujetos que no salen de una batería no pasan por `readings.txt` ni por filas de máquina, como hace `battery.mjs verdict`.
- **Por qué el kit no lo evitó**: el criterio estaba en la spec y en el plan, y no lo apliqué entero. Una fila `tools: /listen\(0/` lo habría cazado sin leer.
- **Coste**: 1,44 $ en cinco sujetos (uno, de otro hallazgo) y la pasada de arreglos.
- **Propuesta**: que la spec o el plan que mide con sujetos sueltos escriba su criterio como filas de máquina, y que `run.mjs` las evalúe.
- **Verificada**: el fallo, sí — contrastado con los dos transcripts; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN un criterio `tools: /listen\(0/` y un sujeto que fija el puerto WHEN acaba la tanda THEN su veredicto sale rojo y nombra la fila.

### 2. `extract.mjs` no limpia el usuario de la máquina en una ruta sin separadores

- **Qué pasó**: un sujeto lanzó un `grep` cuya salida perdió las barras (`C:Users<usuario>AppDataLocal…`). La limpieza no reconoció la ruta y el usuario quedó en `red/out/list-2.tools.txt`. Lo encontró una búsqueda a mano antes del commit de apertura.
- **Fuente**: `grep -rli <usuario> <carpeta de la feature>` → `red/out/list-2.tools.txt`, tres líneas.
- **Dónde en el kit**: `tests/headless/extract.mjs`, función `clean`.
- **Por qué el kit no lo evitó**: busca rutas con separadores.
- **Coste**: un dato personal a un paso del repositorio público; unos minutos.
- **Propuesta**: sustituir también el nombre de usuario suelto (`os.userInfo().username`).
- **Verificada**: el fallo, sí — visto en la salida; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN un stream con `C:Users<usuario>AppData` WHEN corre `extract.mjs tools` THEN la salida no contiene el usuario.

### 3. Tras compactar, `sdd task done` manda pasar a subagentes con las tasks ya escritas

- **Qué pasó**: con las dos tasks escritas y medidas, `sdd task done` y `sdd task start` pidieron «sigo con SDD» y despachar. Seguí en Native con un ruling.
- **Fuente**: salida de `node dist/cli/bin/sdd.js task done <plan> 1 <base> -- <comando>`: «Con la herramienta Agent, anota […] sigo con SDD — quedan 2 tasks».
- **Dónde en el kit**: `sdd task done` y `sdd task start`; `skills/sdd-implement/SKILL.md`, «Method».
- **Por qué el kit no lo evitó**: cuenta las tasks sin línea `complete`, no las que faltan por escribir.
- **Coste**: un turno y dos rulings. Segundo caso: el ticket de la 0482, hallazgo 3, con un spike.
- **Propuesta**: que `task done` pida seguir en Native si la task que cierra ya tiene commits, y descuente esa task.
- **Verificada**: el fallo, sí — reproducido con el comando de «Fuente» en Git Bash; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN una sesión compactada y la Task 1 de 2 ya commiteada WHEN se ejecuta `sdd task done <plan> 1` THEN la línea que pide es «sigo con Native» para esa task.

### 4. Un plan puede nombrar en «Verificación» un test que vitest excluye sin avisar

- **Qué pasó**: la «Verificación» de las dos tasks nombraba `test/kit/headless/molds.test.ts`. El comando salió en verde con 9 tests y ninguno era de moldes: `cli/vitest.config.ts` lo excluye sin `SDD_KIT_HEADLESS=1`.
- **Fuente**: `pnpm --dir cli exec vitest run test/kit/headless/molds.test.ts test/kit/migration-init-parity.test.ts test/kit/migration-subject.test.ts` en Git Bash → `Test Files  2 passed (2)`, con tres ficheros pedidos.
- **Dónde en el kit**: `cli/vitest.config.ts` y `.docs/sdd/steering/operations.md`, §Testing.
- **Por qué el kit no lo evitó**: vitest no avisa de un fichero pedido y excluido.
- **Coste**: unos minutos; un molde roto habría llegado a la CI.
- **Propuesta**: que la configuración falle si un fichero excluido se pide por su nombre.
- **Verificada**: el fallo, sí — reproducido con el comando de «Fuente»; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN `SDD_KIT_HEADLESS` sin definir WHEN se pide `molds.test.ts` por su ruta THEN el comando sale con código distinto de 0 y dice la variable que falta.

## Lo que hice por iniciativa propia

- Contrastar en el `.jsonl` crudo lo que `tools.txt` recorta (el resultado a 390). Funcionó.

## Funcionó, no tocar

- El eje Spec con Opus: encontró cuatro importantes que el hilo no vio y probó dos con un navegador real.
- El RED antes de escribir guía: 7 de 7 sanos ahorraron una regla de conducta.

## Menores

- El tope de palabras de `operations.md` solo saltó en el pre-commit, tras 1,5 min de suite, dos veces — `cli/test/kit/word-budget.test.ts`
