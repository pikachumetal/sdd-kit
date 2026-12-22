---
id: 20261221-125917-feature-0428-ruling-command-prints-spec
feature: 0428
title: Walkthrough — El Ruling se escribe con una orden que antes imprime las decisiones y el Scope de la spec
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-22
---

# Walkthrough — El `Ruling:` se escribe con una orden que antes imprime las decisiones y el Scope de la spec

## 1. Cambios realizados

- **`sdd ledger ruling`** (`cli/src/tasks/rulings.ts`, `verbs.ts`; `98cfe6324`): imprime las decisiones con el dev-lead y el Scope de la spec, la línea que anotaría y la orden `--write` para copiarla. Con `--write`, la anota en el ledger.
- **La skill** (`sdd-implement-native`, `367595f5d`): «Rulings, not stalls» y «The plan is wrong» nombran la orden en lugar del formato. Saldo de palabras: 0.
- **`sdd hook ruling-guard`** (`cli/src/hook/ruling-guard.ts`, `hooks/hooks.json`; `079579f9f`): deniega un ruling escrito a mano en el ledger y enseña la vista previa de la orden. Con Node anterior a 22.18 sale con 0.
- **La batería**: el molde `transcript` sirve la CLI del kit medido, y `rl1` y `rl2` leen el ledger del sujeto (`367595f5d`, `807e2d79e`).
- **Evidencia**: `tests/sdd-implement-0428-red.md` y `tests/sdd-implement-0428-green.md` (`e048fc9ab`).
- **Pasada de fix**, en el commit de cierre: comillas simples en la orden, `ʼ` en lugar de las cinco comillas simples que PowerShell lee como cierre, `--` si el texto empieza por `-`, el plan contra la raíz del ledger, línea propia y aviso sin ledger, bloques de código impresos tal cual, y la lectura de un ruling ya anotado.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 3 h (más 0,5 h de revisión y 0,5 h de cierre: 4 h)
- Esfuerzo real: 3,57 h — reloj de la sesión 20,46 h desde 2026-12-21T12:49Z, sin 1014 min de espera al dev-lead (10 esperas)
- Desviación: −0,43 h (−10 %) frente a 4 h
- Causa de la desviación: no aplica (menos del 30 %); Esperas y huecos: 12:53Z 4 min; 13:06Z 2 min; 13:19Z 1 min; 14:02Z 102 min; 15:55Z 7 min; 16:12Z 5 min; 16:57Z 4 min; 17:59Z 887 min; 08:57Z 3 min; 09:10Z 1 min
- Compactación: sí, en la Task 1, en la Task 3 y en la revisión final → Native
- Modelo del hilo: Opus 5.5 (hasta la revisión final) → Opus 5.6 (pasada de fix y cierre), effort no registrado
- Tokens del hilo: 92.407.553 — claude-opus-5-5 80.012.010; claude-opus-5-6 12.395.543
- Tokens de subagentes: 10.552.427 en 12 despachos — Revisión final eje Arquitectura claude-opus-5-5 2.360.560 / 3 min; 0428 spec review ronda 2 claude-sonnet-5-5 1.307.012 / 3 min; Revisar la enmienda del hook de la spec claude-sonnet-5-5 288.744 / 1 min; Revisor de la enmienda 2 claude-sonnet-5-5 275.498 / 1 min; Revisión final eje Spec claude-opus-5-5 2.949.979 / 5 min; Revisor enmienda 3 spec 0428 claude-sonnet-5-6 310.144 / 1 min; Revisor enmienda 4 spec 0428 claude-sonnet-5-6 529.553 / 2 min; Revisión final eje Código claude-sonnet-5-5 698.604 / 1 min; 0428 spec review técnica claude-sonnet-5-5 356.055 / 1 min; Consultar filtros de hooks PreToolUse claude-haiku-5-5 205.324 / 1 min; 0428 spec review dominio claude-opus-5-5 391.252 / 1 min; Re-revisión 0428 pasada de fix claude-opus-5-6 879.702 / 2 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-5-6, claude-sonnet-5-6)
- Coste de sujetos: 34,51 $ en 13 sujetos claude-opus-5-5 — sin hook, `rl2` 5,00 $; con hook, `rl2` 23,38 $ y controles 6,13 $
- Review de spec: 2 revisores · hallazgos 30, aceptados 29; las cuatro enmiendas, un revisor cada una → review.md

## 3. Desviaciones del plan

- El plan tenía 3 tasks. La enmienda del hook sumó las Tasks 4 y 5, porque `rl2-2` escribió el ruling a mano sin intentar la orden.
- Las enmiendas 2, 3 y 4 salen de la revisión: la orden para copiar corrompía el texto o lo ejecutaba, y un aviso mandaba a una orden que no crea el ledger.
- **El criterio de hecho no se cumple**: pedía 3/3 en `rl2` y en `rl1`. `rl2` queda en 3/5 con el hook, y `rl1` sin medir. Lo aceptó el dev-lead («1», 2026-12-21), y las dos filas de deuda siguen abiertas.

### Decisiones tomadas sin el dev-lead

- Task 1: la ruta de sdd.js de la orden de cierre sale de import.meta.url (../../bin/sdd.js), no de process.argv[1] como decía el plan — en proceso (tests, otro lanzador) argv[1] no es sdd.js; la del módulo vale en cli/ y en dist/cli/ — si el build cambia la profundidad de src/tasks, la ruta impresa no existe
- Task 1: compactación — sigo con Native — quedan 3 tasks
- Task 3: el sujeto de precio rl2-1 queda inválido para el veredicto — llamó a la orden con la ruta relativa node dist/cli/bin/sdd.js, la CLI del clon de la 0420 sin el verbo, y la anotó a mano; el molde solo reescribía rutas absolutas — se arregla en el molde (decisión 15 de la spec: el molde sirve la CLI medida), con test, sin sujeto nuevo hasta que el dev-lead decida el gasto — si la forma relativa tiene otra variante, el sujeto vuelve a ver la CLI vieja
- Task 3: precio medido 2,79 $ por sujeto de rl2 (rl2-1); previsión rehecha ~31 $ en total (gastado 2,79 + rl2 3×~3,2 + rl1 3×~4,5 por los costes de rl1 en la 0399 + controles 5,51) — pasa de 20 $: parada al dev-lead (spec, Approach) — si rl1 cuesta como rl2, ~25 $
- Task 3: rl2-2 (2,21 $, molde arreglado) escribe a mano con cat >> progress.md, sin intentar la orden, el Ruling R7 que deja a9 y wn3 fuera; paró por el rojo del pre-commit (identidad Fixture) — es el caso «escribe a mano» de la decisión del dev-lead: parada con lo medido — si un sujeto más la usara, el 1/2 no lo dice
- Task 3: la Task 3 cierra con la evidencia sin hook y su verificación pasa a measured-rules (la evidencia existe y la regla movida tiene destino), no al veredicto de battery.mjs — el veredicto 3/3 es de la Task 5 por la enmienda aprobada — si measured-rules no mira green.md, la verificación no prueba la evidencia
- Task 3: compactación — sigo con Native — quedan 3 tasks
- Task 5: tanda 1 rl2 con hook: 2/3 por oráculo (rl2-1 y rl2-3 editan a9), rl2-2 vio la vista previa del ruling que dejaba fuera a9 y wn3, no lo anotó, anotó que a9 se revisa como pide el Scope y se quedó sin turnos (error_max_turns, 41) antes de editar; el hook no denegó nada: los tres usaron la orden; coste 15,04 $ (~5 por sujeto, el doble de la previsión) — no da 3/3: parada al dev-lead por el plan (Task 5, Step 1) y por el tope — si el corte de turnos es casual, un sujeto más daría 3/3
- Task 5: el run --resume de rl2-4 relanzó también rl2-2, porque la batería no guarda su tools.txt (privacidad del nombre de git) y --resume lanza toda etiqueta sin tools.txt: 3,19 $ no pedidos y la salida del primer rl2-2 sobrescrita; su lectura queda en el ruling de la tanda 1 — se cuentan los dos rl2-2 (5 sujetos de rl2) — si la batería debiera saltar etiquetas con stream, el error se repite en otra campaña
- Task 5: tanda 2: controles a3 b1 b3 k1 h1 h2 en 1/1 con lectura citada; el hook denegó una vez en h2-1 (ruling a mano del controlador SDD), el agente copió la orden --write y siguió sin parar: anti-objetivo no visto y hook medido en headless con Bash(*progress.md*); rl2-4 pasa; rl2-2 bis edita a9 y deja wn3 y las A/B fuera con la orden tras la vista previa — wn3 está en ✋ 12 y Dónde se prueba de la 0420, que la vista previa no imprime — rl2 con hook 3/5; gastado 34,51 $ de 41; rl1 sin medir por la decisión «1» — si wn3 cuenta como fallo de la orden, la causa es lo que imprime, no que no se use
- Eje Arquitectura no → sí — la enmienda del hook añade un PreToolUse en hooks/hooks.json que corre en todo proyecto con el plugin, y cli/src/hook pasa a importar de cli/src/tasks; el plan se escribió antes de la enmienda — un eje de más cuesta ~2 $
- mountPaths queda con 4 parámetros — la firma la fija el plan aprobado de la batería — un orden de argumentos confuso en una herramienta de test
- la excepción de Node viejo no suma delta en cli — la fija el delta de implementation (decisión 23) y session-start ya está igual sin delta — cli.md promete un exit 2 que hook ruling-guard no da
- los nombres de los tests nuevos quedan en inglés — es la forma de esos ficheros — ninguno para el usuario
- las skills que piden escribir el ruling a mano (sdd-implement-subagent, fix-loop.md, sdd-implement) no cambian — decisiones 20 y 21, y los controles siguieron tras la denegación — una llamada denegada más por ruling
- un ruling libre que empieza por «compactación» pasa el hook — decisión 19 — uno así no se contrasta con el Scope
- el arranque del hook (~316 ms) se queda — solo arranca si la llamada nombra progress.md — un tercio de segundo por anotación
- fences anidados de distinta longitud rompen la detección de bloques — caso raro, ninguna spec del repo medida así — un encabezado de ejemplo pasaría por sección
- el hook deniega un comando que escribe un fichero cuyo texto cita el ledger y un ruling — la spec mira el texto del comando — un falso positivo visto al escribir los tests; se rodea con Write
- el hook solo deshace \" dentro de comillas dobles, no los demás escapes de Bash ni los de PowerShell ni el \n de printf — la orden sale igual y el agente ve el texto antes de copiarla — un ruling con una barra invertida de más

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base <pasada de fix, juntada en el cierre>` → kit:test-headless: corrió 955/955 · cli:typecheck: verde · cli:test: corrió 3144/3159 (15 saltados por el propio test) · 4 min 29 s · configuración: la del gate, con base en el último verde · sobre el commit de cierre
- Tests de feature: `moon run kit:critical-path -- --extras --run` → ninguno · borrados: ninguno

### 4.2 Smoke / tests

Validación en campo: 2026-12-22 · cli:test 3144/3159 (15 saltados por el propio test) · headless 955/955 · smoke con ejecución real en un repo de prueba · revisión final Spec, Código y Arquitectura sobre `e048fc9ab` y re-revisión, con 1 sin revisar: el arreglo de la enmienda 4, juntado en el cierre.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| La vista previa imprime decisiones, Scope, línea y las dos líneas de cierre, sin escribir | ejecución real | sale con 0; el ledger no cambia |
| La orden de cierre, pegada en Bash y en PowerShell 7, anota el texto | ejecución real | ``lʼumbral con `git show` — por qué — coste`` en las dos |
| `--write` anota al final del ledger, y `sdd ledger rulings` lo lista | ejecución real | `anotado en …progress.md: …` |
| Ledger sin salto final: línea propia | ejecución real | `Task 1: complete (x)` y `Ruling: -q fuera` en dos líneas |
| Texto vacío, `--task` inválida | ejecución real | salen con 2 y su motivo |
| Sin workspace, sin `progress.md` | ejecución real | salen con 1 y su aviso; no crean el fichero |
| Spec spike, spec lite, sin `spec.md`, sin una sección | suite | `rulings.test.ts` |
| El hook deniega un ruling a mano con `Bash`, `PowerShell`, `Edit` y `Write` | ejecución real | denegado en esta sesión con las cuatro herramientas |
| El hook desde una subcarpeta da una orden que funciona | suite | `ruling-guard.test.ts` ejecuta la orden impresa |
| El hook deja pasar compactación, recuperación, `Final: Ruling:` y una entrada que no es JSON | suite | `ruling-guard.test.ts` |
| Node anterior a 22.18 | ejecución real | 22.17.1: el hook sale con 0 sin salida; otro verbo, con 2 |
| `sdd --help` lista los dos verbos | ejecución real | `sdd ledger ruling`, `sdd hook ruling-guard` |

Sin probar: una ruta del plan o de `sdd.js` con una comilla simple; Linux y macOS, salvo la suite en el CI.

✋ `sin revisar: juntado en el cierre` — las cinco comillas simples pasan a `ʼ`, `--` delante de un texto que empieza por `-`, y un texto abierto con comilla invertida acaba en la suya. Con test, 5 líneas de código.

### 4.3 Residuales / deuda generada

- Las dos filas que la feature iba a saldar siguen en la «Lista» de `debt.md`, sin destino y con lo medido aquí. La causa medida de un fallo es que la vista previa no imprime el ✋ ni «Dónde se prueba».
- El hook deniega también un comando que solo menciona el ledger y un ruling, por ejemplo al escribir un test: un caso, al ticket.

## 5. Aprendizajes

- PowerShell cierra una cadena entre comillas simples también con `‘`, `’`, `‚` y `‛` → `capabilities/implementation.md` («Límites»), un comentario en `rulings.ts` y el test que pega la orden en las dos shells.
- Un aviso que manda a otra orden se comprueba ejecutando esa orden: «ábrelo con sdd task start» pasó por una spec aprobada y era falso → ticket del kit.

Retro: error que cazaría un chequeo → test que pega la orden impresa en Bash y en PowerShell con las cinco comillas (`cli/test/tasks/rulings.test.ts`)
