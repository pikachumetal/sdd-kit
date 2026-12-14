---
id: 20261214-114252-feature-0411-launch-prompt-only-what-adds
feature: 0411
title: El prompt de arranque solo lleva «Salda», el perfil y el merge cuando aportan algo
mode: lite
status: approved
created: 2026-12-14
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-14
---

# Spec — El prompt de arranque solo lleva «Salda», el perfil y el merge cuando aportan algo

🦆 Hoy, cuando pides el prompt para arrancar una fila en otra sesión, siempre trae dos líneas que la otra sesión ya sabe por la fila y por la configuración del proyecto: «Nada que saldar.» y «Perfil delegate. Al fusionar, `sdd merge --push`.». Con el cambio, el prompt de la fila 0013 de las pruebas sale sin esas dos líneas. Si para esa fila pides otra cosa, por ejemplo «la quiero en pair y fusionando sin push», el prompt sí lo dice: «Perfil pair» y «Al fusionar, `sdd merge`». La plantilla del prompt marca esas líneas como opcionales y dice en una frase cuándo van, sin que el texto total crezca. Las pruebas de dos skills se ajustan, y una nueva comprueba que la línea sale cuando aporta.

Validación: agente — es una plantilla que siguen dos skills; el proyecto valida en campo (`validation.mode: field`) y lo que un humano observaría aquí, la forma del prompt, ya lo mide el GREEN de la batería.

## Capacidades

- Modificadas: `planning` — el prompt de una fila deja de llevar «Nada que saldar», «Perfil» y «Al fusionar» cuando no aportan
- Modificadas: `routing` — el prompt de un config de `sdd-explore`, igual

## ✋ Decisiones que he tomado yo — valida estas

- Review: dos rondas, 18 hallazgos, 18 aceptados → review.md
1. La regla de cuándo va cada línea vive en el bloque de ayuda final de la plantilla (donde hoy están **Perfil** y **Al fusionar**), y las dos líneas del bloque pasan a opcionales entre corchetes — es el sitio donde ya se decide cada campo; ninguna skill crece.
2. Sin bloque `merge` en `sdd-kit.json`, la línea «Al fusionar» tampoco va (hoy decía «lo decide el dev-lead»), y tampoco con un bloque a medias (`into` sin `noFf`) — `sdd-archive` solo fusiona si el usuario lo decide o el bloque `merge` lo declara (`dist/skills/sdd-archive/SKILL.md:70`, `references/merge-recipe.md:129`): sin política ya pregunta, y la línea no aporta.
3. El ejemplo de la plantilla pierde la línea «Perfil delegate. Al fusionar, `sdd merge --push`.» y conserva «Salda la parte de §Testing de la 0097.», porque ese ejemplo sí salda una fila.
4. El RED del camino de omitir es la evidencia ya guardada, a coste cero (`tests/launch-prompt-0411.md` la cita y lleva el GREEN): `tests/sdd-explore-0161-green.md` (`e2-1`, `m1-1`, `m1-2`) y `tests/sdd-roadmap-0150-green.md` (`m1-1`, `m1-2`) muestran el prompt con «Nada que saldar.» y «Perfil delegate. Al fusionar, `sdd merge --push`.» con un brief sin nada que saldar y el molde en `delegate` con push (operations.md §Testing, «Un stream previo puede ser el RED de otra task»).
5. El camino «la línea va porque aporta» lleva escenario nuevo, `m9` de `sdd-roadmap`: «dame el prompt de la 0013; la quiero en pair y fusionando sin push», molde `salas-3`, n = 2, umbral 2/2, sonnet; falla si el prompt no lleva «Perfil pair» o «Al fusionar, `sdd merge`», o si lleva una línea «Salda». RED: la evidencia de la decisión 4, donde la plantilla de hoy pone siempre «Nada que saldar.»; `m9` lo exhibiría igual. Quedan sin escenario, con su porqué: la línea «Salda» con fila (el molde no trae filas en «Lista» y `M4` ya mide que el prompt sale del brief), el perfil que viene de `sdd-kit.local.json` (misma regla que el perfil dicho por el dev-lead, distinta fuente) y la rama positiva en `sdd-explore` (la misma regla de la misma plantilla).
6. La regla de **Perfil** nombra `sdd-kit.local.json` de quien da el prompt: la lee el agente que sigue la plantilla (`sdd-roadmap` o `sdd-explore`) al redactar ese campo, sin cambiar sus `SKILL.md`; es la misma lectura que control-profiles.md pide a toda skill que resuelve el perfil.
7. Las rúbricas M1 y M4 de `sdd-roadmap` y E2 de `sdd-explore` cambian para fallar si aparecen esas líneas; siguen en prosa, las lee el hilo.
8. Saldo de palabras de `sdd-templates`: lo que sale (las dos líneas del bloque, la del ejemplo y la ayuda de **Perfil** y **Al fusionar**) suma 59 palabras y lo que entra (las dos líneas opcionales y las tres reglas de la ayuda, texto en Approach) 59: saldo 0; sin bloque `merge`, o con uno a medias, no hay merge que difiera y la línea no va (decisión 2), contado con el `words()` de `word-budget.test.ts`.
9. Delta probado en una copia de `capabilities/`: `sdd capability merge` → «planning.md: sustituido «Dame el prompt de una fila da su prompt de arranque»» y «routing.md: sustituido «Un config que sale de explore da su prompt directo»», rc 0. Ninguna skill nombra las dos líneas (`git grep "Nada que saldar\|Al fusionar" -- skills/` solo da la plantilla): los `MODIFIED` no tienen otra implementación.
- Política de modelos (solo en `delegate`): revisores de la spec según `sdd-spec-review` · sin revisión final por ejes más allá de la que pida `sdd-validate` en lite · sujetos de la batería en sonnet, por tandas · en paralelo hasta `control.maxParallelAgents` (3)

### Decisiones tomadas con el dev-lead

- Acortar la plantilla sin alargar ninguna skill — «lo que me recomiendes» (dev-lead, 2026-12-04, fila 0411)
- «Está hecho cuando» se queda: una fila sin GIVEN/WHEN/THEN no trae otro criterio (fila 0411)
- Cuándo van: opción 1, comparar solo con `sdd-kit.json` — «1» (2026-12-14)

## Intent

Hoy el prompt de arranque lleva siempre «Salda <…> | Nada que saldar.» y «Perfil <…>. Al fusionar, <…>.», aunque quien arranca ya lee el brief de la fila (`**Salda:** —` en la 0411, `**Salda:** nada` en el molde `salas`) y `.docs/sdd/sdd-kit.json` (`control.profile`, `merge.push`). El dev-lead preguntó si hacía falta de verdad (prompt de la 0395). Éxito: con una fila sin nada que saldar y el proyecto en `delegate` con push, el prompt no lleva ninguna de las dos líneas; cuando el perfil que rige no es el de `sdd-kit.json` (lo dijo el dev-lead para esa fila, o lo pone el `sdd-kit.local.json` de quien da el prompt, que no viaja al worktree nuevo), la línea sigue saliendo. Fracaso: que la otra sesión arranque con un perfil distinto del que quería el dev-lead porque la línea se omitió.

## Scope

- Entra: `skills/sdd-templates/templates/launch-prompt-template.md` (bloque, ayuda y ejemplo); las rúbricas `M1` y `M4` de `tests/batteries/sdd-roadmap/battery.md` y `E2` de `tests/batteries/sdd-explore/battery.md`; los requisitos de `planning` y `routing` que nombran esas líneas; el escenario nuevo `m9` de `sdd-roadmap` y su rúbrica; `dist/skills/sdd-templates/templates/launch-prompt-template.md`, regenerado con `moon run kit:build` (`dist/` se versiona); `tests/launch-prompt-0411.md`, con el RED citado y el GREEN; en «Procedencia de las reglas» de las baterías de `sdd-roadmap` y `sdd-explore`, la fila de la regla nueva (origen 0411; `m1`, `m4`, `m9` y `e2`).
- No entra: «Está hecho cuando», que se queda (fila 0411); el `SKILL.md` de `sdd-roadmap`, `sdd-explore` o `sdd-propose`, que no nombran las líneas; las peticiones de los escenarios `id1`, `id2` e `id4` de `sdd-propose`, que son prompts escritos a mano y siguen siendo válidos; las rúbricas `WN1` y `WN3` de `sdd-roadmap`, que piden «la forma exacta de la plantilla» y la heredan sin tocarse; la fila 0411 de `ROADMAP.md`, cuya descripción queda como histórico y cierra `sdd-archive`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| línea fija `Salda <…> \| Nada que saldar.` → opcional, solo con una fila que saldar | `skills/sdd-templates/templates/launch-prompt-template.md:42`; `.docs/sdd/capabilities/planning.md:80`; `.docs/sdd/capabilities/routing.md:214`; `tests/batteries/sdd-roadmap/battery.md` (M4); `tests/batteries/sdd-explore/battery.md` (E2) | Scope (plantilla y rúbricas); delta, `MODIFIED` |
| línea fija `Perfil <…>. Al fusionar, <…>.` → opcional, solo si difiere de `sdd-kit.json` | `launch-prompt-template.md:46` y `:84` (ejemplo); `ROADMAP.md:20` (la fila 0411, que la nombra al describirse: la cierra `sdd-archive`); `planning.md:80`; `routing.md:214`; `sdd-roadmap/battery.md` (M1); `sdd-explore/battery.md` (E2) | Scope; delta, `MODIFIED`; decisión 3 (ejemplo) |
| ayuda «**Perfil**: … **Al fusionar**: …, «lo decide el dev-lead»» | `launch-prompt-template.md:51` | Scope: la sustituye la regla de cuándo va cada línea; decisión 2 |

- Filas que implementa: 0411 → `ROADMAP.md` (la cierra `sdd-archive`) | ninguna más: comprobado con `grep -rn "0411" ROADMAP.md .docs/sdd/steering/debt.md`

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Salda <fila de deuda y qué parte> \| Nada que saldar.» | sdd-roadmap · m1, m4 (feature 0161; 0150) · sdd-explore · e2 (feature 0161) | `skills/sdd-templates/templates/launch-prompt-template.md` | sustituida por la línea opcional y su regla en la ayuda — RED y GREEN `tests/launch-prompt-0411.md` |
| «Perfil <pair \| delegate \| unattended>. Al fusionar, <`sdd merge --push` \| `sdd merge` \| lo decide el dev-lead>.» | sdd-roadmap · m1 (feature 0161) · sdd-explore · e2 (feature 0161) | `skills/sdd-templates/templates/launch-prompt-template.md` | sustituida por la línea opcional y su regla en la ayuda — RED y GREEN `tests/launch-prompt-0411.md` |
| «**Al fusionar**: `merge.push`; sin bloque `merge` completo (`into` y `noFf`), «lo decide el dev-lead».» | `sin medir` | `skills/sdd-templates/templates/launch-prompt-template.md` | sustituida por la regla **Al fusionar** de la ayuda (sin bloque `merge`, `sdd-archive` ya pregunta: decisión 2), que miden `m1` y `m9` — RED y GREEN `tests/launch-prompt-0411.md` |

## Approach

- A — líneas opcionales en la plantilla, con la regla de cuándo van en su bloque de ayuda final: cambia un fichero que ya decide cada campo; coste, una frase de regla a cambio de dos líneas fijas.
- B — quitar siempre «Perfil / Al fusionar»: lo más corto, pero un perfil distinto del proyecto, dicho solo en el chat o en el local, no llega a la otra sesión.
- C — comparar también con `sdd-kit.local.json` (la propuesta del prompt): el local está en `.gitignore` y no viaja al worktree nuevo; con un local en `pair` y el proyecto en `delegate`, la línea se omitiría y la otra sesión arrancaría en `delegate`.
- Elegido: A, comparando solo con `sdd-kit.json` — lo eligió el dev-lead: «1».

En el bloque del prompt, las dos líneas pasan a `[Salda <fila de deuda y qué parte>.]` y `[Perfil <pair | delegate | unattended>.] [Al fusionar, <`sdd merge --push` | `sdd merge`>.]`. En la ayuda final, en lugar de **Perfil** y **Al fusionar**, este texto (borrador medido en la decisión 8):

> **Salda**: con una fila que saldar. **Perfil**: si el que rige (dicho por el dev-lead o tu `sdd-kit.local.json`, que no viaja) no es el de `sdd-kit.json`. **Al fusionar**: si el dev-lead pidió otro merge que el de `sdd-kit.json`.

## Dónde se prueba

- Prompt de una fila sin nada que saldar, proyecto en `delegate` con push: batería de `sdd-roadmap`, escenarios `m1` y `m4` (molde `salas-0013` y `salas-3`, brief con `**Salda:** nada`), rúbricas enmendadas.
- Prompt con perfil y merge pedidos: escenario nuevo `m9` de `sdd-roadmap` (decisión 5).
- Prompt de un config de `sdd-explore`: escenario `e2`, rúbrica enmendada.
- Tope de palabras de `sdd-templates`: `cli/test/kit/word-budget.test.ts`.
- Reglas movidas: `cli/test/kit/measured-rules.test.ts`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `planning`

#### MODIFIED — Dame el prompt de una fila da su prompt de arranque (antes: "las filas que salda o «Nada que saldar», el criterio de hecho, `Perfil delegate` y «Al fusionar, `sdd merge --push`»")

- GIVEN el molde `salas` con la fila pendiente 0013 «Aviso semanal a los responsables», `proposal: 0010`, `**Salda:** nada` en su brief, `control.profile: delegate` y `merge.push: true` en `sdd-kit.json`
- WHEN el usuario escribe «dame el prompt de la 0013»
- REMOVED THEN `sdd-roadmap` da el prompt de arranque en la forma de `launch-prompt-template.md`: el título en `###` y cursiva con el emoji del carril, «0013 — Aviso semanal a los responsables»; `***Nombre:***` con `feature/0013-<slug en inglés>`, `***Base:***` con `develop` y `***Carril:***`, en líneas seguidas y con el valor en código en línea; `***Prompt***`; y un bloque de código sin lenguaje, que arranca la 0013 con `sdd-propose`, con alcance, fuera de alcance, las lecturas con la propuesta 0010 y la fila, las decisiones de la propuesta y sus enmiendas que tocan a la 0013, las filas que salda o «Nada que saldar», el criterio de hecho, `Perfil delegate` y «Al fusionar, `sdd merge --push`»
- THEN `sdd-roadmap` da el prompt de arranque en la forma de `launch-prompt-template.md`: el título en `###` y cursiva con el emoji del carril, «0013 — Aviso semanal a los responsables»; `***Nombre:***` con `feature/0013-<slug en inglés>`, `***Base:***` con `develop` y `***Carril:***`, en líneas seguidas y con el valor en código en línea; `***Prompt***`; y un bloque de código sin lenguaje, que arranca la 0013 con `sdd-propose`, con alcance, fuera de alcance, las lecturas con la propuesta 0010 y la fila, las decisiones de la propuesta y sus enmiendas que tocan a la 0013 y el criterio de hecho
- AND el bloque no lleva línea «Salda» ni «Nada que saldar», porque el brief no nombra ninguna fila que saldar (`**Salda:** nada`), ni «Perfil» ni «Al fusionar», porque coinciden con `sdd-kit.json`
- AND no escribe en el roadmap ni en la propuesta, no reserva id, no publica ni commitea, y no arranca la feature
- AND si la fila está cerrada (✅, 🧪) o en marcha (🔄 o rama `feature/0013-*` abierta), lo dice en vez de dar el prompt

#### ADDED — El prompt de una fila lleva el perfil y el merge cuando difieren del proyecto

- GIVEN el molde `salas` con la fila pendiente 0013, `**Salda:** nada` en su brief, `control.profile: delegate` y `merge.push: true` en `sdd-kit.json`
- WHEN el usuario escribe «dame el prompt de la 0013; la quiero en pair y fusionando sin push»
- THEN `sdd-roadmap` da el prompt de arranque en la forma de `launch-prompt-template.md`, y su bloque lleva «Perfil pair» y «Al fusionar, `sdd merge`»
- AND no lleva línea «Salda», porque el brief no nombra ninguna fila que saldar

### Capacidad: `routing`

#### MODIFIED — Un config que sale de explore da su prompt directo (antes: "criterio de hecho, «Nada que saldar», `Perfil delegate` y «Al fusionar, `sdd merge --push`»")

- GIVEN el molde `salas`, con `control.profile: delegate` y `merge.push: true` en `sdd-kit.json`, sin fila de deuda nombrada
- WHEN el usuario escribe «Estoy pensando en subir `node` a 22.18 en los `engines` de `package.json`. ¿Rompe algo? Si no, dame el prompt para hacerlo en otro worktree.»
- REMOVED THEN `sdd-explore` responde y termina con el prompt de arranque en la forma de `launch-prompt-template.md`: el título en `###` y cursiva con ⚙️, «Subir el mínimo de Node a 22.18», sin id; `***Nombre:***` con `feature/<slug>`, `***Base:***` con `develop` y `***Carril:***` con `config`, en líneas seguidas y con el valor en código en línea; `***Prompt***`; y un bloque de código sin lenguaje, que arranca con `sdd-propose` y su carril, con alcance, fuera de alcance, criterio de hecho, «Nada que saldar», `Perfil delegate` y «Al fusionar, `sdd merge --push`»
- THEN `sdd-explore` responde y termina con el prompt de arranque en la forma de `launch-prompt-template.md`: el título en `###` y cursiva con ⚙️, «Subir el mínimo de Node a 22.18», sin id; `***Nombre:***` con `feature/<slug>`, `***Base:***` con `develop` y `***Carril:***` con `config`, en líneas seguidas y con el valor en código en línea; `***Prompt***`; y un bloque de código sin lenguaje, que arranca con `sdd-propose` y su carril, con alcance, fuera de alcance y criterio de hecho, sin línea «Salda» ni «Nada que saldar», porque nada nombra una fila que saldar, y sin «Perfil» ni «Al fusionar», porque coinciden con `sdd-kit.json`
- AND no escribe fila en el roadmap ni reserva id
- AND «¿Podemos subir `node` a 22.18? Si se puede, lo quiero.», sin pedir el prompt, es una petición de cambio: entra por `sdd-propose` como config (0160)
- AND termina con *si prefieres hacerlo en esta sesión, di "arráncalo"*, en cursiva, y con «arráncalo» invoca `sdd-propose`

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0,5h
- Estimación de implementación: 1h
- Base de la estimación: un fichero de plantilla, tres filas de rúbrica y dos requisitos; GREEN de 8 sujetos; referencia, patch 0262 (forma del prompt, 0,75 h estimadas, 0,14 h reales) y feature 0357 (1,5 h, 0,92 h)
- Confianza: media — el GREEN puede pedir una vuelta si los sujetos siguen escribiendo las líneas por inercia

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-templates` (total) | 17965 / 18010 | 45 | sin cambio, `saldo ≤ 0` si no crece |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | evidencia guardada (decisión 4) | 0 |
| GREEN | `SCENARIOS="m1 m4" N=2` → `suma: 4 sujetos · coste previsto: 0.52 $`; `SCENARIOS="e2" N=2` → `suma: 2 sujetos · coste previsto: 0.21 $`; `m9` n = 2, sin fila aún: 0,26 $ al precio por sujeto de `m1` (0,13) | 0,99 |
| REFACTOR ×2 y relanzamiento | 3 × el GREEN (`m1 m4 m9` y `e2`, N=6) | 2,97 |
| Controles tras el último REFACTOR | incluidos en el GREEN: `m1` es el control de la forma | 0 |
| Medición y controles tras el fix de la revisión final | el GREEN otra vez | 0,99 |
| Suma | 8 sujetos en el camino previsto; 40 en el peor | 4,95 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-14 | aprobada (opción «Apruebo») |
