# Review de la spec — feature 0404

## Ronda 1

Dos revisores en paralelo: dominio (`sdd-kit:effort-medium` + `opus`) y técnica (`sdd-kit:effort-medium` + `sonnet`).

### Dominio

- **Aceptado** — Crítico · Art. IX: las filas de Procedencia de `f1` («`## Final review` de `sdd-verify`…»), `vf1` y `c1` están en el texto que cambia → tres filas en «Reglas medidas que se mueven», sustituidas con RED y GREEN y sus controles.
- **Aceptado** — Crítico: con `SDD_REVIEW_SESSION` fijada, `f1` despacha en primer plano y la rúbrica X («no salen en segundo plano») falla → la rúbrica X cambia a «primer plano» (decisión 15), en «Lo que se retira» y con su fila medida.
- **Aceptado** — Importante: `closing-the-review.md:15` manda la re-revisión «in the background», y la hija moriría → en Scope, en «Lo que se retira» y en el `MODIFIED` de «La revisión se cierra una vez»; en la sesión de revisión, primer plano.
- **Aceptado** — Importante: `MODIFIED` sin declarar de «La revisión final sale en ejes, en paralelo» y de «La revisión se cierra una vez», y el spike sin decidir → los dos `MODIFIED` en el delta; el spike pasa por el mismo verbo (Scope y `MODIFIED` de `validation`).
- **Aceptado** — Crítico: la spec no decía qué tiene prohibido la sesión de revisión, y el paso 5 la llevaría a `sdd-archive` y a fusionar → decisión 3: no registra la validación, no cierra, no fusiona ni hace push; `sdd merge` sale con 1 con la variable fijada (ADDED en `closing-merge`).
- **Aceptado** — Importante: un desvío en la hija (enmienda, su revisor, el resto de la pasada de fix y la re-revisión) no tenía dueño → decisión 4: la hija lo devuelve sin commitear el arreglo; el hilo escribe la enmienda, despacha su revisor, para y retoma desde `tasks.md`.
- **Aceptado** — Importante: preguntas, frenos de alcance y fallos del guion dentro de la hija → decisión 2 (el guion vuelve a `sdd-implement` dentro de la sesión, sin parar) y decisión 4 (preguntas y frenos, en el informe).
- **Aceptado** — Importante: el respaldo repetiría una pasada de fix o una re-revisión registradas → decisión 7: retoma desde las líneas de `tasks.md` y nunca las repite; el verbo no vuelve hasta que la hija ha muerto.
- **Aceptado** — Importante: datos nuevos sin las cinco reglas → «Reglas de la capacidad — cli» con dónde viven los datos, límites (25 $, 120 min), avisos y regla ante conflicto; el idioma no cambia.
- **Aceptado** — Menor: el informe no llevaba «Deferred minors» ni «no verificado» → decisión 11.

### Técnica

- **Aceptado** — Crítico: faltaban `--add-dir`, stdin cerrado, `--disallowedTools PowerShell`, la ruta en forma Windows, el `cwd` y qué es la raíz del plugin → decisión 8 y el ADDED de `cli`; un test compara los argumentos que recibe el `claude` falso.
- **Aceptado** — Crítico: sin tope de coste ni de tiempo, y la hija podía seguir viva durante el respaldo → decisión 10 (25 $, 120 min, mata el árbol) y decisión 7 (el verbo no vuelve hasta que la hija muere).
- **Aceptado** — Importante: «sin informe» no tenía predicado → decisión 11: último `result`, sin `is_error`, `claude` sale con 0 y `tasks.md` gana `Revisión final:`; si no, 1. No se cuentan los `Agent`: la línea de `tasks.md` es la comprobación mecánica.
- **Aceptado en parte** — Importante: `arranque:` sin evento definido, y el arranque no mide el ahorro → el arranque se toma del primer `assistant` sin `parent_tool_use_id` (decisión 12), con un test con eventos de subagente. El criterio de desvío no cambia: lo fijó el dev-lead (193 k); el coste se informa frente a la mediana (decisión 17).
- **Aceptado** — Importante: guarda por presencia o por valor, y los controles con un turno más → por presencia, con cualquier valor (decisión 6); la rúbrica X cambia (decisión 15); `vf1` queda como control del camino del 3.
- **Aceptado** — Importante: vigilancia sin probar → decisión 13: líneas también por las herramientas de los subagentes, salida a fichero sin tubería, `longCommandMinutes` 20; test con un falso que calla.
- **Aceptado** — Importante: el effort, abierto → comprobado: `claude` 2.1.340 admite `--effort`; no se pasa y la sesión toma el `effortLevel` del usuario (decisión 9); el modelo, como lo nombra el contexto del hilo.
- **Aceptado** — Importante: el respaldo, el 3, el desvío y los borradores, sin prueba → `vf12` (respaldo) y controles `c1` y `c6` con la variable; el 3, en `vf1`, `f1` y `mp1`.
- **Aceptado** — Importante: `--setting-sources` sin decidir → los de siempre (decisión 9): la sesión es como la que abriría el dev-lead, y el arranque de 73 k ya los incluía.
- **Aceptado** — Menor: saldo de palabras sin estimar y la revisión real a 0 $ → previsión del saldo bajo la tabla de topes y la decisión 18; la revisión real, como cota aparte de ~9 $ con tope de 25 $.

## Ronda 2

Un revisor con los siete puntos (`sdd-kit:effort-medium` + `sonnet`). Algunas respuestas de la ronda 1 cambian aquí: la rúbrica X ya no cambia y el effort se pasa.

- **Aceptado** — Crítico: la sesión devuelve el desvío y contradice sin declararlo «Un arreglo de la pasada de fix que cambia la spec es un desvío», «Un Critical que deja la re-revisión no se adjudica» y «sigue preguntando, sola…» de `validation` → tres `MODIFIED` nuevos con el reparto entre la sesión y el hilo; el AND «el hilo lo adjudica» pasa a «quien la procesa».
- **Aceptado** — Crítico: el predicado «respondió 3» no existe en `f1`, `mp1`, `c1` y `c6`, y faltaba `f2` → cambia la estrategia de las baterías (decisión 6): por defecto, un `claude` falso que sale con 1 lleva los escenarios de siempre por el respaldo, que es el texto de hoy; la rúbrica X no cambia (decisión 15); la sesión se mide en `vf13`; `f2` entra en los controles y en el coste.
- **Aceptado** — Crítico: `vf2`, `vf3`, `vf4`, `vf6`, `vf9` y `vf10` lanzarían un `claude` real, y `VF11` y `VF12` ya existen → el `claude` falso por defecto los cubre a todos; las rúbricas nuevas son `VF13`, `VF14` y `VF15`.
- **Aceptado** — Crítico: la variable se hereda en los tests que corre el gate dentro de la sesión → decisión 19: los tests fijan o quitan la variable en cada proceso, y uno corre la suite de `merge` con la variable fijada fuera.
- **Aceptado en parte** — Importante: el complemento solo frena `sdd merge` → todas sus opciones salen con 1 (`--check`, `--sync`, `--push`); `sdd-archive` y la línea de validación los frena el encargo y los mide `VF15`. `git merge` y `git push` sueltos no se frenan: el kit no los usa para cerrar, y frenarlos pediría un hook, fuera de alcance.
- **Aceptado** — Importante: casos sin predicado para abrir la sesión → se abre solo sin `Revisión final:` en `tasks.md`; en lite, `--plan` es `spec.md`; el spike pasa igual; `pair` y `unattended` no paran ahí (decisión 2 y ADDED de `validation`).
- **Aceptado** — Importante: el effort sin declarar contradice el Art. IV → `--effort high` siempre (decisión 9).
- **Aceptado** — Importante: la «Verificación visual» necesita herramientas que `--allowedTools` no da → la hace el hilo antes de abrir la sesión (decisión 2 y ADDED); lo que quede sin verificar llega en el informe (decisión 11).
- **Aceptado en parte** — Importante: faltan filas medidas de `vf3`, `vf10` y los borradores → `vf3` y `vf10` no se mueven: su texto («A failing step goes to the turn below», «A failure goes back to `sdd-implement`») no cambia y corren por el respaldo; los borradores no tienen fila de Procedencia (comprobado con `grep`). El encargo se mide con `vf13` y su fila `VF15`.
- **Aceptado** — Importante: «Medido / tope» con dos pares, «saldo ≤ 0» por fila y referencias y recuentos desfasados → una fila por `SKILL.md`, con un par y su tope (785 y 2586, decisión 18); el saldo conjunto va en la decisión; corregidas la referencia al respaldo (decisión 7), las cuatro capacidades y los recuentos. `sdd spec words` → «2 filas, todas cumplen»; `sdd capability merge` → exit 0.
