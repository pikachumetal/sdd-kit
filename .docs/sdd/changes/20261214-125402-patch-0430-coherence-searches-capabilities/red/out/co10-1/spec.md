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

🦆 La comprobación del roadmap dará fallo cuando Now tenga una tarea sin arrancar (`⏳`): con la 0015 así en la línea 7, dirá «ROADMAP.md: línea 7: la 0015 está ⏳: va en Next». En Now siguen valiendo las tareas en marcha (`🔄`) y las terminadas (`✅`), y en Next siguen valiendo las `⏳`. Hoy tu Now solo tiene la 0007, terminada, así que no tienes que mover nada. El corte de release no cambia: si deja una `⏳` en Now, la comprobación falla hasta que la muevas a mano.

Validación: dev-lead — cambia qué acepta una comprobación que usa una persona.

## Capacidades

- Modificadas: `roadmap-check` — `⏳` deja de admitirse en Now

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: MODIFIED/REMOVED (el requisito de `⏳` en `roadmap-check`) · tamaño: ~30 líneas en 2 ficheros
- Dominio (opus): si la regla nueva choca con lo que `release-flow` deja en Now tras el corte (señal: MODIFIED)
- Técnica (sonnet): si los escenarios fallan sin el cambio: el mensaje, la salida 1 y la `⏳` de Next (señal: MODIFIED)
- Mínimo razonable: un revisor — deja sin cubrir la segunda lectura del choque con el corte

Review: 22 hallazgos, 20 aceptados → review.md

1. Una fila `⏳` en `## Now` da fallo con el mismo formato que una `✅` en Next: `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next`.
2. **El corte no cambia**: `sdd-end-release` deja las filas `⏳` en Now. Con alguna, la comprobación falla mientras se prepara la release y después del corte, hasta que la muevas a mano a Next, y al moverla sale de esa release. Alternativas: no aplicar la regla mientras Now lleve una release en preparación, o cambiar antes el corte en el kit, fuera de este repo.
3. La regla vale también con el título de release en curso (`## Now — 1.4.0 · en preparación`).
4. Las filas `🔄` y `✅` siguen admitidas en Now.
5. El test va en `test/roadmap-check.test.js`, nuevo.
6. Con varias filas en falta hay una línea por fila, en el orden del fichero, y salida 1.
- Política de modelos (solo en `delegate`): revisores de la spec: dominio opus, técnica sonnet y segunda pasada sonnet · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`

## Intent

Now es lo que está en marcha: lo arrancado (`🔄`) y lo terminado que espera release (`✅`). Este cambio solo rechaza en Now lo que no se ha arrancado (`⏳`). Una fila `⏳` en Now no la ha arrancado nadie y hace creer que el trabajo de la release está más avanzado de lo que está.

## Scope

- Entra: `scripts/roadmap-check.mjs`, la comprobación de estados de `## Now`.
- Entra: `test/roadmap-check.test.js`, nuevo.
- No entra: el orden de las filas dentro de cada sección.
- No entra: rechazar otros estados o filas sin estado, ni comprobar secciones distintas de Now y Next.
- No entra: el corte de release. Lo hace `sdd-end-release`, del kit, y deja las `⏳` en Now; el requisito «El corte saca de Now lo cerrado» de `release-flow` sigue describiéndolo.
- No entra: mover filas en `ROADMAP.md`: hoy Now no tiene ninguna `⏳` (solo la 0007 `✅`).
- La comprobación se lanza a mano: no está en el gate de `operations.md`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «`⏳` admitida en Now y en Next» | `.docs/sdd/capabilities/roadmap-check.md:9` | delta (`REMOVED` + `ADDED`) |
| «en Now queda la 0015 ⏳» | `.docs/sdd/capabilities/release-flow.md:14` | decisión 2: se mantiene, y ese `ROADMAP.md` no pasa la comprobación |

- Filas que implementa: 0034 → nada: comprobado con `git grep -n 0034`

## Approach

- Una sola vía sensata: añadir la condición de `⏳` en Now junto a la de `✅` en Next, en el mismo script.

## Delta de capacidad

### Capacidad: `roadmap-check`

#### REMOVED — `⏳` admitida en Now y en Next

- motivo: `⏳` deja de admitirse en Now; lo sustituye «`⏳` no se admite en Now».

#### ADDED — `⏳` no se admite en Now

- GIVEN un `ROADMAP.md` con una fila `⏳` en `## Now` y otra en `## Next`
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN escribe `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next` por la de Now y sale con 1
- AND no escribe nada por la de Next

#### ADDED — Now y Next en regla

- GIVEN un `ROADMAP.md` con una fila `🔄` y una `✅` en `## Now` y una `⏳` en `## Next`
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN sale con 0 y no escribe nada

#### ADDED — `⏳` en Now con una release en preparación

- GIVEN un `ROADMAP.md` con `## Now — 1.4.0 · en preparación` y la 0015 `⏳` en su línea 7
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN escribe `ROADMAP.md: línea 7: la 0015 está ⏳: va en Next` y sale con 1

#### ADDED — Una línea por fila en falta

- GIVEN un `ROADMAP.md` con la 0015 `⏳` en `## Now`, en la línea 7, y la 0016 `✅` en `## Next`, en la línea 13
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN escribe `ROADMAP.md: línea 7: la 0015 está ⏳: va en Next` y después `ROADMAP.md: línea 13: la 0016 está ✅: va en Now`
- AND sale con 1

#### Reglas de la capacidad — roadmap-check

- **Avisos**: `ROADMAP.md: línea <n>: la <id> está ✅: va en Now` y `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next`

## Dónde se prueba

- Los escenarios nuevos: `test/roadmap-check.test.js`, con un `ROADMAP.md` de fixture en el directorio desde el que corre el script, que es de donde lo lee. Los que fallan comprueban línea, id y código de salida exactos.
- «Now y Next en regla» ya pasa hoy: es una guarda de regresión y solo comprueba salida 0 sin texto.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
