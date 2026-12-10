# Review — feature 0415

## Ronda 1 (dos revisores Sonnet: dominio y técnica)

**Aceptado** — Dominio 1 (Crítico): el emparejamiento solo cruzaba nombres de skill; las filas de «Procedencia» citan ficheros, así que el verbo no se vería ni a sí mismo (0 filas sobre esta spec) → decisión 2 reescrita: empareja por fichero (basename/ruta/glob con `isNamed`), por nombre de skill en `Regla` y por literal de «Qué»; Approach y delta rehechos.
**Aceptado** — Dominio 2: afirmé «ninguna skill editada tiene batería»; `sdd-spec-approval` y `spec-template.md` se miden en la batería de `sdd-propose` → corregido (decisión 7), añadida la fila de `co9` en «Reglas medidas» y la previsión de control.
**Aceptado** — Dominio 3: faltaba la sección «Reglas medidas que se mueven» → añadida con la fila de `co9` y la nota de las candidatas descartadas.
**Aceptado** — Dominio 4: el delta se contradecía (todas las filas de la batería editada salen vs. una fila que no nombra nada no sale) → resuelto: la pertenencia a la batería de skill tocada basta; el texto solo decide en otras baterías.
**Aceptado** — Dominio 5: «sobre-listar seguro» sin dónde anotar el descarte → decisión 4: no hay sumidero; una candidata que no aplica no lleva registro, como `sdd spec retired`; ruido acotado por `isNamed` (no subcadena).
**Aceptado** — Dominio 6: glob/sufijo de «Dónde aparece» sin nombre, y normalización sin fijar → Approach: un glob o sufijo sin nombre no aporta skill; la comparación normaliza espacios y respeta el mínimo de 4 caracteres.
**Aceptado** — Dominio 7: el caso de aceptación prueba el estado posterior (la fila ya nombra `sdd-validate`), no el original → decisión 3: declarado el límite (una fila que no nombra nada tocado es invisible).
**Aceptado** — Dominio 8: comportamiento nuevo sin «Reglas de la capacidad» → Scope: edición directa aditiva del catálogo (`Dónde viven los datos`, `Límites`, `Avisos`); el comportamiento observable va en los dos `ADDED`.
**Aceptado** — Dominio 9: el THEN no fijaba el formato → decisión 8 y delta: `<batería> · <escenarios> · «<regla>»`, agrupado y ordenado.
**Aceptado** — Dominio 10: Scope sin `verbs.ts`, `capability merge` ni `docs-claims` → añadidos a «Entra».
**Aceptado** — Técnica 1: el GIVEN del primer `ADDED` no sostenía sus `AND` → reescrito con las fixtures (fila que nombra la skill, fila que no, batería de skill tocada).
**Aceptado** — Técnica 2: códigos 1/2 sin escenario y «como `retired`» ambiguo → decisión 6 y segundo `ADDED`: sin sección → 1, sin candidatas → 0, usos mal formados.
**Aceptado** — Técnica 3: faltaba `--project-root` (lo exige `cli`) → decisión 5 y Scope; rechaza `--path`.
**Aceptado** — Técnica 4: el «no usa git» y la raíz no estaban en ✋ → decisión 5.
**Aceptado** — Técnica 5: filas de «Topes de palabras» mal formadas (`sin medir / 1250`, ruta con `…`) → medidas reales: `1171 / 1250` y `17947 / 18010`, rutas reales.
**Aceptado** — Técnica 6: credibilidad de `saldo ≤ 0` → decisión 9: la frase de plantilla sustituida acorta y compensa la de §1; suma de skills tocadas igual o menor.
**Aceptado** — Técnica 7: añadir pasada del verbo sobre su propia spec a «Dónde se prueba» → añadida (`sdd-propose · co9 …`).
**Aceptado** — Técnica 8: origen del listado de `--help` → verificado: sale del registro `VERBS`, basta registrar en `verbs.ts`; citado `docs-claims`.
**Aceptado** — Técnica 9/10: formato literal de salida y Scope → cubiertos por Dominio 9 y 10.

## Ronda 2 (un revisor Sonnet, siete puntos, sobre la spec corregida)

**Aceptado** — R2-1 (Crítico): la previsión (RED/GREEN 0, solo `co9`) estaba corta; `mr2` corre el repaso y comprueba que la spec final tiene la fila de «Reglas medidas» (MR2-B), y `co9` lista `co7`, `co8`, `t1` como controles → previsión reescrita a `mr2 co9 co7 co8 t1` N=2 (10 sujetos, 7.47 $), como controles. Subparte **Rechazada** — «añade una fila de «Reglas medidas» para la frase de plantilla con `mr2`» → ninguna fila de «Procedencia» tiene como texto la frase de `spec-template.md:86`; `mr2` mide el (3 bis) del brief de `sdd-spec-review`, que no se edita; la fila va en la previsión, no como fila de «Reglas medidas».
**Aceptado** — R2-2: la celda `Regla` llevaba `<spec.md>\`` con barra invertida, ausente en el origen → literal cambiado a «spec retired --artifact <spec.md>», sin comilla invertida.
**Aceptado** — R2-3: faltaba escenario del emparejamiento por fichero (el que reescribió la Ronda 1) → añadidos al primer `ADDED` el GIVEN de una fila de `sdd-propose` que cita solo `spec-template.md` y su AND.
**Aceptado** — R2-4: `isNamed` sobre prosa libre sin definir → decisión 2 y Approach: los tokens de fichero se extraen como `fileTokens` de `retired.ts` (solo comillas invertidas y palabras con `/` o `.md`), y un `SKILL.md` suelto casa por ruta.
**Aceptado** — R2-5: límites y avisos del verbo sin THEN observable → añadidos al segundo `ADDED` (mínimo de 4 caracteres, nombre de skill no dentro de ruta de evidencia); declarado que el catálogo se edita aditivo, no es `MODIFIED` encubierto.
**Aceptado** — R2-6: credibilidad de `saldo ≤ 0` → decisión 9: solo se sustituye la primera mitad de la frase; el saldo conjunto se mide al escribir el texto y va a ✋ como desvío si no cuadra.
**Aceptado** — R2-7: la segunda mitad de la frase de `spec-template.md:86` (renombrar/retirar/fusionar) → declarada literal; «Qué» cita solo la primera mitad.
**Aceptado** — R2-8: segundo `ADDED` sin mensaje del artefacto inexistente ni el caso de la fila de ejemplo → añadidos (`no existe el artefacto: <ruta>`; fila `<qué se retira…>` → «sin candidatas», 0).
**Aceptado** — R2-9: líneas de ✋ sin evidencia → marcadas «(verificado en el repaso)».
**Aceptado** — R2-10: el criterio de éxito prueba el estado posterior → Intent: declarado como guarda de regresión, no reproduce el fallo original (decisión 3).

## Ronda de la enmienda 2026-12-10 (un revisor Sonnet, siete puntos, sobre la enmienda del Scope)

**Aceptado** — E-1: el AND nuevo no distingue las tres vías → un AND con las tres (literal «», skill con carpeta, fichero) y tests por vía en la Task 3.
**Aceptado** — E-2: cómo se reconoce una skill entre comillas invertidas → decisión 2: skill solo si existe `skills/<n>/` o `tests/batteries/<n>/`; con `/` o extensión, fichero.
**Aceptado** — E-3: qué líneas cuentan → decisión 2: `- Entra:` y `- Entra, si el RED lo exhibe:` de `## Scope`, nunca `- No entra:`; AND con `No entra`; sin «Lo que se retira» sigue saliendo con 1.
**Aceptado** — E-4: el GIVEN de «sin candidatas» contradice la enmienda → el GIVEN exige también líneas `- Entra:` sin nada medido.
**Aceptado** — E-5: el párrafo de «Reglas medidas» no cubre `co4` ni `a5` → nombra todas las candidatas y remite a `measured-output.txt` con su veredicto.
**Rechazado** — E-6: fila `sin medir` para la frase de `spec-template.md:86` → mismo hallazgo que el R2-1 rechazado en parte: ninguna fila de «Procedencia» contiene esa frase y `mr2` va en la previsión de controles.
**Aceptado** — E-7: aprobación y enmienda el mismo día → fila propia en «Aprobaciones» con la opción del dev-lead.
**Aceptado** — E-8: verificaciones anteriores a la enmienda → `capability merge` en copia y `spec retired` se repiten en la Task 3.
**Aceptado** — E-9: el límite ahora depende de citar lo tocado entre comillas → decisión 3 ampliada.
**Aceptado** — E-10: marcador «sin aprobar» dentro del delta y catálogo → quitado del delta; «Dónde viven los datos» y «Límites» del catálogo, en la Task 3.
