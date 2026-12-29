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

🦆 Conserjería usa ahora el listado de salas libres, y queremos saber si así da antes una sala a quien llama. Se miden diez llamadas y se toma la mediana, el tiempo que deja la mitad de las llamadas por debajo. Se compara con las medianas de antes: 16 minutos en septiembre y 12 en octubre. Solo hay mejora si baja cinco minutos o más frente a las dos: con 7 minutos la hay y con 8 faltan datos. Con ese resultado se decide si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Propuesta, sin aplicar: si la segunda tanda vuelve a dar «faltan datos», la hoja de papel se queda. Hoy la spec no dice qué pasa entonces, y con una mediana real de más de 7 y hasta 11 min medir más repite ese veredicto.
- Política de modelos: revisores de la spec, ninguno (una investigación no lleva review) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo, ninguno

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana de 7 min → mejora | mediana de 8 min → faltan datos; mediana de 11,5 min → no mejora; más de 7 y hasta 11 → siempre faltan datos |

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
