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

🦆 Queremos saber si conserjería da ahora antes una sala libre a quien llama. Ya usa el listado de salas libres. Se cronometran diez llamadas de una semana normal y se toma el tiempo del medio. Ese tiempo se compara con los 16 minutos de septiembre y los 12 de octubre. Con el resultado decides si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Las medianas de 16 y 12 min van `sin medir`: el repositorio no tiene el registro de esas dos medidas y no se han podido comprobar.
5. Propuesta, sin aplicar: entre más de 7 y 11 min O1 da «faltan datos», y medir más no lo resuelve si el tiempo real está en ese tramo. Propongo una sola tanda extra de diez llamadas, juzgar la mediana de las veinte y, si sigue en el tramo, dejar la hoja de papel.
- Política de modelos: revisores de la spec, ninguno (spike) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo, ninguno · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana 6 o 7 min → «mejora» | mediana 7,5, 9 u 11 min → «faltan datos», no «mejora»; 11,5 o 12 min → «no mejora» |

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
