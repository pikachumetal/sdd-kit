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

🦆 Queremos saber si conserjería da antes una sala a quien llama ahora que consulta el listado de salas libres. Cronometramos diez llamadas y comparamos el tiempo central con el de septiembre, 16 minutos, y el de octubre, 12. Solo cuenta como mejora si baja 5 minutos o más frente a los dos. Con eso se decide si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. El cronómetro va desde que conserjería descuelga hasta que dice la sala — tiene que ser el mismo criterio de septiembre y octubre, que no consta en el repo.
5. Propuesta, sin aplicar: comparar solo con octubre (12 min); «mejora» con mediana de 7 o menos y «no mejora» en el resto. Con la regla actual, una mediana de más de 7 y hasta 11 da siempre «faltan datos», por muchas llamadas que se midan, porque las dos referencias difieren en 4 min.
6. Antes de cronometrar hay que comprobar qué `libres` usa conserjería: el de este repo ignora el día y solo conoce una reserva fija en memoria.
- Política de modelos: revisores de la spec, ninguno (spike) · revisión final: solo el eje Spec, opus+high · sin otros despachos en paralelo

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | 7-11 → siempre faltan datos (7 no entra, 11 sí); mediana 7, supuesta → mejora; la medida, sin medir — falta cronometrar las diez llamadas | mediana 12, supuesta → no mejora |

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
