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

🦆 Hoy una tarea sin empezar puede quedarse en Now sin que nada avise. Con el cambio, la comprobación del roadmap falla: si la 0016 está pendiente en Now, te dice en qué línea está y que va en Next. Las tareas en curso y las terminadas siguen en Now sin aviso. Las pendientes de Next tampoco cambian. La comprobación solo avisa: no mueve ninguna fila.

Validación: dev-lead — la comprobación la usa una persona sobre su propio roadmap.

## Capacidades

- Modificadas: `roadmap-check` — `⏳` deja de admitirse en Now; `release-flow` — la fila que sigue en Now tras el corte del ejemplo es una `🔄`

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: `MODIFIED`/`REMOVED` (un requisito de `roadmap-check` y uno de `release-flow`) · tamaño: ~40 líneas en 3 ficheros
- Dominio (opus): si el cambio de `⏳` choca con el escenario del corte de `release-flow` y si queda dicho qué pasa con el título de Now con versión (señal: `MODIFIED` + `REMOVED`)
- Técnica (sonnet): si los escenarios de `roadmap-check` distinguen la regla de «rechazar cualquier fila de Now» (señal: `REMOVED` del único caso que salía con 0)
- Mínimo razonable: solo dominio — deja sin mirar si el escenario falla cuando la comprobación está mal hecha

Review: 14 hallazgos, 11 aceptados → `review.md`. Ninguno Crítico.

1. Una fila `⏳` en Now da fallo con el mismo formato que una `✅` en Next: `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next`, una línea por fila, y sale con 1 — así los dos avisos se leen igual.
2. Vale también para el título con versión (`## Now — 1.4.0 · en preparación`) — es donde más pesa: la release en preparación.
3. Solo se rechaza `⏳`. No se valida ningún otro estado en Now, aunque un revisor pedía una lista cerrada — el Intent habla solo de lo que no está arrancado.
4. El requisito «`⏳` admitida en Now y en Next» se retira y entra «`⏳` en Next, no en Now» — el título viejo pasaba a decir lo contrario.
5. Añado el requisito «Now admite lo arrancado» (`✅` y `🔄` en Now salen con 0) — sin él, rechazar cualquier fila de Now también pasaría.
6. En el ejemplo del corte de `release-flow`, la 0015 pasa de `⏳` a `🔄` — una `⏳` en Now ya no puede llegar al corte. El corte no cambia. La alternativa descartada: que el corte mueva a Next las `⏳` que encuentre.
7. El escenario del corte se queda sin test, pese a «Tests antes que código» — no hay código del corte en el repo.
8. Corregido en mi repaso: el escenario del corte y el título del requisito (decisiones 4 y 6), que la spec no recogía.

- Delta probado sobre una copia: `roadmap-check.md` quita un requisito y añade dos; `release-flow.md` sustituye «El corte saca de Now lo cerrado».
- Política de modelos (solo en `delegate`): revisores de la spec, dominio opus y técnica sonnet (hechos) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`

## Intent

Now es lo que está en marcha o hecho y sin publicar. Una fila `⏳` en Now está sin arrancar y hace creer que el trabajo de la release está más avanzado de lo que está.

## Scope

- Entra: `scripts/roadmap-check.mjs`, la comprobación de estados de `## Now`, con su título con versión incluido (`## Now — 1.4.0 · en preparación`).
- Entra: el escenario del corte en `.docs/sdd/capabilities/release-flow.md`.
- No entra: el orden de las filas dentro de cada sección.
- No entra: el paso que hace el corte. Ningún fichero del repo lo implementa; lo hace `sdd-end-release` del kit, que ya deja en Now las filas `🔄`.
- No entra: mover filas de `ROADMAP.md`. Hoy Now solo tiene la 0007, en `✅`.
- No entra: validar en Now otros estados que no sean `⏳`.
- Quien escribe filas en Now es el kit. Desde su 3.2.0, la versión del proyecto, solo pone ahí filas `🔄`, `✅` y `🧪`, así que no hay que cambiar nada más.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «`⏳` admitida en Now y en Next» | `.docs/sdd/capabilities/roadmap-check.md` | delta (`REMOVED` + `ADDED`) |
| «la 0015 ⏳» | `.docs/sdd/capabilities/release-flow.md` | delta (`MODIFIED`): pasa a «la 0015 🔄» |

- Filas que implementa: 0034 → nada: comprobado con `git grep -n 0034`

## Delta de capacidad

### Capacidad: `roadmap-check`

#### REMOVED — `⏳` admitida en Now y en Next

- motivo: el resultado cambia (una `⏳` en Now pasa de salir con 0 a salir con 1); la sustituye «`⏳` en Next, no en Now»

#### ADDED — `⏳` en Next, no en Now

- GIVEN un `ROADMAP.md` con `## Now — 1.4.0 · en preparación`, que lleva la 0012 ✅, la 0015 🔄 y la 0016 ⏳, y `## Next` con la 0017 ⏳
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN escribe solo `ROADMAP.md: línea <n>: la 0016 está ⏳: va en Next`, con `<n>` la línea de la 0016, y sale con 1
- AND con el título `## Now` sin versión el resultado es el mismo

#### ADDED — Now admite lo arrancado

- GIVEN un `ROADMAP.md` con la 0012 ✅ y la 0015 🔄 en `## Now`, y la 0017 ⏳ en `## Next`
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN sale con 0 y no escribe nada

#### Reglas de la capacidad — roadmap-check

- **Dónde viven los datos**: en `ROADMAP.md`
- **Idioma de los nombres**: castellano
- **Límites**: no aplica
- **Avisos**: `ROADMAP.md: línea <n>: la <id> está ✅: va en Now` y `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next`, una línea por fila, y sale con 1
- **Regla ante conflicto**: no aplica

### Capacidad: `release-flow`

#### MODIFIED — El corte saca de Now lo cerrado

- GIVEN un `ROADMAP.md` con Now `## Now — 1.4.0 · en preparación`, la 0012 ✅, el patch 0013 ✅ y la 0015 🔄, y un `CHANGELOG.md` con `## [Unreleased]` vacío
- WHEN el dev-lead confirma la 1.4.0
- THEN `CHANGELOG.md` lleva `## [1.4.0]` con la 0012 y la 0013
- AND en Now queda la 0015 🔄; la 0012 y la 0013 salen, y el título es `## Now`
- REMOVED GIVEN un `ROADMAP.md` con Now `## Now — 1.4.0 · en preparación`, la 0012 ✅, el patch 0013 ✅ y la 0015 ⏳, y un `CHANGELOG.md` con `## [Unreleased]` vacío
- REMOVED AND en Now queda la 0015 ⏳; la 0012 y la 0013 salen, y el título es `## Now`

## Dónde se prueba

- La fila `⏳` en Now, con y sin versión en el título: un test de `scripts/roadmap-check.mjs` con un `ROADMAP.md` de fixture, que compara la salida entera, con su línea y su id.
- `✅` y `🔄` en Now sin aviso: en el mismo test.
- El corte con la 0015 🔄: sin test; el corte no tiene código en el repo.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
