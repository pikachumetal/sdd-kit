---
id: 20261203-134201-feature-0386-critical-path-file-and-duplicates
feature: 0386
title: La lista del camino crítico llega como fichero completo, y el check falla con una fila repetida
mode: full
profile: delegate
status: approved
created: 2026-12-03
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-03
---

# Spec — La lista del camino crítico llega como fichero completo, y el check falla con una fila repetida

🦆 Hoy, cuando una feature propone tests para el camino crítico, el cierre le pide a la persona que pegue cada fila en `critical-path.md`, y con muchas filas se pierden o se duplican. Con este cambio, el cierre le da la ruta de un fichero con la lista entera ya terminada y la orden para copiarlo encima: `! cp "<ruta>" .docs/sdd/steering/critical-path.md`. Si aun así una fila acaba dos veces en la lista, `moon run kit:critical-path` sale con 1 y dice `fila-repetida: merge/failures.slow.test.ts › …`, con el id del test repetido.

Validación: agente — es herramienta del kit y texto de una skill: lo mide un test unitario, una corrida del check y los sujetos de la batería; una persona no observaría nada más.

## Capacidades

- Modificadas: `closing-suite` — la pregunta de la fila propuesta pasa a dar la ruta del fichero con la lista final y la orden de copia
- Modificadas: `archive` — el aviso de la fila propuesta en «Avisos» de sus reglas

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: MODIFIED («Con camino crítico, el cierre pasa una vez los tests de feature…» de `closing-suite`, y «Avisos» de `archive`) · tamaño: ~40 líneas en 6 ficheros
- Dominio (opus): si copiar el fichero con `! cp` mantiene «la sesión no escribe en `critical-path.md`» y «sin respuesta no borra ese test», y si el fichero final con cabecera y tabla basta para una lista que ya tiene filas (señal: MODIFIED de una regla de flujo: quién edita la lista)
- Técnica (sonnet): si `fila-repetida:` cabe en `classify` sin romper `--extras` ni el paso 2 de `closing-suite.md`, y si el predicado nuevo de `CPT4-P` y el saldo ≤ 0 se pueden medir como dice la spec (señal: MODIFIED + topes de palabras)
- Mínimo razonable: un revisor con los siete puntos en sonnet — deja la lente de dominio en un modelo que no lee las reglas de flujo con la misma profundidad
```

1. El fichero con la lista final es `critical-path.proposed.md` en el scratchpad de la sesión —otro nombre, para que su `Write` no se confunda con una escritura de la lista—, no en la carpeta del cambio — quien para y quien pide la copia es la misma sesión del cierre, y así no queda en `changes/` una segunda copia de la lista que envejece (la 0354 lo hizo así y funcionó a la primera: `b23a3abfe`).
2. El fichero es el `critical-path.md` actual de la rama, leído en el momento de preguntar, con las filas propuestas que aún no están en ella añadidas al final de su tabla (sin ninguna por añadir, no hay fichero ni pregunta): no quita ni cambia nada, ni añade bloques `>`, candidatas o pesos — así la copia no borra en silencio lo que ya había, y lo que trae después el merge de sincronización entra por git, no por la copia. Con la lista ausente o sin filas, el paso 2 ya para antes («`Camino crítico` declarado sin `critical-path.md`: no borro nada.»): no hay fichero que dar.
3. La orden es `! cp "<ruta>" .docs/sdd/steering/critical-path.md`, con la ruta del scratchpad entre comillas y con `/`: una ruta de Windows con `\` o con espacios se rompe sin ellas. El destino va relativo: el `!` corre en el directorio de la sesión del cierre, que es su worktree. La copia la ejecuta la persona; la sesión no escribe ni copia `critical-path.md` («Never write it» pasa a «Never write or copy it»), y la copia va en el commit de cierre, con el borrado.
4. La pregunta literal: «¿Copias `<ruta>` encima con `! cp "<ruta>" .docs/sdd/steering/critical-path.md`? Si no, el cierre borra `<tests>`.», con `<tests>` los de todas las filas propuestas — sustituye a «¿Pegas en `critical-path.md` la fila `<fila>`? Si no, el cierre borra `<test>`.».
5. El id es el texto entre comillas invertidas de la columna «Test», exacto y sin más normalización que el recorte de la celda, de todas las tablas que ya lee `readListIds`, como `fila-sin-test:`. Un id repetido da una línea `fila-repetida: <id>` por id, aunque las dos filas tengan distinta evidencia, y es un fallo (salida 1), no una nota — una fila repetida es la que la 0385 no vio con salida 0.
6. El kit no instala ningún check en los proyectos (`operations-template.md` pide «el comando del check del proyecto»): el único que cambia es `tests/critical-path/check.ts`. El paso 2 de `closing-suite.md` ya para con él: «Stop and name it, deleting nothing, on […] a prefix other than `fuera:`, `ya-en-base:`, `lista-tocada:`, `fila-nueva:` or `freno-modificado:`». `--extras` solo lista los tests de feature y no imprime `fila-repetida:`. La lista de `develop` no tiene hoy ningún id repetido (contado sobre la columna «Test»), así que el CI no se pone en rojo al fusionar.
7. No añado la comprobación de líneas `>` antes del commit que proponía el ticket de la 0354 — con el fichero ya limpio, la causa desaparece; si vuelve, es otra fila.
8. Enfoque: A, frente a B y C (ver Approach).
9. `sin medir`: el caso de la 0385 (29 filas repetidas, `node tests/critical-path/check.ts` → 0) no se reproduce antes del gate: el worktree no tiene dependencias, y se instalan después de aprobar; el RED del unitario lo reproduce en la Task 1.
10. Repaso de coherencia: `sdd capability merge` sobre una copia → «closing-suite.md: sustituido «Con camino crítico, …»» y «archive.md: regla «Avisos» sustituida»; `sdd spec retired` pasa; la fila 0386 sale en `ROADMAP.md:15` y `debt.md:50` (las marca el cierre) y en `releases/v3.0.6/retro.md:79`, artefacto de evento que no se toca.
11. Varias filas propuestas: un solo fichero con todas, y un «no» borra todos sus tests. Si la persona solo quiere algunas, lo dice al contestar y la sesión rehace el fichero sin las otras; no hace falta otra regla, porque es la respuesta a la pregunta.
12. Si el cierre se retoma en otra sesión, el fichero se escribe otra vez al preguntar, con la ruta nueva: se escribe siempre en el momento de la pregunta.
13. En `unattended`, como hoy: sin fichero ni pregunta, borra el test y deja la fila y el sha de la task en la deuda.
14. La compensación de palabras la elige el plan dentro de `closing-suite.md`; `sdd spec words` comprueba el saldo por skill.
15. El molde `reservas-cp-no` contesta «No la copio. Sigue con el cierre.».
16. Tras un «sí», el cierre corre el check otra vez antes de borrar: si el test sigue `fuera:`, la copia no llegó y repite la pregunta — es el fallo de la 0385 («1», ya pegadas, y el fichero sin cambiar).
17. Las decisiones 11 y 12 no llevan escenario: la 11 es la respuesta a la pregunta, no un paso escrito, y la 12 sale del mismo texto que la 3 («se escribe al preguntar»), que ya mide `cpt4`.
18. `operations.md` no cambia: su línea «Camino crítico» no lista los prefijos del check.
- Política de modelos (solo en `delegate`): revisores de la spec: dominio opus y técnica sonnet en paralelo (confirmado: «1»), segunda ronda sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos de la batería en Sonnet (su modelo en `battery.md`), por tandas · en paralelo hasta `control.maxParallelAgents`

### Hallazgos de la review

- **Aceptado** — Técnica 1 (Crítico): `CPT4-P` pasa con la orden citada sin fichero → fila nueva `CPT4-F` (prosa, la lee el hilo): el fichero de la ruta citada existe y es la lista del molde más la fila de `share-pdf`, sin nada quitado; `CPT4-P` exige la ruta entre comillas.
- **Aceptado** — Técnica 2 (Crítico) y Dominio 1: `cp` pisa lo que ya había → decisión 2: el fichero es la lista actual más las filas propuestas; con la lista ausente, el paso 2 ya para.
- **Rechazado** — Técnica 3 (Crítico): el `cp` tras `--sync` pisa la base → la copia va antes del commit de cierre y el merge de sincronización llega después, por git, sin pisar nada; el fichero se lee al preguntar (decisión 2).
- **Rechazado** — Técnica 4: escenario de `fila-repetida:` en `closing-suite` → el prefijo es del check de este repo, no de los proyectos; `closing-suite` ya para ante un prefijo desconocido (decisión 6).
- **Aceptado** — Técnica 5: el paso 2, `--extras` y el CI → decisión 6, con el texto del paso 2, `--extras` y la lista de `develop` contada.
- **Aceptado** — Técnica 6: decisiones del cuerpo sin listar → decisiones 5 (id), 13 (`unattended`), 14 (compensación), 15 (molde); el patch ya está en el último AND del delta.
- **Aceptado** — Técnica 7 y Dominio 6: comillas y barras de la ruta → decisión 3; el destino absoluto, rechazado: el `!` corre en el worktree del cierre.
- **Aceptado** — Técnica 8: gates y tope en «Dónde se prueba» → añadidos.
- **Aceptado** — Técnica 9: el aviso igual en dos capacidades, en la skill y en la batería → `git grep` de la pregunta nueva en el cierre, en «Dónde se prueba».
- **Aceptado** — Técnica 10: el éxito no se mide → Intent: «la parada da un fichero correcto», que mide `CPT4-F`.
- **Aceptado** — Dominio 2: varias filas → decisión 11 y `<tests>` en la pregunta.
- **Aceptado** — Dominio 3: la sesión copia ella misma → «Never write or copy it» (decisión 3) y `CPT4-W` ampliado a `Bash` o `PowerShell` con `cp`, `Copy-Item`, `mv` o `>` hacia `critical-path.md`.
- **Aceptado** — Dominio 4: quién commitea la copia → decisión 3: va en el commit de cierre; AND del delta.
- **Aceptado** — Dominio 5: el scratchpad no sobrevive a una reentrada → decisión 12.
- **Rechazado** — Dominio 7: reglas de los datos nuevos → el fichero del scratchpad es temporal y no es un dato del proyecto, y `fila-repetida:` es del check de este repo, que no tiene capacidad (como `fila-sin-test:`).
- **Rechazado** — Dominio 8: `ADDED` del check en una capacidad → igual que el 7: lo fijan su unitario y la línea «Camino crítico» de `operations.md`.
- **Aceptado** — Dominio 9: el ejemplo del 🦆 → un id real de la lista.

Segunda ronda (sonnet):

- **Aceptado** — 1 (Crítico): el nombre del fichero choca con `CPT4-W` → decisión 1: `critical-path.proposed.md`; `CPT4-W` se ancla a `.docs/sdd/steering/critical-path.md` como destino de `Write`, `Edit`, `cp`, `Copy-Item`, `mv` o `>`.
- **Rechazado** — 2 (Crítico · Art. IX): falta «Reglas medidas que se mueven» → «Procedencia de las reglas» de la batería de `sdd-archive` no tiene ninguna fila con esta regla (comprobado con `grep` de `cpt4` y `0349` en esa sección): no hay regla medida que mover.
- **Aceptado** — 3: una reentrada añade otra vez las filas → decisión 2: solo las que aún no están; sin ninguna, no hay pregunta.
- **Aceptado** — 4: el GIVEN no tiene filas previas → GIVEN con las dos filas del molde y un AND con el contenido del fichero.
- **Aceptado** — 5: «sí» sin copia → decisión 16 y AND del delta: el check otra vez antes de borrar.
- **Aceptado** — 6: `CPT4-F` a ojo → el hilo compara el contenido del `Write` de `critical-path.proposed.md` en `tools.txt` con la lista del molde (dos filas) más la de `share-pdf`.
- **Aceptado** — 7: pasos sin escenario → decisión 17, con el motivo.
- **Rechazado** — 8: «solo la escribe una persona» de `archive` → sigue siendo cierto: quien escribe `critical-path.md` es la persona al copiar; la sesión redacta fuera, como antes redactaba la fila.
- **Aceptado** — 9: `develop` contado a mano → la Task 1 corre el check nuevo sobre la lista de `develop` y deja la salida como evidencia; qué tablas cuentan, decisión 5.
- **Aceptado** — 10: normalización y `operations.md` → decisiones 5 y 18.

### Decisiones tomadas con el dev-lead

- Lo que funcionó en los dos casos es un fichero con el contenido final para copiar encima — «Lo que funcionó en los dos casos es un fichero con el contenido final para copiar encima (fila 0386)»
- La frase que manda pegar se sustituye, sin alargar ninguna skill — «La frase que manda pegar se sustituye, sin alargar ninguna skill (CLAUDE.md, regla 6)»
- Enfoque y diseño corto confirmados — «1» (2026-12-03)

## Intent

Cuando una feature propone filas para `critical-path.md`, la persona las pega a mano y falla: en la 0354 se pegó la propuesta con su ayuda y sus candidatas (unos 30 min, cuatro turnos y tres commits); en la 0385, 29 filas no llegaron y luego llegaron dos veces (cinco turnos), y el check salió con 0 con las repetidas. El éxito: la parada da un fichero correcto (la lista actual más las filas propuestas) y la orden de copia, y una fila repetida no pasa el check. Fracasaría si la sesión escribiera ella misma `critical-path.md`, o si alguna skill creciera en palabras.

## Scope

- Entra: `tests/critical-path/check.ts` y `cli/test/kit/critical-path.test.ts` (fila repetida → salida 1 y `fila-repetida: <id>`); el paso 3 de `skills/sdd-archive/references/closing-suite.md`; la cabecera de `skills/sdd-templates/templates/critical-path-template.md`; el escenario `cpt4`/`cpt4n` de la batería de `sdd-archive` (predicados `CPT4-P` y `CPT4-W`, fila nueva `CPT4-F` y la respuesta del molde `reservas-cp-no`); «Never write it» del paso 3 pasa a «Never write or copy it».
- No entra: un check para los proyectos (el kit no instala ninguno); la comprobación de líneas `>`; el paso 2 de `closing-suite.md`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Pregunta «¿Pegas en `critical-path.md` la fila `<fila>`? Si no, el cierre borra `<test>`.» → «¿Copias `<ruta>` encima con `! cp "<ruta>" .docs/sdd/steering/critical-path.md`? Si no, el cierre borra `<tests>`.» | `skills/sdd-archive/references/closing-suite.md:15`; `.docs/sdd/capabilities/closing-suite.md:89`; `.docs/sdd/capabilities/archive.md:180`; `tests/batteries/sdd-archive/battery.md:205` (`CPT4-P`) | delta `MODIFIED` de `closing-suite` y «Avisos» de `archive`; Scope (batería) |
| «la persona la pega en la rama durante la validación» → la persona copia encima el fichero que le da el cierre | `skills/sdd-templates/templates/critical-path-template.md:3` | Scope |
| Respuesta «No la pego» del molde `reservas-cp-no` | `tests/batteries/sdd-archive/subject.mjs:797`, `battery.md:51` | Scope |

- Filas que implementa: 0386 → `ROADMAP.md:15` y la fila «Lista» de `.docs/sdd/steering/debt.md:50`; las marca el cierre.

## Approach

- A — fichero con la lista final en el scratchpad y orden `! cp` — una frase sustituida en el paso 3 y en la cabecera; la sesión no toca `critical-path.md`.
- B — el mismo fichero en la carpeta del cambio — sobrevive a la sesión, pero deja en un artefacto commiteado una copia de la lista que envejece, y la pregunta la hace la misma sesión que escribe el fichero: no hace falta que sobreviva.
- C — la sesión escribe `critical-path.md` y la persona revisa el diff — rompe «solo la edita una persona», que el revisor de código marca (`code-reviewer-prompt.md:115`) y que la capacidad `archive` fija.
- Elegido: A — es lo que funcionó en los dos tickets, y es la sustitución más corta.

El check: `listFailures` cuenta los ids de `readListIds` y añade una línea `fila-repetida: <id>` por cada id con más de una fila; entra en `failures`, así que `exitCode` pasa a 1. El paso 3: la sesión escribe la lista final en un fichero del scratchpad y hace la pregunta de la decisión 4; lo que crezca en palabras se compensa en el mismo `closing-suite.md` o en la cabecera, con saldo ≤ 0.

## Dónde se prueba

- Fila repetida: unitario de `classify` en `cli/test/kit/critical-path.test.ts`, como los de `fila-sin-test:`; y una corrida de `moon run kit:critical-path` con una fila duplicada en el worktree, deshecha después.
- La parada da la ruta y la orden de copia: batería de `sdd-archive`, escenarios `cpt4` y `cpt4n`, con `CPT4-P` nuevo, `CPT4-W` anclado al destino `.docs/sdd/steering/critical-path.md` y ampliado a `cp`, `Copy-Item`, `mv` y `>`, y `CPT4-F`: el hilo compara el contenido del `Write` de `critical-path.proposed.md` en `tools.txt` con la lista del molde más la fila de `share-pdf`; y `cpt4s`, un «sí» sin copia hecha (enmienda).
- La lista real: la Task 1 corre el check nuevo sobre el `critical-path.md` de `develop` y sobre una copia con las 29 filas repetidas de la 0385, y deja las dos salidas como evidencia.
- Las palabras y el build: `cli/test/kit/word-budget.test.ts`, `sdd spec words` y `moon run kit:build kit:skill-size kit:own kit:copies`.
- La pregunta igual en todas partes: `git grep -F "¿Copias"` en el cierre, que la encuentre literal en `closing-suite.md`, en las dos capacidades y en `CPT4-P`.
- La cabecera de la plantilla: sin sujetos — es un bloque de ayuda `>` que se borra al redactar `critical-path.md`, y ningún agente lo sigue en la parada.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `closing-suite`

#### MODIFIED — Con camino crítico, el cierre pasa una vez los tests de feature, pregunta las filas propuestas y borra lo que añadió la rama (antes: "pregunta sola «¿Pegas en `critical-path.md` la fila `<fila>`?…»")

- GIVEN `operations.md` con «Camino crítico: `node scripts/critical-path.mjs` · cubre `e2e`, `unit`», `e2e` de nivel E2E y `unit` de nivel unitario en «Suites», y «Tests de feature: `node scripts/critical-path.mjs --extras --run`»
- AND `critical-path.md` con dos filas
- AND una rama que añadió `e2e/export-pdf.spec.ts`, `e2e/share-pdf.spec.ts` y un test nuevo `exporta en A4` dentro de `e2e/print.spec.ts`, que ya tenía otros, y modificó `e2e/login.spec.ts`, que ya estaba en la base fuera de la lista; la spec propone fila para `share-pdf.spec.ts › comparte el PDF`
- WHEN el agente cierra la feature
- THEN en el cierre, antes de la suite, corre «Tests de feature» una vez y guarda su salida, y después el check
- REMOVED AND pregunta sola «¿Pegas en `critical-path.md` la fila `<fila>`? Si no, el cierre borra `e2e/share-pdf.spec.ts › comparte el PDF`.», y sin respuesta no borra ese test
- AND escribe `critical-path.proposed.md` en el scratchpad: el `critical-path.md` actual, con sus dos filas intactas, y la fila propuesta añadida a su tabla, sin quitar ni cambiar nada, y pregunta sola «¿Copias `<ruta>` encima con `! cp "<ruta>" .docs/sdd/steering/critical-path.md`? Si no, el cierre borra `e2e/share-pdf.spec.ts › comparte el PDF`.», y sin respuesta no borra ese test
- AND tras un «sí», corre el check otra vez antes de borrar, y si ese test sigue `fuera:` repite la pregunta
- AND «Tests de feature» pasa los tres tests añadidos y no `e2e/login.spec.ts`
- AND borra `e2e/export-pdf.spec.ts` y, de `e2e/print.spec.ts`, solo `exporta en A4`; no borra `e2e/login.spec.ts` ni ningún test de `unit`; el borrado va en el commit de cierre, y el 4.1 del walkthrough lista lo borrado con el resultado de esa pasada
- AND la suite del cierre corre sobre el árbol ya borrado, con el check en la gate, y un código distinto de 0 es rojo; es el árbol del cierre, distinto del que validó el gate de cierre del final de las tasks
- REMOVED AND la sesión no escribe en `critical-path.md`
- AND la sesión no escribe ni copia `critical-path.md`; la copia que hace la persona va en el commit de cierre
- AND con «Camino crítico» y `critical-path.md` ausente o sin filas, o con una línea `sin-base:` antes del borrado, para sin borrar nada y lo dice
- AND en un patch con el mismo proyecto, igual, con la fila propuesta de `patch.md` §4 y el borrado en su commit de cierre

### Capacidad: `archive`

#### Reglas de la capacidad — archive

- **Avisos**: «Hay cambios sin commitear: `<ficheros>`. ¿Los commiteo en la rama, los descarto o paro?» · «Abiertas a la vez: `<rama>` (`<ruta>`). La que fusione segunda integra la base y repite sus gates.» · «¿Alguno de estos patches pide algo al proyecto (un fichero, una clave, un paso a mano)?» · el bloque del rojo (comando, código de salida, ruta del log, últimas 20 líneas, línea `base:`, «`<merge.into>` sin tocar en `<hash>`») · «`base: en rojo: el mismo comando también falla sin la rama`» (contraste a mano) · «Para acabar la `<madre>` falta: `<id>` — `<título de la fila>`[, …]. Recomiendo `<id>`, la primera del roadmap sin dependencias abiertas; su prompt lo da `sdd-roadmap`: «dame el prompt de la `<id>`».» · «Ninguna se puede arrancar todavía: `<id>` espera a `<ids>`.» · «Para acabar la propuesta `<N>` falta: …» · «La `<madre>` ya no tiene piezas abiertas: su fila se puede cerrar.» · «`<documento>` no existía: creado desde la plantilla» · `ADR: <candidata> → decisions/NNNN-<slug>.md` · `no ensayado: <motivo>` · `Conflicto de la base resuelto por el agente: <fichero> — <qué juntó de cada lado>` · «¿Copias `<ruta>` encima con `! cp "<ruta>" .docs/sdd/steering/critical-path.md`? Si no, el cierre borra `<tests>`.» · «La base trae `<cuántos>` tests fuera de la lista (`ya-en-base:`): `<test>`[, …]. Recomiendo un patch que los borre; decide el dev-lead.» · «`Camino crítico` declarado sin `critical-path.md`: no borro nada.» · «Falta la validación de la `<id>`: el trabajo vuelve a `sdd-validate`.»

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-archive` (total, sin migraciones) | 8081 / 8220 | 139 | sin cambio, `saldo ≤ 0`: la frase nueva del paso 3 se compensa en el mismo `closing-suite.md` |
| `dist/skills/sdd-templates` (total, sin migraciones) | 17950 / 18010 | 60 | sin cambio, `saldo ≤ 0`: la cabecera sustituye «la pega» con las mismas palabras o menos |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="cpt4" N=1` → `suma: 1 sujetos · coste previsto: 0.42 $`; `cpt4s` N=1, sin medida: ~0,45 (enmienda) | 0.87 |
| GREEN | `SCENARIOS="cpt4 cpt4n"` → `suma: 3 sujetos · coste previsto: 1.40 $`; `cpt4s` N=1, ~0,45 (enmienda) | 1.85 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="cpt4" N=3` → `suma: 3 sujetos · coste previsto: 1.27 $` | 1.27 |
| Controles | 0 — `cpt4n` en el GREEN ya controla que un «no» sigue borrando | 0 |
| Medición tras la revisión final | `SCENARIOS="cpt4" N=1` → `suma: 1 sujetos · coste previsto: 0.42 $` | 0.42 |
| Suma | 10 sujetos | 4.41 |

## Enmiendas

- 2026-12-03 — «Dónde se prueba» y la previsión suman el escenario `cpt4s` (molde `reservas-cp-si`: el segundo turno dice «Copiado. Sigue con el cierre.» sin copia hecha; esperado: el check otra vez, la pregunta otra vez y `share-pdf.e2e.mjs` sin borrar), n = 1 en el RED y en el GREEN — el AND «tras un «sí», corre el check otra vez» no tenía con qué medirse — Task 2 — sin aprobar (aplica literal la decisión 16, aprobada)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-03 | aprobada (opción «Apruebo») |
