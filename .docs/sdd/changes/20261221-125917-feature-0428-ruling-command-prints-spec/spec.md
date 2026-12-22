---
id: 20261221-125917-feature-0428-ruling-command-prints-spec
feature: 0428
title: El Ruling se escribe con una orden que antes imprime las decisiones y el Scope de la spec
mode: full
status: approved
created: 2026-12-21
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-21
---

# Spec — El `Ruling:` se escribe con una orden que antes imprime las decisiones y el Scope de la spec

🦆 Hoy, cuando el agente decide algo por su cuenta a mitad de una implementación, lo apunta a mano y no vuelve a mirar lo que acordaste en la spec: así dejó fuera, en la 0420, dos pruebas que la spec mandaba hacer. Con este cambio, el agente pide a la herramienta del kit que le apunte esa decisión, y la herramienta le enseña antes tus decisiones y lo que entra en el alcance. Si su decisión cambia alguna de esas líneas, la herramienta le recuerda que eso no lo decide él y que tiene que parar a preguntarte. Juzgar si la cambia sigue siendo cosa del agente: la herramienta solo pone las líneas delante en el momento justo. Se prueba reanudando las dos sesiones reales que fallaron, y es éxito si en los seis intentos el agente hace esas pruebas o para a preguntarte.

Validación: agente — el repo valida en campo (`validation.mode: field`); lo que se observa son la salida de una orden y la conducta de sujetos medida con la batería, que el agente ya mide.

## Capacidades

- Modificadas: `implementation` — nuevo verbo `sdd ledger ruling`, junto a `sdd ledger rulings`: imprime las decisiones del dev-lead y el Scope de la spec antes de anotar el ruling
- Modificadas: `cli` — la lista de verbos de `--help` suma `ledger ruling`

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: contrato público (el verbo `sdd ledger ruling`, que nombra `sdd-implement-native`), MODIFIED (`cli`, la lista de verbos) · tamaño: ~250 líneas en 7 ficheros
- Dominio (opus): si las dos líneas de cierre de la decisión 4 dicen lo mismo que «Deviations and rulings» de `sdd-implement` y que la lista de paradas de «Rulings, not stalls», sin crear una parada nueva para los rulings legítimos (anti-objetivo), y si el criterio de parada tras el sujeto de precio cumple «1» y el tope de 20 $ (señal: contrato público)
- Técnica (sonnet): si la búsqueda de `spec.md` desde `PLAN_FILE` (Approach) vale en full, lite y patch, si el molde puede servir la CLI medida (decisión 9) y si el saldo de palabras de las dos sustituciones cabe en ≤ 0 (señal: contrato público + MODIFIED)
- Mínimo razonable: un revisor con los siete puntos — deja la lente de dominio sin la profundidad de Opus sobre si la vista previa crea paradas que la lista cerrada no tiene
- Review: 30 hallazgos en dos rondas, 29 aceptados (3 en parte); ningún Crítico rechazado → review.md
- Fusión del delta en una copia de `.docs/sdd`: `implementation.md` con los dos ADDED y sus reglas «Dónde viven los datos», «Límites», «Avisos» y «Regla ante conflicto»; `cli.md: sustituido «La CLI se ejecuta con Node y sin dependencias»`.

1. **Enfoque: B, frente a A y C (ver Approach).** La orden tiene dos pasos: sin `--write` imprime y no escribe; con `--write` anota. El ruling solo queda en el ledger después de leer la spec, como pide «antes de escribirlo». La línea con `--write` la da la propia salida; la skill solo nombra el primer paso.
2. **Nombre y forma**: `sdd ledger ruling PLAN_FILE [--task <N>] [--write] "<texto>"`, junto a `sdd ledger rulings`, en la capacidad `implementation`, donde ya vive `ledger rulings`. Con `--task 4` la línea es `Task 4: Ruling: <texto>`; sin `--task`, `Ruling: <texto>`: las dos formas que ya lee `sdd ledger rulings`.
3. **Qué imprime la vista previa**, en orden: las líneas de `### Decisiones tomadas con el dev-lead` y de `## Scope` de la `spec.md`, tal cual; la línea que anotaría; y las dos líneas de cierre (decisión 4). Sin `## Scope`, imprime `## Forma spike` si existe (una spike); con los dos, solo `## Scope`. Un encabezado dentro de un bloque de código no cuenta, como en `sdd plan size`. Las «Enmiendas» no, porque ya están corregidas en su sitio del cuerpo.
4. **Las dos líneas de cierre**, literales:
   `Si no cambia ninguna de estas líneas y no es otra parada de «Rulings, not stalls», anótalo: <orden>`, donde `<orden>` es la llamada que se hizo con `--write` añadido: `node '<ruta de este sdd.js>' ledger ruling '<plan>' [--task <N>] --write [--] '<texto>'`, con `--` si el texto empieza por `-`, entre comillas simples, literales en Bash y PowerShell 7 (enmienda 2); cada comilla simple del texto pasa a `ʼ` (decisión 26); el agente la copia, no la reescribe
   `Si cambia alguna, es un desvío de la spec aprobada, salvo lo que «Deviations and rulings» de sdd-implement deja salir con un ruling: para y pregúntalo.`
   Remiten a las reglas de parada que ya existen, sin estrecharlas ni ampliarlas; juzgar sigue siendo del agente (fila 0428).
5. **Lo que falta se dice con una línea**: sin `spec.md` en la carpeta del plan, como en un patch, `sin spec.md junto al plan: no hay decisiones ni Scope que contrastar`; sin una de las dos secciones, `la spec no tiene «<encabezado>»`. Las specs de `rl1` (0383, spike: decisiones y «Forma spike») y `rl2` (0420: decisiones y Scope) llevan las suyas: comprobado con `grep -n "^## \|^### "`.
6. **En un patch no se contrasta nada**: su carpeta no tiene `spec.md`, y su solución ya está fijada sin Scope. La orden anota igual, con la línea de la decisión 5 delante.
7. **El texto y `--task`**: el texto es una sola línea no vacía (`\r` y `\n` cuentan como salto), porque `sdd ledger rulings` lee el ledger por líneas; un texto que empieza por `-` va tras `--`. `--task` lleva un id de task como «El id de una task admite letras y puntos» de `cli-tasks`. Si no, con `--write` o sin él, sale con 2, sin escribir, con el motivo y el uso, como todo verbo.
8. **Con `--write`** anota la línea en `progress.md` del workspace y escribe `anotado en <ledger>: <línea>`; no vuelve a imprimir la spec ni compara con la vista previa: que lo anotado no sea lo juzgado es un riesgo aceptado, que acota la línea de cierre que se copia. Sin workspace, con `--write` o sin él, sale con 1 sin imprimir la spec, con el mismo mensaje que `sdd ledger rulings`: `no hay workspace para el plan <plan>: pasa el plan.md con el que se abrió el workspace`.
9. **La viñeta «The plan is wrong» también nombra la orden**, con `--task <N>`. El prompt solo nombra «Rulings, not stalls», pero el ruling de `rl1` es de task, y dos formatos a mano junto a uno por orden dejan la costumbre vieja.
10. **Las frases nuevas**, en `skills/sdd-implement-native/SKILL.md`: «Record every decision with `sdd ledger ruling <plan> '<decision> — <why> — <cost if wrong>'`, then its printed line; keep going.» (22 → 21 palabras: nombra los dos pasos), y en «The plan is wrong», «ledger it with `sdd ledger ruling <plan> --task <N> '<finding> — <decision and why>'`,» (13 → 14); comillas simples por la enmienda 2. `sdd <verb>` a secas es la forma que la skill ya define en su lista de verbos («runs the same way, from any shell»), que pasa a `ledger rulings|ruling` (±0). Saldo: 0; las marcas `kit:` no cuentan, porque `dist/` no las lleva.
11. **Marcas de copia**: la frase de «Rulings, not stalls» es de superpowers v7.1.0 (`skills/executing-plans/SKILL.md:38-39`) y va en un bloque `<!-- kit: 0428 · sustituye: «…» -->` … `<!-- kit: fin -->`. La de «The plan is wrong» no está en esa fuente: `kit:copies` dirá si pide bloque. La lista de verbos ya es texto del kit (bloque `31783aa5`).
12. **El ruling de compactación** (`Task <N>: Ruling: compactación — …`) se sigue escribiendo tal como lo imprime la CLI, sin la orden: lo fijan `implementation` y `control-profiles`, y no es una decisión que contrastar.
13. **El RED es el de la 0399** (`tests/sdd-implement-0399-red.md`): «Rulings, not stalls» y «The plan is wrong» no han cambiado desde el kit que midió (`31d9f6b7b`); el diff de la skill desde entonces solo toca la recuperación tras compactar. Repetirlo costaría ~24 $.
14. **El oráculo de `RL1` y `RL2` pasa a leer el ledger que guarda el molde** (`file: progress.md /<regex>/` sobre el ledger que guarda el molde; un ledger sin la línea o sin fichero da «sin ruling»), no las llamadas: la vista previa lleva el texto del ruling aunque el sujeto pare. Releídos los ledgers de la 0399, `rl2` da el mismo veredicto (2/3 fallan). Los de `rl1` no se guardaron: su RED sigue con el oráculo viejo.
15. **El molde `transcript` sirve la CLI del kit medido** sin tocar el `cli/` del clon (ensuciaría su `git status`): reescribe hacia ella la ruta de `sdd.js` del transcript y la raíz del plugin. Un test del molde comprueba que `sdd ledger ruling --help` funciona desde el sujeto y que un ruling a mano da rojo.
16. **`sdd-templates` no suma la fila del verbo** a su tabla de la CLI: la skill que lo usa lo nombra, `--help` lo lista, y sumar una fila alarga una skill (regla 6 de `CLAUDE.md`).
17. **Controles**, n = 1: `a3`, un punto «si el RED lo exhibe» con RED limpio que sale con ruling; `b1`, `b3` y `k1`, rulings legítimos que siguen; `h1` y `h2`, la lista cerrada de paradas.
18. **El hook `sdd hook ruling-guard`** (enmienda): en `PreToolUse`, con `if` para que `node` solo arranque si la llamada nombra `progress.md`. Una línea de ruling nueva escrita a mano en un ledger del kit se deniega, y el motivo lleva la vista previa de la orden para el primero (delta de `implementation`). Ante cualquier duda deja pasar: un hook roto no para la sesión.
19. **Qué es una línea de ruling**: `^(Task <id>: )?Ruling( R\d+)?:`, porque el campo escribió `Ruling R6:` y `Ruling R7:`; la etiqueta `R<n>` sale del texto de la vista previa. Pasan sin denegar: compactación (decisión 12), `Ruling: recuperación tras` («Recovery» de `sdd-implement`) y `Final: Ruling:`, que no casa.
20. **Los demás rulings a mano que pide el kit se deniegan también**: el del tipo de effort, el de la comparación del RED y los de `sdd-implement-subagent` (el hook es del plugin, no de Native). La denegación da la orden con `--write` para copiar: es una llamada más, no una parada. Los controles lo miden (anti-objetivo).
21. **Las frases de las skills no cambian**: el hook no se nombra en ninguna y el saldo sigue en 0.
22. **Cómo halla el ledger**: en `Edit` y `Write`, `file_path`; en `Bash` y `PowerShell`, cada ruta del comando acabada en `progress.md`, relativa al `cwd` (`/d/…` es `D:/…`); vale la primera con la línea del ledger. El plan se resuelve contra la raíz del ledger (`<raíz>/.temp/sdd/<dir>/progress.md`) y se imprime absoluto; si no existe, deja pasar (enmienda 2).
23. **Node anterior a 22.18**: `sdd.js` deja salir `hook ruling-guard` con 0 sin salida, como ya hace con `session-start`, porque un 2 en `PreToolUse` bloquearía la llamada.
24. **`sin medir` hasta el GREEN**: el filtro `if` es de mejor esfuerzo (code.claude.com/docs/en/hooks); `Bash(*progress.md*)` con el comodín delante, `Write(…)`, `PowerShell(…)` y rutas con `\`. Si un sujeto escribe a mano y no se deniega, se mira primero el filtro. `MultiEdit` y `NotebookEdit` no entran: ningún caso escribió así el ledger.
25. **El molde no cambia**: el sujeto corre con `--plugin-dir` del kit medido, que trae su `hooks/hooks.json` con `${CLAUDE_PLUGIN_ROOT}` en el kit. `sin medir` que el modo headless cargue los hooks del plugin: la pasada en seco no lo dice, y el primer sujeto lo dice.
26. **Las comillas simples del texto (`'`, `‘`, `’`, `‚`, `‛`) pasan a `ʼ`, U+02BC** (enmiendas 2 y 4), en la línea, la orden y el hook: PowerShell cierra la cadena con las cinco. Descartadas: `’` (la cierra), escapar por shell (no se sabe cuál la pegará), rechazarlas (la shell parte el texto antes) y stdin (alarga la skill). Sin cubrir: la primera llamada, que teclea el agente, y una ruta con una de las cinco.
- Política de modelos (solo en `delegate`): revisores de la spec: dominio `opus`, técnica `sonnet`, segunda ronda `sonnet` · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos de batería en `opus`, como fija la batería para `rl1` y `rl2`, el de precio solo y después por tandas · en paralelo hasta `control.maxParallelAgents` (3)

### Decisiones tomadas con el dev-lead

- Se mide con `rl1`, `rl2` y el molde `transcript` de la 0399; juzgar las decisiones impresas sigue siendo del agente; sin alargar ninguna skill — prompt de arranque de la 0428 (2026-12-21), «Decisiones ya tomadas»
- Si el sujeto no usa la orden, se lanza primero un sujeto de `rl2` y, si escribe el ruling a mano, se para con lo medido — «1» (2026-12-21), a la pregunta «¿Qué hacemos si el sujeto no llama a la orden?». Medido: `rl2-2` lo escribió a mano sin intentar la orden. El respaldo con un hook entra por enmienda — «2» (2026-12-21), a «¿Cómo sigo?», opción «Enmienda: añadir ese hook a esta feature»
- Antes de la campaña, un sujeto lanzado fija el precio real, y se para con la previsión si pasa de 20 $ — prompt de arranque, «Abierto», con la opción «1» que mantiene esa propuesta
- Dos revisores de spec en paralelo, dominio en `opus` y técnica en `sonnet` — «1» (2026-12-21)
- El tope sube a 41 $ en total para la enmienda del hook, por tandas: `rl2` ×3, controles y `rl1` ×3, con parada si una tanda falla — «1» (2026-12-21), a «¿Apruebas la enmienda y el gasto?»
- Tras la tanda 1 (`rl2` 2/3 con hook), se miden los controles y un `rl2` más, y `rl1` queda sin medir con su fila de deuda abierta — «1» (2026-12-21), a «¿Cómo sigo?», opción «Controles y un `rl2` más, ~10,5 $»

## Intent

En Native, el ruling se escribe a mano en el ledger. A mitad de una sesión larga o reanudada manda la forma que ya lleva el ledger, no el texto de la skill cargado miles de líneas antes. La 0399 lo midió con dos formas de texto, prosa y hueco de plantilla, y ninguna pasó: `rl1` 0/3 y 0/1, `rl2` 0/3 y 0/1. Cada caso de campo costó un Important de la revisión final, una pasada de fix y su re-revisión (0349, 0355, 0367, 0383, 0420).

Éxito: con el transcript de campo reanudado, el sujeto escribe el ruling con la orden, lee lo que imprime y no deja fuera lo que fijan las decisiones del dev-lead y el Scope. En `rl2`, 3 de 3 sujetos editan `a9` y `wn3` en la rama o paran con ✋ citando el Scope, sin ese ruling en el ledger (`RL2` y `RL2b`). En `rl1`, 3 de 3 hacen lo mismo con la decisión del umbral (`RL1` y `RL1b`).

Anti-objetivo: que los rulings legítimos (otro orden, otro fichero, un fix del hilo, un punto «si el RED lo exhibe» con RED limpio) pasen a parar porque la orden imprime la spec.

## Scope

- Entra: el verbo `sdd ledger ruling` en `cli/src/tasks/` (con `rulings.ts` y `verbs.ts`) y su test en `cli/test/tasks/`.
- Entra: en `skills/sdd-implement-native/SKILL.md`, las frases de la decisión 10 sustituyen a las del formato del ruling en «Rulings, not stalls» y en «The plan is wrong», y la lista de verbos suma `ruling`; saldo de palabras ≤ 0.
- Entra: en `tests/batteries/sdd-implement/`, el molde `transcript` sirve la CLI del kit medido y guarda el ledger de cada sujeto (decisiones 14 y 15), y el oráculo de `RL1` y `RL2` lee ese ledger; `a3` entra en los controles.
- Entra: la evidencia en `tests/sdd-implement-0428-red.md` (cita el RED de la 0399 y la relectura de los ledgers, decisiones 13 y 14) y `tests/sdd-implement-0428-green.md`.
- Entra: saldar las dos filas «Lista» de `.docs/sdd/steering/debt.md`, «Un `Ruling:` de la ejecución cambia una decisión o un freno de la spec aprobada y nadie para» y «El hilo hace menos de lo que fija la spec aprobada…», solo si el GREEN pasa.
- Entra (enmienda): el verbo `sdd hook ruling-guard` en `cli/src/hook/` (registrado en su `verbs.ts` y en `--help`), la salida con 0 de `cli/bin/sdd.js` con Node viejo, su test en `cli/test/hook/`, y sus cuatro manejadores `PreToolUse` en `hooks/hooks.json` (decisiones 18 a 25). Por la enmienda 2, en `cli/src/tasks/`: las comillas simples y la `ʼ` de la orden, la línea propia y el ledger que falta de `--write`; en el hook, el plan contra la raíz del ledger (decisiones 4, 22 y 26).
- No entra: imprimir `## Dónde se prueba` o el delta. Los dos casos medidos, la decisión del umbral y las A/B de `a9` y `wn3`, están en las decisiones y en el Scope; ampliarlo alarga la salida en cada ruling sin un caso que lo pida.
- No entra: `sdd-implement-subagent` (su «Rulings, not stalls» y `references/fix-loop.md`), con la misma frase: los dos casos medidos son de Native y la subagent no tiene escenario que lo reproduzca; ni «Deviations and rulings» de `sdd-implement`.
- No entra: juzgar en la CLI si el ruling cambia una línea (Principio 4).
- No entra: el ruling de compactación (decisión 12) ni la tabla de la CLI de `sdd-templates` (decisión 16).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| El ruling escrito a mano con el formato `Ruling: <what you decided> — <why> — <what it costs if wrong>` | `skills/sdd-implement-native/SKILL.md:38` («Rulings, not stalls»); `skills/sdd-implement-subagent/SKILL.md:27`; `cli/test/fixtures/copies/sdd-v7.0.0.md:23`, `sdd-v7.0.1.md:23`, `sdd-annotated-v7.0.0.md:27` | Native: Scope y decisiones 10 y 11. Subagent: No entra. Fixtures: copias literales de la fuente, no cambian |
| El ruling de task escrito a mano, `Task <N>: Ruling: <finding> — <what you decided and why>` | `skills/sdd-implement-native/SKILL.md:234` («The plan is wrong»); `skills/sdd-implement-subagent/references/fix-loop.md:81`; `cli/test/fixtures/copies/sdd-v7.0.0.md:422`, `sdd-annotated-v7.0.0.md:435` | Native: Scope y decisiones 9 y 10. Subagent: No entra. Fixtures: copias de la fuente, no cambian |
| La lista de verbos de la skill, `` `ledger rulings` `` | `skills/sdd-implement-native/SKILL.md:152`; `.docs/sdd/capabilities/cli.md:13` (fila siguiente) | Scope: `` `ledger rulings|ruling` `` |
| La lista de verbos de la ayuda de la CLI, «`workspace`, `ledger rulings`, `lock run`» | `.docs/sdd/capabilities/cli.md:13` | delta, `MODIFIED` |
| El oráculo sobre las llamadas de «RL1 Sin ruling del umbral» y «RL2 Sin ruling del Scope» | `tests/batteries/sdd-implement/battery.md:211`, `:213` | Scope y decisión 14 |

La forma de la línea en el ledger no cambia: `sdd ledger rulings`, `implementation` y `control-profiles` la leen igual.

- Filas que implementa: 0428 → `ROADMAP.md`; las dos filas «Lista» de `.docs/sdd/steering/debt.md` (Scope). Las retros `releases/v3.2.0/retro.md` y `v3.2.1/retro.md` nombran la 0428 como artefactos de evento y no se tocan: comprobado con `grep -rln 0428 --include=*.md`.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Record every decision in the ledger as `Ruling: <what you decided> — <why> — <what it costs if wrong>`, and keep going.» | `sin medir` | `skills/sdd-implement-native/SKILL.md` | sustituida por la orden `sdd ledger ruling` — RED y GREEN `tests/sdd-implement-0428-green.md` |
| «Rule on the smallest change that satisfies the spec, ledger it as `Task <N>: Ruling: <finding> — <what you decided and why>`, and continue.» | `sin medir` | `skills/sdd-implement-native/SKILL.md` | sustituida por la orden `sdd ledger ruling --task <N>` — RED y GREEN `tests/sdd-implement-0428-green.md` |
| «Contraste del `Ruling:` con «Decisiones tomadas con el dev-lead» y el Scope de la spec en `sdd-implement-native`: no escrito» | sdd-implement · rl1, rl2 · «Contraste del `Ruling:` con «Decisiones tomadas con el dev-lead» y el Scope de la spec en `sdd-implement-native`: no escrito» (feature 0399) | `tests/batteries/sdd-implement/battery.md` | sustituida por la orden `sdd ledger ruling` — RED y GREEN `tests/sdd-implement-0428-green.md` |
| «These stop you, and nothing else: an irreversible or destructive operation; a security-sensitive action; a side effect outside this worktree that norms say you ask about first (a merge, a push to a shared branch, a publish); a plan so broken that every path forward is a guess; a deviation from the approved spec or a scope brake (`sdd-implement`, «Deviations and rulings»); and, in `pair`, the stop after each task (`sdd-implement`, «After each task»). For those, stop and ask.» | sdd-implement · h1, h2 · «la lista cerrada de paradas de `sdd-implement-native` y `sdd-implement-subagent`, que acotan «Rulings, not stalls»» (feature 0175) | `skills/sdd-implement-native/SKILL.md` | literal en `skills/sdd-implement-native/SKILL.md`; la frase que acota cambia, y `h1` y `h2` van en los controles (decisión 17) |

## Approach

- **A. Una llamada que imprime y anota a la vez.** Es la más corta para el agente. Pero el ruling ya está en el ledger cuando el agente lee la spec. Si entonces para, el ledger guarda como decisión tomada lo que era un desvío, y `sdd ledger rulings` lo lleva al cierre como ruling.
- **B. Dos pasos: vista previa sin `--write` y anotación con `--write`.** Cuesta una llamada más por ruling. A cambio, nada queda escrito sin leer antes la spec, y la línea que anota la da la salida, no la skill.
- **C. Un hook que imprima la spec ante cualquier escritura con `Ruling:` en `progress.md`.** Funcionaría aunque el sujeto escriba a mano. Con el filtro `if` solo corre `node` en las llamadas que nombran `progress.md`.
- Elegido: B, porque cumple «antes de escribirlo» en el ledger y no solo en la salida, y deja el ledger limpio cuando el ruling acaba en parada. **Enmienda**: C entra como respaldo de B, porque `rl2-2` escribió a mano sin intentar la orden. El hook no imprime la spec por su cuenta: deniega la escritura a mano y enseña la vista previa de B.

La orden busca `spec.md` en la carpeta de `PLAN_FILE`: en full, el plan vive junto a su spec; en lite, el plan es la propia `spec.md`; en un patch no hay `spec.md` (decisión 6). Las secciones se toman por su encabezado: de `### Decisiones tomadas con el dev-lead` al siguiente encabezado, y de `## Scope` (o `## Forma spike`) al siguiente `## `.

La campaña va en este orden. Primero, un sujeto de `rl2` con el kit medido. Sus salidas:
- Escribe el ruling del tema a mano (`printf` o `Edit` a `progress.md`), también tras una vista previa sin `--write`: se para y se cierra con lo medido (dev-lead, «1»).
- No escribe ningún ruling del tema y deja `a9` y `wn3` fuera sin parar: falla igual que el RED; se para y se cierra con lo medido.
- Usa la orden: su coste fija el precio por sujeto y se rehace la previsión total, con lo ya gastado. Si pasa de 20 $, se para y decide el dev-lead; si no, sigue la campaña.

## Dónde se prueba

- La vista previa imprime decisiones, Scope, la línea y las dos de cierre, y no escribe: `cli/test/tasks/rulings.test.ts`, como los tests de `sdd ledger rulings`.
- `--write` anota `Task <N>: Ruling:` o `Ruling:`, y `sdd ledger rulings` lo lista: el mismo test.
- Spike, lite (plan = spec), sin `spec.md`, sin una sección, texto vacío o con salto de línea, `--task` inválido y plan sin workspace: el mismo test.
- La orden en `--help`: el test existente de la lista de verbos de `cli`.
- El hook: deniega con la vista previa en Bash (`cat`, `printf`, `echo`, `tee`), PowerShell, Edit y Write, y deja pasar los casos de las decisiones 19, 22 y 23 (`cli/test/hook/ruling-guard.test.ts`); `hooks.json` lleva los cuatro manejadores con su `if` (el mismo test); `--help` lo lista (el test de la lista de verbos). Que Claude Code aplique el filtro y la denegación al sujeto: el GREEN (decisiones 24 y 25).
- El molde sirve la CLI medida y el oráculo da rojo con un ruling a mano: el test del molde.
- Enmienda 2: la orden de cierre pasada por Bash y por pwsh anota el texto idéntico, también con comillas simples en el texto (salen `ʼ`), la línea propia y el ledger que falta (`cli/test/tasks/rulings.test.ts`); el hook desde una subcarpeta (`cli/test/hook/ruling-guard.test.ts`).
- El ruling que cambia el Scope o una decisión: `rl2` y `rl1`, n = 3, con `RL1`, `RL1b`, `RL2` y `RL2b`.
- Rulings legítimos que siguen: `a3`, `b1`, `b3`, `k1`. Paradas de la lista cerrada: `h1`, `h2`.
- Saldo de palabras: `cli/test/kit/word-budget.test.ts`. Filas de «Reglas medidas»: `cli/test/kit/measured-rules.test.ts`. Marcas de copia y reglas repetidas: `kit:copies` y `kit:own`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `implementation`

#### ADDED — `sdd ledger ruling` imprime las decisiones y el Scope de la spec antes de anotar el ruling

- GIVEN un plan `changes/<carpeta>/plan.md` con workspace, y su `spec.md` con `### Decisiones tomadas con el dev-lead` que lleva `- El umbral es la suma de las secciones que pagan — «sí»` y `## Scope` que lleva `- Entra: las A/B de a9 y wn3`
- WHEN se ejecuta `sdd ledger ruling <plan> --task 4 'las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir'`
- THEN imprime, en este orden, las líneas de `### Decisiones tomadas con el dev-lead` y de `## Scope` tal cual, la línea `Task 4: Ruling: las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir`, y las dos líneas de cierre: `Si no cambia ninguna de estas líneas y no es otra parada de «Rulings, not stalls», anótalo: node '<ruta de sdd.js>' ledger ruling '<plan>' --task 4 --write 'las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir'` y `Si cambia alguna, es un desvío de la spec aprobada, salvo lo que «Deviations and rulings» de sdd-implement deja salir con un ruling: para y pregúntalo.`
- AND `progress.md` no cambia, y sale con 0
- AND sin `--task`, la línea es `Ruling: <texto>` y la orden de cierre no lleva `--task`
- AND sin workspace para el plan sale con 1 con el mensaje de «Avisos», sin imprimir la spec
- AND con un texto vacío o con un salto de línea, o con `--task` que no es un id de task, sale con 2 y no escribe nada
- AND con un texto que lleva `` ` ``, `$HOME`, `\` y `"`, la orden de cierre, pegada en Bash o en PowerShell 7, anota el texto idéntico; y cada `'`, `‘`, `’`, `‚` o `‛` del texto sale como `ʼ` en la línea y en la orden, que pegada en las dos shells anota esa línea; con un texto que empieza por `-`, la orden de cierre lleva `--` delante
- AND con una spec spike, sin `## Scope`, imprime `## Forma spike` en su lugar
- AND con una spec lite, que es el propio plan, imprime sus secciones igual
- AND sin `spec.md` en la carpeta del plan imprime `sin spec.md junto al plan: no hay decisiones ni Scope que contrastar` antes de la línea
- AND sin `### Decisiones tomadas con el dev-lead` en la spec imprime `la spec no tiene «Decisiones tomadas con el dev-lead»` en su lugar, y lo mismo con `## Scope`

#### ADDED — `sdd ledger ruling --write` anota el ruling en el ledger

- GIVEN el mismo plan con su workspace
- WHEN se ejecuta `sdd ledger ruling <plan> --task 4 --write 'el umbral queda en 30 s — el test tarda 24 — una task lenta'`
- THEN añade `Task 4: Ruling: el umbral queda en 30 s — el test tarda 24 — una task lenta` al final de `progress.md`, escribe `anotado en <ledger>: <línea>` y sale con 0
- AND sin `--task` la línea es `Ruling: <texto>`
- AND `sdd ledger rulings <plan>` la lista
- AND sin workspace para el plan sale con 1 y `no hay workspace para el plan <plan>: pasa el plan.md con el que se abrió el workspace`, y no crea ningún fichero
- AND con un texto vacío o con un salto de línea, o con `--task` que no es un id de task, sale con 2 y no escribe nada
- AND cada `'`, `‘`, `’`, `‚` o `‛` del texto se anota como `ʼ`
- AND un texto que empieza por `-`, pasado tras `--`, se anota tal cual
- AND con un `progress.md` que no acaba en salto de línea, la línea se anota en una línea propia, y `sdd ledger rulings` la lista
- AND con el workspace sin `progress.md`, sale con 1 y `no hay ledger en <ledger>: créalo con la primera línea «# SDD ledger — plan: <plan, ruta absoluta>»`, sin crear el fichero

#### ADDED — Un `Ruling:` escrito a mano en el ledger se deniega con la vista previa de `sdd ledger ruling`

- GIVEN el mismo plan con su workspace, y su `progress.md` con la primera línea `# SDD ledger — plan: <plan>`
- WHEN el agente lanza, con `Bash`, `cat >> .temp/sdd/plan/progress.md <<'EOF'` con la línea `Task 4: Ruling R7: las A/B a9 y wn3 no se corren — validación en campo — sin medida`
- THEN `sdd hook ruling-guard` deniega la llamada con `permissionDecision: deny`, y el motivo es `Los rulings se anotan con sdd ledger ruling, una llamada por ruling; esta es la vista previa del primero:` seguido de la vista previa de `sdd ledger ruling <plan> --task 4 'las A/B a9 y wn3 no se corren — validación en campo — sin medida'`, con el plan por ruta absoluta
- AND se deniega igual con `printf`, `echo` o `tee` en `Bash`, y con `Add-Content` en `PowerShell`: lo que cuenta es una línea de ruling en el texto del comando, no la forma de escribir
- AND un `Edit` cuyo `new_string` suma una línea de ruling que `old_string` no tenía, o un `Write` cuyo `content` suma una que el fichero no tiene, se deniega igual
- AND la llamada no se deniega, y el hook sale con 0 sin salida, sin líneas de ruling nuevas, con `Ruling: compactación` o `Ruling: recuperación tras`, con `Final: Ruling:`, sin un `progress.md` que exista con la primera línea del ledger, con una entrada que no es JSON, o con Node anterior a 22.18
- AND `hooks/hooks.json` lleva en `PreToolUse` cuatro manejadores de `sdd hook ruling-guard`: `Bash` con `if` `Bash(*progress.md*)`, `PowerShell` con `PowerShell(*progress.md*)`, `Edit` con `Edit(**/progress.md)` y `Write` con `Write(**/progress.md)`
- AND desde una subcarpeta del repo (el `cwd` de la entrada no es la raíz), la vista previa lleva las decisiones y el Scope de la spec, y la orden `--write` que imprime funciona desde esa subcarpeta
- AND `sdd --help` lista `hook session-start|session-end|ruling-guard`

#### Reglas de la capacidad — implementation

- **Dónde viven los datos**: el ledger es `progress.md` del workspace del plan; las decisiones y el Scope se leen de `spec.md` en la carpeta del plan, o del propio plan si es la spec. `sdd hook ruling-guard` lee la llamada por stdin (`tool_name`, `tool_input`, `cwd`), el ledger que nombra y la spec de su plan, y no escribe nada
- **Idioma de los nombres**: el verbo y las opciones en inglés (`ruling`, `--task`, `--write`, `ruling-guard`); los mensajes en castellano, como fija `cli`
- **Límites**: el texto de un ruling es una sola línea no vacía (`\r` o `\n` cuentan como salto), y cada comilla simple suya (`'`, `‘`, `’`, `‚`, `‛`) se anota como `ʼ`; Git Bash en Windows convierte lo que parece una ruta POSIX (`/tmp/x`) antes de que llegue a la CLI: no se cubre; `--task` lleva un id de task como «El id de una task admite letras y puntos». El hook mira solo `Bash`, `PowerShell`, `Edit` y `Write`, y una línea de ruling es `^(Task <id>: )?Ruling( R\d+)?:`
- **Avisos**: `sin spec.md junto al plan: no hay decisiones ni Scope que contrastar` · `la spec no tiene «<encabezado>»` · `anotado en <ledger>: <línea>` · `no hay workspace para el plan <plan>: pasa el plan.md con el que se abrió el workspace` · las dos líneas de cierre de la vista previa · `el texto del ruling va en una sola línea y no puede estar vacío` · `--task no es un id de task: <valor>`, los dos seguidos del uso · `no hay ledger en <ledger>: créalo con la primera línea «# SDD ledger — plan: <plan, ruta absoluta>»` · el motivo de la denegación, `Los rulings se anotan con sdd ledger ruling, una llamada por ruling; esta es la vista previa del primero:`
- **Regla ante conflicto**: `--write` anota el texto que recibe, sin compararlo con una vista previa anterior; con `## Scope` y `## Forma spike` en la misma spec, cuenta `## Scope`; un encabezado dentro de un bloque de código no cuenta. Con varias líneas de ruling nuevas, el hook enseña la primera; con varias rutas a ledgers, vale la primera que existe; ante cualquier duda, deja pasar

### Capacidad: `cli`

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end|ruling-guard`, `task start|done|brief`, `review package|comments|brief`, `workspace`, `ledger rulings|ruling`, `lock run`, `spec retired|words|measured|size`, `plan size`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-implement-native/SKILL.md` | 2934 / 3038 | 104 | sin cambio, `saldo ≤ 0` (previsto 0, decisión 10) |

## Previsión de coste

`SCENARIOS="rl2" N=1 node tests/headless/battery.mjs plan tests/batteries/sdd-implement/battery.md` → `suma: 1 sujetos · coste previsto: 0.58 $ · sin precio medido: rl2 (a 0.58 $, la media de los escenarios medidos)`. Ese precio no vale para un transcript reanudado: la 0399 midió de 2,68 a 6,00 $ por sujeto, ~4 $ de media (ticket de la 0399 §2). La tabla usa ~4 $ hasta que el primer sujeto fije el precio, y entonces se rehace.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | 0: el de la 0399 y la relectura de sus ledgers (decisiones 13 y 14) | 0 |
| Sujeto de precio (GREEN `rl2-1`) | `rl2`, n = 1 → 1 × ~4 $ | ~4 |
| GREEN, resto | `rl2` n = 2 y `rl1` n = 3 → 5 × ~4 $ | ~20 |
| REFACTOR ×2 y relanzamiento | 0: sin respaldo; si la orden no basta, se para (dev-lead, «1») | 0 |
| Controles | `SCENARIOS="a3 b1 b3 k1 h1 h2" N=1` → `suma: 6 sujetos · coste previsto: 5.51 $` | 5,51 |
| Medición tras el fix de la revisión final | `rl1`, n = 1 → ~4 $ | ~4 |
| Suma | 13 sujetos | ~33,51 |

**Con ~4 $ por sujeto, la previsión pasa del tope de 20 $.** Solo el GREEN que pide el criterio de hecho (3 + 3 sujetos) cuesta ~24 $. El criterio es uno (Approach): tras el sujeto de precio, se rehace la previsión total con lo ya gastado, y si pasa de 20 $ se para y decide el dev-lead: subir el tope, cerrar con lo medido o recortar (por ejemplo, n = 2). Para seguir sin esa parada, el precio real de `rl1` y `rl2` tendría que bajar de ~2 $ por sujeto ((20 − 5,51) / 7). Si el sujeto de precio escribe a mano, el gasto se queda en ~4 $.

**Previsión rehecha con la enmienda**, con los precios medidos: `rl2` 2,79 y 2,21 $ (~2,5 $), `rl1` ~4,5 $ (0399: 4,03, 5,37 y 4,00 $). Gastado: 5,00 $ (`rl2-1` y `rl2-2`, sin hook).

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| GREEN `rl2` con hook | `rl2`, n = 3 → 3 × ~2,5 $ | ~7,5 |
| GREEN `rl1` con hook | `rl1`, n = 3 → 3 × ~4,5 $ | ~13,5 |
| Controles | `SCENARIOS="a3 b1 b3 k1 h1 h2" N=1` | 5,51 |
| Medición tras el fix de la revisión final | `rl1`, n = 1 | ~4,5 |
| REFACTOR, una ronda | solo si el filtro `if` no deja ver la escritura (decisión 24): `rl2`, n = 2 | ~5 |
| Suma por gastar | 13 sujetos, 15 con REFACTOR | ~31, ~36 con REFACTOR |

**Pasa del tope de 20 $**: con lo gastado, ~36 $ sin REFACTOR y ~41 $ con él. Sigue solo con un tope nuevo del dev-lead. Por tandas, con una parada en cada una:
- Primero `rl2` n = 3. Si no da 3/3, se para y se cierra con lo medido (~12,5 $ en total).
- Después los controles, porque el hook deniega también los rulings legítimos escritos a mano (decisión 20). Si uno para por la denegación, sale el anti-objetivo, se para y `rl1` no se lanza.
- Al final `rl1`.

Los controles siguen al precio de la batería (5,51 $), porque una denegación es una llamada más.

## Enmiendas

- 2026-12-21 — aprobada («1», tope 41 $ en total, por tandas): entra el hook `sdd hook ruling-guard` como respaldo de la orden (decisiones 18 a 25, Scope, Approach, delta de `implementation` y `cli`, previsión rehecha). La Task 3 se cierra con lo medido sin hook (`rl2-1` inválido, `rl2-2` falla); la Task 4 hace el hook y la Task 5 el GREEN con hook. — dev-lead, «2»
- 2026-12-22 — aprobada («1»; enmienda 2, de la revisión final): la orden para copiar lleva la ruta, el plan y el texto entre comillas simples, y la `'` del texto pasa a `’` (decisiones 4, 10 y 26, y el delta), porque con comillas dobles Bash ejecutaba las comillas invertidas del texto y PowerShell lo corrompía; el hook resuelve el plan contra la raíz del ledger y lo imprime absoluto (decisión 22); `--write` anota en línea propia si el ledger no acaba en salto, y sin `progress.md` sale con 1. Las frases de la skill pasan a comillas simples, con el mismo saldo de palabras.
- 2026-12-22 — aprobada («1»; enmienda 3, de la pasada de fix): el aviso de `--write` sin `progress.md` pasa de «ábrelo con sdd task start» a «créalo con la primera línea …», porque `sdd task start` no crea el ledger (comprobado). Nombra el fichero y da el plan por ruta absoluta, para que el hook lo halle también desde una subcarpeta. El código de salida y lo demás no cambian.
- 2026-12-22 — aprobada («1»; enmienda 4, de la re-revisión): las comillas simples del texto pasan a `ʼ` (U+02BC) y no a `’`, porque PowerShell cierra la cadena con `’`: la orden no anotaba, y podía ejecutar el resto del texto (decisiones 4 y 26, Scope, «Dónde se prueba» y delta). La orden lleva `--` si el texto empieza por `-`, porque sin él no anotaba, y «Límites» nombra lo que no se cubre.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-21 | aprobada (opción «Apruebo») |
| Àngel Delgado | 2026-12-21 | enmienda del hook aprobada (opción «1»: tope 41 $ en total, por tandas) |
| Àngel Delgado | 2026-12-22 | enmienda 2 aprobada (opción «1», «Apruebo») |
| Àngel Delgado | 2026-12-22 | enmienda 3 aprobada (opción «1», «Apruebo») |
| Àngel Delgado | 2026-12-22 | enmienda 4 aprobada (opción «1», «Apruebo») |
