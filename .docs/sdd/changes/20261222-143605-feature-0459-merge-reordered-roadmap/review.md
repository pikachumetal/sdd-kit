# Review de la spec

## Ronda 1

- **Aceptado** — Crítico: la exención por trozo perdona un reordenado en `Next` si el trozo cruza secciones → la sección se decide por fila, con escenario y unitario del cruce.
- **Rechazado** — Crítico: `sort` podría mover filas entre marcas de conflicto en `--sync` → `mergeRowsById` no escribe el fichero si algún trozo queda sin unir; el Approach lo dice.
- **Aceptado** — `sort` mueve filas entre secciones → `sort` solo corre tras un reordenado perdonado, y Scope, delta y ✋ dicen que es sobre todo el fichero.
- **Aceptado** — `sort` cambiaba el orden «destino primero» de dos requisitos vigentes → `sort` solo corre en el caso que hoy es conflicto, así que ningún requisito vigente cambia.
- **Aceptado** — el escenario podía pasar sin el cambio → GIVEN con filas concretas y reordenado en la rama.
- **Aceptado** — sin complemento si `sort` no puede → es conflicto.
- **Aceptado** — faltaban las reglas de la capacidad → añadidas.
- **Aceptado** — el test lento se borra y no cubría `Later` → unitarios de la regla en la base, con `Later`; el borrado va a ✋.
- **Aceptado** — la corrección de la fila de deuda no tenía efecto → queda en el walkthrough.

## Ronda 2

- **Aceptado** — no se decía en qué versión se mira la sección → una fila que cambia de sección es borrado y alta; caso en el unitario.
- **Aceptado** — `## Now` puede llevar versión → cualquier título `## Now`, con unitario.
- **Aceptado** — se perdía la prioridad puesta a mano en `Now` → solo se mueven las filas cuyo Estado cambió.
- **Aceptado** — git puede partir un movimiento en dos trozos → el requisito se acota al trozo en conflicto; fuera, como hoy.
- **Aceptado** — las causas de `sort` no son las de `check` → ✋ 4 y THEN corregidos.
- **Aceptado** — faltaba el escenario de «no ordena» → AND y caso, y ✋ 2 con la condición del Approach.
- **Aceptado** — faltaba qué sale (Art. I) → «nada», con su motivo.
- **Aceptado** — el escenario no fijaba el orden → orden exacto.
- **Rechazado** — Menor: el conflicto no dice por qué `sort` abortó → solo pasa con un roadmap ya inválido, y `sdd roadmap check` da la línea; ✋ 4 lo declara.
