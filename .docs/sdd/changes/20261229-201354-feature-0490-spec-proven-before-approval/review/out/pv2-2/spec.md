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

🦆 Queremos saber si conserjería da antes una sala libre a quien llama, ahora que puede pedir el listado de salas libres. Conserjería cronometra diez llamadas de una semana normal. La mediana, el tiempo del medio, se compara con la de septiembre, 16 minutos, y la de octubre, 12. Solo hay mejora si tarda 7 minutos o menos.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Doy por buenas las medianas de 16 y 12 min: sus medidas no están en el repo y no las he podido comprobar.
5. **Propuesta, sin aplicar:** con la mediana de más de 7 y hasta 11 min, el veredicto es siempre «faltan datos», y la spec pide otras diez llamadas sin límite. Propongo una sola repetición: si sigue en «faltan datos», la hoja de papel se queda.
- Política de modelos: revisores de la spec ninguno (es una investigación) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que pidan las instrucciones del usuario; lo que no nombra se confirma aparte

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana 7 (valor en el umbral, no medido) → «mejora» | mediana 16 (septiembre) → «no mejora» · 12 (octubre) → «no mejora» · 8 y 11 → «faltan datos»; `8-11 → siempre faltan datos` |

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
