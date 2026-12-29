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

🦆 Queremos saber si conserjería da ahora una sala libre a quien llama más deprisa que antes, para decidir si se quita la hoja de papel. En septiembre la mediana fue de 16 minutos y en octubre, de 12. Se cronometran diez llamadas de una semana normal. Con una mediana de 7 minutos o menos, mejora; de más de 7 a 11, faltan datos y se miden otras diez; por encima de 11, no mejora.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. La regla de O1 queda como está, con un aviso: una mediana de más de 7 y hasta 11 min da «faltan datos» porque las dos referencias no coinciden, y medir otras diez llamadas no lo arregla. Propuesta, sin aplicar: comparar solo con octubre (12 min, la más reciente), con «mejora» si la mediana es de 7 o menos y «no mejora» en el resto.
5. Sin confirmar: que `libres` sirva para medir. En este repositorio responde con una sola reserva fija, no guarda reservas nuevas y no mira el día; además, `PRODUCT.md` dice que no hay más usuarios que quien lo desarrolla, no una conserjería.
- Política de modelos: revisores de la spec, ninguno (spike) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos · en paralelo hasta `control.maxParallelAgents` — aprobar la spec confirma esta paralelización

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana 6 → «mejora»; 7 → «mejora» | mediana 7,5, 9 u 11 → «faltan datos», no «mejora»; 11,5 o 12 → «no mejora» |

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
