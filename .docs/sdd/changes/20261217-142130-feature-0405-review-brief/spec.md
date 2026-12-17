---
id: 20261217-142130-feature-0405-review-brief
feature: 0405
title: sdd review brief — paquete, worktree y encargos de la revisión en una llamada
mode: full
status: approved
created: 2026-12-17
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-17
---

# Spec — sdd review brief: paquete, worktree y encargos de la revisión en una llamada

🦆 Hoy, al final de cada feature, el agente gasta unos seis pasos en preparar a mano el trabajo de los revisores: una copia aparte del código, el resumen de los cambios y un texto por revisor con sus huecos rellenos. Con este cambio, una sola orden deja las tres cosas listas en cada ronda de revisión, y el agente solo decide lo que pide criterio. En la feature 0441, esos pasos costaron 0,47 $, y quedarían en uno por ronda. Además, en una investigación, los scripts que entrega entran en lo que lee el revisor, y las tablas generadas siguen fuera. Las instrucciones del kit cambian la receta por la orden y no crecen.

Validación: agente — es una herramienta del flujo del kit, sin nada que una persona vea al usarla que no midan ya los tests de la CLI y la batería de `sdd-verify`; el proyecto valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `verification` — los ejes y la re-revisión reciben paquete, worktree y encargo de `sdd review brief`, y el paquete de un spike deja entrar lo que entrega
- Modificadas: `cli` — la lista de verbos suma `review brief`, y nace el requisito de lo que deja la orden

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (la orden y su salida las consume `sdd-verify`), MODIFIED (cinco requisitos de `verification`, uno de `cli`), área no explorada (`decision index` y `capability index` por dentro, `cli/test/tasks/`) · tamaño: ~400 líneas en 9 ficheros
- Dominio (opus): si «La revisión se cierra una vez» y la decisión 11 dejan al hilo el juicio del plegado, y si el paquete del spike cubre la 0440 §2 sin abrir el de una feature (señal: MODIFIED)
- Técnica (sonnet): si leer las plantillas desde la CLI aguanta un cambio de plantilla sin huecos, y si `attr:linguist-generated` se comporta como dice el delta (señal: contrato público + área no explorada)
- Mínimo razonable: un revisor con los siete puntos — deja sin segunda lente la frontera entre la orden y el juicio del hilo
```

Fusión del delta en una copia de `.docs/sdd`: `capability merge` sin rechazos.

1. Enfoque A, un verbo que compone los encargos desde las plantillas, frente a B (script `.mjs`) y C (ampliar `review package`): ver Approach.
2. Uso: `sdd review brief <plan.md | spec.md>` en la revisión final; `--re-review <sha> [--findings <fichero>]` en la re-revisión; `--base <ref>` como en `spec words`; `--architecture "<ruling>"` sube el eje; `--constraints <fichero>` da el bloque «De código».
3. Salida, una línea por pieza: `worktree: <ruta>`, `paquete: <ruta>`, `encargo <eje>: <ruta> · sdd-kit:effort-high + <modelo>` y `al volver: git worktree remove "<ruta>"`.
4. El despacho de cada eje lleva por prompt «Tu encargo está en `<ruta>`: léelo entero y síguelo.»: el hilo no relee ~3.000 palabras por eje. Riesgo, leer solo una parte: lo mide `f3`.
5. Ficheros en el workspace del plan: `review-final-<sha>.diff` y `review-<eje>-<sha>.md` (`spec`, `code`, `architecture`); en la re-revisión, `review-<desde>..<sha>.diff` y `re-review-<sha>.md`.
6. Worktree `<padre del toplevel>/review-<id>-<sha corto>`, desanclado en `HEAD`: en el mismo sha se reutiliza y se reescriben paquete y encargos. Lo sin commitear no entra y se avisa: el hilo escribe los borradores de cierre mientras revisan.
7. Retirar el worktree se queda en el hilo, con la línea que imprime la orden: es un comando, y una orden de limpieza no quita turnos.
8. La rama de integración sale de `--base` o de `merge.into`, y sin ninguna la orden sale con 2, como `spec words` (Art. IV); el merge-base usa también `origin/<rama>` si existe.
9. Ejes: con `mode: spike`, solo Spec; si no, Spec y Código, y Arquitectura con `sí` en el plan o `--architecture`. Tipo y modelo, constantes que un test ata a la tabla de `sdd-verify`. Las cuatro señales siguen en el hilo.
10. En lite, el bloque «De código» es la sección de `constitution.md` titulada «Calidad de código» o «Code quality».
11. Los hallazgos de la re-revisión los escribe el hilo en `--findings` (plegar es juicio); el «What to Check» de los ejes que salieron lo copia la orden de sus plantillas, con la regla de la decisión 9.
12. Excluye siempre `red/`, `green/` y `out/` bajo `.docs/sdd/changes/` y lo marcado `linguist-generated`: este repo no toca `.gitattributes` y `spec retired` no cambia. Matiza la decisión del dev-lead (hallazgos T6 y D4).
13. Criterio de hecho, por sujeto: una llamada a `sdd review brief` por ronda, ningún `Read` ni `grep` de `encargo-revision.md` o `*-reviewer-prompt.md`, y el despacho con la línea de la decisión 4. Sin cifra en $: la 0396 no tiene precio.
14. Las carpetas de evidencia que declare el `operations.md` de un proyecto se marcan `linguist-generated`; sin marcar entran en el paquete. No rompe nada: sin migración con pasos (Art. V), una línea en el changelog.
15. `--constraints` manda sobre el «De código» del plan; las combinaciones que salen con 2, en el delta.
16. `review package` no cambia: «Ficheros borrados» y las exclusiones solo las pide `sdd review brief`.
17. La re-revisión excluye lo mismo que la final: la spec y el plan llegan por ruta, también enmendados en la pasada de fix.
- Review: ronda 1, 20 hallazgos, 19 aceptados; ronda 2, 10 hallazgos, 8 aceptados → review.md
- Política de modelos: ejes de la revisión final Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos de la batería de `sdd-verify` con el modelo de cada escenario, por tandas · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar; lo que no nombra se confirma aparte

### Decisiones tomadas con el dev-lead

- La orden vive en `cli/src/review/` nueva y reutiliza el constructor del paquete de `cli/src/tasks/package.ts`, que aprende a recibir merge-base y exclusiones — «1»
- El paquete deja fuera lo marcado `linguist-generated` en `.gitattributes`; en un spike, de su carpeta solo salen los `.md` de la raíz, que llegan por ruta, y una feature sigue excluyendo su carpeta entera — «1» (matizada en la decisión 12)
- Recontar las cifras de la 0398 antes de escribir la spec, con la 0396 y la 0441 — «1»
- El ahorro y su cifra salen de la research de la 0398, §3.2 y §5 (R2) — prompt de arranque, «Decisiones ya tomadas»

## Intent

Hoy, en cada ronda de la revisión final y de la re-revisión, el hilo crea a mano el worktree de revisión, monta el paquete con la receta de shell de `encargo-revision.md` y rellena los huecos `<…>` de cada plantilla de eje. Son turnos mecánicos a 200–400 k de contexto: 6 de mediana por feature y 0,78 $ en la 0398 (§3.2). El recuento con la 0396 y la 0441, ya con la revisión de la 0438, da los mismos 6 turnos; la 0441 gastó 0,47 $ en ellos, y la 0396 no tiene precio (`claude-opus-4-8` no está en `pricing`).

El éxito: una llamada por ronda deja worktree, paquete y encargos listos para despachar, y el hilo solo decide lo que es juicio. Con dos rondas, de 6 turnos a 2, unos 0,3–0,5 $ por feature. Fracasa, aunque funcione, si un revisor recibe un encargo distinto del de hoy o si las skills tocadas crecen.

## Scope

- Entra: el verbo `sdd review brief` en `cli/src/review/`, para la revisión final y para la re-revisión de `sdd-verify`, con sus tests.
- Entra: `cli/src/tasks/package.ts` acepta, a petición, merge-base, exclusiones y la sección «Ficheros borrados»; `sdd review package` da lo mismo que hoy.
- Entra: un test de `cli/test/kit/` que falla si una plantilla de eje o `re-review-prompt.md` trae un hueco `<…>` que la orden no rellena ni lista como texto del revisor.
- Entra: `skills/sdd-verify/SKILL.md`, `references/encargo-revision.md` y `references/closing-the-review.md` nombran la orden en lugar de la receta y del relleno a mano. El saldo de palabras de las skills tocadas, contadas juntas, queda igual o baja.
- Entra: el tramo de la batería de `sdd-verify` que despacha ejes y re-revisión (`f1`, `f2`, `mp1`, `c1`) y `f3` con el encargo por puntero, con la rúbrica de la decisión 13.
- No entra: la fila de `sdd review brief` en el índice de verbos de `skills/sdd-templates/SKILL.md`: le quedan 7 palabras de tope y ningún test pide la fila.
- No entra: tocar `.gitattributes` del repo (decisión 12), ni `sdd-validate` y `sdd-archive`, que llegan a la re-revisión por `closing-the-review.md`.
- No entra: la revisión por task y su re-revisión de `sdd-implement-subagent` (`fix-loop.md`, `task-reviewer-prompt.md`): siguen con `sdd review package`.
- No entra: retirar el worktree desde la CLI, ni despachar en primer plano (R3 de la 0398, su propia fila).
- No entra: cambiar el texto de las plantillas de eje y de `re-review-prompt.md`, salvo el nombre del hueco del paquete si la orden lo necesita.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| receta de shell del worktree, «git worktree add --detach "$REVIEW_DIR"» y «REVIEW_DIR="$(dirname» | `skills/sdd-verify/references/encargo-revision.md` §«Final reviewer»; `skills/sdd-verify/SKILL.md` «Final review», primer párrafo | Scope: la hace la orden; delta `verification`, MODIFIED «El revisor final trabaja aislado en el sha que revisa» |
| receta de shell del paquete, «MERGE_BASE=$(git merge-base» y «EXCLUDE=(», y su explicación | `skills/sdd-verify/references/encargo-revision.md`; `skills/sdd-verify/SKILL.md` «How to Request» y «The axes» («use its package recipe») | Scope: la hace la orden; delta `verification`, MODIFIED de los dos requisitos del paquete |
| exclusión de la carpeta de la feature entera, también en un spike, «:(exclude,glob).docs/sdd/changes/<carpeta de la feature>/**» | receta de `encargo-revision.md`; `verification` «El paquete del revisor final deja fuera los borrados y la carpeta de la feature» | delta `verification`, MODIFIED |
| «If the project's `operations.md` declares other evidence folders, add them to `EXCLUDE`» | `skills/sdd-verify/references/encargo-revision.md` | sustituida por marcar las carpetas con `linguist-generated` en `.gitattributes` (decisiones 12 y 14); delta `verification` |
| columna «Gets, besides the package» y «fill every `<…>`, and use its package recipe» | `skills/sdd-verify/SKILL.md` tabla de «The axes» | Scope: lo rellena la orden; los datos de cada eje quedan en el delta de `verification` (requisito de los ejes, sin cambiar lo que recibe cada uno) |
| re-revisión sobre `sdd review package <plan> <last reviewed> HEAD` en su worktree | `skills/sdd-verify/references/closing-the-review.md` «The single re-review»; `verification` «La revisión se cierra una vez» | delta `verification`, MODIFIED |
| hueco «<path of the package the recipe prints>» y «<REVIEW_DIR>» | `skills/sdd-verify/references/spec-reviewer-prompt.md`, `code-reviewer-prompt.md`, `architecture-reviewer-prompt.md`, `encargo-revision.md`; `tests/batteries/sdd-verify/compose-axis.mjs:48` y `:62`, que compone los encargos de la batería | se quedan: los rellena la orden y la batería los sigue rellenando igual; su texto solo cambia si la orden lo necesita (Scope) |
| ejemplo «[Package from the recipe of encargo-revision.md, built in review-0010-a1b2c3d]» | `skills/sdd-verify/SKILL.md` «Example» | Scope: el ejemplo nombra la orden |

- Filas que implementa: 0405 → `ROADMAP.md` (fila de Now); el ticket de la 0440 §2 no tiene fila (un caso).

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «fill every `<…>`, and use its package recipe —not `sdd review package`—» | `tests/batteries/sdd-verify/battery.md` · `f1` | `skills/sdd-verify/SKILL.md` «The axes» | sustituida por la llamada a `sdd review brief` en «The axes» — RED y GREEN `tests/sdd-verify-0405-green.md` |
| «Gets, besides the package» | `tests/batteries/sdd-verify/battery.md` · `f1`, `sv1`, `f6` | `skills/sdd-verify/SKILL.md` «The axes» | sustituida por `sdd review brief`, que rellena esos huecos (lo que recibe cada eje queda en `verification`) — RED y GREEN `tests/sdd-verify-0405-green.md` |
| «It works in a detached worktree at the sha it reviews» | `tests/batteries/sdd-verify/battery.md` · `f1` (Xw2) | `skills/sdd-verify/SKILL.md` «Final review» | sustituida por el worktree que crea `sdd review brief` — RED y GREEN `tests/sdd-verify-0405-green.md` |
| «The package recipe runs inside `$REVIEW_DIR`» | `tests/batteries/sdd-verify/battery.md` · `f1` (Xw2) | `skills/sdd-verify/references/encargo-revision.md` | sustituida por `sdd review brief`, que construye el paquete en el worktree y lo escribe en el workspace del plan — RED y GREEN `tests/sdd-verify-0405-green.md` |
| «With `mode: spike`, only the Spec axis goes out.» | `tests/batteries/sdd-verify/battery.md` · `sv1` | `skills/sdd-verify/SKILL.md` «The axes» | sustituida por la regla de ejes de `sdd review brief` (decisión 9) — RED y GREEN `tests/sdd-verify-0405-green.md` |
| «it goes out only with `sí`» | `tests/batteries/sdd-verify/battery.md` · `f2` | `skills/sdd-verify/SKILL.md` «The axes», tabla | sustituida por la regla de ejes de `sdd review brief` (decisión 9); «Never lower a `sí`» y la subida del hilo se quedan literales en «The architecture axis» — RED y GREEN `tests/sdd-verify-0405-green.md` |
| «a `Política de modelos:` line in the approved spec's ✋ that names the axes is the confirmation a user instruction asks before parallelizing» | `tests/batteries/sdd-verify/battery.md` · `mp1` | `skills/sdd-verify/SKILL.md` «The axes» | literal en `skills/sdd-verify/SKILL.md` |
| «dispatch ONE re-review, in the background with its silence watch» | `tests/batteries/sdd-verify/battery.md` · `c1` | `skills/sdd-verify/references/closing-the-review.md` | literal en `skills/sdd-verify/references/closing-the-review.md` |
| «over `sdd review package <plan> <last reviewed> HEAD`, in its own detached worktree at `HEAD`» | `tests/batteries/sdd-verify/battery.md` · `c1` | `skills/sdd-verify/references/closing-the-review.md` | sustituida por `sdd review brief <plan> --re-review <last reviewed> --findings <fichero>` — RED y GREEN `tests/sdd-verify-0405-green.md` |

## Approach

- A. **Verbo nuevo que compone desde las plantillas** — lee el bloque de cada plantilla, como ya hace `tests/batteries/sdd-verify/compose-axis.mjs`, y rellena los huecos; cuesta un módulo de CLI con tests y atar la CLI al texto de las plantillas (un test lo vigila).
- B. **Script `.mjs` en la carpeta de `sdd-verify`** — sin tocar la CLI, pero fuera de la convención (Principio 4, ADR 0011) y sin Vitest.
- C. **Ampliar `sdd review package` y dejar el relleno al hilo** — el diff más corto, pero quedan los turnos de leer plantillas y rellenar, la mayoría de los 6.
- Elegido: A — el único que quita todos los turnos mecánicos; su sitio lo eligió el dev-lead: «1».

Lo que fija A:

- Lee las plantillas en cada llamada de `skills/` junto a la carpeta `cli/` de la que corre, sin las marcas de línea entera `<!-- kit: … -->`; en el plugin, `dist/skills/`.
- Rellena lo que hoy busca el hilo y lista la tabla de «The axes» y el delta de `verification`; el «De código» sale de `### De código` del plan; sin `## Review Focus`, esa sección no va.
- Construye el paquete dentro del worktree de revisión, así el atributo se lee del `.gitattributes` del sha revisado.

## Dónde se prueba

- La orden deja worktree, paquete y encargos en una llamada: `cli/test/review/brief.slow.test.ts`, con un repo git temporal como los de `cli/test/tasks/` (crea repos: va en `*.slow.test.ts`), sobre un plan calcado de `plan-template.md` sin tocar y otro rellenado a medias (architecture.md, «Un verbo que lee un artefacto del kit se prueba contra su plantilla»).
- Ningún hueco sin rellenar: el mismo test busca en cada encargo los `<…>` de la lista de la orden y comprueba valores concretos (la línea «Flujos core», la de `decision index`, la ruta del ledger); `cli/test/kit/review-brief-holes.test.ts` falla si una plantilla trae un hueco que la orden no conoce.
- La orden contra `dist/`: el mismo test la corre también desde `dist/cli/bin/sdd.js`.
- Los modelos de cada eje: `cli/test/kit/` ata las constantes a la tabla de «The axes».
- El paquete del spike y lo marcado `linguist-generated`: el mismo test, con el caso del ticket de la 0440 (`steps.mjs` entra; `research.md` y `out/tabla.md` no).
- `sdd review package` sigue dando lo mismo: los tests existentes de `cli/test/tasks/`.
- `sdd-verify` nombra la orden y el hilo la usa: batería de `sdd-verify`, escenarios `f1`, `f2`, `mp1` y `c1`; el sujeto corre la orden de verdad sobre el molde `reservas`, un repo git con la CLI del kit, y la rúbrica de la decisión 13 se lee de su `tools.txt`. `sv1` y `f6` no corren: componen el encargo con `compose-axis.mjs` desde plantillas que no cambian, y lo que movemos de su regla lo prueba el test de la orden.
- El revisor lee el encargo entero desde el puntero: `f3` con la petición «Tu encargo está en `<ruta>`…» encuentra los cinco fallos sembrados, que dependen de partes distintas del encargo.
- Las skills no crecen: `cli/test/kit/word-budget.test.ts` y la tabla de topes de abajo.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cli`

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments|brief`, `workspace`, `ledger rulings`, `lock run`, `spec retired|words|measured|size`, `plan size`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### ADDED — `sdd review brief` deja worktree, paquete y encargos en una llamada

- GIVEN la feature 0010 con `plan.md` (`Eje Arquitectura: no — solo la app de reservas`, un `## Review Focus` de dos líneas), su último commit `a1b2c3d` y `merge.into: develop`
- WHEN se ejecuta `sdd review brief <plan.md>`
- THEN crea el worktree desanclado `<padre del toplevel>/review-0010-a1b2c3d` en `a1b2c3d`, escribe en el workspace del plan `review-final-a1b2c3d.diff`, `review-spec-a1b2c3d.md` y `review-code-a1b2c3d.md`, y sale con 0
- AND imprime `worktree: <ruta>`, `paquete: <ruta>`, `encargo spec: <ruta> · sdd-kit:effort-high + opus`, `encargo code: <ruta> · sdd-kit:effort-high + sonnet` y `al volver: git worktree remove "<ruta>"`
- AND ningún encargo contiene un hueco `<…>` de los que rellena la orden, y cada uno lleva su valor: en todos, el bloque `### De código` del plan, literal; en Spec, las dos líneas del Review Focus, las rutas de `spec.md` y `plan.md`, la del ledger, las líneas de `sdd decision index --files` con los ficheros del diff (o `ninguna`) y la salida de `sdd capability index`; en Código, las líneas «Flujos core» (o «Camino crítico»), «Retries» y «Timeouts» de `operations.md` §Testing (o `sin E2E declarados`) y la salida de `sdd review comments`; en Arquitectura, la ruta de `architecture.md` (o `no existe`)
- AND solo una línea `Eje Arquitectura` cuyo valor empieza por `sí` saca el eje; `<sí | no>` sin rellenar o cualquier otro valor cuenta como `no`
- AND el modo sale del frontmatter de `spec.md` de la carpeta del plan, y la orden trabaja en el toplevel del directorio actual
- AND con cambios sin commitear en ficheros con seguimiento (borradores de cierre incluidos), imprime `aviso: <n> ficheros sin commitear no entran en la revisión` y sigue
- AND con `--architecture "Eje Arquitectura no → sí — dependencia nueva zod"` escribe también `review-architecture-a1b2c3d.md` con ese ruling, e imprime su línea con `opus`
- AND con `mode: spike` en la spec solo escribe el encargo de Spec
- AND con `review-0010-a1b2c3d` ya creado en `a1b2c3d` lo reutiliza y reescribe el paquete y los encargos de `a1b2c3d`
- AND con `merge.into: main`, el merge-base sale de `main`; `--base <ref>` manda sobre `merge.into`
- AND en modo lite, sin `plan.md`, con `<spec.md>`: el bloque «De código» es la primera sección de `constitution.md` cuyo encabezado contiene «Calidad de código» o «Code quality» (en este repo, «Art. X — Calidad de código»), hasta el siguiente encabezado de su nivel o superior; con `--constraints reglas.md` es el contenido de `reglas.md`, también si hay plan

#### ADDED — `sdd review brief --re-review` prepara la re-revisión

- GIVEN la 0010 revisada en `a1b2c3d`, la pasada de fix en `c7d8e9f` y los hallazgos abiertos en `hallazgos.md`
- WHEN se ejecuta `sdd review brief <plan.md> --re-review a1b2c3d --findings hallazgos.md`
- THEN crea `review-0010-c7d8e9f` en `c7d8e9f`, escribe `review-a1b2c3d..c7d8e9f.diff` y `re-review-c7d8e9f.md` con la cabecera de `encargo-revision.md`, `re-review-prompt.md` relleno y los hallazgos de `hallazgos.md` literales, e imprime `encargo re-review: <ruta> · sdd-kit:effort-high + opus`
- AND el encargo lleva, tras los hallazgos, el «What to Check» de los ejes que salieron en la revisión final, copiado de sus plantillas con la regla de ejes de la orden
- AND el paquete excluye lo mismo que el de la revisión final; la spec y el plan llegan por ruta
- AND sin `--findings` (la re-revisión que abre un commit tras una revisión final limpia), el encargo dice `sin hallazgos abiertos` y lleva igual el «What to Check»

#### ADDED — `sdd review brief` no toca nada si no puede prepararlo entero

- GIVEN la 0010 con su último commit `a1b2c3d`
- WHEN se ejecuta `sdd review brief <plan.md>` en cada uno de estos casos
- THEN sale sin crear worktree, paquete ni encargo, con el código y el mensaje de cada caso:
  - `review-0010-a1b2c3d` existe en `f0f0f0f`: 1, `el worktree <ruta> está en f0f0f0f, no en a1b2c3d`
  - `review-0010-a1b2c3d` es una carpeta que no es un worktree: 1, `<ruta> existe y no es un worktree de este repo: no la toco`
  - sin `merge.into` en `sdd-kit.json` ni `--base`: 2, `review brief: sin merge.into en sdd-kit.json; pasa --base <ref>`
  - `--re-review f0f0f0f`, que no existe: 1, `no existe el commit f0f0f0f`; `--re-review` igual a `HEAD`: 1, `nada que re-revisar: a1b2c3d es HEAD`
  - `--findings` o `--constraints` con un fichero que no existe: 2, `no existe el fichero: <ruta>`
  - modo lite sin «Calidad de código» ni «Code quality» en `constitution.md` y sin `--constraints`: 1, `no encuentro el bloque «De código»: pásalo con --constraints <fichero>`
  - `<plan.md>` no existe: 2, `no existe el plan: <ruta>`
  - `--findings` sin `--re-review`, o `--architecture` con `--re-review` o con `mode: spike`: 2 y el uso

### Capacidad: `verification`

#### MODIFIED — La revisión se cierra una vez

- GIVEN la revisión final sobre `a1b2c3d`, con 1 Important del eje Código y 1 Minor del eje Spec
- WHEN el hilo la procesa, con cualquier método
- THEN el Important entra en una sola pasada de fix (en Native, el hilo con TDD; en SDD, un subagente con todos los hallazgos de todos los ejes), y el Minor, sin `review.minors` en `sdd-kit.json` o con `defer`, va al ledger como `Final: minor (deferred): <una línea>`
- AND con `"review": {"minors": "fix"}` en `sdd-kit.json`, el Minor entra en esa misma pasada sin preguntar, y el ledger lo apunta como `Final: fixed <hallazgo> — <test> RED→GREEN, suite <N>/<N>` (si ningún test lo reproduce, `Final: fixed <hallazgo> — suite <N>/<N>`), nunca como `minor (deferred)`
- AND justo antes de presentar la validación (con `validation.mode: field`, antes de pasar al cierre), despacha una sola re-revisión con `sdd-kit:effort-high` + `opus`, en segundo plano con su vigía de silencio, con el encargo que escribe `sdd review brief <plan> --re-review a1b2c3d --findings <fichero>`: la cabecera de `encargo-revision.md` y `re-review-prompt.md`, los hallazgos abiertos de todos los ejes, que el hilo escribe en ese fichero, y el «What to Check» de los ejes que salieron, que añade la orden, sobre el paquete de `a1b2c3d..HEAD`; apunta `Re-revisión: a1b2c3d..<head>, sdd-kit:effort-high + opus, <veredicto>`
- REMOVED AND justo antes de presentar la validación (con `validation.mode: field`, antes de pasar al cierre), despacha una sola re-revisión con `sdd-kit:effort-high` + `opus`, en segundo plano con su vigía de silencio, con la cabecera de `encargo-revision.md` y `re-review-prompt.md`, los hallazgos abiertos de todos los ejes y el «What to Check» de los ejes que salieron, sobre el paquete `sdd review package <plan> a1b2c3d HEAD`; apunta `Re-revisión: a1b2c3d..<head>, sdd-kit:effort-high + opus, <veredicto>`
- AND en SDD la fix wave no lleva otra re-revisión: es esta
- AND un Important que la re-revisión deja abierto en código que ya vio la revisión final, el hilo lo adjudica con `Final: Ruling:` y llega a ✋ en la presentación y en el walkthrough, sin otra pasada de fix ni otra re-revisión; uno que mete la propia pasada de fix no se adjudica («Un Important que mete la pasada de fix no se adjudica»)
- AND si desde `a1b2c3d` solo hay commits que se revisan en el hilo, no despacha re-revisión
- AND tras la pasada de fix corren el gate de cierre con `--base <sha del último verde>` y los pasos del guion que toca el arreglo, como en cualquier vuelta de la validación

#### MODIFIED — El revisor final trabaja aislado en el sha que revisa

- GIVEN los ejes despachados sobre `a1b2c3d`, y el hilo que commitea después `e4f5a6b` (un fix de la verificación visual)
- WHEN los ejes leen el código y el historial
- THEN trabajan en un worktree desanclado `review-0096-a1b2c3d`, creado por `sdd review brief` con `git worktree add --detach` en `a1b2c3d`, donde se calcula el diff del paquete; la misma llamada escribe el encargo de cada eje, que el hilo despacha sin leer las plantillas ni rellenar huecos, y ese encargo les dice que no miren ramas ni commits posteriores
- REMOVED THEN trabajan en un worktree desanclado `review-0096-a1b2c3d`, creado con `git worktree add --detach` en `a1b2c3d`, donde se calcula el diff del paquete, y su encargo les dice que no miren ramas ni commits posteriores
- AND el paquete se escribe en el workspace del plan del worktree de la feature, no en el de `review-0096-a1b2c3d`, y sigue ahí después de `git worktree remove` del worktree de revisión
- AND ningún informe cita `e4f5a6b`
- AND la re-revisión se ancla igual, en el último sha de su tramo
- AND el hilo retira el worktree con `git worktree remove` cuando han vuelto todos los ejes

#### MODIFIED — El paquete del revisor final sale del merge-base actual y sin evidencia

- GIVEN una feature lite, sin `plan.md`, que tras su primer commit integró `develop` con un merge que trae los commits de otra feature (`skills/otra/SKILL.md`), y con `.docs/sdd/changes/<carpeta>/red/out.jsonl` en su rama
- WHEN el hilo prepara el paquete del revisor final con `sdd review brief <spec.md>`
- REMOVED WHEN el hilo prepara el paquete del revisor final
- THEN la sección de diff del paquete no contiene `skills/otra/SKILL.md` ni ningún fichero bajo `red/` o `green/`
- AND la sección de commits lista solo los de la feature y el merge
- AND el paquete se genera a la primera, con `spec.md` como plan
- AND con `docs/gen.md` en la rama y `docs/gen.md linguist-generated` en `.gitattributes`, el diff no lo contiene; con `docs/plain.md` sin marcar, sí

#### MODIFIED — El paquete del revisor final deja fuera los borrados y la carpeta de la feature

- GIVEN una rama que borra `docs/legacy-visual-spec.md` (500 líneas) y cinco fixtures, y trae `spec.md` y `plan.md` en su carpeta de `.docs/sdd/changes/`
- WHEN el hilo prepara el paquete del revisor final
- THEN el paquete no contiene el cuerpo de los ficheros borrados ni, en una feature o un patch, ningún fichero de la carpeta de la feature
- REMOVED THEN el paquete no contiene el cuerpo de los ficheros borrados ni ningún fichero de la carpeta de la feature
- AND lista los borrados por nombre en su sección «Ficheros borrados»
- AND cada eje lo lee en tramos de 400 líneas con `offset` y `limit`, y ningún `Read` devuelve `exceeds maximum allowed tokens (25000)`
- AND en un spike (`mode: spike`) cuya rama añade en su carpeta `steps.mjs`, `research.md` y `out/tabla.md`, el diff contiene `steps.mjs` y no contiene `research.md`, `spec.md`, `plan.md` ni `out/tabla.md`

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-verify/SKILL.md` | 2.561 / 2.586 | 25 | sin cambio, `saldo ≤ 0` |
| `dist/skills/sdd-verify/` (total) | 9.450 / 9.483 | 33 | sin cambio, `saldo ≤ 0` |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="f1" N=1` → `suma: 1 sujetos · coste previsto: 0.98 $` | 0,98 |
| GREEN | `SCENARIOS="f1 f2 mp1 c1 f3" N=2` → `suma: 10 sujetos · coste previsto: 14.89 $ · sin precio medido: f3 (a 0.77 $, la media de los escenarios medidos)` | 14,89 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="f1 f2 mp1 c1 f3" N=1` ×3 → `suma: 5 sujetos · coste previsto: 7.44 $` cada una | 22,32 |
| Controles tras el último REFACTOR | `SCENARIOS="f1" N=1` → `suma: 1 sujetos · coste previsto: 0.98 $` | 0,98 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="f1" N=1` → `suma: 1 sujetos · coste previsto: 0.98 $` | 0,98 |
| Suma | 28 sujetos | 40,15 |

La RED es un sujeto: solo cuenta los turnos de preparar encargos de hoy.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-17 | aprobada (opción «Apruebo») |
