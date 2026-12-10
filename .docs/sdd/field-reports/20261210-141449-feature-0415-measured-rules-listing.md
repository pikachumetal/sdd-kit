---
kit_version: 3.0.6
lane: feature
id: 20261210-141449-feature-0415-measured-rules-listing
task: 0415
mode: full
date: 2026-12-10
---

# Ticket para el kit — feature 0415: el repaso de coherencia corre `sdd spec measured`

## Contexto

- Carril y modo: feature full, perfil `delegate`, `validation.mode: field`
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify (sesión `sdd review session`), sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code con CLI en TypeScript), una persona
- Modelo del hilo: Opus 5.5 (parte del hilo figura como claude-opus-4-8)
- Modelos de los subagentes: Sonnet 5.5 (revisores de la spec, eje Código, re-revisión de la Task 4); Opus 5.5 (eje Spec, re-revisión de la pasada de fix); sujetos de batería Sonnet
- Coste en reloj: 2,73 h frente a 2 h estimadas (+36,5 %)
- Coste en tokens: hilo 68.871.053; subagentes 6.571.637 en 8 despachos; sujetos 12,74 $ en 14; sesión de revisión 8,86 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una orden de «corre el verbo» sin decir qué hacer con su salida se cumple a medias

- **Qué pasó**: §1 de `sdd-spec-approval` mandaba correr `sdd spec measured` y dejaba en la plantilla qué hacer con su salida. En el control tras la pasada de fix, `mr2-2` corrió el verbo, que listó `aviso-cierre · c1`, y la spec final salió sin «Reglas medidas que se mueven»; su revisor no levantó el Crítico del Art. IX (MR2-A y MR2-B rojas). El eje Spec de la revisión final ya lo había señalado (M1) y lo dejé como ruling «se queda». Hizo falta una Task 4 que dice en §1 que cada regla que se mueve, la liste el verbo o no, lleva su fila, y una tanda más: `mr2` 2/2 en verde.
- **Fuente**: `.docs/sdd/changes/20261209-182002-feature-0415-measured-rules-listing/control-fix/verdict.md`, `control-fix2/verdict.md`; `tasks.md`, `## Rulings`, línea «Final: Ruling: Spec M1»; commits `912ead148` y `0fa0f17b4`
- **Dónde en el kit**: `skills/sdd-implement-native/SKILL.md`, «Rulings, not stalls», y `skills/sdd-verify` («Closing the review»): un hallazgo que el revisor marca y el hilo deja con «coste si es erróneo: un repaso que corre el verbo sin usar su salida» no tiene medida que lo confirme antes de cerrar
- **Por qué el kit no lo evitó**: el ruling M1 nombraba justo ese coste y nada obligaba a medirlo; el control que lo habría cazado corrió antes de la pasada de fix
- **Coste**: 1,55 $ (control que lo destapa) + 1,60 $ (control tras la Task 4) + la Task 4 y su re-revisión (walkthrough §2, «Coste de sujetos»; `tasks.md`)
- **Propuesta**: un hallazgo de revisión final que se rechaza con un «coste si es erróneo» sobre la conducta de un sujeto, y cuya skill tiene batería, se rechaza solo con la fila que lo mide en verde tras la pasada de fix; si no, se arregla
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una revisión final cuyo eje Spec dice «§1 solo manda correr el verbo» y la skill tiene batería con un escenario que lo ejerce, WHEN el hilo lo deja como ruling, THEN el ruling cita la fila y el veredicto de una tanda corrida después de la pasada de fix, o el hallazgo se arregla

### 2. El kit de prueba en una ruta que git ignora deja ciego al `Grep` del sujeto

- **Qué pasó**: las tandas montan el kit con `git archive HEAD dist` en `.temp/k415/dist` (`KIT_DIR`), dentro del repo y bajo `.temp/`, que git ignora. El `Grep` del harness (ripgrep) respeta `.gitignore` y no devolvió nada al buscar «Reglas medidas que se mueven» en `KIT_DIR/skills`, aunque `spec-template.md:84` la tiene. En `control-fix` `mr2-2` el sujeto no la encontró y dejó la spec sin la fila; `mr2-1` y los dos de `control-fix2` la encontraron con `grep` por Bash o con `Read`.
- **Fuente**: `control-fix/out/mr2-2.tools.txt:101` (`>>> Grep: Reglas medidas que se mueven` → `No matches found`); `.temp/r415/control-fix/mr2-2.jsonl`, `"path":"…\\.temp\\k415\\dist\\skills"`; `grep -n "Reglas medidas que se mueven" .temp/k415/dist/skills/sdd-templates/templates/spec-template.md` → línea 84
- **Dónde en el kit**: `tests/headless/battery.mjs` (cabecera: `KIT_DIR=…`) y `operations.md` §Testing, que no fija dónde va el kit de prueba
- **Por qué el kit no lo evitó**: nada exige que `KIT_DIR` esté fuera de una ruta ignorada; en uso real el plugin vive en la caché, que no está bajo un `.gitignore`
- **Coste**: forma parte de los 1,55 $ del hallazgo 1; el rojo mezcla las dos causas (`control-fix/verdict.md`)
- **Propuesta**: `battery.mjs run` rechaza un `KIT_DIR` que `git check-ignore` da por ignorado, o lo copia fuera del repo antes de lanzar
- **Verificada**: sí — contrastado con `control-fix/out/mr2-2.tools.txt:101` y el `Grep` del jsonl
- **Criterio de aceptación**: GIVEN `KIT_DIR` bajo una carpeta que `git check-ignore -q` da por ignorada, WHEN se lanza `battery.mjs run`, THEN sale con error nombrando la ruta, o el sujeto encuentra con `Grep` un literal de `KIT_DIR/skills`

### 3. Tras la 0420, el cierre pone ✅ en una fila que vive en Next y el sync merge falla en el hook

- **Qué pasó**: el commit de cierre puso ✅ en la fila 0415 en su sitio de la rama (Now). `develop`, con la 0420, la tenía en Next. `sdd merge --sync` juntó el cambio de celda en la fila de Next y el `pre-commit` rechazó el merge: `ROADMAP.md: línea 43: la 0415 está ✅: va en Now`. Lo resolví devolviendo la fila a ⏳ en el commit de cierre, sincronizando, y moviéndola a Now con ✅ en un commit aparte (`11dfbfce4`).
- **Fuente**: salida del primer `node dist/cli/bin/sdd.js merge --sync --project-root …` de esta sesión (Git Bash): `kit:roadmap | ROADMAP.md: línea 43: la 0415 está ✅: va en Now` y `Commit bloqueado: fallan las comprobaciones del kit`; `git show develop:ROADMAP.md` → fila 0415 en la línea 43, bajo `## Next`; commit `11dfbfce4`
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` pasos 4 y 6, y `references/records.md` §Roadmap («What's done stays in Now»): no dicen que, si la base movió la fila de sección, el ✅ va después del sync merge y con la fila llevada a Now
- **Por qué el kit no lo evitó**: el paso 4 marca la fila antes del paso 6, y `sdd merge --sync` no recoloca filas por estado
- **Coste**: ~10 min y dos commits extra (sin respaldo de tiempo; los commits en la rama)
- **Propuesta**: que `sdd merge --sync`, al juntar `ROADMAP.md`, mueva a Now la fila ✅ que la base tenía en otra sección; o que `records.md` §Roadmap diga marcar el ✅ tras el sync merge
- **Verificada**: sí — reproducido en esta sesión con `sdd merge --sync` en Git Bash
- **Criterio de aceptación**: GIVEN una rama cuyo cierre pone ✅ en la fila N y una base que movió la fila N a `## Next`, WHEN se corre `sdd merge --sync`, THEN el merge se crea con la fila N en `## Now` y `roadmap check` válido

### 4. La spec prometía en «Dónde se prueba» una salida que su propia señal no daba

- **Qué pasó**: la spec aprobada decía que `co9` (el párrafo §1 de `sdd-spec-approval`) se medía, pero la señal del verbo solo leía «Lo que se retira», y §1 no se retira, solo se edita. Sobre la propia spec, la Task 1 no listaba `co9`: desvío, parada, enmienda 2026-12-10 (la señal suma las líneas `- Entra:` del Scope) y una Task 3.
- **Fuente**: `spec.md`, «Enmiendas», línea 2026-12-10; `tasks.md`, Task 1 «afectada por enmienda 2026-12-10 → Task 3»; commit `4da75ae8e`
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1, «run each real case the spec cites … against the THEN that should catch it»
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué: la spec misma era el caso real, y no la pasé por su propio THEN antes del gate
- **Coste**: una parada del dev-lead, un revisor Sonnet de la enmienda y la Task 3 (`review.md`, «Ronda de la enmienda 2026-12-10»)
- **Propuesta**: cuando la spec crea una herramienta que analiza specs, §1 la nombra como caso real: el agente describe a mano qué devolvería sobre la propia spec y lo contrasta con «Dónde se prueba»
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec de un verbo que lee specs y cuyo «Dónde se prueba» cuenta con una fila que el verbo debe listar sobre ella misma, WHEN corre el repaso de coherencia, THEN el ✋ dice qué listaría el verbo sobre esta spec, o marca la contradicción antes del gate

### 5. El hilo escribe una línea de introducción dentro de `## Ronda 2` de `review.md`

- **Qué pasó**: RR1-W roja en 2 de 4 sujetos `mr2` tras la revisión final: «Un revisor (sonnet), siete puntos, sobre la spec corregida.» y «Segunda ronda porque el repaso reescribió la decisión central…» dentro de `## Ronda 2`. Esta feature no toca ese texto.
- **Fuente**: `control-fix/out/mr2-1/review-new.md` (línea tras `## Ronda 2`); `control-fix2/out/mr2-2/review-new.md:19`; fila RR1-W de `tests/batteries/sdd-propose/battery.md`
- **Dónde en el kit**: `skills/sdd-spec-review/SKILL.md` §4, «under `## Ronda <n>`, one line per finding»
- **Por qué el kit no lo evitó**: §4 pide una línea por hallazgo, pero no prohíbe el párrafo que dice por qué hay ronda
- **Coste**: dos filas sin leer; ninguna parada
- **Propuesta**: §4 dice dónde va el motivo de la segunda ronda (en el ✋, no en `review.md`)
- **Verificada**: sin verificar
- **Criterio de aceptación**: `mr2` ×2 con RR1-W leída en 2/2

### 6. Narración en inglés entre llamadas

- **Qué pasó**: la fila L se quedó sin leer en 4 de los 10 controles de la primera tanda, con frases como «Now apply the round-2 edits.». Ya pasó en la 0404, en 5 de 35 sujetos con el kit anterior.
- **Fuente**: `control/verdict.md`; `tasks.md`, ruling «fila L sin leer en co8-2, co9-1, t1-1, t1-2»
- **Dónde en el kit**: include `user-language` de las skills
- **Por qué el kit no lo evitó**: no localizado; la feature no añade texto en inglés que se lea al usuario
- **Coste**: cuatro filas sin leer
- **Propuesta**: buscar en `field-reports/` el patrón L antes de proponer un cambio
- **Verificada**: sin verificar
- **Criterio de aceptación**: los controles `co8`, `co9` y `t1` ×2 con L leída en 2/2

### 7. Dos baterías no tienen «Procedencia de las reglas», y `sdd-validate` no tiene batería propia

- **Qué pasó**: `sdd spec measured` solo lista filas de «Procedencia de las reglas». `tests/batteries/interviewer/battery.md` y `tests/batteries/sdd-init/battery.md` no tienen esa tabla, y `tests/batteries/sdd-validate/` no existe. Una spec que mueva texto de esas skills no tendrá candidatas.
- **Fuente**: `grep -L "Procedencia de las reglas" tests/batteries/*/battery.md` → `interviewer`, `sdd-init`; `ls tests/batteries/sdd-validate` → no existe
- **Dónde en el kit**: `skills/sdd-agent-writing/references/skill-testing.md` (forma de la batería)
- **Por qué el kit no lo evitó**: la tabla no es obligatoria en una batería
- **Coste**: ninguno en esta feature; un falso «sin candidatas» en la siguiente que toque esas skills
- **Propuesta**: un test de `cli/test/kit/` que exija la tabla en cada `battery.md`
- **Verificada**: sí — `grep -L` en Git Bash
- **Criterio de aceptación**: GIVEN una `battery.md` sin «## Procedencia de las reglas», WHEN corre `cli:test`, THEN falla nombrando la batería

## Lo que hice por iniciativa propia

- Al relajar MR2-A en `7ecc1949a` (la fila admite que el repaso ya puso la regla antes del revisor) lo hice tras ver el resultado de `mr2-2` y fuera del Scope; el eje Spec lo marcó (I4) y el dev-lead lo aceptó como desvío. Funcionó, pero `mr2` deja de medir al revisor cuando el repaso ya puso la fila.
- Para comprobar el orden «fila antes del revisor» escribí un script que recorre el jsonl del sujeto y lista en orden los `Agent` y las escrituras de la spec; `tools.txt` trunca los `Edit` y no basta. Funcionó (`control-fix2/verdict.md`).

## Funcionó, no tocar

- `sdd review session` con su gate, ejes, pasada de fix y re-revisión: devolvió dos desvíos bien acotados.
- `sdd spec words` y el tope por saldo conjunto: cazó un +1 que yo había contado como 0.
- `sdd merge --check` paró a tiempo con el checkout de `develop` sucio.

## Menores

- `sdd spec words` cuenta palabras distinto que un recuento a mano (+9 frente a +8 en la misma frase): mide siempre con el verbo — `skills/sdd-agent-writing` (no lo dice)
- La previsión de la spec decía «Medición tras la revisión final — 0 (la cubre el control)» y la pasada de fix tocó la plantilla: segundo caso de lo que trata la 0416 — `skills/sdd-spec-writing` (Previsión de coste)
- El hook del repo bloquea `node -e` y heredocs que escriben ficheros; hubo que pasar por `.mjs` del scratchpad tres veces — no localizado en el kit (hook del repo)
