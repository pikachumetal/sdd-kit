# Review — spec 0020

## Ronda 1

Un revisor (sonnet, siete puntos): alcance ~5 líneas, sin MODIFIED.

- **Aceptado** — Crítico 1: la THEN no se cumple solo cambiando `base`; no existe `exportar` → Decisión 4 de ✋ lo deja abierto para el usuario; no reescribo la decisión central sin él.
- **Aceptado** — Crítico 2: el Intent dice que `exportar` existe hoy y el código no lo tiene → mismo punto abierto (✋ 4).
- **Aceptado** — Importante 3 (formato fijado por la THEN, GIVEN sin franja), 4 (escenario de `out/` ausente) → pendientes de la decisión 4: se escriben según lo que elija el usuario.
- **Aceptado** — Importante 5: consumidores de `base` listados → ✋ 2.
- **Rechazado** — Importante 6: `reservas.csv`/CSV ya están en el código actual (`exportPath`); la capacidad `export` y el test sí van en ✋ 2–3.
- **Aceptado** — Menor 7: destino de la fila y fila del test → tabla de retiros.
- **Rechazado** — Menor 8: el comando es `sdd capability merge` sobre una copia, resultado literal en ✋ 3.
- **Aceptado** — Menor 9: no se aprueba con la decisión 4 abierta.
