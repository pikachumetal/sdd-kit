# Tasks — Qué trae el kit de superpowers 7.1.0

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — Leer v7.1.0 y decidir qué se trae | hecha | `da3dd71` |
| 2 — Integrar v7.1.0 por la vía rápida y portar `cli/src/tasks/` (enmienda del 2026-12-14) | hecha | `d9fda11`, `daa6ff1` |

Revisión final: Spec opus+high, With fixes · Código sonnet+high, With fixes · Arquitectura no (plan), sobre daa6ff1 (con la fila de la Task 2 de tasks.md marcada hecha)
Pasada de fix: juntada en el cierre, 1 hallazgos RED→GREEN
Re-revisión: de la pasada de fix, juntada en el cierre, sdd-kit:effort-high + opus, 7 de 7 resueltos, 1 Minor adjudicado

## Rulings

Task 2: Ruling: la fusión de kit:copies-update (16 conflictos en 5 copias) se deshace con su parche inverso (git diff -- skills | git apply -R; guardado en merge-v7.1.0.diff) y las marcas se escriben sobre el texto de HEAD con lo que pide kit:copies — el resultado es el mismo que resolver cada conflicto con el lado del kit, que manda la decisión 4 de la spec — si me equivoco, una copia pierde un bloque del kit, y lo caza kit:dist-compare (O3)
Task 2: Ruling: enmienda aprobada por el dev-lead («ok», «si»): vía rápida — se reaplica la fusión guardada (merge-v7.1.0.diff) y cada conflicto se resuelve con el lado del kit (keepkit) — si me equivoco, un texto útil de v7.1.0 no entra; lo dice upstream-review.md fila a fila
Task 2: Ruling: «I think» para el porqué y «commit por rutas» no entran: son reglas medidas (0314; h2 de release-3.0.0) — cambiarlas pide medición (Art. IX) — R2 y la fila del porqué
Task 2: Ruling: sdd-spec-writing vuelve a su texto de HEAD (parche inverso) y a v7.0.2 — con la fusión conserva el 48 % (< 50 %) — fila R6 la pasa a propia
Task 2: Ruling: la spec sube de spike a full, con delta en cli-tasks (brief de la última task, paquete con el cuerpo de cada commit) — cambia dist/ y cli/src — si el carril estaba mal, el cierre lo trata como feature
Final: Ruling: el bloque «De código» del plan va literal a los ejes con una línea que dice que la enmienda del 2026-12-14 (decisión 8 del plan) deja sin efecto «No entra en dist/ ningún texto de v7.1.0» y la marca `quita` de lo nuevo — el plan no reescribió el bloque tras la enmienda, y sin esa línea el eje Código, que no lee la spec, daría Important a lo aprobado — si me equivoco, un eje no audita una restricción que seguía viva
Final: Ruling: sdd-worktrees gana la comprobación de START_HEAD (ff-only, DIVERGED) sin delta en la capacidad implementation (Spec I3) — la enmienda aprobada mete el texto de v7.1.0 tal cual y la spec solo declara cli-tasks; añadir el delta cambia la spec — si me equivoco, capabilities/implementation no describe esa comprobación hasta otra fila
Final: Ruling: la receta del paquete de encargo-revision.md sigue con git log --oneline (Spec m2, declinado por Código) — fuera del Scope, que solo porta cli/src/tasks/; va al ticket para triaje — si me equivoco, los ejes siguen sin ver el cuerpo de los commits
Final: Ruling: el commit de tasks.md de la Task 2 sin cuerpo (Spec m3) — se junta en el cierre, que lleva cuerpo — si me equivoco, queda un commit title-only en la historia
Final: Ruling: ^{commit} también endurece sdd task done (Spec m4) — es el mismo requireRevision y da bad BASE antes, una mejora; lo cubre package.test.ts — si me equivoco, task done con un árbol como BASE cambia de mensaje sin test propio
Final: Ruling: spec.md:18 y las restricciones «De código» del plan siguen con el texto de antes de la enmienda (Spec m6 y problemas del plan) — son artefactos aprobados; la enmienda y la decisión 8 lo registran — si me equivoco, un lector del plan cree que dist/ no cambia
Final: Ruling: «<500 words» de las skills de arranque frente a las 551 de using-sdd (Spec m1, segunda parte) — es una meta de la fuente para quien escribe una skill; using-sdd tiene su tope en word-budget.test.ts — si me equivoco, un autor sigue una meta que el kit no cumple
Final: Ruling: un `## Task Overview` tras la última task no la corta (Código m1) — coherente con cli-tasks, «un encabezado sin dígito en el id no corta una task» — si me equivoco, ese brief lleva un resumen de más
Final: Ruling: solo la última task se acota (Código m2) — es lo que pide el delta; una task intermedia acaba en la siguiente — si me equivoco, un `## Fase B` entre tasks entra en el brief anterior
Final: Ruling: sdd-implement-subagent a 406 bytes de los 20.000 en dist/ (Código m5) — no es un fallo hoy; al ticket — si me equivoco, la próxima fusión de superpowers la corta tras compactar
Final: Ruling: declinados del eje Spec — marcas quita sin A/B (la ADR 0022 lo deja a kit:copies), sin batería por skill (corren en la release), «your human partner» (estilo), boundFinalTask solo con ``` (igual que PlanScanner), un `### ` no de task dentro de la última task la corta (la plantilla no lo usa) — se quedan — si me equivoco, un plan con ~~~ o `### ` propio da un brief corto
Final: Ruling: declinados del eje Código — receta del paquete (ruling de arriba), comentario de brief.ts con §Estimación (ejemplos, no cita), marcas y texto de la fuente (aprobados por la enmienda), recuentos (corridos en el hilo: kit:copies, kit:skill-size, word-budget en verde) — se quedan — sin coste
Final: Ruling: evidence/word-budget.txt no lleva la orden ni el nombre del test (Minor de la re-revisión) — research.md O3 nombra word-budget.test.ts y sus topes, y la decisión 8 del plan la orden; un commit más quedaría sin revisar — si me equivoco, quien lea solo la evidencia no sabe qué test dio 92/92
