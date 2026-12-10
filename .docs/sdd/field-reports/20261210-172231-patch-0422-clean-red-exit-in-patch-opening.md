---
kit_version: 3.1.0
lane: patch
id: 20261210-164805-patch-0422-clean-red-exit-in-patch-opening
task: 0422
mode:
date: 2026-12-10
---

# Ticket para el kit — patch 0422: un patch cuyos casos de campo son sesiones largas deja escrita en su apertura la salida para un RED limpio

- Contexto: patch (petición cerrada, carril en la petición), perfil `delegate`, validación en campo; Opus 5.5 en el hilo, un revisor Sonnet 5.5 y 5 sujetos Sonnet de la batería de `sdd-implement` (`pt4`, escenario nuevo sobre `mold-kit/`).
- Coste: 0,41 h frente a 0,68 h estimadas (−40 %, `patch.md` §5); sesión 3,29 $ (`sdd session tokens`) más 1,51 $ de sujetos (RED 0,59 $, GREEN 0,61 $, control 0,31 $).
- Nada que reportar | el RED de `pt4` no salió limpio (`PT-E` 0/2; un sujeto escribió en §4 la parada del caso de campo: «si el RED sale limpio […] se consulta al dev-lead»), así que la salida que deja escrita este patch no hizo falta usarla aquí.

## Lo que hice por iniciativa propia

- No toqué la pregunta de carril de `sdd-propose`, que la propuesta del dev-lead también nombraba. Estaba fuera del alcance listado y alargaría otra skill, y cuando el carril llega en la petición, como aquí y en los patches 0414 y 0418, esa pregunta no se hace. Va en `patch.md` §3 con autor `sin el dev-lead`.
- Para compensar las palabras de la frase nueva, quité de `patch-flow.md` dos reglas que el mismo fichero repite en otro sitio: la hipótesis del reporte, que ya está en una red flag, y la subida a feature de la variante visual, que ya está en el paso 4. Saldo: 1629 → 1613 palabras.

## Menores

- `battery.mjs run` rechaza un `RUNS_DIR` de más de 100 caracteres, y el scratchpad de la sesión ya pasa de ese límite (113). Su mensaje dice qué hacer («usa .temp/<corto> del worktree»). ~1 min — `tests/headless/battery.mjs`, cabecera; no lo dice la línea de «Baterías por skill» de `operations.md` que cita las variables.
- Segundo caso del menor del [ticket del patch 0418](20261210-135151-patch-0418-save-gate-output-before-filtering.md). `DRY_RUN=1` suma sus sujetos al coste de la campaña (`sujetos de la campaña: 4 · coste acumulado: 4.00 $` en seco antes del GREEN). Además avisa de que falta la previsión en `<carpeta del patch>/spec.md`, una carpeta que nunca tiene `spec.md`. ~1 min — `tests/headless/battery.mjs` y `campaign.mjs`.
