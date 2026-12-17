---
kit_version: 3.2.1
lane: feature
id: 20261217-113054-feature-0441-closing-tools-split
task: 0441
mode: spike
date: 2026-12-17
---

# Ticket para el kit — feature 0441: spike que parte en órdenes el guion, los documentos y la gate de un proyecto consumidor

## Contexto

- Carril y modo: feature, carril spike, perfil `delegate`, ejecución Native.
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-tdd, sdd-validate, sdd-verify, sdd-archive y sdd-feedback.
- Proyecto: este repo del kit. El spike mide, en solo lectura, los transcripts de un proyecto consumidor (monorepo con moon, un equipo pequeño).
- Modelo del hilo: Opus 5.5, effort no registrado.
- Modelos de los subagentes: Opus 5.5 con `sdd-kit:effort-high` en el eje Spec y en la re-revisión.
- Coste en reloj: 0,84 h frente a 1,1 h estimadas.
- Coste en tokens: 27.651.549 en el hilo y 3.570.206 en 2 subagentes; 15,23 $ en total.

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un `Ruling:` estrechó dos decisiones del dev-lead sin parar ni enmendar

- **Qué pasó**: la spec recogía dos decisiones del dev-lead:
  - «las mixtas, como la 1229, van a la 3.2.x»;
  - la 1133, «aparte con la nota del hueco».

  En la Task 1 dejé la 1229 fuera de la muestra, porque su transcript estaba en otra carpeta, y lo registré como `Ruling:`. La 1133 entró en n y en la mediana de los totales, solo marcada con †. El eje Spec devolvió los dos como Important («decisión del dev-lead cubierta a medias»).
- **Fuente**: `tasks.md` de la 0441, `## Rulings` (el ruling de la muestra de la Task 1) y la línea `Revisión final:` (6 Important). El walkthrough de la 0441, §4.2.
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Deviations and rulings». Allí, estrechar una línea de «Decisiones tomadas con el dev-lead» es desvío, no ruling.
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. El ruling se escribió con un motivo técnico («el transcript está en otra carpeta») y no lo contrasté con la lista de decisiones del dev-lead. Nada en `sdd task done` ni en el ledger cruza un `Ruling:` con esas decisiones.
- **Coste**: 2 de los 6 Important y su parte de la pasada de fix, juntada en el cierre. Los minutos por hallazgo van sin respaldo.
- **Propuesta**: que la línea `Ruling:` del ledger exija una cuarta parte: `toca decisión del dev-lead: no | <línea>`. Con `<línea>`, `sdd task done` la rechaza y manda a «Deviations». Si se hace, la regla de «Deviations» pasa al paso donde se decide y sale de su sitio actual.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec cuyas «Decisiones tomadas con el dev-lead» meten la feature X en la muestra. WHEN el ledger tiene `Task 1: Ruling: X queda fuera de la muestra — …`. THEN `sdd task done` falla y pide una enmienda o una parada.

### 2. La «Verificación» del plan parafraseó una decisión de la spec y perdió su condición

- **Qué pasó**: la decisión 8 de la spec mide el ahorro como «la mediana, en las features que la corren». La Verificación de la Task 2 decía solo «minutos ahorrados por feature con la cuenta». La research sacó la mediana sobre toda la muestra y concluyó «0 min» en todos los candidatos. El eje Spec lo devolvió como Important `contradicts`. Con la métrica de la spec, salen 5,2 y 14,5 min.
- **Fuente**: `plan.md` de la 0441, la Verificación de la Task 2. `spec.md` de la 0441, la decisión 8. `research.md` de la 0441, §4 antes y después del cierre (`379d9ec` frente al merge `82ae1f1e2`).
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`, «Task Structure» («copies the signatures, tables and texts it needs»), y `plan-template.md`, el bloque «Verificación».
- **Por qué el kit no lo evitó**: la regla pide copiar los textos que la task necesita, pero no dice que una métrica o un umbral de la spec se copie literal en la Verificación. La paráfrasis pasó la autorrevisión del plan.
- **Coste**: 1 Important y la reescritura de §4 de la research. Los minutos van sin respaldo.
- **Propuesta**: que la autorrevisión del plan («Self-Review», punto 1) compare cada métrica o umbral de la spec con su copia en la Verificación de la task. Una paráfrasis cuenta como hueco. Es una frase más en el punto 1, que sustituye a «points to the task and the test or measurement row».
- **Verificada**: sí — contrastado con `skills/sdd-plan-writing/SKILL.md`, «Self-Review» punto 1, que no lo pide.
- **Criterio de aceptación**: GIVEN una spec con «la mediana, en las features que la corren». WHEN la Verificación del plan dice «la mediana por feature». THEN la autorrevisión lo marca como hueco antes de ejecutar.

### 3. La research citó a medias una regla del kit y la dio por incumplida

- **Qué pasó**: la research decía que una feature del consumidor re-verificó tras `sdd merge --sync` «sin que la regla lo pidiera». Contaba ese caso como «la regla existía y no se aplicó». Pero `closing-suite` pide también correr entera la suite unitaria si la base trae código. El revisor lo cazó, y lo comprobé con `--raw`: tras el `--sync` corrió esa suite.
- **Fuente**: `research.md` de la 0441, §3.3 en `379d9ec` frente al merge. `skills/sdd-archive/references/closing-suite.md:29`.
- **Dónde en el kit**: `skills/sdd-templates/templates/research-template.md` (§3, Medidas).
- **Por qué el kit no lo evitó**: la plantilla no pide citar literal la regla del kit que una research da por incumplida, ni comprobarla en la versión que usaba el consumidor. Parafraseé de memoria una regla de dos condiciones.
- **Coste**: 1 Important. Sin él, el caso habría llegado al triaje como primer caso de «la regla existía y no se aplicó».
- **Propuesta**: una línea en el bloque de ayuda de §3 de la plantilla: «una regla del kit que la research da por incumplida va citada literal, con ruta y versión de la caché que cargó el proyecto». Va en la plantilla, no en la skill (ADR 0014).
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una research que afirma «la regla R no se aplicó». THEN lleva la cita literal de R con su ruta y su versión, y el eje Spec la contrasta.

### 4. Metí Minors en la pasada de fix sin `review.minors: fix`

- **Qué pasó**: la pasada de fix incluyó tres Minor (la línea de resumen, la clave de la gate y el `matchAll` de los avisos). Al releer `closing-the-review.md` vi que, sin la clave, se difieren, y los deshice antes del commit.
- **Fuente**: `.docs/sdd/sdd-kit.json`, sin clave `review`. `skills/sdd-verify/references/closing-the-review.md`, punto «Minor».
- **Dónde en el kit**: `skills/sdd-verify/references/closing-the-review.md`.
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. Leí la referencia después de empezar a arreglar, no antes como manda «Closing the review».
- **Coste**: ~5 min de deshacer y relanzar `orders.mjs`. Lo respalda la línea `Final: minor (deferred)` del ledger, en `tasks.md`.
- **Propuesta**: ninguna nueva. La regla ya está en el paso. Es el primer caso: se busca un segundo en `field-reports/` antes de abrir fila.
- **Verificada**: sí — contrastado con `skills/sdd-verify/SKILL.md`, «Closing the review» («the first thing in this step is to read…»).
- **Criterio de aceptación**: GIVEN un proyecto sin `review.minors`. WHEN vuelve la revisión final con Minors. THEN el ledger los lleva como `minor (deferred)` y el diff de la pasada no toca sus líneas.

## Lo que hice por iniciativa propia

- Un flag `--raw <regex>` en el script de medida, que imprime los comandos en bruto solo en la terminal. Sirvió para comprobar los dos «no verificado» del revisor sin escribir nombres del dominio en ningún fichero de un repo público. Funcionó.
- Buscar los transcripts de una feature también en la carpeta del checkout de la integración, filtrando por `gitBranch`. Recuperó una feature que la 0440 había perdido.

## Funcionó, no tocar

- El eje Spec en opus con effort high cazó 6 Important reales en un spike sin tests. Tardó 7 min y costó 2,35 M tokens.
- La re-revisión en opus resolvió los 6 en 2 min y señaló 3 Minor nuevos, dos de ellos frases de la research que el fix había dejado falsas.
- `sdd merge --sync`, seguido de la suite unitaria sobre el merge, el push de la rama con su CI y `sdd merge --push`, encadenó sin fricción.

## Menores

- Relanzar `steps.mjs` de la 0440 reescribió sus `out/` con LF. Hubo que devolverles el CRLF a mano. — no localizado (script de una carpeta de cambio, no del kit)
- `sdd id next --reserve` solo imprime el id, sin decir si quedó publicado en el remoto. — `cli/` del verbo `id next`
