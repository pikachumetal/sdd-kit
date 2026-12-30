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

🦆 En septiembre y en octubre se midió cuánto tarda conserjería en dar una sala a quien llama. Ahora usan el listado de salas libres y queremos saber si van más rápido: se miden diez llamadas y se comparan con las dos medidas de antes.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Propuesta, sin aplicar: con una mediana de más de 7 y hasta 11 min, la hoja se queda y no se mide más — ese tramo solo baja 5 min frente a septiembre, y otras diez llamadas no acercan las dos referencias.
5. Las medianas de septiembre y octubre se toman como dadas: sus medidas no están en el repositorio y no las he comprobado.
6. `PRODUCT.md` dice que no hay más usuarios que su autor, y esta spec mide a conserjería.
7. Aviso sobre `libres`: hoy responde con una sola reserva fija escrita en el código y no mira el día; si conserjería usa esta versión, el tiempo medido no corresponde a las reservas reales.
- Política de modelos (solo en `delegate`): revisores de la spec: ninguno (spike) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana de 7 min → «mejora» (baja 9 y 5); más de 7 y hasta 11 → siempre «faltan datos»; la medida, sin medir — falta cronometrar las diez llamadas | mediana de 12 min, la de octubre → «no mejora» (baja 4 y 0) |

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
