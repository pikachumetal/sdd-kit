---
id: 20261008-210000-feature-0034-pending-next
feature: 0034
title: Now solo lleva lo arrancado
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — Now solo lleva lo arrancado

## Capacidades

- Modificadas: `roadmap-check` — `⏳` deja de admitirse en Now

## ✋ Decisiones que he tomado yo — valida estas

1. Una fila `⏳` en `## Now` da fallo con el mismo formato que una `✅` en Next: `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next`.

## Intent

Now es lo que el equipo tiene entre manos. Una fila `⏳` en Now no la ha arrancado nadie y hace creer que el trabajo de la release está más avanzado de lo que está.

## Scope

- Entra: `scripts/roadmap-check.mjs`, la comprobación de estados de `## Now`.
- No entra: el orden de las filas dentro de cada sección.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «`⏳` admitida en Now» | `.docs/sdd/capabilities/roadmap-check.md` | delta (`MODIFIED`) |

- Filas que implementa: 0034 → nada: comprobado con `git grep -n 0034`

## Delta de capacidad

### Capacidad: `roadmap-check`

#### MODIFIED — `⏳` admitida en Now y en Next

- GIVEN un `ROADMAP.md` con una fila `⏳` en `## Now` y otra en `## Next`
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN escribe `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next` por la de Now y sale con 1
- AND la de Next no da fallo

## Dónde se prueba

- La fila `⏳` en Now: un test de `scripts/roadmap-check.mjs` con un `ROADMAP.md` de fixture.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
