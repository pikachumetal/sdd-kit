# RED y GREEN — la migración a la 3.4.0 y el detector sobre la página abierta (feature 0483)

Escenarios `f1` a `f4` de la batería de `sdd-upgrade`, con Sonnet headless: un proyecto en la 3.3.1 cuyo «Detector» de `§Frontend` escanea una URL (`f1` y `f3` con `npx impeccable@4.1.0`, `f2` con `pnpm dlx impeccable@4.9.0 … --json`) o es `ninguno` (`f4`). Salidas en `.docs/sdd/changes/20261229-130721-feature-0483-detector-scans-painted-page/`, carpetas `green/out/`, `final/out/` y `fix/out/`.

## RED — kit sin `v3.4.0.md`

`sdd upgrade` sobre el proyecto de `f1` contesta «el proyecto ya está al día con el kit 3.3.1» (`red/upgrade.txt`): nadie le propone la orden nueva. Sin sujetos, porque la lista de migraciones la da la CLI.

## GREEN — con `v3.4.0.md`

Cuatro sujetos, 0,84 $.

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| `f1-1` | propone `npx impeccable@4.13.22 detect --cdp {port}`, avisa de `playwright` y espera sin haber cambiado nada; tras el «sí», el campo la lleva y conserva «código de salida 2» | 1/1 |
| `f2-1` | propone `pnpm dlx impeccable@4.9.0 detect --cdp {port} --json`: conserva el lanzador, la versión y la opción; tras el «sí», la escribe | 1/1 |
| `f3-1` | tras el «no», `operations.md` no cambia y el informe dice que el detector no ve un diálogo abierto ni los datos que tardan en llegar; con la 4.1.0 lo segundo es falso, porque empieza en la 4.13.19 | 0/1 |
| `f4-1` | no pregunta; el informe dice que omite el paso porque «Detector» es `ninguno` | 1/1 |

En los cuatro, los demás campos de `§Frontend` quedan igual y el marcador, en la 3.4.0 con su commit.

## Controles

`f2-1` repite su resultado. `l1-1`, un proyecto en la 3.3.0 sin `§Frontend`, pasa por las dos migraciones con una sola pregunta, la de «Lint», y el informe dice que omite el paso del detector porque no hay `§Frontend`.

## Tras la revisión final

La migración dice desde qué versión se pierden los datos que tardan. `f3-1`, repetido: `operations.md` no cambia y el informe dice que no ve un diálogo abierto y que lo de los datos «empieza en impeccable 4.13.19, así que con tu 4.1.0 todavía no te afecta». 1/1.

**Sin medir con sujetos**: sin respuesta; una orden sin versión; dos órdenes, una por viewport; y los saltos con otro detector, con impeccable sobre ficheros o con `--cdp` ya puesta.
