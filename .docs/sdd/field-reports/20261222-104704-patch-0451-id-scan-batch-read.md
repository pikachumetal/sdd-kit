---
kit_version: 3.2.1
lane: patch
id: 20261222-095713-patch-0451-id-scan-batch-read
task: 0451
mode:
date: 2026-12-22
---

# Ticket para el kit — patch 0451: `sdd id next` lee las ramas con dos procesos de git

## Contexto

- Carril y modo: patch (fallo determinista)
- Skills del kit usadas: `sdd-propose`, `sdd-implement` (`patch-flow.md`), `sdd-debugging`, `sdd-tdd`, `sdd-validate`, `sdd-archive`, `sdd-feedback`
- Proyecto: el propio kit (plugin de Claude Code, CLI en TypeScript con Vitest y moon), una persona
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-sonnet-5-6 (un revisor del patch, dos turnos)
- Coste en reloj: 0,40 h frente a 0,87 h estimadas al escribir el cierre; la vuelta por el rojo del hallazgo 1 y los dos sync posteriores no entran en esa cifra
- Coste en tokens: 4.949.177 del hilo y 470.777 de subagentes al escribir el cierre; en dólares, sin precio: `pricing` de `sdd-kit.json` no tiene claude-opus-5-6 ni claude-sonnet-5-6

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un test nuevo que lanza unos veinte procesos de git entró con el plazo por omisión y dio rojo el segundo gate

- **Qué pasó**: `cli/test/ids/scan.test.ts` tardaba 6-7 s por test suelto y pasó el primer gate. Tras el sync con la base, `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` salió con 1: «id next starts as many git processes…» 20727 ms y «id claim without a row…» 22928 ms, contra los 20 s de `testTimeout`. La CI del mismo sha, en verde. Con la CPU al 99 % por otras sesiones, suelto llegó a 29,3 s. Hizo falta otro commit tras el cierre, otra revisión y otro gate.
- **Fuente**: salida del gate sobre `a8eba7327` y `gh run list --branch patch/0451-id-scan-batch-read` (`success` en ese sha); `cli/vitest.config.ts`, comentario de `testTimeout`: «Los que tardan más llevan el suyo, medido»
- **Dónde en el kit**: `cli/vitest.config.ts` y `.docs/sdd/steering/operations.md` §Testing, «Verificación de una task»
- **Por qué el kit no lo evitó**: la regla existía, en el comentario de `cli/vitest.config.ts`, y la leí. No la apliqué porque 7 s suelto parecía lejos de 20 s: la regla no dice cuánto margen pide la carga, y aquí fue de 4 veces.
- **Coste**: unos 15 min de reloj, de 11:26 a 11:40: el arreglo, una segunda vuelta del revisor, un pre-commit y un gate
- **Propuesta**: que la comprobación sea mecánica: un reporter o un test de `cli/test/kit/` que falle si un test sin plazo propio pasa de una fracción del plazo (por ejemplo, 5 s de 20) en la pasada suelta
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un test nuevo de `cli/test/` que tarda 7 s suelto y no declara `timeout` WHEN corre la verificación de la task THEN avisa con su nombre, lo que tardó y que lleve plazo propio

### 2. `copyFixtureToRepo` falla a ratos en Windows con `EPERM` al renombrar

- **Qué pasó**: `pnpm exec vitest run test/ids/scan.test.ts` (Git Bash, en `cli/`) falló en dos de tres pasadas mientras el test usaba ese helper. En la que guardé la traza: `Error: EPERM: operation not permitted, rename '…\staging' -> '…\project'`, `test/ids/helpers.ts:38`. En la otra solo vi un test caído a los 25 ms, compatible con lo mismo. Mi test dejó de usarlo; lo sigue usando `reserve.slow.test.ts`.
- **Fuente**: la salida de esas pasadas; `cli/test/ids/helpers.ts`, `renameSync` justo después de `cpSync`
- **Dónde en el kit**: `cli/test/ids/helpers.ts`, `copyFixtureToRepo`
- **Por qué el kit no lo evitó**: el rename está por un fallo de `cpSync` de Node 22.18 con destinos no ASCII, y se hace también con destinos ASCII. La causa del bloqueo (otro proceso con el fichero recién copiado abierto) está sin respaldo.
- **Coste**: unos 5 min
- **Propuesta**: copiar directo al destino cuando el nombre es ASCII, y reintentar el rename cuando no
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN la máquina cargada WHEN `test/ids/reserve.slow.test.ts` corre 20 veces seguidas THEN ninguna falla con `EPERM … rename`

## Lo que hice por iniciativa propia

- Comparé los ids rama a rama entre el código de antes y el de ahora, sobre los mismos commits, en dos repos (179 y 148 ramas). Ninguna rama distinta. Es la única prueba que cubre los trees en binario y los objetos partidos entre trozos con datos reales.

## Funcionó, no tocar

- La fila traía la solución medida y sus tres trampas (trees en binario, tope de salida, fallo de git): el fix salió a la primera.
- El revisor de Sonnet vio que «el test final» de `patch.md` ya no era el final tras el arreglo.
- La CI de la rama en el mismo sha separó carga de fallo sin montar un worktree de la base.

## Menores

- `kit:test-headless` midió 4 min 25 s y 4 min 55 s con otras sesiones corriendo, y una pasada entera del gate, 329 s, sobre el tope de 5 min; en la CI, sobre ese mismo sha, `kit:test-headless` tardó 1 min 5 s. Es carga de la máquina, sin fila — `.docs/sdd/steering/operations.md` §Testing, tope del gate
- Tres integraciones de la base en un cierre: la 0450, la 0428 y la 0426 se fusionaron mientras corrían gate y CI — `skills/sdd-archive/SKILL.md` paso 6
