---
id: 20261203-142716-feature-0383-spec-plan-size-and-cost
title: Research — qué pesa en la spec y el plan, y en qué fase se va el coste del hilo
spec: ./spec.md
status: done
created: 2026-12-03
timeboxed: 2h
---

# Research — qué pesa en la spec y el plan, y en qué fase se va el coste del hilo

## 1. Pregunta a resolver

¿Qué secciones de la spec y del plan pesan, y en qué fase se van los tokens y el reloj del hilo de una feature del kit?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — palabras por sección de spec y plan, con mediana, origen, veredicto de pago y sumas comprobadas | cumple | spec, mediana 3.863,5 palabras; «✋ Decisiones», 2.374,5 (61 %); plan, mediana 3.552 (en 7 de 10: las tres lite no llevan plan) | `out/sections.md`; `node measure.mjs` → `features: 10 · cuadra: sí`; veredictos en §3.1 |
| O2 — tokens, dólares y reloj por fase, con la suma de fases igual a `sdd session tokens` | cumple | por dólares: revisión 36 %, implementación 25 %, spec 20 %, cierre 16 %, plan 2 % | `out/phases.md`; `node phases.mjs` → `features: 10 · fases = total: sí`; `sdd estimation report --root .` |
| O3 — umbral de spec y de plan con su cuenta | cumple | spec (full), 5.653,5 palabras del fichero entero; plan, 3.210 sin su cabecera (frontmatter y título); cada uno avisa en 4 features de la muestra | §3.3 |
| O4 — cada fila propuesta con su coste esperado y lo que bajaría, atada a O1 u O2 | cumple | 4 filas, R1–R4 | §5 |

## 3. Medidas

### 3.1 Palabras por sección (O1)

Origen: `node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/measure.mjs` → `out/sections.md`. La muestra son las diez últimas features con walkthrough en `d6889ec4e`: 0344, 0387, 0379, 0385, 0380, 0384, 0354, 0378, 0340 y 0381. De ellas, seis son full, tres lite (0379, 0385 y 0381) y una spike (0340). La mediana de la spec es de 3.863,5 palabras, por debajo de las 4.465,5 de la muestra de la 0340, y aun así es 2,9 veces un cambio entero de OpenSpec (1.323).

**Spec.** Las medianas son por sección. «Paga» quiere decir que la sección nombra un fallo medido, con su cita, o trae la evidencia de su fuente (Art. IX). Sin cita, «sin evidencia».

| Sección | Mediana | n | Origen | ¿Paga? |
| --- | --- | --- | --- | --- |
| ✋ Decisiones: propuesta de review y decisiones numeradas | 1.427,5 | 10 | regla de superpowers (brainstorming L290, «Say them out loud»); la forma, del kit | sí — fuente (Art. IX) |
| ✋ Decisiones: Hallazgos de la review | 778 | 9 | kit | sí — los tickets 0302, 0304, 0312, 0315 y 0316 lo citan como «Fuente». Lo lee sobre todo un agente: ver R1 |
| ✋ Decisiones: tomadas con el dev-lead | 105,5 | 10 | kit | sí — `CLAUDE.md`, regla 3: en la 0025, sin la frase del dev-lead, se saltó la spec |
| Delta de comportamiento | 1.728 | 6 | OpenSpec v1.16.0, concepto | sí — fuente; se funde en `capabilities/` |
| cabecera (frontmatter, título, 🦆 y «Validación:») | 225 | 10 | kit | sí — el 🦆 y «Validación:» los lee la persona en el gate; el 🦆 tiene batería (`sdd-rubber-duck`, ticket 0175) |
| Approach | 182,5 | 10 | superpowers brainstorming L237-238 | sí — fuente |
| Dónde se prueba | 182 | 9 | kit | sí — ticket 0186 (`g1-2` enmendó «Dónde se prueba») |
| Previsión de coste | 168,5 | 6 | kit | sí — Art. I; tickets task-0058 y 0064 (previsión inflada sin medir un sujeto) |
| Reglas medidas que se mueven | 144 | 6 | kit | sí — Art. I y IX; ticket 0345; `measured-rules.test.ts` |
| Enmiendas | 137,5 | 10 | kit | sí — tickets 0310 §3 y 0380 §2 (una pasada de fix cambió la spec sin enmienda) |
| Lo que se retira o cambia de forma | 137 | 10 | kit | sí — Art. I («una pieza entra, otra sale»); ticket 0302 |
| Intent | 132 | 9 | superpowers brainstorming L234 | sí — fuente |
| Scope | 113 | 9 | superpowers brainstorming L235 | sí — fuente |
| Topes de palabras | 88 | 7 | kit | sí — Art. I (`word-budget.test.ts`); ticket 0387 |
| Capacidades | 40 | 10 | OpenSpec, concepto | sí — fuente |
| Términos y ADR | 39 | 10 | mattpocock/skills v1.3.2, concepto (`skills/engineering/domain-modeling`) | sí — fuente; ningún ticket la nombra |
| Aprobaciones | 26 | 10 | kit | sí — `CLAUDE.md`, regla 3 (la 0025) |
| Forma spike | 141 | 1 | kit | sin evidencia citada; solo en spikes, fuera del umbral de una spec full |

Lo que viene de `brainstorming` (Intent, Scope y Approach) suma 427,5 palabras, el 11 % de la mediana. El resto del peso es del kit. El bloque ✋ es el 61 % de la spec (de 614 a 3.153 palabras). Lleva una mediana de 12 decisiones numeradas, de entre 9 y 19. Medidas una a una, las 133 decisiones de la muestra tienen una mediana de 65 palabras. Si ninguna pasara de 65, cada spec bajaría una mediana de 359,5 palabras, entre 24 y 922. Detrás del ✋ va el delta, en las seis specs que lo llevan.

**Plan** (7 features):

| Sección | Mediana | Origen | ¿Paga? |
| --- | --- | --- | --- |
| 2. Tasks | 1.561 | superpowers writing-plans L92 | sí — fuente |
| 4. Self-review | 366 | superpowers writing-plans L163 | sí — fuente |
| Decisiones que he tomado yo | 359 | kit | sí — ADR 0006 (política de modelos) |
| 1. Decisiones técnicas | 265 | §1.1, writing-plans L23; el resto, kit | sí — fuente (§1.1) |
| Restricciones globales | 219 | superpowers writing-plans L70 | sí — fuente; Art. X |
| Review Focus | 138 | superpowers writing-plans L77 | sí — fuente; ticket task-0009 |
| cabecera de writing-plans (Goal, Architecture, Tech Stack, Spec) | 96 | superpowers writing-plans L52-68 | sí — fuente |
| Phase -1 — Pre-Implementation Gates | 75 | Spec Kit v1.2.6, concepto (`spec-driven.md:211`) | sí — fuente |
| Estimación y esfuerzo | 68 | kit | sí — `estimation.md`, avisos de sesgo (2026-09-02 y 2026-09-07) |
| 3. Validación final | 63 | kit | sí — `operations.md` §Testing, «Gate de cierre» (patch 0183, 0223, 0233 y 0251) |
| cabecera (frontmatter y título) | 52 | kit | sin evidencia de fallo: la leen las herramientas |
| Documentos de anclaje | 1.647 | otras (fuera de plantilla) | sin evidencia citada; solo en la 0384 |

En el plan es al revés: el peso es heredado. Tasks, Self-review, Restricciones, Review Focus y la cabecera de `writing-plans` suman 2.380 palabras, el 67 % de la mediana.

### 3.2 Tokens, dólares y reloj por fase (O2)

Origen: `node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/phases.mjs` → `out/phases.md`. El script lee los mismos transcripts que `sdd session tokens`, con su mismo código (`cli/src/session/`). Las fases son las de la decisión 7 de la spec, cada una abierta por una skill:

- la spec, por `sdd-propose`;
- el plan, por `sdd-plan-writing`;
- la implementación, por `sdd-implement`, el commit de apertura o la primera task;
- la revisión, por `sdd-validate`, así que el gate de cierre cae en ella;
- el cierre, por `sdd-archive` o el commit de cierre.

Una skill cargada con `Read` no abre fase, porque `cli/src/session/clock.ts` solo guarda `skill` y `command` de cada llamada. Las diez features de la muestra invocan sus skills con `Skill`, y si falta una frontera, la nota de la fila lo dice. El precio sale de `pricing` de este `sdd-kit.json`.

| Fase | Hilo, mediana (M tokens) | Subagentes, mediana (M tokens) | Hilo, mediana ($) | Subagentes, mediana ($) | Total, mediana ($) | Suma de las 10 ($) | % del $ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| spec | 9,4 | 0,8 | 4,85 | 0,77 | 5,89 | 56,15 | 20 % |
| plan | 1,4 | 0 | 0,71 | 0,00 | 0,71 | 5,97 | 2 % |
| implementación | 22,7 | 0 | 6,24 | 0,00 | 6,24 | 70,28 | 25 % |
| revisión | 18,9 | 5 | 5,53 | 3,49 | 9,02 | 100,57 | 36 % |
| cierre | 15,7 | 0 | 3,99 | 0,00 | 3,99 | 43,38 | 16 % |
| **Total** | — | — | — | — | 31,49 | 276,34 | 100 % |

El reloj sale de `timing.json`, contando agente más ejecución (medianas): spec y plan, 17,5 min; implementación, 40,5 min; revisión, 21,5 min; cierre, 0 min. `sdd estimation report --root .` da la mediana real por fase de todas las tareas medidas del proyecto, no solo de la muestra: apertura, 0,27 h (n = 74); implementación, 0,36 h (n = 74); revisión, 0,36 h (n = 54); cierre, 0,01 h (n = 70). Coincide en que el cierre apenas tiene reloj; la implementación de la muestra (40,5 min) es casi el doble. `timing.json` mide la revisión desde el último `sdd-verify`, no desde `sdd-validate`, así que su reloj de revisión no incluye el gate.

Lectura:

- **La revisión es la fase más cara, y el 61 % lo paga el hilo.** Son 9,02 $ de mediana: 5,53 $ del hilo (gate, plegado de hallazgos, pasada de fix y re-revisión) y 3,49 $ de los revisores. La tabla no parte esos 5,53 $ por paso.
- **El cierre cuesta el 16 % del dinero y casi nada de reloj.** `timing.json` se escribe antes del commit de cierre (`estimation.md`, «Tiempos por fase»), así que su reloj no ve el resto. Los tokens sí: 15,7 M de mediana, en turnos cortos sobre todo el contexto acumulado. Lo que va después del merge (el ticket y el aviso a `develop`) cuesta entre 0,69 y 1,45 $ por feature (columna «Tras el merge»). El resto del cierre va antes del merge: walkthrough, `timing.json`, el commit de cierre y `sdd merge`.
- **La sesión mide más que el log.** En la 0344, el total de la sesión es 32,02 $ frente a 30,11 $ de la columna «Sesión ($)» de `estimation-log.md`. El log mide antes del commit de cierre, y la diferencia (1,91 $) es lo posterior: 0,69 $ son posteriores al merge, y el resto (1,22 $, por diferencia, sin medir aparte) queda entre el commit de cierre y el merge.
- **El plan es barato de escribir** (2 %): pesa al leerlo, no al escribirlo.
- **Los sujetos de las campañas no entran en la tabla.** Corren en carpetas temporales y su transcript no está en el del worktree. En la muestra suman 31,52 $ en seis features (columna «Sujetos» de `estimation-log.md`), y todo va a la implementación.
- **Dos líneas del Review Focus del plan no tienen caso en la muestra**: ninguna feature tiene dos transcripts, y la 0340 sí tiene `plan.md`. Las ramas que las tratan existen en `phases.mjs` (`notes()`), y el cruce con `sdd session tokens` cazaría una suma mal hecha. Pero ningún dato de la muestra las ejercita.

### 3.3 Umbral (O3)

Lo eligió el dev-lead: la suma de las medianas de las secciones que se pagan (opción 1). En la spec full pagan todas sus secciones de plantilla. «Forma spike» y «Documentos de anclaje» quedan fuera: no son de la plantilla de una spec full y no traen cita. En el plan queda fuera además la cabecera (frontmatter y título), que solo leen las herramientas. El aviso cuenta lo mismo que el umbral: la spec entera y el plan sin su cabecera.

- **Spec (full)**: 1.427,5 + 778 + 105,5 + 1.728 + 225 + 182,5 + 182 + 168,5 + 144 + 137,5 + 137 + 132 + 113 + 88 + 40 + 39 + 26 = **5.653,5 palabras**. Avisa en las cuatro full con delta y campaña: 0344 (6.139), 0387 (7.620), 0384 (6.017) y 0378 (7.483). Si sale R1, el umbral baja a 4.875,5 (sin los 778 de los hallazgos).
- **Plan**: 1.561 + 366 + 359 + 265 + 219 + 138 + 96 + 75 + 68 + 63 = **3.210 palabras**. Avisa en 0344 (4.120 sin cabecera), 0387 (4.228), 0378 (3.838) y 0384 (3.504); 0380 (3.015) y 0354 (3.045) se quedan por debajo.
- **Lo que no hace**: el umbral de la spec queda por encima de la mediana de hoy (3.863,5), porque suma secciones que solo llevan algunas specs (el delta, la previsión de coste, las reglas medidas). Caza los extremos, pero no baja la mediana. Como en la spec full pagan todas, la decisión 6 de la spec manda bajar dentro de las secciones: los hallazgos (R1) y las decisiones del ✋ por encima de 65 palabras (R2).

## 4. Recomendación

- **Elegida**: abrir R1–R4 (§5). R1 y R2 recortan dentro de la sección que más pesa: el ✋, el 61 % de la spec. R2 avisa además con los umbrales de §3.3. R3 deja medido el coste por fase en cada cierre (Principio 5). R4 investiga la fase más cara antes de recortarla. **Por qué**: según O1, el peso de la spec es del kit (el ✋, 61 %) y el del plan es heredado (67 %). Según O2, la revisión y el cierre suman el 52 % del dinero, y en la revisión el 61 % lo paga el hilo.
- **Descartadas**:
  - Recortar secciones heredadas del plan (Tasks, Self-review): todas pagan por su fuente (Art. IX), y escribir el plan cuesta el 2 %. Sin un A/B, quitarlas va contra el Art. IX.
  - Un umbral por debajo de la mediana (p. ej. 3.000 palabras): no sale de la medida que eligió el dev-lead, y avisaría en 8 de 10 specs.
  - Atacar la implementación: es el 25 % del dinero, y lo que la mueve son las campañas de sujetos, que ya tienen su previsión (Art. I).
  - Recortar el delta (1.728 de mediana en 6 specs): es lo que se funde en `capabilities/` y lo que el radar valora de OpenSpec (research de la 0340, §3.3).

## 5. Lo que sale

`estimation.md` no define tallas S, M y L, así que el coste esperado sale de las medianas por carril de la muestra (`estimation-log.md`): full, 1,5 h y 30 $ de sesión; lite, 1,1 h y 14 $; spike, 1 h y 12 $ (la 0340). Los sujetos, al precio de `estimation.md`: de 0,6 a 0,9 $ por sujeto de un turno.

- **R1 — «Hallazgos de la review» sale de la spec y pasa al walkthrough §2**, que ya registra la review en una línea. La spec que revisa la persona bajaría una mediana de 778 palabras (el 20 %; entre 238 y 992 por spec). Toca `sdd-spec-approval` (dónde se pliegan los hallazgos) y `spec-template.md`. Es una edición de skill y lleva su humo (Art. I). Carril lite, ~1,1 h, ~14 $ de sesión y 1–2 $ de sujetos. Evidencia: §3.1 → fila del roadmap por abrir.
- **R2 — aviso de tamaño de la spec y el plan en la CLI**, como el de capacidades. Avisa cuando una spec full pasa de 5.653,5 palabras (4.875,5 si sale R1) o un plan, sin su cabecera, de 3.210, y nombra sus tres secciones más largas. Avisa también de cada decisión del ✋ de más de 65 palabras: la plantilla ya pide «una línea por decisión». Lo corren la pasada de coherencia de `sdd-spec-approval`, para la spec, y la comprobación «Proportion» del self-review de `sdd-plan-writing`, para el plan, sustituyendo una frase en cada una. Hoy avisaría en 4 de 10 specs y en 4 de 7 planes. Si se corrigiera lo avisado por decisión, cada spec bajaría una mediana de 359,5 palabras. Carril feature, ~1,5 h, ~30 $ y 1–2 $ de sujetos. Evidencia: §3.1 y §3.3 → fila del roadmap por abrir.
- **R3 — `sdd session tokens --artifact` guarda tokens y dólares por fase en `timing.json`, y `estimation-log.md` los agrega**. Es `phases.mjs` llevado a `cli/src/session/`, con el plan separado de la spec por `sdd-plan-writing` y la revisión desde `sdd-validate`. No baja nada por sí sola: es el dato del Principio 5 en cada cierre, para medir R1, R2 y R4. Carril feature, ~1,5 h, ~30 $. Evidencia: §3.2 → fila del roadmap por abrir.
- **R4 — spike: en qué se van los 5,53 $ del hilo en la revisión** (mediana; los revisores, 3,49 $). Hay que partir la fase en gate, plegado de hallazgos, pasada de fix y re-revisión, contar turnos y contexto por turno, y proponer el recorte con su ahorro. La revisión es el 36 % del dinero, 9,02 $ de mediana por feature. El spike no baja nada por sí solo: deja la fila con el recorte medido. Carril spike, ~1 h, ~12 $; puede correr solo con `phases.mjs`, sin esperar a R3. Evidencia: §3.2 → fila del roadmap por abrir.
