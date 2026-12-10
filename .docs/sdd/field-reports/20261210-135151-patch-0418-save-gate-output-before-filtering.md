---
kit_version: 3.0.6
lane: patch
id: 20261210-135151-patch-0418-save-gate-output-before-filtering
task: 0418
mode:
date: 2026-12-10
---

# Ticket para el kit — patch 0418: guardar la salida entera de toda gate antes de filtrarla, en «Running a gate»

- Contexto: patch (petición cerrada), Opus 5.5 en el hilo, un revisor Sonnet 5.5 y 5 sujetos Sonnet de la batería de `sdd-validate` (`g8`, molde nuevo `reservas-gate-noisy`).
- Coste: 0,45 h frente a 0,58 h estimadas (−22 %, `patch.md` §5); sesión 4,90 $ (`sdd session tokens`) más 3,25 $ de sujetos (RED 1,22 $, GREEN 1,47 $, control 0,56 $).
- Nada que reportar | el RED de `g8` salió limpio 2/2: un sujeto recién arrancado guarda o lee entera una gate de 627 líneas, así que la regla queda como control y el fix se apoya en los dos tickets de campo (sesiones largas).

## Lo que hice por iniciativa propia

- Molde `reservas-gate-noisy`: `gate.json` admite `"stream": true` en `tests/batteries/sdd-archive/fixtures/gate/gate.mjs`, que vuelca la salida de cada tarea como moon (300 líneas de `[build]` por tarea y los resúmenes al final). Sirve para cualquier escenario futuro de salida larga; por defecto apagado, no cambia los demás moldes (`kit:test-headless` 913/913).
- Tras el hallazgo Important del revisor, que cambió la frase ya medida, un sujeto de control con el texto final (`N=1`, fase `green2`), como pide «Matices de campaña» de `operations.md`. Funcionó: 1/1.

## Funcionó, no tocar

- El revisor único de `patch-flow.md` paso 5 cazó la lectura ambigua: «the merge» dentro de la lista que sigue «from `operations.md` §Testing» decía que el hook `pre-merge-commit` corre desde §Testing. Se corrigió antes del commit del fix.
- `battery.mjs run` en seco exige que un escenario nuevo declare su punto (`s.leave` o fila `mold:`): obligó a comprobar que la gate del molde corre las dos tareas antes de gastar en sujetos.

## Menores

- Lancé la gate de cierre con `sdd watch command -- moon run …` redirigido a un fichero, filtré ese fichero de 2 líneas por patrones de vitest y no leí su línea `salida: <ruta>`, que apunta al log entero (`.temp/sdd/watch/<marca>.log`, con `Test Files` por tarea). Saqué los recuentos de `.moon/cache/states/*/stdout.log` sin repetir la gate y escribí en `patch.md` §4 que `watch command` no pasa la salida de moon: es falso (`cli/src/watch/watch.ts:86-87` imprime `salida: ${run.log}`). La línea de `patch.md` §4 ya está en `develop` y hay que corregirla. ~3 min — `skills/sdd-validate/SKILL.md` («Closing drafts») y «Running a gate» de `skills/sdd-verify/SKILL.md`, sin localizar mejor: la regla nueva dice dónde guardar, no que con `watch command` el fichero ya es el de `salida:`.
- `battery.mjs run` con `DRY_RUN=1` suma sus sujetos al coste acumulado de la campaña (`sujetos de la campaña: 2 · coste acumulado: 1.00 $` en seco) y pide `SUBJECT_CAP` sin `spec.md` en la carpeta de un patch — `tests/headless/battery.mjs`, cabecera.
