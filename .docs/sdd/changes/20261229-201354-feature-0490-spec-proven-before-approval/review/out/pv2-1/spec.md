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

🦆 Queremos saber si conserjería tarda ahora menos en dar una sala a quien llama: en septiembre la mediana fue de 16 minutos y en octubre de 12. Se cronometran diez llamadas de una semana normal y se toma la mediana, el valor central. Con 7 minutos o menos hay mejora, entre 7,5 y 11 faltan datos y con 11,5 o más no hay mejora. Con ese resultado se decide si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. «Mejora» exige bajar 5 min frente a las dos referencias. La frase del dev-lead no dice contra cuál.
5. Una mediana de 7,5 a 11 da siempre «faltan datos», por más tandas que se midan, porque las referencias no cambian. La regla se queda. Propongo añadir: si la segunda tanda vuelve a dar «faltan datos», la hoja se queda.
6. Las medianas de 16 y 12 no están en el repositorio: no he podido comprobarlas, ni cómo se midieron.
7. Aviso sobre `libres`: en el código de esta rama no mira el día y ningún comando guarda reservas; solo conoce una fija (Norte, 10:00-12:00). Si conserjería usa esta versión, la medida no refleja las reservas reales.
8. `PRODUCT.md` dice que no hay más usuarios que su autor, y esta spec mide a conserjería.
- Política de modelos: revisores de la spec, ninguno (un spike no lleva revisión) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 | mediana 7 → «mejora» (caso supuesto; las diez llamadas están sin medir) | mediana 12, la de octubre → «no mejora» |

Entre umbrales: 7,5 → «faltan datos» · 11 → «faltan datos» · 11,5 → «no mejora». `7,5-11 → siempre faltan datos`.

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
