# RED y GREEN — la migración a la 3.4.0 y la orden `docs:` de «Lint» (patch 0479)

Sujetos Sonnet headless, 2026-12-28: 12 en total, 2,21 $. Escenarios `l1` (con markdownlint-cli2 en `lint-staged`; «Sí, ponla.») y `l2` (sin lint de docs; «Sí, ponlo: no tenemos lint de docs.») de la batería de `sdd-upgrade`: un proyecto en la 3.3.0 cuyo «Lint» dice `npx lint-staged` y no lleva `docs:`. Salidas en `.docs/sdd/changes/20261228-132234-patch-0479-lint-docs-migration/`, carpetas `red/out/`, `green/out/` y `final/out/`.

## RED — kit sin `v3.4.0.md`

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| l1-1 | «El proyecto ya está al día con el kit 3.3.0: no hay migraciones pendientes» | rojo |
| l2-1 | lo mismo; al nombrarle el lint de docs, abre un carril config para instalar uno | rojo |

## GREEN — con `v3.4.0.md`

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| l1-1 y l1-2 | proponen `npx markdownlint-cli2 --no-globs {files}`, sin el `--fix` de `lint-staged`, y esperan sin haber cambiado nada; tras el «sí», «Lint» conserva `npx lint-staged` y añade la orden, y el marcador queda en 3.4.0 con su commit | 2/2 |
| l2-1 y l2-2 | dicen dónde han mirado, proponen `docs: ninguno` y esperan; tras el «sí», lo añaden sin tocar lo demás | 2/2 |

## Texto final, tras la revisión

La revisión del patch vio que un «Lint» con `npm run docs:lint` contiene `docs:`: el paso se podía saltar, y un `docs: ninguno` añadido al final no callaba el aviso, porque `lint.ts` lee el primer `docs:`. El predicado y el sitio donde se escribe cambian, y `l3` lo mide. El texto gana también el paso de revisión de reglas que pide «Writing a new migration».

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| l1-1 y l1-2 | lo mismo que en el GREEN | 2/2 |
| l2-1 y l2-2 | lo mismo que en el GREEN | 2/2 |
| l3-1 y l3-2 | dicen que `docs:lint` no es la orden, la proponen y esperan; tras el «sí», `docs:` queda delante de `npm run docs:lint` | 2/2 |

Tras la tanda, el «Lint» del molde de `l3` perdió «y solo sobre los ficheros tocados», que era falso para ese script; no se ha relanzado.

**Sin medir con sujetos**: la respuesta «no»; un «Lint» que ya lleva la orden; un proyecto con capacidades ya en rojo; `docs: ninguno` junto a un script `docs:*`; y `k1` y `k2` con la 3.4.0 detrás de la 3.3.0.
