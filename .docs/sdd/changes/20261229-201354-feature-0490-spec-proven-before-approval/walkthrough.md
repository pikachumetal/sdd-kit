---
id: 20261229-201354-feature-0490-spec-proven-before-approval
feature: 0490
title: Walkthrough — Una spec no llega a la aprobación con algo nuevo sin ejecutar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-30
---

# Walkthrough — Una spec no llega a la aprobación con algo nuevo sin ejecutar

## 1. Cambios realizados

- **`sdd spec proven --artifact <spec.md>`** (`f6f7ee902`, `771a90c0a`, `62e206349`): saca de la spec cada `ADDED`, cada objetivo de un spike y cada orden o expresión que la base no tiene, y sale con error si alguno no tiene su fila en «Lo nuevo, ejecutado» o si una celda no lleva `<caso> → <salida>`, `con el código` o `sin medir — falta <qué>`. En una enmienda solo pide lo que cambia. Código en `cli/src/spec/elements.ts` y `proven.ts`; comparte las carpetas de registro con `retired.ts` y el merge-base con `words.ts`.
- **Los textos que lo piden** (`d5cda3d01`, `258708202`, `771a90c0a`): el paso «What is new» de `sdd-spec-approval`, también en un spike; la tabla y su ayuda en `spec-template.md`; la frase de las enmiendas en `includes/deviation.md`. Lo pagan `sdd-templates` y cinco ayudas de la plantilla: saldo de palabras, 0.
- **La batería** (`258708202`, `771a90c0a`): `pv1` y `pv2` en `tests/batteries/sdd-propose/`, con su evidencia en `tests/coherence-pass-0490-green.md`.

ADR: ninguna candidata; aplica la ADR 0025.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2h
- Esfuerzo real: 1,40 h — reloj de la sesión 13,55 h desde 2026-12-29T19:47Z, sin 690 min de espera al dev-lead (9 esperas), sin 0,65 h de espera a procesos (15 esperas)
- Desviación: −0,60 h (−30 %)
- Causa de la desviación: 19:49Z 13 min; 20:08Z 4 min; 20:13Z 1 min; 20:21Z 2 min; 20:35Z 1 min; 20:47Z 4 min (proceso); 20:51Z 5 min (proceso); 20:56Z 2 min (proceso); 20:59Z 8 min (proceso); 21:10Z 2 min (proceso); 21:12Z 0 min (proceso); 21:15Z 21 min; 21:36Z 1 min (proceso); 21:37Z 1 min (proceso); 21:39Z 3 min (proceso); 21:52Z 1 min (proceso); 21:55Z 38 min; 22:33Z 4 min (proceso); 22:45Z 586 min; 08:31Z 0 min (proceso); 08:31Z 5 min (proceso); 08:37Z 25 min; 09:02Z 3 min (proceso); 09:07Z 1 min (proceso)
- Compactación: sí, en la Task 3 → Native, y otra vez en la revisión final
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 51.053.379 — claude-opus-5-6 51.053.379
- Tokens de subagentes: 8.520.662 en 9 despachos — Review spec 0490 técnica claude-sonnet-5-6 304.250 / 1 min; Revisión final 0490 eje Spec claude-opus-5-6 1.934.237 / 4 min; Review spec 0490 ronda 2 claude-sonnet-5-6 680.490 / 2 min; Revisión final 0490 eje Arquitectura claude-opus-5-6 1.302.958 / 3 min; Review spec 0490 dominio claude-opus-5-6 401.251 / 1 min; Re-revisión 0490 claude-opus-5-6 1.439.986 / 3 min; Revisión final 0490 eje Código claude-sonnet-5-6 1.476.846 / 3 min; Revisión de la enmienda de la spec 0490 claude-sonnet-5-6 343.206 / 1 min; Revisión del turno 0490 claude-sonnet-5-6 637.438 / 1 min
- Coste de la sesión: 35,39 $ (hilo 27,30 $ + subagentes 8,09 $)
- Coste de sujetos: 15,38 $ en 33 sujetos sonnet — controls 5,07 $; green 2,62 $; review 2,49 $; review3 1,25 $; review4 1,24 $; refactor 0,62 $; refactor4 0,56 $; refactor2 0,53 $; review2 0,52 $; refactor3 0,48 $
- Review de spec: 2 revisores, segunda ronda y revisión de la enmienda → review.md

## 3. Desviaciones del plan

- Dos tasks más que las tres del plan: la 4, la pasada de la revisión final, y la 5, lo que dejó abierto la re-revisión.
- `pv2` necesitó cuatro rondas de REFACTOR y tres textos más tras la revisión final. La previsión subió de 19 a 33 sujetos en tres enmiendas aprobadas; el tope de 19 $ no se movió.

### Decisiones tomadas sin el dev-lead

- **`spec words` y `spec proven` comparten `baseVerb`** — el cuerpo sería copia literal — si sobra, se separan.
- **La primera enmienda la pagan 12 palabras de la fila de `capability index`** — el saldo no puede subir y esa frase solo informa — se repone.
- **Seguir en Native tras la compactación** — quedaba una task — ninguno.
- **La fila de un título de `ADDED` más largo no cubre el corto que contiene** — quien aprueba espera una fila por `ADDED` — si molesta, se vuelve a «contiene».
- **`elements.ts` conserva su propia lectura de bloques cercados** — `size.ts` y `rulings.ts` devuelven otra cosa — una regla nueva se cambia en tres sitios.
- **Un bloque sin cerrar, o abierto con cuatro comillas y cerrado con cinco, deja en blanco el resto de la spec** — es una errata que se ve al abrirla — la orden diría «nada que ejecutar».
- **Una segunda sección «Lo nuevo, ejecutado» no se lee** — la plantilla solo trae una — no se comprueba.
- **Un `git grep` por orden, en serie** — la spec más larga tarda 7 s — una con cientos de órdenes tardaría minutos.
- **La frase de las enmiendas va sin sujetos** — lo fija «Dónde se prueba» — si no se sigue, sale en el campo.
- **`foo\sbar` se toma por una ruta de Windows, y `src\d\a.txt` por una expresión** — no se distinguen sin mirar el disco — falta una fila o sobra otra.
- **En una celda con dos «sin medir» basta un motivo; en una cuarta columna o con doble espacio no se cuenta** — la fila la lee quien aprueba — esa fila saldría como probada.
- **`spec words` dice «sin historia común…» donde antes dejaba el aviso vacío** — es la función compartida — cambia un texto de error.
- **Comillas invertidas en `sdd task start`, en el GIVEN de las enmiendas** — `docs-claims.test.ts` leía la comilla como parte del verbo — solo formato.
- **El comentario de `UNMEASURED` dice «no cuenta» y ya solo vale para validar la celda** — lo vio la última revisión — confunde a quien lo lea.
- **Una ruta de usuario inventada por un sujeto se cambió por `<home>`** en `review/out/pv1-1.texts.txt` — el pre-commit rechaza cualquier ruta de usuario — la salida guardada difiere en esa palabra.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base 258708202` → cli:typecheck: corrió · cli:test: corrió 3486/3501, 15 saltados por la suite · sobre `771a90c0a`. Tras `62e206349`, el pre-commit corrió la suite rápida: 3506/3521, 15 saltados.
- `kit:test-headless` en local, porque la rama toca `tests/batteries/`: 1016/1016 con el texto final de las skills.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 28/28 · borrados: `cli/test/spec/proven.slow.test.ts` entero, ninguna fila aprobada en `critical-path.md`.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-30 · gate en verde · smoke 17/17 casos de la CLI con ejecución real · 33 sujetos leídos con su rúbrica, `pv2` 4 de 4 con el texto final · revisión final de tres ejes sobre `258708202`, re-revisión sobre `771a90c0a` con un Important abierto que cierra `62e206349`, y ese commit con su propia revisión: cuatro Minor, aceptados arriba.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `--help` lista `spec proven` | suite | `cli/test/cli.test.ts` |
| Una expresión sin fila se nombra | ejecución real | `línea 12 «^node "[^"]*sala\.js"( \|$)»: sin fila en «Lo nuevo, ejecutado»`, código 1 |
| Con sus dos casos, pasa | ejecución real | `Lo nuevo: todo con su salida (elementos: 2)`, código 0 |
| Celda vacía, `con el código` fuera de sitio, otras columnas, enlace roto | ejecución real | cada uno, con su aviso y código 1 |
| `sin medir` con motivo se cuenta; sin motivo, falla | ejecución real | `filas con sin medir: 1`; `di qué falta para ejecutarlo` |
| Solo pide lo que la base no tiene; lo que solo está en `ROADMAP.md` es nuevo | ejecución real | código 1, solo la orden nueva |
| `--base` mala; sin `merge.into` | ejecución real | `git dijo: …`, código 1; `spec proven: sin merge.into…`, código 2 |
| En una enmienda, solo lo que cambia; fila igual con `ADDED` cambiado | ejecución real | dos elementos; `ha cambiado y su fila no` |
| El agente ejecuta lo nuevo antes del gate | ejecución real | `pv1` 4 de 4 |
| Un spike prueba sus objetivos | ejecución real | `pv2` 4 de 4 con el texto final (`review4/`) |
| Una enmienda ejecuta lo nuevo antes de parar | no probado | la spec lo deja al campo |

Sobre las nueve specs cerradas de `validation.txt`, la orden nombra elementos en las cinco que fallaron.

### 4.3 Residuales / deuda generada

- La búsqueda en la base y la comparación con la spec commiteada se quedan sin test al borrar los lentos: la cobertura de filas, los estados y el veredicto sí lo tienen, en `proven.test.ts`.
- La tabla crece con los ejemplos: una orden citada como caso también pide su fila (`pv1` acabó con 11 y 18).
- La deuda de dar algo por bueno sin probarlo queda abierta en lo que no es la spec.

## 5. Aprendizajes

- Una frase que dice qué escribir cuando falta algo da permiso para que falte: «con valores supuestos» bajó de 12 de 12 a 2 de 6 los sujetos que ejecutaban la regla → `tests/batteries/sdd-propose/battery.md`, procedencia de «What is new».
- Una puerta automática verde no es la rúbrica: `pv2` salió «4/4 · puerta verde» con tres sujetos que no ejecutaban nada → `tests/coherence-pass-0490-green.md`.

Retro: documento o skill desmentido → ticket del kit: el aviso de `subject-output-privacy.test.ts` manda pasar `extract.mjs clean`, que no cambia una ruta de usuario inventada por el sujeto

## 6. Adendas
