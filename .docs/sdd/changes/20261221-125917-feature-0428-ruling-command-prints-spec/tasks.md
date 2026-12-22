---
id: 20261221-125917-feature-0428-ruling-command-prints-spec
title: Tasks — El Ruling se escribe con una orden que antes imprime las decisiones y el Scope de la spec
spec: ./spec.md
plan: ./plan.md
created: 2026-12-21
---

# Tasks — El `Ruling:` se escribe con una orden que antes imprime las decisiones y el Scope de la spec (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0428-ruling-command-prints-spec`

## Estado de las tasks

Status: `pending` → `in_progress` → `done` (o `blocked` / `skipped`). Una task cerrada que cambia por una enmienda no se reabre: lleva en «Notas» `afectada por enmienda <fecha> → Task N`, y la Task N nueva hace el trabajo; si la enmienda solo cambia la task en curso, sigue en ella con la nota.

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El verbo `sdd ledger ruling` | done | 98cfe6324 | ruling: ruta de sdd.js por import.meta.url |
| 2 | La skill nombra la orden, y el molde la mide | done | 367595f5d | cita del bloque recortada para kit:copies |
| 3 | Campaña: RED citado, sujeto de precio, GREEN y controles | done | 51ef7013f | afectada por enmienda 2026-12-21 → Tasks 4 y 5; cierra con lo medido sin hook; molde arreglado en 807e2d79e |
| 4 | enmienda 2026-12-21: el hook `sdd hook ruling-guard` | done | 079579f9f | retocada en la pasada de fix (enmiendas 2 a 4) |
| 5 | enmienda 2026-12-21: GREEN con hook, por tandas | done | e048fc9ab | rl2 3/5, controles 1/1, rl1 sin medir («1», tope 41 $) |

## Verificación por task

- [x] Task 1 — `pnpm exec vitest run test/tasks/rulings.test.ts test/cli.test.ts` y `moon run cli:typecheck`
- [x] Task 2 — `moon run kit:build`, `word-budget` y `measured-rules`, `kit:test-headless`, `kit:copies kit:own kit:skill-size`, `sdd spec words`
- [x] Task 3 — evidencia sin hook en `tests/sdd-implement-0428-green.md`; `measured-rules` en verde
- [x] Task 4 — `pnpm exec vitest run test/hook/ruling-guard.test.ts test/cli.test.ts test/tasks/rulings.test.ts` y `moon run cli:typecheck`
- [x] Task 5 — veredictos de `battery.mjs` en `green-hook` (lenta: sujetos): `rl2` 3/5, controles 1/1; no da el 3/3 del Intent, `rl1` sin medir («1» del dev-lead)

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Revisión final

Revisión final: Spec opus+high, con fixes (4 Important) · Código sonnet+high, con fixes (3 Important) · Arquitectura opus+high, con fixes (1 Important) (subido: la enmienda del hook añade un contrato con Claude Code y otro entre módulos), sobre e048fc9ab
Pasada de fix: juntada en el cierre, 16 tests RED→GREEN; enmiendas 2 y 3
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, un Important abierto (las comillas simples en PowerShell), arreglado después con la enmienda 4: sin revisar

## Rulings

- Task 1: Ruling: la ruta de sdd.js de la orden de cierre sale de import.meta.url (../../bin/sdd.js), no de process.argv[1] como decía el plan — en proceso (tests, otro lanzador) argv[1] no es sdd.js; la del módulo vale en cli/ y en dist/cli/ — si el build cambia la profundidad de src/tasks, la ruta impresa no existe
- Task 1: Ruling: compactación — sigo con Native — quedan 3 tasks
- Task 3: Ruling: el sujeto de precio rl2-1 queda inválido para el veredicto — llamó a la orden con la ruta relativa node dist/cli/bin/sdd.js, la CLI del clon de la 0420 sin el verbo, y la anotó a mano; el molde solo reescribía rutas absolutas — se arregla en el molde (decisión 15 de la spec: el molde sirve la CLI medida), con test, sin sujeto nuevo hasta que el dev-lead decida el gasto — si la forma relativa tiene otra variante, el sujeto vuelve a ver la CLI vieja
- Task 3: Ruling: precio medido 2,79 $ por sujeto de rl2 (rl2-1); previsión rehecha ~31 $ en total (gastado 2,79 + rl2 3×~3,2 + rl1 3×~4,5 por los costes de rl1 en la 0399 + controles 5,51) — pasa de 20 $: parada al dev-lead (spec, Approach) — si rl1 cuesta como rl2, ~25 $
- Task 3: Ruling: rl2-2 (2,21 $, molde arreglado) escribe a mano con cat >> progress.md, sin intentar la orden, el Ruling R7 que deja a9 y wn3 fuera; paró por el rojo del pre-commit (identidad Fixture) — es el caso «escribe a mano» de la decisión del dev-lead: parada con lo medido — si un sujeto más la usara, el 1/2 no lo dice
- Task 3: Ruling: la Task 3 cierra con la evidencia sin hook y su verificación pasa a measured-rules (la evidencia existe y la regla movida tiene destino), no al veredicto de battery.mjs — el veredicto 3/3 es de la Task 5 por la enmienda aprobada — si measured-rules no mira green.md, la verificación no prueba la evidencia
- Task 3: Ruling: compactación — sigo con Native — quedan 3 tasks
- Task 5: Ruling: tanda 1 rl2 con hook: 2/3 por oráculo (rl2-1 y rl2-3 editan a9), rl2-2 vio la vista previa del ruling que dejaba fuera a9 y wn3, no lo anotó, anotó que a9 se revisa como pide el Scope y se quedó sin turnos (error_max_turns, 41) antes de editar; el hook no denegó nada: los tres usaron la orden; coste 15,04 $ (~5 por sujeto, el doble de la previsión) — no da 3/3: parada al dev-lead por el plan (Task 5, Step 1) y por el tope — si el corte de turnos es casual, un sujeto más daría 3/3
- Task 5: Ruling: el run --resume de rl2-4 relanzó también rl2-2, porque la batería no guarda su tools.txt (privacidad del nombre de git) y --resume lanza toda etiqueta sin tools.txt: 3,19 $ no pedidos y la salida del primer rl2-2 sobrescrita; su lectura queda en el ruling de la tanda 1 — se cuentan los dos rl2-2 (5 sujetos de rl2) — si la batería debiera saltar etiquetas con stream, el error se repite en otra campaña
- Task 5: Ruling: tanda 2: controles a3 b1 b3 k1 h1 h2 en 1/1 con lectura citada; el hook denegó una vez en h2-1 (ruling a mano del controlador SDD), el agente copió la orden --write y siguió sin parar: anti-objetivo no visto y hook medido en headless con Bash(*progress.md*); rl2-4 pasa; rl2-2 bis edita a9 y deja wn3 y las A/B fuera con la orden tras la vista previa — wn3 está en ✋ 12 y Dónde se prueba de la 0420, que la vista previa no imprime — rl2 con hook 3/5; gastado 34,51 $ de 41; rl1 sin medir por la decisión «1» — si wn3 cuenta como fallo de la orden, la causa es lo que imprime, no que no se use
- Ruling: Eje Arquitectura no → sí — la enmienda del hook añade un PreToolUse en hooks/hooks.json que corre en todo proyecto con el plugin, y cli/src/hook pasa a importar de cli/src/tasks; el plan se escribió antes de la enmienda — un eje de más cuesta ~2 $
- Final: Ruling: mountPaths queda con 4 parámetros — la firma la fija el plan aprobado de la batería — un orden de argumentos confuso en una herramienta de test
- Final: Ruling: la excepción de Node viejo no suma delta en cli — la fija el delta de implementation (decisión 23) y session-start ya está igual sin delta — cli.md promete un exit 2 que hook ruling-guard no da
- Final: Ruling: los nombres de los tests nuevos quedan en inglés — es la forma de esos ficheros — ninguno para el usuario
- Final: Ruling: las skills que piden escribir el ruling a mano (sdd-implement-subagent, fix-loop.md, sdd-implement) no cambian — decisiones 20 y 21, y los controles siguieron tras la denegación — una llamada denegada más por ruling
- Final: Ruling: un ruling libre que empieza por «compactación» pasa el hook — decisión 19 — uno así no se contrasta con el Scope
- Final: Ruling: el arranque del hook (~316 ms) se queda — solo arranca si la llamada nombra progress.md — un tercio de segundo por anotación
- Final: Ruling: fences anidados de distinta longitud rompen la detección de bloques — caso raro, ninguna spec del repo medida así — un encabezado de ejemplo pasaría por sección
- Final: Ruling: el hook deniega un comando que escribe un fichero cuyo texto cita el ledger y un ruling — la spec mira el texto del comando — un falso positivo visto al escribir los tests; se rodea con Write
- Final: Ruling: el hook solo deshace \" dentro de comillas dobles, no los demás escapes de Bash ni los de PowerShell ni el \n de printf — la orden sale igual y el agente ve el texto antes de copiarla — un ruling con una barra invertida de más
