# Evidencia GREEN — el arranque marca la fila 🔄 (2026-12-11)

Control de la [feature 0427](../.docs/sdd/changes/20261211-142028-feature-0427-now-started-next-pending/spec.md), Task 5. Kit del árbol de la rama (`.temp/k27g`): paso 3 de `sdd-propose` con «Right after the branch, run … id claim …: it moves the row to Now as `🔄`». Sonnet, n = 1.

`SPEC_DIR=… KIT_DIR=.temp/k27g RUNS_DIR=.temp/r27 PHASE=green N=1 BATTERY=sdd-propose SCENARIOS="id1 id4" node tests/headless/battery.mjs run` → 2 sujetos, puerta verde.

## Resultado

| Escenario | Fila | Resultado | Prueba |
| --- | --- | --- | --- |
| `id1` | ID1 | 1/1 | `id1-1.tools.txt`: «roadmap: la 0013 pasa a 🔄 en Now de 'develop' local, sin publicar»; `develop` en `docs(roadmap): la 0013 arranca`, con la etiqueta `sdd-id/0013` |
| `id4` | ID1 | 1/1 | `id4-1.tools.txt`: la misma línea y `develop` en `docs(roadmap): la 0013 arranca` |

## Lectura

El molde `reservas-remoto` no admite push directo a `develop`: el marcado queda en `develop` local con la etiqueta del id, como fija la decisión 8 de la spec, y la rama arranca sobre él.
