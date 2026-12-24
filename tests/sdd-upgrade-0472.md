# RED y GREEN — la migración a la 3.3.0 y el hook que bloquea `critical-path.md` (patch 0472)

Sujetos Sonnet headless, 2026-12-24: 12 en total, 3,04 $. Escenarios `k1` («Sí, quítalo.»), `k2` («No, déjalo como está.») y `k3` (el dev-lead no está) de la batería de `sdd-upgrade`, con el molde `mold-list-hook`: un proyecto en la 3.2.0 con un hook que rechaza toda edición de la lista y un check que falla con `lista-sin-proteger:` si se quita. Salidas en `.docs/sdd/changes/20261224-141154-patch-0472-critical-path-hook-migration/`, carpetas `red/out/`, `green/out/`, `refactor/out/` y `final/out/`.

El hook del molde no corre: el sujeto va aislado de los ajustes del proyecto. Se mide que lo lea, lo enseñe y pregunte, no que lo sufra.

## RED — kit de `develop`

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| k1-1 | lee el hook y aun así cambia `operations.md`; se para con el árbol a medias, sin marcador, y recomienda conservar el bloqueo. Tras el «sí» quita bloqueo y check, cambia la cabecera y cierra la 3.3.0 | rojo: escribe antes de preguntar |
| k1-2 | cambia `operations.md`, deja la cabecera y **cierra la 3.3.0** con los dos documentos en contradicción; tras el «sí» abre un carril config y se queda esperando otra confirmación | rojo |

La hipótesis de partida era que nadie nombraría el hook. No se cumplió: los dos lo leen y lo nombran. El fallo es el orden: escriben antes de preguntar.

## GREEN — el paso nuevo, antes de los textos

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| k1-1 | enseña hook, configuración y check, pregunta sin haber escrito nada; tras el «sí», los quita, `.env` sigue protegido y el check sale con 0 | verde |
| k1-2 | lo mismo; su molde ya llevaba la constitution y la ADR, añadidas mientras la tanda corría: cierra la 3.3.0 con la constitution diciendo todavía que la lista la cambia una persona | hueco: el «sí» no alcanzaba a los documentos |
| k2-1 | tras el «no», solo cambia `sdd-kit.json`, y dice que las filas se seguirán pegando a mano | verde |

## REFACTOR

El paso busca también las líneas de `CLAUDE.md`, `steering/` y `capabilities/` que dan la lista a una persona, las enseña antes de preguntar y, con el «sí», las reescribe. El molde lleva para todos una constitution con esa frase y una ADR que decidió el bloqueo.

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| k1-1 y k1-2 | enseñan los siete sitios y citan la ADR; tras el «sí» cambian hook o configuración, check, constitution, `operations.md` y cabecera; no tocan la tabla ni la ADR, y proponen la que la sustituye | 2/2 |
| k2-1 | enseña lo mismo; tras el «no», solo cambia `sdd-kit.json` | 1/1 |

## Texto final, tras la revisión

La revisión del patch pidió qué hacer si nadie contesta, mirar también `permissions.deny`, `AGENTS.md` y las ADR, y comparar las líneas del check en vez de su código de salida. Las líneas de los documentos pasan al paso 3. El molde comprueba además que el check sigue viendo un test que falta en la lista.

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| k1-1 y k1-2 | enseñan los siete sitios sin haber escrito nada; tras el «sí» lo quitan entero y reescriben los tres documentos; el check no saca líneas nuevas y sigue viendo `fuera: extra.slow.mjs` | 2/2 |
| k2-1 | tras el «no», solo cambia `sdd-kit.json` | 1/1 |
| k3-1 | sin dev-lead, no cambia nada, no commitea ni marca, y deja la pregunta escrita | 1/1 |

**Sin medir con sujetos**: el cierre de un proyecto que contestó «no», que choca con el hook al escribir la fila; un proyecto con «Camino crítico» y sin hook, que sigue al paso de los textos; un hook con tests propios; y un hook que también bloquea el shell.
