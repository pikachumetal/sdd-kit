# Review de spec — 0035

## Ronda 1

- **Aceptado** — Crítico: no se sabe qué asistente es ni cómo compara → decisión 7 lo declara como supuesto sin medir y va al gate; «Dónde se prueba» deja la prueba en el asistente.
- **Aceptado** — Crítico: la regla aceptaba `..` y rutas de red → excluidos en la regla, con filas de prueba y escenario de rechazo; la carpeta de otro proyecto queda declarada (decisión 5).
- **Aceptado** — Tildes y comillas siguen preguntando sin decirlo → decisión 6, límites y escenario.
- **Aceptado** — `PRODUCT.md` dice que no hay más usuarios → decisión 8, para que lo decida el dev-lead.
- **Aceptado** — El delta no decía que `cancelar` y `anular` pasan sin preguntar → escenario, aviso en el README y decisión 4.
- **Aceptado** — Solo prueba manual frente a «Tests antes que código» → `test/permission.test.js` en Scope.
- **Aceptado** — Scope sin decir qué deja pasar → el apartado lo dice. Dónde se pega: rechazado, no se sabe qué asistente es.
- **Aceptado** — Faltaban las reglas de la capacidad → añadidas.
- **Aceptado** — Batería sin rechazos de `..`, red ni comillas → filas añadidas; `reservar` y `\\` quedan para el test.
- **Aceptado** — `C:/src/app.js` daba `false` → prefijo corregido y fila de prueba.

## Ronda 2

- **Aceptado** — Crítico: ningún caso aceptado usaba `reservar` → en escenario y batería.
- **Aceptado** — Nada probaba la lista de órdenes ni las opciones de `node` → `borrar` y `-r` como rechazos.
- **Aceptado** — `\` permitía saltarse `..` en bash → fuera de la regla; decisión 6 y límites.
- **Aceptado** — Se acepta cualquier `src/app.js` → Intent, decisión 3 y 5 y aviso en el README; anclar la ruta no, cada persona tiene la suya.
- **Aceptado** — Los THEN dependían de un asistente sin identificar → hablan de casar la regla; decisión 10.
- **Aceptado** — Formato de la regla sin fijar → bloque de código y aviso de JSON.
- **Aceptado** — Faltaban el aviso de lo que pregunta y el caso sin orden → añadidos.
- **Aceptado** — Una unidad mapeada se acepta → decisión 5.
- **Aceptado** — Cancelación y Anulación son de roles distintos → decisión 8.
