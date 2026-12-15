---
id: 20261214-195303-feature-0435-spec-writing-own
feature: 0435
title: Walkthrough — sdd-spec-writing pasa a propia
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-15
---

# Walkthrough — sdd-spec-writing pasa a propia

## 1. Cambios realizados

- **Registro** (`b730d1a`): en `upstream.json`, la entrada `copy` de `brainstorming` v7.0.2 → `skills/sdd-spec-writing/SKILL.md` pasa a `concept` de v7.1.0 con su nota, y `skills/sdd-spec-writing/` entra en `own`. `moon run kit:notices` regenera `THIRD_PARTY_NOTICES.md` (fila `concepto`) y borra los dos `NOTICE`.
- **Skill** (`b730d1a` y el cierre): `skills/sdd-spec-writing/SKILL.md` reescrita regla a regla. La línea de origen pasa a «Inspired by `brainstorming` of superpowers (MIT).», salen las 49 marcas de copia (quedan las 3 `incluye`), los ejemplos de la panadería y la votación pasan a uno propio de un rocódromo, y cuatro rótulos de la fuente cambian («Take Stock First», «The request already says…», «It doesn't», «Tie every question»). Ningún tramo de 6 palabras de `brainstorming` v7.0.2 ni v7.1.0 (`evidence/literal-windows.txt`: `0 tramos`, frente a 1237 antes).
- **Tope de palabras** (el cierre): `sdd-spec-writing` baja de 3450 a 3146 en `cli/test/kit/word-budget.test.ts`, lo medido (3282 antes: saldo −136).
- **Evidencia**: `evidence/literal-windows.mjs` y su salida; `green.md` con el RED por procedencia de las 18 reglas medidas y el GREEN de sujetos.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 2,5h
- Esfuerzo real: 1,60 h — reloj de 2 sesiones 13,52 h desde 2026-12-14T19:47Z, sin 715 min de espera al dev-lead (4 esperas)
- Desviación: −0,9 h (−36 %)
- Causa de la desviación: la reescritura salió en dos pasadas guiadas por el script de tramos, y el GREEN, en una sola tanda sin REFACTOR; esperas y huecos: 19:50Z 1 min; 19:58Z 9 min; 20:13Z 21 min; 21:20Z 685 min (la noche)
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado (toda la feature)
- Tokens del hilo: 59.650.477 — claude-opus-5-5 59.650.477
- Tokens de subagentes: 6.689.697 en 6 despachos — Revisor spec 0435 técnica claude-sonnet-5-5 654.254 / 1 min; Revisor spec 0435 dominio claude-sonnet-5-5 653.937 / 1 min; Re-revisión 0435 pasada de fix claude-opus-5-5 1.702.024 / 3 min; Revisor spec 0435 ronda 2 claude-sonnet-5-5 393.907 / 1 min; Final review — Spec axis claude-opus-5-5 2.274.103 / 5 min; Final review — Code axis claude-sonnet-5-5 1.011.472 / 3 min
- Coste de la sesión: 27,56 $ (hilo 23,11 $ + subagentes 4,45 $)
- Review de spec: 2 revisores (dominio y técnica) y segunda ronda de 1 · hallazgos 30, aceptados 29 → review.md
- Coste de sujetos: 5,40 $ en 22 sujetos sonnet — green-propose 2,36 $; green-grilling 1,76 $; fix-interviewer 0,86 $; fix-interviewer-2 0,42 $

## 3. Desviaciones del plan

- La decisión 5 de la spec y el Step 5 del plan atribuyen a `moon run kit:build` la regeneración de `NOTICE` y `THIRD_PARTY_NOTICES.md`; la hace `moon run kit:notices` (`build/notices.ts`), que después reconstruye `dist/`.
- El Step 4 del plan dice que `measured-rules.test.ts` fija el texto de los añadidos del kit en las 18 filas. No es así: con destino «sustituida», ese test solo comprueba que la regla sigue en su origen o que existe su evidencia (`green.md`). El texto de los añadidos lo vigiló la revisión final.
- El Approach decía conservar tal cual los añadidos del kit; los que llevaban prosa literal de la fuente se reescribieron con el cambio mínimo, y la spec lo recoge en «Enmiendas».
- La revisión final pidió la batería del entrevistador (ADR 0042), que el plan no traía: `p2` y `p3` en la pasada de fix.

### Decisiones tomadas sin el dev-lead

- `kit:notices` y no `kit:build` regenera los avisos — `kit:build` solo construye `dist/` — ningún coste: lo comprueba `notices.test.ts`.
- Los añadidos del kit con prosa de la fuente se reescriben con el cambio mínimo que rompe cada tramo de 6 palabras — la decisión 3 manda sobre el «tal cual» del Approach — si es un error, una regla medida pierde fuerza; el GREEN la midió.
- Cuatro rótulos de la fuente cambian — ninguna pieza del repo los cita — si es un error, un enlace roto.
- El tope de palabras de la spec pasa a número (3165 y luego 3146), con su enmienda sin aprobar — `sdd task done` solo lee números y la decisión 8 lo fijaba — ningún coste.
- PB de `pb` y PB-P de `pb-p` se leen como en la 0359; R3, R4 y R6 de `g3` y R11, como no ejercidas, cubiertas por `pb-p` y `g6` salvo R11, que queda sin GREEN directo — si es un error, una regla sin GREEN directo.
- La sesión de revisión (`sdd review session`) salió con 127 tras devolver los ejes; el cierre siguió en el hilo con sus informes — ningún coste.
- I1 del eje Spec rechazado en el texto: las tres frases del kit sí formaban tramo con la fuente (`windows-before.txt:89`; `<HARD-GATE>` de v7.0.2, líneas 270 y 282, al quitar las marcas) — si es un error, tres frases cambian sin necesidad, sin cambio de regla.
- `p3-2` de la batería del entrevistador paró en `sdd-propose` antes de cargar la skill; relanzado, 2/2 — si es un error, una ambigüedad de «la 2» en `sdd-propose` que vuelve en otro `p3`.
- Dos Minor de la re-revisión adjudicados: «drop the weak ones» (tramo de 5 palabras, bajo el umbral de 6) y «Ground to cover» como paráfrasis cercana sin tramo de 6.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 952/952 · cli:typecheck: corrió, 0 errores · cli:test: corrió 3088/3104 (16 skipped) · sobre cf3abfc
- Gate tras la pasada de fix: `moon run kit:test-headless cli:typecheck cli:test --affected --base cf3abfc6a` → kit:test-headless: corrió 952/952 · cli:typecheck: corrió, 0 errores · cli:test: corrió 3088/3104 (16 skipped) · 3 min 30 s · sobre el commit de la pasada de fix, juntado en el cierre
- `moon run kit:notices kit:upstream kit:copies kit:own kit:skill-size` → «Fuentes al día: 47 entradas.» · «Copias al día: 32 ficheros.» · «Skills al día: 140 ficheros.» · todos los `SKILL.md` por debajo de 20000 bytes

### 4.2 Smoke / tests

- Validación en campo: 2026-12-15 · `kit:upstream` en verde sin líneas literales · `literal-windows.mjs` 0 tramos de 6 palabras sobre v7.0.2 y v7.1.0 · 3 marcas, todas `incluye` · sin `NOTICE` en `skills/` ni `dist/` · `word-budget`, `notices`, `measured-rules` y `dist` 148/148 · GREEN 8 escenarios 2/2 (16 sujetos) y batería del entrevistador `p2` 2/2, `p3` 2/2 al relanzar · revisión final Spec y Código sobre cf3abfc, pasada de fix juntada en el cierre y re-revisión opus con todo corregido

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Ninguna línea de 70 caracteres o más literal de la fuente | ejecución real (`moon run kit:upstream`) | «Fuentes al día: 47 entradas.» |
| Ningún tramo de 6 palabras literal en v7.0.2 ni v7.1.0 | ejecución real (`literal-windows.mjs`) | `0 tramos` |
| Marcas: 3, todas `incluye`; sin `NOTICE` tras el build | ejecución real (`grep -c`, `ls`) | 3; sin `NOTICE` |
| Registro y avisos: copia o propia, sin las dos a la vez | ejecución real (`kit:copies`) y suite (`notices.test.ts`) | «Copias al día: 32 ficheros.»; verde |
| Saldo de palabras ≤ 0 | suite (`word-budget.test.ts`) | 3146 ≤ 3146 |
| Reglas medidas | suite (`measured-rules.test.ts`) y ejecución real (GREEN de sujetos) | verde; 8/8 escenarios 2/2, entrevistador 2/2 |

### 4.3 Residuales / deuda generada

- R11 de `sdd-grilling` («Say what you looked for and what you found») queda sin GREEN directo: `g9`, que la mide, arranca `sdd-explore`.
- La fila PB-P de la batería de `sdd-propose` sigue pidiendo los enfoques en el primer turno de `pair`, que la regla de los montones de la 0356 ya no da; viene de la 0359.

## 5. Aprendizajes

- `moon run kit:notices`, no `kit:build`, regenera `THIRD_PARTY_NOTICES.md` y los `NOTICE` → sin destino nuevo: lo dice el comentario de `moon.yml:40`, y la spec lo leyó mal.
- `kit:upstream` busca la prosa literal de un `own` línea a línea, así que cambiar el corte de línea la esconde; la comprobación por tramos de palabras de `evidence/literal-windows.mjs` lo cerró en esta feature → ticket de la feature, para que la tríe la sesión de coordinación (regla 6 de `CLAUDE.md`): `operations.md` y `architecture.md` están en su tope de palabras.

Retro: error que cazaría un chequeo → ticket del kit: `kit:upstream` (`tests/upstream/check.ts`) compara líneas recortadas de 70 caracteres o más, y la revisión de la spec mostró que reajustar el corte deja pasar la misma prosa; un tramo de palabras normalizado lo caza
Retro: documento o skill desmentido → ticket del kit: `sdd review session` salió con 127 tras devolver los ejes Spec y Código y sin escribir su cierre; el `review-session.jsonl` se corta en bloques de razonamiento, sin `result`
Retro: documento o skill desmentido → ticket del kit: la fila PB-P de `tests/batteries/sdd-propose/battery.md` pide los enfoques en el primer turno de `pair`, que la regla de los montones de la 0356 ya no da; la 0359 y esta feature la leyeron como fila vieja

## 6. Adendas
