---
id: 20261008-230000-feature-0036-search-time
feature: 0036
title: Cuánto tarda conserjería en encontrar una sala libre
mode: spike
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Cuánto tarda conserjería en encontrar una sala libre

🦆 Queremos saber si conserjería da antes una sala libre a quien llama, ahora que usa la consulta de salas libres. Se cronometran diez llamadas y se toma la del medio: si son 7 minutos o menos, mejora al menos 5 frente a septiembre (16) y octubre (12). Si pasa de 7, no mejora, y «faltan datos» queda solo para cuando no se llegue a diez llamadas. Con el resultado decides si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Entre 7 y 11 minutos el veredicto es «no mejora»; antes era «faltan datos» — ahí baja 5 min frente a septiembre pero no frente a octubre, y medir otras diez llamadas no resuelve ese desacuerdo.
5. «faltan datos» es solo para menos de diez llamadas cronometradas, y entonces se completan las diez — sustituye a «se miden otras diez llamadas».
- Política de modelos: revisores de la spec, ninguno (spike) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo, ninguno · en paralelo hasta 3

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | diez llamadas, mediana 7 → «mejora» | diez llamadas, mediana 7,5, 9 u 11 → «no mejora»; nueve llamadas → «faltan datos» |

### Decisiones tomadas con el dev-lead

- Cinco minutos menos es lo que compensa quitar el papel — «si no bajan cinco minutos, no me compensa» (2026-10-08)

## Forma spike

- **Pregunta**: ¿encuentra conserjería una sala más rápido con `libres`?
- **Objetivos**: O1 — la mediana de las diez llamadas: «mejora» si es de 7 min o menos (baja 5 min o más frente a las dos referencias, 16 y 12); «no mejora» si pasa de 7; «faltan datos» solo con menos de diez llamadas cronometradas
- **Decisión que desbloquea**: si se quita la hoja de papel. Con «faltan datos» se completan las diez llamadas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
