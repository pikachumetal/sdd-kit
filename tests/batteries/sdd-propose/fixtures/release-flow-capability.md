# Capacidad — release-flow

## Propósito

El corte de una release: qué filas salen de `ROADMAP.md` y qué entra en `CHANGELOG.md`.

## Requisitos

### El corte saca de Now lo cerrado

- GIVEN un `ROADMAP.md` con Now `## Now — 1.4.0 · en preparación`, la 0012 ✅, el patch 0013 ✅ y la 0015 ⏳, y un `CHANGELOG.md` con `## [Unreleased]` vacío
- WHEN el dev-lead confirma la 1.4.0
- THEN `CHANGELOG.md` lleva `## [1.4.0]` con la 0012 y la 0013
- AND en Now queda la 0015 ⏳; la 0012 y la 0013 salen, y el título es `## Now`

### El corte etiqueta la versión

- GIVEN un corte confirmado de la 1.4.0
- WHEN se commitea
- THEN el commit lleva el tag `v1.4.0`
