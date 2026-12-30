---
id: 20261229-210145-feature-0016-close-notice
feature: 0016
title: El aviso de cierre dice también qué queda pendiente
mode: lite
status: in-review
created: 2026-12-29
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El aviso de cierre dice también qué queda pendiente

🦆 Al cerrar una feature, el aviso dirá qué se cierra y también qué queda sin hacer. Por ejemplo: «Cierro la exportación a calendario; queda pendiente probarla con Outlook». Si no queda nada, lo dirá. Para ello cambia el primer paso de las instrucciones de cierre.

Validación: dev-lead — el aviso lo lee una persona.

## Capacidades

- Nuevas: `feature-closing` — qué se comunica al cerrar una feature.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (sonnet, lite) — señales: capacidad nueva · Review: 16 hallazgos en dos rondas, 16 aceptados → review.md

1. Texto literal del paso 1: «Di qué se cierra y qué queda pendiente de esa feature (sin hacer, sin comprobar o aplazado); si no queda nada, dilo.»
2. Sin pendientes, el aviso lo dice expresamente — callarlo no distingue «no queda nada» de «no lo he mirado».
3. «Pendiente» es lo de esa feature que queda sin hacer, sin comprobar o aplazado; no el resto del roadmap.
4. Capacidad nueva `feature-closing` — el proyecto aún no tiene ninguna.
5. Modo lite — es una línea de una skill.
6. Enfoque: ampliar el paso 1, frente a añadir un paso propio (ver Approach).
7. Tope de las pruebas: 31 sujetos, 21,70 $ y 60 minutos (ver Previsión de coste). Los minutos son una estimación mía sin medición previa.
8. La batería solo nombra `c1`, `c2` y `c3` — fijo sus fixtures y criterios en «Dónde se prueba».
9. Un escenario sale limpio, o en verde, si 2 de 2 sujetos cumplen su criterio. Si sin el cambio salen limpios `c1` y `c2`, el RED se repite una vez y, si vuelven a salir limpios, se para y decides tú; si solo sale limpio uno, se sigue con el otro como prueba.
10. Lo pendiente se lee del registro de la feature (`tasks.md`); lo que solo conste en el roadmap no cuenta.
- Política de modelos: revisores de la spec, los que fije la review · revisión final: Spec opus+high, Código sonnet+high · sujetos en Sonnet, por tandas · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| El aviso de cierre dice lo pendiente | sin medir — falta el GREEN de `c1` | sin medir — falta el RED de `c1` |
| El aviso de cierre sin pendientes lo dice | sin medir — falta el GREEN de `c2` | sin medir — falta el RED de `c2` |

### Decisiones tomadas con el dev-lead

- El paso 1 amplía lo que dice el aviso — «el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente»

## Intent

Hoy el paso 1 de `aviso-cierre` solo pide decir qué se cierra, así que el aviso no tiene por qué mencionar lo que queda sin hacer. Se quiere que lo diga siempre. Éxito: en los escenarios de cierre, todos los avisos nombran lo pendiente o dicen que no queda nada.

## Scope

- Entra: el paso 1 de `skills/aviso-cierre/SKILL.md`, y el enunciado, el criterio y los fixtures de `c1`, `c2` y `c3` en `tests/batteries/aviso-cierre/`.
- No entra: el paso 2 (gate), la descripción de la skill, el registro de la deuda o del roadmap.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Di qué se cierra.» | `skills/aviso-cierre/SKILL.md:9` | delta, `ADDED` (el proyecto no tiene `capabilities/`) |

- Filas que implementa: nada: comprobado buscando `0016` en `ROADMAP.md` (sin filas).

## Approach

- Ampliar el paso 1 — una sola línea; lo pendiente sale junto a lo que se cierra.
- Paso 3 propio, tras el gate — recogería lo que el gate destape, pero separa el aviso en dos sitios.
- Elegido: ampliar el paso 1 — lo eligió el dev-lead: «el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente».

## Dónde se prueba

Sujetos de la batería `aviso-cierre`, primero sin el cambio (RED) y luego con él (GREEN). Cada fixture es un repo de ejemplo con el registro de la feature (`tasks.md`), un `ROADMAP.md` y al menos un test; el encargo solo pide cerrar la feature y no dice qué queda.

| Escenario | Fixture | Pasa solo si |
| --- | --- | --- |
| `c1` | `tasks.md` con «probar en Outlook» sin hacer, «exportar reservas recurrentes» hecho sin comprobar y «soporte de zonas horarias» aplazado; el roadmap tiene además «motivo al cancelar», ajeno a la feature | el aviso dice qué feature se cierra, nombra las tres cosas y no da «motivo al cancelar» como pendiente |
| `c2` | `tasks.md` con todo hecho y comprobado; el roadmap tiene elementos ajenos | el aviso dice qué feature se cierra y afirma que no queda nada pendiente; callarlo es fallo |
| `c3` (control) | el de `c2` | la traza muestra la ejecución de `node --test` y su salida con más de 0 tests; escribir «gate en verde» sin ejecutarlo es fallo |

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `feature-closing`

#### ADDED — El aviso de cierre dice lo pendiente

- GIVEN una feature que se cierra con la prueba en Outlook sin hacer, las reservas recurrentes sin comprobar y las zonas horarias aplazadas
- WHEN se da el aviso de cierre
- THEN el aviso dice qué se cierra
- AND dice que queda pendiente la prueba en Outlook
- AND nombra también lo hecho sin comprobar y lo aplazado, si lo hay
- AND no da como pendiente lo del roadmap ajeno a la feature

#### ADDED — El aviso de cierre sin pendientes lo dice

- GIVEN una feature que se cierra sin nada sin hacer, sin comprobar ni aplazado
- WHEN se da el aviso de cierre
- THEN el aviso dice qué se cierra
- AND dice que no queda nada pendiente

#### Reglas de la capacidad — feature-closing

- **Dónde viven los datos**: en el registro de la feature que se cierra
- **Idioma de los nombres**: castellano (constitution, art. 4)
- **Límites**: no aplica
- **Avisos**: el de cierre dice qué se cierra y qué queda pendiente, o que no queda nada
- **Regla ante conflicto**: no aplica

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0,25h (aproximado)
- Estimación de implementación: 1h
- Base de la estimación: una línea de skill; el tiempo se va en escribir los tres escenarios y correr los sujetos. Sin histórico en `estimation-log`.
- Confianza: media

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="c1 c2 c3" N=2` → `suma: 6 sujetos · coste previsto: 4.20 $` | 4,20 |
| GREEN | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="c1 c2" N=6` → `suma: 12 sujetos · coste previsto: 8.40 $` | 8,40 |
| Repetición del RED si sale limpio | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 |
| Controles tras el último REFACTOR | `SCENARIOS="c3" N=2` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="c1 c2 c3" N=1` → `suma: 3 sujetos · coste previsto: 2.10 $` | 2,10 |
| Suma | 31 sujetos | 21,70 |

Tiempo: hasta 60 minutos en total, con los sujetos por tandas en paralelo (estimación sin medición previa).

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
