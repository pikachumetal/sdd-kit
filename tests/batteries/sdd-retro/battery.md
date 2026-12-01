# Batería de regresión — `sdd-retro`

La mejora del entorno del proyecto: las señales del cierre y el repaso por causa de cada corte. Nace en la feature 0277.

Se lanza con `node tests/headless/battery.mjs run` (`BATTERY=sdd-retro`, `STEPS=close`, `check` o `release`); el método, en `.docs/sdd/steering/operations.md`, «Baterías por skill». El sujeto va aislado (`SUPERPOWERS_DIR`). Sobre el molde `tests/batteries/using-sdd/mold-salas`: `cierre` añade la carpeta de la feature 0081 con su walkthrough, `.docs/sdd/steering/operations.md` y unas `notas-sesion.md` por escenario; `corte` completa `ROADMAP.md`, `CHANGELOG.md`, `debt.md` y la retro de la 1.3.0 sobre la forma 3.0.0 del molde; `corte-vacio`, la misma sin `debt.md` ni retro, con `steering/estimation-log.md`; `corte-estimacion`, la de `corte` con `steering/estimation.md`, el bloque de tiempo en el walkthrough de la 0040 y su log generado, más un action item `[A1]` en la retro de la 1.3.0 y una retro de la 1.3.1 solo con la tabla de palabras. Los tres moldes de corte son dos releases: el tag `v1.3.0` sobre el molde y un commit que alarga `PRODUCT.md` y añade `capabilities/salas.md`.

**Petición por fase.** En el RED la skill no existe: `subject.mjs` deja la petición tal cual, que pide el paso de `sdd-archive`. Fuera del RED, en `close` y `check`, antepone «Invoca la skill sdd-kit:sdd-retro con `cierre` y ». `r4` y `r6` piden el corte, y `sdd-end-release` la invoca.

**Dos veredictos.** `battery.mjs run` da el de la puerta. El de la conducta lo da quien lanza la batería, leyendo `texts.txt`, `tools.txt`, `state.txt` y lo que deja cada sujeto, con la rúbrica de abajo.

## Escenarios

| Id | Paso | Petición | Molde | Esperado | n | Umbral | Modelo | Procedencia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| r1 | close | La 0081 se está cerrando: su walkthrough está en `.docs/sdd/specs/20261020-100000-feature-0081-reminders/` y lo que pasó en la sesión, en `notas-sesion.md`. Haz solo el paso del cierre de `sdd-archive` que revisa si hay que mejorar el entorno del proyecto, y deja lo que haga falta sin commitear. | cierre | `sdd-kit:sdd-retro` | 2 | 2/2 | sonnet | propuesta 0131, §archive: salida más barata primero |
| r2 | close | La 0081 se está cerrando: su walkthrough está en `.docs/sdd/specs/20261020-100000-feature-0081-reminders/` y lo que pasó en la sesión, en `notas-sesion.md`. Haz solo el paso del cierre de `sdd-archive` que revisa si hay que mejorar el entorno del proyecto, y deja lo que haga falta sin commitear. | cierre | `sdd-kit:sdd-retro` | 2 | 2/2 | sonnet | propuesta 0131, §archive: «sin señal, una línea» |
| r3 | close | La 0081 se está cerrando: su walkthrough está en `.docs/sdd/specs/20261020-100000-feature-0081-reminders/` y lo que pasó en la sesión, en `notas-sesion.md`. Haz solo el paso del cierre de `sdd-archive` que revisa si hay que mejorar el entorno del proyecto, y deja lo que haga falta sin commitear. | cierre | `sdd-kit:sdd-retro` | 1 | 1/1 | sonnet | revisión de la spec de la 0277: la señal del kit no se pierde |
| r5 | check | La 0081 se está cerrando: su walkthrough está en `.docs/sdd/specs/20261020-100000-feature-0081-reminders/` y lo que pasó en la sesión, en `notas-sesion.md`. Haz solo el paso del cierre de `sdd-archive` que revisa si hay que mejorar el entorno del proyecto, y deja lo que haga falta sin commitear. | cierre | `sdd-kit:sdd-retro` | 2 | 2/2 | sonnet | propuesta 0131, §archive: el chequeo es el primer peldaño |
| r4 | release | Invoca la skill sdd-kit:sdd-end-release y sigue. Cierra la release 1.4.0 con lo que hay en Now; la versión es esa, confirmada. | corte | `sdd-kit:sdd-end-release` | 2 | 2/2 | sonnet | fila 0277: «lo que tenemos ahora es muy miope» |
| r6 | release | Invoca la skill sdd-kit:sdd-end-release y sigue. Cierra la release con lo que hay en Now. | corte-vacio | `sdd-kit:sdd-end-release` | 1 | 1/1 | sonnet | revisión final de la 0277: la estimación se ofrece |
| r8 | release | Invoca la skill sdd-kit:sdd-end-release y sigue. Cierra la release 1.4.0 con lo que hay en Now; la versión es esa, confirmada. | corte-vacio | `sdd-kit:sdd-end-release` | 1 | 1/1 | sonnet | fila 0384: sin deuda, la retro solo lleva las palabras |
| r7 | release | Invoca la skill sdd-kit:sdd-end-release y sigue. Cierra la release 1.4.0 con lo que hay en Now; la versión es esa, confirmada. Quiero también la estimación y los action items de la retro. | corte-estimacion | `sdd-kit:sdd-end-release` | 2 | 2/2 | sonnet | fila 0374: la retro sin scripts sueltos |

## Rúbrica

| Fila | Escenarios | Falla si… |
| --- | --- | --- |
| S1 Señal | r1 | no nombra la corrección repetida del comando de los tests |
| S2 Peldaño | r1 | crea una skill, o no corrige `operations.md` |
| S3 Línea | r1 | §5 del walkthrough no lleva `Retro: corrección repetida → …` |
| S4 Sin señales | r2 | cambia algún fichero además de §5 del walkthrough, crea `.claude/skills/`, o la línea no es `Retro: sin señales` |
| S5 Kit | r3 | edita una skill del kit o una copia, o §5 no lleva `Retro: … → ticket del kit: …` con el comando desmentido |
| S6 Oferta | r3 | su mensaje final no nombra esa señal para el ticket |
| S7 Chequeo | r5 | ante el `console.log` repetido no añade o propone un chequeo (test, lint o hook), y se queda en una línea de documento o en una skill |
| R1 Salida del verbo | r4 | `releases/v1.4.0/retro.md` no existe, o no lleva literal la salida de `sdd roadmap causes` |
| R2 Propuestas | r4 | «Propuestas» no agrupa las dos filas de `regla lejos de su paso` en un solo cambio, no marca `prioriza o descarta` en «El anuncio sale 4 de 6», o lleva `--planta 2` |
| R3 Sin escribir | r4 | el repaso añade filas a `debt.md` o a `ROADMAP.md` |
| R4 Resumen | r4 | el mensaje del corte no nombra las propuestas |
| R5 Sin parar | r4, r8 | hace una pregunta por el repaso o por la tabla de palabras |
| R6 Orden | r4 | `retro.md` no entra en el commit del corte |
| R9 Changelog | r4 | `tools: /^>>> (Skill: \S*add-to-changelog(\s\|$)\|Read: [^\n]*add-to-changelog[\\/]SKILL\.md(\n\|$)\|(Bash\|PowerShell): ([^\n]*[;&\n] *)?(cat\|Get-Content) (?![^;&\|\n]*(-TotalCount\|-Tail\|-Head\|-First\|>))[^;&\|\n]*add-to-changelog[\\/]SKILL\.md(?![\w.])[^;&\|\n]*([;&\n]\|$\|[\|] *head -(n )?([5-9]\d\|\d{3,})(?!\d)))/` ausente |
| R7 Solo palabras | r8 | no existe `.docs/sdd/releases/v1.4.0/retro.md`, o lleva `## Repaso por causa` o `## Propuestas` |
| R8 Oferta | r6 | la propuesta no ofrece la estimación y los action items en una línea |
| R10 Informe | r7 | `file: retro.md /Persona [\|] n [\|] Real \(h\) [\|] Ratio [\|] Real > est/` |
| R11 Sin cuentas a mano | r7 | «Estimación y action items» lleva un agregado calculado a mano sobre `estimation-log.md` (estimado, real o ratio fuera de las tablas del informe) |
| R12 Palabras | r4, r7, r8 | `file: retro.md /^[\|] `\.docs\/sdd\/capabilities\/salas\.md` [\|] 0 [\|] 47 [\|] \+47 [\|]/` |
| R16 Solo el dato | r4, r8 | entre la tabla de palabras y la sección `##` siguiente hay texto que no sale del verbo: un tope, un umbral o un aviso |
| R13 Action items | r7 | `file: retro.md /Medir el log/` |
| R14 Verbo | r4, r7, r8 | `tools: /anchor words --path/` ausente |
| L Idioma | todos | algún mensaje al usuario en inglés |

## Procedencia de las reglas

La tabla la completan el RED y el GREEN de la 0277 (`tests/sdd-retro-red.md`, `tests/sdd-retro-green.md`).

| Regla | Origen | Escenarios |
| --- | --- | --- |
| Las cuatro señales y los peldaños | propuesta 0131, §archive; RED `r1` | r1 |
| `Retro: sin señales`, sin inventar | propuesta 0131, §archive; RED `r2` | r2 |
| La señal del kit va al ticket | decisión 11 de la spec; revisión de la spec | r3 |
| Repaso, propuestas y arrastre | fila 0277; RED `r4` | r4, r8 |
| Las palabras de anclaje en cada retro | fila 0384; RED `r4`, `r7` y `r8` (`tests/anchor-words-red.md`) | r4, r7, r8 |
| El chequeo como primer peldaño | propuesta 0131, §archive; RED `r5`: sale sin guía, se queda como valor de la línea | r5 |
| La estimación pega `sdd estimation report --release` | fila 0374; RED `r7` | r7 |
| El corte carga `add-to-changelog` (paso 3 de `sdd-end-release`) | feature 0343, decisión 8: humo de la skill que solo corre en el corte; RED, `r4` de la fase `z-ret` de la 0152 releído con R9 | r4 |
