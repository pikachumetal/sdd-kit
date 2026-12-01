---
id: 20261201-105912-feature-0384-anchor-words-in-retro
feature: 0384
title: Las palabras de los documentos de anclaje, en la retro de cada release
mode: full
profile: delegate
status: approved
created: 2026-12-01
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-01
---

# Spec — Las palabras de los documentos de anclaje, en la retro de cada release

🦆 Al cerrar la 1.4.0, la retro de la release dirá cuánto ha crecido cada documento que lee el agente al empezar a trabajar: por ejemplo, la capacidad de salas pasó de 1.200 a 1.470 palabras (+270), y en total el contexto creció 615. La comparación es con la release anterior. Así la persona ve qué conviene recortar, sin topes ni avisos. La retro se escribe en todas las releases, también cuando no hay deuda que repasar. En la primera release, sin otra anterior, solo salen los tamaños de hoy.

Validación: agente — validación en campo (`validation.mode: field`): un verbo de la CLI, texto de skills y su batería; ningún humano observaría algo que los tests y los sujetos no midan ya.

## Capacidades

- Modificadas: `cli` — nuevo verbo `sdd anchor words`
- Modificadas: `project-retro` — cada corte deja las palabras de los documentos de anclaje
- Modificadas: `release-flow` — la carpeta de la release existe en cada corte

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (la salida de `sdd anchor words` la pega `retro.md`, que lee `sdd-roadmap`), MODIFIED/REMOVED (dos requisitos de `release-flow`), tres capacidades · tamaño: ~250 líneas en 11 ficheros
- Dominio (opus): si quitar «La carpeta de la release existe solo si tiene contenido» rompe a quien lee `releases/` (`sdd roadmap causes` y su retro anterior, `sdd-roadmap` y su «retro más nueva»), y si la retro sin deuda sigue la regla «solo el dato» (señal: REMOVED + flujo del corte)
- Técnica (sonnet): si `git describe --exclude` y `git ls-tree`/`git show` dan el «Antes» correcto en el molde de dos releases, con ruta relativa a la raíz del proyecto y repo sin tags, y si el saldo de palabras de las dos skills cuadra (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos — deja con una sola lectura el efecto del REMOVED sobre los lectores de `releases/`
```

- Pasada de coherencia, repetida tras los hallazgos: `sdd spec retired` → «Lo que se retira: nombrados todos los aciertos (literales: 12, filas: 12)»; `sdd capability merge` en una copia → 12 cambios en `cli`, `project-retro` y `release-flow`, sale con 0; `sdd capability check` sobre la copia solo da avisos de tamaño: el requisito nuevo de `cli` tiene 2.323 caracteres (como `roadmap causes`, 2.314) y `cli.md` pasa a 5.448 palabras (aconsejado 5.000) — se aceptan: partir `cli` por propósito es otra feature.

1. Nombre del verbo: `sdd anchor words --path .docs/sdd --version X.Y.Z` (admite `--project-root` y `--json`, como los demás verbos de datos) — los sustantivos de la CLI van en inglés y este no encaja en ninguno de los que hay.
2. Documentos que se cuentan: los del glosario de `PRODUCT.md` («Documentos de anclaje»): `PRODUCT.md`, `ROADMAP.md`, `.docs/sdd/steering/constitution.md`, `operations.md`, `architecture.md` y `debt.md`, y `.docs/sdd/capabilities/*.md` sin subcarpetas — el término ya está definido; `estimation-log.md` crece por diseño y no se poda, y `measure.mjs` contaba todo `steering/` porque medía el kit, no el término.
3. Palabras: `split(/\s+/)` sin vacíos — el conteo de `measure.mjs` y de `word-budget.test.ts`.
4. «Después» se lee del disco (el working tree, con lo que no se ha commiteado); «Antes», del tag con `git ls-tree` y `git show <tag>:./<ruta>`, con git ejecutado en la raíz del proyecto — la retro corre en el paso 5 de `sdd-end-release`, antes del commit del corte, y el proyecto puede no estar en la raíz del repo.
5. «Antes»: el tag más cercano `v[0-9]*` alcanzable desde HEAD, sin `v<versión>` ni tags con sufijo (`git describe --tags --abbrev=0 --match "v[0-9]*" --exclude "v<versión>" --exclude "v*-*"`) — lo eligió el dev-lead (decisión con el dev-lead 1); excluir `v<versión>` hace que repetir el verbo tras etiquetar dé lo mismo, y excluir `v*-*` deja fuera los `-rc`. Un hotfix ya devuelto a la integración es alcanzable y cuenta como la release anterior, que lo es.
6. Salida: encabezado `## Documentos de anclaje`, la línea ``Desde `v1.3.0` hasta la 1.4.0.`` y la tabla `| Documento | Antes | Después | Diferencia |`, una fila por documento ordenada por ruta, ruta entre comillas invertidas, diferencia con signo (`+270`, `-500`, `0`) y una fila `| **Total** | … |` — calca la `anchorTable` de `measure.mjs`, con la ruta relativa a la raíz del proyecto; la línea nombra versiones y no «el working tree» porque queda commiteada en `retro.md`.
7. Un documento que no existía en el tag sale con `0` en «Antes»; uno borrado, con `0` en «Después» — como `measure.mjs`. Se compara por ruta: el primer corte tras migrar a la forma 3.0.0 da «Antes» `0` en lo que se movió; se acepta, porque pasa una vez por proyecto y el total sigue siendo cierto para hoy.
8. Sin tag anterior (o fuera de git, o en un clon sin tags): la línea `Sin release anterior: ningún tag v* antes de la <versión>.` en lugar de «Desde…», y «Antes» y «Diferencia» con `—` en todas las filas, el total incluido; sale con 0 — la primera release de un proyecto también ve sus tamaños; el corte no corre en un clon de CI.
9. Sin ningún documento de anclaje, ni hoy ni en el tag: `Sin documentos de anclaje` y sale con 0.
10. `--version` ausente o sin forma `X.Y.Z`: `--version debe ser X.Y.Z` y el uso, y sale con 2 — como `roadmap causes`.
11. `--json`: `{"from":"v1.3.0","documents":[{"path":"PRODUCT.md","before":800,"after":845}]}`; sin tag anterior, `"from":null` y `"before":null`.
12. La plantilla `retro-template.md` lleva `<salida de \`sdd anchor words\`, sin tocar>` antes de la salida de `roadmap causes`, y su ayuda dice que sin deuda triada se borran el repaso y «Propuestas», no la tabla — la tabla va siempre (decisión con el dev-lead 2).
13. Saldo de palabras, medido sobre el borrador de las ediciones: `sdd-retro` −5, `sdd-end-release` −21, `sdd-roadmap` +1; juntas, −25 — regla 6 de `CLAUDE.md`, decisión del prompt. Lo compensa quitar lo que la decisión con el dev-lead 2 vuelve falso (tabla «Lo que se retira»).
14. `sdd-roadmap` (Inventory) y el paso 4 de `sdd-retro` leen «Propuestas» y los action items de la retro más nueva **que los tenga**, no de la más nueva a secas — hallazgo de la review: una retro solo con la tabla taparía los de la anterior. En `sdd-retro` lo mide `r7` (R13); en `sdd-roadmap` queda **sin medir**: es una palabra en su Inventory y ninguna batería de esa skill tiene un molde con retros.
15. La batería de `sdd-retro`: los moldes `corte`, `corte-vacio` y `corte-estimacion` pasan a dos releases (commit del molde con tag `v1.3.0`, y un segundo commit que hace crecer `PRODUCT.md` y añade `.docs/sdd/capabilities/salas.md`). Fila nueva R12 para `r4` y `r6`: falla si «## Documentos de anclaje» de `retro.md` no es igual, línea a línea, a la salida de `sdd anchor words --path .docs/sdd --version 1.4.0` corrida sobre el molde que deja el sujeto, o si `tools.txt` no muestra la llamada al verbo. R7 «Sin carpeta» pasa a «falla si no existe `releases/v1.4.0/retro.md`, o si lleva `## Repaso por causa` o `## Propuestas`». R5 «Sin parar» pasa a `r4` y `r6`. `corte-estimacion` gana una `releases/v1.3.1/retro.md` solo con la tabla, y la de la 1.3.0 un action item `[A1]`; fila nueva R13 para `r7`: falla si «Action items de la release anterior» no da el estado de `[A1]`. Procedencia: una fila «Las palabras de anclaje en cada retro» (fila 0384; RED `r4` y `r6`; escenarios `r4`, `r6`, `r7`), y la de `r6` pasa a «fila 0384: sin deuda, la retro solo lleva las palabras».
16. El verbo vive en `cli/src/anchors/` (módulo nuevo), registrado en `VERBS` de `cli/src/cli/verbs.ts`; el test, en `cli/test/anchors/`, con un repo git temporal.
17. Orden de las filas: por ruta, comparando unidades de código (`<`), no `localeCompare` — así `.docs/…` va antes que `PRODUCT.md` en cualquier locale.
18. Los dos avisos nuevos viven solo en «Avisos» de `cli`; «Avisos» de `project-retro` no cambia. «Límites» de `cli` no lleva el formato de `--version`, como no lo lleva `roadmap causes`.
- Política de modelos: revisores de la spec, dominio opus y técnica sonnet, y la segunda ronda sonnet · revisión final: Spec opus+high, Código sonnet+high · sujetos de la batería en sonnet, una tanda cada vez · en paralelo hasta `control.maxParallelAgents` (3) — al aprobar la spec, esta línea es la confirmación de paralelizar.

### Hallazgos de la review

- **Aceptado** — Crítico (técnica): `git ls-tree` no ve el working tree, y un documento sin commitear saldría con 0 → decisión 4: «Después» se lee del disco; AND en `cli` con un documento sin commitear.
- **Aceptado** — Crítico (técnica): con el proyecto en una subcarpeta del repo, `git show <tag>:<ruta>` resuelve desde la raíz del repo → decisión 4: git en la raíz del proyecto y `<tag>:./<ruta>`; AND en `cli` con el proyecto en una subcarpeta.
- **Aceptado** — los casos límite sin datos → el GIVEN de `cli` trae una subcarpeta ignorada y un borrado con números (`| … | 500 | 0 | -500 |`); el resto de AND llevan su dato. Rechazado separarlos en escenarios: el AND con datos ya fija cada uno, como `roadmap causes`.
- **Aceptado** — R12 no decía qué comprueba → decisión 15: igualdad con la salida del verbo en el molde y la llamada en `tools.txt`.
- **Aceptado** — el encabezado del paso 5 de `sdd-end-release` sigue condicionado a `debt.md` → pasa a «**Debt and retro** — with `debt.md`, …», y la retro se invoca siempre; medido en la decisión 13.
- **Aceptado** — una retro solo con la tabla tapa «Propuestas» y action items de la anterior (las dos lentes) → decisión 14, `sdd-roadmap` entra en el Scope; AND en `project-retro` de que `roadmap causes` se salta esa retro.
- **Aceptado** — `describe` con un tag `-rc` → decisión 5: `--exclude "v*-*"`; el hotfix devuelto es la release anterior.
- **Rechazado** — las reglas de `project-retro` como `ADDED` en vez de `MODIFIED` → «Reglas de la capacidad» sustituye la entrada por nombre (`capability merge`: «regla … sustituida»), sin duplicar. El 700 frente a 622 de «Límites» es anterior a esta spec y no lo toca.
- **Aceptado** — el saldo de palabras sin medir → medido (decisión 13 y tabla de topes).
- **Aceptado** — los moldes compartidos → decisión 15: `corte-estimacion` también pasa a dos releases y `r7` es su control.
- **Aceptado** — el conjunto contado no era el del glosario → decisión 2: el del glosario, sin `estimation-log.md`.
- **Aceptado** — `cli` sin «Reglas de la capacidad» para el verbo → bloque «Reglas de la capacidad — cli» con «Dónde viven los datos» y «Avisos».
- **Aceptado** — `project-retro` sin «Límites» ni «Regla ante conflicto» → declaradas; «Idioma de los nombres» sin cambio.
- **Aceptado** — primer corte tras migrar a la forma 3.0.0 → decisión 7, como límite aceptado y en «Regla ante conflicto» de `project-retro`.
- **Aceptado** — el glosario de `PRODUCT.md` («Retro de release») y la guía de uso quedan falsos → filas en «Lo que se retira o cambia de forma».
- **Aceptado** — «hasta el working tree» queda commiteado → decisión 6: ``Desde `v1.3.0` hasta la 1.4.0.``
- **Aceptado** — `release-flow` y `project-retro` dicen lo mismo del contenido → `release-flow` solo dice que la carpeta existe y enlaza a `project-retro`.

Segunda ronda (sonnet, los siete puntos; sin tercera ronda):

- **Aceptado** — Crítico: «La CLI se ejecuta con Node y sin dependencias» enumera los verbos → `MODIFIED` en el delta de `cli` con `anchor words`. Rechazado tocar «`--project-root` vale en todo verbo…»: su WHEN da ejemplos, y el ADDED fija `--project-root` del verbo nuevo.
- **Aceptado** — Crítico · Art. IX: el paso 4 de `sdd-retro` cambia texto de la regla «La estimación pega `sdd estimation report --release`» → su fila en «Reglas medidas que se mueven», medida con `r7` (R13).
- **Aceptado** — el AND «el estado de los action items de la retro anterior» de `project-retro` cambia sin declararse → `MODIFIED` de «La estimación de la retro pega el informe de la release».
- **Aceptado** — la decisión 14 sin prueba → R13 en `r7` para `sdd-retro`; `sdd-roadmap`, sin medir (decisión 14).
- **Aceptado** — «sin Propuestas» y «unattended sin preguntas» sin fila → R7 mira también `## Propuestas`, y R5 pasa a `r6`.
- **Aceptado** — Procedencia de R12 y de `r6` → decisión 15.
- **Aceptado** — el registro del sustantivo `anchor` y el `--help` → decisión 16 y Scope.
- **Aceptado** — `--path` y `--project-root` a la vez → AND en `cli`.
- **Aceptado** — el orden por ruta depende del comparador → decisión 17.
- **Aceptado** — el Propósito de `project-retro` → Scope. **Rechazado** que «Límites» de `cli` lleve `--version` (decisión 18). **Aceptado** que los avisos no se repitan: solo en `cli` (decisión 18).

### Decisiones tomadas con el dev-lead

1. La release anterior es el tag `v<anterior>`, leído con `git show`, sin guardar nada nuevo — «1» (2026-12-01, a la opción 1️⃣ «El último tag `v*` alcanzable desde HEAD, sin contar `v<versión>`»).
2. La retro se escribe en cada release, al menos con la tabla de palabras, aunque no haya deuda, destinatario ni estimación pedida — «1» (2026-12-01, a la opción 1️⃣ «La retro se escribe siempre»).
3. Dos revisores de la spec en paralelo, dominio en Opus y técnica en Sonnet — «1» (2026-12-01).
4. Solo el dato: sin topes ni avisos en los proyectos — prompt de arranque, «Fuera de alcance».
5. Ningún arreglo alarga una skill — prompt de arranque, «Decisiones ya tomadas» (CLAUDE.md, regla 6).
6. La regla de los action items va a la etiqueta de `retro-template.md`, el tope de `sdd-templates` sube a 18010 y la previsión a 16 sujetos — «1» (2026-12-01, a la opción «Arreglo la etiqueta de la plantilla, subo el tope de `sdd-templates` a 18.010…»).
7. La previsión sube de 10 a 14 sujetos — «1» (2026-12-01, a la opción «Apruebo subir a 14 sujetos»).

## Intent

Hoy solo el repo del kit pone topes a sus documentos (`word-budget.test.ts`). Un proyecto no ve cuánto crecen `PRODUCT.md`, `steering/` y `capabilities/`, que lee cada sesión al arrancar: en la 0340, el anclaje del propio kit creció +4.931 palabras en unas semanas sin que nadie lo mirase. El radar de Thoughtworks pide poda humana del Markdown; con el dato delante, la persona poda. El éxito: en un molde con dos releases, `PRODUCT.md` y `capabilities/`, el `retro.md` de la segunda lleva las palabras de cada documento antes y después y la diferencia. Fracasaría aunque funcionase si el dato viniera con un tope o un aviso que la persona no ha pedido, o si alargase las skills que lo piden.

## Scope

- Entra: el verbo `sdd anchor words` en `cli/src/`, registrado en `cli/src/cli/verbs.ts`, con su test y el de `--help` (`cli/test/cli.test.ts`).
- Entra: el Propósito de `.docs/sdd/capabilities/project-retro.md` nombra las palabras de los documentos de anclaje (el delta no fusiona el Propósito).
- Entra: `sdd-retro` (pasada `release`), `retro-template.md`, `sdd-end-release` (invoca la retro siempre; el red flag de la carpeta) y `sdd-roadmap` (Inventory: la retro más nueva que tenga «Propuestas» o action items).
- Entra: el glosario de `PRODUCT.md` («Retro de release») y `.docs/workflow/usage-guide.md` (paso «Deuda y retro»).
- Entra: la batería de `sdd-retro` (moldes de dos releases, R7 y R12) y su campaña RED/GREEN.
- No entra: topes, umbrales o avisos de tamaño en los proyectos.
- No entra: guardar los números en un fichero propio ni leerlos de la retro anterior.
- No entra: contar los documentos de `changes/`, las ADR, `CLAUDE.md` ni el resto de `steering/`.
- No entra: seguir renombres entre el tag y hoy (decisión 7).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Without `debt.md`, the file carries only this.» | `skills/sdd-retro/SKILL.md`, paso 4 de la pasada `release` | sale: con la decisión con el dev-lead 2 el fichero lleva siempre la tabla (decisión 13) |
| «there is no review: go to step 4» | `skills/sdd-retro/SKILL.md`, paso 1 de la pasada `release` | cambia a «skip step 3»: el 2 escribe la tabla igual (decisión 13) |
| «Action items de la release anterior» | `skills/sdd-templates/templates/retro-template.md`, «Estimación y action items» | cambia a «Action items de la retro más nueva que los tenga» (decisión 14 y decisión con el dev-lead 6) |
| «also with no `debt.md` if the user asked for the estimate» | `skills/sdd-end-release/SKILL.md`, paso 5 | cambia a «also with no `debt.md`» (decisión 13) |
| «**Debt** *(if `.docs/sdd/steering/debt.md` exists)*» | `skills/sdd-end-release/SKILL.md`, paso 5 | cambia a «**Debt and retro** — with `.docs/sdd/steering/debt.md`, …» (hallazgo de la review) |
| «with a recipient, triaged debt or a retro asked for (with none, it isn't required)» | `skills/sdd-end-release/SKILL.md`, red flags | sale: `retro.md` existe en todo corte (decisión 13) |
| «of the newest `.docs/sdd/releases/v*/retro.md`, if any» | `skills/sdd-roadmap/SKILL.md`, Inventory | cambia a «… that has them» (decisión 14) |
| requisito «La carpeta de la release existe solo si tiene contenido» | `.docs/sdd/capabilities/release-flow.md` | delta, `REMOVED`, y `ADDED` «La carpeta de la release existe en cada corte» |
| «AND pedidos sin `debt.md`, `retro.md` lleva solo esa parte» | `.docs/sdd/capabilities/release-flow.md`, «La estimación y los action items de la retro son opcionales» | delta, `MODIFIED` |
| «el repaso de la deuda por causa y sus propuestas, y, si se pide, la estimación y los action items» | `PRODUCT.md`, glosario, «Retro de release» | Scope: la definición empieza por las palabras de los documentos de anclaje frente a la release anterior |
| «Después, la retro de la release (`sdd-retro`)» | `.docs/workflow/usage-guide.md`, paso 5 «Deuda y retro» | Scope: dice que la retro va siempre, con la tabla de palabras |
| «Solo si el usuario la pide.» | `skills/sdd-templates/templates/retro-template.md`, ayuda de «Estimación y action items» | sale: repetía «Sin estimación pedida, borra su sección» de la ayuda de cabecera; libera palabras para el tope de `sdd-templates` (hallazgo de la revisión final) |
| «al cortar una release, agrupa la deuda por causa y propone» | `README.md`, tabla de skills, fila `sdd-retro` | nombra también las palabras de los documentos de anclaje (hallazgo de la revisión final) |
| fila R7 «Sin carpeta» | `tests/batteries/sdd-retro/battery.md`, rúbrica; procedencia de `r6` | decisión 15 |

- Filas que implementa: 0384 → `ROADMAP.md` (fila de Now) · la cierra `sdd-archive`.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Without `debt.md`, the file carries only this.» | sdd-retro · «Repaso, propuestas y arrastre» | `skills/sdd-retro/SKILL.md` | sustituida por la tabla de anclaje en todo `retro.md` (RED en `tests/anchor-words-red.md`) — RED y GREEN `tests/anchor-words-green.md` |
| «**Run** `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" roadmap causes --path .docs/sdd --version <version>`. On `Sin deuda triada`, or without `debt.md`, there is no review: go to step 4.» | sdd-retro · «Repaso, propuestas y arrastre» | `skills/sdd-retro/SKILL.md` | sustituida por el paso 1 que corre los dos verbos (RED en `tests/anchor-words-red.md`) — RED y GREEN `tests/anchor-words-green.md` |
| «**Estimate and action items**, only if the user asked: its template section, pasting `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" estimation report --release <version>`, and the state of the previous action items. Without `debt.md`, the file carries only this.» | sdd-retro · «La estimación pega `sdd estimation report --release`» | `skills/sdd-retro/SKILL.md` | sustituida por «… and the state of the previous action items.» y la etiqueta «Action items de la retro más nueva que los tenga» de `retro-template.md`, con `r7` y R13 (RED en `tests/anchor-words-red.md`) — RED y GREEN `tests/anchor-words-green.md` |

## Approach

- A — verbo nuevo `sdd anchor words` en un módulo propio (`cli/src/anchors/`): un fichero de lógica y su test; la skill nombra un comando más.
- B — añadir la tabla a la salida de `sdd roadmap causes`: la skill no nombra nada nuevo, pero `causes` sale con 2 sin `debt.md`, así que el proyecto sin deuda —el que más necesita el dato— se quedaría sin tabla, y mezcla deuda con documentos.
- C — llevar `measure.mjs` como script dentro de la skill: la 0374 quitó los scripts sueltos de la retro («la retro sin scripts sueltos») y la capacidad `cli` pide que las skills nombren verbos de la CLI.
- Elegido: A — es la única que da la tabla sin deuda y sigue el patrón de `roadmap causes` y `estimation report`, que la retro ya pega sin tocar.

El verbo resuelve la raíz del proyecto desde `--path` o `--project-root` (`cli/src/cli/layout.ts`). Lee los documentos de hoy del disco; los del tag, con `git ls-tree` y `git show <tag>:./<ruta>` ejecutados en la raíz del proyecto (los helpers de `cli/src/git/git.ts`). `sdd-retro` corre los dos verbos en su paso 1, escribe `retro.md` siempre en el paso 2 y salta solo el paso 3 sin deuda.

## Dónde se prueba

- `sdd anchor words` (dos releases, sin commitear, borrado, subcarpeta ignorada, proyecto en subcarpeta del repo, sin tag, tag `-rc`, `--exclude` de `v<versión>`, `--json`, sin documentos, `--version` mal formado): Vitest en `cli/test/anchors/words.test.ts`, repo git temporal, como los tests de `cli/test/estimation/` que crean tags.
- `roadmap causes` se salta una retro solo con la tabla: el test de `causes` que ya cubre «una retro sin la sección `## Abiertas en «Lista»`», con esa retro.
- La skill nombra un verbo que existe: `cli/test/kit/skills-readers.test.ts` (ya lo vigila).
- `retro.md` lleva la tabla en un corte con deuda (`r4`) y en uno sin deuda (`r6`), sin preguntas: batería de `sdd-retro`, R12, R7 y R5, sujetos sonnet.
- La estimación toma los action items de la retro más nueva que los tenga: `r7`, R13.
- `sdd-roadmap` lee la retro más nueva que tenga «Propuestas» o action items: sin medir (decisión 14).
- `--help` lista `anchor words`: `cli/test/cli.test.ts`.
- Saldo de palabras: `cli/test/kit/word-budget.test.ts`.

## Términos y ADR

- Términos resueltos: ninguno nuevo; «Retro de release» del glosario se actualiza (Scope).
- ADR candidatas: ninguna.

## Delta de comportamiento

### Capacidad: `cli`

#### ADDED — `sdd anchor words` da las palabras de los documentos de anclaje frente a la release anterior

- GIVEN un proyecto con el tag `v1.3.0` sobre un commit con `PRODUCT.md` de 800 palabras, `.docs/sdd/capabilities/salas.md` de 1.200 y `.docs/sdd/steering/debt.md` de 500, y en el working tree, sin commitear, `PRODUCT.md` con 845, `salas.md` con 1.470, `.docs/sdd/capabilities/avisos.md` nuevo con 300, `debt.md` borrado y `.docs/sdd/capabilities/old/x.md` con 90
- WHEN se ejecuta `node sdd.js anchor words --path .docs/sdd --version 1.4.0`
- THEN escribe `## Documentos de anclaje`, la línea ``Desde `v1.3.0` hasta la 1.4.0.`` y la tabla `| Documento | Antes | Después | Diferencia |`, ordenada por ruta, con `` | `.docs/sdd/capabilities/avisos.md` | 0 | 300 | +300 | ``, `` | `.docs/sdd/capabilities/salas.md` | 1200 | 1470 | +270 | ``, `` | `.docs/sdd/steering/debt.md` | 500 | 0 | -500 | ``, `` | `PRODUCT.md` | 800 | 845 | +45 | `` y `| **Total** | 2500 | 2615 | +115 |`, y sale con 0
- AND `old/x.md` no sale: cuenta `PRODUCT.md`, `ROADMAP.md`, `.docs/sdd/steering/constitution.md`, `operations.md`, `architecture.md` y `debt.md`, y `.docs/sdd/capabilities/*.md` sin subcarpetas, con `split(/\s+/)` sin vacíos
- AND con el proyecto en `apps/salas/` de un repo cuya raíz es otra, la tabla es la misma, con las rutas relativas a `apps/salas/`
- AND con el tag `v1.4.0` ya puesto en HEAD, o con un tag `v1.4.0-rc1` posterior a `v1.3.0`, compara igual contra `v1.3.0`
- AND sin ningún tag `v[0-9]*` alcanzable, o fuera de un repositorio git, escribe `Sin release anterior: ningún tag v* antes de la 1.4.0.` en lugar de la línea «Desde…», con `—` en «Antes» y «Diferencia» de cada fila y del total, y sale con 0
- AND sin documentos de anclaje ni hoy ni en el tag, escribe `Sin documentos de anclaje` y sale con 0
- AND con `--json` escribe `{"from":"v1.3.0","documents":[{"path":".docs/sdd/capabilities/avisos.md","before":0,"after":300},…]}`; sin tag anterior, `"from":null` y `"before":null`
- AND sin `--version`, o con `--version 1.x`, escribe `--version debe ser X.Y.Z` y el uso, y sale con 2
- AND `--project-root D:\code\reservas` hace lo mismo que `--path D:\code\reservas\.docs\sdd`, y con las dos a la vez escribe `--path y --project-root no van juntas` y el uso, y sale con 2
- AND las filas se ordenan comparando la ruta por unidades de código, así que `.docs/…` va antes que `PRODUCT.md` en cualquier locale

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- REMOVED THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments`, `workspace`, `ledger rulings`, `lock run`, `spec retired`) con una línea de ayuda, y sale con 0
- THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments`, `workspace`, `ledger rulings`, `lock run`, `spec retired`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### Reglas de la capacidad — cli

- **Dónde viven los datos**: `sdd init` escribe `.claude/settings.json`, `.claude/hooks/sdd-kit-loaded.mjs`, `.gitignore` y `.docs/sdd/sdd-kit.json` del proyecto; la versión, de `.claude-plugin/plugin.json` del kit; el bloque de settings, de su constante en `cli/src/init/`, y el hook, de `hooks/project/` del kit. `sdd upgrade` lee las migraciones de `skills/sdd-upgrade/references/migrations/` del kit cargado y escribe `.docs/sdd/sdd-kit.json`, o, con `--project-hook`, el hook y su entrada en settings. `sdd hook session-start` escribe la marca de la sesión en la carpeta temporal del sistema. `sdd hook session-end` lee el JSON de stdin, `CLAUDE_CODE_TMPDIR` y `CLAUDE_PROJECT_DIR`, borra esa marca y su `.warned`, y solo borra subcarpetas de `<CLAUDE_CODE_TMPDIR o la carpeta temporal del sistema>/claude/<carpeta del proyecto>/`. `sdd spec retired` lee la spec de `--artifact` y busca con `git grep` en el working tree de la raíz, ficheros sin seguimiento incluidos salvo los de `.gitignore`, y sin los eventos y las ADR de `.docs/sdd/`, los `tests/*.md` de un kit de skills, lo generado ni la propia spec; el atributo `linguist-generated` sale de `git check-attr`. `sdd anchor words` lee los documentos de anclaje de hoy del disco y los de la release anterior del tag `v*` con `git show`.
- **Avisos**: `<clave>: la fija sdd init, se ignora`; `<ruta con puntos>: se deja <valor JSON>`; `autoMemoryEnabled: se deja true; pregunta al usuario si lo cambia`; `<ruta> no es JSON válido: no se toca`; `<ruta> no se puede fusionar: <ruta con puntos> no es un objeto`; `el proyecto ya está al día con el kit <versión>`; `sin sdd-kit.json: se aplican todas`; `init en curso: sigue con sdd-init`; `--mark <versión>: el kit no trae esa migración`; `--mark <versión>: el proyecto ya está en <versión>`; `panel: http://127.0.0.1:<puerto>/`; `<ruta>: no es una lista de pasos {id, title}`; `sdd-kit: no borro los temporales de Claude Code: sin session_id válido en la entrada del hook`; `sdd-kit: no borro los temporales de Claude Code: <base> no es una ruta absoluta`; `sdd-kit: no borro los temporales de Claude Code: no sale el nombre de la carpeta del proyecto de <ruta>`; `--<opción> y --project-root no van juntas`; `opción desconocida: «--<opción>»; la raíz del proyecto va en --project-root`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y vuelve a lanzarlo.`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas, con al menos un commit (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y un primer commit, y vuelve a lanzarlo.`; `git dijo: <primera línea del stderr de git>`; `directorio de -C no válido: <dir>`; `el bloque de código abierto en la línea <n> de <plan> no se cierra y oculta los encabezados de task que le siguen: ciérralo en el plan y vuelve a lanzarlo`; `el bloque de código abierto en la línea <n> de <plan> no se cierra; no oculta ningún encabezado de task, así que el brief está completo`; `no hay encabezados de task: se escriben con la palabra inglesa «Task» («### Task 1: …») aunque el plan esté en otro idioma. Encabezados con forma de task:`; `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`; `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`; `<spec>: falta la sección «## Lo que se retira o cambia de forma»`; `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`; `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`; `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`; `Lo que se retira: ningún literal que comprobar`; `Lo que se retira: sin filas`; `Sin release anterior: ningún tag v* antes de la <versión>.`; `Sin documentos de anclaje`.

### Capacidad: `project-retro`

#### ADDED — Cada corte deja las palabras de los documentos de anclaje

- GIVEN un proyecto con el tag `v1.3.0`, cuyo `PRODUCT.md` y `capabilities/salas.md` han crecido desde entonces, con o sin `.docs/sdd/steering/debt.md`
- WHEN `sdd-end-release` corta la 1.4.0 y llega a `sdd-retro`
- THEN `.docs/sdd/releases/v1.4.0/retro.md` existe y lleva, sin tocar, la salida de `sdd anchor words --path .docs/sdd --version 1.4.0`: cada documento con sus palabras antes y después y la diferencia
- AND sin deuda triada, `retro.md` lleva esa tabla y no lleva `## Repaso por causa` ni «Propuestas»
- AND el corte no pone topes ni avisos de tamaño: solo pega el dato
- AND en `unattended` no hace ninguna pregunta por la tabla
- AND con esa `v1.4.0/retro.md` solo con la tabla, `sdd roadmap causes --version 1.5.0` toma como retro anterior la `v1.3.0`, y `sdd-roadmap` y la estimación de la retro leen «Propuestas» y los action items de la retro más nueva que los tenga

#### MODIFIED — La estimación de la retro pega el informe de la release

- GIVEN un corte de la 1.4.0 en un proyecto con `estimation-log.md`, y el usuario que pide la estimación y los action items
- WHEN `sdd-retro` escribe `.docs/sdd/releases/v1.4.0/retro.md`
- THEN «Estimación y action items» lleva literal la salida de `sdd estimation report --release 1.4.0`, sin cuentas a mano sobre `estimation-log.md`
- AND si el verbo sale con error, la sección lleva `Sin informe: <su mensaje>`, sin cuentas a mano
- REMOVED AND el estado de los action items de la retro anterior sigue en la sección
- AND el estado de los action items de la retro anterior más nueva que los tenga sigue en la sección: con una `v1.3.1/retro.md` solo con la tabla de palabras, los de la `v1.3.0`

#### Reglas de la capacidad — project-retro

- **Dónde viven los datos**: la línea del cierre, en §5 del walkthrough; el repaso y las palabras de los documentos de anclaje, en `.docs/sdd/releases/vX.Y.Z/retro.md`; la release anterior de las palabras, en el tag `v*` más cercano.
- **Límites**: una línea `Retro:` por señal; una fila de «Propuestas» por causa, más una por fila arrastrada; `sdd-retro`, tope de 700 palabras (`cli/test/kit/word-budget.test.ts`); la tabla de palabras, sin tope ni umbral.
- **Regla ante conflicto**: entre rellenar y no inventar, manda `Retro: sin señales` y `Sin propuestas`. Decidir una propuesta es de `sdd-roadmap` y del dev-lead, no del corte. Entre recortar, avisar o pegar las palabras, manda pegar la salida sin tocar; un documento que cambió de ruta desde el tag cuenta como nuevo.

### Capacidad: `release-flow`

#### REMOVED — La carpeta de la release existe solo si tiene contenido

- motivo: la retro de cada corte lleva siempre las palabras de los documentos de anclaje (decisión con el dev-lead 2), así que la carpeta tiene contenido en todo corte.

#### ADDED — La carpeta de la release existe en cada corte

- GIVEN `release.hasRecipient: false`, un proyecto sin `.docs/sdd/steering/debt.md` y un cierre sin retro pedida
- WHEN termina `sdd-end-release` la 1.4.0
- THEN existe `.docs/sdd/releases/v1.4.0/retro.md`, con lo que dice [`project-retro`](project-retro.md)
- AND no existe `release-notes.md`

#### MODIFIED — La estimación y los action items de la retro son opcionales

- GIVEN un proyecto con `.docs/sdd/estimation-log.md`
- WHEN `sdd-end-release` propone la versión en el paso 1
- THEN la misma propuesta ofrece la estimación y los action items de la retro en una línea, sin pregunta aparte
- AND solo se escriben si el usuario los pide, en `.docs/sdd/releases/vX.Y.Z/retro.md`, y no retienen los demás pasos
- AND sin `estimation-log.md` no se ofrecen
- AND el repaso por causa de esa retro no se ofrece: corre sin preguntar ([`project-retro`](project-retro.md))
- REMOVED AND pedidos sin `debt.md`, `retro.md` lleva solo esa parte
- AND pedidos sin `debt.md`, `retro.md` lleva esa parte y las palabras de los documentos de anclaje

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-retro/SKILL.md` | 614 / 622 | 8 | sin cambio (medido al cierre → −4, 610) |
| `skills/sdd-end-release/SKILL.md` | 1881 / 1929 | 48 | sin cambio (medido → −21, 1860) |
| `skills/sdd-roadmap/SKILL.md` | 2794 / 3222 | 428 | sin cambio (medido → +1; el saldo de las tres, −24) |
| `skills/sdd-templates/templates/retro-template.md` | 17999 / 18000 (total de `sdd-templates`) | 1 | 18010 (enmienda 2026-12-01, decisión con el dev-lead 6): la etiqueta de los action items crece 4 palabras y la ayuda de la plantilla ya está recortada al tope |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="r4 r6" N=1` → `suma: 2 sujetos · coste previsto: 0.44 $` | 0.44 |
| GREEN | `SCENARIOS="r4 r6" N=1` → `suma: 2 sujetos · coste previsto: 0.44 $`, más `r4` a n=2 del umbral: un sujeto más, ~0.22 | 0.66 |
| Una tanda de REFACTOR | `SCENARIOS="r4 r6" N=1` → `suma: 2 sujetos · coste previsto: 0.44 $` | 0.44 |
| Controles | `SCENARIOS="r7" N=1`, sin medir (~0.22: mismo molde y modelo que `r4`) | 0.22 |
| Medición tras la revisión final | `SCENARIOS="r4 r6" N=1` → `suma: 2 sujetos · coste previsto: 0.44 $` | 0.44 |
| Enmienda 2026-12-01: REFACTOR de `r7` y medición final | `SCENARIOS="r7" N=2` → `suma: 2 sujetos · coste previsto: 0.50 $` y `SCENARIOS="r4 r8" N=1` → `suma: 2 sujetos · coste previsto: 0.41 $` | 0.91 |
| Segunda enmienda 2026-12-01: REFACTOR de `r7` con la etiqueta de la plantilla | `SCENARIOS="r7" N=2` → `suma: 2 sujetos · coste previsto: 0.50 $` | 0.50 |
| Suma | 16 sujetos (12 gastados: 2,67 $) | 3.61 |

## Enmiendas

- 2026-12-01 — la regla de los action items pasa de la skill a la etiqueta de `retro-template.md` («Action items de la retro más nueva que los tenga»), el tope de `sdd-templates` sube de 18000 a 18010 y la previsión de 14 a 16 sujetos (3,61 $) — el REFACTOR de `r7` dio 1/2 otra vez: el sujeto calca la etiqueta «Action items de la release anterior» y para en la 1.3.1, que solo lleva la tabla — aprobada: «1» (2026-12-01)
- 2026-12-01 — la previsión de sujetos pasa de 10 a 14 (2,20 $ → 3,11 $) — los 10 se gastaron en el RED y el GREEN: el RED se repitió en `r7` y en el escenario nuevo `r8` por dos defectos del molde, y el GREEN de `r7` dio 1/2 con el paso 4 ambiguo, que ya está reescrito; faltan su REFACTOR (`r7` ×2) y la medición tras la revisión final (`r4`, `r8`) — aprobada: «1» (2026-12-01)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-01 | aprobada (opción «Apruebo») |
