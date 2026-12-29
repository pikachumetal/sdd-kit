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

🦆 Queremos saber si conserjería da antes una sala libre a quien llama, ahora que la consulta con el programa. En septiembre lo habitual eran 16 minutos y en octubre 12. Se cronometran diez llamadas y se toma la del medio. Solo cuenta como mejora si baja 5 minutos o más frente a las dos cifras, es decir, si queda en 7 minutos o menos. Con ese resultado decides si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Hay que bajar los 5 min frente a las dos referencias para decir «mejora»: en la práctica, una mediana de 7 min o menos.
5. Con «faltan datos» se miden otras diez llamadas, sin tope de tandas.
6. Tramo que medir más no resuelve: una mediana de más de 7 y hasta 11 min solo baja 5 frente a septiembre. Las referencias son fijas, así que si el tiempo real está ahí, otra tanda volverá a dar «faltan datos».
- Política de modelos (solo en `delegate`): revisores de la spec, ninguno (spike) · revisión final: solo el eje Spec, opus+high · sin otros despachos en paralelo.

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana 7 → «mejora» (baja 9 y 5) | mediana 7,5 → «faltan datos», no «mejora» (baja 8,5 y 4,5); mediana 11,5 → «no mejora» (baja 4,5 y 0,5) |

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
