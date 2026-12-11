## Ronda 1

- **Rechazado** — Importante: el «antes:» de la cabecera `MODIFIED` no es el nombre vivo y el merge puede buscar un requisito que no existe → la plantilla prevé «(antes: "<la cláusula que cambia>" — opcional)», y `sdd capability merge` sobre la copia dio «sustituido», exit 0 (decisión 9)
- **Aceptado** — Importante: «la fila de la revisión final no está a 0» se cumple con `co4 N=1` sin controles, el caso de la 0074 → la fila de la revisión final cita `c3` con `N` ≥ 1, en el AND del delta y en CO4 (decisión 7)
- **Aceptado** — Importante: el tope sin cambio no tiene medida ni decisión en ✋ → decisión 10 y la fila de «Topes de palabras» dicen que 17949 es antes del cambio y que el tope no sube
- **Aceptado** — Importante: el RED por lectura es una excepción al Art. I sin aprobación del dev-lead → la decisión 6 la marca como excepción que se aprueba con la spec, y con «Cambios» se mide el RED con sujetos
- **Aceptado** — Importante: no está claro dónde vive `c3`, porque `aviso-cierre/battery.md` no está en el Scope → decisión 5 y Scope: es la cadena que escribe `s.put` en `subject.mjs:147`
- **Aceptado** — Importante: `ROADMAP.md`, `debt.md` y `dist/` no están en el Scope, y no consta `sdd spec retired` ni el `git grep` en `cli/` y `scripts/` → decisiones 9 y 11
- **Rechazado** — Menor: las columnas Procedencia y Origen están cruzadas → la fila de Procedencia es la de la batería de `sdd-propose` (`battery.md:282`), y Origen lleva la ruta de la regla, como pide la plantilla
- **Rechazado** — Menor: la exclusión de la 0421 no está en ✋ → la fija el prompt de arranque («Fuera de alcance»), no es una decisión mía
- **Rechazado** — Menor: falta «Reglas de la capacidad» para el límite `N` ≥ 1 → es un criterio de la batería, no una regla de producto; el delta no trae datos, nombres, topes ni avisos nuevos
- **Aceptado** — Menor: falta qué escenario ve cada etiqueta → «Dónde se prueba»: las dos etiquetas → `co4`, con `c3` en su fila
