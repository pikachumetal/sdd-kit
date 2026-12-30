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
4. No cambio la regla de O1, pero tiene un tramo que medir más no resuelve: con una mediana de más de 7 y hasta 11 min sale «faltan datos», y si el tiempo real está ahí, otras diez llamadas volverán a dar lo mismo. Te propongo decidir solo contra octubre (12 min): «mejora» con 7 o menos y «no mejora» en el resto.
5. Octubre cuenta como «antes» de `libres`; no he encontrado en el repo cuándo empezó a usarlo conserjería ni de dónde salen las medianas. Si en octubre ya lo usaban, esa referencia no sirve para comparar.
- Política de modelos: revisores de la spec ninguno (investigación) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 (la regla, corrida con `node -e` sobre 7, 7,5, 11 y 11,5; más de 7 y hasta 11 → siempre faltan datos; la medida, sin medir — falta cronometrar las diez llamadas) | mediana 7 → mejora | mediana 7,5 → faltan datos; 11 → faltan datos; 11,5 → no mejora |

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
