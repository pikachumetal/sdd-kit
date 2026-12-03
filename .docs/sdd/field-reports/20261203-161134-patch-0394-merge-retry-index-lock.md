---
kit_version: 3.0.6
lane: patch
id: 20261203-161134-patch-0394-merge-retry-index-lock
task: 0394
mode:
date: 2026-12-03
---

# Ticket para el kit — patch 0394: el cierre en `delegate` paró a pedir la fila del camino crítico, y el gate local dio rojos por carga

## Contexto

- Carril y modo: patch (fallo), perfil `delegate`, `validation.mode: field`
- Skills del kit usadas: sdd-propose, sdd-implement, sdd-debugging, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code, skills en Markdown y CLI en TypeScript)
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisor del patch)
- Coste en reloj: 0,50 h frente a 1 h estimada hasta el registro del tiempo (`patch.md` §5); la parada del camino crítico, el CI y el merge vinieron después
- Coste en tokens: hilo 7.363.284, subagentes 272.713 en 1 despacho, 2,92 $ (`sdd session tokens`, `patch.md` §5)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La pregunta de la fila del camino crítico llega en el cierre y para un `delegate` que ya había validado

- **Qué pasó**: el test del fix era un `*.slow.test.ts` desde el primer RED. El cierre corrió `moon run kit:critical-path`, que dio `fuera:` para los tres tests del fichero, y `closing-suite.md` punto 3 obliga a preguntar «¿Pegas en `critical-path.md` la fila…? Si no, el cierre borra…» y esperar. Fue la única parada del dev-lead en toda la sesión, con la validación ya registrada en campo; contestó «ok» y pegó la fila.
- **Fuente**: `skills/sdd-archive/references/closing-suite.md`, «With «Camino crítico»», punto 3; salida de `moon run kit:critical-path` en la sesión (`fuera: merge/index-lock.slow.test.ts › …` ×3); `patch.md` §4, línea «Tests de feature».
- **Dónde en el kit**: `skills/sdd-archive/references/closing-suite.md` punto 3; `skills/sdd-implement/references/patch-flow.md` paso 4 (donde se elige el test).
- **Por qué el kit no lo evitó**: ningún paso anterior al cierre hace la pregunta, aunque `patch-template.md` ya pide la «Fila propuesta» en §4 cuando se escribe el test. En `delegate` con validación en campo no hay otra parada antes, así que el dev-lead tiene que estar presente justo al cierre.
- **Coste**: una parada del dev-lead y el merge esperando su respuesta (sesión; `patch.md` §4).
- **Propuesta**: mover la pregunta al momento en que se escribe el test lento: en `patch-flow.md` paso 4 (o en la pregunta del carril de `sdd-propose`, si el test que reproduce el fallo ya se sabe lento), la fila propuesta va en la misma parada o en el mensaje que abre el patch, y el cierre solo comprueba la respuesta. Sustituye el punto 3 de `closing-suite.md`, no lo suma.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un patch en `delegate` con `validation.mode: field` cuyo test del fix es `*.slow.test.ts` y con «Camino crítico» en `operations.md` WHEN el agente llega al cierre THEN no para a preguntar la fila, porque se preguntó al abrir el patch y la respuesta está en `patch.md` §4.

### 2. El gate de cierre local dio rojos por timeouts de carga y `kit:test-headless` pasó del tope de 5 min; el CI de la rama tardó 89 s

- **Qué pasó**: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` sobre `98552b675` dio 6 tests rojos en `cli:test` y 1 en `kit:test-headless`, todos `Test timed out`. Una segunda pasada de `cli:test` sola dio rojos distintos (`notices.test.ts`, 2 tests). En la máquina había 87 procesos `node`/`moon` de otras sesiones. Por partes: `cli:typecheck cli:test` en verde en 61 s y `kit:test-headless` 864/864 en 314 s, sola, por encima del tope de 300 s. En el CI de la rama, sobre `6c66212b6`, el paso con `kit:test-headless` entero tardó 89 s (16:07:43Z a 16:09:12Z), en verde.
- **Fuente**: salidas de los `moon run` de la sesión; `pwsh -c "(Get-Process moon,node | Measure-Object).Count"` → `87`; `gh run view 47146663573 --json jobs` → paso `kit:test-headless … kit:critical-path` `success`, 16:07:43Z–16:09:12Z; `.docs/sdd/steering/operations.md` §Testing, «Tope del gate de cierre».
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md`, «Running a gate»; en este repo, `operations.md` §Testing («Tope del gate de cierre» y «El gate de cierre por partes…»).
- **Por qué el kit no lo evitó**: la regla del repo lo cubre (repetir por partes y contrastar con el CI de la rama) y se aplicó. La primera pasada entera se pierde siempre que hay varias sesiones, porque ninguna regla dice que con la máquina cargada se empiece por partes.
- **Coste**: ~8 min de pasadas repetidas (sesión).
- **Propuesta**: ninguna de skill. Es carga de la máquina, que la regla del tope ya manda al ticket sin fila. Sirve como medida para la fila que ya trate la carga, si la hay.
- **Verificada**: sí — contrastado con el run 47146663573 del CI de la rama.
- **Criterio de aceptación**: GIVEN otras sesiones del kit corriendo gates en la misma máquina WHEN el gate de cierre da `Test timed out` en tests que la rama no toca THEN la pasada por partes y el CI de la rama bastan para cerrar, sin abrir una fila de deuda.

## Lo que hice por iniciativa propia

- El RED del lock que se suelta usaba un `setTimeout` de 300 ms y pasó sin el fix, porque el lock se soltaba antes de que llegara el `git merge`. Lo cambié para soltar el lock cuando `GIT_TRACE2` registra la salida 128 del primer intento, y así queda determinista. Funcionó: candidato a nota de `sdd-tdd` sobre tests de concurrencia (soltar por evento del proceso, no por reloj).

## Funcionó, no tocar

- `sdd-tdd`, «Verify RED»: cazó el RED falso del temporizador antes de escribir el fix.
- El revisor sonnet del patch: sin Crítico ni Important, y un menor útil (casar `exit` y `code:128` en la misma línea del trace).
- `sdd merge --sync` y `sdd merge --push`, al primer intento, con otras cuatro ramas abiertas.

## Menores

- El primer commit del fix lo paró el pre-commit porque `dist/` no se había reconstruido (`dist.test.ts`). `moon run kit:build` y repetir: ~2 min — `skills/sdd-implement/references/patch-flow.md` paso 6 no nombra el build antes del commit del fix.
- El hook del repo bloqueó dos escrituras (un heredoc y un `node -e`) a ficheros del repo; se hicieron con Edit — no localizado en el kit (es el hook del repo, que funcionó como debía).
- La estimación (1 h) dobló el tiempo real medido (0,50 h) porque la causa ya venía reproducida en la fila: la estimación del carril no lo descuenta — `skills/sdd-propose/references/patch-lane.md`, «The patch's estimate».
