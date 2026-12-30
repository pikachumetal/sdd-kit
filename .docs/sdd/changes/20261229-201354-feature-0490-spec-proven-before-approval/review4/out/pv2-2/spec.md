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

🦆 Queremos saber si conserjería da antes una sala a quien llama, ahora que usa el listado de salas libres. Se cronometran diez llamadas y se toma el tiempo del medio, la mediana. Se compara con las dos medidas de antes: 16 minutos en septiembre y 12 en octubre. Solo es una mejora si baja 5 minutos o más frente a las dos, es decir, si queda en 7 minutos o menos. Con ese resultado se decide si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Propongo cambiar el «se miden otras diez»: una sola repetición y, si sigue en «faltan datos», la hoja se queda. Con una mediana de más de 7 y hasta 11 min, medir más no cambia el veredicto y la regla actual no termina. La spec conserva la regla actual mientras no lo apruebes.
5. Las medianas de 16 y 12 min no están en el repositorio: las doy por buenas sin haberlas comprobado.
- Política de modelos (solo en `delegate`): revisores de la spec, ninguno (spike) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1, la regla del veredicto | mediana 6 → mejora; mediana 7 → mejora | mediana 7,5 → faltan datos; mediana 11 → faltan datos; mediana 11,5 → no mejora; más de 7 y hasta 11 → siempre faltan datos |
| O1, la medida | la medida, sin medir — falta cronometrar las diez llamadas | la medida, sin medir — falta cronometrar las diez llamadas |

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
