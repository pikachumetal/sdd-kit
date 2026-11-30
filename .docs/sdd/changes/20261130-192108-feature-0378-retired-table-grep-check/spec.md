---
id: 20261130-192108-feature-0378-retired-table-grep-check
feature: 0378
title: Un check contrasta la tabla «Lo que se retira o cambia de forma» con git grep
mode: full
status: approved
created: 2026-11-30
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-11-30
---

# Spec — Un check contrasta la tabla «Lo que se retira o cambia de forma» con git grep

🦆 Hoy, antes de aprobar una spec, el agente tiene que buscar a mano cada texto que la spec quita o cambia, y en tres features se dejó sitios, como un fichero de capacidades que apareció a media implementación y costó una enmienda y una parada. Con este cambio, el kit trae una orden que hace esa búsqueda sola. La orden lee los textos citados en la tabla de lo que se retira y busca en todo el repositorio, salvo las carpetas de evidencia y lo generado. Si encuentra un sitio que la tabla no nombra, falla y dice el fichero y la línea, por ejemplo la línea 246 del fichero de capacidades del flujo de una feature. La frase de la skill que pedía buscar a mano pasa a pedir que se corra la orden, sin crecer.

Validación: agente — es una herramienta de la CLI y una frase de skill: el dev-lead no observaría nada que no midan el test de Vitest y la tanda de sujetos (`validation.mode: field`).

## Capacidades

- Modificadas: `cli` — el verbo nuevo `spec retired` entra en la lista de verbos y tiene sus requisitos
- Modificadas: `feature-flow` — «La spec se repasa antes del gate»: la búsqueda de lo retirado la hace `sdd spec retired`

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: MODIFIED (dos requisitos: «La CLI se ejecuta con Node y sin dependencias» y «La spec se repasa antes del gate»), contrato público (el verbo `spec retired` y su salida los consume `sdd-spec-approval` §1) · tamaño: ~250 líneas en 6 ficheros
- Dominio (sonnet): si el MODIFIED de «La spec se repasa antes del gate» conserva cada AND vigente y si la frase nueva de la skill sigue cubriendo los ids de fila (decisión 8) y las formas del literal; si un RED a 0 sujetos (decisión 12) cumple el Art. I (señal: MODIFIED)
- Técnica (sonnet): si las exclusiones (decisión 4) y la regla de sufijo y glob (decisión 5) dan falsos positivos o negativos sobre las tablas reales de `changes/`, y si `git grep -F` con pathspecs y `git check-attr --stdin` funcionan igual en Windows y Linux (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos — deja sin un lector dedicado o el contraste del Art. I o el de la extracción sobre las 737 filas reales
```

1. Las filas sin literal se nombran en un aviso con el texto `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`. El aviso no cambia el código de salida. — el texto lo propuse yo en la segunda pregunta; el dev-lead eligió la opción con «1».
2. Solo cuenta lo que queda a la izquierda de una `→` escrita fuera de las comillas. — en «Qué», la flecha separa la forma vieja de la nueva (`- Real:` → `- Esfuerzo real:`, del ejemplo de la plantilla), y la nueva todavía no tiene por qué estar en el repo.
3. Extracción de los literales de «Qué»:
   - Un «» manda sobre las comillas invertidas que lleva dentro: de «the ticket offer of `sdd-archive` names it» no se busca `sdd-archive` suelto.
   - Cada literal de la celda se busca por separado. `\|` se lee como `|`; un `|` sin escapar parte la celda, como en GFM. Las comillas invertidas dobles se leen como un span.
   - Un literal vacío o de solo espacios cuenta como fila sin literal.
   - Un literal de menos de 4 caracteres no se busca y da el aviso `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`. Un valor suelto como `.` casaría con casi cada línea, así que la forma «valor suelto» se cita con su contexto: `toBe('.')`.
   — si se buscara un nombre corto suelto, saldrían cientos de aciertos ajenos a la fila.
4. Exclusiones del grep:
   - los eventos y las ADR de `.docs/sdd/`, que no se reescriben (Art. XI; enmienda 2026-11-30): `.docs/sdd/changes/` y `.docs/sdd/specs/` (la carpeta de antes de la 3.0.1), `.docs/sdd/decisions/`, `.docs/sdd/field-reports/`, `.docs/sdd/kit-feedback/` y `.docs/sdd/releases/`, y `changelog.md` en cualquier carpeta y caja (`CHANGELOG.md` incluido). Un `specs/` fuera de `.docs/sdd/` (un OpenAPI) sí se busca;
   - el propio `--artifact` (enmienda 2026-11-30): cada literal de «Qué» está en él por fuerza. Su ruta se resuelve con `realpath` y se pasa relativa a la raíz del repo, con `/`. Si queda fuera del repo, no se excluye nada, porque `git grep` no lo ve;
   - `tests/*.md` del primer nivel, solo si la raíz tiene `skills/`;
   - los ficheros con `linguist-generated` a `set` o `true` en `git check-attr -z`, que en este repo es `dist/**`, por `.gitattributes`; con `-linguist-generated` o `=false` no se excluyen.
   — así coincide con la lista de eventos que ya usa la CLI (Art. XI: no se reescriben). `tests/*.md` es la evidencia de un kit de skills, y «tiene `skills/`» es su predicado observable (Art. II). Las baterías de `tests/batteries/**` no se excluyen porque fueron sitios perdidos en la 0345.
5. Cómo se reconoce un fichero nombrado en «Dónde aparece»:
   - Los tokens de la celda son cada span de comillas invertidas y cada palabra fuera de ellas (separadas por espacios, `;` o `,`) que lleva `/` o acaba en una extensión (`.md`, `.ts`…).
   - A cada token se le quita la cola de líneas `(:\d+([,-]\d+)*)*`, que cubre `:18,88,104` y `:49-50`. Un token que empieza por `:` (`:40`) no nombra fichero.
   - Un acierto cuenta como nombrado si un token es su ruta, un sufijo que corta en `/` con al menos un directorio (`a/battery.md`), un glob con `*` que casa con ella y tiene `/` y un segmento sin `*` (`skills/*/NOTICE`), o un nombre base suelto (`architecture.md`) cuando, entre los aciertos del literal, un único fichero lleva ese nombre base (las líneas de un mismo fichero no cuentan aparte).
   - La comparación es por fichero, no por línea.
   — las tablas reales abrevian rutas (`architecture.md:11`, `tests/upstream/check.ts:18,88,104`, `` los 11 `skills/*/NOTICE` `` en la 0300). Un nombre base suelto como `SKILL.md` daría por nombrados 821 ficheros, y un glob `*` solo los daría todos.
6. Salida, por stdout, salvo el uso en stderr:
   - Una línea por fichero sin nombrar, con su primera línea: `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`, y sale con 1.
   - Si un literal deja más de 20 ficheros sin nombrar, una sola línea `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`, y sale con 1. Un literal de contexto, como `CLAUDE.md` en una celda de la 0300 (229 aciertos), no inunda la salida.
   - Si todo está nombrado, `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`, y sale con 0. Si ninguna fila tiene literal, `Lo que se retira: ningún literal que comprobar`, y sale con 0.
   - Si la spec no tiene la sección, `<spec>: falta la sección «## Lo que se retira o cambia de forma»`, y sale con 1.
   - La fila de ejemplo de la plantilla es la que tiene «Qué» entre `<` y `>`. No se comprueba ni cuenta. Si la tabla solo trae esa fila o ninguna, `Lo que se retira: sin filas`, y sale con 0.
   - `<n>` cuenta las filas de datos desde 1, la de ejemplo incluida.
   — son los textos que decido yo; sin concordancia de número, para que «1» no dé «1 literales»; el resto de la CLI escribe sus mensajes en castellano.
7. Opciones y git:
   - El verbo toma `--artifact <spec.md>` (obligatoria: sin ella sale con 2 y el uso) y `--project-root <raíz>`; sin `--project-root`, usa el directorio actual. No toma `--json`.
   - Un artefacto que no existe sale con 1 y `no existe el artefacto: <ruta>`, como `capability check`.
   - La raíz del grep es la del repo, `git rev-parse --show-toplevel` desde `--project-root` (o el directorio actual). Las rutas de la salida y las de «Dónde aparece» se leen desde esa raíz, también con el proyecto en una subcarpeta de un monorepo, y las exclusiones de `.docs/sdd/` cuelgan de `--project-root`.
   - git se lanza con el lanzador de la CLI (`cli/src/git/git.ts`), sin shell y sin `GIT_DIR` ni las demás variables de git del entorno, como pide `architecture.md`.
   - Usa `git grep -z -n -F --untracked -e <literal>` con las exclusiones como pathspecs. `--untracked` mira los ficheros nuevos de la feature sin commitear (el caso de la 0345) y respeta `.gitignore` (`.temp/` queda fuera).
   - `git grep` con salida 1 es «sin aciertos». Con 2 o más, el verbo sale con 1 y `git dijo: <primera línea del stderr de git>`, el aviso que la CLI ya tiene.
   — el grep corre en la raíz del repo; con `-z`, una ruta no ASCII llega sin las comillas de `core.quotePath`; el JSON no lo pide nadie.
8. Los ids de fila («Filas que implementa») siguen buscándose a mano con `git grep`, y la frase de la skill lo dice. — viven en una línea fuera de la tabla, y el check solo lee «Qué».
9. `skills/sdd-templates/SKILL.md`, cuya tabla de verbos ya no los lista todos (le faltan `init`, `upgrade`, `lock run`…), no gana fila. — si la ganara, una skill se alargaría (regla 6 de `CLAUDE.md`).
10. El cierre (`sdd-archive`) no corre el verbo. — para entonces los literales ya se han retirado; el check evita el coste solo antes del gate.
11. Una pieza entra y otra sale. Sale la búsqueda a mano de `sdd-spec-approval` §1 y la lista de carpetas de evidencia de esa frase, que pasa a la CLI. Borrador de la frase, a pulir en la task. Tiene 61 palabras, las mismas que la vieja: las conté con `text.split(/\s+/).filter(Boolean).length`, el conteo de `cli/test/kit/word-budget.test.ts`. Que `kit:own` admita `«Qué»` entre «» no está medido: lo dice `kit:own` en la task, y si lo rechaza, pasa a «the first column».
   - de «search each name and each id … and run each real case» y «gets one row per hit, with its destination, and a THEN»
   - a «write each name in «Qué» of «Lo que se retira o cambia de forma» between «» or backticks, one per literal form (the string and its bare value with its context), run `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" spec retired --artifact <spec.md>` until it passes, and search each id with `git grep`; run each real case» y «Each row carries its destination, and a THEN»
   La frase cubre cuatro cosas: citar entre comillas, cada forma del literal, correr el verbo y los ids a mano.
12. La prueba de la frase sigue el Art. I con un escenario nuevo, `co9`, que copia el fallo de la 0345: la spec cambia un nombre que también citan un `capabilities/<x>.md` y un fixture de una batería, y ninguno está en «Dónde aparece». Va como RED con el texto de hoy, n = 1. **Decidido por el dev-lead en el gate** (aprobada con la spec): si el baseline no falla, el Art. I dice que la guidance no se escribe. Propongo escribir la frase igual, porque hay tres fallos de campo y el dev-lead fijó la herramienta en el prompt. Sin la frase, nadie corre el verbo. `co7` (formas), `co8` (caso contra su THEN) y `t1` (puntero a la fila que se implementa, la fila 287 de «Procedencia») van de control, porque la frase reescrita los rodea. `sp1` (fila 286) es estructural: vigila que la sección exista, y la frase nueva lo sigue pidiendo. `co6` (pasos numerados, fila 223) no va, porque su frase sigue literal y no se toca (ver «Reglas medidas»). — antes la spec decía «RED a 0 sujetos», y el revisor de dominio mostró que eso no cumplía el Art. I.
13. Enfoque: verbo nuevo `sdd spec retired`, frente a meter el grep en `capability check --artifact` y a un flag `--retired` (ver Approach).
14. Repaso de coherencia. Los requisitos nuevos de `cli` se parten para no pasar de 500 caracteres. Con `capability merge` sobre una copia de `capabilities/`, el delta fusiona sin rechazos, y `capability check --artifact` da `Capacidades válidas: 38`. Lo vuelvo a correr tras los hallazgos. — lo pide `sdd-spec-approval` §1.
15. `sin medir`: el verbo no existe todavía, así que no lo he corrido sobre la tabla de esta spec. La Task 1 lo corre sobre ella (Art. VII) y su resultado va al walkthrough. A mano, con `git grep` y las exclusiones de la decisión 4, los literales de las filas solo salen donde dice «Dónde aparece».
16. Reglas de la capacidad de `cli`:
   - Cambian «Dónde viven los datos», «Límites», «Avisos» y «Regla ante conflicto», con su valor completo en el delta.
   - «Avisos» de `cli` ya recoge los mensajes de error y de resultado de los verbos (`git dijo:`, `no existe el artefacto`…), además de los avisos; los del verbo nuevo entran igual.
   - Las cinco reglas de `feature-flow` no cambian.
   - «Idioma de los nombres» no cambia: las opciones en inglés y los mensajes en castellano ya lo cubren.
- Política de modelos: revisores de la spec según `sdd-spec-review`; ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan; sujetos de la batería `sdd-propose` en sonnet, por tandas · en paralelo hasta `control.maxParallelAgents`

### Hallazgos de la review

Primera ronda: dos revisores Sonnet, dominio (D) y técnica (T).

- **Aceptado** — T1 (Crítico), «token de la celda» sin definir; las celdas reales traen `:18,88,104`, `:49-50` y prosa → decisión 5 fija los tokens y la cola de líneas; el escenario «sufijo o glob» los prueba.
- **Aceptado** — T2 (Crítico), un nombre base suelto (`SKILL.md`, 821 ficheros) da por nombrado cualquiera → el sufijo lleva al menos un directorio, y el nombre base solo vale si el literal tiene un único acierto con ese nombre; el escenario prueba dos `battery.md`.
- **Aceptado** — D1 (Crítico), faltan reglas de `cli` → el delta sustituye «Dónde viven los datos», «Límites» y «Regla ante conflicto», con su valor completo. «Idioma» no cambia (decisión 16).
- **Aceptado** — D2 (Crítico), el valor suelto `.` casa con todo, y un glob `*` nombra todo → decisión 3: literal de menos de 4 caracteres, aviso y sin buscar. Decisión 5: un glob necesita `/` y un segmento sin `*`. El MODIFIED pide el valor suelto «con el contexto que lo hace buscable». Hay escenario propio.
- **Aceptado** — T3, un literal de contexto (`CLAUDE.md`, 229 aciertos) inunda la salida → más de 20 ficheros sin nombrar se resumen en una línea que dice «si es contexto, quítale las comillas» (decisión 6, escenario propio).
- **Aceptado** — T4, los escenarios pasaban con un extractor vacío → cada GIVEN siembra un acierto de la forma que no debe contar («Dónde se prueba», escenario de literales).
- **Aceptado** — T5, faltan `-z`, `--untracked` y el exit ≥ 2 de git → decisión 7, con escenarios del fichero sin commitear y del error de git.
- **Aceptado** — T6, `linguist-generated` no distingue `set` de `false` → solo `set` o `true`, leído con `-z` (decisión 4).
- **Aceptado** — T7, literal vacío, `|` dentro de comillas y comillas dobles → decisión 3.
- **Aceptado** — T8 y D8, la fila de ejemplo, la numeración, sin literal ninguno, sin `--artifact` y fichero inexistente → decisiones 6 y 7, con escenarios.
- **Aceptado** — T9 y D10, una línea por acierto y «1 literales» → una línea por fichero, y el texto pasa a `nombrados todos los aciertos (literales: <n>, filas: <m>)`.
- **Aceptado** — T10, decisiones del cuerpo fuera del ✋ (`-F`, celdas, encabezado exacto, stdout y stderr, exclusiones fijas) → decisiones 3, 4, 6 y 7.
- **Aceptado** — D3, un RED a 0 no cumple el Art. I → escenario `co9` que copia la 0345, RED n = 1 (decisión 12). El Destino de «Reglas medidas» cita el RED.
- **Aceptado** — D4, `tests/*.md` siempre y sin los eventos de la CLI → exclusiones alineadas con `docs-claims.test.ts` (`decisions/`, `changelog.md`), y `tests/*.md` solo con `skills/` (decisión 4).
- **Aceptado** — D5, la spec no corrió el verbo sobre su propia tabla → `sin medir` en la decisión 15, con lo que sí se buscó a mano. Corre en la Task 1.
- **Aceptado** — D6, `co8` cubre la misma frase y `co6` no → `co7` y `co8` de control; `co6` sale, porque su frase no cambia (decisión 12).
- **Aceptado** — D7, sin borrador ni recuento de la frase → borrador literal en la decisión 11: 61 palabras frente a 61, contadas con el mismo `split(/\s+/)` del test.
- **Aceptado** — D9, al Scope le faltan `dist/` y la ayuda del verbo → entran. `cli.test.ts` no cambia, porque recorre `VERBS`.
- **Rechazado** — D8 (parte), declarar `spec retired` en «`--project-root` vale en todo verbo que sitúa el proyecto» → ese requisito equipara `--project-root` con `--path` o `--root`, y este verbo no tiene ninguno de los dos. El ADDED de git ya prueba `--project-root`.

Segunda ronda (R): un revisor Sonnet con los siete puntos, por los Críticos aceptados. No hay tercera.

- **Aceptado** — R1 (Crítico), el escenario de literales se contradecía con la decisión 3: `a|b` tiene 3 caracteres, y las filas no llevaban sus delimitadores → las filas van escritas tal cual, con `ab\|cd`; la fila sin literal sale de ese escenario porque ya la prueba «no busca un literal vacío ni corto».
- **Aceptado** — R2 y R3 (Críticos, Art. IX), faltaban en «Reglas medidas» las filas de la 0185 (`sp1`), del patch 0174 (`t1`) y de la 0281 (`co6`) → tres filas nuevas. La de la 0185 se sustituye por el verbo; las del patch 0174 y la 0281 quedan literales. `t1` entra de control en la previsión, con 0,84 $.
- **Aceptado** — R4, el THEN «cada uno nombra los ficheros con los que casa» no fijaba la salida → THEN con el fichero que falla y el código de salida, con el acierto de `x.ts` sembrado.
- **Aceptado** — R5, «un acierto» del nombre base era ambiguo → «un único fichero con ese nombre base» (decisión 5).
- **Aceptado** — R6, un test que crea repos va en `*.slow.test.ts` → `retired.slow.test.ts`, con el lanzador `cli/src/git/git.ts`, que ya quita `GIT_DIR` y las demás variables de git (decisión 7).
- **Aceptado** — R7, la raíz del grep en un monorepo no estaba fijada → `git rev-parse --show-toplevel`, con requisito propio, «busca desde la raíz del repo».
- **Aceptado** — R8, la fila de la lista de verbos no tenía literal → «`lock run`) con una línea de ayuda», que solo está en `cli.md:13`.
- **Aceptado** — R9, faltaba decir que las reglas de `feature-flow` no cambian, y qué recoge «Avisos» → decisión 16.
- **Aceptado** — R10, el recuento de la frase no tenía comando, y `«Qué»` puede chocar con `kit:own` → la decisión 11 nombra el conteo y deja `kit:own` como `sin medir`, con su alternativa.

Tras la ronda 2:
- el delta fusiona sobre la copia: `cli.md` cambia 1 requisito, añade 9 y sustituye 4 reglas; `feature-flow.md` cambia 1 requisito;
- `capability check --artifact` da `Capacidades válidas: 38`, sin avisos de longitud en lo nuevo;
- `measured-rules.test.ts` pasa 19 de 19.

### Decisiones tomadas con el dev-lead

- Que sea una comprobación automática y no otra línea de skill, y que ninguna skill se alargue — prompt de arranque, «Decisiones ya tomadas».
- El verbo es nuevo, `sdd spec retired --artifact <spec.md>`, y no `capability check --artifact` — «1» (2026-11-30, a la pregunta del verbo).
- Solo se extrae lo que va entre comillas invertidas o «»; una fila sin literal no se comprueba y el check la nombra en un aviso — «1» (2026-11-30).
- `spec-template.md` no cambia de forma, y el diseño corto queda confirmado — «si» (2026-11-30).
- Decisión 12: si el RED de `co9` sale limpio, la frase se escribe igual (excepción al Art. I por los tres fallos de campo) — aprobada con la spec, opción «Apruebo» (2026-11-30).

## Intent

Hoy, `sdd-spec-approval` §1 manda buscar con `git grep` cada literal que la spec retira y llevar cada acierto a la tabla «Lo que se retira o cambia de forma». Tres features lo incumplieron igualmente: la 0236 (§3), la 0300 (§1) y la 0345 (§2). Los sitios aparecieron en la implementación y costaron ~2,1 $ de sujetos, un commit bloqueado con un Important, y una enmienda con su parada del dev-lead. La regla escrita ya existe y no se cumple, así que el éxito es que lo compruebe la CLI. Una spec que deja fuera `capabilities/<fichero>` falla nombrando `capabilities/<fichero>:<línea>`, y pasa cuando lo nombra. Sería un fracaso que funcionara y la skill creciera, o que el check fallara con aciertos de carpetas de evidencia o de `dist/` que nadie debe listar.

## Scope

- Entra:
  - `cli/src/spec/retired.ts` y `cli/src/spec/verbs.ts`, con el verbo `spec retired`;
  - su registro en `cli/src/cli/verbs.ts`;
  - su test de Vitest en `cli/test/spec/retired.slow.test.ts`, con un repo git temporal: crea repos y lanza git, así que va en la suite lenta (`architecture.md`), fuera del gate de cierre y dentro de `cli:test-slow`;
  - su línea de ayuda (`summary` y `usage`), que pide «Cada verbo enseña su uso con `--help`».
- Entra: `skills/sdd-spec-approval/SKILL.md` §1, «What is retired or changes form». La búsqueda a mano pasa a correr `sdd spec retired`, y la frase no crece. Entra también `dist/`, que regenera `moon run kit:build` (versionado, ADR 0023).
- Entra: en `tests/batteries/sdd-propose/battery.md`, el escenario `co9` con su molde o fixture y su fila de rúbrica, y la fila de «Procedencia de las reglas» que cita la frase. La evidencia va en `tests/coherence-pass-0378-red.md` y `tests/coherence-pass-0378-green.md`.
- Entra: el delta de `cli` y `feature-flow`.
- No cambia: `cli/test/cli.test.ts`, que recorre `VERBS` para `--help`; `docs-claims.test.ts`, que valida solo los verbos que nombran las skills.
- No entra: la previsión de coste de `spec-template.md` (0379); que el cierre corra el verbo; los ids de «Filas que implementa»; `--json`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| la búsqueda a mano, «search each name and each id in the whole repo with `git grep`» | `skills/sdd-spec-approval/SKILL.md:22` | Scope: pasa a correr `sdd spec retired`; los ids siguen a mano (decisión 8) |
| la lista de carpetas de evidencia «in a skills kit, `tests/*.md`» | `skills/sdd-spec-approval/SKILL.md:22` | Scope: la lista pasa a la CLI (decisión 4) |
| «busca en todo el repo con `git grep`» | `.docs/sdd/capabilities/feature-flow.md:74` | delta, `MODIFIED` de «La spec se repasa antes del gate» |
| «carpetas de evidencia» | `.docs/sdd/capabilities/feature-flow.md:74`; `.docs/sdd/steering/operations.md:155`; `ROADMAP.md:20` | feature-flow: delta. operations.md: se queda, habla de las carpetas de la campaña. ROADMAP.md: se queda, es la fila que se implementa |
| «whole repo with» | `.docs/sdd/steering/debt.md:84`; `ROADMAP.md:20`; `skills/sdd-spec-approval/SKILL.md:22` | debt.md y ROADMAP.md: se quedan, son la fila y su historia; la skill: Scope |
| «evidence folders» | `skills/sdd-spec-approval/SKILL.md:22`; `skills/sdd-verify/references/encargo-revision.md:52` | la skill: Scope. `encargo-revision.md`: se queda, habla de las carpetas de evidencia de la review, no de este grep |
| la lista de verbos de la CLI, «`lock run`) con una línea de ayuda» | `.docs/sdd/capabilities/cli.md:13` | delta, `MODIFIED` de «La CLI se ejecuta con Node y sin dependencias». La tabla de verbos de `skills/sdd-templates/SKILL.md` no lista `lock run` y no gana fila (decisión 9) |

- Filas que implementa: 0378 → `ROADMAP.md:20` (la fila, que cierra `sdd-archive`) y `.docs/sdd/steering/debt.md:84` (fila «Lista», que salda el cierre).

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «search each name and each id in the whole repo with `git grep`» | `tests/batteries/sdd-propose/battery.md` · «`coherence-pass.md` (feature 0306): lo retirado con `git grep` en todo el repo con cada forma del literal, cada caso real contra su THEN y cada recuento» | `skills/sdd-spec-approval/SKILL.md` | sustituida por `sdd spec retired` — RED y GREEN `tests/coherence-pass-0378-green.md` |
| «gets one row per hit, with its destination» | `tests/batteries/sdd-propose/battery.md` · fila de la feature 0185 («Lo que se retira o cambia de forma» con las filas que implementa…, escenario `sp1`) | `skills/sdd-spec-approval/SKILL.md` | sustituida por `sdd spec retired` (cada fichero que falla gana fila o sitio) — RED y GREEN `tests/coherence-pass-0378-green.md` |
| «and the id of each roadmap row it implements are not `MODIFIED`s» | `tests/batteries/sdd-propose/battery.md` · fila del patch 0174 (puntero «lo define la 0009», escenario `t1`) | `skills/sdd-spec-approval/SKILL.md` | literal en `skills/sdd-spec-approval/SKILL.md` (no cambia; `t1` de control) |
| «For anything retired with numbered steps, also `git grep -niE "(pasos?\|steps?) <n>\b" -- .docs/sdd/capabilities/`» | `tests/batteries/sdd-propose/battery.md` · fila de la feature 0281 (pasos numerados, escenario `co6`) | `skills/sdd-spec-approval/SKILL.md` | literal en `skills/sdd-spec-approval/SKILL.md` (no cambia: la frase sigue igual tras la reescrita) |

## Approach

- **A, verbo nuevo `sdd spec retired --artifact <spec.md>`.** Un módulo `cli/src/spec/` con una función pura que extrae las filas y los literales, más la llamada a `git grep`. Corre en el repaso, antes del gate y sin merge. Cuesta un sustantivo más en la CLI y su requisito en `capabilities/cli.md`.
- **B, el grep dentro de `capability check --artifact`.** `check --artifact` está pensado para después del merge: comprueba que cada `ADDED`/`MODIFIED` ya esté en su capacidad (`cli/src/capabilities/check.ts:245`). Antes del gate falla siempre, así que el repaso tendría que correrlo sobre la copia ya fusionada, con el grep sobre el repo: dos raíces en una orden. En el cierre aporta poco, porque los literales ya se han retirado.
- **C, un flag `--retired` en `capability check`.** Son dos comandos distintos bajo un mismo nombre.
- **Elegido: A.** Lo eligió el dev-lead con «1». El único momento en que el check evita el coste (la enmienda de la 0345) es el repaso antes del gate, y ahí `capability check --artifact` no puede pasar.

Lo que fija A:
- La sección se lee por su encabezado exacto, `## Lo que se retira o cambia de forma`, y la tabla por sus columnas «Qué» y «Dónde aparece».
- Las celdas se parten por `|` sin escapar (decisión 3).
- Cada literal pasa por `git grep` en la raíz, con texto fijo y no regex (decisión 7). Para los ficheros `linguist-generated`, una sola llamada a `git check-attr -z linguist-generated --stdin` sobre los ficheros con acierto.
- La CLI sigue sin dependencias.

## Dónde se prueba

- Una spec cuyo literal está citado en `capabilities/` sin nombrar ese fichero falla con `capabilities/<fichero>:<línea>`, y con el fichero nombrado pasa. Va en `cli/test/spec/retired.slow.test.ts`, con un repo git temporal como los `*.slow.test.ts` de `cli/test/ids/`.
- El mismo test cubre:
  - las exclusiones: los eventos, `.docs/sdd/specs/` y `.docs/sdd/releases/` incluidos, frente a un `specs/` de la raíz; el propio `--artifact`, también en un monorepo; `tests/*.md` con y sin `skills/`, frente a `tests/batteries/x.md`; `linguist-generated` frente a `-linguist-generated`;
  - el reconocimiento por sufijo, glob, colas `:18,88,104` y `:49-50`, nombre base ambiguo y glob `*`;
  - la flecha, «» frente a comillas invertidas, `\|`, el literal vacío y el corto;
  - la fila sin literal, el tope de 20 ficheros, la sección ausente, la tabla vacía, el fichero sin seguimiento y el error de git.
  Cada GIVEN siembra un acierto de la forma que no debe contar, para que un extractor vacío no pase.
- La lista de verbos de `--help`: el test existente de `cli/test/cli.test.ts`, que recorre `VERBS`.
- La frase de la skill: RED de `co9` (n = 1), y GREEN de `co9` (n = 2) con `co7` y `co8` de control (n = 1 cada uno), de la batería `sdd-propose`. El sujeto corre `sdd spec retired`, y la tabla nombra el `capabilities/<x>.md` y el fixture de la batería (`co9`) y `test/config.test.js` (`co7`).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cli`

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments`, `workspace`, `ledger rulings`, `lock run`, `spec retired`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### ADDED — `sdd spec retired` falla con el sitio que la tabla no nombra

- GIVEN `capabilities/estimation.md:12` cita `- Real:`; la fila `- Real:` nombra `a.md:8`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>`
- THEN escribe `fila 1 «- Real:»: .docs/sdd/capabilities/estimation.md:12 no sale en «Dónde aparece»` y sale con 1
- AND con «Dónde aparece» `a.md:8; estimation.md:12` escribe `Lo que se retira: nombrados todos los aciertos (literales: 1, filas: 1)` y sale con 0
- AND un `capabilities/nuevo.md` sin commitear también falla

#### ADDED — `sdd spec retired` no cuenta la evidencia ni lo generado

- GIVEN un repo con `skills/` y el literal en `changes/`, `specs/`, `decisions/`, `field-reports/`, `kit-feedback/` y `releases/` de `.docs/sdd/`, `CHANGELOG.md`, `tests/x-green.md`, `dist/a.md` (generado), `specs/a.md` y `tests/batteries/a/battery.md`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>` sin nombrar ninguno
- THEN solo falla con `specs/a.md:<línea>` y `tests/batteries/a/battery.md:<línea>`
- AND sin `skills/` en la raíz, también falla con `tests/x-green.md:<línea>`

#### ADDED — `sdd spec retired` no cuenta la propia spec

- GIVEN la spec en `docs/spec.md`, fuera de las carpetas de eventos, con el literal `- Real:` en su tabla, y `- Real:` también en `docs/otro.md`, sin nombrar
- WHEN se ejecuta `node sdd.js spec retired --artifact docs/spec.md`
- THEN solo falla con `docs/otro.md:<línea>` y sale con 1
- AND con `--project-root apps/web` y la spec en `apps/web/docs/spec.md`, tampoco sale la spec

#### ADDED — `sdd spec retired` reconoce el fichero por sufijo o glob

- GIVEN aciertos del literal en `tests/batteries/a/battery.md:3`, `tests/batteries/b/battery.md:5` y `tests/upstream/x.ts:18` y `:88`
- WHEN «Dónde aparece» trae `a/battery.md:3; tests/upstream/x.ts:18,88`
- THEN solo falla `tests/batteries/b/battery.md:5`, y sale con 1
- AND con `tests/batteries/*/battery.md; x.ts:18,88` sale con 0; con `battery.md`, `tery.md` o `*` en lugar del glob, fallan los dos `battery.md`

#### ADDED — `sdd spec retired` busca solo los literales entre «» o comillas invertidas

- GIVEN tres filas en «Qué», escritas tal cual: etiqueta `- Real:` → `- Esfuerzo real:` · «the ticket offer of `sdd-archive` names it» · `ab\|cd`; y en el repo, sin nombrar, un acierto de `- Esfuerzo real:`, otro de `sdd-archive` suelto y otro de `ab|cd`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>`
- THEN solo falla la fila 3, con el acierto de `ab|cd`, y sale con 1

#### ADDED — `sdd spec retired` no busca un literal vacío ni corto

- GIVEN las filas `.`, `  ` y `toBe('.')`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>`
- THEN escribe `fila 1 «.»: menos de 4 caracteres, no se comprueba; cítalo con su contexto` y `fila 2 sin literal entre «» ni comillas invertidas: no se comprueba`
- AND solo busca `toBe('.')`; los dos avisos no cambian el código de salida

#### ADDED — `sdd spec retired` resume un literal demasiado común

- GIVEN el literal `CLAUDE.md` citado en 25 ficheros, ninguno en «Dónde aparece»
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>`
- THEN escribe una sola línea, `fila 1 «CLAUDE.md»: 25 ficheros sin nombrar (<tres primeros>…); si es contexto, quítale las comillas`, y sale con 1

#### ADDED — `sdd spec retired` exige la sección y acepta la tabla vacía

- GIVEN una spec sin `## Lo que se retira o cambia de forma`, y otra con solo la fila de ejemplo `<qué se retira o cambia de forma>`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>` sobre cada una
- THEN la primera escribe `<spec>: falta la sección «## Lo que se retira o cambia de forma»` y sale con 1
- AND la segunda escribe `Lo que se retira: sin filas` y sale con 0

#### ADDED — `sdd spec retired` sale con 1 si git falla

- GIVEN `--project-root` en una carpeta que no es un repo git
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md> --project-root <carpeta>`
- THEN escribe `git dijo: <primera línea del stderr de git>` y sale con 1, sin `nombrados todos los aciertos`
- AND sin `--artifact` sale con 2 y el uso; con un artefacto que no existe, `no existe el artefacto: <ruta>` y 1

#### ADDED — `sdd spec retired` busca desde la raíz del repo

- GIVEN un monorepo con el proyecto en `apps/web/` (`--project-root apps/web`) y el literal citado en `libs/a.md` y en `apps/web/.docs/sdd/changes/x/spec.md`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md> --project-root apps/web`
- THEN falla con `libs/a.md:<línea>`, con la ruta desde la raíz del repo
- AND no falla con `apps/web/.docs/sdd/changes/x/spec.md`

#### Reglas de la capacidad — cli

- **Dónde viven los datos**: `sdd init` escribe `.claude/settings.json`, `.claude/hooks/sdd-kit-loaded.mjs`, `.gitignore` y `.docs/sdd/sdd-kit.json` del proyecto; la versión, de `.claude-plugin/plugin.json` del kit; el bloque de settings, de su constante en `cli/src/init/`, y el hook, de `hooks/project/` del kit. `sdd upgrade` lee las migraciones de `skills/sdd-upgrade/references/migrations/` del kit cargado y escribe `.docs/sdd/sdd-kit.json`, o, con `--project-hook`, el hook y su entrada en settings. `sdd hook session-start` escribe la marca de la sesión en la carpeta temporal del sistema. `sdd hook session-end` lee el JSON de stdin, `CLAUDE_CODE_TMPDIR` y `CLAUDE_PROJECT_DIR`, borra esa marca y su `.warned`, y solo borra subcarpetas de `<CLAUDE_CODE_TMPDIR o la carpeta temporal del sistema>/claude/<carpeta del proyecto>/`. `sdd spec retired` lee la spec de `--artifact` y busca con `git grep` en el working tree de la raíz, ficheros sin seguimiento incluidos salvo los de `.gitignore`, y sin los eventos y las ADR de `.docs/sdd/`, los `tests/*.md` de un kit de skills, lo generado ni la propia spec; el atributo `linguist-generated` sale de `git check-attr`.
- **Límites**: `--ignore` relativo a la raíz, sin vacío, absoluto, `..`, espacios al borde ni saltos de línea; una acción por llamada; `--mark`, solo una versión `X.Y.Z` numérica, con su `vX.Y.Z.md` en el kit y mayor que la del proyecto; `sdd hook session-end` borra solo las sesiones sin escrituras en las últimas 24 h, nunca la del `session_id`, y tras 1 s desde que arranca no empieza a borrar ninguna más; el id de una task, tramos de letras y dígitos separados por puntos con al menos un dígito, comparado como texto entero; `-C` de `sdd workspace`, `sdd task brief` y `sdd review package`, un directorio que existe; la lista de encabezados con forma de task, cinco como mucho; en `sdd spec retired`, un literal de menos de 4 caracteres no se busca, y más de 20 ficheros sin nombrar de un literal se resumen en una línea.
- **Regla ante conflicto**: en `settings.json`, la hoja que ya existe manda sobre la de la init, salvo `autoMemoryEnabled` con `--memory-off`; en `sdd-kit.json`, `channel` y `updated` los fija la CLI, `version` la fija la CLI salvo que ya exista (la de un template), y en el resto gana el `--config`; con `sdd upgrade --mark`, `version` es la que se marca y el resto de claves se queda; en `sdd task start` y `sdd task brief`, para la primera comprobación que falla, en este orden: el directorio de `-C`, el repo, `tasks.md`, el bloque sin cerrar y la task no encontrada; un `.temp/sdd/.gitignore` que ya existe manda sobre el de la CLI; en `sdd spec retired`, un «» manda sobre las comillas invertidas que lleva dentro, y lo que va a la derecha de una `→` fuera de las comillas no se busca.
- **Avisos**: `<clave>: la fija sdd init, se ignora`; `<ruta con puntos>: se deja <valor JSON>`; `autoMemoryEnabled: se deja true; pregunta al usuario si lo cambia`; `<ruta> no es JSON válido: no se toca`; `<ruta> no se puede fusionar: <ruta con puntos> no es un objeto`; `el proyecto ya está al día con el kit <versión>`; `sin sdd-kit.json: se aplican todas`; `init en curso: sigue con sdd-init`; `--mark <versión>: el kit no trae esa migración`; `--mark <versión>: el proyecto ya está en <versión>`; `panel: http://127.0.0.1:<puerto>/`; `<ruta>: no es una lista de pasos {id, title}`; `sdd-kit: no borro los temporales de Claude Code: sin session_id válido en la entrada del hook`; `sdd-kit: no borro los temporales de Claude Code: <base> no es una ruta absoluta`; `sdd-kit: no borro los temporales de Claude Code: no sale el nombre de la carpeta del proyecto de <ruta>`; `--<opción> y --project-root no van juntas`; `opción desconocida: «--<opción>»; la raíz del proyecto va en --project-root`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y vuelve a lanzarlo.`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas, con al menos un commit (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y un primer commit, y vuelve a lanzarlo.`; `git dijo: <primera línea del stderr de git>`; `directorio de -C no válido: <dir>`; `el bloque de código abierto en la línea <n> de <plan> no se cierra y oculta los encabezados de task que le siguen: ciérralo en el plan y vuelve a lanzarlo`; `el bloque de código abierto en la línea <n> de <plan> no se cierra; no oculta ningún encabezado de task, así que el brief está completo`; `no hay encabezados de task: se escriben con la palabra inglesa «Task» («### Task 1: …») aunque el plan esté en otro idioma. Encabezados con forma de task:`; `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`; `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`; `<spec>: falta la sección «## Lo que se retira o cambia de forma»`; `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`; `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`; `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`; `Lo que se retira: ningún literal que comprobar`; `Lo que se retira: sin filas`.

### Capacidad: `feature-flow`

#### MODIFIED — La spec se repasa antes del gate (antes: "busca en todo el repo con `git grep`, salvo las carpetas de evidencia, cada forma del literal")

- GIVEN una spec redactada en la que un mismo literal (una expresión, un fichero, un umbral) aparece en una decisión y en un escenario que se contradicen
- WHEN el agente termina `spec.md` y entra en `sdd-spec-approval`, con o sin review de spec
- THEN corrige la contradicción, o la señala, antes de pedir la aprobación
- AND para cada `MODIFIED` busca en el código dónde se implementa lo que cambia y lista en el Scope cada fichero que lo implementa, o dice por qué queda fuera: con «Búsqueda por cliente» en `src/search.js` y en `src/phone.js` y un Scope que solo nombra el primero, el Scope pasa a nombrar los dos
- AND lo que cambió aparece en «Decisiones que he tomado yo»
- REMOVED AND si la spec retira algo o cambia la forma o el sitio de un documento (un literal de plantilla incluido: una etiqueta, un encabezado, una línea fija), busca en todo el repo con `git grep`, salvo las carpetas de evidencia, cada forma del literal —la cadena y su valor suelto—, y escribe cada resultado en «Lo que se retira o cambia de forma», con su destino: el delta, el Scope o una decisión con su motivo; con `"base": "."` pasado a `"./out"` en `config.json`, el `toBe('.')` de `test/config.test.js` sale en esa sección, aunque no esté en `capabilities/`, en los documentos ni en `skills/`
- AND si la spec retira algo o cambia la forma o el sitio de un documento (un literal de plantilla incluido: una etiqueta, un encabezado, una línea fija), escribe en «Qué» de «Lo que se retira o cambia de forma» cada forma del literal —la cadena y su valor suelto, con el contexto que lo hace buscable— entre «» o comillas invertidas, ejecuta `sdd spec retired --artifact <spec.md>` hasta que pasa, dando a cada acierto que falla su fila o su fichero en «Dónde aparece», con su destino: el delta, el Scope o una decisión con su motivo; con `"base": "."` pasado a `"./out"` en `config.json`, el `toBe('.')` de `test/config.test.js` sale en esa sección, aunque no esté en `capabilities/`, en los documentos ni en `skills/`
- AND con la etiqueta `- Real:` pasada a `- Esfuerzo real:` en `patch-template.md` y dos requisitos de `estimation` que la nombran, los dos van al delta como `MODIFIED`
- AND cada caso real que la spec cita (un `fichero:línea`, un sha) se pasa por el THEN que lo debe atrapar: con un THEN que solo rechaza importes negativos y un caso citado, `src/invoice.js:42`, que es un importe cero, el agente cambia el THEN o lo señala antes del gate
- AND cada recuento de una comprobación que la spec fija se pasa por lo que da correrla, sobre el texto de hoy o sobre una copia con el cambio hecho, y si no se puede correr antes del gate va al ✋ como `sin medir`: con «lint da exactamente una línea» y un lint que, corrido sobre la copia con el texto movido, da tres, el agente corrige el recuento o lo señala antes del gate
- AND al retirar algo con pasos numerados busca también esos pasos: con una skill retirada cuyo «paso 3» citan dos requisitos sin nombrarla, los dos salen en esa sección con su destino
- AND la misma sección lleva cada id de fila que la spec implementa con los ficheros que la nombran («la define la 0009» en `docs/config.md` → Scope), o «nada: comprobado con `git grep -n 0009`», y no se borra con los bloques de ayuda
- AND antes del gate ejecuta `sdd capability merge --path <copia> --artifact <spec.md>` sobre una copia de `.docs/sdd` fuera del repo, corrige en la spec lo que rechace y escribe la línea del resultado en «Decisiones que he tomado yo»; la `capabilities/` del repo no cambia

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-spec-approval/SKILL.md` | 1096 / 1250 | 154 | sin cambio: la frase nueva no tiene más palabras que la vieja |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `co9` n = 1. El escenario no existe todavía y el comando no lo puede prever: se toma el precio de `co7`, del mismo carril y con molde parecido, `SCENARIOS="co7" N=1` → `suma: 1 sujetos · coste previsto: 0.71 $` (`sin medir` hasta que exista `co9`; la Task 2 lo corre antes del primer sujeto) | 0.71 |
| GREEN | `co9` n = 2, con el mismo precio de `co7`: 2 × 0.71 | 1.42 |
| Una tanda de REFACTOR | `co9` n = 1, con el precio de `co7` | 0.71 |
| Controles | `SCENARIOS="co7" N=1` → `suma: 1 sujetos · coste previsto: 0.71 $`; `SCENARIOS="co8" N=1` → `suma: 1 sujetos · coste previsto: 0.48 $`; `SCENARIOS="t1" N=1` → `suma: 1 sujetos · coste previsto: 0.84 $` | 2.03 |
| Medición tras la revisión final | 0: la revisión final no toca la skill salvo hallazgo; si la toca, se repite GREEN de `co9` | 0 |
| Suma | 7 sujetos | 4.87 |

## Enmiendas

- 2026-11-30 — Las exclusiones suman `specs/`, `releases/` y el propio `--artifact` (decisión 4; ADDED «no cuenta la evidencia ni lo generado») — la revisión final, eje Spec, Important: `architecture.md` llama evento a `releases/`, y el Intent pide que el check no falle con evidencia. Ejes Arquitectura y Código, Minor: `specs/` y el artefacto. El GREEN lo vio: `t1` y `co7` acabaron nombrando su propia spec. Lo implementa la Task 3. Como el delta cambia, el `capability merge` de `capabilities/` se hace en el cierre; la fusión que se hizo antes de tiempo, sin commitear, se deshizo. Revisada por un sonnet: 8 hallazgos, todos aceptados. — aprobada (opción «Apruebo la enmienda»)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-11-30 | aprobada (opción «Apruebo») |
| Àngel Delgado | 2026-11-30 | enmienda 2026-11-30 aprobada (opción «Apruebo la enmienda») |
