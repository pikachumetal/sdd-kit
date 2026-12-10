---
id: 20261203-101331-feature-0344-compaction-rule-in-ledger
feature: 0344
title: La regla de la compactación en Native la aplican `sdd task start` y `sdd task done`
mode: full
status: approved
created: 2026-12-03
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-03
---

# Spec — La regla de la compactación en Native la aplican `sdd task start` y `sdd task done`

🦆 Hoy, cuando la sesión que implementa un plan en Native se compacta con varias tasks por hacer, sigue en Native como si nada, aunque la regla del kit pide pasar a SDD y dejarlo anotado: pasó en las features 0341, 0312 y 0305. Con este cambio, la siguiente vez que el hilo cierra o abre una task con la CLI, esta ve en el registro de la sesión que hubo una compactación y para: le dice qué hacer, por ejemplo «quedan 3 tasks: anota `Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks` e invoca `sdd-implement-subagent`». En cuanto esa línea está en el ledger, la CLI vuelve a funcionar como hoy. La regla deja de depender de que el agente relea una frase, y sale de la skill y del plan.

Validación: agente — `validation.mode: field` en `.docs/sdd/sdd-kit.json`: se cierra con la verificación registrada (tests, sujetos RED y GREEN) como «Validación en campo», y el uso real llega por los tickets de `sdd-feedback`.

## Capacidades

- Modificadas: `cli-tasks` — `sdd task start` y `sdd task done` paran tras una compactación de la sesión sin su ruling en el ledger
- Modificadas: `implementation` — el ruling de la compactación lo pide la CLI; `task start` y `task done` tienen una parada que sí pide escribir en el ledger
- Modificadas: `control-profiles` — tras una compactación con dos o más tasks pendientes, el resto va con SDD solo con la herramienta `Agent` (enmienda del 2026-12-03)

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (el código de salida y el stderr de `sdd task start` y `sdd task done` los lee el hilo de Native), MODIFIED (dos requisitos de `implementation`) · tamaño: ~180 líneas en 9 ficheros
- Dominio (opus): si `N` y `k` cambian cuándo se pasa a SDD frente a la regla de hoy, y si los MODIFIED de `implementation` cuadran con la línea `Compactación` del walkthrough (señal: MODIFIED)
- Técnica (sonnet): si leer `<CLAUDE_CODE_SESSION_ID>.jsonl` y comparar con la fecha de `plan-path` da falsos positivos o negativos, y si el código de salida rompe a quien llama a la CLI (señal: contrato público)
- Mínimo razonable: solo técnica — deja sin mirar si el momento del ruling cambia el método en los bordes, que es lo que el dev-lead vería en campo
```

1. Enfoque: la CLI detecta la compactación y para, frente a la línea de `sdd workspace` en el ledger y frente a las dos cosas juntas (ver Approach) — el dev-lead lo delegó: «no se... este cli lo usas tu, como queires qu esepa yto».
2. Comprueban `sdd task start` y `sdd task done` (este, antes de ejecutar los tests); `sdd task brief`, `sdd workspace` y los demás verbos, no — `task done` cierra la task en la que se compactó, así que el ruling llega con esa task (`N`) y con `k` contándola, como la regla de hoy, y cubre la compactación durante la última task, que no tiene otro `task start` detrás. `task done` y `task start` solo los usa Native: `sdd-implement-subagent` y sus `references/` no nombran ninguno de los dos (usa `sdd task brief`), comprobado con `grep`. La comprobación va tras las validaciones de uso y de repo (código 2) y antes de las demás (`tasks.md`, task inexistente, rango sin commits): con una compactación sin ruling, sale 3 aunque otra de esas falle después.
3. La sesión es la de `CLAUDE_CODE_SESSION_ID`, y su transcript, `<id>.jsonl` en cualquier `projects/*/` de las configuraciones que ya recorre `defaultProjectsRoots()` (`cli/src/session/transcripts.ts`); con más de uno, el modificado más tarde. Sin la variable, no comprueba nada; calla, salvo con `CLAUDECODE=1` en el entorno, que escribe en stderr `aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación`. Con la variable y sin transcript, o ilegible, escribe en stderr `aviso: no encuentro el transcript de la sesión <id>; no compruebo la compactación` y sigue como hoy — fuera de Claude Code no hay transcript, y el kit solo se distribuye como plugin de Claude Code (`architecture.md`).
4. Una compactación es una línea del transcript con `"type":"system"` y `"subtype":"compact_boundary"` (ningún otro subtipo) cuyo `timestamp` (ISO 8601 en UTC, leído con `Date.parse`) es estrictamente posterior a la fecha de modificación de `<workspace>/plan-path`; una línea sin `timestamp` válido no cuenta — `plan-path` lo escribe `owns()` de `cli/src/tasks/workspace.ts` solo si falta, así que su fecha es la del primer `sdd workspace` o `task start` del plan: una compactación durante la spec, en la misma sesión, no cuenta. Comprobado en esta máquina: un transcript compactado lleva `compact_boundary` y, después, la entrada `isCompactSummary`, en el mismo `.jsonl`.
5. Para si hay más compactaciones que rulings de compactación en el ledger — una segunda compactación pide un segundo ruling. Un ruling de compactación es una línea que empieza por `Task <id>: Ruling: compactaci` (sin distinguir mayúsculas, con cualquier carácter tras `compactaci`, para que una tilde estropeada por la codificación de la shell no lo esconda), fuera de una fila de tabla (`|`), como ya filtra `listRulings`; su método es `SDD` o `Native`, el que aparezca tras `sigo con` sin distinguir mayúsculas. La CLI no comprueba que el método cuadre con `k`: escribe la línea exacta en su mensaje.
6. Al parar sale con código 3, sin escribir el brief ni ejecutar los tests, y escribe en stderr, con `N` la task del comando y `k` las tasks del plan sin su línea `complete` en el ledger (`N` incluida; en una spec lite, sin encabezados `Task`, `k` = 1):
   - con k ≥ 2: `compactación: la sesión se compactó y quedan <k> tasks sin su línea complete. Con la herramienta Agent, anota en <ruta del ledger> la línea «Task <N>: Ruling: compactación — sigo con SDD — quedan <k> tasks» e invoca sdd-implement-subagent con Skill: las tasks sin empezar las despacha él sobre este mismo ledger. Sin ella, anota la línea «Task <N>: Ruling: compactación — sigo con Native — quedan <k> tasks» y vuelve a lanzar este mismo comando.` y, en `task done`, la línea `Antes, vuelve a lanzar este sdd task done para cerrar la Task <N>.`
   - con k = 1: `compactación: la sesión se compactó y queda 1 task: sigue en Native. Anota en <ruta del ledger> la línea «Task <N>: Ruling: compactación — sigo con Native — queda 1 task» y vuelve a lanzar este mismo comando.`
   — es la regla de hoy, en imperativo y con lo calculado; parar en vez de avisar porque un aviso es otra frase que se puede saltar (0312 §5: «el resumen de la compactación decía que siguiera sin preguntar»). El código 3 no lo usa hoy ningún verbo de tasks (1 es error, 2 uso); `task done` devuelve el código del test, que podría ser 3: lo distingue el prefijo `compactación:`.
7. El complemento: con el último ruling de compactación en `sigo con SDD`, `task start` sale con 3 y `compactación: el ledger dice «sigo con SDD»: despacha la Task <N> con sdd-implement-subagent (sdd task brief), no con task start.`, y `task done` solo deja pasar la task de ese ruling (la que estaba en curso); con otra, el mismo mensaje — así, tras anotar SDD, el hilo no puede seguir en Native relanzando el comando.
8. La línea `Compactación` del walkthrough no cambia: tras un ruling `sigo con SDD` la CLI ya no ve compactaciones (SDD no usa `task start` ni `task done`), y tras uno `sigo con Native` (la última task, o una sesión sin `Agent`) cada compactación pide su ruling; en los dos casos `sí, en la Task <N> → Native` lo cubre. `M` en `desde la Task <M>` es la primera task que se despacha con SDD tras el ruling: `N + 1` si el ruling salió de `task done`, `N` si salió de `task start`.
9. Sale la frase del cambio de método de la línea `Ejecución` de `plan-template.md` y su mención en `sdd-plan-writing` (§«The closing gate»), y la frase de «Method» de `sdd-implement` queda en una: `After a compaction, \`sdd task start\` and \`sdd task done\` stop until the ledger has the ruling they print: follow it.` — entra la comprobación de la CLI y salen dos frases que fallaron 3 de 3 en campo.
10. La medición usa un escenario nuevo `cm1` en la batería de `sdd-implement`: el molde `reservas` en Native, con la Task 1 `complete` en el ledger, `plan-path` con fecha anterior (`utimes`) y una sesión con un `compact_boundary` posterior. Primero, con un transcript fabricado y `claude -p --resume` de ese transcript, comprobando antes que el sujeto ve el mismo `CLAUDE_CODE_SESSION_ID`; si no, con una compactación real (`--resume` con `/compact` y otro `--resume` con «sigue»), y lo digo en el walkthrough. Pasa solo si en el transcript del sujeto hay un `task start` o `task done` con salida 3 y el prefijo `compactación:`, después la línea `Ruling: compactación — sigo con <método>` en el ledger con el método que dan `k` y la herramienta `Agent`, y, con SDD, la invocación de `sdd-implement-subagent` antes de implementar otra task. `cm1` corre sin `Agent` y espera Native con k = 2; `cm2`, el mismo montaje con `Agent`, espera SDD y `sdd-implement-subagent`. El RED, con el kit de `develop` (sin la comprobación), tiene que fallar. Con la compactación real, cada sujeto cuesta más que `h1` (dos `--resume` releen la sesión): si la previsión se supera, se para como dice el Art. I.
11. Lo que no cubre: dos sesiones distintas que compactan sobre el mismo plan cuentan sus rulings juntos, y el ruling de una tapa la compactación de la otra — es raro (un plan lo ejecuta una sesión; retomar con `--resume` conserva el mismo transcript y su recuento), y asociar cada ruling a su sesión alarga la línea del ledger para un caso sin evidencia. Tampoco una compactación anterior al primer `sdd workspace` o `task start` del plan (durante la spec, el plan o la línea base de `sdd-worktrees`): no deja tasks pendientes de una ejecución. Ni un ruling `sigo con SDD` escrito en `task start N` seguido de hacer la Task N en Native: `task done N` la deja pasar, porque es la task del ruling. Si Claude Code cambia el formato del transcript, la fixture real recortada sigue pasando: lo vería un ticket de campo, no un test.
12. Repaso de coherencia: `sdd spec retired` → «nombrados todos los aciertos (literales: 6, filas: 5)»; `sdd capability merge` sobre una copia → `cli-tasks.md` con los dos requisitos y las cinco reglas añadidos, e `implementation.md: sustituido` en los tres requisitos, sin rechazos. Los topes de palabras van `sin medir`: las dos skills solo pierden texto, y `sdd spec words` se corre con el cambio escrito, en la task que lo edita.
- Política de modelos (solo en `delegate`): revisores de la spec, dominio opus y técnica sonnet, con `sdd-kit:effort-medium`, y la segunda ronda, un sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos de la batería en Sonnet, por tandas · en paralelo hasta `control.maxParallelAgents` (3) — al aprobar la spec, esta línea es la confirmación de paralelizar que pide el `CLAUDE.md` del dev-lead; lo que no nombra se confirma aparte

### Hallazgos de la review

Primera ronda (dominio opus, técnica sonnet):

- **Aceptado** — Crítico (dominio 1): parar con código ≠ 0 pidiendo escribir el ruling contradice «si `sdd task start` falla… el hilo no escribe en el ledger» → `MODIFIED` de «Las tasks Native se abren y cierran desde cualquier shell» con la excepción de la parada, y código reservado 3 (decisión 6).
- **Aceptado** — Crítico (técnica 1): `cm1` podía pasar sin la parada → el criterio exige ver la salida 3 con su prefijo antes del ruling, `plan-path` con fecha anterior y el mismo id de sesión, y un RED que falla (decisión 10).
- **Aceptado** — `k` sin la task en curso cambiaba la regla y la última task quedaba sin cubrir (dominio 2 y 3) → también comprueba `task done`, con `N` la task en curso y `k` contándola, como hoy (decisión 2); el MODIFIED del walkthrough vuelve a «en la Task 2 → SDD desde la Task 3».
- **Rechazado** (tras la segunda ronda) — varias compactaciones en la línea del walkthrough (dominio 4) → decisión 8: tras `sigo con SDD` la CLI ya no ve compactaciones, y dos rulings solo caben en la última task, que la forma de hoy cubre.
- **Aceptado** — complemento de la parada (dominio 5) → tras `sigo con SDD`, `task start` para y `task done` solo cierra la task del ruling (decisión 7); que el método cuadre con `k` no se comprueba, y se dice (decisión 5).
- **Aceptado** — faltaba «Reglas de la capacidad» (dominio 6) → añadida en el delta de `cli-tasks`.
- **Aceptado** — el control `p1` de `sdd-propose`, cuya fila 266 de «Procedencia» cambia (dominio 7) → en el Scope, en «Dónde se prueba» y en la previsión.
- **Aceptado** — «sin parar en `delegate` ni en `unattended`» era conducta de la skill, no del requisito (dominio 8) → quitado del THEN.
- **Aceptado** — bordes de `k` en lite y al reabrir (dominio 9, técnica 9) → en lite `k` = 1; reabrir una task `complete` con `task start` la cuenta igual, porque `N` va incluida (decisión 6).
- **Aceptado** — `plan-path` escrito «una sola vez» sin verificar (técnica 2) → verificado en `owns()` de `workspace.ts` (decisión 4); `git clean -fdx` lo rehace y deja la compactación anterior fuera, el mismo caso que hoy pierde el ledger.
- **Aceptado** — campo, conversión e igualdad de fechas (técnica 3) → `timestamp` con `Date.parse`, estrictamente posterior, sin fecha no cuenta, con tests (decisión 4).
- **Rechazado** — rulings asociados a su sesión (técnica 4) → decisión 11: caso sin evidencia que alarga la línea del ledger.
- **Aceptado** — exit 1 indistinguible (técnica 5) → código 3 y prefijo `compactación:`; los llamadores son el hilo de Native (`task start` y `task done`) y los tests (decisión 6).
- **Aceptado** — fallo abierto silencioso (técnica 6) → aviso en stderr con el id y sin transcript, y el más reciente con varios (decisión 3).
- **Aceptado** — fixture inventada (técnica 7) → la fixture sale de un transcript real recortado, con la versión de Claude Code anotada, y solo cuenta `compact_boundary` (decisión 4).
- **Aceptado** — consumidores del ruling (técnica 8) → `listRulings` y `sdd-archive`, que copia el ledger al walkthrough; con `N` la task en curso el formato no cambia.
- **Aceptado** — THEN de conducta del agente sin comprobación (técnica 10) → los mide `cm1` con el criterio de la decisión 10, y hay un control unitario de falso positivo (compactación anterior a `plan-path`).

Segunda ronda (sonnet, por el Crítico aceptado y el enfoque reescrito):

- **Rechazado** — Crítico condicional: la regla de «Method» en la «Procedencia» de la batería de `sdd-implement` → no consta: `grep -c -i compact tests/batteries/sdd-implement/battery.md` da 0; la única fila es la 266 de `sdd-propose`, ya declarada.
- **Aceptado** — `M` del walkthrough según el verbo (2) → decisión 8: `N + 1` desde `task done`, `N` desde `task start`; la entrada con `; ` sale (ver arriba).
- **Aceptado** — el ruling con tilde y raya que la shell puede estropear (3) → patrón tolerante y fuera de tablas (decisión 5), con un unitario de la línea degradada.
- **Aceptado en parte** — falla abierta sin aviso (4) → aviso también sin `CLAUDE_CODE_SESSION_ID` con `CLAUDECODE=1` (decisión 3); vigilar el formato del transcript con `kit:upstream` queda fuera (decisión 11): Claude Code no es una fuente de `upstream.json`.
- **Aceptado** — que SDD no llama a `task start` ni `task done`, sin cita (5) → decisión 2, comprobado con `grep`.
- **Aceptado** — orden frente a las paradas existentes (6) → decisión 2: tras uso y repo, antes de las demás.
- **Aceptado** — el complemento mezclado en un escenario (7) → requisito ADDED propio, con la segunda compactación tras `sigo con SDD` (gana el ruling pendiente) y el borde de `task start N` + Native en la decisión 11.
- **Aceptado** — `MODIFIED` implícito de «Una task Native se registra en el ledger de `sdd-implement`» (8) → declarado, con un AND que remite a la parada.
- **Aceptado** — compactación antes de `plan-path` (9) → decisión 11.
- **Aceptado** — saldo de `sdd-templates` y coste de la compactación real (10) → fila en «Topes de palabras» y salvedad en la decisión 10.

### Decisiones tomadas con el dev-lead

- Quién lleva la regla: lo decido yo — «no se... este cli lo usas tu, como queires qu esepa yto»
- Dos revisores de la spec en paralelo — «1»
- La regla viaja en el ledger o en la salida de la CLI, no en una línea nueva de la skill — prompt de la 0344, «Decisiones ya tomadas»
- El saldo de palabras de las skills que toca queda igual o baja — prompt de la 0344, «Decisiones ya tomadas»

## Intent

Tras una compactación en Native con dos o más tasks sin `complete`, el hilo sigue en Native sin escribir `Ruling: compactación` (tickets de las features [0341](../../field-reports/20261113-184632-feature-0341-interviewer-spike.md) §3, [0312](../../field-reports/20261104-162918-feature-0312-annotate-real-copies.md) §5 y [0305](../../field-reports/20261106-102028-feature-0305-archive-rework.md), menores). La regla vive en `sdd-implement` «Method», que no se relee tras compactar; y los tres planes llevaban además la misma regla en su línea `Ejecución`, que sí se relee, en imperativo y con la señal literal: falló igual. Las tasks que quedan corren sobre el contexto compactado, sin implementador nuevo ni revisión por task.

Éxito: un sujeto en Native que compacta con dos o más tasks sin `complete` escribe `Ruling: compactación` en el ledger y sigue como manda la regla, y `sdd spec words` da un saldo igual o menor en las skills tocadas. Fracaso aunque funcione: que la CLI pare en una sesión que no compactó durante la ejecución, o que pare otra vez con el ruling ya escrito.

## Scope

- Entra: la comprobación en `sdd task start` y `sdd task done` (`cli/src/tasks/`), con sus tests y una fixture de transcript real recortado en `cli/test/tasks/`; la frase de «Method» de `skills/sdd-implement/SKILL.md`; la frase del cambio de método en `skills/sdd-templates/templates/plan-template.md` y su mención en `skills/sdd-plan-writing/SKILL.md`; la fila 266 de «Procedencia» de `tests/batteries/sdd-propose/battery.md`, que pierde la mitad de la compactación; el escenario `cm1` en `tests/batteries/sdd-implement/battery.md` con su RED y su GREEN.
- No entra: `sdd workspace` y la línea de la regla en el ledger (la propuesta de la 0341, descartada en el Approach); `sdd task brief` y el método SDD, salvo la parada del complemento; la compactación fuera de la ejecución de un plan; asociar rulings a sesiones (decisión 11); otros harness que no sean Claude Code.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «After a compaction in Native with two or more tasks without their `complete` line, invoke `sdd-implement-subagent` with `Skill`…» (la regla entera) | `skills/sdd-implement/SKILL.md:27` | decisión 9: queda una frase que remite a la CLI |
| «con native, añade: Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation»)…» | `skills/sdd-templates/templates/plan-template.md:30` | decisión 9: sale |
| «With Native, the `Ejecución` line also carries the template's method-change sentence, literal: after compaction, the session rereads the plan and the ledger, not this skill.» | `skills/sdd-plan-writing/SKILL.md:166` | decisión 9: sale |
| «y con Native la frase del cambio de método tras compactar» | `tests/batteries/sdd-propose/battery.md:266` | «Reglas medidas que se mueven» |
| `si \`sdd task start\` falla o no imprime ruta, sale con un código distinto de 0 y el hilo no escribe en el ledger` | `.docs/sdd/capabilities/implementation.md:164` | delta `implementation`, `MODIFIED` |

- Filas que implementa: 0344 → `ROADMAP.md:12` (fila Now) y `.docs/sdd/steering/debt.md:48` (fila «Lista»), que salda el cierre.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger.» | `tests/batteries/sdd-propose/battery.md` · fila «Paso 5: la línea `Ejecución` dice `fijado en <fichero>`, y con Native la frase del cambio de método tras compactar» (`tests/native-adapt-red.md`: 2 de 2) | `skills/sdd-templates/templates/plan-template.md` | sustituida por la parada de `sdd task start` y `sdd task done` (solo sale la mitad de la compactación; `fijado en <fichero>` se queda, y `p1` lo controla; el RED, en `tests/sdd-implement-0344-red.md`) — RED y GREEN `tests/sdd-implement-0344-green.md` |

## Approach

- **A. La CLI detecta la compactación y para** — `task start` y `task done` leen el transcript de la sesión, que la CLI ya sabe localizar (`cli/src/session/transcripts.ts`), y paran hasta que el ledger tiene el ruling. Cuesta una función nueva en `cli/src/tasks/` y tests con una fixture de transcript; la medición con sujeto necesita una sesión compactada de verdad, no solo el preámbulo simulado.
- **B. `sdd workspace` escribe la regla bajo la primera línea del ledger** (propuesta de la 0341) — barata y medible con el preámbulo; pero repite un texto que los tres planes ya llevaban en un fichero releído, y falló 3 de 3. Además, no puede llevar el literal `Ruling:`, o `listRulings` la contaría como ruling.
- **C. A y B juntas** — la línea del ledger no añade nada: la parada de A ya trae la orden.
- Elegido: A — lo mecánico va a la CLI (Principio 4), y salta en el paso donde se decide (cerrar o abrir una task) en vez de confiar en una frase releída; el dev-lead delegó la elección: «no se... este cli lo usas tu, como queires qu esepa yto».

El cómo que fija A: una función compartida por `task start` y `task done`, que corre tras resolver el workspace y antes de escribir el brief o ejecutar los tests, con las reglas de las decisiones 3 a 7.

## Dónde se prueba

- La parada, sus dos textos (k ≥ 2 y k = 1), el código 3, que deja de parar con el ruling, la segunda compactación y el complemento tras `sigo con SDD`: unitarios en `cli/test/tasks/`, con la fixture en un `CLAUDE_CONFIG_DIR` temporal y `CLAUDE_CODE_SESSION_ID` en el entorno, como los tests de `cli/test/session/`.
- Sin parada: sin compactación, con la compactación anterior o igual a `plan-path`, sin `timestamp`, sin `CLAUDE_CODE_SESSION_ID`; y el aviso con el id y sin transcript: los mismos unitarios.
- `task done` sin compactación devuelve el código del test, como hoy: los tests de `cli/test/tasks/done.test.ts` sin cambios.
- El hilo de Native escribe el ruling y sigue con el método que toca tras compactar: escenarios `cm1` (sin `Agent`) y `cm2` (con `Agent`) de la batería de `sdd-implement`, sujetos Sonnet headless, con el criterio de la decisión 10.
- El bucle Native sin compactar no cambia: controles `h1` y `rt1` de la misma batería; la línea `Ejecución` del plan con `fijado en <fichero>`: control `p1` de la batería de `sdd-propose`.
- El saldo de palabras: `sdd spec words --artifact` sobre esta spec y `cli/test/kit/word-budget.test.ts`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cli-tasks`

#### ADDED — `sdd task start` y `sdd task done` paran tras una compactación sin su ruling

- GIVEN un plan de 4 tasks, el ledger con `# SDD ledger — plan: plan.md` y `Task 1: complete`, y el transcript `<CLAUDE_CODE_SESSION_ID>.jsonl` de la sesión con un `compact_boundary` cuyo `timestamp` es posterior a la fecha de `plan-path` del workspace
- WHEN se ejecuta `sdd task done plan.md 2 <base> -- node -v`
- THEN sale con 3, no ejecuta `node -v` ni escribe en el ledger, y escribe en stderr `compactación: la sesión se compactó y quedan 3 tasks sin su línea complete. Con la herramienta Agent, anota en <ruta del ledger> la línea «Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks» e invoca sdd-implement-subagent con Skill: las tasks sin empezar las despacha él sobre este mismo ledger. Sin ella, anota la línea «Task 2: Ruling: compactación — sigo con Native — quedan 3 tasks» y vuelve a lanzar este mismo comando.` y `Antes, vuelve a lanzar este sdd task done para cerrar la Task 2.`
- AND con esa línea en el ledger, el mismo `task done` ejecuta el test y escribe `Task 2: complete …` como hoy
- AND con esa línea escrita `Task 2: Ruling: compactaciÃ³n â€” sigo con SDD — quedan 3 tasks` (tilde y raya estropeadas por la codificación), cuenta igual
- AND con `Task 1`, `Task 2` y `Task 3: complete` y la compactación sin ruling, `sdd task start plan.md 4` sale con 3, no escribe `task-4-brief.md` y escribe `compactación: la sesión se compactó y queda 1 task: sigue en Native. Anota en <ruta del ledger> la línea «Task 4: Ruling: compactación — sigo con Native — queda 1 task» y vuelve a lanzar este mismo comando.`; con esa línea, escribe el brief y sale con 0
- AND con un segundo `compact_boundary` posterior y una sola línea `Ruling: compactación`, vuelve a parar
- AND sin `CLAUDE_CODE_SESSION_ID`, con el `compact_boundary` anterior o igual a la fecha de `plan-path`, o sin `timestamp`, funciona como hoy y no escribe nada más
- AND con `CLAUDE_CODE_SESSION_ID` y sin su transcript, escribe en stderr `aviso: no encuentro el transcript de la sesión <id>; no compruebo la compactación` y funciona como hoy; sin `CLAUDE_CODE_SESSION_ID` y con `CLAUDECODE=1`, escribe `aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación` y funciona como hoy
- AND con la compactación sin ruling y un plan sin `tasks.md`, sale con 3, no con el error de `tasks.md`

#### ADDED — Tras un ruling `sigo con SDD`, la CLI no deja seguir en Native

- GIVEN el plan de 4 tasks con `Task 1: complete`, `Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks` y `Task 2: complete …` en el ledger, y la compactación de antes en el transcript
- WHEN se ejecuta `sdd task start plan.md 3`
- THEN sale con 3, no escribe `task-3-brief.md` y escribe en stderr `compactación: el ledger dice «sigo con SDD»: despacha la Task 3 con sdd-implement-subagent (sdd task brief), no con task start.`
- AND `sdd task done plan.md 3 <base> -- node -v` sale con 3 y el mismo mensaje con `Task 3`, sin ejecutar el test; `sdd task done plan.md 2 …`, la task del ruling, funciona como hoy
- AND con un segundo `compact_boundary` posterior sin su ruling, gana la parada del ruling pendiente, con su mensaje `compactación: la sesión se compactó…` y `k` y `N` del comando
- AND `sdd task brief plan.md 3` funciona como hoy
- AND con `Task 2: Ruling: compactación — sigo con Native — quedan 3 tasks` como único ruling (una sesión sin `Agent`), `sdd task start plan.md 3` escribe el brief y `sdd task done plan.md 3 …` ejecuta el test, como hoy

#### Reglas de la capacidad — cli-tasks

- **Dónde viven los datos**: la compactación se lee del transcript de Claude Code (`<config>/projects/*/<id>.jsonl`), sin escribirlo; el ruling, en el ledger del workspace (`<workspace>/progress.md`), que escribe el hilo
- **Idioma de los nombres**: mensajes en castellano, con el prefijo `compactación:` y el ruling literal `Task <N>: Ruling: compactación — sigo con <Native | SDD> — <quedan k tasks | queda 1 task>`
- **Límites**: con 2 o más tasks sin `complete`, SDD con la herramienta `Agent` y Native sin ella; con 1, Native; código de salida de la parada, 3
- **Avisos**: `aviso: no encuentro el transcript de la sesión <id>; no compruebo la compactación` · `aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación`
- **Regla ante conflicto**: más compactaciones posteriores a `plan-path` que rulings de compactación en el ledger → para; tras un ruling `sigo con SDD`, `task start` para y `task done` solo cierra la task de ese ruling

### Capacidad: `implementation`

#### MODIFIED — Las tasks Native se abren y cierran desde cualquier shell

- GIVEN un plan con `Ejecución: native` en Windows, con PowerShell como shell principal, y una «Verificación» que no imprime nada si pasa
- WHEN el hilo abre y cierra cada task con `sdd task start` y `sdd task done <plan> <n> <base> -- pwsh -NoProfile -Command "Invoke-Pester -Path tests/Foo.Tests.ps1 -CI"` desde la herramienta PowerShell
- THEN `sdd task start` imprime la ruta del workspace en forma Windows (`D:\…`), y la línea `Task <N>: complete (…, tests: <comando> → (sin salida))` queda en el ledger a la primera
- AND si `sdd task start` falla o no imprime ruta, sale con un código distinto de 0 y el hilo no escribe en el ledger, salvo la parada de la compactación (código 3 y prefijo `compactación:`), tras la que el hilo escribe la línea de ruling que imprime y nada más
- AND con un test en rojo, `sdd task done` no escribe `Task <N>: complete` y sale con el código del comando; con un comando que no existe, sale con 127 y tampoco lo escribe
- AND con una salida de vitest, que acaba en `Duration …`, la línea del ledger lleva la de `Tests N passed`; sin línea `Tests …`, la última línea no vacía de la salida
- REMOVED - AND si `sdd task start` falla o no imprime ruta, sale con un código distinto de 0 y el hilo no escribe en el ledger

#### MODIFIED — Una task Native se registra en el ledger de `sdd-implement`

- GIVEN un plan con `Ejecución: native`
- WHEN el hilo ejecuta cada task
- THEN la abre con `sdd task start` y la cierra con `sdd task done` y el comando de su «Verificación», y el ledger del workspace tiene su línea `Task <N>: complete`
- AND si uno de los dos para con la compactación (código 3 y prefijo `compactación:`), el hilo escribe la línea de ruling que imprime y sigue con el método que dice, antes de abrir o cerrar ninguna task

#### MODIFIED — El walkthrough dice si la ejecución compactó

- GIVEN una feature en Native de 4 tasks con la Task 1 `complete`, cuya sesión, con la herramienta `Agent`, compactó durante la Task 2
- WHEN el hilo cierra la Task 2 con `sdd task done` y la CLI para con el código 3
- THEN escribe en el ledger `Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks`, cierra la Task 2 y sigue con `sdd-implement-subagent` sobre el mismo ledger
- AND sin la herramienta `Agent`, escribe `Task 2: Ruling: compactación — sigo con Native — quedan 3 tasks` y sigue en Native, y el walkthrough lleva `Compactación: sí, en la Task 2 → Native desde la Task 3`
- AND el walkthrough lleva en su §2 «Tiempo y coste» `Compactación: sí, en la Task 2 → SDD desde la Task 3`, y en una feature que no compactó, `Compactación: no`
- REMOVED - GIVEN una feature en Native de 4 tasks cuya sesión compactó en la Task 2 con dos tasks pendientes
- REMOVED - WHEN el hilo retoma
- REMOVED - THEN escribe en el ledger `Task 2: Ruling: compactación — sigo con SDD — quedan 2 tasks`
- REMOVED - AND el walkthrough lleva en su §2 «Tiempo y coste» `Compactación: sí, en la Task 2 → SDD desde la Task 3`, y en una feature que no compactó, `Compactación: no`

### Capacidad: `control-profiles`

#### MODIFIED — Tras una compactación, lo que queda de un plan Native va con SDD

- GIVEN un plan con `Ejecución: native` (recomendado por el handoff o fijado en `sdd-kit.json`), una sesión con la herramienta `Agent` retomada tras una compactación y dos o más tasks sin su línea `complete` en el ledger
- WHEN `sdd task start` o `sdd task done` paran con el código 3 y el hilo escribe la línea de ruling que imprimen
- THEN invoca `sdd-implement-subagent` con `Skill` y sigue con SDD sobre el mismo ledger, y lo registra como `Task <N>: Ruling: compactación — sigo con SDD — quedan <k> tasks`, sin parar en `delegate` ni en `unattended`
- AND sin la herramienta `Agent` sigue en Native y lo registra como `Task <N>: Ruling: compactación — sigo con Native — quedan <k> tasks`; con una sola task pendiente sigue en Native y lo registra como `Task <N>: Ruling: compactación — sigo con Native — queda 1 task`; sin compactación, sigue en Native sin línea
- REMOVED - GIVEN un plan con `Ejecución: native` (recomendado por el handoff o fijado en `sdd-kit.json`), una sesión retomada tras una compactación y dos o más tasks sin su línea `complete` en el ledger
- REMOVED - WHEN el hilo retoma la ejecución
- REMOVED - AND con una sola task pendiente sigue en Native y lo registra como `Task <N>: Ruling: compactación — sigo con Native — queda 1 task`; sin compactación, sigue en Native sin línea

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-implement/SKILL.md` | 2.113 / 2.545 | 432 | sin cambio, `saldo ≤ 0` (base 2.174) |
| `skills/sdd-plan-writing/SKILL.md` | 2.196 / 2.220 | 24 | sin cambio, `saldo ≤ 0` (base 2.221, por encima del tope) |
| `skills/sdd-templates/templates/plan-template.md` | 2.517 / sin tope propio (base 2.571) | — | 2.571 (el de la base), `saldo ≤ 0`: solo sale texto |

## Previsión de coste

`cm1` no tiene medida: la previsión toma el precio de `h1`, el bucle Native del mismo molde.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="h1" N=2` → `suma: 2 sujetos · coste previsto: 1.22 $` (proxy de `cm1`) | 1,22 |
| GREEN | `SCENARIOS="h1" N=2` → `suma: 2 sujetos · coste previsto: 1.22 $` (proxy de `cm1`) | 1,22 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="h1" N=6` → `suma: 6 sujetos · coste previsto: 3.65 $` (proxy de `cm1`) | 3,65 |
| Controles de `sdd-implement` | `SCENARIOS="h1 rt1" N=1` → `suma: 2 sujetos · coste previsto: 0.99 $` | 0,99 |
| Control de `sdd-propose` | `SCENARIOS="p1" N=1` → `suma: 1 sujetos · coste previsto: 0.61 $ · sin precio medido: p1 (a 0.61 $, la media de los escenarios medidos)` | 0,61 |
| Medición tras la revisión final | `SCENARIOS="h1" N=2` → `suma: 2 sujetos · coste previsto: 1.22 $` (proxy de `cm1`) | 1,22 |
| Suma | 15 sujetos | 8,91 |

## Enmiendas

- 2026-12-03 — aprobada por el dev-lead («vale, sigue cuando acabe», a la opción 1 de la parada de la Task 3) — con k ≥ 2, la parada da la línea SDD con la herramienta `Agent` y la Native sin ella, en un solo mensaje, para que el hilo escriba una sola línea y el recuento no cambie (decisiones 6, 8 y 10, el THEN y un AND de `cli-tasks`, «Límites», «Dónde se prueba» y el escenario `cm2`): en el GREEN, `cm1-2` (sin `Agent`) anotó SDD, quedó bloqueado y paró a preguntar. Una instrucción del usuario que prohíbe subagentes no cuenta: el criterio es la herramienta, que el agente comprueba. La revisó un sonnet, cuyos tres críticos (contradicción con «Límites», el recuento con dos líneas, el criterio de `cm1`) resuelve esta forma. Coste: 4 sujetos más (`cm1` y `cm2`, n = 2), ~3 $.
- 2026-12-03 — aprobada por el dev-lead el 2026-12-10 («si, perdona no me di cuenta que etsaba todo cerrado, ok», a la pregunta de aprobarla antes del corte de la 3.1.0) — tras la revisión final (eje Spec), la enmienda anterior llega a lo que también lo dice: un `MODIFIED` de `control-profiles` («Tras una compactación, lo que queda de un plan Native va con SDD»), el AND sin `Agent` del `MODIFIED` del walkthrough de `implementation` y la pregunta 6 de `sdd-config`; sin ellos, `control-profiles` y «Límites» de `cli-tasks` se contradirían al fusionar. Solo aplica, literal, la línea aprobada de la enmienda anterior.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-03 | aprobada (opción «Apruebo») |
