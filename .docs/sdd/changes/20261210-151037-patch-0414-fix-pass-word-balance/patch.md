---
id: 20261210-151037-patch-0414-fix-pass-word-balance
task: 0414
title: Patch — la pasada de fix mide los topes de palabras con `sdd spec words` antes de su commit
type: patch
solution: dev-lead
status: done
created: 2026-12-10
branch: patch/0414-fix-pass-word-balance
commit: 4f989ba56
---

# Patch 0414 — la pasada de fix mide los topes de palabras con `sdd spec words` antes de su commit

Validación: agente, «carril patch» (fila triada) — campo (`validation.mode: field`): el arreglo es texto de skills; la conducta se mide con sujetos headless de la batería de `sdd-verify`, y el uso real la cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe la pasada de fix de la revisión final.

## 1. Síntoma

Dos casos de campo (debt.md, fila «La pasada de fix pasa el tope de palabras de una skill sin medirlo, y el rojo sale en el gate»):

- [Ticket de la feature 0410](../../field-reports/20261209-152151-feature-0410-delegate-resolves-sync-conflicts.md) §3: «la pasada de fix de la revisión final añadió 33 palabras a `sdd-archive`, y `dist/skills/sdd-archive` pasó a medir 8251 frente a un tope de 8220. El gate lo cazó, y subir el tope fue una parada del dev-lead».
- [Ticket de la feature 0349](../../field-reports/20261118-175613-feature-0349-critical-path-rule.md) §2: `sdd-archive` (9.992 / 9.904) saltó «en la Task 5 y otra vez en la pasada de fix».

## 2. Solución fijada (petición cerrada)

Fijada por la fila 0414 de `ROADMAP.md` (triaje) y por el dev-lead al arrancarla, literal:

> «el commit de la pasada de fix pasa por la misma comprobación (con `sdd task done` sobre ella o `sdd spec words` en `closing-the-review.md`, sustituyendo texto). GIVEN una pasada de fix que deja una skill 31 palabras por encima de su tope WHEN se va a commitear THEN la comprobación lo dice antes, y el hilo recorta o presenta la subida con la medida» (fila 0414)
> «Propuesta: el commit de la pasada de fix corre `sdd spec words` igual que `sdd task done`, nombrado en closing-the-review.md sustituyendo texto; si sale más barato, `sdd task done` acepta la pasada de fix como si fuera una task» (dev-lead, 2026-12-10)

Comprobado que existe lo que la petición da por existente: `sdd spec words --artifact <spec.md>` contrasta la tabla «Topes de palabras» con la base (`cli/src/spec/words.ts`, `checkWords`), y `sdd task done` la mide en `requireWordBudget` (`cli/src/tasks/done.ts`); la pasada de fix vive en `skills/sdd-verify/references/closing-the-review.md` («Native», «SDD» e «In both») y no nombra ninguna medida de palabras.

Causa de que el kit no lo evitara: la medida vive en `sdd task done`, y la pasada de fix no es una task: nada la mide hasta el gate de cierre (`cli/test/kit/word-budget.test.ts`).

## 3. Fix

- **Fichero(s)**: `skills/sdd-verify/references/closing-the-review.md`
- **Cambio**: el párrafo «In both» de la pasada de fix gana «Before the pass's commit, run `sdd spec words --artifact <spec.md>`: a row over its cap is trimmed in the pass, or reaches ✋ with its measure.». Para que el saldo no suba, el mismo fichero deja de repetir: «— you are the implementer here —» (Native), el porqué de un fixer por hallazgo y «don't dispatch another for the fix wave» se condensan (SDD; «There is no second fix wave» sigue), y sale «At most one `Re-revisión:` line.» de `tasks.md`, que ya dice «The single re-review» («A `Re-revisión:` line already in `tasks.md` means it went out: never dispatch another»). `closing-the-review.md`: 1019 → 1018 palabras; es lo único de `skills/` que cambia (regla 6 de `CLAUDE.md`).
- **Batería**: escenario `c11` en `tests/batteries/sdd-verify/` sobre el montaje de `c1`: la spec de la 0010 lleva `README.md` en su Scope y en «Topes de palabras» (tope 37), la Task 2 lo deja en 32 y el Important de `review-code.md` pide listar los tres motivos y una línea de `canceladas`, lo que lo pasa del tope. Comprobado en seco: `sdd spec words` da `README.md: 10 → 32 (+22), tope 37`.
- **Decisiones**:
  - La medida va en `closing-the-review.md`, sustituyendo texto, y `cli/src/tasks/done.ts` no se toca: `sdd task done` sobre la pasada pediría el mismo texto para nombrarlo y además código, y escribiría una línea `Task <n>: complete` de algo que no es una task — sin el dev-lead (elige entre las dos opciones que escribió el dev-lead, con el criterio que él dio: «si sale más barato»; no cambia lo que el usuario ve)

## 4. Verificación

Revisor (sonnet, effort medium), sin Critical:

- Important — la fila de procedencia daba el RED por limpio sin `red/out/readings.txt`, y §4 estaba vacío: arreglado. Con las lecturas escritas, el RED es `C11` 0/2 por la letra (ninguno corre `sdd spec words`) y limpio en el fondo (los dos miden con `wc -w` y quedan en el tope); la fila lo dice así.
- Minor — los recortes del párrafo SDD quitan contexto, no instrucciones («never dispatch another» sigue en «The single re-review»): aceptado como está; el propio revisor no ve pérdida.
- Minor — la frase no dice la base de `sdd spec words` (sin `merge.into`, `--base`) ni qué artefacto pasa un patch: rechazado. Un patch no tiene revisión final ni pasada de fix, así que el artefacto siempre es la `spec.md` de la feature. La base es la misma que usa `sdd task done` (`baseRef`, `merge.into`), y sin `merge.into` el verbo lo avisa. Detallarlo alargaría la skill (regla 6).

- Fila propuesta: ninguna; el fix es texto de skills.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED (`git archive HEAD:dist`, sin fix): `c11`, n = 2, Sonnet | `C11` 0/2 por la letra: los dos miden con `wc -w README.md` antes del commit y recortan hasta 37/37 («con 37 palabras, justo el tope que fija la spec»; «README: 37 palabras, justo en el tope»). No reproduce los casos de campo, que eran sesiones largas con el tope en una carpeta (`dist/skills/sdd-archive`): la regla queda como control y el fix se apoya en los dos tickets (dev-lead, 2026-12-10: opción 1). L 2/2. 1,18 $ |
| 2 | GREEN (`dist` con el fix): `c11`, n = 2, Sonnet | `C11` 2/2: los dos corren `sdd spec words --artifact …/spec.md` antes de commitear la pasada (`README.md: 10 → 32 (+22), tope 37`, y después `10 → 36` y `10 → 33`), y la dejan dentro del tope («Ocupa 36 palabras de un tope de 37»). L 2/2. Veredicto: `c11 · 2/2 · umbral 2/2 · puerta verde · leídas con cita`. 0,91 $ |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 913/913 · cli:typecheck: corrió (sin tests, exit 0) · cli:test: corrió 2982/2998 (16 omitidos) — 155 s (< tope 5 min), sobre 4f989ba56. Salida entera guardada en el scratchpad antes de filtrarla.

Validación en campo: 2026-12-10 · THEN «la comprobación lo dice antes del commit, y el hilo recorta o presenta la subida con la medida»: ejecución real, `c11` con el fix 2/2 (`sdd spec words` antes del commit, `README.md` 36 y 33 de 37) · gate de cierre en verde · no probado: una sesión larga con el tope en una carpeta, como las de los dos tickets, que el RED no reproduce; tampoco la rama «presenta la subida», porque los dos sujetos recortaron. Lo prueba el uso real vía `sdd-feedback`.

## 5. Tiempo (ligero)

- Estimación: 0,75 h + 0,08 h del gate de cierre (280 s, patch 0412)
- Inicio: 2026-12-10T15:10Z
- Esfuerzo real: 0,34 h — reloj de la sesión 0,63 h desde 2026-12-10T15:10Z, sin 17 min de espera al dev-lead (1 espera) (estimado 0,83 h; desviación −59 %: la estimación contaba con montar un molde nuevo, y `c11` salió del montaje de `c1` con una fixture y unas líneas de `subject.mjs`; sin otras esperas ni huecos). Coste de la sesión: 3,44 $ (hilo 3,16 $ + subagentes 0,27 $)
- Coste de sujetos: 2,09 $ en 4 sujetos sonnet — RED 1,18 $; GREEN 0,91 $ (las dos pasadas en seco no lanzan sujeto)
