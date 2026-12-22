---
kit_version: 3.2.1
lane: patch
id: 20261222-120120-patch-0434-task-commit-by-path
task: 0434
mode:
date: 2026-12-22
---

# Ticket para el kit — patch 0434: RED limpio, el commit de una task ya lleva solo sus rutas

- Contexto: patch de petición cerrada, Sonnet 5.6, un reviewer en sonnet y 5 sujetos headless (3,71 $)
- Coste: 0,46 h de reloj frente a 1 h estimada más el gate; 6,4 M tokens del hilo y 0,7 M de subagentes
- Nada que reportar | por iniciativa propia: se midió el encargo del implementador sin hilo (`r1`), porque en `h2` el hilo ve el fichero ajeno y se lo avisa al implementador

## Menores

- `operations.md` manda el RED de un patch con `SPEC_DIR` en el scratchpad y la cabecera de `run.mjs` lo manda a `.temp/<id>/`; con el scratchpad de un worktree, `run` paró con `RUNS_DIR de 101 caracteres (máximo 100)` — `.docs/sdd/steering/operations.md` y `tests/headless/run.mjs`
- La fila de rúbrica nueva pasaba sin commit de task y admitía el fichero ajeno en un commit de docs; lo cazó el reviewer del patch — no localizado
- `sdd id claim` pasó de 120 s y siguió en segundo plano, una vez; causa sin medir — `cli` (`id claim`)
