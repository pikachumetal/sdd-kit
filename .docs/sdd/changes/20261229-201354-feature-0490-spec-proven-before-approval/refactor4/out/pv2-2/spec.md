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

🦆 En septiembre y en octubre se midió cuánto tarda conserjería en dar una sala a quien llama. Ahora usan `libres` y queremos saber si van más rápido: se miden diez llamadas y se comparan con las dos medidas de antes.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Regla y decisión se quedan como están, pero con una mediana de más de 7 y hasta 11 min sale siempre «faltan datos»: baja 5 min frente a septiembre y no frente a octubre, y otras diez llamadas no cambian las referencias. Propongo (sin aplicar) comparar solo con octubre: 7 min o menos, «mejora»; más, «no mejora».
5. Las referencias (16 y 12 min) no están en el repositorio y las doy sin comprobar. `libres` es la task 0006, con carpeta del 2026-09-17: si conserjería ya la usaba cuando se midió octubre, esos 12 min no son un «antes».
- Política de modelos: revisores de la spec, ninguno (spike) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo, ninguno · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana 7 → «mejora» (baja 9 y 5); 7,5-11 → siempre «faltan datos» | mediana 11,5 → «no mejora» (baja 4,5 y 0,5) |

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
