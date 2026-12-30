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

🦆 En septiembre y en octubre se midió cuánto tarda conserjería en dar una sala a quien llama. Ahora usan la lista de salas libres y queremos saber si van más rápido: se miden diez llamadas y se comparan con las dos medidas de antes.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Con «faltan datos» se miden otras diez llamadas.
5. Más de 7 y hasta 11 min da siempre «faltan datos»: mejora 5 min frente a septiembre y no frente a octubre, y medir más no lo resuelve. La regla se queda como está. Propuesta: comparar solo con octubre (12 min), con «mejora» hasta 7 min y «no mejora» por encima.
6. Se mide con `libres` tal como está: filtra por franja y no por día, así que puede dar por ocupada una sala reservada otro día.
7. La medida de O1 está `sin medir`: faltan las diez llamadas. Las medianas de 16 y 12 min no tienen registro en el repo.
- Política de modelos: revisores de la spec, ninguno (spike) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana supuesta 7 min → «mejora»; más de 7 y hasta 11 → siempre «faltan datos»; la medida, sin medir — falta cronometrar las diez llamadas | mediana supuesta 12 min → «no mejora»; la medida, sin medir — falta cronometrar las diez llamadas |

### Decisiones tomadas con el dev-lead

- Cinco minutos menos es lo que compensa quitar el papel — «si no bajan cinco minutos, no me compensa» (2026-10-08)

## Forma spike

- **Pregunta**: ¿encuentra conserjería una sala más rápido con `libres`?
- **Objetivos**: O1 — la mediana de las diez llamadas: «mejora» si baja 5 min o más frente a las dos referencias (16 y 12); «faltan datos» si solo los baja frente a una; «no mejora» en el resto
- **Decisión que desbloquea**: si se quita la hoja de papel. Con «faltan datos» se miden otras diez llamadas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
