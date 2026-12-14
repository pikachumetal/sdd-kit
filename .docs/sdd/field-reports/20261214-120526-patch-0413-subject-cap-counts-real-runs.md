---
kit_version: 3.1.0
lane: patch
id: 20261214-120526-patch-0413-subject-cap-counts-real-runs
task: 0413
mode:
date: 2026-12-14
---

# Ticket para el kit — patch 0413: el techo de sujetos no cuenta los sujetos cortados

- Contexto: patch de fallo, perfil delegate, Opus 5.5 en el hilo y un revisor Sonnet 5.5
- Coste: 0,44 h frente a 0,5 h + 0,08 h estimadas; 1,94 $ (hilo 1,62 $ + revisor 0,32 $), de `sdd session tokens`
- Por iniciativa propia: la parte de las pasadas en seco de la fila se reprodujo leyendo el código y quedó fuera del patch. En una tanda real, la raíz es `SPEC_DIR` y las salidas de `RUNS_DIR/dry` no cuentan. Lo que agotó el techo en la 0395 fue el propio ensayo en seco contra su techo, y se arregla borrando `RUNS_DIR/dry`. La fila de deuda se cerró entera con ese argumento, escrito en `patch.md` §2.

## Menores

- La pasada del gate de cierre en local duró 7 min 57 s, por encima del tope de 5 min. `kit:test-headless` sola tardó 9 min 27 s con 20 procesos `moon` de otras sesiones en la máquina. En el CI de la rama, sobre el mismo código, la misma tarea tardó 56 s (run 49281363254), así que fue carga de la máquina y no lleva fila de deuda, como dice `operations.md` §Testing. La repetición en solitario costó ~10 min de reloj sin dar información, porque con la máquina cargada no podía quedar dentro del tope.
- `npx vitest run` desde Git Bash → `Cannot find module …\vitest\vitest.mjs`. La regla ya existía en `operations.md` («en Git Bash, `pnpm exec vitest run`») y no la apliqué; costó un relanzamiento.
- El revisor Sonnet del patch encontró un hueco Importante: el test del criterio no probaba que los cortados siguieran frenando `COST_CAP` al lanzar. Se cubrió con un segundo test y un mutante antes del commit del fix.
