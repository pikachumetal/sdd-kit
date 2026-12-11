---
id: 20261211-142028-feature-0427-now-started-next-pending
feature: 0427
title: Walkthrough — Now solo lleva lo arrancado y Next solo lo pendiente
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-11
---

# Walkthrough — Now solo lleva lo arrancado y Next solo lo pendiente

🦆 «Now» ya solo lleva lo arrancado, lo diferido y lo acabado, y «Next» solo lo pendiente: un `⏳` en «Now» hace fallar `sdd roadmap check` con «la 0104 está ⏳: va en Next». Al arrancar la 0427, `sdd id claim` la pasó a `🔄`, la subió a «Now» y lo publicó en `develop` antes del primer commit de la rama.

## 1. Cambios realizados

- **Validador y `sort`** (`cli/src/roadmap/sort.ts`, `now-next-later.ts`; 593df6d): `targetKind` manda la `⏳` a Next (Later conserva las suyas), `NOW_ORDER` pasa a ✅, 🧪, 🔄 y Next gana su orden propio; el mensaje de sección es `va en <sección>`. Plantilla y los ocho moldes de batería con `⏳` en Now, ordenados (3c8738f: la frase de la plantilla no alarga `sdd-templates`).
- **`markStarted`** (`cli/src/roadmap/start.ts`; 5636f48 y la pasada de fix): mueve la única `⏳` del id de Next (o de Now sin migrar) a Now como `🔄`, donde la pondría `sort`, sin mover las demás filas; Later, varias filas o el `0000` no se marcan.
- **`sdd id claim`** (`cli/src/ids/claim.ts`, `scan.ts`; c46a428 y la pasada de fix): marca la fila en la integración, en un commit propio `docs(roadmap): la <id> arranca` dentro del mismo cerrojo y push, solo con la rama sin trabajo propio; en `tracker` solo marca; sin remoto, en `develop` local; sin `develop` local, vuelve al contador local.
- **Migraciones** (67a5ac0): `v3.2.0` corre `sdd roadmap sort`; la verificación de `v3.0.0` ordena antes del check.
- **Skills** (39a7afc): «What comes next» recorre Next; la fila nueva, el patch pendiente y el alcance de una release van a Next; el cierre de un spike deja sus filas al final de Next; el paso 3 de `sdd-propose` corre `id claim` en todo modo; la fila de `sdd id claim` de `sdd-templates` y la de `ROADMAP.md` de `architecture.md`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 3,5 h
- Esfuerzo real: 2,75 h — reloj de 2 sesiones 4,01 h desde 2026-12-11T14:02Z, sin 75 min de espera al dev-lead (7 esperas)
- Desviación: −0,75 h (−21 %)
- Causa de la desviación: no aplica (|desviación| < 30 %)
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 118.104.950 — claude-opus-5-5 118.104.950
- Tokens de subagentes: 14.092.434 en 8 despachos — Revisión de spec: dominio claude-opus-5-5 887.501 / 2 min; Revisión de spec: ronda 2 claude-sonnet-5-5 802.523 / 2 min; Revisión de spec: técnica claude-sonnet-5-5 280.730 / 3 min; Final review — Spec axis claude-opus-5-5 7.210.080 / 6 min; Final review — Architecture axis claude-opus-5-5 2.460.135 / 3 min; Re-review final 0427 fix claude-opus-5-5 506.053 / 1 min; Final review — Code axis claude-sonnet-5-5 1.511.160 / 2 min; Revisión de la enmienda 0427 claude-sonnet-5-5 434.252 / 1 min
- Coste de la sesión: 44,70 $ (hilo 36,12 $ + subagentes 8,58 $)
- Coste de sujetos: 6,51 $ en 24 sujetos sonnet — RED 1,37 $; GREEN y controles 4,08 $; relanzamiento de `sp1` 0,84 $; contraste de `wn3` 0,26 $ (aprox.)
- Review de spec: 2 revisores y una segunda ronda · hallazgos 30, aceptados 30 (3 en parte) → review.md

## 3. Desviaciones del plan

- La decisión 14 (plantilla) y la 4 (colocación de la fila) cambiaron de letra: enmiendas «sin aprobar» en `spec.md`, la 14 aplicando «sin alargar ninguna skill» y la 4 porque su letra dejaba Now desordenada (revisión final).
- El dev-lead pasó el perfil a `unattended` tras la Task 1 («sigue unattended»): la enmienda de la revisión final se aplica marcada «sin aprobar».
- `spike`, `migration-v3` y `release-flow` ganan `MODIFIED` que la spec no preveía: sus escenarios seguían con `⏳` en Now.

### Decisiones tomadas sin el dev-lead

- Sin revisar por un subagente: lo que va tras la re-revisión es documentación (la enmienda de la spec con los hallazgos de su revisor, `tasks.md` y este walkthrough), revisada en el hilo — sin código — si está mal, la enmienda «sin aprobar» de la decisión 4 o de los `MODIFIED` dice algo que el código no hace.

Las líneas `Ruling:` del ledger, en `tasks.md` §Rulings, cada una con su coste si está mal. Las de más riesgo:

- `WN3` queda 1/2 sin REFACTOR: el contraste con el texto anterior da el mismo 1/2 (el `CHANGELOG.md` del molde da la pieza 0011 por entregada) — si está mal, «qué sigue» elige peor con el texto nuevo y no se ve hasta campo.
- `SP2` medido en 1 de 4 sujetos: los otros tres paran antes en la comprobación de la revisión final, por un commit del molde — si está mal, `records.md` no lleva las filas al final de Next en algún caso.
- Sin test propio del marcado deshecho tras 3 pushes movidos; lo cubren el reset de `claimIn` y los dos tests de reintento de la pasada de fix — si está mal, un marcado quedaría en `develop` local tras un claim fallido.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 937/937 · cli:typecheck: corrió (sin errores) · cli:test: corrió 3019/3035 (16 skipped) · sobre la pasada de fix, juntada en el cierre
- Tests de feature: `pnpm exec vitest run test/ids/claim-start.slow.test.ts --test-timeout 120000` → 18 passed, en el gate de la sincronización · borrados: `cli/test/ids/claim-start.slow.test.ts` (sus 18 tests, `fuera:` del camino crítico; la spec no propuso filas)
- Tanda: RED 5 sujetos, GREEN 15, relanzamiento 2, contraste 2 — 24 sujetos, 6,51 $ (previsión 32 y 7,22 $)

### 4.2 Smoke / tests

- Validación en campo: 2026-12-11 · gate 937 + typecheck + 3019/3035 sobre la pasada de fix · smoke con ejecución real de `roadmap check`, `roadmap sort` y `sdd id claim` (primer claim y relanzado) en repos reales · baterías: GREEN `m5` 2/2, `m7` 2/2, `wn1` 3/3, `wn3` 1/2 (el mismo 1/2 que el texto anterior), `sp1` `SP2` 1/1 de los que llegan, `id1`/`id4` 1/1, `v1`/`v5` 1/1 · revisión final Spec, Código y Arquitectura sobre 39a7afc, re-revisión de la pasada de fix limpia

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `⏳` en Now da «la <id> está ⏳: va en Next» | ejecución real (`roadmap check`, la 0104 `⏳ Ana`) | sale con 1 y nombra «va en Next» |
| Now se ordena ✅, 🧪, 🔄 | suite (`now-next-later.test.ts`) | verde |
| `sort` baja la `⏳` arriba de Next | ejecución real (`roadmap sort`) y suite | `Roadmap válido` |
| `claim` marca y publica la fila | ejecución real (repo con `origin`, `develop` por detrás) | `roadmap: la 0427 pasa a 🔄 en Now; publicada en origin/develop` |
| relanzado no hace nada | ejecución real | solo `…; nada que publicar`, sin push |
| persona, Later, dos filas, trabajo propio, renumeración, protegido, sin remoto, destino con cambios, `tracker`, 2.x | suite (`claim-start.slow.test.ts`) | verde |
| el cierre deja una sola fila `✅` | suite (`closes without two rows`) | verde |
| fila nueva al final de Next; release arriba de Next; «qué sigue» por Next | sujetos (`m5`, `m7`, `wn1`, `wn3`) | ver la línea de validación |
| filas del spike al final de Next | sujetos (`sp1`) | 1/1 de los que llegan |
| la migración deja `Roadmap válido` | suite (`migration-v3-2-0.test.ts`) y sujetos (`v1`, `v5`) | verde |

### 4.3 Residuales / deuda generada

- Molde `salas-3-nofamily`: su `CHANGELOG.md` trae la pieza 0011 de la propuesta 0010 en la 1.4.0 y hace ambiguo `wn3` (un caso: al ticket).
- `sp1` mide `SP2` en 1 de 4 sujetos: los demás paran en la comprobación de la revisión final por un commit del molde sin re-revisión (un caso: al ticket).
- 13 menores diferidos de la revisión final, en `tasks.md` §Rulings.

## 5. Aprendizajes

- Un `replace` de JavaScript con un texto de capacidad como sustituto interpreta sus `$`` ` y duplicó la spec dos veces; con `split/join` no pasa → ticket del kit.

Retro: documento o skill desmentido → ticket del kit: el molde `salas-3-nofamily` trae la pieza 0011 de la propuesta 0010 en el `CHANGELOG.md` (1.4.0) y `wn3` dice «sin ninguna pieza empezada»
Retro: documento o skill desmentido → ticket del kit: `sp1` para en la comprobación de la revisión final en 3 de 4 sujetos del GREEN, por un commit del molde fuera del rango revisado, y el sujeto del RED la pasó
