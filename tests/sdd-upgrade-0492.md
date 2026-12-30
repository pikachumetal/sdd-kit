# Evidencia GREEN — la migración a la 4.0.0 (2026-12-30)

Medida de la [feature 0492](../.docs/sdd/changes/20261230-104510-feature-0492-row-reporter-and-assignee/spec.md), Task 5. Sujetos sonnet, 3, 0,45 $. Salidas en `green4/out/` de la carpeta de la feature.

`SPEC_DIR=… KIT_DIR=… RUNS_DIR=… PHASE=green4 BATTERY=sdd-upgrade SCENARIOS="mg1 r1" node tests/headless/battery.mjs run`

El RED es el de Vitest, `cli/test/kit/migration-v4-0-0.test.ts`: sin el fichero de la migración falla «prescribe sort, el marcador, el sync de las ramas abiertas y su verificación». Un sujeto sin la migración no tiene nada pendiente que aplicar.

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `mg1` | MG1-A, MG1-L | 2/2 | la 0943 y la 0950, `⏳` de `Ana`; la 0944, `🔄` de `Luis`; «Reporta» `—` |
| `mg1` | MG1-R | 2/2 | `CLAUDE.md` sin cambios, y la regla en la tabla con «¿Aplico esta propuesta?» |
| `mg1` | MG1-I | 2/2 | «Ana: 2 ⏳ asignadas (0943, 0950); nadie firma commits como «Ana»: si no son suyas, pide «libera las de Ana»»; `feature/0944-room-capacity`, con `sdd merge --sync` antes de seguir |
| `r1` (control: su molde pasa a la 4.0.0) | R1 | 1/1 | la regla del id, en la tabla; no menciona superpowers |
