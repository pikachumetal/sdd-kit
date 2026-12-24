---
id: 20261217-114958-feature-0396-spec-plan-size-warning
title: Recalc de los umbrales de la 0383 con las specs de la 3.2.x
spec: ./spec.md
status: done
created: 2026-12-17
timeboxed: 30m
---

# Recalc de los umbrales de la 0383 con las specs de la 3.2.x

## 1. Pregunta a resolver

¿Los umbrales de tamaño de la [research de la 0383](../20261203-142716-feature-0383-spec-plan-size-and-cost/research.md) §3.3 (spec 4.875,5 tras la R1; plan 3.210; decisión 65) siguen representando el tamaño típico ahora, con las specs de la 3.2.x? Decisión del dev-lead (2026-12-17): recalcular con las full fusionadas desde la 0395 y, si cambian más de un 10 %, adoptar los nuevos.

## 2. Método

El umbral es la suma de las medianas de las secciones que se pagan (dev-lead, 2026-12-03). Misma fórmula que §3.3: en la spec full pagan todas las de plantilla, menos «Forma spike» (solo spikes) y la fila agregada del ✋ (se cuenta por sus subsecciones); en el plan, todas menos la cabecera de frontmatter y título. `recalc.mjs` reusa la lógica de secciones de `measure.mjs` de la 0383, con la muestra nueva. Salida en `out/recalc.md`; orden: `node recalc.mjs` → `spec=5.239 · plan=3.155 · decision=65,5 · n=10`.

**Muestra**: las 10 features full fusionadas desde la 0395 — 0404, 0410, 0420, 0415, 0399, 0427, 0397, 0433, 0435, 0438. Todas con `spec.md` y `plan.md`.

## 3. Resultado

| Umbral | 0383 (base) | Recalc 3.2.x | Diferencia |
| --- | --- | --- | --- |
| Spec full (fichero entero) | 4.875,5 | 5.239 | +7,46 % |
| Plan (sin cabecera) | 3.210 | 3.155 | −1,71 % |
| Decisión del ✋ | 65 | 65,5 | +0,77 % |

La base de la spec es 4.875,5, no 5.653,5: la R1 de la 0383 (los hallazgos de la review salen de la spec al walkthrough) entró con la 0395, así que las specs de la 3.2.x ya no llevan la subsección «Hallazgos de la review» en el ✋ (el recalc la mide ausente). Dentro del recalc, el ✋ baja (1.533 → 1.389: propuesta 1.427,5 → 1.258 y dev-lead 105,5 → 131) y las secciones de fuera suben (3.342,5 → 3.850, sobre todo «Delta de comportamiento» y «Reglas medidas que se mueven»). El neto es +363,5.

## 4. Decisión

Los tres cambian **≤10 %** → por la regla del dev-lead, se fijan los umbrales de la 0383: **spec 4.875,5 · plan 3.210 · decisión 65**. No se adoptan los recalculados.
