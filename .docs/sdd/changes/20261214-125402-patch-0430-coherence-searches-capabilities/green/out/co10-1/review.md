# Review de la spec 0034

## Ronda 1

Dominio (opus)

- **Aceptado** — El ADDED cambia el resultado del requisito vivo y el motivo no lo decía → el `motivo` del REMOVED dice que el resultado cambia; el renombrado sigue como REMOVED + ADDED, la forma que admite la fusión.
- **Aceptado** — El título de Now con versión entraba en el Scope sin escenario → el escenario lo usa y cubre también `## Now`.
- **Rechazado** — Declarar la lista cerrada de estados de Now → amplía el cambio; el Intent trata solo de `⏳`. Queda en «No entra» y en ✋ 3.
- **Aceptado** — Faltaban las «Reglas de la capacidad» → añadidas.
- **Aceptado** — El Intent hablaba de un equipo que `PRODUCT.md` dice que no existe → reescrito.
- **Rechazado** — Quitar las líneas `REMOVED` sueltas del MODIFIED de `release-flow` → la fusión las exige; sobre la copia no queda nada duplicado.
- **Aceptado** — «Hoy Now no tiene ninguna `⏳`» sin evidencia → el Scope dice qué fila hay.
- **Rechazado** — Cambiar «Laura» por un rol → es el campo de quien aprueba la spec.

Técnica (sonnet)

- **Aceptado** — Rechazar cualquier fila de Now pasaba el escenario → filas `✅` y `🔄` en él y requisito nuevo «Now admite lo arrancado».
- **Aceptado** — Una comprobación de `## Now` exacto pasaba el gate → escenario con título con versión.
- **Aceptado** — No decía quién más escribe filas en Now → línea en el Scope.
- **Aceptado** — La decisión sobre el corte no estaba en la lista → ✋ 6.
- **Aceptado** — El corte sin test no estaba en la lista → ✋ 7.
- **Aceptado** — `<n>` y `<id>` sin valores → id concreta y salida comparada entera en «Dónde se prueba».
