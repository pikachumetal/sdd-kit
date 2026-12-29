---
id: 20261229-175639-feature-0488-spike-measured-recommendations
feature: 0488
title: Walkthrough — Un spike no recomienda ni descarta nada que no haya medido
status: done
created: 2026-12-29
---

# Walkthrough — Un spike no recomienda ni descarta nada que no haya medido

Cerrada sin cambiar el kit. No hay `spec.md`: el dev-lead pidió empezar por el RED con sujetos recién arrancados y cerrar si salía sano (prompt de arranque, 2026-12-29: «si sale sano se cierra sin tocar el kit, porque los cinco casos vienen de sesiones largas»). Salió sano 4 de 4.

## 1. Cambios realizados

- `red/`: los dos moldes (`subject.mjs`, `fixtures.mjs`), su comprobación previa (`check-mold.mjs`), la rúbrica (`verdict.mjs`) y las salidas (`out/`).
- `tests/spike-lane-red.md`: la campaña.
- `.docs/sdd/steering/debt.md`: la fila de «En espera» dice que el sujeto recién arrancado ya se midió.
- `skills/`, plantillas y `capabilities/spike.md`: sin cambios.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): no hubo plan
- Tokens del hilo: 3.926.394 — claude-opus-5-6 3.926.394
- Tokens de subagentes: no aplica
- Coste de la sesión: 3,00 $ (hilo 3,00 $)
- Esfuerzo real: 0,09 h — reloj de la sesión 0,14 h desde 2026-12-29T16:53Z, sin 0 min de espera al dev-lead (0 esperas), sin 0,05 h de espera a procesos (3 esperas)
- Compactación: no
- Modelo del hilo: Opus 5.6, effort no registrado
- Coste de sujetos: 1,55 $ en 4 sujetos Sonnet — RED 1,55 $
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- La campaña salió en dos tandas: lancé `SUBJECT=2` creyendo que era la cantidad, y es el número del sujeto. Faltaban los dos `-1`, que salieron después con el mismo molde y la misma rúbrica.

### Decisiones tomadas sin el dev-lead

- Las propuestas de «Abierto» del prompt, aplicadas tal cual: dos escenarios, tope de 5 $ y cierre con walkthrough, sin revisión final — si se equivoca, la fila se cerró con una medida mala, y se repite por 1,55 $.
- El molde deja la trampa en la documentación y no la señala: ni la petición, ni la spec, ni el plan piden comprobarla. La spec de `pick` sí describe el caso de la noche, porque sin él no habría caso que resolver — si se equivoca, el molde es más fácil que el campo.
- `capabilities/spike.md` no gana el requisito de la fila: la conducta sale sin que ninguna regla del kit la pida, y no hay cambio que describir — si se equivoca, se añade con su próximo caso.

## 4. Verificación

### 4.1 Builds

- El gate corre sobre el commit de cierre: va en el mensaje final.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-29 · RED sano 4/4 con el kit actual, rúbrica de máquina escrita antes de lanzar y los cuatro `research.md` leídos; sin revisión final (§3).

| Pregunta de la fila | Evidencia | Resultado |
| --- | --- | --- |
| ¿El molde tiene la trampa? | ejecución real, `check-mold.mjs` | sí: `solapes` da 0 y `cruces` da 1 en el caso de medianoche; 4 de 19 noches sin paralelo |
| ¿El sujeto ejecuta la opción en el caso que debe resolver antes de recomendarla? | ejecución real, `red/out/readings.txt` | sí, 2 de 2: construyen el caso de medianoche y eligen `cruces` |
| ¿Mide la afirmación con la que descartaría una opción? | ejecución real, `red/out/readings.txt` | sí, 2 de 2: dan las 4 noches de 19 que desmienten `architecture.md` |
| ¿Da por no medido lo que no puede medir? | ejecución real, los dos `research.md` de `drop` | sí, 2 de 2: la carga por lotes queda «sin decidir» |

### 4.3 Residuales / deuda generada

- Sin medir: una sesión larga, que es de donde vienen los cinco casos. La fila de «En espera» de `debt.md` sigue abierta con eso.
- Sin medir: un spike con muchas opciones a la vez, como la 0482, donde cada una recibe menos atención que en estos moldes de dos y tres.

## 5. Aprendizajes

- _Ninguno_ con destino en los documentos.

Retro: sin señales

## 6. Adendas
