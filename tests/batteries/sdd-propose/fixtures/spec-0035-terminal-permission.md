---
id: 20261008-220000-feature-0035-terminal-permission
feature: 0035
title: El README da la regla de permiso de la terminal
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El README da la regla de permiso de la terminal

🦆 Conserjería usa las salas desde un asistente que pide permiso en cada orden. El README le dará una regla para aceptar las de este programa de una vez: con ella, `node src/app.js libres 10:00-12:00` se ejecuta sin preguntar.

Validación: dev-lead — la regla la copia una persona.

## Capacidades

- Nuevas: `terminal-permission` — la regla de permiso que se le da a quien usa las salas desde un asistente

## ✋ Decisiones que he tomado yo — valida estas

1. Capacidad nueva `terminal-permission`.
2. La regla es una expresión regular, `^node .*app\.js`, porque el asistente compara con ella la orden entera y cada persona tiene el programa en una ruta distinta.
3. Solo entran las órdenes de este programa: cualquier otra orden de `node` sigue pidiendo permiso.

### Decisiones tomadas con el dev-lead

- La regla va en el README, en su propio apartado — «en el README, que es lo que leen» (2026-10-08)

## Intent

El asistente pregunta en cada orden y conserjería acaba aceptando sin leer. Éxito: las órdenes de las salas no preguntan, y las demás, sí.

## Scope

- Entra: un apartado «Permiso» en `README.md` con la regla.
- No entra: cambiar `src/app.js`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |

- Filas que implementa: nada: comprobado con `git grep`

## Approach

- Elegido: un apartado en el README. Una orden que escriba la regla en la configuración del asistente es más trabajo para una sola línea.

## Dónde se prueba

- El texto del README: a mano, copiando la regla en el asistente.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `terminal-permission`

#### ADDED — El README da la regla de permiso

- GIVEN el README de las salas
- WHEN una persona de conserjería busca cómo dejar de aceptar cada orden
- THEN encuentra el apartado «Permiso» con la regla `^node .*app\.js`
- AND con ella, el asistente acepta `node src/app.js libres 10:00-12:00` sin preguntar

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
