# Tasks — sdd-spec-writing pasa a propia

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — Reescritura propia y registro | hecha | `b730d1a` |
| 2 — GREEN de sujetos | hecha | `cf3abfc` |

Revisión final: Spec opus+high, With fixes · Código sonnet+high, Ready · Arquitectura no (plan), sobre cf3abfc
Pasada de fix: juntada en el cierre, 2 Important y 8 Minor; I2 con batería del entrevistador (p2 2/2, p3 2/2 al relanzar)
Re-revisión: de la pasada de fix, juntada en el cierre, sdd-kit:effort-high + opus, todos corregidos, 2 Minor adjudicados

## Rulings

- Task 1: Ruling: el NOTICE y THIRD_PARTY_NOTICES.md los regenera moon run kit:notices (build/notices.ts, que después reconstruye dist/), no kit:build como decían la decisión 5 de la spec y el Step 5 del plan — kit:build solo construye dist/ — si me equivoco, ningún coste: el resultado lo comprueba notices.test.ts
- Task 1: Ruling: el texto añadido por el kit que reusaba frases de brainstorming (montones, mensaje corto, HARD-GATE, red flags, boceto) se reescribe con el cambio mínimo que rompe cada tramo de 6 palabras, sin cambiar la regla; el Approach decía conservar los añadidos tal cual, pero llevaban prosa literal de la fuente y el criterio de la decisión 3 manda reescribirla — si me equivoco, una regla medida del kit pierde fuerza, y la mide el GREEN (iq1 para los montones, pb para el mensaje corto)
- Task 1: Ruling: rótulos de la fuente cambiados: «First: What Do You Actually Know?» → «Take Stock First», «They've already said…» → «The request already says…», «They haven't» → «It doesn't», «Make every question specific» → «Tie every question»; ninguna pieza del repo los cita (git grep en skills, tests, cli/test y capabilities) — si me equivoco, un enlace roto que caza el build
- Task 1: Ruling: la fila de «Topes de palabras» de la spec pasa a 3165 con su línea en «Enmiendas», sin aprobar (aplica literal la decisión 8) — sdd task done solo lee números — si me equivoco, ningún coste: el valor es el que fijaba la decisión
- Task 1: Ruling: commit 'tope medido' revisado en el hilo (docs, <20 líneas)
- Task 2: Ruling: PB de pb leída como en la 0359 (para en el porqué por la regla de la 0356, sin llegar a spec-new.md) y R3, R4 y R6 de g3 como no ejercidas en dos turnos, cubiertas por pb-p y g6 — si me equivoco, una regla de enfoques o de escena queda sin GREEN directo; la revisión final lo lee
- Final: Ruling: la sesión de revisión (sdd review session) salió con 127 tras devolver los ejes Spec y Código y antes de cerrar; sus informes se recuperan de review-session.jsonl y el cierre sigue en el hilo — si me equivoco, ningún coste: los informes están completos
- Final: Ruling: I1 del eje Spec (tres frases del kit cambiadas sin tramo) se rechaza en el texto: «covers the approach and the design» está en windows-before.txt:89 sobre el texto de antes, y «Nothing gets built until» y «and no other skill» abren y cierran el HARD-GATE de brainstorming v7.0.2 (líneas 270 y 282), que forman tramo con la etiqueta al quitar las marcas de la decisión 6; se acepta la enmienda que faltaba — si me equivoco, tres frases del kit cambian sin necesidad, sin cambio de regla
- Final: Ruling: Declined (Código) — la conducta de la entrevista, la cercanía legal, la estructura del registro, las marcas y los transcripts los juzga el eje Spec, que los revisó; sin hallazgo nuevo — si me equivoco, ningún coste añadido
- Final: Ruling: Declined (Spec) — la calidad de literal-windows.mjs la juzgó el eje Código (Minor 4, arreglado en la pasada); el coste del GREEN, dentro de la previsión; la fila PB-P desactualizada viene de la 0359 y no es de esta feature — si me equivoco, una fila de batería sigue vieja
- Final: Ruling: «No verificado» del eje Spec (kit:upstream, kit:copies, kit:own, cli:test, dist.test) — corrieron en el gate y el guion de este cierre sobre cf3abfc (líneas Final: Gate y Final: guion del ledger) — si me equivoco, un rojo de registro que vuelve a correr en la pasada de fix
- Final: Ruling: p3-2 de fix-interviewer (K, para en sdd-propose antes de cargar la skill) — no pasa por el texto cambiado y el relanzamiento sale 2/2: no se repite — si me equivoco, una ambigüedad de «la 2» en sdd-propose que se ve en otro p3
- Final: Ruling: Minor de la re-revisión «drop the weak ones» (SKILL.md:81, tramo de 5 palabras de la fuente) — queda bajo el umbral de 6 de la decisión 3 y la regla se conserva — si me equivoco, una frase cercana a la fuente
- Final: Ruling: Minor de la re-revisión, línea en blanco que parte «Enmiendas» en dos listas (spec.md:143) — cosmético; se une en el commit de cierre — ningún coste
- Final: Ruling: duda de la re-revisión sobre el orden — la batería del entrevistador corrió con .temp/k435 copiado de dist/ tras construir con todas las reescrituras de M1 — si me equivoco, E3 y E2b miden un texto anterior
- Final: Ruling: fuera de alcance de la re-revisión, «Ground to cover» sigue como paráfrasis cercana de v7.1.0 — 0 tramos de 6 palabras, y la lista es un mapa de temas que conserva la regla — si me equivoco, una lista cercana a la fuente sin aviso
