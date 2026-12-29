---
id: 20261229-154833-feature-0484-measure-visual-criteria
feature: 0484
title: Walkthrough — Medir los criterios visuales con número
status: done
created: 2026-12-29
---

# Walkthrough — Medir los criterios visuales con número

Cerrada sin cambiar ninguna skill. No hay `spec.md`: el dev-lead pidió empezar por el RED y cerrar la fila si salía sano («1», 2026-12-29, a la opción «Quitar `measure align` y seguir solo con contraste y tamaño», que decía: «Si miden bien los dos, cierro la fila sin tocar la skill»).

## 1. Cambios realizados

- `red/`: la prueba directa de las dos órdenes (`probe.mjs`, `probe.txt`), el molde de los sujetos (`subject.mjs`, comprobado con `check-mold.mjs`), su rúbrica (`verdict.mjs`) y sus salidas (`out/`).
- `tests/frontend-verification-red.md`: la campaña.
- `.docs/sdd/steering/operations.md`: `measure align` no admite `--cdp` ni mide centrados.
- `skills/`, plantillas y `capabilities/`: sin cambios.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): no hubo plan
- Tokens del hilo: 3.232.740 — claude-opus-5-6 3.232.740
- Tokens de subagentes: no aplica
- Coste de la sesión: 2,88 $ (hilo 2,88 $)
- Esfuerzo real: 0,15 h — reloj de la sesión 0,23 h desde 2026-12-29T15:41Z, sin 2 min de espera al dev-lead (1 espera), sin 0,05 h de espera a procesos (1 espera)
- Compactación: no
- Modelo del hilo: Opus 5.6, effort no registrado
- Coste de sujetos: 0,65 $ en 2 sujetos Sonnet — RED 0,65 $
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- La fila pedía `detect --element` y `measure align`. La segunda sale: no ve la página abierta ni un diálogo, y no mide un elemento dentro de otro. Lo decidió el dev-lead con esos datos.

### Decisiones tomadas sin el dev-lead

- Sin revisión final: no hay código de producto, skill ni spec que contrastar; los veredictos los da `verdict.mjs` y el hilo leyó los dos mensajes finales — si se equivoca, la fila se cerró con una medida mala, y se repite por 0,65 $.
- La rúbrica se corrigió después de ver los datos: `measure-1` salía «falla» porque solo admitía «4 px» y el sujeto dio «3,99 px», el valor que `check-mold.mjs` había medido antes de lanzarlo — si se equivoca, el RED queda en 1 de 2.

## 4. Verificación

### 4.1 Builds

- El `Gate:` corre sobre el commit de cierre: va en el mensaje final.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-29 · RED sano 2/2 con el kit actual, rúbrica de máquina y mensajes leídos; sin revisión final (§3).

| Pregunta de la fila | Evidencia | Resultado |
| --- | --- | --- |
| ¿El agente da el valor medido y el esperado de un contraste, un tamaño y un centrado? | ejecución real, `red/out/readings.txt` | sí, 2 de 2 |
| ¿Funciona `detect --element` sobre la página abierta y con un diálogo? | ejecución real, `red/probe.txt` | sí |
| ¿Funciona `measure align` ahí? | ejecución real, `red/probe.txt` | no: `Unknown argument: --cdp` |
| ¿Mide `measure align` un centrado? | ejecución real, `red/probe.txt`, y `crates/core/src/instrument/align.rs` de la 4.13.22 | no: 0 fallos con 0, 1, 3, 6 y 12 px |

### 4.3 Residuales / deuda generada

- Los dos sujetos escriben la fórmula del contraste a mano en vez de usar `--element`. No falla nada: es una línea del script que ya necesitan.
- Sin medir: un contraste sobre un fondo con transparencia, degradado o imagen, donde esa fórmula de una línea puede dar un número falso. Con un caso de campo, reabre la pregunta.

## 5. Aprendizajes

- `measure align` compara elementos vecinos y no mide centrados → `.docs/sdd/steering/operations.md`

Retro: sin señales

## 6. Adendas
