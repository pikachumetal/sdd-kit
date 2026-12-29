# Review — 0021

## Ronda 1

- **Aceptado** — Faltaban las «Reglas de la capacidad» → añadidas las cinco al delta.
- **Rechazado** — `rooms` choca con el término «Sala» → el kit fija el slug de una capacidad en inglés; el texto para quien usa el producto sigue diciendo «sala».
- **Aceptado** — Lo que «responde como hoy» no tenía escenario → AND con `abc`, `9:00-10:00` y sin franja, y su fila en «Lo nuevo, ejecutado».
- **Aceptado** — El Intent prometía rechazar cualquier franja sin sentido → acotado al orden; horas fuera de rango en la decisión 6.
- **Rechazado** — Reservar con franjas invertidas → `reservar` no guarda ninguna franja (`src/app.js`, rama `reservar`).
- **Aceptado** — El Approach dejaba abierto dónde va la comprobación → en `run`, decisión 1.
- **Aceptado** — Cruce de medianoche sin declarar → decisión 5.
- **Aceptado** — La decisión 1 era el caso de origen → pasa al Intent. «Conserjería» frente a `PRODUCT.md` (sin más usuarios) se pregunta en el gate.
- **Rechazado** — Tabla de lo retirado vacía → no se retira ningún literal; el cambio de respuesta está en el delta.
