# Review de la spec — feature 0435

## Ronda 1

Dos revisores en Sonnet, effort medium: dominio (puntos 1, 3, 3 bis, 5, 5 bis y 7) y técnica (2, 4 y 6).

### Dominio

- **Aceptado** — Crítico · Art. IX: la fila «Only what they said…» citaba la procedencia de las secciones, y su regla es «Lo que elige el agente va como suyo» de `sdd-grilling` → procedencia corregida; la regla de las secciones, en fila propia con «¿va bien?», y `pb-c` al GREEN.
- **Aceptado** — Crítico · Art. IX: falta la fila de «Any choice you make goes in the design as your call…» → fila añadida.
- **Aceptado** — Crítico · Art. IX: «Lay out the approaches» lleva tres reglas de `sdd-grilling` sin fila (pensar varias ideas, alternativas reales, la recomendada con razón; el número de alternativas) → tres filas añadidas y `g3` al GREEN.
- **Aceptado** — Crítico · Art. IX: «Get them describing» lleva también «Descubrimiento abierto» → fila añadida; se mide con `p1`, `g3` y `g6`, porque `g2`, `g5` y `g8` arrancan `sdd-init`, que no carga la skill (decisión 10).
- **Aceptado** — Importante: el ejemplo de la votación es la regla «Escena con datos» → fila añadida y `g6` al GREEN.
- **Aceptado** — Importante: «Ask a question only when…» y «Never ask what the project… already answers» llevan la regla del montón «answered» → dos filas con `iq1`.
- **Aceptado** — Importante: los escenarios nuevos no estaban en la previsión → previsión recalculada: 80 sujetos, 18,75 $ (GREEN 16 sujetos, 3,75 $).
- **Rechazado** — Menor: la columna Destino dice «RED y GREEN» sin RED → es la forma que lee `measured-rules.test.ts`; la decisión 10 dice que `green.md` cita el RED de cada procedencia.
- **Aceptado** — Menor: el Intent decía que `kit:copies` «la da por propia» → «da rojo y pide pasarla a `own`».
- **Aceptado** — Menor: el Scope no decía quién mueve la fila 0435 ni si cambian las tablas de procedencia → «No entra»: la fila la mueve el cierre y las tablas no se editan.

### Técnica

- **Aceptado** — Crítico: las comprobaciones de 70 y 30 caracteres son línea a línea y cambiar el corte de línea las burla → decisión 3: tramos de 8 palabras con el texto normalizado, script de la feature con su salida «0 tramos» guardada.
- **Aceptado** — Importante: la orden de 30 caracteres no estaba definida ni dejaba evidencia → el script y su salida de la decisión 3.
- **Aceptado** — Importante: la comprobación contra v7.0.2 no dejaba artefacto → la hace el mismo script (decisión 4).
- **Aceptado** — Importante: las colas de menos de 30 caracteres no las ve nadie → las cubren los tramos de palabras.
- **Aceptado** — Importante: el NOTICE lo borra `removeOrphanNotices` en `kit:build`, no la task a mano → decisión 5 y «Dónde se prueba».
- **Aceptado** — Importante: falta comprobar cuántas marcas quedan y por qué las `incluye` no cuentan → decisión 6: `grep -c` da 3 y `WHOLE_LINE_MARK` las excluye.
- **Aceptado** — Importante: `ROADMAP.md:25` no es un sitio donde aparezca la copia → quitado de la fila; la 0435 sigue en «Filas que implementa».
- **Aceptado** — Menor: la nota de la entrada `concept` en castellano → decisión 7: como las demás notas de `upstream.json`, y `kit:own` solo mira `skills/`.
- **Aceptado** — Menor: `measured-rules.test.ts` falla en cuanto una regla sale de su texto si `green.md` no existe → decisión 10 bis: `green.md` nace en la task que reescribe, antes de su commit.
- **Aceptado** — Menor: nada para que la reescritura pase de 3282 palabras → decisión 8: el tope de `word-budget.test.ts` baja a 3282.

## Ronda 2

Un revisor en Sonnet, effort medium, con los siete puntos, por los Críticos aceptados en la ronda 1. Sin tercera ronda.

- **Aceptado** — Crítico: la tabla «Red Flags» y las líneas de `<HARD-GATE>` no son párrafos ni elementos de lista → decisión 2: también filas de tabla y líneas sueltas.
- **Aceptado** — Crítico: la ventana de 8 palabras sin normalizar deja pasar un texto igual con otra puntuación o negritas → decisión 3: minúsculas, sin puntuación, `*`, comillas ni comillas invertidas, y tramos de 6 palabras; dice que no prueba la paráfrasis, que mira la revisión final.
- **Aceptado** — Importante: un tramo legítimo no tenía salida → decisión 3: se anota con su motivo en `literal-windows.txt` y la revisión final lo lee.
- **Aceptado** — Importante: el script podía unir bloques distintos → decisión 3: bloques separados por línea en blanco o marca, sin cruzar; no mira `includes/`.
- **Aceptado** — Importante: reglas de las tablas de procedencia en párrafos reescritos sin fila (lo marca como sospecha) → repasadas: cuatro filas nuevas (la razón de la pregunta del ejemplo de la panadería, pasar el cómo, la propuesta corregible, decir qué se buscó); `g5` y `g9` no cargan la skill y se miden con `p1`, `g3` y `g6` (decisión 10). «Una decisión por turno» y las demás frases añadidas por el kit se quedan tal cual (Approach).
- **Aceptado** — Importante: sin criterio ante un sujeto en rojo → decisión 10: umbral de la batería, REFACTOR y relanzamiento con la n de la previsión, y pasar de ella para y decide el dev-lead.
- **Aceptado** — Importante: el tope se fijaba antes de reescribir → decisión 8: se baja a lo medido tras la reescritura, ≤ 3282, en la misma task.
- **Aceptado** — Importante: el script depende de los tags `v7.0.2` y `v7.1.0` en el clon → decisión 4: para con un error que los nombra si falta uno.
- **Aceptado** — Menor: las decisiones del prompt sin fecha → fecha 2026-12-14.
- **Aceptado** — Menor: nada prueba que la skill no quede en copia y en `own` a la vez → «Dónde se prueba» cita el requisito «Cada fichero de skills/ es copia o propia» de `kit-copies`.
