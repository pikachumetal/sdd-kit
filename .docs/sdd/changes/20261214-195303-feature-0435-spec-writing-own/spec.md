---
id: 20261214-195303-feature-0435-spec-writing-own
feature: 0435
title: sdd-spec-writing pasa a propia
mode: full
status: approved
created: 2026-12-14
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-14
---

# Spec — sdd-spec-writing pasa a propia

🦆 Para quien arranca una feature con el kit no cambia nada: la entrevista pregunta lo mismo, en el mismo orden y con las mismas paradas. Lo que cambia es de quién es el texto. Hoy `sdd-spec-writing` es una copia de `brainstorming` de superpowers fijada en la v7.0.2. Con la v7.1.0 conservaría solo el 48 % de su fuente, así que pasa a ser una skill propia del kit, inspirada en `brainstorming`. Una skill propia no lleva aviso de licencia, de modo que toda su prosa literal de `brainstorming` se reescribe con palabras del kit; con eso, `moon run kit:upstream` sale en verde y la 3.2.0 se puede cortar.

Validación: agente — es texto de una skill y su registro de fuentes: lo que vería un humano ya lo miden `kit:upstream`, los tests y los sujetos del GREEN (validación en campo, `validation.mode: field`).

## Capacidades

- Ninguna, porque es texto de una skill y herramientas: la conducta de la entrevista no cambia.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: zona sin explorar (la generación de `THIRD_PARTY_NOTICES.md` en `kit:build` y `kit:copies`, sin leer en esta sesión) · tamaño: ~190 líneas en 4 ficheros
- Dominio (sonnet): si cada párrafo reescrito conserva su regla (las cinco filas de «Reglas medidas que se mueven», la decisión 2 de 30 caracteres) y si el anti-objetivo de cortar líneas queda cerrado por un THEN y no solo por la intención (señal: tamaño)
- Técnica (sonnet): si la entrada `concept` nueva y `own` de la decisión 7 pasan `kit:upstream`, `kit:copies` y el test de `THIRD_PARTY_NOTICES.md`, y si quitar las 49 marcas (decisión 6) rompe algo de `kit:copies` o del build (señal: zona sin explorar)
- Mínimo razonable: un revisor con los siete puntos — deja con menos ojos la comprobación de que el build y `kit:copies` aceptan el registro nuevo
```

Review: 30 hallazgos en dos rondas, 29 aceptados → review.md.

1. Enfoque: A, frente a B y C (ver Approach).
2. Qué se reescribe: cada párrafo, elemento de lista, fila de tabla o línea suelta (las de `<HARD-GATE>`) que contiene una línea de 30 caracteres o más, recortada, que aparece tal cual en `skills/brainstorming/` de superpowers en la v7.0.2 o la v7.1.0. Hoy son 36 líneas de 70 o más (las que ve `kit:upstream`) y 64 de entre 30 y 69. Por qué 30: por debajo solo quedan encabezados y fragmentos sueltos («## Look Before You Ask», «## Play It Back»).
3. Cómo se comprueba que no queda prosa literal: por tramos de palabras, no por líneas, porque cambiar el corte de línea burla toda comparación línea a línea. `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/evidence/literal-windows.mjs` parte en bloques —separados por una línea en blanco o una marca `<!-- … -->`, sin cruzar de uno a otro— `skills/sdd-spec-writing/SKILL.md`; normaliza cada bloque y `skills/brainstorming/SKILL.md` de v7.0.2 y v7.1.0 (`git show` en `$SDD_UPSTREAM_DIR/superpowers`) a minúsculas, sin puntuación, `*`, comillas ni comillas invertidas y con un solo espacio; y lista cada tramo de 6 palabras seguidas de la skill que está en una de las dos fuentes. Su salida se guarda en `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/evidence/literal-windows.txt`. Criterio: cada tramo que lista se reescribe, salvo uno que la skill tiene que decir así (un encabezado que se queda, el nombre de una skill, una cadena genérica de 6 palabras), que queda en el mismo fichero con su motivo; la revisión final los lee. El tramo de 6 palabras prueba que no queda texto copiado, no que la reescritura no sea una paráfrasis cercana: eso lo mira la revisión final. No mira `includes/`. Por qué un script de la feature y no `check.ts`: un umbral así en `kit:upstream` miraría todas las skills propias, que no son objeto de este cambio.
4. Se comprueba contra la v7.0.2 además de la v7.1.0, aunque tras el cambio el registro ya no la nombra y `kit:upstream` solo mire la v7.1.0: el texto de hoy sale de la v7.0.2. Lo hace el script de la decisión 3, que depende de que el clon de `$SDD_UPSTREAM_DIR/superpowers` tenga los tags `v7.0.2` y `v7.1.0`, y para con un error que los nombra si falta uno.
5. La línea «Forked from `brainstorming` of superpowers (MIT, see `NOTICE`); the text is the source's, changed only where the kit works differently.» pasa a «Inspired by `brainstorming` of superpowers (MIT).», la forma de `sdd-grilling`. `skills/sdd-spec-writing/NOTICE` lo borra `moon run kit:build` (`removeOrphanNotices` de `build/notices.ts`), no la task a mano: un `own` no lleva NOTICE (`tests/upstream/check.ts`, comentario de `ownLiterals`), y `cli/test/kit/notices.test.ts` exige que los avisos sean los que genera el registro.
6. Las 49 marcas de copia del `SKILL.md` (`<!-- kit: 0359 … -->` y `<!-- kit: fin -->`) se quitan: anotan dónde la copia se aparta de su fuente para `kit:copies-update`, y una skill propia no se fusiona; ninguna otra skill propia las lleva. Las 3 `<!-- kit: incluye … -->` se quedan: son las inclusiones del build, y `WHOLE_LINE_MARK` de `tests/upstream/check.ts` las deja fuera de la búsqueda de literales. Tras el cambio, `grep -c "<!-- kit: " skills/sdd-spec-writing/SKILL.md` da 3, todas `incluye`.
7. `upstream.json`: sale la entrada `copy` de `brainstorming` → `skills/sdd-spec-writing/SKILL.md`; entra una entrada `concept` nueva de superpowers `v7.1.0`, `skills/brainstorming/SKILL.md` → `skills/sdd-spec-writing/SKILL.md`, con la nota «La entrevista: entender el porqué antes de construir, una pregunta por turno, los enfoques antes de escribir y el diseño aprobado antes de construir.»; `skills/sdd-spec-writing/` entra en `own`. Una entrada aparte, y no una ruta más en la `concept` de `spec-template.md`, porque su nota habla de la forma de la spec. `THIRD_PARTY_NOTICES.md` lo regenera `moon run kit:build`. La nota va en castellano, como las demás notas de `upstream.json`; `kit:own` solo mira `skills/`.
8. Topes de palabras: el de `sdd-spec-writing` baja de 3450 a lo que mida `dist/` tras la reescritura, que no pasa de 3282, lo medido hoy (saldo ≤ 0, regla 6 de `CLAUDE.md`); se fija en la misma task, después de reescribir y construir.
9. Se retira o adelgaza: el `NOTICE` de la skill, sus 49 marcas de copia y su fila de copia en `THIRD_PARTY_NOTICES.md`; ninguna regla sale.
10. Medición: sin RED, porque no hay guía nueva (Art. I: el RED es de la guía nueva); la columna Destino dice «RED y GREEN» porque es la forma que lee `measured-rules.test.ts`, y `green.md` cita el RED de cada procedencia. GREEN con n = 2 de los escenarios que miden las reglas reescritas: `pb`, `pb-p`, `pb-c`, `iq1` y `a1` de la batería de `sdd-propose`, y `p1`, `g3` y `g6` de la de `sdd-grilling`. Las filas de `sdd-grilling` que solo miden `g2`, `g5`, `g8` o `g9` se miden con `p1`, `g3` y `g6`: `g2`, `g5` y `g8` arrancan `sdd-init` y `g9` `sdd-explore`, que no cargan esta skill. El umbral de cada escenario es el de su fila de la batería; un sujeto en rojo pasa por la tanda de REFACTOR de texto y se relanza con la n de la previsión, y pasar de la previsión para y decide el dev-lead (Art. I). Cubre también el humo de la edición.
10 bis. `green.md` nace en la task que reescribe, antes de su commit, con el RED de cada procedencia: en cuanto una regla sale de su texto de hoy, `measured-rules.test.ts` pide que su evidencia exista.
11. Tasks previstas: 2, la reescritura con el registro y el GREEN de sujetos.
12. Repaso de coherencia: `sdd capability merge` sobre una copia de `.docs/sdd` → «Sin delta que fusionar»; `sdd spec retired` → «nombrados todos los aciertos (literales: 2, filas: 2)»; recuento de líneas literales corrido sobre el texto de hoy: 36 de 70 o más y 64 de 30 a 69. El script de la decisión 3 no se puede correr antes del gate: `sin medir`.
- Política de modelos (solo en `delegate`): revisores de la spec según `sdd-spec-review` · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos del GREEN en sonnet, como dice cada fila de la batería, por tandas · en paralelo hasta `control.maxParallelAgents` (3).

### Decisiones tomadas con el dev-lead

- Pasa a `own` en vez de seguir como copia, porque por debajo del 50 % `kit:copies` la da por propia — prompt de arranque, «Decisiones ya tomadas» (2026-12-14).
- Las reglas medidas que se mueven llevan su fila en «Reglas medidas que se mueven», con saldo de palabras ≤ 0 — prompt de arranque, «Decisiones ya tomadas» (2026-12-14).
- Alcance de la reescritura: los párrafos enteros que contienen prosa literal de `brainstorming`, no solo las líneas que marca `kit:upstream` — «1» (2026-12-14, a la pregunta «¿Reescribo los párrafos enteros (1️⃣) o solo las 36 líneas marcadas (2️⃣)?»).

## Intent

`moon run kit:upstream` del corte de la 3.2.0 sale en rojo por una sola línea: `skills/sdd-spec-writing/SKILL.md: v7.0.2 → v7.1.0`. Subirla con `kit:copies-update` deja el 48 % de `brainstorming`, y por debajo del 50 % `kit:copies` da rojo y pide pasarla a `own` (research de la 0433, capacidad `kit-copies`). Como propia no lleva NOTICE, y entonces `kit:upstream` marca sus 36 líneas literales. El éxito es `kit:upstream` en verde sin cambiar la conducta de la entrevista. Anti-objetivos: poner la comprobación en verde cambiando el corte de línea sin cambiar el texto (lo cierra la decisión 3), o perder una regla medida al reescribirla.

## Scope

- Entra: `upstream.json` (decisión 7); el tope de `sdd-spec-writing` en `cli/test/kit/word-budget.test.ts` (decisión 8); el script y la salida de la decisión 3; `skills/sdd-spec-writing/SKILL.md`, cada párrafo con prosa literal de `brainstorming` (decisión 2) reescrito con la misma regla y en el mismo orden, la línea de origen (decisión 5) y las marcas de copia (decisión 6); el borrado de `skills/sdd-spec-writing/NOTICE`, que hace `kit:build` (decisión 5); `THIRD_PARTY_NOTICES.md` y `dist/` regenerados por `moon run kit:build`; evidencia del GREEN.
- No entra: cambiar qué hace la entrevista; tocar `sdd-grilling`, `spec-template.md` o `tests/upstream/check.ts`; editar las tablas «Procedencia de las reglas» de las baterías (describen la regla, no su texto); mover la fila 0435 del roadmap, que es del cierre; R2 de la 0433 (fila 0434).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `skills/sdd-spec-writing/NOTICE` | `skills/sdd-spec-writing/NOTICE`; `dist/skills/sdd-spec-writing/NOTICE` | decisión 5: se borra; `dist/` lo regenera el build |
| «Forked from `brainstorming` of superpowers (MIT, see `NOTICE`); the text is the source's, changed only where the kit works differently.» | `skills/sdd-spec-writing/SKILL.md:10` | decisión 5 |
| marcas de copia (kit: 0359 y kit: fin) | `skills/sdd-spec-writing/SKILL.md`, 49 líneas | decisión 6: se quitan; las `<!-- kit: incluye … -->` se quedan |
| fila de copia de la skill | `THIRD_PARTY_NOTICES.md:45`; `upstream.json:487-493` | decisión 7: pasa a `concepto`, regenerada por el build |

- Filas que implementa: 0435 → `ROADMAP.md` (fila 0435) y `research.md` de la 0433 (R6); su destino, el cierre.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «**Lay out the approaches.** Once you understand what they want, and before you write anything up, put the ways of building it in a message» | sdd-propose · `spec-writing.md` y paso 4 (feature 0306): los enfoques en un mensaje propio en `pair` | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «**Get them describing.** Until you know why they want it, ask open questions, with no example answers attached.» | sdd-grilling · El porqué primero, abierto, si ni el dev ni el proyecto lo dicen | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «Then, if they haven't told you why they want it, even if you can guess, ask about that: one open question in their own terms, with nothing to pick from.» | sdd-grilling · El porqué primero, abierto, si ni el dev ni el proyecto lo dicen | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo elemento de lista — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «Only what they said goes in as theirs. Anything you filled in goes in as your proposal, with your reason.» | sdd-grilling · Lo que elige el agente va como suyo, nunca como algo que el usuario aceptó; lo no contestado, pendiente | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «Echo their request back in your own words, so they can see whether you've got its shape» | sdd-propose · Paso 2: feature y spike anuncian y siguen; las tres líneas del anuncio abren la nota de entendimiento | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo elemento de lista — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «or missing: each section ends with «¿va bien?».» | sdd-propose · Diseño por secciones desde 4 tasks previstas | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «Any choice you make goes in the design as your call, never as something they agreed to.» | sdd-grilling · Lo que elige el agente va como suyo, nunca como algo que el usuario aceptó; lo no contestado, pendiente | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «ones, including any that work against why they want it and any the existing work rules out.» | sdd-grilling · Pensar varias ideas en privado antes de proponer, y quitar las que chocan con el porqué del usuario; y Alternativas reales | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «Recommend one and say why, then ask which way they want» | sdd-grilling · La recomendada con razón del caso; empate → preguntar de qué depende | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «message and explain why the others don't fit; the design comes in the next one.» | sdd-grilling · El número de alternativas lo pone la decisión | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «questions, with no example answers attached.» | sdd-grilling · Descubrimiento abierto, sin recomendación, hipótesis ni menú | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «("Voting closes before the meeting, and two members joined this month. Does someone who joins mid-round get a vote?")» | sdd-grilling · Escena con datos en las decisiones de producto | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «Ask a question only when the answer would change what gets built and neither the request nor the project answers it.» | sdd-propose · `spec-writing.md`, «What the spec covers»: tres montones; answered no se pregunta | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «Never ask what the project or their context already answers, or reopen what they've already decided.» | sdd-propose · `spec-writing.md`, «What the spec covers»: tres montones; answered no se pregunta | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «Say why you're asking: what the answer would change about what you build.» | sdd-grilling · El porqué primero, abierto, si ni el dev ni el proyecto lo dicen | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «talks about outcomes is handing you the how: make those calls and state each in a line.» | sdd-grilling · «Decide tú»: decide método, el descubrimiento queda pendiente | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «change. A proposal they can correct, plus your reason for it, often beats a question.» | sdd-grilling · Lo que elige el agente va como suyo, nunca como algo que el usuario aceptó; lo no contestado, pendiente | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |
| «files and data, or the web. Say what you looked for and what you found.» | sdd-grilling · Buscar fuera antes de preguntar; probarlo en otra versión no cuenta | `skills/sdd-spec-writing/SKILL.md` | sustituida por su reescritura en el mismo párrafo — RED y GREEN `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` |

El RED de estas filas es el de su procedencia: la reescritura no trae guía nueva (decisión 10), y `green.md` lo cita.

## Approach

- A — Reescribir con palabras del kit cada párrafo con prosa literal, regla por regla y en el mismo orden, sin pasar de las palabras de hoy. Cuesta una task de texto y un GREEN de 16 sujetos (~3,75 $).
- B — Quitar los párrafos cuya regla ya dice `sdd-grilling` (una pregunta por turno, el descubrimiento abierto, pensar en amplio) y reescribir el resto. Baja más palabras, pero cada frase que sale sin sustituirla pide su A/B (Art. IX), y `sdd-grilling` no repite todas: más sujetos y riesgo de perder una regla.
- C — Seguir como copia: en la v7.0.2 `kit:upstream` sigue en rojo; subida a la v7.1.0, `kit:copies` la rechaza por el 48 %. No cierra la fila.
- Elegido: A — es el único que deja `kit:upstream` en verde sin quitar reglas; B se puede abrir aparte como recorte, con su A/B.

Lo que fija A: el texto de la regla cambia, la regla no; cada párrafo reescrito conserva sus reglas y sus ejemplos con otros datos (el de la panadería y el de la votación pasan a ejemplos propios); los añadidos del kit dentro de esos párrafos se conservan tal cual; los encabezados se quedan salvo «## First: What Do You Actually Know?», que tiene 35 caracteres.

## Dónde se prueba

- Ninguna línea de 70 caracteres o más literal de la fuente: `moon run kit:upstream` en verde.
- Ningún tramo de 6 palabras literal de `brainstorming` en v7.0.2 ni v7.1.0: el script de la decisión 3, con su salida «0 tramos» guardada.
- Marcas: `grep -c "<!-- kit: "` da 3, todas `incluye` (decisión 6); `dist/skills/sdd-spec-writing/NOTICE` ya no existe tras `kit:build` (decisión 5).
- Registro y avisos: `moon run kit:copies` en verde, con el requisito «Cada fichero de skills/ es copia o propia» de la capacidad `kit-copies` (un fichero en una copia y bajo `own` a la vez falla), y `cli/test/kit/notices.test.ts` en `cli:test`.
- Saldo de palabras: `cli/test/kit/word-budget.test.ts` con el tope en 3282.
- Reglas medidas: `cli/test/kit/measured-rules.test.ts` y el GREEN de sujetos (decisión 10).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-spec-writing/SKILL.md` (`sdd-spec-writing`, `skillMd` y `total`) | 3282 / 3450 | 168 | 3146 (`word-budget.test.ts` → 3146 tras la pasada de fix; decisión 8), `saldo ≤ 0` |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | 0: sin guía nueva (decisión 10) | 0 |
| GREEN | `SCENARIOS="pb pb-p pb-c iq1 a1" N=2` → `suma: 10 sujetos · coste previsto: 2.40 $`; `SCENARIOS="p1 g3 g6" N=2` (sdd-grilling) → `suma: 6 sujetos · coste previsto: 1.35 $` | 3.75 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="pb pb-p pb-c iq1 a1" N=6` → `suma: 30 sujetos · coste previsto: 7.21 $`; `SCENARIOS="p1 g3 g6" N=6` → `suma: 18 sujetos · coste previsto: 4.05 $` | 11.26 |
| Controles tras el último REFACTOR | `SCENARIOS="pb pb-p pb-c iq1 a1" N=1` → `suma: 5 sujetos · coste previsto: 1.20 $`; `SCENARIOS="p1 g3 g6" N=1` → `suma: 3 sujetos · coste previsto: 0.67 $` | 1.87 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="pb pb-p pb-c iq1 a1" N=1` → `suma: 5 sujetos · coste previsto: 1.20 $`; `SCENARIOS="p1 g3 g6" N=1` → `suma: 3 sujetos · coste previsto: 0.67 $` | 1.87 |
| Suma | 80 sujetos | 18.75 |

## Enmiendas

- 2026-12-15 — el tope pasa de 3165 a 3146, lo medido tras la pasada de fix de la revisión final — sin aprobar (aplica literal la decisión 8) — pasada de fix
- 2026-12-15 — «Dónde se prueba» dice tramo de 6 palabras, como la decisión 3, y no de 8 — corrige una contradicción interna de la spec, sin cambiar lo que se mide (el script ya usaba 6) — sin aprobar (aplica literal la decisión 3) — pasada de fix
- 2026-12-15 — los añadidos del kit que llevaban prosa literal de la fuente se reescriben con el cambio mínimo que rompe cada tramo, aunque el Approach decía conservarlos tal cual: la decisión 3 manda sobre ese «tal cual» — sin aprobar (aplica literal la decisión 3) — Task 1
- 2026-12-14 — la fila de «Topes de palabras» lleva el tope medido, 3165, en vez de «lo medido tras la reescritura» — `sdd task done` solo lee números, y la decisión 8 ya fijaba ese valor — sin aprobar (aplica literal la decisión 8) — Task 1

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-14 | aprobada (opción «Apruebo») |
