# Review de la spec

## Ronda 1

Dominio (`sdd-kit:effort-medium` + opus):

- **Aceptado** — Crítico · Art. IX: los recortes de la plantilla y de «Deviation» no estaban nombrados → el Scope nombra cada ayuda que se acorta, y «Reglas medidas que se mueven» dice qué reglas medidas se conservan. La frase «one that can't run before the gate goes to ✋ as `sin medir`» ya no sale.
- **Aceptado** — el `ADDED` de las enmiendas no decía su orden frente al desvío vigente ni los caminos que no paran → dos AND: antes del revisor y de la pregunta, y antes del commit donde no se para. Sigue como `ADDED`: añade un paso y no quita ninguno.
- **Aceptado** — contradicción con el AND de los recuentos de «La spec se repasa antes del gate» → la frase de la skill se conserva, así que ese AND sigue siendo cierto.
- **Aceptado** — una enmienda a una spec sin tabla obligaba a rellenarla entera → requisito nuevo: solo se pide lo que cambia frente a la spec aprobada.
- **Aceptado** — faltaban «Límites» y «Regla ante conflicto» → añadidas. «Idioma de los nombres» no cambia.
- **Aceptado** — sin `merge.into` se comparaba con `HEAD` → `--base` y el mismo aviso que `spec words`.
- **Aceptado** — correr el GIVEN de una conducta de agente era lanzar sujetos antes del gate → AND: un caso de campo citado o `sin medir — falta lanzar sujetos`.
- **Aceptado** — el escenario daba por buena una salida falsa → expresión corregida, evaluada con los dos casos.
- **Aceptado** — el éxito del Intent prometía más que el Scope → acotado a órdenes, expresiones, `ADDED` y objetivos de spike.
- **Aceptado** — la frase nueva de «Deviation» cuenta en dos skills → la paga el recorte de la plantilla; saldo conjunto −2, contado.

Técnica (`sdd-kit:effort-medium` + sonnet):

- **Aceptado** — Crítico: una orden metida en la fila de un `ADDED` quedaba cubierta sin ejecutarse → `con el código` solo vale en una fila que solo lleve `ADDED`.
- **Aceptado** — Crítico: la lista de programas acababa en «…» y no se decía qué pasa con los bloques de código → lista completa en «Límites»; los bloques no se leen.
- **Aceptado** — Crítico: la primera enmienda de una spec anterior pedía todas las filas → el mismo requisito nuevo de enmiendas.
- **Aceptado** — la salida no fijaba repetidos, línea, orden ni unidad de `sin medir` → AND con las cuatro cosas.
- **Aceptado** — celdas mal escritas sin aviso → texto a los dos lados de la `→`, huecos de la plantilla rechazados y aviso para `con el código` fuera de sitio.
- **Aceptado** — la búsqueda por subcadena y las carpetas excluidas no estaban dichas → las dos en el escenario; la subcadena, también en ✋.
- **Aceptado** — `HEAD` contradecía el AND anterior → `--base`.
- **Aceptado** — los escenarios pasaban sin ejecutar nada → la rúbrica de `pv1` y `pv2` mira la llamada y su salida; el delta dice que la CLI no juzga la salida.
- **Aceptado** — faltaban decisiones en ✋ → avisos, enlaces rotos, el spike y la frase de las enmiendas sin sujetos.
- **Aceptado** — la tabla suma en `spec size` → se declara que cuenta: es un aviso y no un fallo.

## Ronda 2

Siete puntos (`sdd-kit:effort-medium` + sonnet):

- **Aceptado** — Crítico · Art. IX: dos de las ayudas que se acortaban, «Decisiones tomadas con el dev-lead» (`a5`) y «Términos y ADR» (`s1`), tienen regla medida → no se tocan, ni «Aprobaciones» (`sp1`); el saldo lo pagan un texto nuevo más corto y otro motivo que sale.
- **Aceptado** — la spec no cumplía su propia regla: `git log --oneline -5` no está en la base → el escenario usa `git grep -n`, que sí está.
- **Aceptado** — `con el código` en las dos celdas pasaba en verde → solo vale en «Debe cumplirse», dicho en el AND y en el aviso.
- **Aceptado** — «comillas invertidas, simples o dobles» se leía de dos formas → «entre una o dos comillas invertidas».
- **Aceptado** — no se decía cuándo una fila lleva solo un `ADDED` → AND con la comparación y la fila mixta.
- **Aceptado** — el singular del recuento no casaba con el aviso → recuentos con la forma `elementos: <n>`, como `spec retired`.
- **Aceptado** — `implementing` y `done` sin salida definida → es enmienda todo estado que no sea `draft` ni `in-review`.
- **Aceptado** — la cabecera de la tabla no estaba fijada → AND con su literal y su aviso.

## Enmienda del 2026-12-29

Siete puntos (`sdd-kit:effort-medium` + sonnet), sobre la primera redacción, que admitía corregir la regla y contarlo en el ✋:

- **Aceptado** — «corrige la regla» no tenía límite, y el veredicto es del dev-lead → la enmienda pasa a lo contrario: la regla no cambia y la alternativa se propone.
- **Aceptado** — «cuenta el cambio en el ✋» pasaba con una mención → el AND pide lo que cambiaría.
- **Aceptado** — sin una persona en el gate, la regla cambiaba sin que nadie lo viera → resuelto al no cambiarla.
- **Aceptado** — `pv2-1` también cambió la decisión que desbloquea → el AND la nombra y la fila lo dice.
- **Aceptado** — las salidas de la regla corregida no prueban que el hueco se cierre → ya no hay regla corregida.
- **Aceptado** — la fila enlaza salidas sin commit → van en el commit de la Task 3.
