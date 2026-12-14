---
kit_version: 3.1.0
lane: feature
id: 20261214-131803-feature-0411-launch-prompt-only-what-adds
task: 0411
mode: lite
date: 2026-12-14
---

# Ticket para el kit — feature 0411: el prompt de arranque solo lleva «Salda», el perfil y el merge cuando aportan

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-rubber-duck, sdd-implement, sdd-implement-native, sdd-tdd, sdd-validate (con `sdd review session`), sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code, skills en Markdown y CLI en TypeScript), una persona
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-sonnet-5-5 (review de spec, eje Código, sujetos), claude-opus-5-5 (eje Spec, re-revisión)
- Coste en reloj: 1,33 h frente a 1 h de implementación estimada (+33 %); 1,5 h con la spec
- Coste en tokens: hilo 28.063.378; subagentes 4.630.164; sesión 14,44 $ más 1,42 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La revisión final de una lite que solo toca Markdown costó 5,82 $, más que el resto de pruebas juntas

- **Qué pasó**: el cambio fue una plantilla, tres filas de rúbrica y dos requisitos (unas 40 líneas). `sdd review session` corrió la puerta, el guion, el eje Spec en opus+high (2.655.744 tokens, 4 min), el eje Código en sonnet+high y una re-revisión en opus. Costó 5,82 $, frente a 1,42 $ de los 8 sujetos del GREEN y 0,6 $ aprox. de las dos rondas de review de spec. La spec no lo preveía: su «Previsión de coste» solo cuenta sujetos, y anuncié «~0,5 $» al abrir la validación.
- **Fuente**: la salida de `sdd review session --plan <spec.md> --model claude-opus-5-5` (`coste de la sesión: 5.82 $`); `sdd session tokens` → «Final review — Spec axis claude-opus-5-5 2.655.744 / 4 min»; `walkthrough.md` §2 de la 0411.
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md` (modelo de los ejes de la revisión final); `skills/sdd-templates/templates/spec-template.md`, «Previsión de coste»
- **Por qué el kit no lo evitó**: el eje Spec va en opus+high sea cual sea el tamaño o el carril, y la previsión de coste de la spec no tiene fila para la revisión final.
- **Coste**: 5,82 $ de 14,44 $ de la sesión (`walkthrough.md` §2); el único hallazgo que sacó lo había visto ya el escenario si E2 tuviera fila de máquina (hallazgo 2).
- **Propuesta**: en lite con un diff que solo toca `*.md`, el eje Spec en sonnet; y una fila «Revisión final» en la «Previsión de coste» de la spec, con la cifra media medida de `estimation-log.md`.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec lite aprobada cuyo diff solo toca `*.md` WHEN `sdd review session` despacha los ejes THEN el eje Spec va en sonnet, y la spec lleva una fila «Revisión final» en su previsión.

### 2. Tercer `e2` sin «Fuera de alcance:», y las lecturas del GREEN no lo vieron

- **Qué pasó**: los dos sujetos de `e2` (`sdd-explore`) dieron el prompt de config sin sección «Fuera de alcance:», que la rúbrica E2 y el requisito de `routing` piden. Yo di `e2` 2/2 con una cita en `readings.txt` por fila; lo cazó el eje Spec de la revisión final. Es el tercer caso: la 0161 da 0 de 5 y la 0357, 1/2 con la rama y con `develop`.
- **Fuente**: `tests/launch-prompt-0411.md` (fila `e2`, corregida en la pasada de fix); `tests/batteries/sdd-explore/battery.md`, fila E2; `tests/sdd-explore-0357-green.md`.
- **Dónde en el kit**: `skills/sdd-templates/templates/launch-prompt-template.md` (bloque del prompt, «Fuera de alcance:»); `tests/batteries/sdd-explore/battery.md`, rúbrica E2
- **Por qué el kit no lo evitó**: la plantilla no marca «Fuera de alcance» como opcional y un config de una línea no tiene qué poner; la fila E2 es prosa, y `battery.mjs verdict` acepta una cita por fila aunque la fila tenga varias cláusulas.
- **Coste**: una pasada de fix y una re-revisión dentro de los 5,82 $ del hallazgo 1 (sin desglose: sin respaldo por tramo).
- **Propuesta**: decidir qué quiere el kit para un config: o la plantilla dice «Fuera de alcance» solo si hay algo fuera (como hace ahora la 0411 con «Salda»), o E2 lleva una fila `` `text: /Fuera de alcance:/` `` de máquina.
- **Verificada**: sí — contrastado con los `texts.txt` de `e2-1` y `e2-2` de la 0411 y con `tests/sdd-explore-0357-green.md`
- **Criterio de aceptación**: GIVEN el escenario `e2` WHEN `battery.mjs verdict` lo juzga THEN su veredicto refleja la cláusula de «Fuera de alcance» sin depender de la lectura en prosa del hilo.

## Lo que hice por iniciativa propia

- Rebatí la propuesta del prompt (comparar el perfil también con `sdd-kit.local.json`): ese fichero está en `.gitignore` y no viaja al worktree nuevo, así que la línea se omitiría justo cuando aporta. El dev-lead eligió comparar solo con `sdd-kit.json`. Funcionó: la regla quedó en la plantilla con saldo de palabras 0.

## Funcionó, no tocar

- `sdd spec retired` y `sdd capability merge` sobre una copia cazaron antes del gate la fila 0411 del roadmap sin nombrar y las líneas que un `MODIFIED` perdía.
- La segunda ronda de review de spec cazó la tabla de coste corrupta y que `m9` pedía saldar una fila que el molde no tiene.
- La puerta en seco de `battery.mjs` (DRY_RUN) paró `m9` hasta que tuvo su fila `mold:`.

## Menores

- `battery.mjs run` pidió `SUBJECT_CAP` aunque la spec traía «Previsión de coste»: mi fila de `m9` no tenía la forma `SCENARIOS=… → suma:` — `skills/sdd-templates/templates/spec-template.md`, «Previsión de coste»
- `RUNS_DIR` en el scratchpad de la sesión (112 caracteres) lo rechaza `battery.mjs`: hay que usar `.temp/<corto>`, que choca con «temporales solo en el scratchpad» de las instrucciones del usuario — `tests/headless/battery.mjs`
- `measured-rules.test.ts` rechazó en el pre-commit un destino `descartada` con Procedencia `sin medir`, que la plantilla de spec admite — `skills/sdd-templates/templates/spec-template.md`, «Reglas medidas que se mueven»
- `sdd roadmap sort --project-root <ruta>` responde «falta el ROADMAP.md que ordenar»; funciona con la ruta del fichero como argumento — `cli/` (`sdd roadmap sort`)
- Un reemplazo con `String.replace` y un `$` en el texto duplicó la spec al editarla; lo cazó la segunda ronda de review — no localizado (fallo mío de herramienta)
