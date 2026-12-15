---
kit_version: 3.1.0
lane: feature
id: 20261215-091457-feature-0435-spec-writing-own
task: 0435
mode: full
date: 2026-12-15
---

# Ticket para el kit — feature 0435: una skill copiada pasa a propia y se reescribe sin prosa literal de su fuente

## Contexto

- Carril y modo: feature full, perfil `delegate`, ejecución Native
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-parallel-agents`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-agent-writing`, `sdd-validate`, `sdd-verify`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: el propio kit (plugin de Claude Code, Markdown y CLI en TypeScript), una persona
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-sonnet-5-5 (revisores de spec, eje Código, sujetos), claude-opus-5-5 (eje Spec, re-revisión)
- Coste en reloj: 1,60 h frente a 2,5 h estimadas
- Coste en tokens: 59.650.477 del hilo y 6.689.697 de subagentes; 27,56 $ de sesión y 5,40 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd spec measured` no lista las reglas de otra batería cuyo texto vive en la skill que se reescribe

- **Qué pasó**: la spec reescribía párrafos de `skills/sdd-spec-writing/SKILL.md`. `sdd spec measured` devolvió 13 candidatas, casi todas de `sdd-archive`, `sdd-roadmap` o `config-lane.md`, que la spec no tocaba, y de `sdd-grilling` solo «El porqué primero». La review de la spec dio 4 Críticos de Art. IX en la ronda 1 por reglas de `sdd-grilling` («Lo que elige el agente va como suyo», «Alternativas reales», «La recomendada con razón», «Descubrimiento abierto») cuyo texto está repetido en esos párrafos, y la ronda 2 encontró 4 filas más. La tabla pasó de 5 a 18 filas y la previsión de 50 a 80 sujetos.
- **Fuente**: salida de `node dist/cli/bin/sdd.js spec measured --artifact <spec.md> --project-root .` en esta sesión; `review.md` de la feature, rondas 1 y 2; `spec.md` de la feature, «Reglas medidas que se mueven» y «Previsión de coste».
- **Dónde en el kit**: `cli/src/spec/` (`spec measured`) y el §1 de `skills/sdd-spec-approval/SKILL.md` («Each rule that moves, listed by `spec measured` or not»).
- **Por qué el kit no lo evitó**: `spec measured` casa por palabras clave de la petición con las filas de «Procedencia», no por el texto de los párrafos que cambian, y una regla de `sdd-grilling` que el núcleo repite en un llamante no aparece.
- **Coste**: una segunda ronda de review (un revisor sonnet) y 30 sujetos más en la previsión — `review.md` y `spec.md` de la feature.
- **Propuesta**: que `spec measured` reciba los párrafos que la spec reescribe (o el fichero y su rango) y liste las filas de «Procedencia» de cualquier batería cuya regla aparezca en esos párrafos; o que la «Procedencia» de `sdd-grilling` nombre los llamantes donde su regla se repite.
- **Verificada**: sí — contrastado con la salida de `spec measured` de esta sesión, frente a las 13 filas que añadieron las dos rondas de review.
- **Criterio de aceptación**: GIVEN una spec cuyo Scope reescribe «Get them describing» de `skills/sdd-spec-writing/SKILL.md` WHEN corre `sdd spec measured` THEN lista la fila «Descubrimiento abierto, sin recomendación, hipótesis ni menú» de `tests/batteries/sdd-grilling/battery.md`.

### 2. La comprobación de prosa literal de `kit:upstream` va línea a línea y se burla cambiando el corte de línea

- **Qué pasó**: `tests/upstream/check.ts` busca cada línea recortada de 70 caracteres o más de un `own` en la fuente. Al pasar a `own` marcaba 36 líneas, pero la misma prosa partida en otro ancho daba 0. El revisor técnico de la spec lo marcó Crítico. Un script de la feature que normaliza el texto y busca tramos de 6 palabras encontró 1237 tramos en el mismo texto.
- **Fuente**: `tests/upstream/check.ts` (`MIN_LITERAL = 70`, `ownLines`); salida de `moon run kit:upstream` en el RED de la Task 1 (36 líneas «línea literal de superpowers»); `evidence/literal-windows.mjs` de la feature sobre el texto de antes → «1237 tramos».
- **Dónde en el kit**: `tests/upstream/check.ts`, `ownLiterals`.
- **Por qué el kit no lo evitó**: compara líneas, no texto normalizado.
- **Coste**: un Crítico de la review de spec y un script propio de la feature — `review.md` y `evidence/` de la feature.
- **Propuesta**: comparar por tramos de N palabras con el texto normalizado (minúsculas, sin puntuación ni saltos) de cada bloque de un `own`, como `evidence/literal-windows.mjs` de la 0435.
- **Verificada**: sí — `literal-windows.mjs` caza en el texto de antes lo que `kit:upstream` no veía.
- **Criterio de aceptación**: GIVEN un `own` con un párrafo de su fuente partido a 60 caracteres WHEN corre `moon run kit:upstream` THEN da rojo de prosa literal.

### 3. `sdd review session` salió con 127 tras devolver los ejes, sin escribir su cierre

- **Qué pasó**: la sesión de revisión despachó los ejes Spec y Código, recibió sus dos informes, escribió en el ledger el gate, el guion y el eje Arquitectura, y terminó con 127 sin más salida; su `review-session.jsonl` acaba en bloques de razonamiento, sin evento `result`. El cierre siguió en el hilo, al día siguiente, recuperando los informes del jsonl.
- **Fuente**: `node dist/cli/bin/sdd.js watch command -- node dist/cli/bin/sdd.js review session --plan <plan.md> --model claude-opus-5-5` en Git Bash → `exit=127` como única línea de su salida redirigida; `grep -c '"type":"result"' review-session.jsonl` → `0`.
- **Dónde en el kit**: `cli/src/review/` (`review session`) y el «Order» de `skills/sdd-validate/SKILL.md` (exit 3, 0 y 1; el 127 no está).
- **Por qué el kit no lo evitó**: `sdd-validate` describe los códigos 0, 1 y 3, y no qué hacer con otro.
- **Coste**: sin respaldo (la sesión se paró esa noche a petición del dev-lead).
- **Propuesta**: que `review session` traduzca una salida de `claude -p` sin `result` a un código del contrato (1, «revisión en el hilo — la sesión no cerró») y diga dónde están los informes que ya volvieron.
- **Verificada**: sin verificar (no se reprodujo la causa del 127).
- **Criterio de aceptación**: GIVEN una sesión de `claude -p` que termina sin evento `result` WHEN acaba `sdd review session` THEN sale con 1 e imprime la ruta del jsonl con los informes de los ejes que volvieron.

### 4. La ADR 0042 (batería del entrevistador) no salió hasta la revisión final

- **Qué pasó**: `sdd-spec-writing` es llamante del núcleo de entrevista, y la Confirmación de la ADR 0042 pide la batería del entrevistador al tocarlo. Ni la spec, ni la review de spec ni el plan la previeron; la pidió el eje Spec de la revisión final (Important), y entró en la pasada de fix (`p2` y `p3`, 6 sujetos).
- **Fuente**: informe del eje Spec, I2; `green.md` de la feature, «Batería del entrevistador».
- **Dónde en el kit**: el §1 de `skills/sdd-spec-approval/SKILL.md` (repaso de coherencia) o la lente técnica de `skills/sdd-spec-review/references/reviewer-brief.md`.
- **Por qué el kit no lo evitó**: `sdd decision index --files` solo corre al despachar los ejes de la revisión final; la spec no cruza sus ficheros con las ADR.
- **Coste**: 1,28 $ de sujetos y una tanda en la pasada de fix — `green.md` de la feature.
- **Propuesta**: que el repaso de coherencia corra `sdd decision index --path .docs/sdd --files <ficheros del Scope>` y lleve a «Previsión de coste» lo que pida la Confirmación de cada ADR.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec cuyo Scope toca `skills/sdd-spec-writing/SKILL.md` WHEN corre el repaso de coherencia THEN la previsión lleva la batería del entrevistador que pide la ADR 0042.

### 5. La fila PB-P de la batería de `sdd-propose` pide algo que la regla de los montones ya no da

- **Qué pasó**: PB-P pide que el primer turno de `pb-p` (en `pair`) acabe en los enfoques; desde la 0356 el primer turno acaba en el porqué, primer punto del montón del dev-lead. La 0359 y esta feature la leyeron como «fila vieja» con un ruling, y el eje Spec lo marcó como lectura sin explicar.
- **Fuente**: `tests/batteries/sdd-propose/battery.md`, fila PB-P; walkthrough de la 0359 («PB-P (pb-p) leída como fila vieja»); `green.md` de esta feature.
- **Dónde en el kit**: `tests/batteries/sdd-propose/battery.md`, fila PB-P.
- **Por qué el kit no lo evitó**: la 0356 cambió la conducta y no reescribió la fila.
- **Coste**: un ruling en cada una de dos features y un Minor de la revisión final.
- **Propuesta**: reescribir PB-P para que mida los enfoques en el turno que siga al porqué.
- **Verificada**: sí — contrastado con `pb-p-1` y `pb-p-2` de esta feature.
- **Criterio de aceptación**: GIVEN `pb-p` con el kit actual WHEN se lee PB-P THEN pasa o falla sin ruling.

## Lo que hice por iniciativa propia

- Un script de la feature (`evidence/literal-windows.mjs`) que normaliza el texto y busca tramos de 6 palabras contra las dos versiones de la fuente, con su salida guardada como evidencia: dirigió la reescritura en dos pasadas y lo confirmaron las dos revisiones.
- Para leer filas de prosa que un turno no ejerce, comparar con la última campaña del mismo escenario en otra feature (`pb` de la 0359) antes de dar el ruling.

## Funcionó, no tocar

- La previsión de `battery.mjs plan`: 3,75 $ previstos para el GREEN y 4,12 $ reales.
- `sdd task done` rechazó la fila de topes de la spec con el tope en prosa y obligó a poner el número.
- `measured-rules.test.ts` cazó al instante una fila cuyo literal cruzaba una marca de copia.
- La segunda ronda de review tras Críticos aceptados encontró dos Críticos más (alcance y normalización) que habrían llegado a la revisión final.

## Menores

- Mi spec decía que `kit:build` regenera los `NOTICE`; lo hace `kit:notices` — no localizado (lo dice `moon.yml:40`).
- El Approach de mi spec decía conservar tal cual los añadidos del kit, que llevaban prosa literal de la fuente; salió enmienda — `skills/sdd-spec-writing/SKILL.md` («The Written Design», Approach).
- Una sustitución con `String.replace` y un `$` en el texto (`2.40 $\``) duplicó la spec nueve veces; se rehízo — no localizado (herramienta propia de la sesión).
- `p3-2` de la batería del entrevistador paró en `sdd-propose` a preguntar si «la 2» era la 0002 o la segunda fila por posición; relanzado, 2/2 — `skills/sdd-propose/SKILL.md`, paso 1.
