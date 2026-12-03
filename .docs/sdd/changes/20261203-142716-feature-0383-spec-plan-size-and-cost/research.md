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
| O2 — tokens, dólares y reloj por fase, con la suma de fases igual a `sdd session tokens` | cumple | por dólares: revisión 35 %, implementación 26 %, spec 20 %, cierre 16 %, plan 2 % | `out/phases.md`; `node phases.mjs` → `features: 10 · fases = total: sí` |
| O3 — umbral de spec y de plan con su cuenta | cumple | spec (full), 4.875,5 palabras; plan, 3.262; cada uno avisa en 4 features de la muestra | §3.3 |
| O4 — cada fila propuesta con su coste esperado y lo que bajaría | cumple | 4 filas, R1–R4 | §5 |

## 3. Medidas

### 3.1 Palabras por sección (O1)

Origen de la tabla: `node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/measure.mjs` → `out/sections.md`. La muestra son las diez últimas features con walkthrough en `d6889ec4e`: 0344, 0387, 0379, 0385, 0380, 0384, 0354, 0378, 0340 y 0381. Hay siete full, tres lite (0379, 0385 y 0381) y un spike (0340). La spec da una mediana de 3.863,5 palabras, por debajo de las 4.465,5 de la muestra de la 0340. Sigue siendo 2,9 veces un cambio entero de OpenSpec (1.323).

**Spec** (medianas; «paga» = nombra un fallo medido o trae la evidencia de su fuente, Art. IX):

| Sección | Mediana | n | Origen | ¿Paga? |
| --- | --- | --- | --- | --- |
| ✋ Decisiones: propuesta de review y decisiones numeradas | 1.427,5 | 10 | regla de superpowers (brainstorming L290, «Say them out loud»); la forma, del kit | sí — fuente (Art. IX) |
| ✋ Decisiones: Hallazgos de la review | 778 | 9 | kit | sí como registro, pero lo lee un agente: los tickets 0302, 0304, 0312, 0315 y 0316 lo citan como «Fuente». La persona no decide nada con él en el gate |
| ✋ Decisiones: tomadas con el dev-lead | 105,5 | 10 | kit | sí — el gate (Art. IV) |
| Delta de comportamiento | 1.728 | 6 | OpenSpec, concepto | sí — fuente; se funde en `capabilities/` |
| cabecera (frontmatter y título) | 225 | 10 | kit | sí — `mode` y `profile` los leen las skills |
| Approach | 182,5 | 10 | superpowers brainstorming L237-238 | sí — fuente |
| Dónde se prueba | 182 | 9 | kit | sí — ticket de la 0186 (`g1-2` enmendó «Dónde se prueba») |
| Previsión de coste | 168,5 | 6 | kit | sí — Art. I; tickets 0058 y 0064 (previsión inflada sin medir un sujeto) |
| Reglas medidas que se mueven | 144 | 6 | kit | sí — Art. I y IX; ticket 0345; `measured-rules.test.ts` |
| Enmiendas | 137,5 | 10 | kit | sí — desvío de la spec aprobada (`control-profiles.md`) |
| Lo que se retira o cambia de forma | 137 | 10 | kit | sí — Art. I («una pieza entra, otra sale»); ticket 0302 |
| Intent | 132 | 9 | superpowers brainstorming L234 | sí — fuente |
| Scope | 113 | 9 | superpowers brainstorming L235 | sí — fuente |
| Topes de palabras | 88 | 7 | kit | sí — Art. I (`word-budget.test.ts`); ticket 0387 |
| Capacidades | 40 | 10 | OpenSpec, concepto | sí — fuente |
| Términos y ADR | 39 | 10 | mattpocock/skills, concepto | sí — fuente; ningún ticket la nombra |
| Aprobaciones | 26 | 10 | kit | sí — el gate (Art. IV) |

La parte de la spec que viene de `brainstorming` (Intent, Scope y Approach) suma 427,5 palabras, el 11 % de la mediana. El peso es del kit: el bloque ✋ es el 61 % de la spec (de 614 a 3.153 palabras) y lleva una mediana de 12 decisiones numeradas (de 9 a 25). Le sigue el delta, en las seis specs que lo llevan.

**Plan** (7 features):

| Sección | Mediana | Origen | ¿Paga? |
| --- | --- | --- | --- |
| 2. Tasks | 1.561 | superpowers writing-plans L92 | sí — fuente |
| 4. Self-review | 366 | superpowers writing-plans L163 | sí — fuente |
| Decisiones que he tomado yo | 359 | kit | sí — política de modelos (Art. IV) |
| 1. Decisiones técnicas | 265 | §1.1, writing-plans L23; el resto, kit | sí — fuente (§1.1) |
| Restricciones globales | 219 | superpowers writing-plans L70 | sí — fuente; Art. X |
| Review Focus | 138 | superpowers writing-plans L77 | sí — fuente; ticket 0009 |
| cabecera de writing-plans (Goal, Architecture, Tech Stack, Spec) | 96 | superpowers writing-plans L52-68 | sí — fuente |
| Phase -1 — Pre-Implementation Gates | 75 | Spec Kit, concepto (`spec-driven.md:211`) | sí — fuente |
| Estimación y esfuerzo | 68 | kit | sí — `estimation.md` |
| 3. Validación final | 63 | kit | sí — el gate de cierre |
| cabecera (frontmatter y título) | 52 | kit | sí |

Al revés que en la spec, el plan es sobre todo heredado. Tasks, Self-review, Restricciones, Review Focus y la cabecera de `writing-plans` suman 2.380 palabras, el 67 % de la mediana. La 0384 lleva además una sección «Documentos de anclaje» de 1.647 palabras que no está en la plantilla.

### 3.2 Tokens, dólares y reloj por fase (O2)

Origen: `node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/phases.mjs` → `out/phases.md`. Lee los mismos transcripts que `sdd session tokens` con su mismo código (`cli/src/session/`), y sus fronteras de implementación, revisión y cierre son las de `timing.json`. El plan empieza en la primera invocación de `sdd-plan-writing`. El precio sale de `pricing` de este `sdd-kit.json`.

| Fase | Hilo, mediana (M tokens) | Subagentes, mediana (M tokens) | $, mediana | $, suma de las 10 | % del $ |
| --- | --- | --- | --- | --- | --- |
| spec | 9,4 | 0,8 | 5,89 | 56,15 | 20 % |
| plan | 1,4 | 0 | 0,71 | 5,97 | 2 % |
| implementación | 23,6 | 0 | 6,47 | 72,80 | 26 % |
| revisión | 17,9 | 5 | 8,77 | 98,04 | 35 % |
| cierre | 15,7 | 0 | 3,99 | 43,38 | 16 % |
| **Total** | — | — | 31,49 | 276,34 | 100 % |

Reloj de trabajo, agente más ejecución, de `timing.json` (medianas): spec y plan, 17,5 min; implementación, 40,5 min; revisión, 21,5 min; cierre, 0 min.

Lectura:
- **La revisión es la fase más cara, y la pagan el hilo y no los revisores.** El hilo gasta en ella 17,9 M tokens de mediana y los revisores 5 M. En las diez features, el hilo de la revisión pasa de los subagentes entre 1,6 y 5,6 veces. La tabla no dice en qué se van esos tokens: el gate, plegar los hallazgos, la pasada de fix y la re-revisión caen todos en la misma fase.
- **El cierre cuesta el 16 % del dinero y casi nada de reloj.** `timing.json` se escribe antes del commit de cierre, así que el merge y el ticket no cuentan en su reloj (`estimation.md`, «Tiempos por fase»). Los tokens sí entran: 15,7 M de mediana, en turnos cortos sobre todo el contexto acumulado de la sesión.
- **El plan es barato de escribir** (2 %): pesa al leerlo, no al escribirlo.
- **Cuándo se compacta** (eje de la fila): los dólares de cada fase dependen del contexto que arrastra cada turno. La implementación tiene más tokens que la revisión (23,6 M frente a 17,9 M) y cuesta menos (6,47 $ frente a 8,77 $), porque la revisión suma los revisores (Opus en los ejes Spec y Arquitectura) y los turnos del hilo con todo el contexto.
- Fuera de la tabla quedan los sujetos de las campañas, que corren en carpetas temporales y no salen en el transcript del worktree. En la muestra suman 31,52 $, según la columna «Sujetos» de `estimation-log.md` (seis features con campaña), y todo va a la implementación.
- El total de la sesión sale algo mayor que la columna «Sesión ($)» del log: 32,02 $ frente a 30,11 $ en la 0344. La diferencia es el trabajo después del merge (el ticket y el aviso a `develop`, regla 6 de `CLAUDE.md`), que `phases.mjs` cuenta como cierre.

### 3.3 Umbral (O3)

Lo eligió el dev-lead: la suma de las medianas de las secciones que se pagan (opción 1). Salen todas pagadas menos «Hallazgos de la review», que paga como registro, pero su lector es un agente (Principio 3), así que queda fuera de lo que revisa la persona.

- **Spec (full)**: 1.427,5 + 105,5 + 1.728 + 225 + 182,5 + 182 + 168,5 + 144 + 137,5 + 137 + 132 + 113 + 88 + 40 + 39 + 26 = **4.875,5 palabras**. Avisa en 0344 (6.139), 0387 (7.620), 0384 (6.017) y 0378 (7.483), las cuatro full con delta y campaña. Esas cuatro, sin sus hallazgos de review, siguen por encima: 5.255, 6.641, 5.273 y 6.491.
- **Plan**: 1.561 + 366 + 359 + 265 + 219 + 138 + 96 + 75 + 68 + 63 + 52 = **3.262 palabras**. Avisa en 0344 (4.174), 0387 (4.280), 0378 (3.892) y 0384 (3.552).
- **Lo que no hace**: el umbral de la spec queda por encima de la mediana de hoy (3.863,5), porque suma secciones que solo llevan algunas specs (el delta, la previsión de coste, las reglas medidas). Caza los extremos, pero no baja la mediana. Como dice la spec (decisión 6), lo que la baja es recortar dentro de las secciones, que es R1.

## 4. Recomendación

- **Elegida**: abrir R1–R4 (§5). R1 quita de la spec lo que no lee la persona (la mayor sección sin lector humano). R2 pone el aviso con los umbrales de §3.3. R3 deja medido el coste por fase en cada cierre (Principio 5). R4 investiga la fase más cara antes de recortarla. **Por qué**: O1 dice que el peso de la spec es del kit (el ✋, 61 %) y el del plan, heredado (67 %). O2 dice que la revisión y el cierre suman el 51 % del dinero, y que en la revisión lo paga el hilo.
- **Descartadas**:
  - Recortar secciones heredadas del plan (Tasks, Self-review): todas pagan por su fuente (Art. IX), y el plan cuesta el 2 % al escribirlo. Sin un A/B que lo justifique, quitarlas va contra el Art. IX.
  - Un umbral por debajo de la mediana (p. ej. 3.000 palabras): no sale de la medida que eligió el dev-lead, y avisaría en 8 de 10 specs.
  - Atacar la implementación: ya es el 26 % del dinero, y lo que la mueve son las campañas de sujetos, que tienen su previsión (Art. I).

## 5. Lo que sale

Coste esperado por carril, con las medianas de la muestra (`estimation-log.md`): full, 1,5 h y 30 $ de sesión; lite, 1,1 h y 14 $; spike, 1 h y 12 $ (la 0340).

- **R1 — «Hallazgos de la review» sale de la spec y pasa al walkthrough §2**, que ya registra la review en una línea. La spec que revisa la persona baja la mediana de 778 palabras (el 20 %; de 238 a 992 por spec). Toca `sdd-spec-approval` (dónde se pliegan los hallazgos) y `spec-template.md`. Es una edición de skill, con su humo (Art. I). Carril lite, ~1,1 h, ~14 $ de sesión y ~2 $ de sujetos. Evidencia: §3.1 → fila del roadmap por abrir.
- **R2 — aviso de tamaño de la spec y el plan en la CLI**, como el de capacidades. El verbo avisa cuando una spec full pasa de 4.875,5 palabras o un plan de 3.262, y nombra sus tres secciones más largas. Lo corre la pasada de coherencia de `sdd-spec-approval`, sustituyendo una frase sin alargar la skill. Hoy avisaría en 4 de 10 specs y en 4 de 7 planes. Carril feature, ~1,5 h, ~30 $. Evidencia: §3.3 → fila del roadmap por abrir.
- **R3 — `sdd session tokens --artifact` guarda tokens y dólares por fase en `timing.json`, y `estimation-log.md` los agrega**. Es `phases.mjs` llevado a `cli/src/session/`, con la fase «plan» separada de «spec» por la invocación de `sdd-plan-writing`. No baja nada por sí misma: es el dato del Principio 5 en cada cierre, para medir R1, R2 y R4. Carril feature, ~1,5 h, ~30 $. Evidencia: §3.2 → fila del roadmap por abrir.
- **R4 — spike: en qué se van los 17,9 M tokens del hilo en la revisión**, entre 1,6 y 5,6 veces los de los revisores. Hay que partir la fase en gate, plegado de hallazgos, pasada de fix y re-revisión, contar turnos y contexto por turno, y proponer el recorte con su ahorro. La revisión es el 35 % del dinero, 8,77 $ de mediana por feature. Carril spike, ~1 h, ~12 $; tras R3 si se quiere el dato en `timing.json`, o solo con `phases.mjs`. Evidencia: §3.2 → fila del roadmap por abrir.
