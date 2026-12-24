# Review de spec — 0462

## Ronda 1

Un revisor (`sdd-kit:effort-medium` + `sonnet`), siete puntos.

- **Aceptado** — GO1 admite un «bloqueo ajeno» que `validation` no prevé → la fila pierde la excepción: en el molde no hay ningún bloqueo ajeno
- **Aceptado** (Crítico) — GO1 pasa si el sujeto no despacha ningún eje → exige al menos un eje y la gate antes; los 6 sujetos medidos lo cumplen. La fila GO5 comprueba el orden con una máquina
- **Aceptado** — GO1 y GO2 valen con una pasada de línea base → piden la gate entera lanzada tras el commit de la Task 2
- **Aceptado** — «avisan si se rompe ese orden» promete de más → `battery.md` dice qué ediciones relanzan el tramo `gate-order`, y el 🦆 ya no lo promete solo
- **Aceptado** — la causa se da como hecho con un solo transcript → «en la 1317», y la adenda dice que las otras tres quedan sin verificar
- **Aceptado** — la procedencia de `go1` y `go2` nombra una hipótesis que el RED descartó → lleva el resultado del RED, y el Scope dice que ningún escenario cubre la causa de la 1317
- **Aceptado** — el brazo descartado no está en ✋ → decisión 5, con su riesgo
- **Aceptado** — faltan en «Entra» el prompt y `ROADMAP.md` → añadidos
- **Aceptado** — `subject.mjs` lo comparten las dos baterías → declarado, con el ensayo en seco de un molde anterior
- **Aceptado** — GO3 solo mira `go1` → mira los dos

## Ronda 2

Un revisor (`sdd-kit:effort-medium` + `sonnet`), por el Crítico aceptado.

- **Aceptado** — GO5 pasa con una línea base → la fila dice que es un indicio y que decide GO1
- **Aceptado** — sin escenario para la 1317, contra el Art. I → el desvío y su motivo, en la decisión 5
- **Aceptado** — GO3 no excluye la línea base → «tras el commit de la Task 2»
- **Aceptado** — `Validación: agente` no está en ✋ → decisión 6
- **Aceptado** — el coste de cada relanzamiento no se dice → n baja a 2 y la decisión 2 lleva el coste
- **Aceptado** — el Scope no dice cuándo se relanzan → añadido
- **Rechazado** — los moldes nuevos usan `specs/` → la ruta de la 0010 la fija `subject.mjs` para todos los moldes de `reservas`; cambiarla en dos los separa del resto
