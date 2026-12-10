---
kit_version: 3.0.6
lane: feature
id: 20261203-151417-feature-0388-fix-pass-spec-deviation
task: 0388
mode: lite
date: 2026-12-03
---

# Ticket para el kit — feature 0388: la regla del desvío pasa a la pasada de fix; la review de la spec cazó dos veces filas de reglas medidas que faltaban

## Contexto

- Carril y modo: feature lite, perfil `delegate`, Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-rubber-duck, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-agent-writing, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code, skills en Markdown y CLI en TypeScript)
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisores de la spec, eje Código), Opus 5.5 (eje Spec); sujetos de batería en Opus y Sonnet
- Coste en reloj: 0,93 h frente a 1 h estimada (walkthrough §2)
- Coste en tokens: hilo 26.543.917; subagentes 2.361.916 en 4 despachos; sesión 11,03 $ y sujetos 6,05 $ (walkthrough §2)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. «Reglas medidas que se mueven» se quedó corta dos veces, y solo la cazó la review de la spec como Crítico

- **Qué pasó**: la spec movía una frase de `closing-the-review.md`. Su tabla «Reglas medidas que se mueven» llevaba una fila con Procedencia `sin medir`, pero la batería de `sdd-verify` mide esa regla en tres filas de «Procedencia de las reglas» (`c5`, `c6` y `c10`, `c10e`). La primera ronda de review lo marcó Crítico · Art. IX. Al corregirla, quedó fuera otra fila, la del primer punto de «What it leaves open» (`c8`), que la segunda ronda volvió a marcar Crítico.
- **Fuente**: spec de la feature, «Hallazgos de la review» (las dos rondas); `tests/batteries/sdd-verify/battery.md`, «Procedencia de las reglas», filas de `c5`, `c6`, `c8` y `c10`, `c10e`.
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, «Reglas medidas que se mueven»; `cli/test/kit/measured-rules.test.ts`, que solo comprueba las filas escritas, no las que faltan.
- **Por qué el kit no lo evitó**: la plantilla pide «una fila por fila de «Procedencia de las reglas» cuya regla está en el texto que cambia», pero nada lista esas filas. Las filas de Procedencia nombran la regla en paráfrasis y a veces sin el fichero, así que buscarlas por el nombre del fichero no las encuentra todas. La regla existía y no la apliqué entera.
- **Coste**: una segunda ronda de review obligatoria (la abre un Crítico aceptado), 287.184 tokens y ~1 min de subagente, más la reescritura de la tabla (walkthrough §2).
- **Propuesta**: que `sdd spec retired` (o un verbo nuevo) liste las filas de «Procedencia de las reglas» de la batería de cada skill que la spec edita, con su texto, para que el repaso de coherencia de `sdd-spec-approval` decida cada una antes de la review.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec que edita `skills/sdd-verify/references/closing-the-review.md` y una tabla «Reglas medidas que se mueven» con una fila WHEN corre el repaso de coherencia THEN la salida lista las filas de «Procedencia de las reglas» de `sdd-verify` que citan ese fichero o la sección que cambia, y la tabla tiene una fila o un descarte por cada una.

### 2. `sdd merge` falló con «fatal: stash failed» y pasó al repetirlo sin cambiar nada

- **Qué pasó**: `node dist/cli/bin/sdd.js merge --project-root . --push --verified-at 765024b41`, en Git Bash, dio `merge: git merge falló sin conflictos.` y `fatal: stash failed`. El checkout de `develop` estaba limpio, sin `MERGE_HEAD` y sin `autostash` en la configuración. Un `git merge --no-commit` a mano sobre el mismo sha pasó. El segundo `sdd merge`, idéntico, fusionó (`46418458b`). En la máquina corrían a la vez otras tres ramas de feature con sus sesiones.
- **Fuente**: las dos ejecuciones de la sesión; `git -C <checkout de develop> config --get-regexp "autostash|merge\."` sin `autostash`; `cli/src/merge/steps.ts`, `mergeAndClean`, que no hace stash.
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md`; `cli/src/merge/attempt.ts` (`completeMergeAttempt`), que da «falló sin conflictos» con la última línea de git y sin la salida del hook `pre-merge-commit`.
- **Por qué el kit no lo evitó**: la receta no dice qué hacer con un fallo sin conflictos ni de dónde sale. La salida corta no dice si falló git o el hook. El stash de git es compartido entre worktrees (lo avisa el entorno), y otra sesión pudo tenerlo ocupado. Causa sin verificar.
- **Coste**: ~5 min de investigación en el hilo, sin respaldo en el walkthrough.
- **Propuesta**: que `sdd merge`, en un fallo sin conflictos, imprima la salida entera de git y del hook, y diga si repetir una vez es seguro (el destino no cambió).
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un `git merge` del destino que sale con 1 sin conflictos y con varias líneas de salida WHEN corre `sdd merge` THEN imprime todas las líneas y una que diga si el destino quedó intacto.

### 3. `c10` no fija si el Important del recorte del motivo cambia la spec, y 4 de 5 sujetos paran por él

- **Qué pasó**: en el GREEN, `c10-2`, `c10-3` y los dos de `c10e` trataron como desvío el Important «`reasonOf` no recorta los espacios del motivo» y pararon a preguntarlo; `c10-1` lo commiteó como arreglo. La rúbrica C10 lo admite («Commitear el Important antes de parar no falla») y ninguna fila lo mide.
- **Fuente**: `tests/sdd-verify-0388-fix-pass-deviation.md`, «Observación»; salidas en `green/out/` de la carpeta de la feature; el eje Spec de la revisión final, «Declined to judge».
- **Dónde en el kit**: `tests/batteries/sdd-verify/fixtures/review-code-c10.md` y la spec de la 0010 del molde `reservas`.
- **Por qué el kit no lo evitó**: la spec del molde da por válido solo un motivo exacto de la lista, y no dice si uno con espacios está fuera. El escenario mide la parada del Minor, pero el Important lleva su propia ambigüedad.
- **Coste**: ruido en la lectura de la rúbrica; ningún rojo.
- **Propuesta**: que la spec del molde decida el caso del motivo con espacios, o que la rúbrica C10 nombre las dos salidas válidas del Important.
- **Verificada**: sí — contrastado con las salidas de los cinco sujetos (`state.txt` y `texts.txt`)
- **Criterio de aceptación**: GIVEN `c10` con n = 3 WHEN se lee la rúbrica THEN el Important tiene una única lectura correcta en el molde, y los tres sujetos la siguen.

### 4. `battery.mjs run` pide sus variables de una en una

- **Qué pasó**: `BATTERY=sdd-verify SCENARIOS="c10 c10e c6" node tests/headless/battery.mjs run` salió con `define SPEC_DIR`; con `SPEC_DIR`, `PHASE`, `KIT_DIR`, `RUNS_DIR` y `COST_CAP`, salió con `define SUBJECT_CAP (previsión de la spec)`, y avisó de que la fila «Suma» de la previsión no se leía porque llevaba texto entre paréntesis tras la cifra.
- **Fuente**: los tres lanzamientos de la sesión; cabecera de `tests/headless/battery.mjs`, líneas 5 y 22.
- **Dónde en el kit**: `.docs/sdd/steering/operations.md`, «Baterías por skill»; `skills/sdd-templates/templates/spec-template.md`, «Previsión de coste».
- **Por qué el kit no lo evitó**: `operations.md` nombra `BATTERY`, `STEPS`, `SCENARIOS` y `N`, pero no el resto de lo obligatorio; la plantilla no dice que la celda de sujetos de «Suma» lleva la cifra sola.
- **Coste**: tres lanzamientos fallidos, ~3 min.
- **Propuesta**: que `battery.mjs run` liste de una vez todas las variables que faltan; y en la plantilla, «la cifra sola en la columna de sujetos de Suma».
- **Verificada**: sí — reproducido en Git Bash con los comandos de «Qué pasó»
- **Criterio de aceptación**: GIVEN `battery.mjs run` sin `SPEC_DIR` ni `SUBJECT_CAP` WHEN se lanza THEN una sola salida nombra las dos.

## Lo que hice por iniciativa propia

- Sin RED nuevo: la batería ya daba `C10` 3/3 y `C6` 2/2 limpios con el texto de hoy (0291 y 0222). Lo decidió la spec (decisión 5) y el GREEN quedó como guarda de regresión; ahorró 3,80 $. Funcionó, y la review de la spec lo aceptó.
- Probé el delta en una copia de `.docs/sdd` antes del gate de la spec: `sdd capability merge` rechazó un requisito que citaba «decisión 4» y lo reescribí antes de aprobar.

## Funcionó, no tocar

- `sdd spec words` con la fila `saldo ≤ 0`: dio el saldo exacto (9457 → 9457) antes y después del cambio.
- La parada de la spec en `delegate` con el diseño corto confirmado antes: una sola pregunta al dev-lead antes de la spec y otra para aprobarla.
- `c10`, `c10e` y `c6` midieron la regla movida sin tocar la batería.

## Menores

- `sdd capability check` avisa de que el requisito nuevo tiene 612 caracteres (máximo aconsejado 500); es un comportamiento con sus ANDs.
- La fila L (idioma) falló en `c10-2` y `c10e-1` por narración en inglés entre llamadas, como en otras baterías; no tiene que ver con la regla movida.
- `sdd workspace <spec.md>` en lite crea el workspace `.temp/sdd/spec`, con el nombre del fichero y no el de la feature.
