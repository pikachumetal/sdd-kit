---
id: 20261209-182002-feature-0415-measured-rules-listing
feature: 0415
title: Walkthrough — El repaso de coherencia lista las reglas medidas que la spec toca
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-10
---

# Walkthrough — El repaso de coherencia lista las reglas medidas que la spec toca

## 1. Cambios realizados

- **Verbo `sdd spec measured`** (`cli/src/spec/measured.ts`, `verbs.ts`, `cli/src/cli/verbs.ts`, `retired.ts`; commits `f4e9b53f7`, `45a50bce2`, `aa587fd51`):
  - Lee la sección «Lo que se retira o cambia de forma» y las líneas `- Entra:` / `- Entra, si el RED lo exhibe:` del Scope; nunca `- No entra:`.
  - Cruza lo que nombran con las filas de «Procedencia de las reglas» de `tests/batteries/*/battery.md`. Una fila sale si su batería es la de una skill tocada, o si su `Regla` u `Origen` cita un fichero tocado (basename, ruta o glob) o un literal entre «» de 4 caracteres o más.
  - Escribe `<batería> · <escenarios> · «<regla>»` por fila, o `sin reglas medidas candidatas`. Sale con 1 sin la sección o con un artefacto inexistente, y con 2 sin `--artifact`. No usa git; acepta `--project-root`.
- **Repaso de coherencia** (`skills/sdd-spec-approval/SKILL.md` §1; commits `1b0c97391`, `912ead148`, `0fa0f17b4`): tras `sdd spec retired`, corre `sdd spec measured --artifact <spec.md>`, y el párrafo acaba con «Each rule that moves, listed by `spec measured` or not, gets its row in «Reglas medidas que se mueven».» (Task 4). Para compensar salen «The reviewers read the spec after this pass, not instead of it.» y «Its message opens with the phase notice.», que ya dicen el Overview y el include `phase-notice`.
- **Plantilla** (`skills/sdd-templates/templates/spec-template.md`; commits `1b0c97391`, `aa587fd51`): la frase que mandaba buscar las filas a mano pasa a «Una por regla que se mueve (candidatas: `spec measured`);». Saldo conjunto de palabras −1 (`sdd-spec-approval` +7, `sdd-templates` −8).
- **Batería de `sdd-propose`** (`tests/batteries/sdd-propose/battery.md`, fila MR2-A; commit `7ecc1949a`): admite también la fila puesta en el repaso tras `spec measured`, antes del revisor.
- **Capacidades**: `cli` (MODIFIED de la lista de verbos y dos ADDED) y `feature-flow` (un AND en «La spec se repasa antes del gate»), con el delta de la spec fusionado con `sdd capability merge` en el cierre. El catálogo «Reglas de la capacidad» de `cli.md` gana las entradas del verbo.
- **`debt.md`**, fila «Lista»: la cierra esta feature en el cierre.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2h
- Esfuerzo real: 2,73 h — reloj de 2 sesiones 21,24 h desde 2026-12-09T17:11Z, sin 1110 min de espera al dev-lead (7 esperas)
- Desviación: +0,73h (+36,5 %)
- Causa de la desviación: dos tasks que el plan no tenía (Task 3, enmienda 2026-12-10; Task 4, fallo de validación) y dos tandas de control más tras la revisión final; las esperas ya van fuera (Esperas y huecos: 17:16Z 4 min; 17:28Z 7 min; 17:57Z 943 min; 09:53Z 2 min; 10:53Z 138 min; 13:24Z 16 min; 13:56Z 1 min)
- Compactación: sí, en la validación (tras la revisión final, antes de la Task 4) → Native
- Modelo del hilo: Opus 5.5, effort no registrado (parte del hilo, 11,3 M tokens, figura como claude-opus-4-8)
- Tokens del hilo: 68.871.053 — claude-opus-5-5 57.557.287; claude-opus-4-8 11.313.766
- Tokens de subagentes: 6.571.637 en 8 despachos — Revisa la enmienda de la spec 0415 claude-sonnet-5-5 358.791 / 1 min; Revisor dominio spec 0415 claude-sonnet-5-5 419.260 / 1 min; Revisor técnica spec 0415 claude-sonnet-5-5 305.890 / 1 min; Re-revisión diff Task 4 0415 claude-sonnet-5-5 256.794 / 1 min; Revisor Ronda 2 spec 0415 claude-sonnet-5-5 620.085 / 1 min; Final review — Code axis claude-sonnet-5-5 767.635 / 2 min; Final review — Spec axis claude-opus-5-5 3.193.763 / 5 min; Re-review final 0415 fix round claude-opus-5-5 649.419 / 2 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-4-8) — con precio: hilo opus-5-5 22,36 $ + subagentes 4,87 $; la sesión de revisión (`sdd review session`) aparte, 8,86 $
- Coste de sujetos: 12,74 $ en 14 sujetos sonnet — control 9,59 $ (10); control tras la pasada de fix 1,55 $ (2); control tras la Task 4 1,60 $ (2) (previsión 7,47 $, ampliada por el dev-lead a ~11,1 $)
- Review de spec: 2 revisores (dominio y técnica, sonnet), segunda ronda sonnet y revisor de la enmienda sonnet · ronda 1: 20 hallazgos, 20 aceptados; ronda 2: 10, 10; enmienda: 10, 9 → review.md

## 3. Desviaciones del plan

- **Enmienda 2026-12-10**, aprobada («1 · Apruebo la enmienda»): sobre esta misma spec, la Task 1 no listaba `co9`, que «Dónde se prueba» prometía, porque §1 no se retira. La señal suma las líneas `- Entra:` del Scope; lo hizo la Task 3.
- **Enmienda de la revisión final**, aprobada («1 · Apruebo las dos y relanzas `mr2` ×2»): `feature-flow` gana el AND del repaso que corre `spec measured`. Sin cambio de código ni de skills.
- **MR2-A relajada tras el control** (`7ecc1949a`), aceptada por el dev-lead como desvío en la misma respuesta. `mr2-2` puso la fila de la regla en el repaso, antes del revisor, y el revisor ya no levantó el Crítico del Art. IX. La fila admite esa segunda salida correcta (regla de la 0173). Consecuencia: cuando el repaso ya puso la fila, `mr2` deja de medir que el revisor detecte su falta; cuando falta, la sigue midiendo (`mr2-1`). Un solo caso: va al ticket, sin fila de deuda.
- **Previsión de sujetos de 10 a 12**: el relanzamiento de `mr2` ×2 tras la pasada de fix, aprobado por el dev-lead en la misma respuesta (fila «Medición tras la revisión final» de la spec).
- **Task 4, fallo de validación**, aprobada («1 · Arreglo en §1 y relanzo `mr2` ×2»): con la frase nueva de la plantilla, `mr2-2` corrió el verbo y dejó sin fila la candidata que listó; su `Grep` no encontró la plantilla en el kit de prueba, que vive en `.temp/` (ignorado por git). §1 pasa a decir que cada regla que se mueve, la liste el verbo o no, lleva su fila. La re-revisión del diff (`sdd-kit:effort-high` + `sonnet`) movió la cláusula a frase propia (`0fa0f17`). Previsión de 12 a 14 sujetos.

### Decisiones tomadas sin el dev-lead

- `dist/` reconstruido con `moon run kit:build` dentro del commit de la task — el pre-commit (`dist.test.ts`) lo exige — coste si es erróneo: ninguno, es salida del build.
- Frase de la plantilla y en §1 solo la orden del verbo — saldo conjunto ≤ 0 (regla 6) — coste si es erróneo: el sujeto no sabe qué hacer con la salida en §1 (lo miden `mr2` y `co9`).
- La verificación lenta (controles) pasa a después de la Task 3 — mide el verbo final — coste si es erróneo: ninguno, mismos sujetos.
- Un fichero citado por ruta y por basename cuenta una vez — sin eso, el Scope de esta spec apagaba las candidatas de `spec-template.md` — coste si es erróneo: una candidata de más.
- `capability merge` re-verificado sobre una copia de `capabilities/` de la base, no de `.docs/sdd` entera — la copia entera tarda más de 120 s por `red/` — coste si es erróneo: ninguno, merge solo lee `capabilities/`.
- Fila L sin leer en `co8-2`, `co9-1`, `t1-1`, `t1-2` (narración en inglés entre llamadas) — preexistente (0404: 5/35 con el kit anterior) — coste si es erróneo: un rojo de idioma sin atribuir; va al ticket.
- Revisión final, se quedan sin cambio: `MeasuredResult` con la forma de `RetiredResult` (C5); `SKILL.md` suelto lista de más (C8); §1 solo manda correr el verbo (M1); `--project-root` sin baterías da 0 (M6); `sectionLines` homónima en dos módulos; sub-bullet sangrado bajo una línea `Entra` — lista de más, que es seguro (decisión 4) — coste si es erróneo: una candidata de ruido o un import que `tsc` rechaza.
- Task 4: sale «The reviewers read the spec after this pass, not instead of it.» de §1 para compensar la frase nueva — el Overview ya fija el orden y ninguna batería la mide — coste si es erróneo: un hilo que lanza la review antes de acabar el repaso.
- Task 4: 2 de 3 hallazgos de la re-revisión aceptados en `0fa0f17` (frase propia al final del párrafo, «la liste el verbo o no»; sale también «Its message opens with the phase notice.», que dice el include `phase-notice`) — `mr2` midió la redacción de `912ead1` — coste si es erróneo: una redacción final sin medir; para el caso listado dice lo mismo.
- Tras la compactación, la Task 4 siguió en Native — queda una sola task — coste: ninguno.
- El resto, en `## Rulings` de `tasks.md`.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 906/906 · cli:typecheck: corrió (sin errores) · cli:test: corrió 2927/2943 (16 omitidos) · sobre `760c442cf`, en la sesión de revisión
- Pasada de fix `aa587fd51`: 5 hallazgos RED→GREEN, pre-commit (`cli:test` y `dist.test.ts`) en verde; re-revisión opus 14 de 16 resueltos, los dos abiertos resueltos por el dev-lead
- Task 4 (`912ead148`, `0fa0f17b4`): `word-budget.test.ts` y `measured-rules.test.ts` 111/111; `sdd spec words` cumple (+7, −8); re-revisión del diff `sdd-kit:effort-high` + `sonnet`, 3 hallazgos, 2 aceptados en `0fa0f17`
- Gate tras la Task 4: `moon run kit:test-headless cli:typecheck cli:test --affected --base 760c442` → kit:test-headless: corrió 906/906 · cli:typecheck: corrió (sin errores) · cli:test: corrió 2936/2952 (16 omitidos) · 3m · sobre `0fa0f17`
- Tests de la feature: Task 1 64/64, Task 2 140/140, Task 3 71/71 (`sdd task done`); `sdd spec words` cumple (+7, −8); `sdd spec retired` 2/2; `capability check` limpio

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · verbo con Vitest (`measured.test.ts`, `cli.test.ts`) y ejecución real sobre esta spec (`measured-output.txt`, lista `co9`) · controles `mr2 co9 co7 co8 t1` ×2 en verde 10/10 (`control/verdict.md`) · `mr2` ×2 tras la pasada de fix: MR2-A y MR2-B rojas en `mr2-2` (`control-fix/verdict.md`) → Task 4 → `mr2` ×2 en verde 2/2, MR2-A a MR2-E leídas (`control-fix2/verdict.md`, kit en `912ead1`; la redacción final `0fa0f17` sin volver a medir) · gate verde · revisión final Spec opus+high y Código sonnet+high sobre `760c442`, pasada de fix y re-revisión opus

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `--help` lista `spec retired\|words\|measured` | suite, `cli.test.ts` | verde |
| Lista las filas de las skills y ficheros tocados, por batería y escenario (y los AND de token, Scope `Entra`, `No entra`) | suite, `measured.test.ts`; ejecución real sobre esta spec, `measured-output.txt` | verde |
| Sin candidatas → `sin reglas medidas candidatas` y 0; sin sección → 1; sin `--artifact` → 2; inexistente → 1 | suite, `measured.test.ts` | verde |
| Criterio de hecho: una spec que mueve un paso de `sdd-validate` → el verbo nombra la regla de la Política de modelos de «The axes» de `sdd-verify` | suite, caso 0404 de `measured.test.ts` | verde |
| El repaso corre el verbo y deja la fila en «Reglas medidas que se mueven» (`feature-flow`) | ejecución real, `mr2` en `control/verdict.md` y `control-fix2/verdict.md`; rojo intermedio en `control-fix/verdict.md` | verde 2/2 |

### 4.3 Residuales / deuda generada

- Las baterías de `interviewer`, `sdd-init` y `sdd-validate` no tienen tabla «Procedencia de las reglas»: el verbo no puede listar sus reglas. Va al ticket.
- Fila L (idioma de la narración) roja en 4 de 10 controles, preexistente. Va al ticket.
- RR1-W roja en 2 de 4 sujetos `mr2` tras la revisión final (`control-fix/` `mr2-1`, `control-fix2/` `mr2-2`): el hilo escribe una línea de introducción dentro de `## Ronda 2` de `review.md`. Esta feature no toca ese texto. Va al ticket con sus dos casos.
- `0fa0f17` sin revisar: el arreglo de la re-revisión de la Task 4 (frase propia al final del párrafo, «la liste el verbo o no», sale «Its message opens with the phase notice.»). `mr2` midió la redacción de `912ead1`.
- El kit de prueba en una ruta ignorada por git deja a `Grep` (ripgrep) sin resultados: un sujeto puede no encontrar una plantilla del kit. Va al ticket.

## 5. Aprendizajes

- Una spec que solo edita un párrafo (no lo retira) no lo nombra en «Lo que se retira»: la señal del verbo necesita el Scope. → spec (enmienda 2026-12-10) y catálogo de `cli.md`.
- Si el repaso pone la fila antes del revisor, una fila de batería que mide al revisor deja de medirlo. → batería de `sdd-propose` (MR2-A) y ticket del kit.
- Una orden de correr un verbo sin decir qué hacer con su salida se cumple a medias: el sujeto corre el verbo y, si no encuentra la plantilla, ignora lo que lista. → §1 de `sdd-spec-approval` (Task 4).

Retro: error que cazaría un chequeo → ticket del kit: `tests/headless/battery.mjs` monta el kit de prueba en `KIT_DIR` bajo `.temp/`, que git ignora, y el `Grep` (ripgrep) del sujeto no ve sus plantillas; en `control-fix` `mr2-2` buscó «Reglas medidas que se mueven» en el kit, no la encontró y dejó la spec sin la fila
Retro: documento o skill desmentido → ticket del kit: §4 de `sdd-spec-review` pide que cada ronda de `review.md` lleve solo líneas `**Aceptado**`/`**Rechazado**`, y el hilo escribe una línea de introducción en `## Ronda 2` (RR1-W roja en 2 de 4 sujetos `mr2`)

## 6. Adendas
