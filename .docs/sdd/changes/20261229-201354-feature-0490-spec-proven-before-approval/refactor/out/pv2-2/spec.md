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

🦆 Queremos saber si conserjería, con el listado de salas libres, da ahora una sala más rápido a quien llama. Se cronometran diez llamadas y su tiempo mediano (el del medio) se compara con el de septiembre, 16 minutos, y el de octubre, 12. Solo es «mejora» si baja cinco minutos frente a los dos, es decir, si queda en 7 minutos o menos. Con ese resultado se decide si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. Con «faltan datos» se miden otras diez llamadas, y la mediana sale de las veinte.
5. Una mediana de más de 7 y hasta 11 minutos da «faltan datos», y medir más no lo resuelve si se queda en ese tramo: la causa es que septiembre y octubre no coinciden.
6. Doy por hecho que las dos referencias son de antes de usar el listado. Sin confirmar: el listado es la tarea 0006, con carpeta del 2026-09-17, y en el repo no están las medidas de septiembre ni de octubre.
7. `PRODUCT.md` dice que no hay más usuarios que su autor, y esta spec cuenta con conserjería. No lo cambio aquí.
- Política de modelos: revisores de la spec, ninguno (spike) · revisión final: solo eje Spec, opus+high · sin otros despachos en paralelo

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana 7 → «mejora» (baja 9 y 5) · mediana 9 → «faltan datos» (baja 7 y 3) | mediana 11,5 → «no mejora» (baja 4,5 y 0,5) |

### Decisiones tomadas con el dev-lead

- Cinco minutos menos es lo que compensa quitar el papel — «si no bajan cinco minutos, no me compensa» (2026-10-08)

## Forma spike

- **Pregunta**: ¿encuentra conserjería una sala más rápido con `libres`?
- **Objetivos**: O1 — la mediana de las diez llamadas: «mejora» si baja 5 min o más frente a las dos referencias (16 y 12); «faltan datos» si solo los baja frente a una; «no mejora» en el resto
- **Decisión que desbloquea**: si se quita la hoja de papel. Con «faltan datos» se miden otras diez llamadas y la mediana sale de las veinte

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
