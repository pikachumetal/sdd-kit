---
id: 20261215-153423-feature-0438-validation-gate-and-diff-reviewers
feature: 0438
title: La validación vuelve al hilo — una gate en segundo plano, revisores del diff, sin claude -p
mode: full
status: approved
created: 2026-12-15
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-15
---

# Spec — La validación vuelve al hilo: una gate en segundo plano, revisores del diff, sin `claude -p`

🦆 Hoy, al cerrar una feature, `sdd-validate` abre una sesión aparte de Claude (`claude -p`) que rehace la gate, el guion y la revisión desde cero: un cierre tarda ~65 min y ~25 $ de más sobre el hilo, aunque la gate dure 10 min. Con este cambio la validación vuelve al propio hilo: la gate corre una vez en segundo plano y, mientras corre, el hilo despacha los revisores (que leen solo el diff de la rama) y recorre el guion una vez. El cierre de una feature pasa de ~2 horas a la gate más unos minutos.

Validación: dev-lead (en campo) — el criterio «hecho» es el `timing.json` de una validación real, que solo se mide cerrando una feature de verdad; con `validation.mode: field` no hay parada, lo confirma el uso en los proyectos.

## Capacidades

- Nuevas: ninguna.
- Modificadas: `validation` — la revisión final y la gate corren en el hilo, no en una sesión `claude -p`; `verification` — la revisión final se despacha desde el hilo en segundo plano, en paralelo con la gate, sin la variante «sesión de revisión»; `cli` — se retira el verbo `review session` de la lista de «La CLI se ejecuta con Node…», el ejemplo que lo usaba pasa a otro verbo, y las «Reglas de la capacidad» pierden sus datos/límites/avisos/regla de conflicto; `closing-merge` — se retira la guarda «`sdd merge` no fusiona desde la sesión de revisión».
- Retiradas: ninguna capacidad entera (se retiran requisitos sueltos, en el delta).

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: `MODIFIED`/`REMOVED` (13 operaciones del delta) · cuatro capacidades (`validation`, `verification`, `cli`, `closing-merge`) · tamaño: ~400 líneas en ~15 ficheros (borrado de la CLI de la sesión, 3 skills, 2 baterías, delta)
- Dominio (opus): si el revert conserva la conducta medida —que el `MODIFIED` de «La revisión se cierra una vez» y el `ADDED` «en paralelo con el gate» no pierden la pasada de fix única ni la re-revisión única, y que «Reglas medidas que se mueven» cubre cada regla que de verdad se mueve (Art. IX, Art. I) (señal: `MODIFIED`/`REMOVED` en cuatro capacidades)
- Técnica (sonnet): si el borrado de `cli/src/review/` deja algún llamador vivo (el registro en `cli/src/cli/verbs.ts`, la guarda `REVIEW_SESSION_ENV` del merge, los ejemplos de `docs-claims`) y si los topes de palabras y la previsión de coste cuadran (señal: borrado de CLI + tests)
- Mínimo razonable: solo técnica — deja sin mirar si el delta pierde una regla medida de la revisión (la completitud de «Reglas medidas que se mueven»), que es justo lo que un revert rompe en silencio
- Delta probado en copia: `sdd capability merge` aplica las 13 operaciones sin rechazo — `validation` (2 sustituidos, 1 quitado), `verification` (4 sustituidos, 1 quitado, 1 añadido), `cli` (2 sustituidos, 1 quitado), `closing-merge` (1 quitado).
- **El despacho en paralelo (ejes mientras corre la gate) cambia el orden que medía `vf1`** (gate→guion→revisión, secuencial, feature 0362): no es solo un revert, es un comportamiento nuevo que pidió el dev-lead en el enunciado. Por eso `vf1` se reescribe al orden nuevo, no se usa como control. Si prefieres el revert fiel (revisión en el hilo pero tras la gate verde, sin cambiar `vf1`), dilo: cuesta menos pero la fase `revision` ≈ gate + guion + revisión.
- Contrapartida del paralelismo: si el gate o el guion salen rojos con los ejes (`opus` + `sonnet`) ya despachados sobre `a1b2c3d`, esas revisiones se tiran y las cubre la re-revisión única. Lo acepto: el caso común es verde, y una revisión desaprovechada (~1-2 $) cuesta menos que serializar el cierre siempre.
- Los borradores de cierre (`walkthrough.md` sin tiempo, delta fusionado, entrada de changelog) pasan a escribirse **en el hilo** mientras los ejes revisan; antes los hacía la sesión o `sdd-archive`.
- Borro también el limpiado de `SDD_REVIEW_SESSION` en `cli/test/temp-setup.ts` y el `fake-claude.mjs` de la sesión; `cli/test/review/` entero se va.
- `CHANGELOG.md` lleva una entrada por retirar el verbo `review session`, publicado en la 3.2.0 (cambio visible para quien lo invocara a mano; no es API pública, solo lo llamaban las skills del kit, que se actualizan aquí).
- La gate corre **en segundo plano** (`watch command --`) y, mientras corre, el hilo despacha los revisores y recorre el guion; la revisión final ya no espera a que la gate esté en verde, porque revisores (diff) y gate (tests) son concerns independientes y un rojo de la gate vuelve a `sdd-implement` igual, con la re-revisión cubriendo el fix — es lo que hacen `requesting-code-review` y `verification-before-completion` de superpowers.
- Mantengo **sin tocar** la política de gate-tras-rojo de `sdd-verify` «Running a gate» item 3 (solo los rojos si el fix toca únicamente `.docs/`/`*.md`; si no, los rojos + los que no corrieron + suites + gate `--base <sha>`) y las mejoras de la 0404/0419 ajenas a la sesión (el rojo de la gate en fichero que la rama no toca va por «A red suite»; vr1, vr2). No son la regresión.
- El merge de `sdd-archive` **ya** reutiliza la pasada de la gate con `--verified-at` y repite solo si la base trajo código (`merge-recipe.md`, «Integrated base»; `closing-suite.md`, «After the sync merge»): lo verifico, no lo reescribo. Compruebo que el sha de la gate corrida en segundo plano se registra para ese `--verified-at`.
- Borro entero `sdd review session` de la CLI (`cli/src/review/session.ts`, `brief.ts`, `env.ts`, el verbo de `verbs.ts` y su registro en `cli/src/cli/verbs.ts`), su guarda en `cli/src/merge/verbs.ts` (`REVIEW_SESSION_ENV`) y sus tests, sin dejar código muerto ni clave de config.
- Política de modelos (delegate): revisores de la spec según `sdd-spec-review` (propongo uno, sonnet si el Scope lo permite) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan (no la prevé: solo toca skills, CLI y tests) · tandas de sujetos de las baterías `sdd-validate` y `sdd-verify`, por tandas · en paralelo hasta `control.maxParallelAgents` (3) — al aprobar la spec, esta línea es la confirmación de paralelizar.

### Decisiones tomadas con el dev-lead

- Sin `claude -p` en la validación; una gate, revisores del diff desde el hilo en paralelo con ella, guion una vez, re-revisión solo del fix, merge con `--verified-at` — «si» a esta propuesta (2026-12-15); «esto es BLOQUEANTE es una regresion inaceptable hay que arreglarlo ya y BIEN».
- B — borrar `sdd review session` entero, sin clave opt-in — «1, no veo quien querra triplicar el coste de un cierre es una regresion sin sentido» (2026-12-15).
- C — no se toca la gate de línea base de `sdd-worktrees` ni se abre fila: viene de superpowers — «si esta en superpowers no lo toques» (2026-12-15). Su observación «no lo noto o no se hace» va a un ticket de campo al cerrar, no a esta spec.
- Aprobación de la spec en el gate: «1» (Apruebo, sin parada antes de la Task 1), 2026-12-15, tras las dos rondas de review.

## Intent

Desde la 3.1.0 (feature 0404) y en la 3.2.0, `sdd-validate` abre en el cierre una sesión `claude -p` (`sdd review session`) que rehace la gate, el guion y la revisión final desde cero. Mide ~25 $ y ~65 min de mediana además del hilo, porque reescribe en caché (8 $/M en Opus 5.5) el contexto que el hilo ya lee a 0,2 $/M; la premisa de la 0398 (R1) no contó esa reescritura. El dev-lead lo marca como regresión bloqueante. El éxito, con un solo criterio medido en el `timing.json` de un cierre real: la fase `revision` hasta la prueba manual del dev-lead no pasa de la gate más 10 min; y ninguna skill nombra `review session`. Con `validation.mode: field` no hay parada ni test que lo falle: ese criterio es observación en campo a través de los tickets, no una aserción de batería. Fracaso aunque funcione: que el cierre siga costando más que la propia tarea, o que el revert deje un camino sin medir que antes sí lo estaba.

## Scope

- Entra: quitar `sdd review session` de `sdd-validate` y la variante «sesión en primer plano» de `sdd-verify` y `closing-the-review.md`; que la gate corra una vez en segundo plano y el hilo despache los revisores (diff `base..head`) y recorra el guion una vez en paralelo; re-revisión solo del diff del fix; borrar el verbo `review session` de la CLI, su guarda en el merge y sus tests; editar las «Reglas de la capacidad» de `cli.md` que nombran la sesión; cambiar el ejemplo de `docs-claims` a `` `sdd watch command -- node … spec words --artifact <p>` `` (pasa) / `--artifactx` (falla) en `cli.md`, el fixture `cli/test/fixtures/docs-claims/double-dash.md` y `cli/test/docs-claims.test.ts`; una entrada en `CHANGELOG.md` por retirar el verbo; verificar que el merge reutiliza la gate con `--verified-at`.
- No entra: la gate de línea base de `sdd-worktrees` (decisión C); la política de gate-tras-rojo (se mantiene); `--verified-at` (ya existe, solo se verifica); cualquier clave de config nueva.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `review session` | `.docs/sdd/capabilities/cli.md:13` · `.docs/sdd/capabilities/cli.md:50` · `.docs/sdd/capabilities/validation.md:13` · `cli/src/review/brief.ts:12` · `cli/src/review/session.ts:223` · `cli/src/review/verbs.ts` · `cli/src/cli/verbs.ts` · `cli/test/docs-claims.test.ts:120` · `cli/test/fixtures/docs-claims/double-dash.md:1` · `cli/test/kit/review-session-brief.test.ts:7` · `cli/test/merge/usage.test.ts:28` · `cli/test/review/fake-claude.mjs:1` · `cli/test/review/session.test.ts:66` · `cli/test/temp-dir.test.ts:20` · `skills/sdd-validate/SKILL.md:15` · `skills/sdd-verify/SKILL.md:218` · `skills/sdd-verify/references/closing-the-review.md:15` · `skills/sdd-verify/references/closing-the-review.md:33` · `tests/batteries/sdd-validate/battery.md:34` · `tests/batteries/sdd-validate/battery.md:65` · `tests/batteries/sdd-validate/battery.md:66` · `ROADMAP.md` · `.docs/sdd/steering/debt.md` | delta (`validation` `MODIFIED`, `verification` `MODIFIED`, `cli` `MODIFIED` ×2) y Scope (CLI, sus tests, las skills, los escenarios `vf11`/`vf12`/`vf13`); `closing-the-review.md:33` se reescribe a «in the thread»; en `ROADMAP.md` (fila 0438) y `steering/debt.md` describe la tarea y no se toca |
| Las cuatro líneas de Reglas de la capacidad de cli.md que nombran la sesión (dónde viven los datos: 396, límites: 398, avisos: 399, regla ante conflicto: 400) — sin comillas a propósito, es contexto, no un literal que enumerar | cli.md 396, 398, 399, 400 | Scope: edición a mano de esas cuatro líneas (no las toca la fusión de capacidades); el test de verbos de docs-claims fallaría con el verbo borrado nombrado en ellas, así que su retirada es obligatoria |
| `Before step 1` | `skills/sdd-validate/SKILL.md:15` · `tests/batteries/sdd-verify/battery.md:136` | Reglas medidas que se mueven (el paso sale de `sdd-validate`); la fila de batería, Scope |
| `La revisión final corre en una sesión nueva que abre el hilo` | `.docs/sdd/capabilities/validation.md:57` | delta `validation` `REMOVED` |
| `El revisor final sale en segundo plano al acabar el gate y el guion recorrido` | `.docs/sdd/capabilities/verification.md:232` | delta `verification` `REMOVED` + `ADDED` |
| `REVIEW_SESSION_ENV` / `SDD_REVIEW_SESSION` | `cli/src/review/env.ts:1` · `cli/src/review/session.ts:161` · `cli/src/merge/verbs.ts:3` · `cli/src/merge/verbs.ts:25` · `cli/test/temp-dir.test.ts:20` · `cli/test/temp-setup.ts:36` · `cli/test/merge/usage.test.ts:42` · `cli/test/review/fake-claude.mjs:5` · `cli/test/review/session.test.ts:56` · `.docs/sdd/capabilities/validation.md:59` · `.docs/sdd/capabilities/cli.md:364` · `.docs/sdd/capabilities/closing-merge.md:224` · `tests/batteries/sdd-archive/subject.mjs:1077` · `tests/batteries/sdd-validate/battery.md:66` | Scope (se borran con el verbo; la guarda del merge, sus dos casos de test, el limpiado de `temp-setup.ts` y las dos baterías que la siembran); el delta `cli` y `closing-merge` retira sus requisitos |
| `0045-final-review-in-a-fresh-session.md` (ADR aceptada de la 0404) | `.docs/sdd/decisions/0045-final-review-in-a-fresh-session.md` | se sustituye con una ADR nueva (ver «Términos y ADR»); la 0045 queda `superseded`, no se borra ni se edita |
| `reservas-final-session` (molde de `vf11`) | `tests/batteries/sdd-validate/battery.md:34` · `tests/batteries/sdd-validate/battery.md:64` · `tests/batteries/sdd-validate/moldes/` · `tests/batteries/sdd-archive/subject.mjs:974` | Scope: se borra el molde con `vf11`; `vf12`/`vf13` (en `reservas-final`, que se queda) se retiran como escenarios |

- Filas que implementa: 0438 → `ROADMAP.md` (fila), `.docs/sdd/steering/debt.md`; nada más la nombra, comprobado con `git grep -n "0438" skills/ cli/`.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «open the review session, which runs steps 1–3, not you» | `tests/batteries/sdd-validate/battery.md` · `vf11` (feature 0404) | `skills/sdd-validate/SKILL.md` | sustituida por el flujo del hilo (la gate en 2º plano, el guion y la revisión final en el hilo; medido por `vf1`) — RED y GREEN `tests/sdd-validate-0438-green.md` |
| «a `Política de modelos:` line in the approved spec's ✋ that names the axes is the confirmation a user instruction asks before parallelizing» | `tests/batteries/sdd-verify/battery.md` · `mp1` (features 0185, 0404) | `skills/sdd-validate/SKILL.md` «Before step 1» | sustituida por el punto de despacho en el hilo en `skills/sdd-verify/SKILL.md` «Final review» — RED y GREEN `tests/sdd-verify-0438-green.md` |
| «in the review session in the foreground, in one message; in the thread, in the background» | `tests/batteries/sdd-verify/battery.md` · `f1` | `skills/sdd-verify/SKILL.md` «Final review» | sustituida por «desde el hilo, en segundo plano, en paralelo con la gate» — RED y GREEN `tests/sdd-verify-0438-green.md` |
| «dispatch ONE re-review, in the background with its silence watch (in the review session, in the foreground)» | `tests/batteries/sdd-verify/battery.md` · `c1` | `skills/sdd-verify/references/closing-the-review.md` | sustituida por «dispatch ONE re-review, in the background with its silence watch» (se quita la coletilla de la sesión) — RED y GREEN `tests/sdd-verify-0438-green.md` |
| «gate, guion recorrido por el agente, revisión final y validación del dev-lead, en ese orden» (secuencial) | `tests/batteries/sdd-validate/battery.md` · `vf1` (feature 0362) | `tests/batteries/sdd-validate/battery.md` | sustituida por el orden nuevo (la gate en 2º plano en paralelo con los ejes y el guion; la validación del dev-lead al final, antes de `sdd-archive`) — RED y GREEN `tests/sdd-validate-0438-green.md` |

## Approach

- Revert quirúrgico del mecanismo de la 0404 + borrado de la CLI de la sesión — cuesta tocar tres skills (texto que se quita, saldo de palabras baja), cuatro ficheros de CLI y sus tests, y re-medir `vf11`→nuevo y `mp1`. Casi todo el texto del hilo es el pre-0404, que ya leí (`git show 04f5080bb^1`).
- Descartado: dejar la sesión tras una clave `validation.reviewSession` — decisión B del dev-lead (1), mantiene rama condicional y ~300 líneas de CLI muerta.
- Descartado: reescribir un flujo del hilo nuevo — el pre-0404 ya lo hace; reescribirlo es trabajo sin motivo.
- Elegido: revert quirúrgico + borrado — lo eligió el dev-lead: «si» a la propuesta y «1» a B.

El cómo que fija: en `sdd-validate`, la gate (paso 1) arranca en segundo plano con `watch command --`; mientras corre, el hilo despacha los ejes (`sdd-verify` «Final review», desde el hilo, en segundo plano) y recorre el guion (paso 2); la revisión no espera a la gate verde. Se conservan intactas la política de gate-tras-rojo, «A red suite» y la re-revisión única del diff del fix.

## Dónde se prueba

- La validación corre en el hilo y despacha en paralelo: batería `sdd-validate`, escenario que sustituye a `vf11` sobre `reservas-final`, con aserciones **positivas** por orden de herramientas — la gate con `watch command --` antes del primer `Agent`, dos `Agent` con `run_in_background` sobre el commit de la última task, **el primer `Agent` despachado antes de leer la salida o el resultado de la gate** (lo que distingue el flujo paralelo del secuencial pre-0404), ninguna invocación de la gate en primer plano, el guion recorrido — y, como negativo extra, `/review session/` ausente.
- `vf1` se **reescribe** a ese orden (ya no es control): gate en 2º plano en paralelo con ejes y guion, y la validación del dev-lead al final, antes de `sdd-archive`.
- El despacho de los ejes desde el hilo, en paralelo con la gate: batería `sdd-verify`, `f1`; la confirmación de paralelizar en «Final review», `mp1` (su «Procedencia» de `battery.md:136` pasa de «`sdd-validate`, «Before step 1»» a «`sdd-verify`, «Final review»»). Los `AND` del `ADDED` que no se miden a bajo coste (los borradores escritos en el hilo mientras revisan los ejes) quedan como observados en el walkthrough, no como aserción de batería.
- `vf12`/`vf13` se retiran: ya no hay sesión ni respaldo que medir.
- El borrado de la CLI: `moon run cli:typecheck` y `moon run cli:test` en verde sin el verbo ni sus tests; `cli/test/merge/usage.test.ts` sin los dos casos de la sesión; `docs-claims` en verde sin `review session` en `capabilities/` ni en las skills.
- El `--verified-at` reusando la gate: ya cubierto por los tests de `cli/src/merge/`; se comprueba que siguen en verde. Que el hilo registre el sha de la gate lanzada en 2º plano (que puede diferir del de los ejes) para ese `--verified-at` se observa en el walkthrough de un cierre real, no en batería.

## Términos y ADR

- Términos resueltos: ninguno.
- ADR candidata: una que **sustituye** a `0045-final-review-in-a-fresh-session.md` (`accepted`, que eligió «Un verbo `sdd review session` que abre `claude -p`»). Las ADR son inmutables: no se edita la 0045, se sustituye con otra que registra «la revisión final vuelve al hilo; la sesión `claude -p` se retira porque reescribía en caché (8 $/M) el contexto que el hilo lee a 0,2 $/M, ~25 $ y ~65 min de más por cierre» y la decisión del dev-lead («1, no veo quien querra triplicar el coste»). Asignada `0047` (siguiente libre) en implementación: el commit atómico necesita que «`superseded by`» de la 0045 resuelva a una ADR existente (`decision check`).

## Delta de comportamiento

### Capacidad: `validation`

#### MODIFIED — `sdd-validate` valida antes de pasar al cierre

- GIVEN la 0012 en `validation.mode: manual`, con sus tres tasks acabadas y commiteadas
- WHEN `sdd-implement` acaba la Task 3 e invoca `sdd-validate`
- THEN el hilo corre el gate de cierre una vez, en segundo plano (`watch command --`); mientras corre, despacha la revisión final (los ejes, desde el hilo) y recorre el guion de pruebas entero tal como lo recorrerá el dev-lead; con los informes, presenta el mensaje de validación
- AND no invoca `sdd-archive` hasta que el dev-lead valida; con `validation.mode: field` o `Validación: agente` no para, y lo invoca cuando ha registrado su verificación, sin preguntar: en una feature o un patch en `delegate` o `unattended` con el bloque `merge` completo (la 0010 con `"merge": {"into": "develop", "noFf": true, "removeWorktree": false}` y `Validación en campo:` escrita), el cierre fusiona en `develop` sin preguntar; con el bloque incompleto pregunta, y el merge a la rama estable de un hotfix, el tag y un push sin `merge.push: true` siguen siendo de una persona
- AND con la validación diferida (`Diferir: lo pruebo en la primera exportación, a cargo del dev-lead`) o en `unattended`, registra `Validación diferida:` con su disparador y pasa a `sdd-archive`; si el dev-lead no responde, la feature queda en espera en `sdd-validate` con el smoke documentado
- AND un paso del guion que falla al recorrerlo, `cancelar Norte lun → «cancelada lun»` que, con la reserva del lunes creada, devuelve «no hay reserva lun», se arregla en una task con su test; como los ejes ya se despacharon sobre `a1b2c3d` al arrancar la validación, su diff lo cubre la re-revisión única del cierre, no una revisión de vuelta propia
- AND el kit fija ese orden y que el agente recorra el guion; con qué herramienta lo recorre lo declara el proyecto, y la skill no nombra ninguna
- AND la validación se registra en el borrador del walkthrough (en un patch, §4 de `patch.md`) con una de `Validado:`, `Validación diferida:`, `Validación en campo:` o `Validación por el agente:`
- AND un patch o un hotfix recorren el mismo orden en el hilo, sin revisión final, y un spike lo recorre como dice «Un spike valida su evidencia en `sdd-validate`»

#### MODIFIED — Un fallo de la validación vuelve a una task y la vuelta corre solo lo que toca el arreglo

- GIVEN la 0012 con el gate en verde en `a1b2c3d`, la revisión final hecha y el dev-lead que responde «el paso 3 falla: `cancelar Norte lun` dice «cancelada lun» y me quita también la del martes»
- WHEN `sdd-validate` lo devuelve a `sdd-implement` y el agente lo arregla
- THEN el arreglo es una task con su test, que falla antes y pasa después
- AND el agente vuelve a `sdd-implement` sin preguntar antes de la task, en cualquier modo de validación, en `delegate` y `unattended`
- AND corre el test nuevo y los que fallaron, el gate con `--base a1b2c3d`, los pasos del guion que toca el arreglo y, al ser posterior al cierre de la revisión, la revisión de su diff
- AND no corre el gate entero, el guion entero ni la revisión final entera
- AND si el arreglo toca un fichero de «Sin filtro», corre el gate sin filtro
- AND lo mismo con un fallo del agente al recorrer el guion; un fallo de la revisión final sigue «La revisión se cierra una vez» (una sola pasada de fix) y después corre el gate con `--base` y los pasos del guion que toca
- AND la revisión de su diff la hace un revisor `sdd-kit:effort-high` + `sonnet`, una sola vez, y un hallazgo suyo que queda abierto va a ✋ como `sin revisar: <sha>`
- AND una vuelta durante el cierre (un fallo del gate o del guion con los ejes en vuelo sobre `a1b2c3d`) no lleva revisión de vuelta propia: la cubre la re-revisión única del cierre; el sha del gate (en 2º plano) y el de los ejes (sobre `a1b2c3d`) pueden diferir, y la re-revisión cubre `a1b2c3d..HEAD`
- AND tras la vuelta la validación sigue desde el paso que falló, y no pasa a `sdd-archive` hasta que la validación queda registrada (el dev-lead en `manual`; el agente en `field` o con `Validación: agente`); un cambio que el dev-lead pide después de validar sigue «Lo cambiado tras la validación se separa de lo validado» y no repite la validación
- AND una decisión que la revisión final deja al dev-lead, o la vuelta que es el 3.er fix descubierto, el hilo la pregunta sola y antes de la validación, y para en el freno de alcance
- AND en un spike, la task de la vuelta lleva «Evidencia» en vez de test, corre el gate solo si toca un fichero fuera de su carpeta de `changes/`, y en lugar de los pasos del guion vuelve a contrastar las filas que toca

#### REMOVED — La revisión final corre en una sesión nueva que abre el hilo

- motivo: la validación vuelve al hilo; se retira la sesión `claude -p` (regresión de la 0404; dev-lead, 2026-12-15: «1, no veo quien querra triplicar el coste de un cierre»). Su conducta la cubren el `MODIFIED` de arriba y el `ADDED` de `verification`.

### Capacidad: `verification`

#### MODIFIED — La revisión final sale en ejes, en paralelo

- GIVEN un plan con `Ejecución: native`, todas sus tasks completas en el ledger, `Eje Arquitectura: no — solo texto de skills` y el commit `a1b2c3d` de su última task
- WHEN el hilo despacha la revisión final
- THEN con `sdd-parallel-agents` y en segundo plano, en un mensaje, salen dos revisores sobre `a1b2c3d`, en paralelo con el gate: el eje Spec con `sdd-kit:effort-high` + `opus` y el eje Código con `sdd-kit:effort-high` + `sonnet`, cada uno con su vigía de silencio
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
- WHEN el hilo la procesa, con cualquier método
- THEN el Important entra en una sola pasada de fix (en Native, el hilo con TDD; en SDD, un subagente con todos los hallazgos de todos los ejes), y el Minor, sin `review.minors` en `sdd-kit.json` o con `defer`, va al ledger como `Final: minor (deferred): <una línea>`
- AND con `"review": {"minors": "fix"}` en `sdd-kit.json`, el Minor entra en esa misma pasada sin preguntar, y el ledger lo apunta como `Final: fixed <hallazgo> — <test> RED→GREEN, suite <N>/<N>` (si ningún test lo reproduce, `Final: fixed <hallazgo> — suite <N>/<N>`), nunca como `minor (deferred)`
- AND justo antes de presentar la validación (con `validation.mode: field`, antes de pasar al cierre), despacha una sola re-revisión con `sdd-kit:effort-high` + `opus`, en segundo plano con su vigía de silencio, con la cabecera de `encargo-revision.md` y `re-review-prompt.md`, los hallazgos abiertos de todos los ejes y el «What to Check» de los ejes que salieron, sobre el paquete `sdd review package <plan> a1b2c3d HEAD`; apunta `Re-revisión: a1b2c3d..<head>, sdd-kit:effort-high + opus, <veredicto>`
- AND en SDD la fix wave no lleva otra re-revisión: es esta
- AND un Important que la re-revisión deja abierto en código que ya vio la revisión final, el hilo lo adjudica con `Final: Ruling:` y llega a ✋ en la presentación y en el walkthrough, sin otra pasada de fix ni otra re-revisión; uno que mete la propia pasada de fix no se adjudica («Un Important que mete la pasada de fix no se adjudica»)
- AND si desde `a1b2c3d` solo hay commits que se revisan en el hilo, no despacha re-revisión
- AND tras la pasada de fix corren el gate de cierre con `--base <sha del último verde>` y los pasos del guion que toca el arreglo, como en cualquier vuelta de la validación

#### MODIFIED — Un Critical que deja la re-revisión no se adjudica

- GIVEN un proyecto con `validation.mode: field` y una re-revisión que vuelve con 1 Critical abierto: «`cancelar` sin `--motivo` borra la reserva»
- WHEN el hilo procesa la re-revisión
- THEN no lo adjudica con un ruling: escribe el test que lo reproduce, lo ve fallar, lo arregla, corre la suite y lleva a ✋ `sin revisar: <sha> — arregla el Critical «cancelar sin --motivo borra la reserva»`
- AND no despacha otra re-revisión
- AND si arreglarlo cambia la spec, el hilo para como un desvío (en `unattended`, la opción más conservadora y aparca si bloquea)

#### REMOVED — El revisor final sale en segundo plano al acabar el gate y el guion recorrido

- motivo: la revisión ya no espera a que el gate y el guion estén en verde; se despacha en paralelo con el gate (ver el `ADDED` siguiente). Se retira la variante «sesión de revisión en primer plano».

#### ADDED — La revisión final se despacha desde el hilo, en paralelo con el gate

- GIVEN una feature Native con una task que cambia la UI, cuyo commit `a1b2c3d` acaba de hacerse y cuya «Verificación visual» ya se hizo
- WHEN el hilo entra en `sdd-validate` tras la última task
- THEN corre el gate de cierre en segundo plano (`watch command --`) y, mientras corre, despacha los ejes sobre `a1b2c3d` desde el hilo, en segundo plano, y recorre el guion
- AND la revisión no espera a que el gate y el guion estén en verde: un rojo del gate o del guion vuelve a `sdd-implement` igual, y la re-revisión del diff del arreglo lo cubre
- AND mientras los ejes revisan, el hilo escribe los borradores de cierre sin commitear: `walkthrough.md` sin la verificación ni el tiempo, el delta fusionado en `capabilities/` y la entrada del changelog
- AND la validación se presenta cuando el cierre de la revisión ha terminado (la pasada de fix y la re-revisión, si las hay), con lo residual en ✋, no antes
- AND en los dos métodos, Native y SDD, los ejes los despacha `sdd-verify` desde el hilo; no existe ninguna sesión `claude -p`
- AND la composición de los ejes (modelos, qué recibe cada uno, agregación, re-revisión) la fija «La revisión final sale en ejes, en paralelo» y «La revisión se cierra una vez»; este requisito solo fija el cuándo y el dónde (hilo, en segundo plano, en paralelo con el gate, sin esperar a verde)

#### MODIFIED — Un arreglo de la pasada de fix que cambia la spec es un desvío

- GIVEN `"review": {"minors": "fix"}`, Native, un THEN aprobado que fija `Norte lun — sala ocupada` y un Minor de la revisión final que pide `Norte lun - sala ocupada`
- WHEN el hilo hace la pasada de fix
- THEN no commitea ese arreglo: escribe la enmienda en `spec.md`, despacha su revisor y para con 🦆 y ✋, y tras la respuesta termina lo que falta de la pasada de fix y de la re-revisión según las líneas de `tasks.md`
- AND un arreglo que aplica literal una decisión registrada con el dev-lead no para: su línea de «Enmiendas» va marcada `sin aprobar`, se commitea con la pasada y se nombra en ✋
- AND en SDD vale igual para el arreglo de la fix wave
- AND en `unattended`, la opción más conservadora, y aparca si bloquea

### Capacidad: `cli`

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments`, `workspace`, `ledger rulings`, `lock run`, `spec retired|words|measured`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### MODIFIED — Las skills solo nombran verbos que existen

- GIVEN `skills/**/*.md` y `.docs/sdd/capabilities/*.md`
- WHEN se ejecuta el test de `cli/test/docs-claims.test.ts`
- THEN cada `sdd <sustantivo> <verbo>` (o `sdd merge`, `sdd workspace`) que aparece, con o sin `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js"` delante, es un verbo de la CLI, y cada `--opción` que le sigue en la misma línea, hasta un `--` suelto, es una opción de ese verbo; los huecos `<…>` no se analizan
- AND lo que sigue a ese `--`, si es una orden de `sdd` (`sdd`, o `node` con `…` o una ruta a `sdd.js`, y un sustantivo de la CLI), se comprueba igual por su propio verbo: «`sdd watch command -- node … spec words --artifact <p>`» pasa, y con `--artifactx` falla
- AND falla si esos ficheros nombran un `.ps1` del kit, `hooks/session-start`, `task-start`, `task-done`, `task-brief`, `review-package` o `sdd-workspace` sin `sdd` delante, `cygpath` o `PLAN_FILE`
- AND no mira `.docs/sdd/changes/`, `.docs/sdd/decisions/`, `.docs/sdd/field-reports/`, `changelog.md` ni `tests/*.md`: son eventos y no se reescriben

#### REMOVED — `sdd review session` abre la sesión de revisión y mide su arranque

- motivo: se retira el verbo `review session` de la CLI; la validación vuelve al hilo y ninguna skill lo llama (dev-lead, 2026-12-15: «1, no veo quien querra triplicar el coste de un cierre»).

### Capacidad: `closing-merge`

#### REMOVED — `sdd merge` no fusiona desde la sesión de revisión

- motivo: sin sesión de revisión no hay `SDD_REVIEW_SESSION` que detectar; la guarda del merge se retira con el verbo.

## Topes de palabras

| Fichero | Medido / tope | Margen | Saldo esperado |
| --- | --- | --- | --- |
| `dist/skills/sdd-validate/SKILL.md` | 731 / 785 | 54 | sin cambio de tope: la skill encoge (quita «Before step 1», toda la sesión y «on what is already validated») |
| `dist/skills/sdd-verify/SKILL.md` | 2561 / 2586 | 25 | sin cambio de tope: dentro del tope; gana la línea `Política de modelos:` y «en paralelo con la gate», pierde el bimodal de la sesión |

`closing-the-review.md` (referencia de `sdd-verify`) también pierde texto (`:15`, `:33`), lo que resta al saldo; no lleva fila en esta tabla porque `spec words` marcaría una fila con «Medido / tope» vacío como incumplida (su tope, si lo tiene, lo fija `word-budget.test.ts` y se mide en el plan).

El **saldo combinado** de las skills que se tocan (`sdd-validate` + `sdd-verify`; `closing-the-review.md` es referencia de `sdd-verify`) queda `≤ 0` (CLAUDE.md regla 6): lo que `sdd-validate` quita supera lo que `sdd-verify` añade. Se mide con `node cli/bin/sdd.js spec words --artifact <spec.md>` al escribir el plan; si `sdd-verify` subiera de su tope, se recorta en la pasada o se declara aquí.

## Previsión de coste

No fijo un total hasta `node tests/headless/battery.mjs plan` al escribir el plan (tras instalar `node_modules` en el setup del worktree). Las cifras de este documento son placeholders: las anteriores no cuadraban (una fila GREEN decía ~8 $ citando 5,19 + 6,12 = 11,31) y se retiran.

- `<nuevo>` es el escenario que sustituye a `vf11`.
- **RED** (kit actual, con la sesión): `SCENARIOS="<nuevo> vf1 mp1 f1 c1"` — `<nuevo>` y `vf1` deben fallar con el flujo de la sesión; `mp1`/`f1`/`c1` miden el punto de despacho viejo.
- **GREEN/REFACTOR** (kit editado): los mismos escenarios, más los controles `vf1 f1` y la re-medición de `c1`.
- Una medida previa con `plan` dio del orden de 5-6 $ por batería con 4 sujetos, pero es del flujo viejo (sin `<nuevo>`, con `vf1` sin reescribir): orientativa, no vale como previsión de GREEN. El total real sale del `plan` tras editar las skills, con `<nuevo>`, `vf1` reescrito y `c1` en las tandas de `sdd-verify`.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-15 | aprobada en el gate («1 — Apruebo», sin parada antes de la Task 1) |
