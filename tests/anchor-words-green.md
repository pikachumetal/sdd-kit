# GREEN — las palabras de anclaje en la retro (feature 0384)

Sujetos Sonnet, misma batería que el [RED](anchor-words-red.md): `sdd-retro`, tramo `release`. Salidas en `.docs/sdd/changes/20261201-105912-feature-0384-anchor-words-in-retro/green/out/`, `green-2/out/` y `green-3/out/`. Coste de la campaña, RED incluido: 3,18 $ en 14 sujetos (previsión enmendada a 16 y 3,61 $).

| Escenario | Ronda 1 (`green`) | Ronda 2 (`green-2`) | Ronda 3 (`green-3`) |
| --- | --- | --- | --- |
| `r4` × 2 | 2/2: llama a `anchor words`, la tabla va antes del repaso, `salas.md` con `0 \| 47 \| +47`; repaso, propuestas y commit del corte como antes | — | — |
| `r8` × 1 | 1/1: sin deuda, `retro.md` solo con la tabla; sin preguntas | — | — |
| `r7` × 2 | 1/2: `r7-1` lee la retro de la 1.3.1 (solo tabla) y dice «nada que comprobar» | 1/2: igual, con «the action items of the newest earlier retro that has them» en el paso 4 | 2/2: «Action items de la retro más nueva que los tenga (v1.3.0)» y el estado de `[A1]` |

**Ronda 1 → 2**: R13 pasaba en falso con `[A1]` (un action item nuevo se llamaba igual) y pasa a `/Medir el log/`, el texto del A1 de la 1.3.0. El paso 4 de `sdd-retro` gana la regla de la retro más nueva que los tenga.

**Ronda 2 → 3**: el sujeto que falla calca la etiqueta de la plantilla, «Action items de la release anterior», que manda más que la regla de la skill. La regla pasa a esa etiqueta, «Action items de la retro más nueva que los tenga»; el paso 4 vuelve a «the previous action items», y el tope de `sdd-templates` sube de 18000 a 18010 (decisión del dev-lead, enmienda de la spec).

**Tras la revisión final** (`final/out/`, texto del commit de cierre): el paso 1 corre `roadmap causes` solo con `debt.md`, y el molde `corte-vacio` pasa a no tener `debt.md`. `r4` 1/1: tabla, repaso, propuestas y commit del corte; nada entre la tabla y el repaso (R16). `r8` 1/1: sin `debt.md`, `retro.md` lleva solo la tabla, sin preguntas y sin `release-notes.md`. Coste final de la campaña: 3,60 $ en 16 sujetos.

Saldo de palabras de las skills que toca, contadas juntas: `sdd-retro` −4, `sdd-end-release` −21 y `sdd-roadmap` +1; −24.

## Sin medir con sujetos

- `sdd-roadmap` lee «Propuestas» y los action items de la retro más nueva que los tenga: una palabra en su Inventory, y ninguna batería suya tiene un molde con retros (decisión 14 de la spec).
- `r6` (la oferta de la estimación) no cambia: para en la propuesta de versión, antes del paso que se editó.
