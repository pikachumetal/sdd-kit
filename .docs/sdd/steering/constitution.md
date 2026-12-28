# Constitution — sdd-kit

Reglas no negociables del kit. La constitution manda sobre cualquier spec. Cada artículo es una regla con su porqué en una frase; la historia de cada regla está en su ADR de [`decisions/`](../decisions/).

## Principios

1. **Cada pieza de ceremonia nombra el fallo que evita, con evidencia, o sale.**
2. **La ceremonia es proporcional al cambio.**
3. **Lo que revisa la persona es corto; lo que lee el agente lleva índice y rutas.** No se guarda lo que se lee barato del código.
4. **Lo mecánico va a la CLI; el texto queda para el juicio.**
5. **Se mide si la ceremonia se paga:** además de horas y dólares, las vueltas (rondas de fix, re-revisiones, validaciones rechazadas).

## Art. I — Pruebas de skills

Ninguna skill nueva ni edición de una existente —recortes, traducciones y renombrados incluidos— sin su prueba:

- La guidance nueva lleva un test que falla antes de escribirla; si el baseline no exhibe el fallo, no se escribe.
- **Batería completa** en las skills de entrada, propose, verify y archive; **humo** (1-2 escenarios, n = 1) en todas; antes de cada release, las dos. Una edición lleva el tramo de su batería si la tiene y, si no, humo.
- **A/B** (la versión vigente contra la editada) solo ante una duda concreta. Cada fallo de campo pasa a escenario.
- **La previsión de coste** (sujetos, minutos y dólares) se declara antes del primer sujeto y la spec la repite. Lista cada paso nuevo o cambiado de lo que el agente sigue (`SKILL.md`, `references/`, `migrations/`) con su escenario o el motivo de no medirlo, y la lente técnica de la review de spec lo comprueba. Si la prueba la supera, dos tandas de REFACTOR y un relanzamiento incluidos, se para y decide el dev-lead: seguir, cerrar con lo medido y dejar lo pendiente como deuda, o recortar el alcance.
- **Renombrar, retirar o fusionar una skill es editarla**: se vuelve a medir su entrada, y la spec lleva su sección «Reglas medidas que se mueven», con una fila por paso, red flag y racionalización.

**Una pieza entra, otra sale**: la spec de toda feature o patch del kit dice qué retira o adelgaza; «nada» se justifica y se aprueba en el gate. Los topes de palabras viven en `cli/test/kit/word-budget.test.ts` y solo suben por decisión del dev-lead escrita en la spec.

El método (baterías, sujetos, matices de campaña) vive en `steering/operations.md`.

*Por qué*: una skill se escribe para que un agente la cumpla bajo presión, y solo una prueba dice si lo hace; la campaña completa en cada edición costaba más de lo que pagaba. [ADR 0002](../decisions/0002-skill-testing-by-battery.md)

## Art. II — La forma sigue al fallo

- Fallo de disciplina (sabe la regla y la salta bajo presión) → prohibición + tabla de racionalizaciones + red flags.
- Fallo de forma (cumple pero con la forma equivocada) → receta o contrato de cómo es el output.
- Elemento omitido (cumple, pero falta una pieza del output o un paso de orden o búsqueda) → hueco obligatorio en la plantilla, no prosa al lado; con una orden delante (CLI, `grep`), esa orden, antes de reescribir texto.
- Fase obligatoria que se lee y se salta (una referencia con «First thing: read») → la fase va en su skill, que se carga entera y deja su invocación; las referencias son de consulta ([ADR 0038](../decisions/0038-mandatory-phase-in-a-skill.md)).
- Comportamiento condicional → predicado observable («si existe `.docs/sdd/estimation.md`…»), nunca cláusulas de excepción.
- Una excepción de la guía lleva su contraejemplo (el motivo que no vale), y la prueba tiene un escenario donde esa excepción es la salida fácil.

*Por qué*: cada fallo pide su forma; una excepción sin contraejemplo es la salida fácil. [ADR 0025](../decisions/0025-command-checks-order-and-search.md) · [ADR 0014](../decisions/0014-form-for-omissions.md)

## Art. III — Idioma

Texto humano (docs, tests, cuerpo de los commits) en castellano con ortografía correcta; nombres de skill y de fichero en inglés kebab-case. Las skills se escriben en inglés y cada una le dice al agente que hable con el usuario en su idioma; `kit:own` rechaza la prosa en castellano en `skills/`.

*Por qué*: el inglés es el idioma del ecosistema de skills y gasta menos tokens por instrucción, y el equipo lee en castellano. [ADR 0004](../decisions/0004-skills-in-english.md)

## Art. IV — Convenciones que el kit fija a los proyectos

- **Documentos y artefactos**: `PRODUCT.md`, `ROADMAP.md` y `CHANGELOG.md` en la raíz del proyecto; el resto en `.docs/sdd/` (`steering/`, `decisions/`, `capabilities/`, `changes/`, `releases/vX.Y.Z/`); naming `<yyyyMMdd-HHmmss>-(feature|patch|proposal)-<id>-<slug>` en UTC, en `changes/` (las `-task-` anteriores a la v2.0.0 se leen y no se renombran); módulos por predicado observable.
- **Ids**, según `ids.mode` en `.docs/sdd/sdd-kit.json`: en `tracker`, el id del gestor de tickets (0000 si no hay; el de la épica para una propuesta); en `sequence`, la secuencia única de features, patches y propuestas del proyecto.
- **Merge**: a la rama de integración, según la política que el usuario declara en `sdd-kit.json` y aplican las skills que la leen (el cierre de feature y el de patch); sin política declarada, lo decide el usuario. El merge a la rama estable y el tag los decide siempre una persona.
- **Historia de la rama**: en una feature, un commit de apertura, uno por task del plan y uno de cierre; en un patch, fix y cierre; los intermedios se juntan al quedar limpia la revisión de cada hito (`sdd-implement/references/commit-milestones.md`).
- **Método de ejecución**, que elige para cada plan el handoff de `sdd-plan-writing` con `execution: auto` en `sdd-kit.json`, el default: Native, la más barata, o SDD (un subagente por task), los dos de `sdd-implement`, cuando se quiere revisión por task o el plan es tan largo que sus últimas tasks correrían con el contexto compactado. Con `execution: native` o `subagent`, el proyecto lo fija.
- **Política de modelos**, la de `sdd-implement`: modelo y effort se declaran siempre al despachar —omitir el modelo hereda el de la sesión, y declarar el modelo sin el effort hace que el subagente herede el de la sesión—; gama media como suelo para revisores e implementadores que trabajan desde prosa; el tier más barato, solo para transcribir código ya escrito en el plan y arreglos mecánicos de un fichero. En Claude Code el effort viaja en el tipo de agente (`sdd-kit:effort-low`, `-medium` y `-high`) junto al `model`; si el harness no lo expone, salvo en Codex y en Antigravity, el plan escribe «effort: no disponible en este harness, hereda el de la sesión»; en esos dos el plan no cambia y el despacho se traduce con la tabla del contexto de arranque, que puede omitir el modelo o el effort. `fable` y `opus xhigh`, prohibidos por defecto salvo justificación escrita en la task. La revisión final sale en ejes (`sdd-verify`): Spec y Arquitectura en Opus, Código en Sonnet, con effort high; un eje cambia de modelo solo con datos. La sesión que ejecuta en Native es el implementador y su modelo lo elige el usuario; el kit le recomienda gama media (Sonnet, effort medium) en la última parada antes de ejecutar, porque la sesión no puede cambiar su propio modelo. Bajar solo el effort de Opus no es gama media. El walkthrough registra modelo y effort de cada fase.
- **Nivel de verificación**: lo fija la spec, con evidencia por THEN y verificación visual cuando hay pantalla; la configuración personal (`sdd-kit.local.json`) cambia cómo trabaja la persona con el agente, nunca cuánto se comprueba.

Cambiar cualquiera de estas convenciones es un cambio mayor: spec dedicada y revisión de las skills afectadas. Un proyecto consumidor puede desviarse, por escrito en su propia constitution.

*Por qué*: el resultado debe depender del proceso y no de quien ejecuta, y el coste lo deciden el método y los modelos, medidos en turnos y no en precio por token. [ADR 0005](../decisions/0005-artifact-and-branch-conventions.md) · [ADR 0012](../decisions/0012-documents-by-reader.md) · [ADR 0006](../decisions/0006-model-policy-and-execution.md) · [ADR 0015](../decisions/0015-final-review-in-three-axes.md) · [ADR 0051](../decisions/0051-dispatch-translated-at-session-start.md)

## Art. V — Versionado

SemVer en `.claude-plugin/plugin.json`. Una release es **mayor** si tras ella un proyecto tiene que cambiar algo para seguir trabajando (una frase o un comando que deja de funcionar, un artefacto que cambia de forma, una migración con pasos además del marcador); si no, menor, o patch si solo arregla. Cada release: bump de versión, entrada en `CHANGELOG.md` y `skills/sdd-upgrade/references/migrations/vX.Y.Z.md`, con «no changes to the project», su verificación y su línea `**Writes**:` si no cambia nada. El proyecto declara en `.docs/sdd/sdd-kit.json` la versión que tiene aplicada, y «actualízame al kit» aplica solo las migraciones posteriores. Toda pregunta o dato que añade una migración va también en las init, desde una sola fuente. Cada release sube sus copias a las versiones nuevas de sus fuentes (`upstream.json`) con `kit:copies-update`, y apunta en la deuda solo lo que no entra con la fusión.

*Por qué*: sin migración en cada release el marcador de los proyectos no avanza, y un proyecto nuevo nunca pasa por las migraciones viejas. [ADR 0007](../decisions/0007-versioning-and-migrations.md)

## Art. VI — Commits

Tipo/scope en inglés, título y cuerpo en castellano, nunca title-only. Las ramas de este repo siguen la forma de la historia del Art. IV.

*Por qué*: el tipo en inglés lo leen las herramientas, y el porqué del cambio lo lee el equipo.

## Art. VII — Dogfooding

Los cambios no triviales del kit pasan por su propio flujo (arranque de feature → spec → plan → implementación → cierre), con artefactos en `.docs/sdd/changes/`; los fixes pequeños deterministas, por el carril patch.

*Por qué*: el kit solo se prueba de verdad usándolo, y cada sesión del propio repo es un caso de campo.

## Art. VIII — Una sola fuente de plantillas

Las plantillas canónicas viven solo en `skills/sdd-templates/templates/`. Ninguna copia a mano, ni en este repo ni en los proyectos: al crear un artefacto se calca del skill `sdd-templates`, y la de `dist/` la genera el build y un test la compara.

*Por qué*: las copias de cada proyecto derivaban de las del kit sin que nadie se enterara. [ADR 0008](../decisions/0008-single-template-source.md) · [ADR 0023](../decisions/0023-dist-committed.md)

## Art. IX — Fuentes y fork

El kit es un fork propio. Toma de las siete fuentes de `upstream.json` (superpowers, OpenSpec, Spec Kit, mattpocock/skills, MADR, impeccable y Wondel), copiando o solo el concepto según `THIRD_PARTY_NOTICES.md`, con su aviso en `THIRD_PARTY_NOTICES.md` (fuente, versión y licencia). Una pieza copiada es del kit: la mantiene el kit y se prueba con el Art. I. Parte de su fuente sin tocar lo que funciona: la evidencia de la fuente vale para el Principio 1, y quitar una frase sin sustituirla exige un A/B que demuestre que funciona sin ella. Lo que el kit hace distinto sustituye la frase de la fuente; nunca se añade al lado contradiciéndola. Un problema, en una copia o en una skill propia, se arregla mejorando la frase que falla, no añadiendo otra.

*Por qué*: vestir superpowers con overrides costaba una revisión por cada versión suya y dejaba fuera lo mejor de otros métodos; y una frase del kit junto a la de su fuente deja dos reglas que se contradicen. [ADR 0009](../decisions/0009-fork-instead-of-dressing-superpowers.md) · [ADR 0022](../decisions/0022-three-rules-for-kit-text.md)

## Art. X — Calidad de código

Aplica al código ejecutable del kit (scripts, tests) y viaja **literal** en las Restricciones globales de todo plan y en el encargo de todo implementador y revisor.

- **Sin comentarios que repitan el código.** Un comentario existe solo si sin él la línea no se entiende, y antes se intenta que el nombre o una extracción lo hagan innecesario. Lo que se conserva es el *porqué* no deducible (una convención heredada, un límite externo). La ayuda de `--help` no es un comentario.
- **Sin comentarios que citen documentos.** Un comentario nunca referencia la constitution, una spec, una task, un requisito ni `capabilities/`; la trazabilidad vive en el commit y en el walkthrough.
- Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell. Texto humano (mensajes, warnings, ayuda) en castellano con tildes (Art. III).
- El revisor marca el incumplimiento como Important, no como estilo, salvo un umbral numérico superado en una unidad (21 líneas con un límite de 20), que es Minor.

*Por qué*: un subagente no hereda el `CLAUDE.md` del dev-lead, y un comentario que cita un documento envejece con él sin explicar nada. [ADR 0010](../decisions/0010-executable-code-quality.md), [ADR 0011](../decisions/0011-node-cli.md)

## Art. XI — Documentos acotados

Todo documento de `.docs/sdd/` y de la raíz que fija el Art. IV es de uno de estos tipos, y no los mezcla:

- **Documento de estado**: dice cómo es el proyecto hoy. Se reescribe; no se le añade.
- **Artefacto de evento**: dice qué pasó y por qué, un fichero por evento. Su cuerpo no se reescribe: lo posterior se añade como adenda fechada.
- **ADR** (`.docs/sdd/decisions/NNNN-<slug>.md`): el porqué de una regla, en la forma de la [ADR 0001](../decisions/0001-bounded-documents-and-adr.md). Es inmutable: una decisión nueva escribe otra ADR y la vieja solo cambia su `status` a `superseded by NNNN`.

Fuera quedan el changelog, un diario que solo crece por arriba y del que solo se lee la cabecera, y el log de estimación, que genera un script. Cada documento declara quién lo escribe, quién lo lee y qué lo acota, en la tabla de `architecture.md`; un documento sin dueño o sin lector no se crea. Lo que no cabe en un documento de estado va al artefacto del evento que lo produjo (el porqué de una feature, a su spec; lo decidido para una release, a su resumen; una decisión de una consulta, a una propuesta); una regla o un descarte, al documento de anclaje de su tema, y su historia, a una ADR.

*Por qué*: un documento al que solo se le añade crece hasta que nadie lo lee entero, y el porqué de una regla no es estado ni pertenece a una sola feature. [ADR 0001](../decisions/0001-bounded-documents-and-adr.md)
