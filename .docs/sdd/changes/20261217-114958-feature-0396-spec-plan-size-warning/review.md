# Review — spec 0396

## Ronda 1

Dos revisores Sonnet (dominio, técnica), effort medium.

**Aceptado** — [D1/T6 Crítico] el requisito vivo «La CLI se ejecuta con Node y sin dependencias» enumera los verbos y no incluye los nuevos → MODIFIED encubierto → añadido `#### MODIFIED` de ese requisito con `spec size` y `plan size`, y el noun `plan` en Capacidades y Scope.
**Aceptado** — [D2 Crítico] ✋ 7 sustituía el humo del Art. I por «el test del verbo» → reescrita la decisión 7: se escala la desviación del Art. I (humo sin batería) a ✋ con su justificación, que el dev-lead aprueba en el gate.
**Aceptado** — [D3 Importante] el delta no tocaba «Límites» ni «Regla ante conflicto» → añadidas ambas al delta con su valor completo; «Idioma» queda como ✋ (sin cambio, no se reimprime para no vaciarla al fusionar).
**Aceptado** — [D4/T2 Importante] la cita a es-ES/`anchor words` era falsa (imprimen sin separador) → números sin separador de miles, decimal con coma (`4875,5`); decisión 5 reescrita.
**Aceptado** — [D5/T1 Importante] el GIVEN de `spec size` sumaba justo sin hueco para la cabecera y «resto (400)» era ambiguo → GIVEN con números cerrados y cabecera.
**Aceptado** — [D6 Importante] asimetría spec/plan sin justificar → decisión 2: la spec mide el fichero entero (su cabecera paga: 🦆 y «Validación:»), el plan sin cabecera (frontmatter y título no pagan).
**Aceptado** — [D7 Importante] el anti-objetivo chocaba con la tasa real de aviso → Intent declara la tasa esperada (4/10 specs, 4/7 planes, ~mitad de las decisiones por ser 65 la mediana) y por qué es aceptable; no se pasa a percentil (reabriría la decisión del dev-lead de la 0383).
**Aceptado** — [D8/T7 Importante] el saldo combinado no era medible por fila → ambas filas de «Topes de palabras» con `saldo ≤ 0`; la llamada de `sdd-spec-approval` va en la tirada de órdenes de la pasada de coherencia (no crece); decisión 6 reescrita.
**Aceptado** — [D9 Importante] faltaba la fila de `sdd-spec-approval` y la procedencia de «Proportion» → fila añadida; «Proportion» es texto upstream (superpowers), se sustituye con marca `<!-- kit: 0396 -->` y lo contrasta `kit:copies` (Art. IX); citada la evidencia de que ninguna skill tiene batería.
**Aceptado** — [T3 Importante] el parseo de decisiones no estaba fijado por escenario → AND con una decisión de 70 palabras en continuaciones sangradas, una lista `1.` en otra sección que no avisa, `k` = número escrito, solo dentro de `## ✋`.
**Aceptado** — [T4 Importante] bordes sin escenario → AND de 1 y 2 secciones, spec sin ✋, empate por orden de aparición, plan = 3210 sin aviso, exit 1 sin fichero, exit 2 sin `--artifact`.
**Aceptado** — [T5 Importante] `## ` dentro de fences del plan rompía la partición → «Límites»: una línea `## ` dentro de un bloque de código no abre sección; AND con un fence que contiene `## x` y un plan sin `##`.
**Aceptado** — [D10 Menor] → `no existe el artefacto: <ruta>` añadido a «Avisos»; los dos verbos heredan el exit 2 del uso mal formado.
**Aceptado** — [T8 Menor] decisiones de cuerpo no en ✋ (desempate, test no commiteado, asimetría) → a ✋.
**Aceptado** — [T9 Menor] silencio sin decisiones largas → AND: sin decisiones > 65 no escribe nada de decisiones.
**Aceptado** — [T10 Menor] → fila en «Dónde se prueba» para el registro del noun `plan` y `--help`.

Sin rechazos. Dos Crítico aceptados → segunda ronda (un revisor Sonnet, siete puntos).

## Ronda 2

Un revisor Sonnet, siete puntos, sobre la spec corregida. Un Crítico de esta ronda va al gate plegado, sin tercera ronda.

**Aceptado** — [R2-1 Crítico] mi encuadre del Art. I estaba invertido (sin batería → obliga el humo; el gate no dispensa un artículo) → ✋ 7 reescrita: no es dispensa; se declara el «motivo de no medir con sujeto» paso a paso (Art. I), previsión 0 sujetos, lo comprueba la lente técnica.
**Aceptado** — [R2-2 Importante] «Proportion» es relativa y `plan size` absoluta → ✋ 9 y fila 1: la comprobación relativa se retira a propósito, la reemplaza el umbral absoluto 3210 (decisión R2 de la 0383); es sustitución, no pide A/B.
**Aceptado** — [R2-3 Importante] el saldo combinado no se medía por fila → ✋ 6 reescrita: combinado ≤ 0 por la rebaja de `sdd-plan-writing`; `sdd-spec-approval` crece dentro de su tope; su fila pasa a «sin cambio».
**Aceptado** — [R2-4 Importante] dos formas de marca → una sola, `<!-- kit: 0396 · sustituye: «…» -->`, cuenta en el saldo, la que acepta `kit:copies`.
**Aceptado** — [R2-5 Importante] `word-budget.test.ts` no mide saldos → «Dónde se prueba»: `word-budget` solo el tope absoluto; el saldo lo mide `sdd spec words` en el gate.
**Aceptado** — [R2-6 Importante] el método de conteo es contrato → «Límites»: `countWords` (`split(/\s+/)`), el `##` cuenta en su sección, la decisión incluye su token `N.`.
**Aceptado** — [R2-7 Importante] `--project-root` sin uso → quitado del contrato; los dos verbos solo toman `--artifact`.
**Aceptado** — [R2-8 Menor] `Tamaño:` decía «por debajo de» (falso si = umbral) → «no pasa de»; con el valor igual al umbral escribe esa línea y no avisa.
**Aceptado** — [R2-9 Menor] bordes de fences → «Límites» y AND: fence sin cerrar, `~~~`, fichero sin `##`.
**Aceptado** — [R2-10 Menor] Intent vs Scope → alineado (`sdd-spec-writing` no se toca). La preocupación de que esta spec se autoavise no aplica: mide 4499 palabras, por debajo de 4875,5.

Sin rechazos. Fin de la review.
