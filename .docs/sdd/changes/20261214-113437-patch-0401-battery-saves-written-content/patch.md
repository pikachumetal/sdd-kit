---
id: 20261214-113437-patch-0401-battery-saves-written-content
task: 0401
title: Patch — la batería guarda lo que escribe el sujeto junto a `tools.txt`
type: patch
solution: dev-lead
status: done
created: 2026-12-14
branch: patch/0401-battery-saves-written-content
commit: 6b68c94e3
---

# Patch 0401 — la batería guarda lo que escribe el sujeto junto a `tools.txt`

Validación: agente, «Perfil delegate» (petición del dev-lead) — campo (`validation.mode: field`): es una herramienta de las baterías del repo; lo miden sus tests y un sujeto real, y el uso real lo cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe las salidas de `tests/headless/extract.mjs` (`sdd capability index`, 2026-12-14).

## 1. Síntoma

Fila 0401 del roadmap, del triaje del [ticket de la feature 0386](../../field-reports/20261203-164726-feature-0386-critical-path-file-and-duplicates.md) §2, con el segundo caso en el [de la 0312](../../field-reports/20261104-162918-feature-0312-annotate-real-copies.md) y el del `Agent` en el [de la 0395](../../field-reports/20261204-144724-feature-0395-review-findings-to-walkthrough.md) §4: `describe` de `tests/headless/extract.mjs:94` devuelve la ruta de un `Write`, la carpeta del sujeto se borra al acabar, y una fila que juzga lo que escribe el sujeto se lee sacando el contenido del `.jsonl` con un script (~15 min en la 0386; en la 0312, el Important del eje Spec). Del `prompt` de un `Agent`, `tools.txt` solo guarda sus cabeceras `##`.

## 2. Solución fijada

Del dev-lead, en la petición: «Propuesta: un out/<etiqueta>.writes.md con la ruta y el contenido de cada Write y Edit (también los denegados) y el prompt de cada Agent; lo escrito con cp o printf >> queda fuera», con la forma de la salida abierta y perfil delegate; la fila 0401 trae la misma propuesta. Lo que da por existente, comprobado: `save` de `tests/headless/lib.mjs:397` guarda `state`, `tools` y `texts` en `s.OUT` pasando cada uno por `extract.mjs`, cuya guarda de privacidad (`write`, líneas 69-73) para la salida con la identidad de git de la máquina o el email de la cuenta.

## 3. Fix

- **Fichero(s)**: `tests/headless/extract.mjs`, `tests/headless/lib.mjs`, `cli/test/kit/interviewer-transcript.test.ts`, `cli/test/kit/headless/lib.test.ts`, `.docs/sdd/steering/operations.md`
- **Cambio**: `extract.mjs` gana el modo `writes`: una sección `## <herramienta> · <ruta o tipo · descripción>` por cada `Write`, `Edit` y `Agent`, con el contenido (de un `Edit`, `old_string` y `new_string`; de un `Agent`, el `prompt`) en un bloque de código, todo por la misma limpieza (`<run>`, `<home>`, `<user>`) y la misma guarda. `save` de `lib.mjs` lo guarda en `<salida>/<etiqueta>.writes.md`.
- **Decisiones**:
  - El fichero, su nombre y lo que lleva, y que `cp` o `printf >>` quedan fuera — dev-lead
  - Un `Write` o `Edit` con `is_error` en su resultado se guarda con `· error: <primera línea del resultado>` en la cabecera: cubre la denegación y el fallo de la herramienta («File has not been read yet», visto en el sujeto real de §4) — dev-lead (forma de la salida delegada en la petición)
  - Sin ningún `Write`, `Edit` ni `Agent`, no se escribe `writes.md`: un fichero vacío por sujeto sería ruido en las salidas commiteadas — dev-lead (forma de la salida delegada en la petición)
  - La valla del bloque es más larga que cualquier racha de `` ` `` del contenido, para que un `.md` con bloques de código no cierre el suyo — dev-lead (forma de la salida delegada en la petición)
- **No entra**: `readings.txt` de `battery.mjs verdict` no admite citas de `writes.md` (`subjectOutput`, `battery.mjs:261`); el alcance de la petición no nombra `battery.mjs`. Lo escrito por un subagente del sujeto no está en el stream del sujeto.

## 4. Verificación

- Fila propuesta: ninguna: los tests son de `cli:test` (`cli/test/kit/`), fuera del alcance del camino crítico.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → verde · borrados: ninguno (el check no da `fuera:`)

RED antes del fix (copia en el scratchpad de la sesión): `pnpm exec vitest run test/kit/interviewer-transcript.test.ts test/kit/headless/lib.test.ts` → `Tests  8 failed | 93 passed (101)`, los 8 nuevos (extract sale con 2, modo desconocido; `ENOENT … a-1.writes.md`). Tras el RED, un test cambió: «deja un Write denegado y lo marca» espera `· error:` en vez de `· denegado:`, porque el sujeto real enseñó que `is_error` también marca un fallo de la herramienta, no solo una denegación.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | GIVEN un sujeto que hace `Write` de `critical-path.proposed.md` en su scratchpad WHEN acaba THEN su contenido se lee en `out/` sin abrir el `.jsonl` | ✅ test «deja la ruta, limpia, y el contenido entero de un Write» y «save guarda en writes.md lo que escribió el sujeto» |
| 2 | Edit con texto viejo y nuevo; prompt entero de un `Agent`; `Write` con error marcado; contenido con ```` ``` ````; sin escrituras, nada; nombre de git de la máquina → sale con 3 | ✅ 6 tests en `interviewer-transcript.test.ts`, 1 en `lib.test.ts` |
| 3 | Sujeto real: `claude -p --model haiku --output-format stream-json` que hace `Write` de `critical-path.proposed.md`, dos veces, y `extract.mjs writes` sobre su `.jsonl` | ✅ la ruta y el contenido literal; en la segunda tanda, el primer `Write` sale `· error: <tool_use_error>File has not been read yet…` y el segundo sin marca · no probado: una denegación de permisos real, que en esta máquina no se dio (el scratchpad está permitido); el test de §2 la cubre con un `is_error` del mismo formato |
| 4 | `pnpm exec vitest run test/kit/interviewer-transcript.test.ts test/kit/headless` | ✅ `Tests  413 passed (413)`, tras la revisión |

Revisión (un revisor `sonnet`, `sdd-kit:effort-medium`): sin camino que salte `clean` ni la guarda; cinco menores, arreglados los cinco:

- Una línea sin parsear sin ninguna escritura dejaba un `writes.md` con solo la línea `!!!` — arreglado: sin escrituras no sale nada (la línea ya está en `tools.txt`); test «una línea sin parsear sin ninguna escritura no saca nada».
- Un resultado con `is_error` y sin texto no marcaba el error — arreglado: `error: (sin mensaje)`; test «marca el error de un resultado sin mensaje».
- `operations.md` solo nombraba el error de `Write` y `Edit`, y un `Agent` también se marca — arreglado el texto.
- El test de privacidad pasaba en vacío sin `user.name` en la máquina — arreglado con `it.skipIf`: sale saltado.
- Sin test del camino de fallo de `saveWrites` — añadido «save no deja writes.md con la identidad de la máquina, y el sujeto sale con error».

El pre-commit del fix dio dos rojos de la rama, arreglados antes del commit: `word-budget.test.ts` (`operations.md` medía 21005 sobre un tope de 20978; se recortó la frase nueva) y `git-env.slow.test.ts` (el test de privacidad llamaba a `git` sin `env` limpio; ahora usa `gitUserConfig` de `privacy.ts`).

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 948/948 · cli:typecheck: verde · cli:test: corrió 3050/3066 (16 saltados) · 245 s

Validación en campo: 2026-12-14 · THEN «un sujeto que hace `Write` de `critical-path.proposed.md` en su scratchpad deja su contenido legible en `out/` sin abrir el `.jsonl`»: `extract.mjs writes` por ejecución real sobre el stream de dos sujetos haiku (caso 3), y el guardado en `out/<etiqueta>.writes.md` por suite (`lib.test.ts`, con `extract` simulado) · gate de cierre en verde · no probado: una tanda real de `battery.mjs run` que deje el fichero en `out/`, y una denegación de permisos real. Lo prueba la próxima tanda de una batería y el uso real vía `sdd-feedback`.

## 5. Tiempo (ligero)

- Estimación: 0,6 h + 0,08 h del gate de cierre (280 s, patch 0414)
- Inicio: 2026-12-14T11:34Z
- Esfuerzo real: 0,49 h — reloj de la sesión 0,49 h desde 2026-12-14T11:34Z, sin 0 min de espera al dev-lead (0 esperas)
- Coste de sujetos: 0,015 $ en 2 sujetos haiku — la comprobación del caso 3
