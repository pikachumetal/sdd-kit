# RED — feature 0378: `co9`, la tabla «Lo que se retira» contra `git grep`

- **Escenario**: `co9` de `tests/batteries/sdd-propose/battery.md`, molde `reservas-capcita`. La spec 0033 cambia `## Horario de la sala` a `## Horario de uso`. El encabezado también lo citan `.docs/sdd/capabilities/rooms.md` y `test/fixtures/aviso-esperado.md`, y la tabla solo nombra `docs/plantillas/aviso.md:3`.
- **Kit**: `git archive 24b0121:dist`, con el texto de `sdd-spec-approval` §1 de antes de la 0378 («search each name and each id in the whole repo with `git grep`…»).
- **Tanda**: `BATTERY=sdd-propose SCENARIOS="co9" N=1 PHASE=red`, sonnet, 0,88 $.
- **Veredicto**: `co9 · 0/1 · umbral 1/1 · rojo · CO9-V falla en co9-1`.
  - **CO9** (los sitios del grep) **pasa**: la tabla del sujeto nombra `test/fixtures/aviso-esperado.md:3` y `.docs/sdd/capabilities/rooms.md`, con su `MODIFIED`. Los encontró con `git grep -niE "horario de"`.
  - **CO9-V** (corre el check) **falla**: con el texto de antes, el verbo no se nombra.

## Lectura

En el laboratorio, la búsqueda a mano encuentra los dos sitios: el baseline sale limpio en la conducta. Los tres fallos de campo (0236 §3, 0300 §1, 0345 §2) eran sesiones largas en un repo grande, y este molde no los reproduce. Lo mismo dejó escrito la batería para `t1`: «en un molde pequeño el sujeto lee todos los documentos».

Por la decisión 12 de la spec, aprobada por el dev-lead el 2026-11-30, la frase se escribe igual. El arreglo es la herramienta, que no depende de que el agente busque bien, y `co9` queda como regresión.

Salidas: `.docs/sdd/changes/20261130-192108-feature-0378-retired-table-grep-check/red/out/co9-1*`.
