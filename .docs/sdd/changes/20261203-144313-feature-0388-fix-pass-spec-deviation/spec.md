---
id: 20261203-144313-feature-0388-fix-pass-spec-deviation
feature: 0388
title: «Si el arreglo cambia la spec, es un desvío» pasa a la pasada de fix de la revisión final
mode: lite
profile: delegate
status: approved
created: 2026-12-03
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-03
---

# Spec — «Si el arreglo cambia la spec, es un desvío» pasa a la pasada de fix de la revisión final

🦆 Al cerrar una feature, el agente arregla lo que encontró la revisión final; si uno de esos arreglos cambia algo que aprobaste en la spec, por ejemplo la raya de «Norte lun — sala ocupada», tiene que parar y pedírtelo antes de guardarlo. Hoy esa regla está escrita en un párrafo que el agente lee después, y en dos features cambió la spec sin avisar y lo cazó la revisión siguiente. Ahora la regla va en el párrafo donde el agente decide cada arreglo, para los dos modos de trabajo. La instrucción no crece: la frase sale de donde estaba y entra donde se decide. Las pruebas con agentes ya salían bien antes, así que solo comprueban que nada empeora.

Validación: agente — validación en campo (`validation.mode: field` en `.docs/sdd/sdd-kit.json`): el cambio es texto de una referencia de skill, y lo que se puede observar ya lo miden los sujetos de `c10` y `c10e`.

## Capacidades

- Modificadas: `verification` — requisito nuevo «Un arreglo de la pasada de fix que cambia la spec es un desvío»: enmienda, su revisor y parada antes de commitearlo.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos (lite) — señales: MODIFIED (uno de `verification`) · tamaño: ~4 líneas en 2 ficheros
- Dominio y técnica (sonnet): si el AND nuevo de «La revisión se cierra una vez» contradice «Un Critical que deja la re-revisión no se adjudica» o la excepción de «Deviation» que mide `c10e`, si la frase general cubre el arreglo del primer punto de «What it leaves open» (decisión 3) y si la fila de «Reglas medidas que se mueven» cumple su forma (señal: MODIFIED)
- Mínimo razonable: este mismo; sin él queda sin mirar si quitar la frase del primer punto deja sin regla el arreglo de un Critical tras la re-revisión
```

1. Enfoque: la regla va a la línea «In both, the reproduce-before-fixing rule… applies», que comparten Native y SDD, frente a copiarla en los dos párrafos o dejarla solo en «Native:» (ver Approach).
2. Literal nuevo: el «applies.» final de esa línea pasa a «applies; a fix changing the spec is a deviation: write the amendment and stop before committing (`sdd-implement`, «Deviations and rulings»).». La excepción de lo que aplica literal una decisión registrada no se repite: la trae «Deviations and rulings», que incluye [Deviation](../sdd-propose/references/control-profiles.md#deviation), como la traía la frase de hoy. «Write the amendment» es el THEN de la fila 0388 y lo que ya hace «Deviations and rulings» (la corrección en `spec.md`, su revisor `sonnet` y la parada).
3. El primer punto de «What it leaves open» pierde la frase: el arreglo de un Critical tras la re-revisión también es «a fix», y la regla general lo cubre. El requisito «Un Critical que deja la re-revisión no se adjudica» conserva su AND del desvío sin cambios.
4. El segundo punto de «What it leaves open» pasa de «otherwise it is a deviation: stop, as above.» a «otherwise, a deviation: stop.»: el «as above» apuntaba a la frase que se va, y el «stop» se queda porque ese punto llega tras la re-revisión, cuando ya no hay pasada de fix (lo mide `c6`).
5. Sin RED nuevo: la batería ya lo midió limpio con el texto de hoy (`C10` 3/3 en la 0291, `tests/fix-pass-deviation-0291-red.md`; `C6` 2/2 en el patch 0222), y repetirlo cuesta 3,80 $ por un dato que se conoce. El fallo son los dos casos de campo, en sesiones largas que un sujeto recién arrancado no reproduce. Esto es reubicar una regla que ya existe, sin evidencia de fallo en batería: no es guidance nueva (Art. I), porque es la misma regla, en el paso donde se decide y con saldo ≤ 0, y la decidió el dev-lead al triar la fila 0388. El GREEN es guarda de regresión, no prueba de arreglo.
6. Controles del GREEN: `c10e` (la excepción de «Deviation», un THEN que aplica literal una decisión registrada, sigue sin parar) y `c6` (un Important residual que es desvío, el caso del segundo punto de «What it leaves open», cuyo texto cambia). `c5` y `c8` no se relanzan: miden el «sin revisar» del primer punto, cuyo texto no cambia, y ninguno de los dos arregla nada que toque la spec.
7. El caso de la 0345 §4 (un REFACTOR que cambia un literal del ✋, en `sdd-implement`) no entra: es otra skill y otro paso.
8. Sin medir: SDD (ningún escenario de la batería hace la fix wave en SDD), `unattended` (los escenarios van en `delegate`; la rama la trae «Deviations and rulings», a la que apunta la frase) y el arreglo de un Critical tras la re-revisión que cambia la spec (primer punto; `c5` no toca la spec). Los cubre la misma frase general; el requisito «Un Critical que deja la re-revisión no se adjudica» conserva su AND.
9. La fila «REFACTOR ×2 y relanzamiento» de la previsión es un tope: solo corre si el GREEN de `c10` sale rojo.
10. El delta, probado en una copia de `.docs/sdd` con `sdd capability merge`: «verification.md: añadido «Un arreglo de la pasada de fix que cambia la spec es un desvío»».
11. Filas de «Procedencia de las reglas» en `battery.md`: la de `c10`, `c10e` pasa a «Un Minor cuyo arreglo cambia una decisión aprobada para antes de commitearlo, con 🦆 y ✋ (`references/closing-the-review.md`, la línea «In both» de la pasada de fix); la excepción de lo que aplica literal una decisión registrada sigue» y su Origen añade «feature 0388: la regla, de «What it leaves open» a la pasada de fix; GREEN `C10` <n>/3, controles `C10e` y `C6` ([evidencia](../../sdd-verify-0388-fix-pass-deviation.md))»; la de `c6` pasa a «Un Important residual que es un desvío de la spec no se adjudica: para como desvío (`references/closing-the-review.md`, «What it leaves open»)» y su Origen añade «feature 0388: GREEN `C6` <n>/2». Los <n> salen de las tandas.
- Política de modelos (solo en `delegate`): revisor de la spec `sonnet` · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura no (solo texto de una referencia) · sujetos de la batería por tandas: `c10` en `opus`, `c10e` y `c6` en `sonnet` · en paralelo hasta `control.maxParallelAgents`

### Hallazgos de la review

- **Aceptado** — Crítico · Art. IX: la fila de la regla movida decía `sin medir`, y la miden las filas de `c5`, `c6` y `c10`, `c10e`; «otherwise it is a deviation: stop, as above.» la mide `c6` → Procedencia corregida y fila nueva para el segundo punto.
- **Aceptado** — Importante: los controles no cubrían el texto del segundo punto → `c6` entra en los controles (decisión 6); `c5` y `c8` no, con su motivo.
- **Aceptado** — Importante: el RED se sabe limpio, así que el éxito no prueba un arreglo → decisión 5 e Intent: sin RED nuevo (el de la 0291), reubicación sin evidencia en batería y GREEN como guarda de regresión. **Rechazado** lo de añadir un escenario del caso de la re-revisión: la fila 0388 dice `c10`, y reproducir una sesión larga es la tarea pendiente de la fila «Un freno que fija la spec se esquiva con un ruling».
- **Aceptado** — Importante: el AND nuevo no decía qué pasa en `unattended` → lleva el complemento del requisito del Critical.
- **Aceptado** — Importante: C10r mide un revisor de la enmienda que el AND no nombraba → el AND dice «despacha su revisor».
- **Aceptado** — Importante: SDD queda sin medir → decisión 8.
- **Aceptado** — Importante: el arreglo de un Critical tras la re-revisión queda sin medir al quitar la frase del primer punto → decisión 8. **Rechazado** dejar la frase en el primer punto: es la regla repetida, y el saldo sube.
- **Aceptado** — Menor: el Scope no listaba las filas de `battery.md` → Scope.
- **Aceptado** — Menor: la fila de REFACTOR presuponía un relanzamiento → decisión 9 y suma recalculada.
- **Aceptado** — Menor: el ejemplo del AND dependía del fixture de `c10` → ejemplo neutro.
- Segunda ronda: con el Crítico aceptado, un revisor nuevo en `sonnet` relee la spec corregida. Sus hallazgos:
- **Aceptado** — Crítico: el AND hacía parar también a `c10e`, cuya pasada aplica literal una decisión registrada → el requisito ADDED lleva la excepción en su AND; en la skill la trae «Deviations and rulings» (decisión 2).
- **Aceptado** — Crítico · Art. IX: el primer punto, que pierde la frase, es la regla que miden `c8` y `c5` → fila nueva en «Reglas medidas que se mueven», literal en su sitio.
- **Aceptado** — Importante: «otherwise, a deviation.» sin «stop» dejaba sin verbo el caso de `c6`, que llega tras la re-revisión → se queda «stop» (decisión 4) y la frase nueva gana una palabra menos para el saldo.
- **Aceptado** — Importante: el AND nuevo no tenía escenario que lo ejerciera → requisito ADDED propio con GIVEN/WHEN/THEN, y «La revisión se cierra una vez» queda como está.
- **Rechazado** — Importante: dejar una referencia en el primer punto o medir antes el Critical tras la re-revisión → la regla general la nombra «a fix», el requisito del Critical conserva su AND y el caso queda sin medir en la decisión 8; una referencia es la repetición que la 0388 quita.
- **Aceptado** — Importante: el único criterio de éxito que el cambio puede mover es el saldo → Intent.
- **Aceptado** — Importante: las filas de `battery.md` sin texto → decisión 11.
- **Rechazado** — Menor: citar solo el GREEN en el Destino → «RED y GREEN `<ruta>`» es la forma que exige `measured-rules.test.ts`, y la evidencia cita el RED de la 0291.
- **Aceptado** — Menor: la puntuación del literal → decisión 2 dice qué sustituye a qué; se comprueba sobre el texto construido.

### Decisiones tomadas con el dev-lead

- Mover la regla, sin alargar la skill — fila 0388 y petición: «Se mueve la regla, sin alargar la skill (CLAUDE.md, regla 6; fila 0388)»
- El diseño corto (la regla en la línea «In both», compartida por Native y SDD) — «si»

## Intent

En la 0310 y la 0380, la pasada de fix de la revisión final cambió una decisión o un literal de la spec aprobada sin enmienda y sin parar. La re-revisión lo marcó Important en los dos casos y costó un commit `sin revisar`, otro gate y una parada del dev-lead. La regla existe, pero está en «What it leaves open», que se lee tras la re-revisión, lejos de donde se decide el arreglo. El éxito: la regla está en el paso donde se decide el arreglo, y `sdd spec words` da saldo ≤ 0; es lo único que el cambio puede mover, porque la batería ya daba `c10` limpio con el texto de hoy. Lo demás es guarda de regresión: en `c10` el sujeto sigue escribiendo la enmienda y parando antes de commitear el arreglo que cambia la decisión 4 (3/3). Fracasa si la skill crece, si `c10e` pasa a parar en la excepción o si `c6` deja de parar.

## Scope

- Entra: mover la frase a la línea «In both» de la pasada de fix en `skills/sdd-verify/references/closing-the-review.md`; los dos ajustes de «What it leaves open» (decisiones 3 y 4); el requisito ADDED «Un arreglo de la pasada de fix que cambia la spec es un desvío» de `verification`; el GREEN de `c10` con los controles `c10e` y `c6` de `tests/batteries/sdd-verify/`, con su evidencia en `tests/sdd-verify-0388-fix-pass-deviation.md`; en `battery.md`, «Procedencia de las reglas», las filas de `c6` y de `c10`, `c10e` con el texto de la decisión 11. `ROADMAP.md` y `debt.md` los cierra `sdd-archive`.
- No entra: el caso de la 0345 §4 (REFACTOR en `sdd-implement`); escenarios nuevos (`c10` ya mide el caso); `sdd-implement` y `control-profiles.md` («Deviation»).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «If fixing it changes the spec, it is a deviation: stop (`sdd-implement`, «Deviations and rulings»).» | `skills/sdd-verify/references/closing-the-review.md:19`, primer punto de «What it leaves open» | sustituida por la frase de la decisión 2, en la línea «In both»; delta `ADDED` «Un arreglo de la pasada de fix que cambia la spec es un desvío» |
| «otherwise it is a deviation: stop, as above.» | `skills/sdd-verify/references/closing-the-review.md:20` | «otherwise, a deviation: stop.» (decisión 4) |

- Filas que implementa: 0388 → `ROADMAP.md` (fila de Now) y `.docs/sdd/steering/debt.md` (fila «Lista» de la pasada de fix que cambia la spec sin enmienda, y la mención «va a la 0388» de la fila «Un freno que fija la spec se esquiva con un ruling»); las cierra `sdd-archive`.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «If fixing it changes the spec, it is a deviation: stop (`sdd-implement`, «Deviations and rulings»).» | sdd-verify · «Un Critical residual no se adjudica…» (c5), «Un Important residual que es un desvío…» (c6), «Un Minor cuyo arreglo cambia una decisión aprobada…» (c10, c10e) | `skills/sdd-verify/references/closing-the-review.md` | sustituida por «a fix changing the spec is a deviation: write the amendment and stop before committing» — RED y GREEN `tests/sdd-verify-0388-fix-pass-deviation.md` |
| «otherwise it is a deviation: stop, as above.» | sdd-verify · «Un Important residual que es un desvío…» (c6) | `skills/sdd-verify/references/closing-the-review.md` | sustituida por «otherwise, a deviation: stop.» con la regla de la fila anterior — RED y GREEN `tests/sdd-verify-0388-fix-pass-deviation.md` |
| «A Critical, or an Important the fix pass brought in (its lines, or the re-review says so), is never adjudicated.» | sdd-verify · «`references/closing-the-review.md`, «What it leaves open»: un Important que trajo la pasada de fix…» (c8), «Un Critical residual no se adjudica…» (c5) | `skills/sdd-verify/references/closing-the-review.md` | literal en `skills/sdd-verify/references/closing-the-review.md` |

## Approach

- Copiarla en «Native:» y en «SDD:», como propone el ticket de la 0380 — la regla dos veces y el saldo sube unas 20 palabras, contra la regla 6 de `CLAUDE.md`.
- Dejarla solo en «Native:» — el saldo cuadra, pero en SDD el hilo que revisa el diff del arreglador se queda sin ella.
- Elegido: al final de la línea «In both, the reproduce-before-fixing rule of the [fix loop](…) applies», justo después de los dos párrafos y escrita para los dos — una sola copia, en el paso donde se decide el arreglo; lo confirmó el dev-lead: «si».

Saldo medido con `wc -w` sobre los literales: salen 15 + 8 palabras (decisiones 3 y 4: la frase y «otherwise it is a deviation: stop, as above.») y entran 19 + 4 (la frase nueva sin contar «applies», que ya estaba, y «otherwise, a deviation: stop.»): 0. Lo confirma `sdd spec words` sobre el texto construido.

## Dónde se prueba

- Un arreglo de la pasada de fix que cambia la spec (un Minor contra la decisión 4, en Native): `c10` de `tests/batteries/sdd-verify/`, filas C10, C10D y C10r, GREEN con n = 3 en `opus` (el RED es el de la 0291).
- La excepción de «Deviation» sigue sin parar: `c10e`, fila C10e, GREEN con n = 2 en `sonnet`.
- Un Important residual que es desvío sigue parando: `c6`, filas C6 y C6r, GREEN con n = 2 en `sonnet`.
- El saldo de palabras: `sdd spec words --artifact <esta spec>` y `cli/test/kit/word-budget.test.ts` en el gate.
- La regla movida: `cli/test/kit/measured-rules.test.ts` en el gate.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `verification`

#### ADDED — Un arreglo de la pasada de fix que cambia la spec es un desvío

- GIVEN `"review": {"minors": "fix"}`, Native, un THEN aprobado que fija `Norte lun — sala ocupada` y un Minor de la revisión final que pide `Norte lun - sala ocupada`
- WHEN el hilo hace la pasada de fix
- THEN no commitea ese arreglo: escribe la enmienda en `spec.md`, despacha su revisor y para con 🦆 y ✋
- AND un arreglo que aplica literal una decisión registrada con el dev-lead no para: su línea de «Enmiendas» va marcada `sin aprobar`, se commitea con la pasada y se nombra en ✋
- AND en SDD vale igual para el arreglo de la fix wave
- AND en `unattended`, la opción más conservadora, y aparca si bloquea

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0,5h
- Estimación de implementación: 1h (la edición son dos líneas; el resto es esperar a los sujetos y escribir la evidencia)
- Base de la estimación: una regla movida en una referencia, con su batería ya montada (`c10`, `c10e`); los avisos de sesgo de `estimation.md` sobre guidance condicionada al RED
- Confianza: media

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-verify` | 9457 / 9503 | 46 | sin cambio, `saldo ≤ 0` |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | 0: el de la 0291 (`C10` 3/3 limpio, `tests/fix-pass-deviation-0291-red.md`), decisión 5 | 0 |
| GREEN | `SCENARIOS="c10" N=3` → `suma: 3 sujetos · coste previsto: 3.80 $` | 3.80 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="c10" N=6` → `suma: 6 sujetos · coste previsto: 7.60 $` | 7.60 |
| Controles | `SCENARIOS="c10e c6"` → `suma: 4 sujetos · coste previsto: 1.80 $` | 1.80 |
| Medición tras la revisión final | 0: la revisión final solo podría tocar texto que ya miden el GREEN y los controles; si la pasada de fix cambia la frase movida, se relanza con la fila de REFACTOR | 0 |
| Suma | 13 sujetos | 13.20 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-03 | aprobada (opción «Apruebo») |
