# Review — 0016

## Ronda 1

- **Aceptado** — Crítico: la prueba puede pasar sin el comportamiento (el sujeto copia «Queda pendiente: nada»; no se mide el pendiente inventado; sin escenarios) → columna «Esperado» en la batería, criterio por sujeto (decisión 4 bis) y escenarios GIVEN/WHEN/THEN en «Dónde se prueba».
- **Aceptado** — Crítico: la decisión 4 seguía pendiente y de ella dependía la prueba → `c4` entra ya, con su «Esperado», antes del primer sujeto (decisión 4).
- **Aceptado** — Importante: Scope y decisión 4 ponían condiciones distintas a `c4` → una sola condición (entra, antes del primer sujeto) en Scope, decisión 4, Intent y «Dónde se prueba».
- **Aceptado** — Importante: la previsión no tenía minutos ni `c4` → columna Min (~5 min por sujeto, sin medir, decisión 4 ter) y `c4` en cada tanda: 42 sujetos, ~210 min, 29,40 $.
- **Aceptado** — Importante: no se decía de dónde sale lo pendiente → tasks del plan sin hacer y lo que la sesión dejó a medias, en el literal y en la decisión 5.
- **Rechazado** — Importante: falta «Reglas medidas que se mueven» para el paso 1 → la batería no tiene «Procedencia de las reglas» y `sdd spec measured` da «sin reglas medidas candidatas»; la sección solo aplica con esa procedencia, y el paso se mide de todas formas con RED → GREEN.
- **Aceptado** — Importante: «(va a la deuda)» en el 🦆 contradecía la decisión 5 → quitado.
- **Rechazado** — Menor: el gate con lint no está en la constitución → es el «Gate de cierre» de `operations.md` y contiene el `node --test` entero del art. 2; queda dicho en la decisión 8.
- **Aceptado** — Menor: `c3` sin línea base → `c3` corre también en el RED.
- **Aceptado** — Menor: comillas anidadas en el literal → el literal va en un bloque de código.

## Ronda 2

- **Aceptado** — Importante: posición de «Esperado» y datos de `c4` sin fijar; `plan.mjs` lee «n» en la cuarta columna → «Esperado» la última, sin `|`; `c4` con n=2 y sonnet; comprobación `SCENARIOS="c4" N=2` en la primera task (decisión 4).
- **Aceptado** — Importante: el «Esperado» no estaba en la spec → `c4`: «Task 2 del plan sin hacer»; `c1`/`c2` los rellena la primera task, y si son «nada» miden ese caso (decisión 4).
- **Aceptado** — Importante: faltaba el fixture de `c4` → `tests/batteries/aviso-cierre/c4/plan.md` en Scope y decisión 4.
- **Aceptado** — Importante: «lo que la sesión dejó a medias» no lo mide ninguna fila → fuera del literal; lo pendiente sale solo del plan (decisiones 2, 4 bis y 5).
- **Aceptado** — Importante: el Approach contradecía la decisión 4 → corregido con `c4` y la línea base de `c3`.
- **Aceptado** — Importante: no se decía qué pasa si el RED de `c4` ya pasa → se para y decide el dev-lead (decisión 4 quater).
- **Aceptado** — Menor: 4 ter marcada «pendiente» → decisión con «sin medir; se corrige con la primera tanda».
- **Aceptado** — Menor: `c3` sin criterio y dependiente de un REFACTOR que puede no haber → criterio y momento en la decisión 4 quinquies.
- **Aceptado** — Menor: tamaño infravalorado en la propuesta de review → ~10 líneas en 3 ficheros; sigue un revisor.
