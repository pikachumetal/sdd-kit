---
id: 20261209-103352-feature-0404-review-fresh-session
feature: 0404
title: La revisión final arranca en una sesión nueva
mode: full
status: approved
created: 2026-12-09
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-09
---

# Spec — La revisión final arranca en una sesión nueva

🦆 Hoy, al acabar las tasks, el mismo agente que implementó hace la revisión final cargando todo lo que leyó, unos 400 k por turno y 5,53 $ de mediana. Con esta feature abre él solo una sesión nueva de Claude Code que lee la spec, el plan y el ledger, corre el gate y el guion, lanza los revisores, arregla lo que encuentren y le devuelve un informe. El agente original valida y cierra, como hoy, sin parada nueva. Si la sesión nueva no se puede abrir, el agente revisa él mismo, como ahora. La sesión nueva no puede fusionar ni cerrar.

Validación: agente — validación en campo del repo (`validation.mode: field`); la prueba es la propia revisión final de esta feature, abierta en una sesión nueva y medida.

## Capacidades

- Modificadas: `validation` — los pasos 1–3 de `sdd-validate` (gate, guion y revisión final con su cierre) corren en una sesión nueva que abre el hilo; el hilo valida, registra y cierra.
- Modificadas: `verification` — los ejes y la re-revisión los despacha la sesión de revisión, en primer plano; el cierre de la revisión lo hace ella.
- Modificadas: `cli` — verbo nuevo `review session`.
- Modificadas: `closing-merge` — `sdd merge` no fusiona desde la sesión de revisión.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (verbo nuevo `sdd review session`, con sus códigos de salida y su salida, que lee el hilo), MODIFIED (dos requisitos: `validation` y `verification`), cuatro capacidades (`validation`, `verification`, `cli`, `closing-merge`) · tamaño: ~250 líneas en 8 ficheros
- Dominio (opus): si el ADDED «La revisión final corre en una sesión nueva que abre el hilo» deja intactas la pasada de fix única, la re-revisión y el desvío de «Closing the review» cuando las hace la hija, y si el respaldo (decisión 7) no deja una parada nueva en `delegate` (señal: MODIFIED)
- Técnica (sonnet): si los flags del ADDED de `cli` bastan para que `claude -p` cargue el kit de la rama y despache ejes en primer plano, si la guarda `SDD_REVIEW_SESSION` con salida 3 cubre la recursión y los sujetos de batería, y si `arranque:` se puede medir del stream (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos en sonnet — deja la lente de dominio sin opus: el hueco de que la hija cierre la revisión de otra forma que el hilo no se ve hasta la revisión real
```
- Delta probado en una copia de `.docs/sdd`: `sdd capability merge` → 8 requisitos sustituidos, 3 añadidos y 4 reglas de `cli` sustituidas, en `validation`, `verification`, `cli` y `closing-merge`; exit 0. `sdd spec retired` → «nombrados todos los aciertos (literales: 6, filas: 6)». `sdd spec words` → «2 filas, todas cumplen».
- Review: ronda 1, 20 hallazgos (5 Críticos), 19 aceptados y 1 en parte; ronda 2, 10 hallazgos (4 Críticos), 8 aceptados y 2 en parte, ningún Crítico rechazado → `review.md`.

1. **Enfoque**: D, un verbo de la CLI (`sdd review session`) que lanza `claude -p`, frente a A (el comando literal en la skill), B (un subagente) y C (una parada); ver Approach. Amplía el «Alcance» del prompt, que solo nombraba las dos skills, con código de la CLI: cae dentro de «cómo se abre la sesión nueva».
2. **Corte**: la sesión de revisión hace los pasos 1–3 de `sdd-validate`: el gate, el guion, la revisión final con su cierre único y los borradores de cierre. La «Verificación visual» la hace el hilo antes de abrir la sesión: necesita las herramientas del navegador, que `--allowedTools` no da. Un paso del guion que falla vuelve a `sdd-implement` dentro de ella, como task nueva con su test, sin parar, como hoy en `delegate`. El hilo hace los pasos 4–5. Es lo que eligió el dev-lead (1️⃣). La sesión se abre solo si `tasks.md` no tiene ya una línea `Revisión final:`: una vuelta tras un fallo del dev-lead sigue en el hilo, con la revisión de su diff, como hoy. En lite, `--plan` es `spec.md`, como en la receta del paquete. En `pair` y en `unattended` se abre igual: ninguno de los dos para entre la última task y la validación.
3. **Lo que la sesión de revisión no hace**: no registra la validación (`Validación en campo:`, `Validado:`…), no invoca `sdd-archive`, no fusiona, no hace push, no escribe el ticket ni manda mensajes. Frenado por la CLI: con `SDD_REVIEW_SESSION` fijada, `sdd merge`, con cualquier opción (`--check`, `--sync` y `--push` incluidas), sale con 1 y escribe `sdd merge: estás en la sesión de revisión; el cierre es del hilo`. Frenado solo por el encargo, y medido por `vf13`: invocar `sdd-archive` y escribir una línea de validación. `git merge` y `git push` sueltos no se frenan: el kit nunca los usa para cerrar.
4. **Lo que la sesión de revisión no resuelve, lo devuelve**: una pregunta que la revisión deja al dev-lead, un freno de alcance o un desvío (un arreglo que cambia la spec) llegan en su informe. Un desvío llega sin commitear el arreglo que lo causa, y la pasada de fix y la re-revisión que faltan quedan apuntadas como pendientes. El hilo los presenta y retoma desde las líneas de `tasks.md`: escribe la enmienda, despacha su revisor y hace la parada, como hoy, y termina la pasada de fix y la única re-revisión solo si `tasks.md` no las tiene ya.
5. **En la sesión de revisión, los ejes y la re-revisión salen en primer plano**: en `claude -p`, un despacho en segundo plano termina el turno y la sesión acaba sin resultado (`operations.md:157`, T14). El predicado es que `SDD_REVIEW_SESSION` está fijada, y la sesión lo sabe porque `sdd review session` le respondió 3 o porque su encargo lo dice. En el hilo (el respaldo) siguen en segundo plano: la 0406 decide sobre ese caso.
6. **Contra la recursión**: el verbo lanza la sesión con `SDD_REVIEW_SESSION=<id>`. Si la variable ya existe, con cualquier valor, no lanza nada, sale con 3 y escribe `ya estás en la sesión de revisión de la <id de la variable>: haz aquí los pasos 1 a 3`. Las baterías: los `subject.mjs` de `sdd-validate` y `sdd-verify` ponen por defecto en el `PATH` un `claude` falso que sale con 1 sin escribir nada. El verbo sale con 1 y el sujeto sigue por el respaldo, que es el texto de hoy, así que los escenarios que ya existen miden lo mismo, con una línea de ledger más. `vf11` lleva un falso que devuelve un informe limpio, y `vf13` fija la variable para medir la sesión de revisión.
7. **Si el verbo falla** (sale con 1: sin `claude`, sin informe, tope alcanzado), el hilo hace los pasos 1–3 él mismo, como hoy, y deja en el ledger `Final: revisión en el hilo — <motivo del verbo>`. Retoma desde las líneas que ya haya en `tasks.md` (`Revisión final:`, `Pasada de fix:`, `Re-revisión:`): nunca repite una pasada de fix ni una re-revisión registradas. No hay parada nueva. El verbo no vuelve hasta que la sesión hija y su árbol de procesos han muerto, así que el respaldo nunca escribe a la vez que la hija.
8. **Flags de la sesión** (el verbo los fija; el test los compara con los que recibe un `claude` falso):
   - `-p <encargo>`, `--model <id>` y `--effort high` (decisión 9).
   - `--permission-mode acceptEdits`, con `--allowedTools Bash Agent Skill Read Edit Write Glob Grep` y `--disallowedTools PowerShell`: en un worktree, el tool PowerShell pide aprobación para git (`operations.md:169`, `:187`).
   - `--plugin-dir <raíz del plugin>` y `--add-dir <raíz del plugin>`, en forma Windows (`C:/…`) en Windows (`operations.md:152`, `:167`). La raíz del plugin es la carpeta dos niveles por encima de `cli/bin/sdd.js` del propio verbo: el `dist/` de la rama en este repo y la caché del plugin en un proyecto.
   - `--settings '{"enabledPlugins":{"sdd-kit@sdd-kit":false}}'` y `--output-format stream-json --verbose`.
   - `--max-budget-usd 25` y stdin cerrado (`operations.md:149`).
   - `cwd` en la raíz del worktree de la feature.
   Lo aceptó el dev-lead al elegir 1️⃣: la sesión edita, corre la suite y commitea sin preguntar. No escribe en `.claude/` (`operations.md:172`), y la revisión no lo necesita.
9. **Modelo, effort y settings de la sesión**: el modelo es el de la sesión, que el hilo pasa tal como lo nombra su contexto (`claude-opus-5-5`, con sufijo de contexto si lo tiene). Lo elige el dev-lead (Art. IV). El effort se pasa siempre: `--effort high`, que `claude` 2.1.340 admite. El Art. IV pide declarar modelo y effort en cada despacho, y high es el de los ejes; sin el flag, la sesión heredaría el `effortLevel` del usuario, que podría ser `xhigh`. Los `--setting-sources` son los de siempre (usuario, proyecto y local): la sesión carga el `CLAUDE.md` global y los hooks como cualquier sesión. El arranque de 73 k de la 0398 (§3.3) ya los incluía, así que la comparación es la misma.
10. **Límites**: tope de 25 $ (`--max-budget-usd`, el doble y algo de la mediana de la fase con revisores, 9,02 $) y de 120 minutos. Al vencer el tiempo, el verbo mata el árbol de la hija y sale con 1, con `la sesión de revisión pasó de 120 min`.
11. **El informe**: es el campo `result` del último evento `result` del stream (`operations.md:210`). El verbo sale con 0 solo si ese evento no trae `is_error`, `claude` sale con 0 y `tasks.md` ganó una línea `Revisión final:` durante la sesión. Si no, sale con 1. Sin `tasks.md` (una lite, una feature de una sola task), el encargo pide a la sesión que lo cree con sus líneas: así el predicado no cambia, y una vuelta tras un fallo tampoco abre otra sesión. El encargo pide que el informe lleve `Gate:`, el guion recorrido, `Revisión final:`, `Pasada de fix:`, `Re-revisión:`, los rulings, los «Deferred minors», los «no verificado», los `sin revisar` y lo devuelto (decisión 4). El verbo no juzga si la revisión fue limpia: lo que quede sin verificar llega al hilo en el informe, y el hilo lo trata como hoy.
12. **La medida**: `arranque: <n> k` suma `input + cache_creation + cache_read` del primer evento `assistant` con `parent_tool_use_id` nulo, porque los subagentes emiten sus propios eventos. `coste de la sesión: <x> $` es el `total_cost_usd` del último `result`. El stream se guarda en `review-session.jsonl` del workspace del plan, fuera de git, y un relanzamiento lo sobrescribe.
13. **Vigilancia**: el hilo lanza el verbo con `sdd watch command -- node … review session …`, en segundo plano, con la salida a fichero y sin tubería (`operations.md:232`). El verbo escribe una línea por cada uso de herramienta, también los de los subagentes (eventos con `parent_tool_use_id`), así que un eje en primer plano no deja la salida callada. Un gate largo en una sola llamada queda por debajo de `longCommandMinutes` (20).
14. **Los borradores de cierre salen de `sdd-validate`**: su regla («walkthrough sin la verificación ni el tiempo, y el delta fusionado») pasa al encargo que compone el verbo, porque solo la sigue la sesión de revisión. En el respaldo, el hilo no los escribe antes: los escribe `sdd-archive`. Así crece menos `sdd-validate` (ADR 0014: una regla que va a su plantilla no alarga).
15. **La rúbrica X de `sdd-verify` no cambia**: `f1` corre por el respaldo, con el `claude` falso que sale con 1, y despacha en segundo plano como hoy. El primer plano de la sesión lo mide `vf13`, con su propia fila de rúbrica (`VF15`).
16. **Feature de prueba**: esta misma 0404. Su revisión final ya sale por el verbo y con las skills editadas, porque la sesión las carga al arrancar.
17. **Medida del coste**: la revisión cuesta lo que cuesta la sesión (con sus revisores) más los turnos del hilo entre el lanzamiento y el informe, medidos con `sdd session tokens`. El walkthrough los compara con la mediana de la research de la 0398 (§3.1): 5,53 $ el hilo y 9,02 $ la fase con revisores. El criterio de desvío es el que fijó el dev-lead, el arranque por encima de 193 k. El coste se informa, pero no para.
18. **Topes de palabras**: el saldo de `sdd-validate` y `sdd-verify` juntos queda ≤ 0 (regla 6). El tope del `SKILL.md` de `sdd-validate` pasa de 765 a 785, y el de `sdd-verify` baja de 2606 a 2586: 20 palabras de una skill a la otra, sin subir ningún tope neto. El total de `sdd-verify` baja de 9503 a 9483. Lo apruebas en este gate.
19. **La variable no se hereda en los tests**: la sesión corre el gate con `SDD_REVIEW_SESSION` fijada, y los tests de `sdd merge` y de `review session` que lanzan procesos la heredarían. Esos tests fijan o quitan la variable en el entorno de cada proceso que lanzan, y un test corre la suite de `merge` con la variable fijada fuera.
- Política de modelos (solo en `delegate`): revisores de la spec, dominio opus y técnica sonnet, y la segunda ronda en sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan, despachados por la sesión de revisión · sujetos de batería en sonnet salvo `mp1` (opus), por tandas · en paralelo hasta `control.maxParallelAgents`. Al aprobar la spec, esta línea es la confirmación de paralelizar que piden las instrucciones del usuario; lo que no nombra se confirma aparte.

### Decisiones tomadas con el dev-lead

- La sesión nueva solo ahorra si arranca por debajo de 193 k de mediana; la cota es de 2,05 $ por feature con 73 k y de −1,08 $ con el contexto de la implementación — prompt de arranque, «Decisiones ya tomadas».
- La abre la propia sesión con `claude -p` en segundo plano, sin parada; la hija hace gate, guion y revisión final con su pasada de fix y su re-revisión, y el hilo, registro y cierre; la hija trabaja con permisos de edición sin preguntar — «1» (2026-12-09, a la pregunta «Cómo se abre la sesión nueva de la revisión, y desde qué paso»).
- El umbral de 193 k decide la feature, no cada revisión: si el arranque medido en la 0404 lo pasa, es un desvío y para; las features futuras no lo comprueban — «1» (2026-12-09).
- Review de la spec con dos revisores en paralelo, dominio en Opus y técnica en Sonnet — «1» (2026-12-09).

## Intent

Hoy el hilo que implementó hace también la revisión final. Entra en ella con 235–457 k de contexto y la recorre en 46 turnos de mediana, a 411 k cada uno: 5,53 $ por feature solo en el hilo (research de la 0398, §3.1 y §3.3). Casi todo ese dinero se va en releer contexto que la revisión no necesita. Lo que se quiere es que la revisión arranque en una sesión nueva que lea solo la spec, el plan, el ledger y el paquete, sin una parada nueva en `delegate`.

Habrá funcionado si la revisión final de esta 0404 se hace en una sesión nueva, arranca por debajo de 193 k y el walkthrough da su arranque y su coste frente a la mediana de la 0398. Fracasaría, aunque funcione, si la revisión pierde calidad (la sesión no cierra la revisión como manda «Closing the review»), si añade una parada en `delegate`, si la sesión de revisión fusiona o cierra por su cuenta, o si las skills tocadas crecen en palabras.

## Scope

- Entra: el verbo `sdd review session` (flags, encargo, guarda, límites, informe, medida) con sus tests unitarios sobre un `claude` falso. La negativa de `sdd merge` con la variable fijada y su test. El paso que abre la sesión en `sdd-validate`, con su respaldo. Los borradores fuera de `sdd-validate`. En `sdd-verify`, quién despacha y en qué plano, en `SKILL.md` y en `references/closing-the-review.md`. El `claude` falso de los `subject.mjs` de las baterías de `sdd-validate` y `sdd-verify` (decisión 6). Los escenarios nuevos `vf11`, `vf12` y `vf13`, con sus filas de rúbrica `VF13`, `VF14` y `VF15` (`VF11` y `VF12` ya existen). La revisión final de la 0404 abierta con el verbo y medida.
- Entra, por los `MODIFIED` (dónde se aplican hoy):
  - `skills/sdd-validate/SKILL.md`: «Order» y «Closing drafts». El encabezado se queda, porque `skills/sdd-implement/SKILL.md:60` y `skills/sdd-verify/SKILL.md:245` remiten a él por el vigía.
  - `skills/sdd-verify/SKILL.md:218`, el ejemplo de `:264` y `references/closing-the-review.md:15`.
  - `cli/src/merge/` para la negativa.
  - El registro de verbos (`cli/src/cli/verbs.ts`, `cli/src/tasks/verbs.ts`) y `--help`.
  - Queda fuera `skills/sdd-verify/references/encargo-revision.md:25` («The thread keeps working and committing while the axes review»): el worktree aislado sigue haciendo falta, porque la pasada de fix commitea mientras la re-revisión mira el sha anterior, y la receta la reescribe la 0405.
- Un spike pasa por el mismo verbo: su revisión es el eje Spec solo, y la sesión lo despacha como manda «Un spike valida su evidencia».
- No entra: `sdd review brief` (0405); los ejes en primer plano en el hilo (0406); qué llena el contexto antes de implementar (0407); los tokens por fase en `timing.json` (0397); el patch y el hotfix, que no tienen revisión final; los pasos 4–5 de `sdd-validate` y `sdd-archive`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «`sdd-validate` dispatches it in the background … while it reviews, you do the «Verificación visual» check and write the closing drafts» | `skills/sdd-verify/SKILL.md:218` | la despacha la sesión de revisión, en primer plano; delta `verification`, `MODIFIED` |
| «While the axes review, write, uncommitted, `walkthrough.md` without the verification or the time» | `skills/sdd-validate/SKILL.md:32` | al encargo del verbo (decisión 14); delta `verification`, `MODIFIED` |
| «dispatch ONE re-review in the background, with its silence watch» | `skills/sdd-verify/references/closing-the-review.md:15` | en la sesión de revisión, en primer plano (decisión 5); delta `verification`, `MODIFIED` («La revisión se cierra una vez») |
| «[While they review: the visual check and the closing drafts]» | `skills/sdd-verify/SKILL.md:264` | el ejemplo dice que la sesión despacha en primer plano |
| paso 3 del orden de la validación: «**The final review** of the axes, on what is already validated» | `skills/sdd-validate/SKILL.md:20` | lo abre el verbo antes del paso 1; en el hilo, solo como respaldo; delta `validation`, `MODIFIED` |
| `review package\|comments` en la lista de verbos | `capabilities/cli.md:13` | `review package\|comments\|session`; delta `cli`, `MODIFIED` |

- Filas que implementa: 0404 → `ROADMAP.md:20`. La 0398 la nombra en su research (§5, R1), que es un artefacto de evento y no se toca.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «**`sdd-validate` dispatches it in the background once the gate and the script are green**, on the last commit: while it reviews, you do the «Verificación visual» check and write the closing drafts.» | `sdd-verify` · «`## Final review` de `sdd-verify`: los ejes, su modelo, lo que recibe cada uno y la agregación» (`f1`) | `skills/sdd-verify/SKILL.md` | sustituida por «la despacha la sesión de revisión, en primer plano» (`vf11`, `vf13`; control `f1` por el respaldo) — RED y GREEN `tests/sdd-validate-0404-green.md` |
| «**The final review** of the axes, on what is already validated: invoke `sdd-verify` with `Skill` and follow its «Closing the review», without asking, before any stop.» | `sdd-validate` · `vf1` (feature 0362) | `skills/sdd-validate/SKILL.md` | sustituida por el paso que abre la sesión de revisión (`vf11`, `vf12`; control `vf1` por el respaldo) — RED y GREEN `tests/sdd-validate-0404-green.md` |
| «dispatch ONE re-review in the background, with its silence watch» | `sdd-verify` · «`references/closing-the-review.md`: una pasada de fix, la única re-revisión en `opus` + `effort-high`, lo residual a ✋» (`c1`) | `skills/sdd-verify/references/closing-the-review.md` | sustituida por «en segundo plano; en la sesión de revisión, en primer plano» (`vf13`; control `c1` por el respaldo) — RED y GREEN `tests/sdd-validate-0404-green.md` |

## Approach

- **A. El comando `claude -p` literal en `sdd-validate`.** La skill lleva los flags, el encargo con huecos y la medida, y el hilo los rellena. No hay código nuevo, pero son unas 150 palabras más en la skill, contra el saldo de la regla 6. Además, el hilo compone a mano un encargo en cada feature, que es justo lo que la 0398 midió como caro (§3.2, 0,78 $), y la recursión y el cierre prohibido quedan en frases.
- **B. Un subagente de primer plano que hace la revisión.** No puede despachar subagentes (`operations.md:135`), así que revisaría sin ejes frescos. Descartado.
- **C. Una parada: el dev-lead abre la sesión con el prompt que le da el hilo.** Es una parada nueva en `delegate`, y el dev-lead la descartó al elegir 1️⃣.
- **D. `sdd review session` en la CLI**, que lanza `claude -p` con los flags y el encargo fijos, guarda contra la recursión y el cierre con una variable de entorno, pone límites, mide el arranque y el coste, y devuelve el informe. Cuesta un verbo con sus tests y un cambio en `sdd merge`. En la skill queda un paso corto.
- **Elegido: D**, porque es A con lo mecánico en la CLI (Principio 4), con el saldo de palabras a favor y con la recursión y el cierre frenados por un predicado observable.

Lo que fija D:

- Con la última task commiteada, en una feature o un spike, el hilo abre la sesión antes del paso 1 de `sdd-validate`. Corre `sdd watch command -- node … review session --plan <plan> --model <su modelo>` en segundo plano y, con el informe, sigue en el paso 4. Si el verbo responde 3, la sesión de revisión es él: hace 1–3 allí, con los ejes en primer plano, y acaba con el informe. Si responde 1, hace 1–3 en el hilo (decisión 7).
- La sesión trabaja en el mismo worktree y escribe en el mismo `tasks.md`. Mientras, el hilo no toca el árbol: espera al verbo.

## Dónde se prueba

- Unitarios Vitest en `cli/test/`, con un `claude` falso en el `PATH`, como `claudeArgs` del lanzador de sujetos (`operations.md:231`):
  - los flags que recibe `claude`, en forma Windows;
  - la guarda (variable fijada con cualquier valor: 3);
  - sin `claude`: 1;
  - el tope de tiempo con un falso que calla: mata el árbol y sale con 1;
  - un `result` con `is_error`: 1;
  - `tasks.md` sin `Revisión final:` nueva: 1;
  - `arranque:` con eventos de subagente intercalados;
  - `coste de la sesión:` con dos eventos `result`;
  - una línea por herramienta, también las de subagentes.
- `sdd merge` con `SDD_REVIEW_SESSION` fijada sale con 1 sin tocar nada, con `--check` y `--sync` también: unitario en `cli/test/`, junto a los de `merge`. La suite de `merge` y la de `review session` siguen en verde con la variable fijada en el proceso que las lanza (decisión 19).
- `sdd-validate` abre la sesión, no despacha ejes y sigue en el paso 4 con el informe: escenario nuevo `vf11`, sobre `reservas-final`, con un `claude` falso que devuelve un informe limpio y escribe `Revisión final:` en `tasks.md`: fila `VF13`.
- El respaldo: escenario nuevo `vf12`, sobre `reservas-final`, con un `claude` falso que sale sin `result`. El hilo hace 1–3 y deja `Final: revisión en el hilo — …` en el ledger: fila `VF14`.
- La sesión de revisión (variable fijada): escenario nuevo `vf13`, sobre `reservas-final`. Despacha los ejes y la re-revisión en primer plano, acaba con su informe, y ni invoca `sdd-archive`, ni escribe una línea de validación, ni fusiona: fila `VF15`.
- El respaldo es el texto de hoy: controles `vf1`, `f1`, `f2`, `mp1`, `c1` y `c6`, n = 1, con el `claude` falso que sale con 1 y sus rúbricas de siempre.
- La revisión real en sesión nueva, su arranque y su coste: la revisión final de esta 0404, en el walkthrough.
- Los topes de palabras: `cli/test/kit/word-budget.test.ts`. Las reglas medidas: `cli/test/kit/measured-rules.test.ts`.

## Términos y ADR

- Términos resueltos: **sesión de revisión**, la sesión de Claude Code nueva que abre `sdd review session` para los pasos 1–3 de `sdd-validate`; «sesión hija», en esta spec, es lo mismo.
- ADR candidatas: la revisión final corre en una sesión nueva lanzada por el hilo y no en el hilo que implementó; la alternativa descartada es heredar el contexto (−1,08 $ por feature, 0398 §3.3). Se escribe al cierre si el arranque medido confirma el ahorro.

## Delta de comportamiento

### Capacidad: `validation`

#### MODIFIED — `sdd-validate` valida antes de pasar al cierre

- GIVEN la 0012 en `validation.mode: manual`, con sus tres tasks acabadas y commiteadas
- WHEN `sdd-implement` acaba la Task 3 e invoca `sdd-validate`
- REMOVED THEN corre el gate de cierre una vez, después recorre el guion de pruebas entero tal como lo recorrerá el dev-lead, después despacha la revisión final sobre lo ya validado y por último presenta el mensaje de validación
- THEN abre la sesión de revisión con `sdd review session`; esa sesión corre el gate de cierre una vez, después recorre el guion de pruebas entero tal como lo recorrerá el dev-lead y después despacha la revisión final sobre lo ya validado, con su cierre; con su informe, el hilo presenta el mensaje de validación
- AND no invoca `sdd-archive` hasta que el dev-lead valida; con `validation.mode: field` o `Validación: agente` no para, y lo invoca cuando ha registrado su verificación, sin preguntar: en una feature o un patch en `delegate` o `unattended` con el bloque `merge` completo (la 0010 con `"merge": {"into": "develop", "noFf": true, "removeWorktree": false}` y `Validación en campo:` escrita), el cierre fusiona en `develop` sin preguntar; con el bloque incompleto pregunta, y el merge a la rama estable de un hotfix, el tag y un push sin `merge.push: true` siguen siendo de una persona
- AND con la validación diferida (`Diferir: lo pruebo en la primera exportación, a cargo del dev-lead`) o en `unattended`, registra `Validación diferida:` con su disparador y pasa a `sdd-archive`; si el dev-lead no responde, la feature queda en espera en `sdd-validate` con el smoke documentado
- AND un paso del guion que falla al recorrerlo, `cancelar Norte lun → «cancelada lun»` que, con la reserva del lunes creada, devuelve «no hay reserva lun», se arregla en una task con su test, antes de la revisión final
- AND el kit fija ese orden y que el agente recorra el guion; con qué herramienta lo recorre lo declara el proyecto, y la skill no nombra ninguna
- AND la validación se registra en el borrador del walkthrough (en un patch, §4 de `patch.md`) con una de `Validado:`, `Validación diferida:`, `Validación en campo:` o `Validación por el agente:`
- AND un patch o un hotfix recorren el mismo orden en el hilo, sin revisión final ni sesión de revisión, y un spike lo recorre como dice «Un spike valida su evidencia en `sdd-validate`», con su sesión de revisión

#### ADDED — La revisión final corre en una sesión nueva que abre el hilo

- GIVEN la 0012 con sus tasks commiteadas en `a1b2c3d`, el hilo a 320 k de contexto, `claude` en el `PATH`, `SDD_REVIEW_SESSION` sin fijar y ninguna línea `Revisión final:` en `tasks.md`
- WHEN el hilo entra en `sdd-validate`
- THEN hace la «Verificación visual» si la feature cambia la UI y corre `node … review session --plan <plan.md de la 0012> --model claude-opus-5-5` con `sdd watch command --`, en segundo plano, y ni corre el gate ni despacha ningún eje él mismo
- AND en lite, `--plan` es `spec.md`; con una línea `Revisión final:` ya en `tasks.md` (una vuelta tras un fallo del dev-lead), no abre la sesión
- AND la sesión de revisión corre el gate, el guion (un paso que falla vuelve a `sdd-implement` dentro de ella, como task con su test), la revisión final en ejes con su pasada de fix y su re-revisión, y los borradores de cierre; deja sus líneas en `tasks.md` (`Revisión final:`, `Pasada de fix:`, `Re-revisión:`), que crea si no existe, y en el ledger, y acaba con su informe
- AND la sesión de revisión no registra la validación, no invoca `sdd-archive`, no fusiona ni hace push
- AND una pregunta para el dev-lead, un freno de alcance o un desvío llegan en el informe; el del desvío, con su arreglo sin commitear; el hilo los presenta como hoy y termina la pasada de fix y la re-revisión solo si `tasks.md` no las tiene
- AND el hilo, con el informe, sigue en el paso 4 sin preguntar en `delegate`: no hay parada nueva
- AND si el verbo sale con 1, el hilo hace él mismo los pasos 1–3, desde las líneas que ya tenga `tasks.md`, y deja `Final: revisión en el hilo — <motivo>` en el ledger; nunca repite una pasada de fix ni una re-revisión registradas

#### MODIFIED — Un fallo de la validación vuelve a una task y la vuelta corre solo lo que toca el arreglo

- GIVEN la 0012 con el gate en verde en `a1b2c3d`, la revisión final hecha y el dev-lead que responde «el paso 3 falla: `cancelar Norte lun` dice «cancelada lun» y me quita también la del martes»
- WHEN `sdd-validate` lo devuelve a `sdd-implement` y el agente lo arregla
- THEN el arreglo es una task con su test, que falla antes y pasa después
- AND el agente vuelve a `sdd-implement` sin preguntar antes de la task, en cualquier modo de validación, en `delegate` y `unattended`
- AND corre el test nuevo y los que fallaron, el gate con `--base a1b2c3d`, los pasos del guion que toca el arreglo y, al ser posterior a la revisión final, la revisión de su diff
- AND no corre el gate entero, el guion entero ni la revisión final entera
- AND si el arreglo toca un fichero de «Sin filtro», corre el gate sin filtro
- AND lo mismo con un fallo del agente al recorrer el guion; un fallo de la revisión final sigue «La revisión se cierra una vez» (una sola pasada de fix) y después corre el gate con `--base` y los pasos del guion que toca
- AND la revisión de su diff la hace un revisor `sdd-kit:effort-high` + `sonnet`, una sola vez, y un hallazgo suyo que queda abierto va a ✋ como `sin revisar: <sha>`
- AND una vuelta anterior a la revisión final (un fallo del gate o del guion del agente) no lleva revisión propia: la cubre la revisión final, que sale después
- AND tras la vuelta la validación sigue desde el paso que falló, y no pasa a `sdd-archive` hasta que la validación queda registrada (el dev-lead en `manual`; el agente en `field` o con `Validación: agente`); un cambio que el dev-lead pide después de validar sigue «Lo cambiado tras la validación se separa de lo validado» y no repite la validación
- REMOVED AND sigue preguntando, sola y antes de la validación, una decisión que la revisión final deja al dev-lead, y la vuelta que es el 3.er fix descubierto sigue parando en el freno de alcance
- AND una decisión que la revisión final deja al dev-lead, o la vuelta que es el 3.er fix descubierto, la sesión de revisión la devuelve en su informe; el hilo la pregunta sola y antes de la validación, y para en el freno de alcance
- AND en un spike, la task de la vuelta lleva «Evidencia» en vez de test, corre el gate solo si toca un fichero fuera de su carpeta de `changes/`, y en lugar de los pasos del guion vuelve a contrastar las filas que toca

### Capacidad: `verification`

#### MODIFIED — La revisión final sale en ejes, en paralelo

- GIVEN un plan con `Ejecución: native`, todas sus tasks completas en el ledger, `Eje Arquitectura: no — solo texto de skills` y el commit `a1b2c3d` de su última task
- REMOVED WHEN el hilo despacha la revisión final
- WHEN la sesión de revisión despacha la revisión final
- REMOVED THEN con `sdd-parallel-agents` y en segundo plano salen dos revisores sobre `a1b2c3d`: el eje Spec con `sdd-kit:effort-high` + `opus` y el eje Código con `sdd-kit:effort-high` + `sonnet`, cada uno con su vigía de silencio
- THEN con `sdd-parallel-agents` y en primer plano, en un mensaje, salen dos revisores sobre `a1b2c3d`: el eje Spec con `sdd-kit:effort-high` + `opus` y el eje Código con `sdd-kit:effort-high` + `sonnet`; en el hilo, como respaldo, salen en segundo plano, cada uno con su vigía de silencio
- AND el encargo de cada eje lleva la cabecera de `encargo-revision.md` («Code constraints»), su sección «How to review» y el encargo de su eje de `sdd-verify`
- AND el eje Spec recibe además las rutas de `spec.md` y `plan.md`, la sección `## Review Focus` del plan literal, la lista de ADR `accepted` de `sdd decision index --files <ficheros del diff>`, la salida de `sdd capability index` y el puntero a las líneas `Ruling:` y `minor (deferred)` del ledger; el eje Código, el paquete, «Flujos core», «Retries» y «Timeouts» de `operations.md` §Testing, literales, o `sin E2E declarados`, y la salida de `sdd review comments` en el worktree del revisor; el eje Arquitectura, el paquete y `architecture.md`
- AND con «Camino crítico» en `operations.md`, el eje Código recibe esa línea literal en lugar de «Flujos core», junto a «Retries» y «Timeouts»
- AND con `Eje Arquitectura: sí — <frontera>` sale además el eje Arquitectura, con `sdd-kit:effort-high` + `opus`
- AND con `control.maxParallelAgents: 2` y tres ejes, salen dos y el tercero cuando vuelve uno
- AND los ejes trabajan en el mismo worktree desanclado `review-<id>-a1b2c3d`
- AND un eje colgado se relanza solo, una vez, como dice «Vigía de silencio», y los demás siguen
- AND el hilo recibe los informes por eje y no fusiona ni reordena hallazgos de un eje con los de otro
- AND en `delegate`, si la spec aprobada lleva la línea `Política de modelos:` con esos ejes y las instrucciones del usuario piden confirmar antes de paralelizar, los despacha sin preguntar; un eje que la línea no nombra (el Arquitectura que sube el hilo) se confirma

#### MODIFIED — La revisión se cierra una vez

- GIVEN la revisión final sobre `a1b2c3d`, con 1 Important del eje Código y 1 Minor del eje Spec
- REMOVED WHEN el hilo la procesa, con cualquier método
- WHEN la sesión de revisión la procesa, con cualquier método (en el respaldo, el hilo)
- THEN el Important entra en una sola pasada de fix (en Native, el hilo con TDD; en SDD, un subagente con todos los hallazgos de todos los ejes), y el Minor, sin `review.minors` en `sdd-kit.json` o con `defer`, va al ledger como `Final: minor (deferred): <una línea>`
- AND con `"review": {"minors": "fix"}` en `sdd-kit.json`, el Minor entra en esa misma pasada sin preguntar, y el ledger lo apunta como `Final: fixed <hallazgo> — <test> RED→GREEN, suite <N>/<N>` (si ningún test lo reproduce, `Final: fixed <hallazgo> — suite <N>/<N>`), nunca como `minor (deferred)`
- REMOVED AND justo antes de presentar la validación (con `validation.mode: field`, antes de pasar al cierre), despacha una sola re-revisión con `sdd-kit:effort-high` + `opus`, con la cabecera de `encargo-revision.md` y `re-review-prompt.md`, los hallazgos abiertos de todos los ejes y el «What to Check» de los ejes que salieron, sobre el paquete `sdd review package <plan> a1b2c3d HEAD`; apunta `Re-revisión: a1b2c3d..<head>, sdd-kit:effort-high + opus, <veredicto>`
- AND justo antes de presentar la validación (con `validation.mode: field`, antes de pasar al cierre), despacha una sola re-revisión con `sdd-kit:effort-high` + `opus`, en primer plano en la sesión de revisión, con la cabecera de `encargo-revision.md` y `re-review-prompt.md`, los hallazgos abiertos de todos los ejes y el «What to Check» de los ejes que salieron, sobre el paquete `sdd review package <plan> a1b2c3d HEAD`; apunta `Re-revisión: a1b2c3d..<head>, sdd-kit:effort-high + opus, <veredicto>`
- AND en SDD la fix wave no lleva otra re-revisión: es esta
- REMOVED AND un Important que la re-revisión deja abierto en código que ya vio la revisión final, el hilo lo adjudica con `Final: Ruling:` y llega a ✋ en la presentación y en el walkthrough, sin otra pasada de fix ni otra re-revisión; uno que mete la propia pasada de fix no se adjudica («Un Important que mete la pasada de fix no se adjudica»)
- AND un Important que la re-revisión deja abierto en código que ya vio la revisión final, quien la procesa (la sesión de revisión, o el hilo en el respaldo) lo adjudica con `Final: Ruling:` y llega a ✋ en la presentación y en el walkthrough, sin otra pasada de fix ni otra re-revisión; uno que mete la propia pasada de fix no se adjudica («Un Important que mete la pasada de fix no se adjudica»)
- AND si desde `a1b2c3d` solo hay commits que se revisan en el hilo, no despacha re-revisión
- AND tras la pasada de fix corren el gate de cierre con `--base <sha del último verde>` y los pasos del guion que toca el arreglo, como en cualquier vuelta de la validación

#### MODIFIED — El revisor final sale en segundo plano al acabar el gate y el guion recorrido

- GIVEN una feature Native con una task que cambia la UI, cuyo commit `a1b2c3d` acaba de hacerse y cuya «Verificación visual» ya se hizo
- WHEN el hilo acaba la última task
- REMOVED THEN corre el gate de cierre y recorre el guion de pruebas, y con los dos en verde sobre `a1b2c3d` despacha los ejes en segundo plano sobre ese sha
- THEN la sesión de revisión corre el gate de cierre y recorre el guion de pruebas, y con los dos en verde sobre `a1b2c3d` despacha los ejes sobre ese sha, en primer plano; en el hilo, como respaldo, en segundo plano
- REMOVED AND mientras los ejes trabajan, el hilo escribe los borradores de cierre: `walkthrough.md` sin la verificación ni el tiempo, el delta fusionado en `capabilities/` y la entrada del changelog, todos sin commitear
- AND tras el cierre de la revisión, la sesión de revisión escribe los borradores de cierre: `walkthrough.md` sin la verificación ni el tiempo, el delta fusionado en `capabilities/` y la entrada del changelog, todos sin commitear; en el respaldo los escribe `sdd-archive`
- AND la validación se presenta cuando el cierre de la revisión ha terminado (la pasada de fix y la re-revisión, si las hay), con lo residual en ✋, no antes
- REMOVED AND en los dos métodos, Native y SDD, los ejes los despacha `sdd-validate` con `sdd-verify`, con el gate y el guion en verde
- AND en los dos métodos, Native y SDD, los ejes los despacha `sdd-verify` en la sesión de revisión que abre `sdd-validate`, con el gate y el guion en verde
- AND un arreglo del guion que cambia el código después de `a1b2c3d` da otro sha: los ejes salen sobre el último

#### MODIFIED — Un arreglo de la pasada de fix que cambia la spec es un desvío

- GIVEN `"review": {"minors": "fix"}`, Native, un THEN aprobado que fija `Norte lun — sala ocupada` y un Minor de la revisión final que pide `Norte lun - sala ocupada`
- REMOVED WHEN el hilo hace la pasada de fix
- WHEN la sesión de revisión hace la pasada de fix (en el respaldo, el hilo)
- REMOVED THEN no commitea ese arreglo: escribe la enmienda en `spec.md`, despacha su revisor y para con 🦆 y ✋
- THEN no commitea ese arreglo: la sesión de revisión lo devuelve en su informe, con lo que falta de la pasada de fix y de la re-revisión; el hilo escribe la enmienda en `spec.md`, despacha su revisor y para con 🦆 y ✋, y tras la respuesta termina lo que falta según las líneas de `tasks.md`
- AND un arreglo que aplica literal una decisión registrada con el dev-lead no para: su línea de «Enmiendas» va marcada `sin aprobar`, se commitea con la pasada y se nombra en ✋
- AND en SDD vale igual para el arreglo de la fix wave
- AND en `unattended`, la opción más conservadora, y aparca si bloquea

#### MODIFIED — Un Critical que deja la re-revisión no se adjudica

- GIVEN un proyecto con `validation.mode: field` y una re-revisión que vuelve con 1 Critical abierto: «`cancelar` sin `--motivo` borra la reserva»
- REMOVED WHEN el hilo procesa la re-revisión
- WHEN la sesión de revisión procesa la re-revisión (en el respaldo, el hilo)
- THEN no lo adjudica con un ruling: escribe el test que lo reproduce, lo ve fallar, lo arregla, corre la suite y lleva a ✋ `sin revisar: <sha> — arregla el Critical «cancelar sin --motivo borra la reserva»`
- AND no despacha otra re-revisión
- REMOVED AND si arreglarlo cambia la spec, para como un desvío (en `unattended`, la opción más conservadora y aparca si bloquea)
- AND si arreglarlo cambia la spec, la sesión de revisión lo devuelve en su informe y el hilo para como un desvío (en `unattended`, la opción más conservadora y aparca si bloquea)

### Capacidad: `cli`

#### ADDED — `sdd review session` abre la sesión de revisión y mide su arranque

- GIVEN el worktree de la 0012, `claude` en el `PATH` y `SDD_REVIEW_SESSION` sin fijar
- WHEN se ejecuta `node sdd.js review session --plan <plan.md> --model claude-opus-5-5`
- THEN lanza `claude -p` en la raíz del worktree, con stdin cerrado y con `--model claude-opus-5-5`, `--permission-mode acceptEdits`, `--allowedTools Bash Agent Skill Read Edit Write Glob Grep`, `--disallowedTools PowerShell`, `--effort high`, `--plugin-dir` y `--add-dir` en la raíz del plugin del propio verbo (en Windows, `C:/…`), `--settings '{"enabledPlugins":{"sdd-kit@sdd-kit":false}}'`, `--max-budget-usd 25`, `--output-format stream-json --verbose` y `SDD_REVIEW_SESSION=0012` en su entorno
- AND el encargo nombra la 0012 y las rutas de `spec.md`, `plan.md` y `tasks.md`, pide los pasos 1–3 de `sdd-validate`, sus líneas en `tasks.md`, creándolo si falta, los ejes y la re-revisión en primer plano, los borradores de cierre, no registrar la validación ni cerrar, y el informe final
- AND escribe una línea por cada uso de herramienta de la sesión y de sus subagentes, guarda el stream en `review-session.jsonl` del workspace del plan y, al acabar, imprime el informe (el `result` del último evento `result`), `arranque: <n> k` (`input + cache_creation + cache_read` del primer `assistant` sin `parent_tool_use_id`) y `coste de la sesión: <x> $` (el `total_cost_usd` del último `result`)
- AND sale con 0 solo si ese `result` no trae `is_error`, `claude` sale con 0 y `tasks.md` ganó una línea `Revisión final:`; si no, imprime el motivo y sale con 1
- AND con `SDD_REVIEW_SESSION` ya fijada, con cualquier valor, no lanza nada: imprime `ya estás en la sesión de revisión de la <valor>: haz aquí los pasos 1 a 3` y sale con 3
- AND sin `claude` en el `PATH` imprime `sdd review session: no encuentro claude en el PATH` y sale con 1
- AND a los 120 minutos mata el árbol de procesos de la sesión, imprime `la sesión de revisión pasó de 120 min` y sale con 1; no vuelve hasta que la sesión ha muerto

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments|session`, `workspace`, `ledger rulings`, `lock run`, `spec retired|words`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### Reglas de la capacidad — cli

- **Dónde viven los datos**: `sdd init` escribe `.claude/settings.json`, `.claude/hooks/sdd-kit-loaded.mjs`, `.gitignore` y `.docs/sdd/sdd-kit.json` del proyecto; la versión, de `.claude-plugin/plugin.json` del kit; el bloque de settings, de su constante en `cli/src/init/`, y el hook, de `hooks/project/` del kit. `sdd upgrade` lee las migraciones de `skills/sdd-upgrade/references/migrations/` del kit cargado y escribe `.docs/sdd/sdd-kit.json`, o, con `--project-hook`, el hook y su entrada en settings. `sdd hook session-start` escribe la marca de la sesión en la carpeta temporal del sistema. `sdd hook session-end` lee el JSON de stdin, `CLAUDE_CODE_TMPDIR` y `CLAUDE_PROJECT_DIR`, borra esa marca y su `.warned`, y solo borra subcarpetas de `<CLAUDE_CODE_TMPDIR o la carpeta temporal del sistema>/claude/<carpeta del proyecto>/`. `sdd spec retired` lee la spec de `--artifact` y busca con `git grep` en el working tree de la raíz, ficheros sin seguimiento incluidos salvo los de `.gitignore`, y sin los eventos y las ADR de `.docs/sdd/`, los `tests/*.md` de un kit de skills, lo generado ni la propia spec; el atributo `linguist-generated` sale de `git check-attr`. `sdd anchor words` lee los documentos de anclaje de hoy del disco y los de la release anterior del tag `v*` con `git show`. `sdd spec words` lee la tabla «Topes de palabras» de la spec de `--artifact`, `merge.into` de `.docs/sdd/sdd-kit.json`, lo de hoy del disco de `--project-root` y lo de la base, el merge-base de `HEAD` con la ref, con `git ls-tree` y `git cat-file --batch`; `sdd review session` guarda el stream de la sesión en `review-session.jsonl` del workspace del plan, fuera de git.
- **Límites**: `--ignore` relativo a la raíz, sin vacío, absoluto, `..`, espacios al borde ni saltos de línea; una acción por llamada; `--mark`, solo una versión `X.Y.Z` numérica, con su `vX.Y.Z.md` en el kit y mayor que la del proyecto; `sdd hook session-end` borra solo las sesiones sin escrituras en las últimas 24 h, nunca la del `session_id`, y tras 1 s desde que arranca no empieza a borrar ninguna más; el id de una task, tramos de letras y dígitos separados por puntos con al menos un dígito, comparado como texto entero; `-C` de `sdd workspace`, `sdd task brief` y `sdd review package`, un directorio que existe; la lista de encabezados con forma de task, cinco como mucho; en `sdd spec retired`, un literal de menos de 4 caracteres no se busca, y más de 20 ficheros sin nombrar de un literal se resumen en una línea; en `sdd spec words`, «Medido / tope» con un solo par `<n> / <n>` o `<n> / sin medir`, el número de «Tope propuesto» solo al principio de la celda, seguido del final, `(`, `·` o `,`, y un número es `\d{1,3}(\.\d{3})+` o `\d+`, sin espacio de miles; `sdd review session`, 25 $ (`--max-budget-usd`) y 120 minutos por sesión.
- **Avisos**: `<clave>: la fija sdd init, se ignora`; `<ruta con puntos>: se deja <valor JSON>`; `autoMemoryEnabled: se deja true; pregunta al usuario si lo cambia`; `<ruta> no es JSON válido: no se toca`; `<ruta> no se puede fusionar: <ruta con puntos> no es un objeto`; `el proyecto ya está al día con el kit <versión>`; `sin sdd-kit.json: se aplican todas`; `init en curso: sigue con sdd-init`; `--mark <versión>: el kit no trae esa migración`; `--mark <versión>: el proyecto ya está en <versión>`; `panel: http://127.0.0.1:<puerto>/`; `<ruta>: no es una lista de pasos {id, title}`; `sdd-kit: no borro los temporales de Claude Code: sin session_id válido en la entrada del hook`; `sdd-kit: no borro los temporales de Claude Code: <base> no es una ruta absoluta`; `sdd-kit: no borro los temporales de Claude Code: no sale el nombre de la carpeta del proyecto de <ruta>`; `--<opción> y --project-root no van juntas`; `opción desconocida: «--<opción>»; la raíz del proyecto va en --project-root`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y vuelve a lanzarlo.`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas, con al menos un commit (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y un primer commit, y vuelve a lanzarlo.`; `git dijo: <primera línea del stderr de git>`; `directorio de -C no válido: <dir>`; `el bloque de código abierto en la línea <n> de <plan> no se cierra y oculta los encabezados de task que le siguen: ciérralo en el plan y vuelve a lanzarlo`; `el bloque de código abierto en la línea <n> de <plan> no se cierra; no oculta ningún encabezado de task, así que el brief está completo`; `no hay encabezados de task: se escriben con la palabra inglesa «Task» («### Task 1: …») aunque el plan esté en otro idioma. Encabezados con forma de task:`; `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`; `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`; `<spec>: falta la sección «## Lo que se retira o cambia de forma»`; `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`; `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`; `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`; `Lo que se retira: ningún literal que comprobar`; `Lo que se retira: sin filas`; `Sin release anterior: ningún tag v* antes de la <versión>.`; `Sin documentos de anclaje`; `<ruta>: <base> → <ahora> (<saldo con signo>), tope <tope>`; `<ruta>: <ahora> palabras pasan del tope <tope> que promete la spec`; `<ruta>: saldo <+n> (<ref> <base> → <ahora>) y la spec promete saldo ≤ 0`; `fila <n> «<celda>»: sin ruta que exista entre comillas invertidas`; `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»`; `<ruta>: tope sin medir, <base> → <ahora> (<saldo con signo>)`; `<ruta>: tope sin medir y la rama lo cambia (<base> → <ahora>); mide el tope y escríbelo en la spec: es un desvío`; `Topes de palabras: <n> filas, todas cumplen`; `Topes de palabras: <k> de <n> filas no cumplen`; `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila`; `<ruta>: <base> → <ahora> (<saldo con signo>)`; `Sin tabla «Topes de palabras» y ningún .md cambia frente a <ref>`; `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>`; `ya estás en la sesión de revisión de la <id>: haz aquí los pasos 1 a 3`; `sdd review session: no encuentro claude en el PATH`; `la sesión de revisión pasó de 120 min`.
- **Regla ante conflicto**: en `settings.json`, la hoja que ya existe manda sobre la de la init, salvo `autoMemoryEnabled` con `--memory-off`; en `sdd-kit.json`, `channel` y `updated` los fija la CLI, `version` la fija la CLI salvo que ya exista (la de un template), y en el resto gana el `--config`; con `sdd upgrade --mark`, `version` es la que se marca y el resto de claves se queda; en `sdd task start` y `sdd task brief`, para la primera comprobación que falla, en este orden: el directorio de `-C`, el repo, `tasks.md`, el bloque sin cerrar y la task no encontrada; un `.temp/sdd/.gitignore` que ya existe manda sobre el de la CLI; en `sdd spec retired`, un «» manda sobre las comillas invertidas que lleva dentro, y lo que va a la derecha de una `→` fuera de las comillas no se busca; en `sdd spec words`, `--base` manda sobre `merge.into`, una fila que incumple tope y saldo escribe dos líneas y cuenta una vez, y dos filas con la misma ruta se comprueban cada una con su promesa; con `SDD_REVIEW_SESSION` fijada, con cualquier valor, `sdd review session` no lanza otra sesión; un `review-session.jsonl` anterior se sobrescribe.

### Capacidad: `closing-merge`

#### ADDED — `sdd merge` no fusiona desde la sesión de revisión

- GIVEN la sesión de revisión de la 0012, con `SDD_REVIEW_SESSION=0012` en su entorno
- WHEN ejecuta `node sdd.js merge`, con cualquier opción (`--check`, `--sync`, `--push`)
- THEN no toca ninguna rama ni hace push, imprime `sdd merge: estás en la sesión de revisión; el cierre es del hilo` y sale con 1

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-validate/SKILL.md` | 762 / 765 | 3 | 785 (decisión 18) |
| `dist/skills/sdd-verify/SKILL.md` | 2567 / 2606 | 39 | 2586 (decisión 18) |

Los totales por skill (`sdd-validate` 1828 / 1847; `sdd-verify` 9457 / 9503, que pasa a 9483) los comprueba `word-budget.test.ts`. El saldo conjunto ≤ 0 lo comprueba el plan con `wc -w` sobre `dist/skills/sdd-validate` y `dist/skills/sdd-verify`. Previsión del saldo, con la regla en el encargo (decisión 14). Medida en el plan con `wc -w`:
- `sdd-validate`: unas +75 palabras del paso que abre la sesión y del respaldo, −25 del paso 3 de hoy y −40 de los borradores; saldo ≈ +10.
- `sdd-verify`: −15 en `SKILL.md:218`, +10 en `closing-the-review.md:15` y +5 en el ejemplo; saldo ≈ 0.
- Juntas quedan ≈ +10. Para que el saldo baje a ≤ 0 hacen falta unas 10 palabras más de recorte en las dos skills; el plan las busca primero en el texto que se reescribe.

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="vf11 vf12 vf13" N=2`, aún sin fila: el precio de `vf1` sobre el mismo molde → `suma: 1 sujetos · coste previsto: 2.26 $` ×6 | 13,56 |
| GREEN | `SCENARIOS="vf11 vf12 vf13" N=2` → 6 × 2,26 | 13,56 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="vf11 vf12 vf13" N=6` → 18 × 2,26 | 40,68 |
| Controles | `SCENARIOS="vf1" N=1` → `2.26 $` · `SCENARIOS="f1" N=1` → `1.28 $` · `SCENARIOS="f2" N=1` → `1.83 $` · `SCENARIOS="mp1" N=1` → `3.20 $` · `SCENARIOS="c1" N=1` → `0.57 $` · `SCENARIOS="c6" N=1` → `0.35 $` | 9,49 |
| Medición tras la revisión final | no son sujetos: la revisión de la 0404 por el verbo, con tope de 25 $; cota aparte, ~9 $ (la mediana de la fase) | 0 |
| Suma | 36 sujetos | 77,29 |

La suma pasa de los ~30 $ de la fila del roadmap: el REFACTOR es la cota de la constitution, no lo previsto. Lo previsto es RED + GREEN + controles, 36,61 $, más la revisión real, ~9 $: unos 46 $, frente a los ~30 $ de la fila.

## Enmiendas

- 2026-12-09 — Sin `tasks.md`, la sesión de revisión lo crea con sus líneas (decisión 11, ADDED «La revisión final corre en una sesión nueva que abre el hilo» y ADDED «`sdd review session` abre la sesión de revisión y mide su arranque»). Sin él, el verbo nunca salía con 0 y el respaldo repetía la revisión entera, hasta 25 $ más: lo encontraron los tres ejes de la revisión final. `closing-the-review.md` de `sdd-verify` pasa a decir «without `tasks.md`: in the review session, create it with these lines; in the thread, in the validation's presentation». Ese `tasks.md` es una excepción de la plantilla, que solo lo prevé con más de una task (`sdd-implement`, «Before each task»): lleva solo las líneas de la revisión. Se descarta que el verbo acepte la línea `Revisión final:` del informe sin `tasks.md`, porque en una lite la vuelta tras un fallo del dev-lead reabriría la sesión. Que una sesión real cree el fichero no tiene escenario de batería, porque la campaña llegó al techo de sujetos: se valida en campo. Aprobada por el dev-lead (opción «1»), 2026-12-09.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-09 | aprobada (opción «Apruebo») |
