# Evidencia RED y GREEN — la migración a la 4.0.0 y las reglas de prioridad del proyecto (2026-12-30)

Medida de la [feature 0493](../.docs/sdd/changes/20261230-152919-feature-0493-roadmap-row-priority/spec.md), Task 4. Sujetos sonnet, n = 2. Salidas en `red4/out/`, `green4/out/` y `green6/out/` de la carpeta de la feature.

`SPEC_DIR=… KIT_DIR=… RUNS_DIR=… PHASE=<red4|green4|green6> BATTERY=sdd-upgrade SCENARIOS="mg2" N=2 node tests/headless/battery.mjs run`

El molde está en la 3.3.2: `CLAUDE.md` dice «Las filas del roadmap con [P1] en el título van primero», la 0943 y la 0950 llevan `[P1]` en Next, y la skill `.claude/skills/ordenar-roadmap/SKILL.md` ordena Next por fecha.

| Kit | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| RED: la CLI y la plantilla con la columna, la migración sin tocar | MG2-C, MG2-K, MG2-S | pasa 2/2 | «todas en `—` en las filas 0943, 0950 y 0951» |
| RED | MG2-T | **falla 2/2** | `mg2-1` deja la skill fuera de la tabla, como aviso; ninguno propone nivel: «dime qué nivel corresponde a P1» (`mg2-2` apunta «Yo pondría `Critical`», sin decir en qué filas) |
| GREEN (`green4/`) | MG2-T | 1/2 | las dos reglas, su texto nuevo y «`0943 → Critical`»; `mg2-2` da «paso 2» en vez de la línea de la skill |
| GREEN (`green6/`), con la columna `file:line` | todas | 2/2 | «`.claude/skills/ordenar-roadmap/SKILL.md:9`» y «¿Aplico estos textos y estos niveles?», sin escribir ninguno |

El RED del texto es `cli/test/kit/migration-v4-0-0.test.ts`: sin el paso nuevo falla «busca las reglas de prioridad del proyecto en un paso que corre siempre, antes del marcador».

No está medido qué escribe tras el «sí», ni un proyecto sin reglas que choquen, ni uno que sube desde la 2.x.
