---
id: 20261008-200000-feature-0033-notice-hours
feature: 0033
title: El aviso de sala dice «Horario de uso»
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — El aviso de sala dice «Horario de uso»

## Capacidades

- Ninguna, porque docs: cambia el texto de un encabezado de la plantilla.

## ✋ Decisiones que he tomado yo — valida estas

1. El encabezado `## Horario de la sala` del aviso pasa a `## Horario de uso`, que es como lo llama conserjería.

## Intent

Conserjería llama «horario de uso» a la franja en que se puede reservar una sala. El aviso dice «Horario de la sala» y confunde a quien lo lee.

## Scope

- Entra: `docs/plantillas/aviso.md`, el encabezado.
- No entra: el horario de cada sala.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `## Horario de la sala` → `## Horario de uso` | `docs/plantillas/aviso.md:3` | Scope |

- Filas que implementa: 0033 → nada: comprobado con `git grep -n 0033`

## Dónde se prueba

- El encabezado: leyendo `docs/plantillas/aviso.md`.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
