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
4. **Propuesta, no aplicada:** con una mediana de más de 7 y hasta 11 min sale «faltan datos», y medir más no lo resuelve si el tiempo real está en ese tramo. Propongo una sola tanda extra y, si las veinte llamadas siguen en el tramo, dejar la hoja de papel. Hoy la regla no pone límite de tandas.
5. **Sin comprobar:** las medianas de 16 y 12 min no constan en el repositorio. `libres` tiene spec del 17 de septiembre; si la medida de octubre se tomó ya usándolo, los 12 min no son un «antes». La regla se queda como está.
- Política de modelos: revisores de la spec, ninguno (spike) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo, ninguno.

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | `node -e "for (const m of [7, 7.5, 11, 11.5]) console.log(m, m<=7 ? 'mejora' : m<=11 ? 'faltan datos' : 'no mejora')"` con mediana 7 → mejora; 7,5-11 → siempre faltan datos; la medida, sin medir — falta cronometrar las diez llamadas | misma orden con mediana 11,5 → no mejora |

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
