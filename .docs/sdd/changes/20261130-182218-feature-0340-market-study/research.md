---
id: 20261130-182218-feature-0340-market-study
title: Research — estudio del mercado y si la base del kit sigue siendo la correcta
spec: ./spec.md
status: done
created: 2026-11-30
timeboxed: 2h
---

# Research — estudio del mercado y si la base del kit sigue siendo la correcta

## 1. Pregunta a resolver

¿Qué conviene traer o descartar de las cuatro fuentes, y la base del kit (superpowers para ejecutar, OpenSpec para especificar) sigue siendo la correcta frente al riesgo de documentation sprawl?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — una sección por fuente con sus cuatro partes; nada propuesto sin fila `R` ni descartado sin porqué | cumple | 4 secciones (§3.1–§3.4); 3 filas `R`; 9 descartes con su porqué | este documento, §3 y §5 |
| O2 — tabla de las diez features en dos columnas, con mediana y total, y sumas comprobadas | cumple | lectura: mediana 4 ficheros y 9.231,5 palabras; evidencia: mediana 49 ficheros y 13.904 palabras | `out/tables.md`; `node measure.mjs` → `features: 10 · cuadra: sí` |
| O3 — crecimiento de los documentos de anclaje en el periodo | cumple | de 149.080 a 154.011 palabras (+4.931, +3,3 %) | `out/tables.md`, «Documentos de anclaje» |
| O4 — respuesta sobre la base, con cada razón atada a O1, O2 u O3 | cumple | «se mantiene con cambios», con una tabla por pieza de cada base (`upstream.json`) | §4 |

## 3. Fuentes y recuento

### 3.0 Lo que escribe el kit por feature (O2, O3)

Recuento con `measure.mjs` desde git en `092623c68`. Las palabras se cuentan con `split(/\s+/)`, el mismo conteo que `word-budget.test.ts`. El script contrasta cada carpeta por un segundo camino: lee los blobs de `git ls-tree` y sale con código 1 si los ficheros o las palabras no cuadran. Tablas completas en `out/tables.md`.

| Medida | Kit, diez últimas features | OpenSpec, diez últimos cambios archivados (su propio repo, `d0ee4513`) |
| --- | --- | --- |
| Lectura por cambio, mediana | 4 ficheros, 9.231,5 palabras | 4 ficheros, 1.323 palabras |
| Lectura por cambio, rango | 5.516 – 12.466 palabras | 234 – 5.575 palabras |
| Spec sola, mediana | 4.465,5 palabras (`spec.md`) | — (la propuesta, el diseño y los deltas juntos ya son 1.323) |
| Evidencia de prueba por feature, mediana | 49 ficheros, 13.904 palabras (0 en la 0363 y la 0366, que no llevan campaña de pruebas de skills) | no existe |
| Estado vivo | 38 capacidades, 98.983 palabras (2.605 por capacidad) | 47 capacidades, 59.912 palabras (1.275 por capacidad) |

Lectura por documento en las diez features: `spec.md`, mediana 4.465,5 (en 10 features); `plan.md`, 2.683 (en 7); `walkthrough.md`, 1.640 (en 10); `tasks.md`, 740 (en 7).

Documentos de anclaje de `8131f2705` (antes de la 0365) a `092623c68`: +4.931 palabras (+3,3 %). Las subidas mayores son `capabilities/estimation.md` (+1.315), `ROADMAP.md` (+930), `capabilities/validation.md` (+548), `capabilities/closing-merge.md` (+378) y `steering/debt.md` (+356). `steering/operations.md` sube +24 y se queda en 20.781 palabras: es lo que lee toda sesión que arranca una feature.

Límites de la comparación:
- Las features del kit cambian texto que sigue un agente, con contrato y pruebas. Varios cambios de OpenSpec son triviales (un renombrado de 234 palabras). Los patches del kit no entran en la muestra porque el dev-lead eligió solo features. Los de un fichero, entre 434 y 1.295 palabras, se midieron a mano al preparar la spec, sin script en esta rama.
- Aun comparando solo con la mitad grande de OpenSpec (1.586 – 5.575, mediana 3.622), la spec sola del kit (4.465,5) pasa de esa mediana y la lectura entera (9.231,5) la multiplica por 2,5.
- La evidencia solo existe en este repo (Art. I, pruebas de skills). Ningún proyecto la genera, y solo la lee la sesión de su propio cambio o quien busca un porqué (`architecture.md`, fila de `changes/`). No es sprawl para un proyecto.

### 3.1 elephant-goldfish-model (Google)

Fuente: [README](https://github.com/google/elephant-goldfish-model), [guía](https://github.com/google/elephant-goldfish-model/blob/main/docs/getting_started.md), skills `egm-drift-report` y `egm-lite`, leídos con `gh api` el 2026-11-30. Plugin Apache 2.0 para Claude Code, Codex y Antigravity.

**Qué propone**
- Separar al que diseña del que revisa: «Design with an elephant. Review with a goldfish.» El *elephant* tiene el contexto del proyecto y redacta la spec. Los *goldfish* revisan «without the earlier conversation, helping expose unstated assumptions and blind spots». La persona decide los trade-offs y aprueba.
- Un flujo de skills sueltas, no prescrito: «Use whichever skill serves your immediate bottleneck». Son `egm-brainstorm` (con un enjambre de goldfish que estresa el concepto), `egm-draft` (sección a sección con pausa), `egm-review` (cinco etapas), `egm-resolve`, `egm-bootstrap` (documentar un código existente), `egm-lite` (cambios pequeños) y `egm-drift-report`.
- **Drift report**: compara cada documento de una carpeta con el código actual e informa solo de lo que diverge («Report ONLY the differences»): funciones descritas y ausentes, modelos incompletos, valores fijos donde se planeó lógica, arquitectura distinta. «You decide whether to update the document or the code.»
- Revisar cualquier documento existente (un README, un plan de PR) contra el código, sin escribir spec.

**Qué tiene ya el kit**
- El reparto elephant/goldfish: la review de spec con revisores de contexto limpio (`skills/sdd-spec-review/`, `references/reviewer-brief.md`) y la revisión final por ejes de `sdd-verify`. Es la misma idea que el kit tomó de superpowers (revisores en subagente).
- Borrador sección a sección: «Play It Back» de `sdd-spec-writing`, con 4 o más tasks.
- Carril ligero: lite y patch (`sdd-propose`).
- Documentar un código existente: `sdd-init` en brownfield.
- Ningún paso compara `capabilities/` con el código: `sdd capability check` comprueba la forma y el tamaño (aviso de 5.000 palabras y de requisitos de más de 500 caracteres, patch 0352), no si el código hace lo que dice.

**Qué traer**
- **R1** — detector de drift entre una capacidad y el código: lista solo las divergencias y deja a la persona decidir qué se corrige. Es la única defensa contra lo que el radar llama especificaciones «verbose, unmaintained and contradictory» que el kit no tiene (§3.2).

**Qué no**
- El enjambre de goldfish en la fase de idea: la [research del hackaton](../../releases/v1.0.0/research-hackaton.md) midió que la review adversarial no aportó con el contrato cerrado, y 2–3 agentes fueron más rápidos que 15 (PRODUCT.md, «Por qué»).
- Revisar cualquier documento suelto con `egm-review`: no hay un caso de campo que lo pida. Si sale, la review de spec ya tiene el brief.
- Las skills sueltas sin flujo: el kit existe para que «el resultado dependa del proceso, no del criterio individual» (PRODUCT.md). Un flujo a la carta es justo lo contrario.

### 3.2 AI-driven documentation sprawl (radar de Thoughtworks)

Fuente: [blip](https://www.thoughtworks.com/radar/techniques/ai-driven-documentation-sprawl), leído el 2026-11-30 con `web-fetch`. Volumen 35, 2026-11-04, técnicas, **Caution**.

**Qué propone**
- El problema: los agentes y las herramientas de SDD generan Markdown en masa. Eso da una «illusion of software quality and rapid progress» y acaba en una «big ball of documentation mud». Nombra Spec Kit y BMAD.
- Las causas: «AI can produce polished, professional-looking docs in seconds»; «documentation rarely passes through automated quality gates or CI tests»; las specs se vuelven «verbose, unmaintained and contradictory».
- El efecto en los agentes: los ADR obsoletos y las specs en conflicto «consume valuable context and provide unreliable information».
- La recomendación: «treat Markdown as a first-class artifact» y dedicar esfuerzo humano a podar y consolidar, para que el contexto sea «crisp, relevant and authoritative». No da cifras ni prácticas concretas.

**Qué tiene ya el kit**
- Documentos acotados (constitution, Art. XI) y la tabla de `architecture.md`: cada documento tiene tipo, quién lo escribe, quién lo lee y su cota.
- Gates automáticas sobre el Markdown: `sdd roadmap check`, `sdd capability check` (forma y tamaño), `sdd decision check`, y en este repo `word-budget.test.ts` y `kit:own`.
- Contexto que no envejece: ADR inmutables con `status: superseded` y `sdd decision index --files`, que solo carga las que tocan las rutas. El agente lee `capabilities/` por índice (`sdd capability index`). Una carpeta de `changes/` solo la carga la sesión de su propio cambio o quien busca un porqué (`architecture.md`, fila de `changes/`).
- Poda: la cota de `operations.md`, «un aprendizaje nuevo sustituye o condensa otro» (`architecture.md`, tabla de documentos); lo de «En espera» de la deuda caduca tras dos releases; los tickets solo son fila si rompieron algo (CLAUDE.md, regla 6).

**Qué traer**
- **R2** — la spec que revisa la persona, más corta. Su mediana es de 4.465,5 palabras, 3,4 veces un cambio entero de OpenSpec (§3.0). El Principio 3 ya dice que «lo que revisa la persona es corto», pero nada lo mide. La fila mide qué secciones de la spec pesan y propone un aviso de tamaño en la CLI, como el de capacidades, con el umbral que salga de esa medida.
- **R3** — el tamaño de los documentos de anclaje, a la vista en cada corte: una línea en la retro de release con las palabras de cada documento de anclaje frente a la release anterior, desde la parte de anclaje de `measure.mjs` llevada a la CLI. Hoy solo este repo tiene topes (`word-budget.test.ts`); un proyecto no ve cuánto le crece el contexto. Es la poda humana que pide el radar, con un dato delante.

**Qué no**
- Una gate de calidad semántica de la prosa (el blip relacionado «Semantic review of AI-edited prose», en Assess): está en Assess y el kit ya revisa la spec con revisores.
- Limitar la evidencia de prueba (129.933 palabras en las diez features): no viaja a los proyectos ni la carga ningún agente (§3.0).

### 3.3 OpenSpec (radar de Thoughtworks, a Trial)

Fuente: [blip](https://www.thoughtworks.com/radar/tools/openspec), leído el 2026-11-30 con `web-fetch` (volumen 35, **Trial**; Assess en abril de 2026), y el clon `Fission-AI/OpenSpec` de `SDD_UPSTREAM_DIR` en `d0ee4513`, que es `2.2.0-8`: ocho commits sobre la v2.2.0, tres de ellos sin publicar (`feat(lifecycle)`).

**Qué propone**
- El radar: «several of our teams have reported success with it». Da «more predictable agent output and fewer unintended changes compared to bare prompting». Se diferencia de Spec Kit y Kiro porque «centers on a spec-anchored workflow»: «Changes are deltas against a persistent source-of-truth spec». Destaca el brownfield: «We particularly appreciate how it works on brownfield codebases». La edición de abril decía que Spec Kit y Superpowers «are better suited to greenfield projects».
- El límite: «maintaining the persistent spec still requires discipline». En abril pedía «re-evaluate the need for SDD tooling» a medida que los agentes ganen capacidades nativas.
- OpenSpec desde lo que copió el kit (v1.16.0 y v1.16.1) hasta `d0ee4513`:
  - 1.17: los ficheros de comando pasan a obsoletos.
  - 2.0: solo skills, sin ficheros de comando, una copia compartida en `.agents/skills/`.
  - 2.1: instalación global con el instalador `skills` de Vercel.
  - 2.1.1: avisa cuando un `MODIFIED` crece más allá del tope de 500 caracteres.
  - 2.2: una skill «router» de entrada única y una carpeta `references/` junto a `SKILL.md`.
  - Sin publicar (`dff0188f`, `cd541a0c`, `c56078dc`): *lifecycle actions*. El proyecto declara en `openspec/config.yaml` instrucciones con nombre para el agente y las engancha a momentos del flujo (crear, aplicar, archivar), en modo `suggest` o `auto`. Tres de los diez cambios de la muestra de §3.0 son de esto.
  - `verify-change.ts`, del que el kit adaptó las comprobaciones del delta del eje Spec (`spec-reviewer-prompt.md`), cambió 2 líneas.

**Qué tiene ya el kit**
- Los deltas `ADDED`/`MODIFIED`/`REMOVED` y `capabilities/` como estado vivo, que se funden al cerrar (`sdd capability merge`). Es justo la parte que valora el radar.
- La disciplina de mantener la spec viva: la fusión y su check en el cierre (`sdd-archive`), y el aviso de requisito de más de 500 caracteres (antes que OpenSpec 2.1.1).
- La entrada única: `using-sdd` hace de router y `sdd-propose` es la entrada de todo cambio. Las referencias van en `references/` desde el principio.
- Brownfield: `sdd-init` vuelca `capabilities/` de un código existente.
- Las *lifecycle actions* no las tiene. Su idea es la misma que el «enganche» que propuso la [research de la 0355](../20261118-204334-feature-0355-kit-policy-inventory/research.md): el kit carga en un paso del flujo la skill o el campo que declara el proyecto. Esa research dejó los cortes para que los decida el dev-lead, y en `ROADMAP.md` no hay fila abierta.

**Qué traer**
- Nada nuevo: lo que añadió OpenSpec 2.x ya lo tiene el kit, es distribución multiagente (fuera, ver «Qué no») o, en las *lifecycle actions*, es el enganche de la 0355, que ya espera la decisión del dev-lead. Las *lifecycle actions* son una referencia más para esa decisión, no una fila nueva. Los 2 cambios de línea de `verify-change.ts` los recoge `moon run kit:upstream` en la próxima release (Art. V).

**Qué no**
- Instalación global y multiagente (`.agents/skills/`, el instalador de Vercel): el kit se distribuye solo como plugin de Claude Code (`architecture.md`, «Distribución»).
- Sustituir el kit por OpenSpec: OpenSpec no trae ejecución (TDD, subagentes, revisión final), y el radar no dice que la necesite. El kit es las dos cosas.

### 3.4 Hindsight-driven development (Hackernoon)

Fuente: [artículo](https://hackernoon.com/hindsight-driven-development-an-iterative-approach-to-building-software-with-ai) de Sasha Apartsin, 2026-11-03. Es una opinión marcada «AI-assisted» y se leyó el 2026-11-30 con `web-fetch`. Según el agente, la página cargó entera, sin muro de pago.

**Qué propone**
- Las cinco reglas: «Don't write the spec first. Grow it» · «Build before you agree» · «Turn corrections into tests» · «Commit early only to what's costly to undo» · «Clean up what you keep».
- La spec escrita antes es «a guess with a signature on it» y «waterfall, rebranded for the AI era». Critica Spec Kit y Kiro.
- La spec «comes last»: la IA funde las correcciones en un documento y marca los desacuerdos. Lo caro de deshacer (APIs de otros equipos, contratos, regulación) sí se acuerda antes.
- Pedir varias versiones («Show me three different approaches») y tirar las primeras, porque cuestan «a few minutes and nothing else».
- Sin datos: el gráfico de coste está marcado «Illustrative, not measured».

**Qué tiene ya el kit**
- Probar antes de comprometerse: el carril spike y el modo «sondear» de `sdd-explore` (prueba desechable, sin artefactos).
- Convertir correcciones en pruebas: cada fallo de campo pasa a escenario (constitution, Art. I), y los tickets de `sdd-feedback` pasan a filas.
- Varias opciones antes de elegir: «Lay out the approaches» de `sdd-spec-writing`, con dos o tres enfoques.
- Acordar antes solo lo caro de deshacer: las ADR candidatas son «solo una decisión difícil de deshacer»; el patch va con la solución ya fijada.
- Limpiar lo que se queda: la revisión final de `sdd-verify` y el REFACTOR de `sdd-tdd`.

**Qué traer**
- Nada.

**Qué no**
- La spec al final, como norma: el kit midió lo contrario en un proyecto del equipo. La calidad la compran el contrato en la spec y los tests RED del hilo principal (PRODUCT.md, «Por qué», research del hackaton). El artículo no trae datos que lo rebatan.
- Construir antes de acordar en toda feature: ya existe donde paga (spike, sondear). Hacerlo por defecto quita el gate de la spec, el único sitio donde la persona aprueba (constitution, Principio 2: ceremonia proporcional, no ausente).

## 4. Recomendación

- **Elegida: la base se mantiene con cambios.** Los cambios son R1, R2 y R3 (§5): el peso de lo que escribe el kit, no la base.

**Pieza por pieza.** El reparto real sale de `upstream.json` (la fila 0340 lo resumía como «superpowers para ejecutar, OpenSpec para especificar»). De OpenSpec vienen el formato de la spec (el delta por requisito) y el estado vivo (`capabilities/`). De superpowers vienen la entrevista que escribe la spec, el plan, la ejecución, la verificación y el cierre.

| Pieza | Base (`upstream.json`) | Ruta en el kit | Qué dicen las fuentes | Recuento (§3.0) | Veredicto |
| --- | --- | --- | --- | --- | --- |
| Delta `ADDED`/`MODIFIED`/`REMOVED` y capacidades vivas | OpenSpec, concepto (v1.16.0) | `capability-template.md`, `spec-template.md`, `cli/src/capabilities/` | Radar: Trial por ser «spec-anchored» y bueno en brownfield; pide «discipline» para mantener la spec viva (§3.3) | 38 capacidades, 98.983 palabras: 2.605 por capacidad frente a 1.275; anclaje +3,3 % | se mantiene; el tamaño por capacidad ya lo cubre la 0333 (umbral de partición) |
| Comprobaciones del delta en la revisión | OpenSpec, adaptación (v1.16.1, `verify-change.ts`) | `sdd-verify/references/spec-reviewer-prompt.md` | EGM revisa con contexto limpio, igual (§3.1) | — | se mantiene; los 2 cambios de línea, a `kit:upstream` |
| Entrevista y forma de la spec | superpowers `brainstorming` (copia y concepto, v7.0.2) | `sdd-spec-writing`, `sdd-grilling`, `spec-template.md` | Radar de abril: Spec Kit y Superpowers «are better suited to greenfield projects», frente a los «spec deltas» de OpenSpec; Hindsight: la spec previa es «a guess» (sin datos); EGM: idea → borrador sección a sección → revisión (§3.1, §3.3, §3.4) | `spec.md`, mediana 4.465,5 palabras, 3,4 veces un cambio entero de OpenSpec | **se mantiene con cambios (R2)**: la spec lleva el delta de OpenSpec, aunque además lleva Intent, Scope, Approach, decisiones y tablas, y es lo que más pesa |
| Plan | superpowers `writing-plans` (copia, v7.0.2) | `sdd-plan-writing` | Ninguna fuente lo trata; Hindsight está contra planificar antes (opinión, sin datos) | `plan.md`, mediana 2.683 (en 7 de 10) | se mantiene; R2 lo mide con la spec |
| Ejecución: TDD, depuración, worktrees, Native, subagentes, agentes en paralelo | superpowers (copias y, los scripts de tasks, concepto; v7.0.2) | `sdd-tdd`, `sdd-debugging`, `sdd-worktrees`, `sdd-implement-native`, `sdd-implement-subagent`, `sdd-parallel-agents`, `cli/src/tasks/` | Hindsight: «Turn corrections into tests», que coincide; ninguna fuente la contradice | `tasks.md`, mediana 740 | se mantiene |
| Verificación y revisión final con revisores frescos | superpowers `verification-before-completion` y `requesting-code-review` (copias, v7.0.2) | `sdd-verify` y sus prompts | EGM llega al mismo reparto: elephant redacta, goldfish revisa (§3.1) | — | se mantiene |
| Cierre de la rama | superpowers `finishing-a-development-branch` (concepto, v7.0.2) | `sdd-archive` | Ninguna fuente lo trata | `walkthrough.md`, mediana 1.640 | se mantiene |
| Escritura y prueba de skills | superpowers `writing-skills` (copias, v7.0.2) | `sdd-agent-writing` | Fuera de las cuatro fuentes | — | sin veredicto: fuera del alcance |

- **Por qué**:
  - La parte de OpenSpec (el delta sobre una spec viva, `capabilities/`, brownfield) es la que el radar sube a Trial y elogia por encima de Spec Kit y Superpowers (§3.3).
  - De superpowers viene más de lo que decía la fila: también la entrevista de la spec y el plan. El radar pone a Superpowers del lado greenfield frente a los «spec deltas» de OpenSpec. El kit conserva la entrevista, pero su spec lleva el delta de OpenSpec, que es lo que el radar valora en brownfield. *Opinión*: el radar no dice qué pieza de Superpowers lo hace greenfield; la entrevista no parece serlo, porque toda feature de un proyecto con código pasa por ella y escribe un delta. Las copias de superpowers están en su última versión (v7.0.2 en `upstream.json` y en el clon). EGM llega por otro camino al mismo reparto de la ejecución y la revisión: contexto para redactar y revisores sin contexto (§3.1). El temor de la fila («que no hayamos cogido superpowers de base y al final sea openspec») no se cumple: el kit ya es las dos cosas, y ninguna fuente pide quitar una pieza de superpowers.
  - El riesgo que sí se confirma es el sprawl. Una feature del kit deja una mediana de 9.231,5 palabras de lectura frente a 1.323 por cambio en OpenSpec. La spec sola tiene 4.465,5, y cada capacidad pesa el doble (2.605 frente a 1.275) (§3.0, O2). El radar pone en Caution justo a las herramientas de SDD que generan Markdown (§3.2). El anclaje crece poco, +3,3 % en diez features (O3), así que el exceso está en el artefacto de cada cambio, sobre todo en la spec y el plan.
  - *Opinión*: el exceso está en la spec y el plan. Su estructura viene de `brainstorming` y `writing-plans` de superpowers, y el kit les añadió encima los bloques de decisiones, el 🦆, las tablas de lo que se retira y de las reglas medidas, y las enmiendas. Cada pieza se añadió por un fallo medido (Principio 1). R2 tiene que medir cuáles se pagan, las heredadas incluidas.
- **Descartadas**:
  - Cambiar la base a OpenSpec solo: se perdería la ejecución, y OpenSpec no la trae.
  - Pasarse a un modelo «spec al final» (Hindsight): va contra lo medido en el hackaton y no trae datos.
  - Adoptar EGM: es la misma idea de revisión que el kit ya tiene, sin flujo prescrito.

## 5. Lo que sale

- R1 — detector de drift entre una capacidad y el código: lista solo las divergencias (función descrita y ausente, valor fijo donde la capacidad pide una regla) y deja a la persona decidir qué se corrige; referencia: `egm-drift-report` de elephant-goldfish-model; evidencia: research de la 0340 §3.1 → fila del roadmap por abrir
- R2 — la spec que revisa la persona, más corta: medir qué secciones pesan en las specs y los planes de las diez features de la 0340 (spec, mediana 4.465,5 palabras, 3,4 veces un cambio entero de OpenSpec; plan, 2.683), las heredadas de `brainstorming` y `writing-plans` de superpowers incluidas, y proponer un aviso de tamaño en la CLI, como el de capacidades, con el umbral que salga de la medida; evidencia: research de la 0340 §3.0, §3.2 y §4 → fila del roadmap por abrir
- R3 — palabras de los documentos de anclaje en la retro de cada release, frente a la release anterior, desde la parte de anclaje de `measure.mjs` de la 0340 llevada a la CLI; evidencia: research de la 0340 §3.0 y §3.2 → fila del roadmap por abrir
