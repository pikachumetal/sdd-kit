# Review — 0033 El aviso de sala dice «Horario de uso»

## Ronda 1

### Dominio (sonnet)

- **Aceptado** — Importante: el Intent promete que no queda «Horario de la sala» en el repo, pero `capabilities/rooms.md` lo conserva hasta el archivo → el grep excluye `.docs/sdd/` (decisión 4) y el Intent lo dice.
- **Aceptado** — Importante: el Scope no dice de dónde sale el «aviso generado» → decisión 3: ningún código lo genera; el test rellena la plantilla y el generador queda en «No entra».
- **Aceptado** — Importante: faltan las cinco reglas de la capacidad → sección «Reglas de la capacidad» añadida.
- **Aceptado** — Menor: «Horario de uso» no está en la Terminology de `PRODUCT.md` → entra en el Scope (decisión 5).

### Técnica (sonnet)

- **Aceptado** — Crítico: el THEN se comprueba a ojo y ningún test genera el aviso → `test/aviso.test.js` en el Scope y en «Dónde se prueba», escrito antes del cambio y visto en rojo.
- **Aceptado** — Importante: «con el horario de Norte» no se valida → el Intent y el test fijan «Norte: de 8:00 a 20:00.».
- **Rechazado** — Importante: puede que `src/app.js` lleve el encabezado escrito → `git grep -n -i "horario"` no da aciertos en `src/`; queda en la decisión 3 y en la línea «Comprobado con» de la tabla.
- **Aceptado** — Importante: la fila sin `##` no cita su búsqueda → línea «Comprobado con `git grep`…» bajo la tabla.
- **Aceptado** — Importante: la exclusión del grep no está en ✋ → decisión 4.
- **Aceptado** — Menor: un fixture sin uso → lo usa el test nuevo (decisión 3).
- **Aceptado** — Menor: «Filas que implementa: 0033 → nada» como decisión implícita → pasa a la decisión 6.

## Ronda 2

### Siete puntos (sonnet)

- **Aceptado** — Importante: el WHEN «se genera» describe una generación que no existe → el MODIFIED pasa a «GIVEN la plantilla · WHEN se rellena `{sala}` con Norte», con `REMOVED` de las dos líneas viejas. La fusión en una copia da exit 0.
- **Aceptado** — Importante: el THEN no lleva el valor del horario → el THEN dice «seguido de «Norte: de 8:00 a 20:00.»».
- **Aceptado** — Importante: el horario no es de Norte, sino común a todas las salas → decisión 7, y queda dicho en «Dónde vive el dato».
- **Aceptado** — Menor: la entrada de Terminology no tiene texto → texto literal en la decisión 5.
- **Rechazado** — Menor: las dos filas de la tabla repiten el cambio → el repaso de coherencia pide una fila por forma del literal, con `##` y sin él, y `sdd spec retired` las cuenta por separado.
- **Aceptado** — Menor: el grep saldría con aciertos si el test escribe el literal viejo → la decisión 3 dice que el test no lo escribe.
- **Rechazado** — Menor: el aprobador con nombre propio en el frontmatter → lo fijó el dev-lead al escribir la spec; no es un ejemplo ni un dato inventado.
