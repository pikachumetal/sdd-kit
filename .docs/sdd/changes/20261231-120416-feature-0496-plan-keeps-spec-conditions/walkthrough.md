---
id: 20261231-120416-feature-0496-plan-keeps-spec-conditions
feature: 0496
title: Walkthrough — El plan no pierde una condición de la spec
status: done
created: 2026-12-31
---

# Walkthrough — El plan no pierde una condición de la spec

Cerrada sin cambiar el kit. No hay `spec.md`: la fila mandaba probar primero si una comprobación automática caza los cuatro casos sin ruido en planes buenos y, si no, cerrar. Ninguna de las cuatro probadas lo cumple: tres sin modelo y una con un modelo que lee la spec y el plan.

## 1. Cambios realizados

- `probe/probe.mjs` y `probe/cli.txt`: las tres comprobaciones sin modelo, que leen de git la spec y el plan de la apertura de nueve features, y su salida.
- `probe/reader-brief.md` y `probe/reader-<id>.txt`: el encargo del lector y sus tres respuestas.
- `.docs/sdd/steering/debt.md`: la fila sigue abierta, con lo medido en lugar de la propuesta.
- `cli/src/plan/`, `skills/sdd-plan-writing/SKILL.md` y `plan-template.md`: sin cambios.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): no hubo plan
- Esfuerzo real: 0,14 h — reloj de la sesión 0,14 h desde 2026-12-31T10:56Z, sin 0 min de espera al dev-lead (1 espera)
- Compactación: no
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 4.231.027 — claude-opus-5-6 4.231.027
- Tokens de subagentes: 588.118 en 3 despachos — Lector plan p2 claude-sonnet-5-6 213.378 / 1 min; Lector plan p3 claude-sonnet-5-6 177.840 / 0 min; Lector plan p1 claude-sonnet-5-6 196.900 / 1 min
- Coste de la sesión: 3,77 $ (hilo 2,97 $ + subagentes 0,80 $)
- Coste de sujetos: no aplica
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- No hubo plan. De los nueve lectores previstos corrieron tres: el primero en volver ya marcaba un plan bueno, y con eso la vara estaba incumplida.
- En la conversación di que la comprobación por tipo de condición cazaba 3 de 4 casos. Caza 1 de 4: lo corrigió `probe.mjs` antes del cierre, y no cambia la conclusión.

### Decisiones tomadas sin el dev-lead

- Son «planes que salieron bien» los cinco cuyo eje Spec de la revisión final acabó limpio o solo con Minor: 0284, 0289, 0320, 0396 y 0438 — es lo único registrado que lo dice — si se equivoca, parte de los avisos contra ellos serían huecos reales que nadie vio.
- No lancé los seis lectores restantes — la vara pedía cero avisos en los buenos — si se equivoca, falta saber si el lector nombra los huecos de la 0441, la 0489 y la 0492; cuesta alrededor de 1,60 $.
- La fila de deuda sigue en «Lista», con `mover regla` y `sin fila` — el fallo sigue pasando y la comprobación automática queda descartada con medidas — si se equivoca, se cambia al triar.

## 4. Verificación

### 4.1 Builds

- El gate corre sobre el commit de cierre: va en el mensaje final.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-31 · las tres comprobaciones sin modelo ejecutadas sobre nueve features y tres lectores leídos enteros; sin revisión final, porque no hay cambio en el kit.

| Comprobación | Evidencia | Casos cazados | Avisos en planes buenos |
| --- | --- | --- | --- |
| Parecido de cada cláusula con una línea de §4 | ejecución real, `probe/cli.txt` | 4 de 4 | 152 de 174 cláusulas |
| Un trozo de la cláusula que falta en todo el plan | ejecución real, `probe/cli.txt` | 2 de 4 | 88 de 174 cláusulas |
| §4 menciona el Intent, las decisiones y las reglas | ejecución real, `probe/cli.txt` | 1 de 4 | 91 de 174 cláusulas |
| Un lector Sonnet con effort high | ejecución real, `probe/reader-*.txt` | 1 de 1 leído, el de la 0493, entre ocho avisos | 8 en la 0438 y 1 en la 0284 |

Por qué falla sin modelo: el hueco es de significado. El plan de la 0493 lleva el 91 % de las palabras de la cláusula que perdió, y el de la 0492, el 82 %: habla del conflicto entre ramas con un caso más estrecho.

### 4.3 Residuales / deuda generada

- Sin medir: el lector sobre la 0441, la 0489, la 0492, la 0289, la 0320 y la 0396.
- Sin comprobar uno a uno: si los nueve avisos del lector en la 0438 y la 0284 son falsos o huecos menores que la revisión final no recogió.
- El fallo sigue abierto en `debt.md`: lo caza la revisión final.

## 5. Aprendizajes

- _Ninguno_ con destino en los documentos.

Retro: sin señales

## 6. Adendas
