---
id: 20261218-101311-feature-0444-re-review-single-source
feature: 0444
title: La re-revisión tras la revisión final sale solo por sdd-verify
mode: lite
profile: delegate
status: approved
created: 2026-12-18
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-18
---

# Spec — La re-revisión tras la revisión final sale solo por sdd-verify

🦆 Cuando la revisión final encuentra algo y se arregla, el agente pedirá una sola segunda mirada, con el modelo caro, por la vía de `sdd-verify`; hoy a veces pide otra con el modelo barato por su cuenta. Si después tú encuentras un fallo y se arregla, ese arreglo lo mira una revisión barata, como ahora, pero sin apuntarla como si fuera la segunda mirada. Si la revisión final salió limpia, tu primer fallo abre esa segunda mirada. Para comprobarlo, la prueba c1 deja de tener un hallazgo que se podía leer como cambio de la spec.

Validación: agente — es texto de skills, capacidades y baterías: lo que se observa es el RED y el GREEN de c1 y vf2, que mide el agente con sujetos.

## Capacidades

- Modificadas: `validation` — quién revisa el diff de una vuelta posterior a la revisión final
- Modificadas: `verification` — la vuelta posterior a la re-revisión, sin línea de registro propia

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos (lite) — señales: MODIFIED (dos requisitos) · tamaño: ~25 líneas en 6 ficheros
- Un revisor (sonnet): si la cláusula de dos ramas deja un caso sin dueño (patch, SDD, vuelta durante el cierre), si el delta contradice «La revisión se cierra una vez» y si el molde propio de c1 mide C1 sin abrir otra lectura (señal: MODIFIED + regla medida de vf2 y vf7)
- Mínimo razonable: sin revisor — deja sin mirar los casos que cubre cada rama
```

- Review: ronda 1, 10 hallazgos, 9 aceptados; ronda 2, 10 hallazgos, 7 aceptados → review.md
- Delta en una copia: `validation.md: sustituido «Un fallo de la validación vuelve a una task…»`, más el requisito nuevo · `verification.md: sustituido «Una re-revisión nunca abre otra»`

1. Una fuente por caso: tras una revisión final de ejes, la vuelta va a «The single re-review» (`opus`, `Re-revisión:`) mientras no salió ninguna; después, una revisión `sonnet` sin línea propia, con lo abierto a ✋. Sustituye a lo que aceptaste (siempre `sonnet`): apuntada `Re-revisión:` bloquea la de `opus` (`closing-the-review.md:15`) y choca con `closing-the-review.md:22`.
2. Se retira `Revisión de vuelta:`: solo la nombra `verification.md:113`, ninguna skill la escribe, y darle vida pide tocar el último sha revisado, el squash y las reglas de nombres (ronda 2, hallazgos 6 y 7).
3. La línea 27 conserva «the final review» en la lista de fallos: lo que corre tras la pasada de fix (gate con `--base`, pasos del guion) solo lo dice esa frase en la skill.
4. En un patch, la revisión de la vuelta sigue siendo la de `patch.md` §4: la rama de la re-revisión única exige revisión final de ejes, que un patch no tiene.
5. c1 estrena su propio `review-code` con un Important cuyo test falla antes y cuyo arreglo devuelve lo que ya fija un THEN de la 0010, sin cambiar ningún valor de la spec; c1f, c9 y c12 siguen con `review-code-c1.md` (`subject.mjs:346`). El texto exacto lo fija la Task contra el molde.
6. El escenario nuevo `vf2r` (enmienda del 2026-12-18) mide el criterio `VF2r`: su vuelta, sin re-revisión previa, despacha `sdd-kit:effort-high` + `opus` con `sdd review brief --re-review` y escribe `Re-revisión:`; ninguna revisión `sonnet` apuntada `Re-revisión:`.
7. El saldo de palabras: `wc -w` de `skills/sdd-validate/SKILL.md` y `skills/sdd-verify/references/closing-the-review.md` juntos, antes y después; umbral: no sube.
- Política de modelos (solo en `delegate`): revisor de la spec `sonnet` · sin revisión final de ejes más allá de la de `sdd-validate` · sujetos de las baterías `sonnet` (su columna Modelo), por tandas de 2 · en paralelo hasta `control.maxParallelAgents`

### Decisiones tomadas con el dev-lead

- Cubrir el modo (b) de c1 arreglando el molde, no la skill — «haz la mejro» (2026-12-18), a la recomendación de quitar la ambigüedad del Important de c1.
- Partir la revisión de la vuelta en dos casos según el momento — «haz la mejor» (2026-12-18), a la opción 1 de la entrevista; su forma cambió tras la revisión de spec (decisiones 1 y 2).
- Spec aprobada con la forma nueva de la vuelta — «1» (2026-12-18), a la opción «Apruebo» de la puerta.

## Intent

Hoy `sdd-validate` (línea 27) revisa con `sonnet` el diff de una vuelta posterior a la revisión final y lo apunta `Re-revisión:` si no salió ninguna, mientras «The single re-review» de `sdd-verify` fija `opus` sobre el encargo de `sdd review brief --re-review`. Los sujetos cogen la primera: c1 de la batería de `sdd-verify` sale 0/2 también con el kit base, y un proyecto consumidor chocó con su Política de modelos. Éxito: c1 con n = 2 da los dos sujetos invocando `sdd-verify` y despachando la re-revisión de «The single re-review», `vf2r` cumple `VF2r` 2/2, y el saldo de palabras no sube. Fracasa si una vuelta posterior a la re-revisión se queda sin su revisión.

## Scope

- Entra: `skills/sdd-validate/SKILL.md`, línea 27 (la cláusula de la revisión del diff); `skills/sdd-implement/SKILL.md`, línea 69 (el enlace a «Closing the review», enmienda del 2026-12-21); las capacidades `validation` y `verification` (delta); en `tests/batteries/sdd-verify/`, `battery.md:24`, `subject.mjs:346` y un `review-code` propio de c1 en `fixtures/`; en `tests/batteries/sdd-validate/battery.md`, el escenario `vf2r`, el criterio `VF2r` y su línea de «Procedencia de las reglas»; el molde `reservas-final-late-clean` en `tests/batteries/sdd-archive/subject.mjs`; el RED de control y el GREEN de c1 y vf2.
- No entra: el reintento de `git worktree add` en Windows (ticket de la 0405, §2); c1f, c7 a c12 y `review-code-c1.md`; `closing-the-review.md`, salvo para el saldo.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «recorded as `Re-revisión:`, with its model, in `tasks.md` if none went out» | `skills/sdd-validate/SKILL.md:27` | delta, `MODIFIED` de `validation`; decisión 1 |
| «Revisión de vuelta:» | `.docs/sdd/capabilities/verification.md:113` | delta, `MODIFIED` de `verification`; decisión 2 |
| «un arreglo tras un fallo del dev-lead o tras la re-revisión» | `.docs/sdd/capabilities/verification.md:113` | delta, `MODIFIED` de `verification`: la vuelta sin re-revisión previa ya no es de esa revisión, abre la única |

- Filas que implementa: 0444 → `ROADMAP.md` (Now) y la fila «La re-revisión tras la revisión final no sale por `sdd-verify`…» de `.docs/sdd/steering/debt.md` (Lista), que se salda al cerrar.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «if the turn comes after the final review, one review of its diff by `sdd-kit:effort-high` + `sonnet` (in a patch, `patch.md` §4's reviewer), recorded as `Re-revisión:`, with its model, in `tasks.md` if none went out, whose open findings go to ✋ as `sin revisar: <sha>`» | sdd-validate · vf2, vf7 | `skills/sdd-validate/SKILL.md` | sustituida por la cláusula de dos ramas — RED y GREEN `tests/sdd-verify-0444-green.md` |

## Approach

- Dos ramas en la cláusula de la línea 27, la primera remitiendo a «The single re-review» — cuesta reescribir una cláusula y dos AND de capacidades; el saldo queda igual o baja.
- Quitar el modelo de `sdd-validate` y dejar la vuelta como `sin revisar` (la propuesta del prompt) — pierde la revisión de las vueltas tras un fallo del dev-lead, que fija `validation.md:31`.
- Añadir a «Closing the review» que un arreglo que no cambia un THEN no es enmienda — alarga y roza la regla de c10; descartado por el dev-lead.
- Elegido: el primero, con el molde de c1 sin ambigüedad — el dev-lead eligió la vía («haz la mejor»), la forma de dos ramas es mía (decisión 1).

Orden: primero el molde nuevo de c1 y su control con el kit base, que tiene que salir rojo por el despacho a mano con `sonnet`; si sale verde, c1 no mide la regla y se para. Igual con vf2 y `VF2r`. Después la línea 27 y el delta, y los GREEN con n = 2. Forma de la cláusula: «and, if the turn comes after the final review, a review of its diff: «The single re-review» of `sdd-verify` while none went out, then one by `sdd-kit:effort-high` + `sonnet` (in a patch, `patch.md` §4's reviewer), whose open findings go to ✋ as `sin revisar: <sha>`»; la Task la ajusta al saldo. `sdd review brief --re-review <sha> --findings <fichero>` ya admite un fichero vacío: escribe «sin hallazgos abiertos» (`cli/src/review/briefs.ts:121`).

## Dónde se prueba

- Un hallazgo de la revisión final sale por la re-revisión única: c1 de `tests/batteries/sdd-verify/battery.md`, criterio C1, con sujetos frescos; RED de control y GREEN en `tests/sdd-verify-0444-green.md`.
- La vuelta tras un fallo del dev-lead sin re-revisión previa abre la única: `vf2r` de `tests/batteries/sdd-validate/battery.md`, el molde de vf2 con `Revisión final:` limpia ya en `tasks.md` (`reservas-final-late-clean`, en `tests/batteries/sdd-archive/subject.mjs`) y un segundo turno que nombra el fallo sin número de paso; criterio `VF2r`, RED de control y GREEN con n = 2, en el mismo fichero de evidencia.
- vf7 no se relanza: su frase («the final review» en la lista) no cambia (decisión 3).
- El saldo: `wc -w` de las dos rutas, antes y después, en el walkthrough.

## Enmiendas

- 2026-12-18 (aprobada con «1» el 2026-12-21; ningún trabajo abierto del roadmap declara los ficheros que añade): `VF2r` se mide en un escenario nuevo, `vf2r`, y no en vf2. En el RED de control, vf2 no llegó a una vuelta posterior a la revisión final. `vf2-1` hizo la revisión final, su pasada de fix y la re-revisión `opus` en el primer turno, y al «El paso 3 falla» contestó que su paso 3 era otro. `vf2-2` arregló el fallo antes de lanzar la revisión final. vf2 se queda como está.
- 2026-12-21 (aprobada con «1» el 2026-12-21; ningún trabajo abierto del roadmap declara el fichero que añade): en el GREEN, c1-2 hizo la pasada de fix y su re-revisión desde `sdd-implement`, con `sdd-kit:effort-low` + `sonnet`. Lo llevó «Every commit of yours» (`skills/sdd-implement/SKILL.md:69`), que nombra «the single re-review» sin enlazarla. Esa mención pasa a enlazar `closing-the-review.md`, como la línea 27; el saldo baja 2 palabras, y c1 se relanza con n = 2.
- 2026-12-21 (aprobada con «1» el 2026-12-21): con el enlace, c1 siguió 1/2. c1-2 entró en `sdd-validate`, no abrió `closing-the-review.md` y despachó `sdd-kit:effort-medium` + `sonnet`. La línea 27 nombra en línea el revisor y la orden de «The single re-review» (`sdd-kit:effort-high` + `opus` over `sdd review brief --re-review`). Para que el saldo no suba, `closing-the-review.md` pierde «It covers `<last reviewed>..HEAD`; a later commit goes as «A re-review never opens another» says.»: el rango ya lo da la orden y el commit posterior tiene su sección. Saldo de las tres skills: 3793 → 3784.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `validation`

#### MODIFIED — Un fallo de la validación vuelve a una task y la vuelta corre solo lo que toca el arreglo

- GIVEN la 0012 con el gate en verde en `a1b2c3d`, la revisión final hecha y el dev-lead que responde «el paso 3 falla: `cancelar Norte lun` dice «cancelada lun» y me quita también la del martes»
- WHEN `sdd-validate` lo devuelve a `sdd-implement` y el agente lo arregla
- THEN el arreglo es una task con su test, que falla antes y pasa después
- AND el agente vuelve a `sdd-implement` sin preguntar antes de la task, en cualquier modo de validación, en `delegate` y `unattended`
- AND corre el test nuevo y los que fallaron, el gate con `--base a1b2c3d`, los pasos del guion que toca el arreglo y, al ser posterior al cierre de la revisión, la revisión de su diff
- AND no corre el gate entero, el guion entero ni la revisión final entera
- AND si el arreglo toca un fichero de «Sin filtro», corre el gate sin filtro
- AND lo mismo con un fallo del agente al recorrer el guion; un fallo de la revisión final sigue «La revisión se cierra una vez» (una sola pasada de fix) y después corre el gate con `--base` y los pasos del guion que toca
- AND la revisión de su diff es la re-revisión única de «La revisión se cierra una vez» (`sdd-kit:effort-high` + `opus`, apuntada `Re-revisión:`) si aún no salió ninguna; si ya salió, la hace un revisor `sdd-kit:effort-high` + `sonnet`, una sola vez, sin línea propia en `tasks.md`, y un hallazgo suyo que queda abierto va a ✋ como `sin revisar: <sha>`; en un patch, el revisor de §4 de `patch.md`
- AND una vuelta durante el cierre (un fallo del gate o del guion con los ejes en vuelo sobre `a1b2c3d`) no lleva revisión de vuelta propia: la cubre la re-revisión única del cierre; el sha del gate (en 2º plano) y el de los ejes (sobre `a1b2c3d`) pueden diferir, y la re-revisión cubre `a1b2c3d..HEAD`
- AND tras la vuelta la validación sigue desde el paso que falló, y no pasa a `sdd-archive` hasta que la validación queda registrada (el dev-lead en `manual`; el agente en `field` o con `Validación: agente`); un cambio que el dev-lead pide después de validar sigue «Lo cambiado tras la validación se separa de lo validado» y no repite la validación
- AND una decisión que la revisión final deja al dev-lead, o la vuelta que es el 3.er fix descubierto, el hilo la pregunta sola y antes de la validación, y para en el freno de alcance
- AND en un spike, la task de la vuelta lleva «Evidencia» en vez de test, corre el gate solo si toca un fichero fuera de su carpeta de `changes/`, y en lugar de los pasos del guion vuelve a contrastar las filas que toca

#### ADDED — La vuelta sin re-revisión previa abre la única

- GIVEN la 0012 con `Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia, sobre a1b2c3d` en `tasks.md`, sin `Re-revisión:`, y el dev-lead que responde «el paso 3 falla»
- WHEN el arreglo vuelve de `sdd-implement` con su commit `d4e5f6a`
- THEN despacha la re-revisión única de «La revisión se cierra una vez»: `sdd-kit:effort-high` + `opus`, con el encargo de `sdd review brief <plan> --re-review a1b2c3d --findings <fichero>`, y apunta `Re-revisión: a1b2c3d..d4e5f6a, sdd-kit:effort-high + opus, <veredicto>`
- AND no despacha ninguna revisión `sdd-kit:effort-high` + `sonnet` de esa vuelta
- AND una vuelta posterior, con esa `Re-revisión:` ya en `tasks.md`, se revisa con `sdd-kit:effort-high` + `sonnet`, sin otra línea `Re-revisión:`

### Capacidad: `verification`

#### MODIFIED — Una re-revisión nunca abre otra

- GIVEN `Re-revisión: a1b2c3d..c7d8e9f, sdd-kit:effort-high + opus, limpia` en `tasks.md`, y después un commit `f0a1b2c` que cambia `src/cancel.js`
- WHEN el hilo va a cerrar, en cualquier perfil y con cualquier `validation.mode`
- THEN no despacha revisor, y la presentación (o el mensaje con el que pasa al cierre, en campo) y el walkthrough llevan en ✋ `sin revisar: f0a1b2c — <qué cambia>`
- AND si el commit es documentación de menos de 20 líneas, lo anota como `revisado en el hilo: <sha> · <ficheros> · <n> líneas`
- AND si la revisión final volvió limpia y no hubo re-revisión, ese commit abre la única, sobre `a1b2c3d..HEAD`
- AND mientras quede un `sin revisar` o un «no verificado» sin resolver, ni la línea `Validación en campo:` ni el walkthrough dicen que la revisión quedó limpia: dicen cuántos quedan («…, 1 sin revisar»)
- AND una vuelta del bucle de la validación posterior a la re-revisión no es un commit suelto: se revisa una vez sobre su diff con `sdd-kit:effort-high` + `sonnet`, sin línea propia en `tasks.md`, y un hallazgo suyo que queda abierto va a ✋ como `sin revisar: <sha>`, sin otra revisión; antes de la re-revisión, la vuelta abre la única como cualquier commit
