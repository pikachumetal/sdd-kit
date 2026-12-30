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

🦆 Queremos saber si conserjería da antes una sala a quien llama cuando usa la lista de salas libres. Por ejemplo, una mediana de 6 minutos en diez llamadas cuenta como mejora frente a los 16 minutos de septiembre y los 12 de octubre. Para saberlo, conserjería cronometra diez llamadas de una semana normal. Con el resultado decides si se quita la hoja de papel.

Validación: dev-lead — decide si se quita la hoja de papel.

## Capacidades

- Ninguna, porque investigación

## ✋ Decisiones que he tomado yo — valida estas

1. Diez llamadas de una semana normal, cronometradas por conserjería.
2. Las dos referencias son las medianas de septiembre, 16 min, y de octubre, 12 min.
3. El veredicto de O1 sale solo de la mediana, sin interpretar.
4. **Pendiente de tu respuesta — «faltan datos» no se resuelve midiendo más**: las referencias son fijas, así que un tiempo real de más de 7 y hasta 11 min da siempre «faltan datos». La spec deja tu regla como está. Propuesta: comparar solo con la referencia anterior al uso de la lista y dar «mejora» o «no mejora».
5. **Sin comprobar — octubre puede no ser un «antes»**: la lista de salas libres consta hecha en septiembre. Si conserjería ya la usaba al medir en octubre, los 12 min no sirven para comparar. Las medianas de 16 y 12 min no constan en el repositorio.
6. **Contradicción con la ficha del producto**: `PRODUCT.md` dice que no hay más usuarios que tú, y esta spec mide a conserjería. La spec no cambia la ficha.
- Política de modelos (solo en `delegate`): revisores de la spec, ninguno (investigación) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo, ninguno · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| O1 — veredicto sobre la mediana (valores supuestos) | mediana de 6 min → «mejora»; la medida, sin medir — falta cronometrar las diez llamadas | mediana de 13 min → «no mejora»; más de 7 y hasta 11 min → siempre «faltan datos» |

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
