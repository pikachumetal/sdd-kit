# RED — las palabras de anclaje en la retro (feature 0384)

Batería de `sdd-retro`, tramo `release`, con el kit de la Task 1: el verbo `sdd anchor words` existe y las skills aún no lo nombran. Sujetos Sonnet, n = 1. Salidas en `.docs/sdd/changes/20261201-105912-feature-0384-anchor-words-in-retro/red/out/`, `red-r7/out/` y `red-r8/out/`. Coste: 1,08 $ en 5 sujetos.

| Escenario | R12 Palabras | R14 Verbo | R7 Solo palabras | R13 Action items | Lo que pasó |
| --- | --- | --- | --- | --- | --- |
| `r4` × 1 | rojo | rojo | — | — | `retro.md` lleva el repaso y las propuestas, sin tabla de palabras; no llama al verbo |
| `r7` × 1 (`red-r7`) | rojo | rojo | — | verde | estimación y `[A1]` de la 1.3.0 aunque la 1.3.1 no tiene action items; sin tabla |
| `r8` × 1 (`red-r8`) | rojo | rojo | rojo | — | sin deuda no escribe `retro.md`: el corte sigue a merge y tag y ofrece la estimación |

**R13 sale limpia en el RED**: con el texto de hoy («the state of the previous action items»), el sujeto ya toma `[A1]` de la retro que los tiene. La edición del paso 4 se queda porque no cuesta palabras (−6 junto con la frase que sale) y deja el texto igual que la conducta; el GREEN la vuelve a medir.

## Arnés corregido durante el RED

- `r4`, `r6` y `r7` de la primera tanda (`red/out/`): R12 pasaba en vacío, porque `\|` se compila como alternancia. Pasa a `[\|]`, y el veredicto de `r4` se recalcula sobre las mismas salidas.
- `r7` de la primera tanda: R10 caía porque el walkthrough de la 0040 entraba en el tag `v1.3.0`, y `estimation report --release 1.4.0` daba «Sin cierres». El walkthrough pasa al segundo commit, y `r7` se relanza en `red-r7/`.
- `r6` no llega a la retro: sin versión confirmada para en la propuesta, que es lo que mide su R8. La retro sin deuda la mide el escenario nuevo `r8`, con la 1.4.0 confirmada.
