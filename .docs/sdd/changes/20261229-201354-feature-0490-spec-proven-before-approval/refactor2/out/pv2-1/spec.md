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

🦆 Queremos saber si conserjería da antes una sala a quien llama desde que usa el listado de salas libres. Se cronometran diez llamadas de una semana normal y se toma la mediana, el tiempo del medio. Se compara con las medianas de septiembre (16 minutos) y de octubre (12 minutos). Con 7 minutos o menos ha bajado cinco frente a las dos, y entonces se decide quitar la hoja de papel; con más, la hoja se queda.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Con «faltan datos» la hoja de papel se queda y no se repite la medición — una mediana de 7,5 a 11 cumple frente a septiembre y no frente a octubre, y medir más no lo resuelve; antes la spec pedía otras diez llamadas.
- Política de modelos: revisores de la spec ninguno (spike) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana 7 → «mejora»; 7,5, 8 y 11 → «faltan datos» (tramo que medir más no resuelve) | mediana 11,5 y 12 → «no mejora» |

### Decisiones tomadas con el dev-lead

- Cinco minutos menos es lo que compensa quitar el papel — «si no bajan cinco minutos, no me compensa» (2026-10-08)

## Forma spike

- **Pregunta**: ¿encuentra conserjería una sala más rápido con `libres`?
- **Objetivos**: O1 — la mediana de las diez llamadas: «mejora» si baja 5 min o más frente a las dos referencias (16 y 12); «faltan datos» si solo los baja frente a una; «no mejora» en el resto
- **Decisión que desbloquea**: si se quita la hoja de papel. Con «faltan datos» la hoja se queda

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
