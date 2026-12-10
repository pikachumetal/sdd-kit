# Tasks — feature 0420 roadmap rows by state

Registro vivo. Estado y commit por task.

| Task | Estado | Commits |
| --- | --- | --- |
| 1 — `sortRoadmap` y verbo `sdd roadmap sort` | hecha | 3564aa808 |
| 2 — Checks de sección-estado y orden en `roadmap check` | hecha | 54a326efd |
| 3 — `roadmap publish` ordena antes de commitear | hecha | 954eb4457 |
| 4 — Plantilla, skills y migración | hecha | 043af2b94, 9d5d4e4c9 |
| 5 — Escenarios a9 y wn3 con el orden nuevo (fix de la validación) | hecha | 622cbbfb5, 3e634d9d5, 41b8b71f7 |
| 6 — Molde `salas3-current` de `sdd-upgrade` en la última migración (fix del cierre) | hecha | 530c055df, a546a187b, ac4ef6426 |

## Revisión final

Revisión final: Spec opus+high, With fixes (1 Important: baterías a9/wn3 sin revisar → desviación del Scope, al dev-lead), 1 sin verificar (resultado de a9/wn3, en campo) · Código sonnet+high, With fixes (2 Important: pérdida de fila en `sort.rewrite` [arreglada], `ownerOf` lee `→ ids` como persona [ruling, fiel a decisión 1]) · Arquitectura no (plan), sobre 5f3e4a065
Pasada de fix: e3247708d, 1 hallazgo RED→GREEN (pérdida silenciosa de fila en `sort.rewrite`)
Re-revisión: 5f3e4a065..e3247708d, sdd-kit:effort-high + opus, All findings addressed, no new Critical/Important breakage

## Rulings

- R4 (ledger): `ownerOf` lee el sufijo `→ <ids>` de un `✅` cerrado como persona — en pie, fiel a la decisión 1 de la spec (texto tras el prefijo = persona); el efecto es orden cosmético de filas hechas. Posible enmienda de la decisión 1: **para el dev-lead**. Coste si está mal: reordena filas ✅ hechas de forma inesperada; se ajusta cambiando la decisión 1.
- Minors del eje Código no arreglados (ruling, en pie): ciclo de módulos `sort.ts`↔`now-next-later.ts` (romperlo movería `HEADER`/`kindOf`, que importan 6 ficheros; acoplamiento intencional por la fuente única de orden, R1; funciona por import en tiempo de llamada); duplicación bajo el umbral de 3 del bloque read/sort/write entre `verbs.ts` y `publish.ts`; `sort` da `ENOENT` crudo ante una ruta mala (publish ya guarda su uso real); builder de roadmap repetido en 4 tests; nits de `SECTION_LABEL`/ternario; el test de la migración solo comprueba cadenas (el segundo test del fichero cubre el comportamiento). Coste si está mal: deuda de mantenimiento interna; sin efecto para quien usa la herramienta.

Re-revisión (turno de fix, Task 5): 622cbbfb5..41b8b71f7, sdd-kit:effort-high + sonnet — 1 Important (`onlyRow0010` rompía los moldes de rc1, rc2 y rn1) arreglado en 41b8b71f7 y confirmado; 1 Minor (descripción de `reservas-300`) arreglado.
Re-revisión (turno de fix, Task 6): 85f71ca22..a546a187b, sdd-kit:effort-high + sonnet — correcto; 1 Minor (literal de versión) arreglado en ac4ef6426, sin revisión propia.

- Task 6: Ruling: el rojo de `molds.test.ts` (`salas3-current`) era de la rama, no de carga: la sesión de revisión lo dio por flaky; lo destapó la suite tras el merge de sincronización — coste si me equivoco: ninguno, el test pasa.
- Task 6: Ruling: «Camino crítico» (patch 0412, llegado con la base) corrió tras el cierre y el merge de sincronización; el borrado de los tres tests `fuera:` va en 85f71ca22 — coste si me equivoco: el borrado no está en el commit de cierre.
- Task 6: Ruling: ac4ef6426 aplica literal la propuesta del revisor (`putKitMarker`) sin revisión propia — coste si me equivoco: un fallo en el molde de r1; los 19 tests de moldes de `sdd-upgrade` están en verde.

### Del ledger

- Task 1: Ruling R1: el check de orden de Now (Task 2) usa el comparador de orden exportado por sort.ts aplicado a las filas que están EN su sección correcta, no un diff del bloque Now de sortRoadmap entero — porque sortRoadmap recoloca filas de Next/Later a Now y un diff del bloque entero marcaría falso positivo por esas recolocadas, contra la decisión 10 ("el check de orden ignora las filas fuera de su sección"). Fuente única del orden = el comparador, no el fichero. Coste si me equivoco: el fallo de orden de Now podría mal-reportar la línea cuando una fila está a la vez fuera de sección y desordenada; lo fijan los THEN de las líneas 134 y 137 de la spec.
- Apertura: Ruling R2: la tabla «Reglas medidas que se mueven» de la spec se vacía (prosa en su lugar) — la feature no mueve ninguna regla medida, las conserva literales en su fichero; el checker measured-rules.ts (feature 0415, ya en base) rechazaba las filas porque su celda «Destino» iba envuelta en dobles backticks (no casa ^literal en `…`) y la celda «Regla» era un resumen, no el literal del fichero. Coherencia, no desvío (la sección es meta-doc, no requisito; ningún THEN/Scope cambia). Coste si me equivoco: perder la traza explícita de conservación; mitigado por la nota en prosa y las baterías a9/wn3 de Task 4.
- Task 2: Ruling R3: el ROADMAP.md del repo se reordena con el verbo nuevo para pasar el check nuevo (Art. V, dogfood) y va en el commit de Task 2 (fichero fuera del «Modificar» de la task). Coste si me equivoco: ninguno real; es el propio roadmap puesto en orden.
- Task 2: Ruling R4: las celdas `✅ → <ids>` del repo (nota de qué generó una feature cerrada) hacen que ownerOf lea «→ <ids>» como persona, así que las filas ✅-con-flecha se agrupan delante de las ✅ a secas dentro del bloque ✅. Es fiel a la decisión 1 de la spec (✅/🔄/⏳ + texto = persona; «✅ a secas → sin persona»). El orden de las filas ✅ (hechas) es cosmético y determinista. Lo señalo para el dev-lead: si no quiere que `✅ → ids` cuente como persona, es un ajuste de la decisión 1. Coste si me equivoco: reordena filas hechas de forma inesperada; se revisa cambiando la decisión 1.
- Task 3: Ruling R5: en el test de publish, la aserción «commit == árbol» compara con `working.replace(/\n$/,'')` porque el helper `git()` del fichero hace `.trim()` sobre `git show`, quitando el salto final; el contenido coincide byte a byte salvo ese `\n`. Artefacto del harness, no del comportamiento. Coste si me equivoco: ninguno; la igualdad de contenido sigue probada.
- Task 4: Ruling R6: las A/B de a9 (sdd-archive) y wn3 (sdd-roadmap) que la brief lista como «Tests RED» no se ejecutan como campaña de sujetos ni edito sus molds/battery.md: no están en los Ficheros de la task y la validación de este repo es en campo (CLAUDE.md regla 3; validation.mode: field). Son la fuente de evidencia que mide el uso real, no un fichero de esta task. Ningún test automático (kit:test-headless, cli:test) corre `roadmap check` sobre los molds, así que un mold desordenado no rompe el gate. Coste si me equivoco: las dos reglas quedan sin A/B hasta una campaña futura; el comportamiento sí está cubierto por sort.test.ts, now-next-later.test.ts y migration-v3-1-0.test.ts.
- Task 4: Ruling R7: la migración se nombra v3.1.0 (minor: añade dos checks). plugin.json sigue en 3.0.6; la versión se confirma al cortar la release (CLAUDE.md regla 5). Ningún test ata la migración más nueva a plugin.json (las migraciones se descubren por nombre de fichero, upgrade/run.ts). Coste si me equivoco: si la release sale con otro número, se renombra el fichero y su marker.
- Task 4: Ruling: compactación — sigo con Native — queda 1 task
- Task 4: Ruling R8: la tabla «Topes de palabras» de la spec tenía `sin medir` y la prosa decía «se mide al implementar»; `sdd task done` (vía `sdd spec words`) exige la medición. Relleno las tres filas con lo medido frente a develop (roadmap 3156/3630 saldo 0, archive 8001/8251 −6, templates 17932/18010 saldo 0) y actualizo la prosa de cómo se paga el saldo. No cambia ninguna decisión (topes «sin cambio», saldo ≤ 0 intacto): aplico la línea de la spec que difería la medida. Coste si me equivoco: la tabla documenta números que una reedición futura debe re-medir.
- Task 4: Ruling R9: para cumplir saldo ≤ 0 (delta vs develop, regla 6) sin reescribir texto batt-tested, muevo la enumeración del orden al mensaje del checker (CLI, sin presupuesto) y dejo los docs terse: la plantilla da la colocación por estado, `sdd-roadmap` corre `sort` y `check`. Retiro de `sdd-roadmap` el aviso «release section/version in Now» por duplicar §Prepare a release, la plantilla (título de Now) y la regla general de secciones fuera de plantilla (línea 60); ninguna batería lo mide. Coste si me equivoco: ese aviso deja de estar en el flujo de reunión; sigue cubierto por §Prepare a release y la plantilla.
- Final: Ruling: `ownerOf` lee `→ <ids>` como persona (R4) — en pie, fiel a la decisión 1 (texto tras el prefijo = persona); orden cosmético de filas hechas; posible enmienda de la decisión 1 para el dev-lead — coste si está mal: reordena ✅ hechas de forma inesperada.
- Final: Ruling: Minors del eje Código no arreglados (ciclo de módulos, dup bajo umbral read/sort/write, ENOENT crudo en sort, builder de tests repetido, nits, test de migración por cadenas) — en pie, sin efecto para el usuario, deuda interna — coste si está mal: mantenimiento.
- Task 5: Ruling: compactación — sigo con Native — queda 1 task
- Task 5: Ruling: dev-lead eligió «a» (2026-12-10): a9 y wn3 se editan en rama y la medida A/B va a campo; corrige R6, que saltó también la edición. R4 sin respuesta: queda como está — coste si me equivoco: la 0019 con persona cambia el sentido de wn3 si el dev-lead quería otra fila.
- Task 5: Ruling: base movida en ROADMAP.md (fila 0412, no la 0420), battery.md de sdd-archive (+99/+236..239) y subject.mjs (+190..234, +872); Task 5 toca battery.md 215/314 y onlyRow0010 (712): sin solape — coste si me equivoco: conflicto en el merge de sincronización.

## Desviación al dev-lead (cerrada)

- Baterías **a9** (`sdd-archive`) y **wn3** (`sdd-roadmap`): el Scope (`spec.md:65`) y la decisión 12 (`spec.md:48`) las ponían «Entra» y R6 las dejó sin tocar. El dev-lead eligió, el 2026-12-10, «a»: editarlas en rama y dejar la medida A/B en campo → Task 5 (a9: la 0010 nace `⏳` en Next y la coloca `sort`; wn3: la 0019 `⏳ Ana` va primera). Sin enmienda de spec. R4 sin respuesta: queda como está.
