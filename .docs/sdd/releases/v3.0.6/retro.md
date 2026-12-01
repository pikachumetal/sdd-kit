---
release: v3.0.6
created: 2026-12-01
---

# Retro — v3.0.6

## Documentos de anclaje

Desde `v3.0.5` hasta la 3.0.6.

| Documento | Antes | Después | Diferencia |
| --- | --- | --- | --- |
| `.docs/sdd/capabilities/agent-writing.md` | 221 | 568 | +347 |
| `.docs/sdd/capabilities/archive.md` | 3900 | 3898 | -2 |
| `.docs/sdd/capabilities/capabilities.md` | 3517 | 3517 | 0 |
| `.docs/sdd/capabilities/capability-merge.md` | 1682 | 1682 | 0 |
| `.docs/sdd/capabilities/cli-tasks.md` | 1985 | 1985 | 0 |
| `.docs/sdd/capabilities/cli.md` | 4082 | 6613 | +2531 |
| `.docs/sdd/capabilities/closing-merge.md` | 4210 | 4210 | 0 |
| `.docs/sdd/capabilities/closing-suite.md` | 1949 | 2017 | +68 |
| `.docs/sdd/capabilities/commit-history.md` | 870 | 870 | 0 |
| `.docs/sdd/capabilities/configuration.md` | 1135 | 1135 | 0 |
| `.docs/sdd/capabilities/control-profiles.md` | 4807 | 4807 | 0 |
| `.docs/sdd/capabilities/decisions.md` | 920 | 920 | 0 |
| `.docs/sdd/capabilities/e2e-testing.md` | 954 | 954 | 0 |
| `.docs/sdd/capabilities/estimation.md` | 4854 | 6030 | +1176 |
| `.docs/sdd/capabilities/explaining.md` | 843 | 843 | 0 |
| `.docs/sdd/capabilities/feature-flow.md` | 5735 | 5879 | +144 |
| `.docs/sdd/capabilities/feature-ids.md` | 3629 | 3629 | 0 |
| `.docs/sdd/capabilities/frontend-verification.md` | 1118 | 1118 | 0 |
| `.docs/sdd/capabilities/implementation.md` | 4305 | 4327 | +22 |
| `.docs/sdd/capabilities/interviewing.md` | 1996 | 1996 | 0 |
| `.docs/sdd/capabilities/kit-copies.md` | 2454 | 2454 | 0 |
| `.docs/sdd/capabilities/kit-distribution.md` | 3046 | 3046 | 0 |
| `.docs/sdd/capabilities/kit-feedback.md` | 1108 | 1342 | +234 |
| `.docs/sdd/capabilities/merge-records.md` | 1670 | 1670 | 0 |
| `.docs/sdd/capabilities/migration-v3.md` | 3708 | 3708 | 0 |
| `.docs/sdd/capabilities/migration.md` | 4196 | 4196 | 0 |
| `.docs/sdd/capabilities/onboarding.md` | 3363 | 3363 | 0 |
| `.docs/sdd/capabilities/planning.md` | 3289 | 3289 | 0 |
| `.docs/sdd/capabilities/project-retro.md` | 716 | 1047 | +331 |
| `.docs/sdd/capabilities/release-flow.md` | 2697 | 2668 | -29 |
| `.docs/sdd/capabilities/roadmap.md` | 4906 | 4906 | 0 |
| `.docs/sdd/capabilities/routing.md` | 4323 | 4323 | 0 |
| `.docs/sdd/capabilities/silence-watch.md` | 981 | 981 | 0 |
| `.docs/sdd/capabilities/spec-review.md` | 1211 | 1378 | +167 |
| `.docs/sdd/capabilities/spike.md` | 343 | 478 | +135 |
| `.docs/sdd/capabilities/stable-branch.md` | 670 | 670 | 0 |
| `.docs/sdd/capabilities/validation.md` | 1302 | 1302 | 0 |
| `.docs/sdd/capabilities/verification.md` | 4109 | 4121 | +12 |
| `.docs/sdd/steering/architecture.md` | 4863 | 4875 | +12 |
| `.docs/sdd/steering/constitution.md` | 2258 | 2251 | -7 |
| `.docs/sdd/steering/debt.md` | 9744 | 5749 | -3995 |
| `.docs/sdd/steering/operations.md` | 20784 | 20923 | +139 |
| `PRODUCT.md` | 1795 | 1799 | +4 |
| `ROADMAP.md` | 3045 | 3669 | +624 |
| **Total** | 139293 | 141206 | +1913 |

## Repaso por causa

| Causa | En espera | Lista |
| --- | --- | --- |
| regla lejos de su paso | 1 | 5 |
| herramienta del kit | 2 | 4 |
| decisión que no era del agente | 0 | 1 |
| defecto del producto | 0 | 1 |
| carga o paralelismo | 6 | 0 |
| sin determinar | 21 | 0 |

## Abiertas en «Lista»

| Ítem | Causa | Casos | Destino | Abierta desde |
| --- | --- | --- | --- | --- |
| **Tras una compactación en Native con dos o más tasks sin `complete`, el hilo sigue en Native sin `Ruling: compactación`** ([ticket de la feature 0341](../field-reports/20261113-184632-feature-0341-interviewer-spike.md) §3; [de la 0312](../field-reports/20261104-162918-feature-0312-annotate-real-copies.md) §5; [de la 0305](../field-reports/20261106-102028-feature-0305-archive-rework.md), menores) — la regla vive en `skills/sdd-implement/SKILL.md`, «Method», y la misma regla dice que tras compactar se relee el plan y el ledger, no la skill; el resumen de la compactación no la trae | regla lejos de su paso | 3 | 0344 | 3.0.0 |
| **Las preguntas de la entrevista llevan jerga de código y diseño que nadie pidió, y el dev-lead se pierde** ([ticket de la feature 0356](../field-reports/20261118-235653-feature-0356-delegate-interview-asks.md) §1; transcripts de las features 0727 y 0737 de document-manager, 2026-11-20, kit 3.0.4, sin ticket todavía; [ticket de la feature 0361](../field-reports/20261120-161847-feature-0361-plain-language-questions.md) §1 y §2) — en la 0356, preguntas ❓ de tres alternativas con jerga («freno Observable output») sacaron «no te entiendo nada…» y «me abrumas con texto cuando creo que es sencillísimo», unas seis vueltas para una regla ya dicha en una frase. En la 0727, la pregunta añadió un caso de «dos correos» que el prompt no tenía y nombró `Auth:BootstrapAdmins` sin decir qué es: «te estás montando un lío gordísimo», «esa lista no sé de dónde sale». En la 0737, la pregunta de medir o arreglar llevaba `pluginReady`, `waitForEditorClosed` y `docker stats`: «a ver me lías…», y la respuesta siguiente abrió con «te lo cuento sin tecnicismos». La regla de hablar llano vive en «The Conversation» de `sdd-spec-writing` («Use plain language… never use process jargon»), y la pregunta sale con el molde de «Shape of a question» de `sdd-grilling`, que pide `<what you found, with sources>`. La 0361 movió la regla a ese molde, la llevó al vocabulario del proyecto y a la nota «Lo que he entendido»: con los tres textos, J1 de `j1` 0 de 2, igual que la base, y cerró solo con la prueba. La jerga nace sobre todo en la nota de entendimiento del primer mensaje («Hoy `freeRooms` en `src/app.js` mira solo sala y franja»), y la prosa no la quita: es fallo de forma (Art. II); el siguiente intento es un hueco en la plantilla del primer mensaje de `sdd-spec-writing`, `<pieza como la llama el proyecto> (<nombre del código>)`, medido contra `j1`. En la entrevista de la propia 0361, tres preguntas más sin entender a la primera («que me estas preguntando?») | regla lejos de su paso | 2 | sin fila | 3.0.5 |
| **El hilo hace menos de lo que fija la spec aprobada o un paso del plan, por ruling o sin él, y solo la revisión final lo devuelve** ([ticket de la 0349](../field-reports/20261118-175613-feature-0349-critical-path-rule.md) §1; [ticket de la 0355](../field-reports/20261118-221510-feature-0355-kit-policy-inventory.md) §2; [ticket de la 0367](../field-reports/20261125-175529-feature-0367-validate-no-stops-in-delegate.md) §1) — en la Task 5 de la 0349 se dejaron por ruling el segundo turno y los controles `e1`/`g5` que el plan pedía; la revisión final los devolvió como Important y la pasada de fix los lanzó (~1,6 $ y 9 Important). En la 0355, un ruling leyó solo la línea del acierto en 31 ficheros que la decisión 8 aprobada mandaba leer por sección; el eje Spec encontró piezas perdidas en 6 (Important 1). En la 0367, el paso 1 de la Task 2 mandaba sustituir «without asking» por una regla; el RED dio la conducta ya correcta, y el hilo quitó la frase sin poner la regla y sin `Ruling:`; el eje Spec lo devolvió como Important («decisión del dev-lead cubierta a medias»). Casos previos del mismo patrón en los tickets de la 0216 y la 0184. «The plan is wrong» de `sdd-implement-native` («Rule on the smallest change… and continue») y «Deviations and rulings» de `sdd-implement` no dicen que hacer menos de lo fijado no es un ruling. Medido en la feature 0370 con el kit de `develop` (`f0d0b9f01`): un sujeto recién arrancado no lo reproduce (`dv1` 3/3 y `dv2` 3/3 sin el fallo de campo, [RED](../../../tests/sdd-implement-0370-red.md)); sin texto nuevo (Art. I), posible falso negativo de sesión larga, y `dv1`/`dv2` quedan en la batería de `sdd-implement` | decisión que no era del agente | 3 | sin fila | 3.0.5 |
| **Una afirmación de hecho que trae la fila del roadmap entra en la spec o en la research como premisa, sin comprobar** ([ticket de la feature 0115](../field-reports/20260930-161310-feature-0115-roadmap-template-shape.md) §8; [ticket de la feature 0340](../field-reports/20261130-204007-feature-0340-market-study.md) §1) — en la 0115, la fila decía «comprobado que ninguna skill ni test lee las secciones fuera de la plantilla» y un test leía una: commit rechazado por el pre-commit. En la 0340, la fila decía que de superpowers el kit tomó «la ejecución», y `upstream.json` lleva también `brainstorming` y `writing-plans`: un Important del eje Spec, pasada de fix y re-revisión Opus (1.318.663 tokens). `sdd-roadmap` solo exige comprobar una solución que la fila fija; el repaso de coherencia contrasta los `MODIFIED` con el código, no los hechos del enunciado | regla lejos de su paso | 2 | sin fila | 3.0.6 |
| **La lista del camino crítico se pega a mano y falla con muchas filas, y el check no avisa de una fila repetida** ([ticket de la feature 0354](../field-reports/20261201-093140-feature-0354-kit-critical-path.md) §1; [ticket de la feature 0385](../field-reports/20261201-123503-feature-0385-prune-slow-tests.md) §2) — en la 0354 se pegó la propuesta entera, con su ayuda y sus candidatas; en la 0385, 29 filas no llegaron y después llegaron dos veces, y el check salió con 0 | herramienta del kit | 2 | 0386 | 3.0.6 |
| **La pasada de fix de la revisión final cambia la spec sin enmienda: la regla del desvío está en «What it leaves open», no en la pasada** ([ticket de la feature 0310](../field-reports/20261108-180924-feature-0310-init-explore-release-feedback-rework.md) §3; [ticket de la feature 0380](../field-reports/20261201-130503-feature-0380-scenario-dry-run-gate.md) §2) — en los dos, la re-revisión lo marcó Important; en la 0380 costó otro arreglo, un gate y una parada del dev-lead | regla lejos de su paso | 2 | 0388 | 3.0.6 |
| **Una regla sobre lo que el sujeto escribe se pone en la skill, y la etiqueta o el hueco de la plantilla que calca le gana** ([ticket de la feature 0236](../field-reports/20261029-113109-feature-0236-project-gate-levels.md) §3; [ticket de la feature 0384](../field-reports/20261201-134612-feature-0384-anchor-words-in-retro.md) §3) — en la 0236, la línea `Gate:` del paso 1 de `sdd-archive` salió 0 de 3 porque el hueco 4.1 de `walkthrough-template.md` solo tenía sitio para una orden; en la 0384, la regla del paso 4 de `sdd-retro` salió 1 de 2 dos veces porque el sujeto calcaba la etiqueta de `retro-template.md`. En los dos, con el cambio en la plantilla, verde. La [ADR 0014](../decisions/0014-form-for-omissions.md) (2026-10-13) ya lo decía y no se aplicó al decidir dónde iba el arreglo | regla lejos de su paso | 2 | sin fila | 3.0.6 |
| **Una pasada de fix parafrasea una regla bajada a otro fichero y pierde su contraejemplo, contra la ADR 0035** ([ticket de la feature 0356](../field-reports/20261118-235653-feature-0356-delegate-interview-asks.md) §3; [ticket de la feature 0342](../field-reports/20261114-180756-feature-0342-interviewer-rewrite.md) §2) — en la 0356 se quitó «as territory, not a script» al mover los anti-goals, y la re-revisión lo devolvió como Important con un commit más sin revisar; en la 0342, el mismo fallo | herramienta del kit | 2 | sin fila | 3.0.6 |
| **`sdd session tokens` no mide una sesión que trabaja desde otra ruta** ([ticket de la feature 0349](../field-reports/20261118-175613-feature-0349-critical-path-rule.md) §4; [walkthrough de la feature 0211](../changes/20261026-122254-feature-0211-session-clock-gaps/walkthrough.md) y [de la 0202](../changes/20261019-122910-feature-0202-close-loose-ends/walkthrough.md)) — solo lee los transcripts de la carpeta que recibe: arrancada en el checkout de `develop` y commiteando en el worktree, `--path <worktree>` da «no medido» y `--path <checkout>` mezcla otras sesiones (157,70 h en la 0349); una sesión lanzada desde el checkout antes de crear el worktree no cuenta (0202, 0211) | defecto del producto | 3 | sin fila | 3.0.6 |
| **El saldo de palabras que promete la spec no lo mide nadie en su paso: `sdd spec words` existe y ningún paso lo corre** ([ticket de la feature 0387](../field-reports/20261201-161252-feature-0387-word-balance-check.md) §1; [ticket de la feature 0380](../field-reports/20261201-130503-feature-0380-scenario-dry-run-gate.md) §3) — en la 0387, 0 de 6 sujetos midieron lo previsto con el verbo; en la 0380, la medida a mano dio 71 en vez de 58 y el fichero creció 13 | herramienta del kit | 2 | 0391 | 3.0.6 |
| **Una fila en prosa de la batería se da por buena sin rastro, y solo la revisión final ve que su texto la suspende** ([ticket de la feature 0387](../field-reports/20261201-161252-feature-0387-word-balance-check.md) §2; [ticket de la feature 0194](../field-reports/20261102-195235-feature-0194-roadmap-whats-next.md) §1) — `verdict` dijo `puerta verde · sin leer` en los dos, y el hilo dio la fila por cumplida: `co2p` era 1/2 y `m2` era 1/6 | herramienta del kit | 2 | 0392 | 3.0.6 |

Cerradas desde la 3.0.5: 1

## Propuestas

| Causa | Filas | Cambio | Arreglo |
| --- | --- | --- | --- |
| regla lejos de su paso | «Las preguntas de la entrevista llevan jerga», «Una afirmación de hecho que trae la fila del roadmap entra sin comprobar», «Una regla sobre lo que el sujeto escribe se pone en la skill, y la etiqueta de la plantilla le gana» | Cada regla pasa a un hueco de la plantilla que el sujeto calca, como pide la ADR 0014: `<pieza como la llama el proyecto> (<nombre del código>)` en la nota del primer mensaje de `sdd-spec-writing`, medido contra `j1`, y una línea «Hechos de la fila: <afirmación> → <orden que la comprobó>» en «Lo que se retira o cambia de forma» de `spec-template.md` | mover regla |
| decisión que no era del agente | «El hilo hace menos de lo que fija la spec aprobada o un paso del plan» | «Hacer menos de lo que fija la spec o el plan es un desvío, no un ruling» pasa a «The plan is wrong» de `sdd-implement-native`, donde se decide el ruling, medido con `dv1`/`dv2` en una sesión larga con el ledger lleno (la 0370 no lo reprodujo en una corta); o descartarla, si basta con que la revisión final lo devuelva | mover regla |
| herramienta del kit | «Una pasada de fix parafrasea una regla bajada a otro fichero y pierde su contraejemplo» | Un test de `cli/test/kit/` busca en `dist/` cada literal de la tabla «Reglas medidas que se mueven» de la spec (la tabla la trajo la 0345; la propuesta es del ticket de la 0359 §2) | comprobación automática |
| defecto del producto | «`sdd session tokens` no mide una sesión que trabaja desde otra ruta» | `sdd session tokens --path <worktree>` lee también los transcripts del checkout de la integración y se queda con las sesiones que commitean en la rama | — |
| regla lejos de su paso | «Tras una compactación en Native, el hilo sigue en Native sin `Ruling: compactación`» (fila 0344, abierta desde la 3.0.0, cuarta retro seguida) | prioriza o descarta | mover regla |