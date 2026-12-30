# Review de spec — 0021

## Ronda 1

- **Aceptado** — Crítico: faltaban las «Reglas de la capacidad» → añadidas las cinco.
- **Aceptado** — `freeRooms` en el Scope aunque no cambia → Scope y tabla dejan solo `run('libres', …)`; `freeRooms` no se exporta.
- **Aceptado** — La batería no exigía el mensaje nuevo → «Debe cumplirse» recoge el rechazo y «Debe fallar», los casos válidos.
- **Aceptado** — No se decía cómo comparar las horas → en minutos, con el escenario `9:00-10:00`; una franja ilegible se comporta como hoy.
- **Rechazado** — Usar `salas` como slug → la plantilla de capacidad del kit pide el slug en inglés y el contenido en castellano.
- **Aceptado** — Modo `full` frente al artículo 1 (bugs deterministas por patch) → se plantea en ✋.
- **Aceptado** — La atribución a «conserjería» no casa con `PRODUCT.md` (un solo usuario) → quitada; el caso pasa a Intent con las dos franjas.
- **Aceptado** — Lugar de la comprobación y cruce de medianoche sin declarar → decisiones 4 y 6.
- **Aceptado** — El escenario no decía qué día consulta `libres` → aclarado en el GIVEN.
- **Rechazado** — Validar también la franja al reservar → `reservar` hoy no recibe ninguna franja.

## Ronda 2

- **Aceptado** — `libres abc` sin escenario → añadido al delta y a la batería.
- **Aceptado** — Límite y aviso contradecían el caso ilegible → acotados a la forma de hora.
- **Aceptado** — No se definía qué se lee como hora → forma fijada en la decisión 5 y en Approach; escenario de franja ausente.
- **Aceptado** — `22:00-00:00` sin escenario → añadido.
- **Rechazado** — La columna «Debe fallar» se lee al revés → el nombre lo fija la plantilla; la celda ya dice que ninguno se rechaza.
- **Aceptado** — No se decía de dónde sale la reserva → es la sembrada en `src/app.js`; está en el GIVEN y en la batería.
- **Aceptado** — Solapes y reglas de `rooms` fuera de ✋ → decisión 7.
