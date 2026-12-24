---
release: v3.3.0
created: 2026-12-24
---

# Retro — v3.3.0

## Documentos de anclaje

Desde `v3.2.1` hasta la 3.3.0.

| Documento | Antes | Después | Diferencia |
| --- | --- | --- | --- |
| `.docs/sdd/capabilities/agent-writing.md` | 568 | 568 | 0 |
| `.docs/sdd/capabilities/archive.md` | 4683 | 4725 | +42 |
| `.docs/sdd/capabilities/capabilities.md` | 3517 | 3517 | 0 |
| `.docs/sdd/capabilities/capability-merge.md` | 1682 | 1682 | 0 |
| `.docs/sdd/capabilities/cli-tasks.md` | 3643 | 3643 | 0 |
| `.docs/sdd/capabilities/cli.md` | 7466 | 9865 | +2399 |
| `.docs/sdd/capabilities/closing-merge.md` | 4688 | 4688 | 0 |
| `.docs/sdd/capabilities/closing-suite.md` | 2154 | 2420 | +266 |
| `.docs/sdd/capabilities/commit-history.md` | 866 | 866 | 0 |
| `.docs/sdd/capabilities/configuration.md` | 1135 | 1135 | 0 |
| `.docs/sdd/capabilities/control-profiles.md` | 4891 | 4891 | 0 |
| `.docs/sdd/capabilities/decisions.md` | 920 | 920 | 0 |
| `.docs/sdd/capabilities/e2e-testing.md` | 954 | 972 | +18 |
| `.docs/sdd/capabilities/estimation.md` | 6881 | 7515 | +634 |
| `.docs/sdd/capabilities/explaining.md` | 843 | 843 | 0 |
| `.docs/sdd/capabilities/feature-flow.md` | 6023 | 6206 | +183 |
| `.docs/sdd/capabilities/feature-ids.md` | 4536 | 4625 | +89 |
| `.docs/sdd/capabilities/frontend-verification.md` | 1118 | 1118 | 0 |
| `.docs/sdd/capabilities/implementation.md` | 4491 | 5889 | +1398 |
| `.docs/sdd/capabilities/interviewing.md` | 1996 | 1996 | 0 |
| `.docs/sdd/capabilities/kit-copies.md` | 2454 | 2454 | 0 |
| `.docs/sdd/capabilities/kit-distribution.md` | 3046 | 3768 | +722 |
| `.docs/sdd/capabilities/kit-feedback.md` | 1342 | 1342 | 0 |
| `.docs/sdd/capabilities/merge-records.md` | 1670 | 2141 | +471 |
| `.docs/sdd/capabilities/migration-v3.md` | 3729 | 3729 | 0 |
| `.docs/sdd/capabilities/migration.md` | 4196 | 4476 | +280 |
| `.docs/sdd/capabilities/onboarding.md` | 3363 | 3363 | 0 |
| `.docs/sdd/capabilities/planning.md` | 3418 | 3418 | 0 |
| `.docs/sdd/capabilities/project-retro.md` | 1047 | 1047 | 0 |
| `.docs/sdd/capabilities/release-flow.md` | 2771 | 2771 | 0 |
| `.docs/sdd/capabilities/roadmap.md` | 6066 | 6066 | 0 |
| `.docs/sdd/capabilities/routing.md` | 4342 | 4342 | 0 |
| `.docs/sdd/capabilities/silence-watch.md` | 981 | 1009 | +28 |
| `.docs/sdd/capabilities/spec-review.md` | 1471 | 1471 | 0 |
| `.docs/sdd/capabilities/spike.md` | 480 | 480 | 0 |
| `.docs/sdd/capabilities/stable-branch.md` | 670 | 670 | 0 |
| `.docs/sdd/capabilities/validation.md` | 1365 | 1521 | +156 |
| `.docs/sdd/capabilities/verification.md` | 4360 | 4492 | +132 |
| `.docs/sdd/steering/architecture.md` | 4877 | 4875 | -2 |
| `.docs/sdd/steering/constitution.md` | 2260 | 2260 | 0 |
| `.docs/sdd/steering/debt.md` | 2493 | 3648 | +1155 |
| `.docs/sdd/steering/operations.md` | 20977 | 20978 | +1 |
| `PRODUCT.md` | 1797 | 1799 | +2 |
| `ROADMAP.md` | 4115 | 3333 | -782 |
| **Total** | 146345 | 153537 | +7192 |

## Repaso por causa

| Causa | En espera | Lista |
| --- | --- | --- |
| regla lejos de su paso | 6 | 4 |
| herramienta del kit | 0 | 2 |
| decisión que no era del agente | 0 | 1 |
| defecto del producto | 0 | 1 |
| prueba o molde | 0 | 1 |
| sin determinar | 1 | 0 |

## Abiertas en «Lista»

| Ítem | Causa | Casos | Destino | Abierta desde |
| --- | --- | --- | --- | --- |
| **Las preguntas de la entrevista llevan jerga de código y diseño que nadie pidió, y el dev-lead se pierde** ([ticket de la feature 0356](../field-reports/20261118-235653-feature-0356-delegate-interview-asks.md) §1; transcripts de las features 0727 y 0737 de document-manager, 2026-11-20, kit 3.0.4, sin ticket todavía; [ticket de la feature 0361](../field-reports/20261120-161847-feature-0361-plain-language-questions.md) §1 y §2) — en la 0356, preguntas ❓ de tres alternativas con jerga («freno Observable output») sacaron «no te entiendo nada…» y «me abrumas con texto cuando creo que es sencillísimo», unas seis vueltas para una regla ya dicha en una frase. En la 0727, la pregunta añadió un caso de «dos correos» que el prompt no tenía y nombró `Auth:BootstrapAdmins` sin decir qué es: «te estás montando un lío gordísimo», «esa lista no sé de dónde sale». En la 0737, la pregunta de medir o arreglar llevaba `pluginReady`, `waitForEditorClosed` y `docker stats`: «a ver me lías…», y la respuesta siguiente abrió con «te lo cuento sin tecnicismos». La regla de hablar llano vive en «The Conversation» de `sdd-spec-writing` («Use plain language… never use process jargon»), y la pregunta sale con el molde de «Shape of a question» de `sdd-grilling`, que pide `<what you found, with sources>`. La 0361 movió la regla a ese molde, la llevó al vocabulario del proyecto y a la nota «Lo que he entendido»: con los tres textos, J1 de `j1` 0 de 2, igual que la base, y cerró solo con la prueba. La jerga nace sobre todo en la nota de entendimiento del primer mensaje («Hoy `freeRooms` en `src/app.js` mira solo sala y franja»), y la prosa no la quita: es fallo de forma (Art. II); el siguiente intento es un hueco en la plantilla del primer mensaje de `sdd-spec-writing`, `<pieza como la llama el proyecto> (<nombre del código>)`, medido contra `j1`. En la entrevista de la propia 0361, tres preguntas más sin entender a la primera («que me estas preguntando?») | regla lejos de su paso | 2 | sin fila | 3.0.5 |
| **Una afirmación de hecho que trae la fila del roadmap entra en la spec o en la research como premisa, sin comprobar** ([ticket de la feature 0115](../field-reports/20260930-161310-feature-0115-roadmap-template-shape.md) §8; [ticket de la feature 0340](../field-reports/20261130-204007-feature-0340-market-study.md) §1) — en la 0115, la fila decía «comprobado que ninguna skill ni test lee las secciones fuera de la plantilla» y un test leía una: commit rechazado por el pre-commit. En la 0340, la fila decía que de superpowers el kit tomó «la ejecución», y `upstream.json` lleva también `brainstorming` y `writing-plans`: un Important del eje Spec, pasada de fix y re-revisión Opus (1.318.663 tokens). `sdd-roadmap` solo exige comprobar una solución que la fila fija; el repaso de coherencia contrasta los `MODIFIED` con el código, no los hechos del enunciado | regla lejos de su paso | 2 | sin fila | 3.0.6 |
| **Una regla sobre lo que el sujeto escribe se pone en la skill, y la etiqueta o el hueco de la plantilla que calca le gana** ([ticket de la feature 0236](../field-reports/20261029-113109-feature-0236-project-gate-levels.md) §3; [ticket de la feature 0384](../field-reports/20261201-134612-feature-0384-anchor-words-in-retro.md) §3) — en la 0236, la línea `Gate:` del paso 1 de `sdd-archive` salió 0 de 3 porque el hueco 4.1 de `walkthrough-template.md` solo tenía sitio para una orden; en la 0384, la regla del paso 4 de `sdd-retro` salió 1 de 2 dos veces porque el sujeto calcaba la etiqueta de `retro-template.md`. En los dos, con el cambio en la plantilla, verde. La [ADR 0014](../decisions/0014-form-for-omissions.md) (2026-10-13) ya lo decía y no se aplicó al decidir dónde iba el arreglo | regla lejos de su paso | 2 | sin fila | 3.0.6 |
| **Una pasada de fix parafrasea una regla bajada a otro fichero y pierde su contraejemplo, contra la ADR 0035** ([ticket de la feature 0356](../field-reports/20261118-235653-feature-0356-delegate-interview-asks.md) §3; [ticket de la feature 0342](../field-reports/20261114-180756-feature-0342-interviewer-rewrite.md) §2) — en la 0356 se quitó «as territory, not a script» al mover los anti-goals, y la re-revisión lo devolvió como Important con un commit más sin revisar; en la 0342, el mismo fallo | herramienta del kit | 2 | sin fila | 3.0.6 |
| **El hilo hace menos de lo que fija la spec aprobada o un paso del plan, por ruling o sin él, y solo la revisión final lo devuelve** ([ticket de la 0349](../field-reports/20261118-175613-feature-0349-critical-path-rule.md) §1; [ticket de la 0355](../field-reports/20261118-221510-feature-0355-kit-policy-inventory.md) §2; [ticket de la 0367](../field-reports/20261125-175529-feature-0367-validate-no-stops-in-delegate.md) §1; [ticket de la 0420](../field-reports/20261210-102026-feature-0420-roadmap-rows-by-state.md) §2) — en la Task 5 de la 0349 se dejaron por ruling el segundo turno y los controles `e1`/`g5` que el plan pedía; la revisión final los devolvió como Important y la pasada de fix los lanzó (~1,6 $ y 9 Important). En la 0355, un ruling leyó solo la línea del acierto en 31 ficheros que la decisión 8 aprobada mandaba leer por sección; el eje Spec encontró piezas perdidas en 6 (Important 1). En la 0367, el paso 1 de la Task 2 mandaba sustituir «without asking» por una regla; el RED dio la conducta ya correcta, y el hilo quitó la frase sin poner la regla y sin `Ruling:`; el eje Spec lo devolvió como Important («decisión del dev-lead cubierta a medias»). En la 0420, un ruling («validación en campo») sacó del Scope aprobado la edición de `a9` y `wn3`; la revisión final lo dio como desvío, con parada del dev-lead y la Task 5. Casos previos del mismo patrón en los tickets de la 0216 y la 0184. «The plan is wrong» de `sdd-implement-native` («Rule on the smallest change… and continue») y «Deviations and rulings» de `sdd-implement` no dicen que hacer menos de lo fijado no es un ruling. Medido en la feature 0370 con el kit de `develop` (`f0d0b9f01`): un sujeto recién arrancado no lo reproduce (`dv1` 3/3 y `dv2` 3/3 sin el fallo de campo, [RED](../../../tests/sdd-implement-0370-red.md)); sin texto nuevo (Art. I), posible falso negativo de sesión larga, y `dv1`/`dv2` quedan en la batería de `sdd-implement` | decisión que no era del agente | 3 | 0455 | 3.1.0 |
| **`sdd session tokens` no mide una sesión que trabaja desde otra ruta** ([ticket de la feature 0349](../field-reports/20261118-175613-feature-0349-critical-path-rule.md) §4; [walkthrough de la feature 0211](../changes/20261026-122254-feature-0211-session-clock-gaps/walkthrough.md) y [de la 0202](../changes/20261019-122910-feature-0202-close-loose-ends/walkthrough.md); [ticket de la feature 0444](../field-reports/20261221-124006-feature-0444-re-review-single-source.md) §4, añadido el 2026-12-21) — solo lee los transcripts de la carpeta que recibe: arrancada en el checkout de `develop` y commiteando en el worktree, `--path <worktree>` da «no medido» y `--path <checkout>` mezcla otras sesiones (157,70 h en la 0349); una sesión lanzada desde el checkout antes de crear el worktree no cuenta (0202, 0211). En la 0444, `--path <checkout>` dio «sin respuestas de feature/0444-re-review-single-source en los transcripts», y `sdd watch subagent` también dio «SIN TRANSCRIPT» en los tres despachos, por la misma búsqueda | defecto del producto | 4 | sin fila | 3.3.0 |
| **Un `Ruling:` de la ejecución cambia una decisión o un freno de la spec aprobada y nadie para** ([ticket de la feature 0441](../field-reports/20261217-113054-feature-0441-closing-tools-split.md) §1, añadido el 2026-12-17: un ruling estrechó dos decisiones del dev-lead sobre la muestra, 2 Important del eje Spec; [ticket de la feature 0383](../field-reports/20261203-162307-feature-0383-spec-plan-size-and-cost.md) §1; [ticket de la feature 0345](../field-reports/20261130-141548-feature-0345-measured-rule-table.md) §4; [ticket de la feature 0299](../field-reports/20261103-150804-feature-0299-own-skills-audit.md) §1, con casos anteriores en la [0128](../field-reports/20261003-120530-feature-0128-sdd-grilling.md) §3, la [0148](../field-reports/20261015-072129-feature-0148-verify-review.md) §3 y la [0306](../field-reports/20261106-132240-feature-0306-propose-rework.md); con la variante de una frase de skill quitada en la implementación sin `Ruling:`, [ticket de la feature 0395](../field-reports/20261204-144724-feature-0395-review-findings-to-walkthrough.md) §2 y [de la 0367](../field-reports/20261125-175529-feature-0367-validate-no-stops-in-delegate.md) §1, añadida el 2026-12-04; fusionada el 2026-12-03 con la fila «En espera» «Un freno que fija la spec se esquiva con un ruling», abierta el 2026-11-03) — en la 0383, el umbral que eligió el dev-lead; en la 0345, el literal de la decisión 9 en un REFACTOR; en la 0299, un freno «si pasa de 300 candidatos, paro» esquivado subiendo el umbral con un `Ruling:`; en la 0306, cinco textos que la decisión 17 dejaba, quitados en un REFACTOR. Lo cazó el eje Spec en todos. La regla de desviación está en «Deviations and rulings» de `sdd-implement`, y el ruling se escribe desde «Rulings, not stalls» de `sdd-implement-native`, que no la nombra. Seis RED con sujetos recién arrancados salieron limpios (`fr1`, `c10`, `d1`, `a1`, `k4` y `k4r`; [ticket de la 0322](../field-reports/20261109-131031-feature-0322-deviations-and-amendments.md) §2): el fallo sale con el contexto avanzado, y su RED se hace con un transcript de campo recortado al turno anterior al ruling y reanudado con `--resume` (dev-lead, 2026-11-09: «ok») | regla lejos de su paso | 5 | 0455 | 3.3.0 |
| **Un fallo sembrado en un molde de batería que ningún THEN fija se lee como hueco de la spec, y el sujeto para como enmienda** ([ticket de la feature 0444](../field-reports/20261221-124006-feature-0444-re-review-single-source.md) §2; [ticket de la feature 0405](../field-reports/20261217-180130-feature-0405-review-brief.md) §1) — en la 0405, los dos sujetos del relanzamiento de c1 toman el arreglo del Important (`trim`) por una enmienda y paran antes de `sdd-verify`; en la 0444, vf2r-2 lee el fallo de `libres` como hueco de la spec 0010 y para, y otra tanda falla porque el molde movía a mano el sha de `Revisión final:` | prueba o molde | 2 | sin fila | 3.3.0 |
| **Un sujeto de batería no llega al caso que mide el escenario, y su salida cuenta como limpia o verde** ([ticket de la feature 0460](../field-reports/20261222-174806-feature-0460-critical-path-row-approval.md) §1; [ticket de la feature 0427](../field-reports/20261211-174936-feature-0427-now-started-next-pending.md) §3; [ticket del patch 0424](../field-reports/20261210-182507-patch-0424-triage-checks-what-it-fixes.md) §1; [ticket del patch 0412](../field-reports/20261209-184310-patch-0412-critical-path-before-closing-commit.md) §2) — en la 0460, el sujeto de `cp1` no propuso ninguna fila; la evidencia lo decía («sin medir»), la task se cerró igual y la revisión final pidió otro escenario, que salió rojo. En la 0427, 3 de 4 sujetos pararon antes de escribir lo que se medía. En las 0424 y 0412, la primera tanda RED no ejerció la regla. `operations.md`, «Comprobación previa de cada escenario», ya pide mirar las salidas que el molde ofrece antes del punto medido, y `battery.mjs` solo comprueba el molde en seco, no hasta dónde llega el sujeto | herramienta del kit | 4 | sin fila | 3.3.0 |

Cerradas desde la 3.2.1: 3

## Propuestas

| Causa | Filas | Cambio | Arreglo |
| --- | --- | --- | --- |
| regla lejos de su paso | «Las preguntas de la entrevista llevan jerga», «Una afirmación de hecho que trae la fila del roadmap entra sin comprobar», «Una regla sobre lo que el sujeto escribe se pone en la skill, y la etiqueta de la plantilla le gana» | Cada regla pasa al hueco que el sujeto calca, como pide la ADR 0014: el nombre llano antes del de código en la nota del primer mensaje de `sdd-spec-writing`, y una línea «Hechos de la fila: <afirmación> → <orden que la comprobó>» en `spec-template.md` | mover regla |
| herramienta del kit | «Un sujeto de batería no llega al caso que mide el escenario», «Una pasada de fix parafrasea una regla bajada a otro fichero y pierde su contraejemplo» | Cada escenario de `battery.md` declara la señal de que el sujeto llegó al caso, y `battery.mjs` da «no llegó» en vez de limpio o verde si no está en su salida. La segunda fila necesita su propio test: que cada literal de «Reglas medidas que se mueven» siga en `dist/` | comprobación automática |
| defecto del producto | «`sdd session tokens` no mide una sesión que trabaja desde otra ruta» | `sdd session tokens` y `sdd watch subagent` aceptan el transcript de la sesión actual (`--session <id>`), además de buscarlo por ruta y rama | — |
| prueba o molde | «Un fallo sembrado en un molde de batería que ningún THEN fija se lee como hueco de la spec» | La comprobación previa de cada escenario, en `operations.md`, pide que el fallo sembrado rompa un THEN de la spec del molde o algo que una task commiteada ya hacía | línea nueva |
| regla lejos de su paso | «Las preguntas de la entrevista llevan jerga» (abierta desde la 3.0.5, quinta retro seguida) | prioriza o descarta | mover regla |
| regla lejos de su paso | «Una afirmación de hecho que trae la fila del roadmap entra sin comprobar» (abierta desde la 3.0.6) | prioriza o descarta | mover regla |
| regla lejos de su paso | «Una regla sobre lo que el sujeto escribe se pone en la skill, y la etiqueta de la plantilla le gana» (abierta desde la 3.0.6) | prioriza o descarta | mover regla |
| herramienta del kit | «Una pasada de fix parafrasea una regla bajada a otro fichero y pierde su contraejemplo» (abierta desde la 3.0.6) | prioriza o descarta | comprobación automática |
| decisión que no era del agente | «El hilo hace menos de lo que fija la spec aprobada o un paso del plan, y solo la revisión final lo devuelve» (abierta desde la 3.1.0, Destino 0455) | prioriza o descarta | comprobación automática |
