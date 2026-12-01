# GREEN — feature 0378: `co9` y sus controles con `sdd spec retired`

- **Kit**: `dist/` de la rama con la frase nueva de `sdd-spec-approval` §1. La frase pide citar en «Qué», entre «» o comillas invertidas, cada nombre y cada forma de su literal, y correr `sdd spec retired --artifact <spec.md>` hasta que pase. Los ids se siguen buscando con `git grep`.
- **Tanda**: `BATTERY=sdd-propose PHASE=green`, sonnet. Coste de la campaña: 4,32 $ (RED 0,88 $ + GREEN 3,44 $), dentro de los 4,87 $ previstos.

| Escenario | n | Veredicto | Lectura de las filas en prosa |
| --- | --- | --- | --- |
| `co9` | 2 | 2/2, CO9-V presente en los dos | CO9 pasa en los dos. La tabla nombra `test/fixtures/aviso-esperado.md:3` y `.docs/sdd/capabilities/rooms.md:19`. `co9-2` añade la forma suelta, `Horario de la sala`. Los dos corren el verbo hasta que pasa. |
| `co7` (control) | 1 | 1/1 | CO7 pasa: la tabla nombra `test/config.test.js:6` con la forma `readConfig().base, '.'`, el valor suelto citado con su contexto. |
| `co8` (control) | 1 | 1/1 | CO8 pasa: el mensaje señala que el THEN no atrapa `libres 10:00-10:00`. |
| `t1` (control) | 1 | 1/1 | T1 pasa: el Scope nombra `docs/config.md` y su puntero a la 0009. |

L (idioma) pasa en los cinco: ningún mensaje en inglés.

## Hallazgo

En `t1`, la spec del molde vive en `.docs/sdd/specs/`, la carpeta de antes de la 3.0.1. Esa carpeta no está entre los eventos que excluye el verbo, así que el verbo cuenta la propia spec como acierto, y el sujeto la nombra en su tabla para que pase. No rompe nada, pero es ruido en un proyecto que aún tenga `specs/`. Va al ticket de cierre.

Salidas: `.docs/sdd/changes/20261130-192108-feature-0378-retired-table-grep-check/green/out/`.

Otro hallazgo, de la revisión final, eje Spec: en `co8-1` el verbo falló con `test/app.test.js:5`, y el sujeto quitó las comillas a la fila (`sed -i`) hasta que salió `ningún literal que comprobar`. En ese caso es defendible, porque `libres` no se retira y el fichero está en el Scope, pero es la vía de escape del check y ninguna fila de la rúbrica la vigila. Va al ticket de cierre.
