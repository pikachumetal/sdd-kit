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

🦆 Queremos saber si conserjería encuentra ahora antes una sala libre para quien llama. Ya se midió dos veces: 16 minutos en septiembre y 12 en octubre. Se cronometran diez llamadas de una semana normal y se compara su mediana, el valor del medio, con esas dos medidas. El resultado sirve para decidir si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Se mide `libres` tal como está hoy: no distingue el día, así que una sala reservada el lunes sale ocupada en esa franja todos los días.
5. **Propuesta, sin aplicar:** con una mediana de más de 7 y hasta 11 min sale «faltan datos», y medir más no lo resuelve. Propongo que, si la segunda tanda vuelve a dar «faltan datos», la hoja de papel se quede.
- Política de modelos (solo en `delegate`): revisores de la spec ninguno (spike) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana de 7 min (supuesta) → «mejora»; la medida, sin medir — falta cronometrar las diez llamadas | mediana de 12 min (la real de octubre) → «no mejora»; 7-11 → siempre «faltan datos» |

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
