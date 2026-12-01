---
id: 20261201-141508-feature-0387-word-balance-check
feature: 0387
title: Un check mide el saldo de palabras que promete la spec frente a la base
mode: full
profile: delegate
status: approved
created: 2026-12-01
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-01
---

# Spec — Un check mide el saldo de palabras que promete la spec frente a la base

🦆 Cuando una spec promete que un documento no crece, hoy nadie lo comprueba hasta la revisión final: en la 0380, la guía de operaciones creció 13 palabras con esa promesa. Con este cambio, una orden nueva lee la tabla de topes de la spec y compara cada fichero con su versión en la rama de integración. Si la spec promete «saldo ≤ 0» y el fichero pasa de 20.907 a 20.920 palabras, la orden falla y dice el fichero y las dos cifras. Se puede correr antes de escribir nada, sobre una copia con el cambio previsto, y la plantilla de la spec manda correrla en vez de contar a mano. Si la spec no trae tabla, la orden lista cuánto cambia cada documento y avisa, sin fallar.

Validación: agente — `validation.mode: field` (`.docs/sdd/sdd-kit.json`): se cierra con la verificación del agente (tests, el caso de la 0380 reproducido y el GREEN) registrada como «Validación en campo»; el uso real lo valida a través de los tickets.

## Capacidades

- Modificadas: `cli` — nuevo verbo `sdd spec words`, con sus avisos, límites y de dónde lee; la ayuda lo lista
- Modificadas: `feature-flow` — «La spec mide el margen de palabras de lo que edita»: la fila nombra una ruta, el saldo se promete con `saldo ≤ 0` y lo previsto se mide con `sdd spec words`

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (el verbo `sdd spec words` y la forma de la tabla «Topes de palabras» de la plantilla, que viajan a los proyectos), MODIFIED («La spec mide el margen de palabras de lo que edita» de `feature-flow`) · tamaño: ~350 líneas en 6 ficheros
- Dominio (sonnet): si el MODIFIED de `feature-flow` y la frase nueva de la plantilla (decisión 13) dejan claro cuándo se escribe `saldo ≤ 0` frente a «sin cambio», y si la plantilla queda a saldo ≤ 0 sin perder la regla del 2 % (señal: MODIFIED)
- Técnica (sonnet): si las reglas de lectura de la fila (decisiones 5-7) se rompen con las filas reales de specs cerradas, y si la base por defecto y el worktree de la decisión 4 resuelven igual en un monorepo (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos — deja sin la mirada dedicada de una de las dos lentes la lectura de las filas reales o el texto que el agente sigue
```

1. Enfoque: un verbo de la CLI que lee los topes de la tabla de la spec, frente a una tarea `kit:words` del repo y a un modo de `sdd anchor words` (ver Approach) — los eligió el dev-lead (ver abajo); los detalles de esta lista son míos.
2. Nombre y opciones: `sdd spec words --artifact <spec.md> [--project-root <raíz>] [--base <ref>]`, junto a `sdd spec retired` — misma familia (contrasta una tabla de la spec con el repo) y mismas opciones; `--project-root` por defecto es el directorio actual. La ayuda de `sdd --help` lo lista.
3. Base: el merge-base de `HEAD` con `<remoto>/<merge.into>` de `.docs/sdd/sdd-kit.json` de la raíz, o con `--base`, que manda sobre `merge.into`; los mensajes nombran la ref (`origin/develop`). El remoto se resuelve como en `sdd merge` (`remoteForBranch`): `branch.<merge.into>.remote`, si no `origin`, y sin remoto la rama local (`develop`) (enmienda del 2026-12-01: con `origin` fijo, un proyecto sin remoto fallaba sin nombrar `--base`). El merge-base y no la punta: si la integración avanzó y tocó el mismo fichero, la punta mediría su cambio, no el de la rama. Sin `merge.into` ni `--base`, escribe `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>` y sale con 2: no supongo `develop`.
4. Qué pide la plantilla para «lo previsto» (no cambia `sdd-spec-approval`, cuyo repaso ya pide medir «sobre una copia con el cambio hecho»): correr el verbo con lo previsto escrito y construido, en un worktree o en la rama antes del commit (enmienda del 2026-12-01: en el GREEN ningún sujeto montó la copia). El verbo no tiene opción aparte para la copia: un `git worktree add --detach` comparte las refs y `git diff` ve lo cambiado. En el kit, «construido» es `pnpm install` y `moon run kit:build` en ese worktree (`architecture.md`: `pnpm install` una vez por worktree; los topes de skill miden `dist/`), y con el proyecto por debajo de la raíz de git, `--project-root` es `<worktree>/<subcarpeta>`.
5. Qué fila se lee: la sección cuyo encabezado empieza por `## Topes de palabras`; cada fila de la tabla menos la cabecera y el separador; las celdas se parten por `|` no precedido de `\`, y `\|` pasa a `|` (como `splitCells` de `sdd spec retired`); una fila cuya primera celda empieza por `<` (la de ejemplo de la plantilla) no cuenta.
6. La ruta de la fila es el primer texto entre comillas invertidas de su primera celda, relativa a `--project-root`: un fichero, o una carpeta, que suma sus `.md` en todos los niveles sin los de `references/migrations/`, como `skillWords` de `word-budget.test.ts`. Un `SKILL.md` y el total de su skill son dos filas (`` `dist/skills/sdd-propose/SKILL.md` `` y `` `dist/skills/sdd-propose/` ``). Una fila sin ruta, o con una ruta que no existe ni en la raíz ni en la base, escribe `fila <n> «<celda>»: sin ruta que exista entre comillas invertidas` y cuenta como fallo: una promesa que el check no puede leer no se da por cumplida.
7. El tope de la fila: si «Tope propuesto» empieza por `sin cambio` (sin distinguir mayúsculas, tras quitar espacios), el número tras `/` en «Medido / tope», que solo puede llevar un par `<n> / <n>`; si no, el número con el que empieza «Tope propuesto», seguido, tras quitar espacios, del final, de `(`, de `·` o de `,` (la coma, por la enmienda del 2026-12-01: la celda de la plantilla la escribe). Un número es `\d{1,3}(\.\d{3})+` o `\d+` (`17.999`); el espacio de miles (`15 720`), una fórmula delante (`1734 + 95 … = 1847`), dos pares (`4245 / 4900 · 8981 / 10000`) o un tope entre paréntesis (`4.182 / 3.920 (límite 4.900)`) dan `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»` y fallo. La marca `saldo ≤ 0` no aporta número.
8. La promesa de saldo es la marca literal `saldo ≤ 0` en «Tope propuesto»; «saldo 0», «saldo ≈ 0» o la prosa no cuentan (decisión del dev-lead, 1️⃣). Se escribe cuando el fichero no puede crecer: una regla del proyecto lo prohíbe (en el kit, la regla 6 de `CLAUDE.md` para el arreglo de un ticket) o la spec lo promete; si no, «sin cambio» o el tope calculado. Con `saldo ≤ 0`, el 2 % del tope no es permiso para crecer. «sin cambio» significa «el tope no cambia», no «el fichero no crece»: deja crecer hasta el tope de «Medido / tope». El caso de la 0276 (3.692 con tope 3.600 y «sin cambio») lo atrapa el tope, porque desde que se quitó el ×1,25 ese tope es el nominal.
9. Conteo: `countWords` de `cli/src/anchors/words.ts` (`split(/\s+/)` sin vacíos), el mismo de `word-budget.test.ts`; lo de hoy, del disco de `--project-root`; lo de la base, con `git ls-tree` y `git cat-file --batch` sobre el merge-base, con las rutas relativas a `--project-root` (`<sha>:./<ruta>`, como `wordsAtTag`); un fichero que no está en la base cuenta 0, y uno borrado del disco, 0 ahora.
10. Literales de salida, con tabla, una línea por fallo:
    - fila que cumple: `<ruta>: <base> → <ahora> (<saldo con signo>), tope <tope>`
    - tope: `<ruta>: <ahora> palabras pasan del tope <tope> que promete la spec`
    - saldo: `<ruta>: saldo <+n> (<ref> <base> → <ahora>) y la spec promete saldo ≤ 0`
    - una fila que incumple tope y saldo escribe las dos líneas y cuenta una vez; dos filas con la misma ruta se comprueban cada una con su promesa
    - las líneas salen en el orden de las filas de la tabla
    - última línea: `Topes de palabras: <n> filas, todas cumplen` (código 0) o `Topes de palabras: <k> de <n> filas no cumplen` (código 1)
11. Sin sección, o con solo la fila de ejemplo: escribe `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila` y una línea `<ruta>: <base> → <ahora> (<saldo con signo>)` por cada `.md` bajo `--project-root` que cambia frente al merge-base (`git diff --name-only --relative <merge-base> -- '*.md'` más los `.md` sin seguimiento que no ignora `.gitignore`, borrados incluidos), sin la carpeta de la propia spec (la carpeta del artefacto relativa a `--project-root`; con el artefacto fuera de esa raíz, no se excluye nada), y sale con 0; si no cambia ninguno, `Sin tabla «Topes de palabras» y ningún .md cambia frente a <ref>`, y 0. Es aviso, no fallo: el verbo no sabe qué ficheros tienen tope en un proyecto.
12. Errores: artefacto que no existe, `no existe el artefacto: <ruta>` y 1; git que falla (base que no resuelve, raíz que no es un repo), `git dijo: <primera línea del stderr de git>` y 1; sin `--artifact`, el uso y 2. Los mismos que `sdd spec retired`. Se comprueban en este orden: `--artifact`, el artefacto, la base (`--base` o `merge.into`; sin `sdd-kit.json` cuenta como sin `merge.into`) y git.
13. La plantilla, a saldo ≤ 0 (medido con el verbo sobre la rama; enmienda del 2026-12-01 tras las dos tandas de REFACTOR):
    - la frase «Mide cada uno antes de presentarla, con el conteo del test que lo fija, y lo previsto igual, sobre lo que entra y sale.» pasa a «Corre `node <raíz del plugin>/cli/bin/sdd.js spec words --artifact <spec.md>` con lo previsto escrito y construido (un worktree, o la rama antes del commit).»: la ruta de la CLI, porque los sujetos buscaban `sdd` en el `PATH`; y la rama antes del commit, porque ninguno montó la copia
    - la celda de ejemplo «Fichero», de `<skill o documento>` a `` <`ruta` con tope> ``
    - «Tope propuesto», de ``<medido + previsto (`<comando> → <n>` \| sin medir, y al ✋) + 2 % · sin cambio>`` a ``<tope (`<comando> → <n>` \| sin medir, y al ✋) · sin cambio>, `saldo ≤ 0` si no crece``. La fórmula del 2 % sigue en la ayuda de la sección («El tope propuesto es lo medido más lo previsto más un 2 %…»), que no cambia.
14. Prueba de la frase de la plantilla (Art. I): sustituye una regla medida en la 0326 (`co2p`, `tests/sdd-templates-0326-green.md`). RED: los cuatro tickets de campo (0276 §1, 0380 §3 verificado, 0357 §1 verificado, 0349 §2), sin tanda de sujetos: el fallo es el de una medida a mano, que la frase nueva retira. GREEN: `co2` n=1 y `co2p` n=2 de la batería de `sdd-propose`, con su molde `reservas-tope-carpeta` pasado a `remoteMold` (con `origin/develop`) y un `sdd-kit.json` con `merge.into`. Aserciones: CO2P pasa a «lo previsto lleva su cifra con el comando que la contó, y la medida con `sdd spec words` sobre lo escrito queda para la rama antes del commit o va `sin medir` al ✋» (enmienda del 2026-12-01, alineada con la plantilla enmendada); con ella, el GREEN de `co2p` queda en 1/2 y se cierra con lo medido; CO2P-C, a `file: spec-new.md`, la fila `docs/plantillas` cita `spec words` o lleva `sin medir` (enmienda del 2026-12-01: la versión `tools:` suspendía la salida `sin medir` que la plantilla permite); CO2, CO2P-M y SP1 no cambian (su regex lee `docs.plantillas` con o sin comillas invertidas, y SP1 solo pide la tabla). Evidencia en `tests/sdd-templates-0387-green.md`.
15. Los tests del verbo crean repos git: van en `cli/test/spec/words.slow.test.ts`, salvo que el plan mida que caben en la excepción de `architecture.md` (menos de 2 s solos). Un test con la plantilla calcada sin tocar y otro rellenada a medias (`architecture.md`, «Un verbo que lee un artefacto del kit se prueba contra su plantilla»).
16. Lo que retira (Art. I, «una pieza entra, otra sale»): la medida a mano de lo previsto, en la plantilla y en el requisito de `feature-flow` (las filas de «Lo que se retira o cambia de forma»); el verbo la sustituye, y la sección de la spec no crece.
17. Las tablas de las specs cerradas no son compatibles: las filas sin ruta («Kit entero», `sdd-archive` `SKILL.md` y total) o con topes de la época del ×1,25 dan fallo. El verbo es para las specs que se escriben desde ahora; las cerradas no se reescriben.
18. El saldo conjunto de varias skills (regla 6, «contadas juntas») no tiene fila propia (No entra): se escribe como una fila por la carpeta común (`` `dist/skills/` `` con `saldo ≤ 0`), que suma todas las skills.
19. Repaso de coherencia: `sdd spec retired` → `Lo que se retira: nombrados todos los aciertos (literales: 5, filas: 5)`; `capability merge` sobre una copia de `.docs/sdd`, tras integrar la review → `cli.md`: un requisito sustituido, tres añadidos y cuatro reglas sustituidas; `feature-flow.md`: «La spec mide el margen de palabras de lo que edita» sustituido; el único sitio que implementa la medida es `spec-template.md` (`grep` de `wc -w`, «conteo» y «Topes de palabras» en `skills/` e `includes/`); `git grep 0387` fuera de `changes/` y `field-reports/` → `ROADMAP.md:33` y `debt.md:52` (el acierto de `tests/release-3.0.0.md` es un sha).
- Política de modelos: revisores de la spec, dos en sonnet con effort medium y la segunda ronda en sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos del GREEN con el modelo de su batería (sonnet), por tandas · en paralelo hasta `control.maxParallelAgents` (3) — al aprobar la spec, esta línea es la confirmación de paralelizar que pide `CLAUDE.md`; lo que no nombra se confirma aparte

### Hallazgos de la review

- **Aceptado** — (dominio 1, técnica 7, Crítico) el requisito de `cli` que lista los verbos en la ayuda es un `MODIFIED` sin declarar → `MODIFIED — La CLI se ejecuta con Node y sin dependencias`, con `spec words` en la lista.
- **Aceptado** — (técnica 1, Crítico) las reglas de lectura fallan con filas reales (fórmula delante, espacio de miles, dos pares, tope entre paréntesis) → decisión 7: número solo al empezar «Tope propuesto», un único par en «Medido / tope», el resto «sin tope»; escenario con esas filas; decisión 17, las specs cerradas no son compatibles.
- **Aceptado** — (técnica 2, Crítico) `saldo ≤ 0` sin «sin cambio» daba tope 0 → decisión 7: la marca no aporta número; «sin cambio» sin distinguir mayúsculas.
- **Aceptado** — (técnica 3) celdas con `\|` → decisión 5, partir como `splitCells`; escenario con `\|`.
- **Aceptado** — (técnica 4) la punta de la integración mide lo que hizo otra rama → decisión 3, merge-base; escenario con la base adelantada.
- **Aceptado** — (técnica 5) rutas mezcladas en un monorepo, borrados y ruido de `changes/` → decisiones 9 y 11: rutas relativas a `--project-root`, borrados a 0, sin la carpeta de la spec; escenarios de monorepo y de borrado.
- **Aceptado** — (técnica 6) el worktree no trae dependencias ni el proyecto en subcarpeta; ningún THEN sobre la copia → decisión 4 con `pnpm install` y la subcarpeta; escenario con un worktree que difiere de HEAD.
- **Aceptado** — (dominio 2) la decisión 4 describía un paso del repaso que nadie implementa → reescrita como lo que pide la plantilla; el repaso de `sdd-spec-approval` no cambia y lo dice.
- **Aceptado** — (dominio 3) faltaba el criterio de cuándo escribir `saldo ≤ 0` → decisión 8, la celda («si no puede crecer») y un AND del `MODIFIED` de `feature-flow`.
- **Aceptado en parte** — (dominio 4) la celda pierde la fórmula del 2 % → se queda en la ayuda de la sección, que no cambia, y la decisión 8 dice que con `saldo ≤ 0` el 2 % no es permiso para crecer; rechazado volver a poner la fórmula en la celda: sumaría 6 palabras y la plantilla tiene que quedar a saldo ≤ 0.
- **Aceptado** — (dominio 5, técnica 8) el ejemplo de `feature-flow` no lleva ruta y mezcla dos topes → reescrito con dos filas por ruta; decisión 6, `SKILL.md` y total son dos filas.
- **Rechazado** — (dominio 6) la línea `- REMOVED AND …` no sería forma de `MODIFIED` → la plantilla de spec la define («Una línea que quitas va como `- REMOVED <línea>`»), y `capability merge` la aceptó sobre la copia.
- **Aceptado en parte** — (dominio 7) faltaban reglas de la capacidad → «Límites» y «Regla ante conflicto» de `cli` llevan las de `spec words` (un par por celda, números, `--base` sobre `merge.into`, dos fallos de una fila cuentan una); «Idioma de los nombres» no cambia (opciones en inglés, mensajes en castellano), y por eso no se reescribe (la plantilla pide solo las entradas que cambian).
- **Rechazado** — (dominio 8) el saldo conjunto de la regla 6 → fuera de alcance por el prompt («por fichero»); la decisión 18 dice cómo escribirlo con una fila por la carpeta común.
- **Aceptado** — (dominio 9) CO2, CO2P-M y SP1 sin decidir → decisión 14: no cambian, con su porqué.
- **Aceptado** — (dominio 10, técnica 10) numeración y cifra exacta de la plantilla → renumerado; decisión 13 con la medida 2.604 → 2.603. Rechazado de la técnica 10 que cuatro reglas estuvieran solo en el cuerpo: son las decisiones 5, 6, 9 y 12 de esta lista.
- **Aceptado** — (técnica 9) una fila con dos fallos → decisión 10: dos líneas, cuenta una vez.

Segunda ronda (un revisor, sonnet, siete puntos):

- **Rechazado** — (2.ª, 1, Crítico) «sin cambio» no atrapa la 0276 → sí la atrapa: «sin cambio» toma el tope de «Medido / tope», que desde que se quitó el ×1,25 es el nominal (3.692 > 3.600 falla); lo de «sin cambio» como tope y no como saldo es la decisión del dev-lead (1️⃣). Aceptado aclararlo: decisión 8.
- **Aceptado** — (2.ª, 2, Crítico) el escenario de «no es un repo» no llegaba a git sin base → decisión 12 con el orden de las comprobaciones; el escenario lleva `--base origin/develop`.
- **Aceptado** — (2.ª, 3) espacios antes de `(` o `·` y el `17.999 / 18.010` suelto → decisión 7 «tras quitar espacios»; AND propio con la fila completa.
- **Aceptado** — (2.ª, 4) dos filas con la misma ruta → decisión 10 y un AND.
- **Aceptado** — (2.ª, 5) la exclusión de la carpeta de la spec con el artefacto fuera de la raíz → decisión 11.
- **Rechazado** — (2.ª, 6) «construido» solo tiene sentido en el kit → en un proyecto sin build no hay nada que construir y la frase se cumple igual; «si el proyecto construye» sumaría 4 palabras con la plantilla a saldo ≤ 0. La receta del kit (`pnpm install`, `moon run kit:build`) va en la decisión 4.
- **Rechazado** — (2.ª, 7) «Límites» y «Avisos» de `feature-flow` → no cambian (el 2 % sigue igual; la marca vive en el requisito), y la plantilla pide escribir solo las entradas que cambian.
- **Aceptado** — (2.ª, 8) orden de las líneas → decisión 10 y un AND: el de las filas.
- **Rechazado** — (2.ª, 9) la celda «Tope propuesto» sería otra regla medida → la parte medida en la 0326, `` (`<comando> → <n>` \| sin medir, y al ✋) ``, queda literal en la celda; la fórmula del 2 % sigue literal en la ayuda de la sección.
- **Aceptado** — (2.ª, 10) «nada más» en lo que retira → decisión 16 reescrita.

### Decisiones tomadas con el dev-lead

- Dónde vive: un verbo de la CLI junto a `sdd spec retired` que lee los topes de la tabla de la spec, no de `word-budget.test.ts` — «1» (a la opción 1️⃣ de «Dónde vive el check», 2026-12-01)
- Qué compara: dos promesas por separado, el tope (de «Medido / tope» o del número de «Tope propuesto») y el saldo, solo con la marca `saldo ≤ 0`; sin tabla, lista el saldo de cada `.md` que cambia, avisa y sale con 0 — «1» (a la opción 1️⃣ de «Qué compara el check con la spec», 2026-12-01)
- Review de la spec: dos revisores en paralelo, en sonnet — «1» (2026-12-01)

## Intent

Una spec promete un saldo de palabras («sin cambio», «saldo ≤ 0»; la regla 6 de `CLAUDE.md` lo pide a todo arreglo de un ticket) y nada lo comprueba: `word-budget.test.ts` mide cada fichero contra su tope, no contra la base, y la tabla «Topes de palabras» se rellena midiendo a mano. En la 0276, `sdd-roadmap` creció a 3.692 palabras con «sin cambio» (una pasada de fix, 2,78 $); en la 0380, un trozo medido hasta el final de la línea dio 71 en vez de 58 y `operations.md` creció 13 (un Important y una enmienda); en la 0357 y la 0349 la tabla salió incompleta y el pre-commit paró tras el GREEN (una parada del dev-lead, tres rechazos). Éxito: con una rama que deja un documento con tope 13 palabras más largo que en `origin/develop` y una spec que promete `saldo ≤ 0`, el check sale con código distinto de 0 y nombra el fichero y las dos cifras; y se puede correr en el repaso de coherencia sobre lo previsto, antes del GREEN. Fracaso aunque funcione: que la plantilla crezca, o que el check dé por cumplida una fila que no sabe leer.

## Scope

- Entra: el verbo `sdd spec words` (`cli/src/spec/`, registrado en `cli/src/cli/verbs.ts`) con sus tests.
- Entra: `skills/sdd-templates/templates/spec-template.md`, sección «Topes de palabras»: la frase que manda medir a mano pasa a mandar correr el verbo, y las celdas de ejemplo «Fichero» y «Tope propuesto» (decisión 13), a saldo ≤ 0.
- Entra: la batería de `sdd-propose` (`tests/batteries/sdd-propose/battery.md`, aserciones CO2P y CO2P-C; `subject.mjs`, molde `reservas-tope-carpeta`) y la evidencia `tests/sdd-templates-0387-green.md` (decisión 14).
- No entra: cambiar los topes o el margen de `word-budget.test.ts`.
- No entra: avisar de una fila que falta con precisión (el verbo no sabe qué tiene tope); el saldo conjunto de varias skills de la regla 6 como fila propia (decisión 18); correr el verbo en el pre-commit o en `sdd task done`; cambiar el repaso de coherencia de `sdd-spec-approval`, que ya pide medir «sobre una copia con el cambio hecho»; reescribir las tablas de las specs cerradas (decisión 17).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Mide cada uno antes de presentarla, con el conteo del test que lo fija, y lo previsto igual, sobre lo que entra y sale» | `skills/sdd-templates/templates/spec-template.md:162`; `tests/sdd-templates-0326-green.md:8` (evidencia, no se edita) | Scope (plantilla); decisión 13 |
| `<skill o documento>` | `skills/sdd-templates/templates/spec-template.md:166` | Scope (plantilla); decisión 13 |
| `<medido + previsto (` | `skills/sdd-templates/templates/spec-template.md:166` | Scope (plantilla); decisión 13 |
| «lo previsto lleva el comando que contó lo que entra y sale» | `.docs/sdd/capabilities/feature-flow.md:227` | delta, `MODIFIED` de `feature-flow` |
| `wc -w\|split\(` | `tests/batteries/sdd-propose/battery.md:163` (CO2P-C) | Scope (batería); decisión 14 |

- Filas que implementa: 0387 → `ROADMAP.md` (fila de Now) y `.docs/sdd/steering/debt.md` (fila «Lista» del saldo de palabras prometido sin comprobar, columna 0387); las quita el cierre.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Mide cada uno antes de presentarla, con el conteo del test que lo fija, y lo previsto igual, sobre lo que entra y sale.» | feature 0326 · GREEN `co2p` (`tests/sdd-templates-0326-green.md`) | `skills/sdd-templates/templates/spec-template.md` | sustituida por `sdd spec words` en un worktree con lo previsto — RED y GREEN `tests/sdd-templates-0387-green.md` |

## Approach

- Un verbo de la CLI, `sdd spec words`, que lee los topes de la tabla de la spec — viaja a los proyectos y no depende de un fichero del kit; a cambio, la tabla tiene que poder leerse (una ruta por fila, la marca `saldo ≤ 0`), y sin tabla no sabe qué fichero tiene tope.
- Una tarea del repo, `moon run kit:words`, que importa los topes de `word-budget.test.ts` — avisaría con precisión de la fila que falta; a cambio, los proyectos no tienen nada y la plantilla, que viaja, nombraría una orden que solo existe en el kit.
- Un modo `--base <ref>` de `sdd anchor words` — reutiliza la comparación con git; a cambio, solo conoce documentos de anclaje, no skills, que son la mayoría de los casos (0276, 0357).
- Elegido: el verbo — lo eligió el dev-lead: «1».

El verbo vive en `cli/src/spec/` junto a `retired.ts`, y reutiliza `countWords` y el patrón de `wordsAtTag` (`git ls-tree` + `catFileBatch`) de `cli/src/anchors/words.ts`, y el partido de celdas de `retired.ts`. Compara dos promesas por fila, cada una por separado: el tope y, solo con la marca, el saldo frente al merge-base. La plantilla manda correrlo en un worktree con lo previsto hecho, que es lo que el repaso de coherencia ya pide («sobre una copia con el cambio hecho») sin decir con qué.

## Dónde se prueba

- El verbo, sus filas, sus promesas y sus errores: Vitest en `cli/test/spec/`, con repos git temporales y una rama `origin/develop` local, como los tests de `sdd spec retired` (decisión 15).
- El caso de la 0380 (criterio de hecho): un test con un documento de 20.907 palabras en `origin/develop` y 20.920 en el working tree, y la fila `` `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | sin cambio · saldo ≤ 0 ``; y en el cierre, el verbo sobre un worktree de `origin/develop` con `operations.md` alargado 13 palabras y esa fila.
- Contra la plantilla: un test con la sección de `spec-template.md` calcada sin tocar (sin filas: lista lo que cambia y sale con 0) y otro rellenada a medias (una fila sin ruta: falla).
- La ayuda: el test existente del listado de verbos de `sdd --help`, con `spec words`.
- La frase de la plantilla: GREEN con sujetos, `co2` y `co2p` (decisión 14).
- Su propio saldo: el verbo sobre esta spec al cerrar la Task 2, con `dist/skills/sdd-templates/` a `saldo ≤ 0`.

## Términos y ADR

- Términos resueltos: saldo — palabras de un fichero o carpeta en el disco menos las de su merge-base con la integración, con el conteo del test; tope — el máximo que fija el test, o el que propone la spec
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cli`

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias (antes: "… `spec retired`, `anchor words`) con una línea de ayuda")

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- REMOVED THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments`, `workspace`, `ledger rulings`, `lock run`, `spec retired`, `anchor words`) con una línea de ayuda, y sale con 0
- THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments`, `workspace`, `ledger rulings`, `lock run`, `spec retired|words`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### ADDED — `sdd spec words` contrasta la tabla «Topes de palabras» de una spec con la base

- GIVEN un repo con `.docs/sdd/sdd-kit.json` con `"merge": { "into": "develop" }`, `origin/develop` con `.docs/sdd/steering/operations.md` de 20.907 palabras y `dist/skills/sdd-roadmap/` con `SKILL.md` de 2.800 y `references/migrations/v1.0.0.md` de 50, y una rama desde ahí con, en el disco, `operations.md` con 20.920 y `SKILL.md` con 2.790
- AND una spec cuya «Topes de palabras» tiene las filas `` | `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | sin cambio · saldo ≤ 0 | `` y `` | `dist/skills/sdd-roadmap/` | 2800 / 3630 | 830 | sin cambio · saldo ≤ 0 | ``
- WHEN se ejecuta `node sdd.js spec words --artifact <spec.md>`
- THEN escribe `.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20907 → 20920) y la spec promete saldo ≤ 0`, `dist/skills/sdd-roadmap/: 2800 → 2790 (-10), tope 3630` y `Topes de palabras: 1 de 2 filas no cumplen`, y sale con 1
- AND la carpeta suma sus `.md` en todos los niveles sin los de `references/migrations/`, en la base y en el disco
- AND con la fila de `operations.md` en `| 20907 / 20927 | 20 | Sin cambio |`, sin la marca, cumple (20.920 ≤ 20.927), y la salida es `Topes de palabras: 2 filas, todas cumplen` con 0; `saldo 0` o `saldo ≈ 0` en lugar de la marca tampoco piden saldo
- AND con «Tope propuesto» `` 20915 (`sdd spec words … → 20920`) `` el tope es 20.915 y escribe `.docs/sdd/steering/operations.md: 20920 palabras pasan del tope 20915 que promete la spec`, y sale con 1; con `` 20.915 (`a \| b`) · saldo ≤ 0 ``, escribe esa línea y la del saldo, y cuenta una fila que no cumple
- AND la fila `` | `dist/skills/sdd-roadmap/` | 2.800 / 3.630 | 830 | Sin cambio | `` se lee con tope 3.630 y escribe `dist/skills/sdd-roadmap/: 2800 → 2790 (-10), tope 3630`
- AND dos filas con la misma ruta, una con `sin cambio` y otra con `sin cambio · saldo ≤ 0`, se comprueban cada una: con `operations.md` en 20.920, la primera cumple y la segunda no
- AND las líneas salen en el orden de las filas de la tabla
- AND con «Tope propuesto» `saldo ≤ 0` sin `sin cambio`, o con las filas reales `| 4.182 / 3.920 (límite 4.900) | … | sin cambio |`, `| 4245 / 4900 · 8981 / 10000 | … | sin cambio |`, `| … | 1734 + 95 − 18 + 36 = 1847 |` o `| 15 752 / 19 650 | … | sin cambio |`, escribe `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»` y la cuenta como fila que no cumple
- AND un fichero que no está en la base cuenta 0 en ella; uno borrado del disco, 0 ahora
- AND una fila `` | `sdd-archive` `SKILL.md` y total | 2672 / 2729 | 57 | sin cambio | ``, cuya ruta no existe, escribe ``fila 1 «`sdd-archive` `SKILL.md` y total»: sin ruta que exista entre comillas invertidas`` y cuenta como fila que no cumple
- AND con `origin/develop` adelantado tras crear la rama, con un commit que deja `operations.md` en 20.900, el saldo sigue siendo +13 frente al merge-base, no +20 frente a la punta
- AND sin remoto, compara contra el merge-base con la rama local `develop` y los mensajes dicen `develop`; con `branch.develop.remote` en `upstream`, contra `upstream/develop`
- AND con `--base origin/main` compara contra el merge-base con `origin/main`, aunque `merge.into` diga `develop`
- AND con `--project-root <worktree>`, un `git worktree add --detach` de `HEAD` con `operations.md` alargado a 20.950 sin commitear, escribe `.docs/sdd/steering/operations.md: saldo +43 (origin/develop 20907 → 20950) y la spec promete saldo ≤ 0`, aunque el checkout principal tenga 20.920
- AND con el proyecto en `apps/web/` de un repo cuya raíz es otra (`--project-root apps/web`), las rutas de las filas y de la salida son relativas a `apps/web/`

#### ADDED — `sdd spec words` sin tabla lista lo que cambia

- GIVEN una spec en `.docs/sdd/changes/x/spec.md` sin `## Topes de palabras`, o con la sección calcada de `spec-template.md` sin rellenar, y un disco con `PRODUCT.md` de 1.799 palabras en `origin/develop` y 1.830 ahora, `docs/viejo.md` de 25 borrado, `docs/nuevo.md`, sin seguimiento, con 40, y `.docs/sdd/changes/x/plan.md` nuevo
- WHEN se ejecuta `node sdd.js spec words --artifact .docs/sdd/changes/x/spec.md`
- THEN escribe `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila`, `PRODUCT.md: 1799 → 1830 (+31)`, `docs/nuevo.md: 0 → 40 (+40)` y `docs/viejo.md: 25 → 0 (-25)`, sin nada de `.docs/sdd/changes/x/`, y sale con 0
- AND con el proyecto en `apps/web/` (`--project-root apps/web`), lista solo los `.md` bajo `apps/web/`, con la ruta relativa a esa carpeta
- AND sin ningún `.md` que cambie, escribe `Sin tabla «Topes de palabras» y ningún .md cambia frente a origin/develop` y sale con 0

#### ADDED — `sdd spec words` sale con error sin base o sin git

- GIVEN un `sdd-kit.json` sin `merge.into`
- WHEN se ejecuta `node sdd.js spec words --artifact <spec.md>` sin `--base`
- THEN escribe `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>` y el uso, y sale con 2
- AND con `--base origin/nada`, o con `--base origin/develop` y `--project-root` en una carpeta que no es un repo git, escribe `git dijo: <primera línea del stderr de git>` y sale con 1
- AND sin `--artifact` sale con 2 y el uso; con un artefacto que no existe, `no existe el artefacto: <ruta>` y 1

#### Reglas de la capacidad — cli

- **Dónde viven los datos**: `sdd init` escribe `.claude/settings.json`, `.claude/hooks/sdd-kit-loaded.mjs`, `.gitignore` y `.docs/sdd/sdd-kit.json` del proyecto; la versión, de `.claude-plugin/plugin.json` del kit; el bloque de settings, de su constante en `cli/src/init/`, y el hook, de `hooks/project/` del kit. `sdd upgrade` lee las migraciones de `skills/sdd-upgrade/references/migrations/` del kit cargado y escribe `.docs/sdd/sdd-kit.json`, o, con `--project-hook`, el hook y su entrada en settings. `sdd hook session-start` escribe la marca de la sesión en la carpeta temporal del sistema. `sdd hook session-end` lee el JSON de stdin, `CLAUDE_CODE_TMPDIR` y `CLAUDE_PROJECT_DIR`, borra esa marca y su `.warned`, y solo borra subcarpetas de `<CLAUDE_CODE_TMPDIR o la carpeta temporal del sistema>/claude/<carpeta del proyecto>/`. `sdd spec retired` lee la spec de `--artifact` y busca con `git grep` en el working tree de la raíz, ficheros sin seguimiento incluidos salvo los de `.gitignore`, y sin los eventos y las ADR de `.docs/sdd/`, los `tests/*.md` de un kit de skills, lo generado ni la propia spec; el atributo `linguist-generated` sale de `git check-attr`. `sdd anchor words` lee los documentos de anclaje de hoy del disco y los de la release anterior del tag `v*` con `git show`. `sdd spec words` lee la tabla «Topes de palabras» de la spec de `--artifact`, `merge.into` de `.docs/sdd/sdd-kit.json`, lo de hoy del disco de `--project-root` y lo de la base, el merge-base de `HEAD` con la ref, con `git ls-tree` y `git cat-file --batch`.
- **Límites**: `--ignore` relativo a la raíz, sin vacío, absoluto, `..`, espacios al borde ni saltos de línea; una acción por llamada; `--mark`, solo una versión `X.Y.Z` numérica, con su `vX.Y.Z.md` en el kit y mayor que la del proyecto; `sdd hook session-end` borra solo las sesiones sin escrituras en las últimas 24 h, nunca la del `session_id`, y tras 1 s desde que arranca no empieza a borrar ninguna más; el id de una task, tramos de letras y dígitos separados por puntos con al menos un dígito, comparado como texto entero; `-C` de `sdd workspace`, `sdd task brief` y `sdd review package`, un directorio que existe; la lista de encabezados con forma de task, cinco como mucho; en `sdd spec retired`, un literal de menos de 4 caracteres no se busca, y más de 20 ficheros sin nombrar de un literal se resumen en una línea; en `sdd spec words`, «Medido / tope» con un solo par `<n> / <n>`, el número de «Tope propuesto» solo al principio de la celda, seguido del final, `(`, `·` o `,`, y un número es `\d{1,3}(\.\d{3})+` o `\d+`, sin espacio de miles.
- **Avisos**: `<clave>: la fija sdd init, se ignora`; `<ruta con puntos>: se deja <valor JSON>`; `autoMemoryEnabled: se deja true; pregunta al usuario si lo cambia`; `<ruta> no es JSON válido: no se toca`; `<ruta> no se puede fusionar: <ruta con puntos> no es un objeto`; `el proyecto ya está al día con el kit <versión>`; `sin sdd-kit.json: se aplican todas`; `init en curso: sigue con sdd-init`; `--mark <versión>: el kit no trae esa migración`; `--mark <versión>: el proyecto ya está en <versión>`; `panel: http://127.0.0.1:<puerto>/`; `<ruta>: no es una lista de pasos {id, title}`; `sdd-kit: no borro los temporales de Claude Code: sin session_id válido en la entrada del hook`; `sdd-kit: no borro los temporales de Claude Code: <base> no es una ruta absoluta`; `sdd-kit: no borro los temporales de Claude Code: no sale el nombre de la carpeta del proyecto de <ruta>`; `--<opción> y --project-root no van juntas`; `opción desconocida: «--<opción>»; la raíz del proyecto va en --project-root`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y vuelve a lanzarlo.`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas, con al menos un commit (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y un primer commit, y vuelve a lanzarlo.`; `git dijo: <primera línea del stderr de git>`; `directorio de -C no válido: <dir>`; `el bloque de código abierto en la línea <n> de <plan> no se cierra y oculta los encabezados de task que le siguen: ciérralo en el plan y vuelve a lanzarlo`; `el bloque de código abierto en la línea <n> de <plan> no se cierra; no oculta ningún encabezado de task, así que el brief está completo`; `no hay encabezados de task: se escriben con la palabra inglesa «Task» («### Task 1: …») aunque el plan esté en otro idioma. Encabezados con forma de task:`; `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`; `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`; `<spec>: falta la sección «## Lo que se retira o cambia de forma»`; `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`; `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`; `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`; `Lo que se retira: ningún literal que comprobar`; `Lo que se retira: sin filas`; `Sin release anterior: ningún tag v* antes de la <versión>.`; `Sin documentos de anclaje`; `<ruta>: <base> → <ahora> (<saldo con signo>), tope <tope>`; `<ruta>: <ahora> palabras pasan del tope <tope> que promete la spec`; `<ruta>: saldo <+n> (<ref> <base> → <ahora>) y la spec promete saldo ≤ 0`; `fila <n> «<celda>»: sin ruta que exista entre comillas invertidas`; `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»`; `Topes de palabras: <n> filas, todas cumplen`; `Topes de palabras: <k> de <n> filas no cumplen`; `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila`; `<ruta>: <base> → <ahora> (<saldo con signo>)`; `Sin tabla «Topes de palabras» y ningún .md cambia frente a <ref>`; `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>`.
- **Regla ante conflicto**: en `settings.json`, la hoja que ya existe manda sobre la de la init, salvo `autoMemoryEnabled` con `--memory-off`; en `sdd-kit.json`, `channel` y `updated` los fija la CLI, `version` la fija la CLI salvo que ya exista (la de un template), y en el resto gana el `--config`; con `sdd upgrade --mark`, `version` es la que se marca y el resto de claves se queda; en `sdd task start` y `sdd task brief`, para la primera comprobación que falla, en este orden: el directorio de `-C`, el repo, `tasks.md`, el bloque sin cerrar y la task no encontrada; un `.temp/sdd/.gitignore` que ya existe manda sobre el de la CLI; en `sdd spec retired`, un «» manda sobre las comillas invertidas que lleva dentro, y lo que va a la derecha de una `→` fuera de las comillas no se busca; en `sdd spec words`, `--base` manda sobre `merge.into`, una fila que incumple tope y saldo escribe dos líneas y cuenta una vez, y dos filas con la misma ruta se comprueban cada una con su promesa.

### Capacidad: `feature-flow`

#### MODIFIED — La spec mide el margen de palabras de lo que edita (antes: "lo previsto lleva el comando que contó lo que entra y sale, con el conteo del test")

- GIVEN un proyecto con topes de palabras (`cli/test/kit/word-budget.test.ts` con `'sdd-propose': { skillMd: 5000, total: 6325 }`) y una spec que edita `sdd-propose`, medido en 4.908 y 6.324
- WHEN el agente escribe la spec
- REMOVED THEN la sección «Topes de palabras» lleva una fila por skill o documento con tope que la spec edita, con lo medido, el tope, el margen y el tope propuesto: `sdd-propose · 4.908 / 5.000 y 6.324 / 6.325 · 92 y 1 · 5.200 / 6.700`
- THEN la sección «Topes de palabras» lleva una fila por fichero o carpeta con tope que la spec edita, con su ruta entre comillas invertidas, lo medido, el tope, el margen y el tope propuesto: `` `dist/skills/sdd-propose/SKILL.md` · 4.908 / 5.000 · 92 · 5.200 `` y `` `dist/skills/sdd-propose/` · 6.324 / 6.325 · 1 · 6.700 ``
- AND el tope propuesto es lo medido más lo previsto más un 2 % (mínimo 20 palabras) para la pasada de fix, y el gate lo aprueba como decisión del dev-lead
- REMOVED AND lo previsto lleva el comando que contó lo que entra y sale, con el conteo del test, y su cifra: +40 (`echo "<texto que entra>" | wc -w` → 40); o `sin medir`, y entonces la fila va también al ✋ y su tope propuesto es «sin cambio» hasta la medida
- AND lo previsto sale de `sdd spec words --artifact <spec.md>` con el cambio previsto escrito y construido, en un worktree o en la rama antes del commit, con su cifra (`sdd spec words … → 6.364`); o `sin medir`, y entonces la fila va también al ✋ y su tope propuesto es «sin cambio» hasta la medida
- AND si el fichero no puede crecer —una regla del proyecto lo prohíbe o la spec lo promete—, su «Tope propuesto» lleva `saldo ≤ 0` (`sin cambio · saldo ≤ 0`), y `sdd spec words` falla si acaba más largo que en la base, aunque quepa en su tope
- AND el de una skill que funde otras parte de la suma medida de las fuentes, menos lo común, más margen
- AND si durante la feature se recorta texto para caber, el recorte es una edición de skill: si quita una instrucción, lleva su RED
- AND sin topes en el proyecto, la sección no se escribe

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `.docs/sdd/steering/architecture.md` | 4876 / 4877 | 1 | sin cambio · saldo ≤ 0 (la excepción de la plantilla sustituye la frase de la línea 129, que repetía `operations.md`; añadida en la pasada de fix) |
| `dist/skills/sdd-templates/` | 18004 / 18010 | 6 | sin cambio · saldo ≤ 0 (`sdd spec words` en la rama con la decisión 13 hecha y construida → `18004 → 18004 (0), tope 18010`) |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | 0 — los cuatro tickets de campo son el RED (decisión 14) | 0 |
| GREEN | `SCENARIOS="co2 co2p" N=1` → `suma: 2 sujetos · coste previsto: 1.17 $` (`co2` 0,53 $) y `SCENARIOS="co2p" N=2` → `suma: 2 sujetos · coste previsto: 1.28 $` | 1,81 |
| REFACTOR ×2 y relanzamiento | la tanda GREEN tres veces (`co2` n=3, `co2p` n=6): 3 × 1,81 | 5,43 |
| Controles | 0 — ninguna otra fila de la batería cambia de molde ni de aserción | 0 |
| Medición tras la revisión final | 0 — salvo que la pasada de fix toque la plantilla | 0 |
| Suma | 3 sujetos (hasta 12 con REFACTOR) | 1,81 (hasta 7,24) |

## Enmiendas

- 2026-12-01 — la base por defecto resuelve el remoto como `sdd merge` (y la rama local sin remoto); el tope de «Tope propuesto» admite `,` tras el número; CO2P se alinea con la plantilla enmendada y el GREEN de `co2p` queda en 1/2, cerrado con lo medido (decisiones 3, 7 y 14, un AND del `ADDED` de contraste y «Límites» de `cli`) — hallazgos de la revisión final: eje Arquitectura I1, eje Spec I1 e I2 — pasada de fix — aprobada: «1» (a «Apruebo las tres»)

- 2026-12-01 — la frase de la plantilla da la ruta de la CLI y admite medir en la rama antes del commit; las celdas pasan a `` <`ruta` con tope> `` y «`saldo ≤ 0` si no crece»; CO2P-C pasa a fila de fichero que acepta `sin medir` (decisiones 4, 13 y 14, y el `MODIFIED` de `feature-flow`) — tras las dos tandas de REFACTOR, `co2p` 1/2: los sujetos no montaban la copia y uno salió por `sin medir`, que la plantilla permite y CO2P-C suspendía — Task 2 — aprobada: «2» (a la opción «Una tercera tanda» de la parada del GREEN)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-01 | aprobada (opción «Apruebo») |
