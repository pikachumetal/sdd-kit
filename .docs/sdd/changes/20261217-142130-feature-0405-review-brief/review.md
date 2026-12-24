# Review de la spec — feature 0405

## Ronda 1

Dos revisores: dominio (`sdd-kit:effort-medium` + `opus`) y técnica (`sdd-kit:effort-medium` + `sonnet`).

### Técnica

- **Aceptado** — T1 Crítico · la fila `sdd-templates` como `sin medir` con la rama cambiándola es un desvío para `spec words` → la fila del índice de verbos sale del Scope (a `sdd-templates/SKILL.md` le quedan 7 palabras de tope y ningún test la pide); fila quitada de «Topes de palabras».
- **Aceptado** — T2 · salidas con código sin escenario (lite sin «Calidad de código», `--findings` sin `--re-review`, plan inexistente, `merge.into` ausente) → ADDED «`sdd review brief` no toca nada si no puede prepararlo entero» con código y mensaje de cada caso; AND de `merge.into` en el ADDED principal.
- **Aceptado** — T3 · «ningún hueco» pasa con una lista incompleta o un valor vacío → el THEN pide valores concretos (Review Focus, ledger, `decision index`, «Flujos core»); test `cli/test/kit/review-brief-holes.test.ts` que falla con un hueco de plantilla desconocido.
- **Aceptado** — T4 · el «What to Check» obligaba al hilo a leer plantillas → lo copia la orden (decisión 11 y AND del ADDED `--re-review`); `--findings` lleva solo los hallazgos.
- **Aceptado** — T5 · dos rutas para las plantillas → una: `skills/` junto a la carpeta `cli/` de la que corre, sin marcas de línea entera; el test corre también desde `dist/`.
- **Aceptado** — T6 · marcar `red/`, `green/` y `out/` cambiaba `spec retired` y obligaba a los proyectos → la orden excluye esas tres siempre (decisión 12); `.gitattributes` del repo no se toca; las carpetas de evidencia propias de un proyecto se marcan, sin migración con pasos (decisión 14).
- **Aceptado** — T7 · el GIVEN del paquete no ejercitaba la pathspec `attr:` → AND con `docs/gen.md` marcado (fuera) y `docs/plain.md` sin marcar (dentro).
- **Aceptado** — T8 · «Ficheros borrados» en `package.ts` cambiaba `review package` → solo a petición de `review brief`; `review package` igual (decisión 16).
- **Aceptado en parte** — T9 · modelos fijos en la CLI → constantes atadas por un test a la tabla de «The axes» (decisión 9). Sin escenario de «un plan con otro modelo de Arquitectura»: el plan no declara modelos de los ejes (`plan-template.md`: la revisión final no sigue la política de modelos del plan).
- **Aceptado** — T10 · rúbrica sin definir y riesgo del puntero sin fila → rúbrica comprobable (decisión 13) y `f3` con el encargo por puntero en la GREEN.

### Dominio

- **Aceptado** — D1 Crítico · Art. IX: la regla de `sv1` y la de `f2` sin fila → dos filas en «Reglas medidas que se mueven».
- **Aceptado** — D2 · el «What to Check» en `--findings` → igual que T4.
- **Aceptado** — D3 · el THEN del paquete contradecía el AND del spike → «en una feature o un patch» en el THEN.
- **Aceptado** — D4 · proyectos sin `.gitattributes` meterían evidencia → igual que T6: `red/`, `green/` y `out/` siempre fuera; sin migración con pasos (decisión 14).
- **Rechazado** — D5 · «Reglas de la capacidad» de `cli` para la orden → la entrada se sustituye entera al fusionar y las vigentes de `cli` («Dónde viven los datos», «Avisos», «Regla ante conflicto») suman unas 1.500 palabras: llevarían la spec al doble del umbral de tamaño. Los mensajes y las fuentes de datos de la orden van literales en los THEN de sus requisitos.
- **Aceptado** — D6 · dos rutas para las plantillas → igual que T5.
- **Aceptado** — D7 · combinaciones de opciones → salen con 2 o `--constraints` manda (decisión 15 y ADDED de errores).
- **Aceptado** — D8 · qué excluye el paquete de la re-revisión → lo mismo que la final, spec y plan por ruta (decisión 17 y AND).
- **Aceptado** — D9 · árbol sucio y carpeta que no es worktree → salen con 1 sin tocar nada (ADDED de errores).
- **Aceptado** — D10 · reutilizar el worktree → reescribe paquete y encargos de ese sha (decisión 6 y AND).

## Ronda 2

Un revisor con los siete puntos (`sdd-kit:effort-medium` + `sonnet`), con `review.md` de la ronda 1.

- **Aceptado** — 1 Crítico · el árbol sucio bloqueaba siempre la re-revisión, con los borradores de cierre sin commitear → no se bloquea: la orden avisa `aviso: <n> ficheros sin commitear no entran en la revisión` y sigue (decisión 6, AND del ADDED); el caso sale de la lista de errores.
- **Aceptado** — 2 Crítico · Art. IX: las reglas de `mp1` y `c1` en los textos que se reescriben → dos filas `literal en` su mismo fichero; la de `f1` sobre lo que recibe cada eje ya tiene sus filas («Gets, besides the package», «fill every…»).
- **Rechazado** — 3 · correr `sv1` y `f6` → componen su encargo con `compose-axis.mjs` desde plantillas que no cambian; la regla que movemos (qué ejes salen, qué recibe Código) la prueba el test de la orden. El motivo queda en «Dónde se prueba».
- **Rechazado** — 4 · Art. V con las carpetas de evidencia propias → ningún proyecto deja de funcionar: su paquete solo crece hasta que las marca, y la receta de hoy tampoco las leía de `operations.md` sola (el hilo las añadía a mano). Release menor, línea en el changelog (decisión 14). Leer carpetas de `operations.md` exigiría un campo que la plantilla no tiene.
- **Aceptado** — 5 · `develop` en silencio sin `merge.into` → sale con 2 y pide `--base`, como `spec words` (decisión 8, errores).
- **Aceptado** — 6 · la rúbrica podía pasar con una palabra escrita → el sujeto corre la orden de verdad en el molde `reservas` y la rúbrica se lee de `tools.txt` («Dónde se prueba»).
- **Aceptado** — 7 · re-revisión sin hallazgos tras una final limpia → `--findings` opcional; sin él, `sin hallazgos abiertos`; `sdd-validate` y `sdd-archive` en «No entra», porque llegan por `closing-the-review.md`.
- **Aceptado** — 8 · valores concretos de todos los huecos → el THEN los lista uno a uno; `Eje Arquitectura` sin rellenar o distinto de `sí…` cuenta como `no`.
- **Aceptado** — 9 · emparejado del encabezado, fin de sección y salidas sin definir → contención y fin en el siguiente encabezado de su nivel o superior; sha inexistente o igual a `HEAD`, fichero inexistente, modo y directorio de trabajo, en el delta.
- **Aceptado** — 10 · el «What to Check» atribuido al hilo en el MODIFIED → lo añade la orden; tamaño de la spec bajo el umbral (4.835 palabras), quitando el MODIFIED de «La revisión final sale en ejes, en paralelo», que solo sumaba una línea: lo que dice de la orden pasa a «El revisor final trabaja aislado en el sha que revisa».
