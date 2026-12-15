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

🦆 Now es la lista de lo que ya está arrancado. Si dejas en Now la tarea 0015 sin arrancar (⏳), la comprobación del roadmap te dice en qué línea está, que va en Next, y acaba en error; hoy la deja pasar sin avisar. Las tareas sin arrancar que estén en Next o en Later siguen sin dar aviso.

Validación: dev-lead — la comprobación la lanza una persona y lee su aviso.

## Capacidades

- Modificadas: `roadmap-check` — `⏳` deja de admitirse en Now
- Modificadas: `release-flow` — el escenario del corte deja en Now una `🔄`, no una `⏳`

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: `MODIFIED`/`REMOVED` (el requisito de `⏳` de `roadmap-check` y el del corte en `release-flow`) · tamaño: ~35 líneas en 2 ficheros
- Dominio (opus): si el fallo nuevo de `⏳` en Now choca con el escenario del corte de `release-flow` y qué pasa con `🔄` y `🧪` (señal: `MODIFIED`)
- Técnica (sonnet): si los escenarios distinguen `⏳` de `🔄`, `🧪` y `✅`, y si el fixture se puede leer sin cambiar cómo se lanza la comprobación (señal: `MODIFIED`)
- Mínimo razonable: un revisor con los siete puntos — deja sin una segunda lectura el cruce entre `roadmap-check` y `release-flow`

Review: 14 hallazgos, 13 aceptados → review.md

1. Una fila `⏳` en `## Now` da fallo con el mismo formato que una `✅` en Next: `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next`. Dice Next, y no Later, porque lo que estaba en la release vuelve a la cola siguiente.
2. En el escenario del corte de `release-flow`, la 0015 que se queda en Now pasa de `⏳` a `🔄`. El corte no cambia: si quedara una `⏳` en Now, no la movería y la comprobación la señalaría. La alternativa, que el corte la devuelva a Next, queda fuera.
3. El requisito de `roadmap-check` cambia de título a «`⏳` no admitida en Now», porque el actual dice lo contrario de la regla nueva.
4. La comprobación solo añade el fallo de `⏳` en Now. `🔄`, `🧪` y `✅` en Now se admiten; `🔄` y `🧪` en Next o Later no se comprueban. Una `⏳` en Next o en Later no da fallo.
5. Añado el requisito «Un roadmap bien colocado sale limpio», para no perder el caso sin fallos, y el título de Now con el nombre de la release.
6. Reglas de la capacidad: los datos viven en `ROADMAP.md`, los avisos van en castellano y no hay límites ni regla ante conflicto.
7. Validación: `dev-lead`, porque la comprobación la lanza una persona y lee su aviso.
- Delta probado en una copia: `roadmap-check` pierde un requisito, gana dos y sus cinco reglas; `release-flow` sustituye uno; sin rechazos.
- Política de modelos: revisores de la spec: dominio opus y técnica sonnet, ya lanzados · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que pidan las instrucciones del usuario; lo que no nombra se confirma aparte

## Intent

Now es lo que se tiene entre manos. Una fila `⏳` en Now no la ha arrancado nadie y hace creer que el trabajo de la release está más avanzado de lo que está.

## Scope

- Entra: `scripts/roadmap-check.mjs`, la comprobación de estados de `## Now`, con o sin el nombre de la release en el título, y su test.
- El `ROADMAP.md` actual no se toca: en Now solo tiene la 0007 `✅`.
- No entra: el orden de las filas dentro de cada sección; cambiar lo que hace el corte de una release; comprobar dónde están las `🔄` y las `🧪`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «`⏳` admitida en Now y en Next» | `.docs/sdd/capabilities/roadmap-check.md` | delta (`REMOVED` + `ADDED`), decisión 3 |
| «la 0015 ⏳» | `.docs/sdd/capabilities/release-flow.md` | delta (`MODIFIED`), decisión 2 |

- Filas que implementa: 0034 → nada: comprobado con `git grep -n 0034`

## Delta de capacidad

### Capacidad: `roadmap-check`

#### REMOVED — `⏳` admitida en Now y en Next

- motivo: `⏳` deja de admitirse en Now

#### ADDED — `⏳` no admitida en Now

- GIVEN un `ROADMAP.md` con la 0015 `⏳` en `## Now — 1.4.0 · en preparación`, la 0016 `⏳` en `## Next` y la 0017 `⏳` en `## Later`
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN escribe solo `ROADMAP.md: línea <n>: la 0015 está ⏳: va en Next`, con `<n>` la línea de la 0015, y sale con 1

#### ADDED — Un roadmap bien colocado sale limpio

- GIVEN un `ROADMAP.md` con una fila `✅`, una `🔄` y una `🧪` en `## Now`, una `⏳` en `## Next` y otra en `## Later`
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN sale con 0 y no escribe nada

#### Reglas de la capacidad — roadmap-check

- **Dónde viven los datos**: `ROADMAP.md`
- **Idioma de los nombres**: castellano
- **Límites**: no aplica
- **Avisos**: `ROADMAP.md: línea <n>: la <id> está ✅: va en Now` · `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next`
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

- `⏳` no admitida en Now: un test que ejecuta `scripts/roadmap-check.mjs` con la carpeta de un `ROADMAP.md` de fixture como directorio de trabajo; afirma la salida completa y el código 1.
- Un roadmap bien colocado: el mismo test con otro fixture; sin salida y código 0.
- El corte: `release-flow` solo cambia el dato de ejemplo; no lleva test.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
