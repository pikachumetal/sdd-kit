# Review de spec — 0011

## Ronda 1

- **Aceptado** — Crítico · Delta, «Anular una reserva» · con `--como cliente`, `anuladas` enseñaba quién anuló, y la spec decía que el cliente no lo ve · AND nuevo: con `--como cliente`, `anuladas` lista `Norte lun — anulada`, y decisión 2.
- **Aceptado** — Importante · Scope · `anuladas` no estaba en «Dónde se prueba» · línea añadida.
- **Rechazado** — Menor · Approach · pedir un fichero de roles → la app no tiene usuarios (decisión 1).

## Ronda 2

- **Aceptado** — Crítico · Reglas de la capacidad · faltaban las cinco reglas y dónde vive la anulación → sección «Reglas de la capacidad — reservas» y decisión 11 (en memoria, como hoy).
- **Aceptado** — Crítico · Intent y «Listar reservas anuladas» · «quién anuló» es siempre `responsable`, el escenario pasaba con texto fijo → el Intent ya no promete trazabilidad, sin `voidedBy`, decisión 5 reescrita.
- **Aceptado** — Importante · «Anular una reserva» · «queda anulada» y «sigue activa» no se observaban → cada THEN y AND lo comprueba con `anuladas --como responsable`.
- **Aceptado** — Importante · Decisión 6 · su premisa contradecía `PRODUCT.md` y faltaba que el cliente ve todas las anuladas → decisión 6 corregida y decisión 7.
- **Aceptado** — Importante · Capacidades · «booking» es término a evitar → capacidad `reservas`; identificadores del código en inglés, declarado en «Idioma de los nombres».
- **Aceptado** — Importante · Delta · faltaban `--como admin`, reserva ya anulada y reserva inexistente → tres AND nuevos y decisiones 4, 9 y 10.
- **Aceptado** — Importante · Lo que se retira · no decía qué tests llaman a `anular` sin rol → ninguno, comprobado con `git grep`, en la fila y en la decisión 4.
- **Aceptado** — Importante · Approach · `anuladas` no aparecía → párrafo de `anuladas` en el Approach.
- **Rechazado** — Importante · Aprobaciones · «Laura» como aprobadora → no es un ejemplo: es la dev-lead que fijó la entrevista y quien aprueba.
- **Aceptado en parte** — Menor · ✋ y `review.md` · el bloque no recogía la ronda 2 → línea de la ronda 2 añadida al bloque; la sección citada en la ronda 1 era la correcta cuando se escribió (entonces había un solo requisito).
