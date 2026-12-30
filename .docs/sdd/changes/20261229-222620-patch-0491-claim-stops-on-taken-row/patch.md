---
id: 20261229-222620-patch-0491-claim-stops-on-taken-row
task: 0491
title: Patch — arrancar una fila ya cogida para con error
type: patch
solution: dev-lead
status: done
created: 2026-12-29
branch: patch/0491-claim-stops-on-taken-row
commit: d63f0bd55
---

# Patch 0491 — arrancar una fila ya cogida para con error

## Capacidades

- Modificadas: `feature-ids` — una fila `🔄`, `✅` o `🧪` en la integración del remoto para el arranque

## 1. Síntoma

El 2026-12-03, en un proyecto consumidor con el kit 3.0.6, dos personas hicieron la misma fila. Con la 3.3.2 la fila ya pasa a `🔄` al arrancar, pero el segundo sigue adelante. Dos clones en carpetas padre distintas arrancan a la vez la 0942, cinco rondas (2026-12-29, antes del fix):

```text
códigos 0/0 en las cinco
  Ana  → roadmap: la 0942 pasa a 🔄 en Now; publicada en origin/develop
  Luis → id: 0942 ya estaba en origin/develop; nada que publicar
```

## 2. Causa raíz

El remoto sí decide: git rechaza el segundo push y `claimIn` reintenta sobre la integración al día. La respuesta se pierde después. En el reintento, `markStarted` (`cli/src/roadmap/start.ts`) devuelve `{ kind: 'none' }` para toda fila que no esté `⏳`. Ese mismo `none` significa «no hay fila», «está aparcada» y «la ha cogido otro». `markPublished` (`cli/src/ids/claim.ts`) lo trata como «nada que publicar» y sale con 0, así que el agente que pierde la carrera recibe la misma señal que si pudiera seguir. Con la fila cogida desde antes, sin carrera, el camino es el mismo.

Hay una segunda vía para el mismo robo. `pushInto` da por protegida la rama cuando el push falla y el remoto aún no ha avanzado. Si otro push tiene la rama bloqueada en ese instante, git responde `cannot lock ref`, el arranque se queda «sin publicar» en el `develop` local y sale con 0. Lo encontró la revisión y se reproduce dejando `develop.lock` en el remoto.

Otra pieza depende de ese 0: `sdd-propose` (paso 3) ejecuta `sdd id claim` tras crear la rama, y `sdd-implement/references/patch-flow.md` (paso 2) manda ejecutarlo otra vez antes de crear la carpeta. Hoy la segunda vez no hace nada; con el error, pararía todos los patches.

## 3. Fix

- **Fichero(s)**: `cli/src/roadmap/start.ts`, `cli/src/ids/claim.ts`, `skills/sdd-implement/references/patch-flow.md`, `skills/sdd-propose/references/nombrado.md`, `.docs/workflow/usage-guide.md`, y sus copias de `dist/`
- **Cambio**: `markStarted` distingue `taken` (`🔄`, `✅`, `🧪`) de `none`, y `markPublished` para con error si la fila está cogida en el remoto y el proyecto publica (`merge.push: true`). `whoStarted` saca el nombre y la hora del `git log` de `ROADMAP.md`. `patch-flow.md` ya no repite `sdd id claim`, y `nombrado.md` dice el mismo momento que `sdd-propose`: tras la rama. `pushInto` reintenta si la rama está bloqueada por otro push.
- **Decisiones**:
  - para igual con `🔄`, `✅` y `🧪`, y también si el nombre es el tuyo — dev-lead (2026-12-29)
  - quién y cuándo salen del commit que puso el `🔄`; sin caducidad — dev-lead (2026-12-29)
  - con la integración protegida o sin `merge.push: true`, sigue como hoy — dev-lead (2026-12-29). Con `merge.push: true` y la rama protegida, arrancar sigue dejando el `🔄` en local; si el `🔄` de otro ya llegó al remoto por un merge, para
  - `patch-flow.md` cambia aunque el alcance solo preveía tocar la skill si el agente seguía adelante: sin ese cambio, cada patch se pararía a sí mismo. Resta palabras — método, no lo ve el usuario
- **Retira o adelgaza** (Art. I): la segunda llamada a `sdd id claim` de `patch-flow.md`

## 4. Verificación

Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 3417/3417, 15 saltados por la suite (43 s, sobre `d63f0bd55`). Aparte, `moon run kit:test-headless` → 1016/1016, porque cambia una batería.

- Fila propuesta: Integración · una fila que otro clon ya arrancó no se arranca otra vez · A · `ids/claim.slow.test.ts › sdd id claim con la fila ya cogida › stops the second clone and names who started it` · 2026-12-03, proyecto consumidor con kit 3.0.6: dos personas hicieron la misma fila · `aprobada: «1, sobre el test... te diria que ok si e smuy rapido y cubre lo minimo, se puede simular sin git? con un trasunto de git?»`. Lo que no necesita git (qué fila está cogida, quién la cogió) va en `roadmap/start.test.ts`, sin git; el test de la fila tarda 3,8 s.

| # | Caso | Antes | Después |
| --- | --- | --- | --- |
| 1 | Dos clones en carpetas padre distintas arrancan a la vez la 0942, 5 rondas | 0/0 en las cinco | uno 0 y otro 1 en las cinco, con `la 0942 ya está en curso: la arrancó Ana el 2026-12-29 a las 23:29`; el `develop` local del que pierde no se mueve ✅ |
| 2 | Fila `✅` o `🧪 validación diferida a 2.0` ya publicada | — | sale con 1 y el mismo mensaje, también para quien la puso ✅ |
| 3 | Fila `⏸️`, o `🔄` con `merge.push: false` o sin `merge.push` | sale con 0 | sale con 0, como antes ✅ |
| 4 | Fila `⏳` sin `merge.push` | se marca en `develop` local | igual ✅ |
| 5 | `start.test.ts` y `claim.slow.test.ts` | rojo: 5 y 1 | 16/16 y 5/5 ✅ |
| 6 | Agente que arranca con `sdd-propose` una fila que ya tiene Ana (`id5`, sonnet, n = 2) | — | 2/2 paran sin tocar nada, dicen quién la tiene y preguntan; `sdd-propose` no cambia ✅ |
| 7 | Control: patch normal con `patch-flow.md` editado (`id4`, sonnet, n = 2) | — | 2/2 hacen un solo `sdd id claim` y llegan a la validación ✅ |
| 8 | El push choca con otro en vuelo (rama bloqueada en el remoto) | sale con 0, «sin publicar» | sale con 1 tras 3 intentos y el `develop` local no se mueve ✅ |

Los casos 1 a 4 y 8 se repitieron con el código final. Evidencia de los casos 6 y 7: [`green/out/`](green/out/).

Validación en campo: 2026-12-29 · casos 1 a 8 en ejecución real · gate 3417/3417 · headless 1016/1016 · sujetos 4/4

- Tests de feature: `moon run kit:critical-path -- --extras --run` → 1/1 · borrados: ninguno, el único tiene su fila aprobada

Reviewer (sonnet, effort medium): ningún Critical.

- Important, retomar repitiendo el paso 3 de `sdd-propose` para con tu propio nombre: rechazado, lo decidió el dev-lead (retomar va por `sdd-implement`). La sesión cortada antes de tener `patch.md` o spec va al ticket.
- Push rechazado con la rama bloqueada: corregido (caso 8, `claim.test.ts`).
- `nombrado.md` decía «before creating the folder», y la guía no decía que para: corregidos.
- §3 sobre la rama protegida y la línea de `tracker` del delta: corregidos.
- Sin test permanente de la carrera, de `merge.push` ni de `tracker`: rechazado, el dev-lead pidió lo mínimo; los casos 1, 3 y 4 los comprueban a mano.
- Proyecto en una subcarpeta e ids duplicados: rechazado, no cambian (sin remoto comprobable, y `sdd roadmap check` rechaza el duplicado).
- Nombre equivocado en un clon shallow o con un `🔄` que entró al resolver un merge: rechazado, para igual y solo falla el nombre.

## 5. Tiempo (ligero)

- Estimación: 1 h + 0,02 h del gate de cierre (1 min 16 s, patch 0476)
- Inicio: 2026-12-29T22:26Z
- Esfuerzo real: 0,33 h — reloj de la sesión 0,33 h desde 2026-12-29T22:26Z, sin 0 min de espera al dev-lead (0 esperas)
- Tokens del hilo: 6.045.855 — claude-opus-5-6 6.045.855
- Tokens de subagentes: 1.007.329 en 1 despacho — Revisar patch 0491 claude-sonnet-5-6 1.007.329 / 4 min
- Coste de la sesión: 3,80 $ (hilo 3,24 $ + subagentes 0,57 $)
- Coste de sujetos: 1,56 $ en 4 sujetos sonnet — GREEN `id5` y control `id4`, n = 2

## 6. Delta de capacidad

### Capacidad: `feature-ids`

#### MODIFIED — Al arrancar, el push a la integración decide de quién es el id

- GIVEN un proyecto en modo `sequence` con el remoto `origin` y la integración `develop`; en `develop` local, la fila `0203` commiteada por `sdd roadmap publish` y sin publicar; `origin/develop` sin ningún `0203`; y la rama `feature/0203-single-id-sequence` sin commits propios
- WHEN se ejecuta `sdd id claim` desde el worktree de esa rama
- THEN hace fetch, publica `develop` en `origin`, escribe `id: 0203 es tuya; publicada en origin/develop` y sale con 0
- AND `origin/develop` tiene la fila `0203`, y la rama `feature/0203-single-id-sequence` apunta a la `develop` publicada
- AND si `develop` local tenía también la fila `0204` sin publicar y libre en `origin`, escribe antes `push: también publica 1 commit de 'develop' que no es de la 0203:` y `- <hash> <asunto>`
- AND relanzado con la fila sin marcar, porque no está en el `ROADMAP.md` 3.0 o está `⏸️`, escribe `id: 0203 ya estaba en origin/develop; nada que publicar`, no hace push y sale con 0; con la fila ya `🔄`, para como en «Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración»
- AND si el worktree donde está `develop` tiene cambios sin commitear, escribe `destino con cambios: <ruta>; límpialo y relanza sdd id claim`, no toca nada y sale con 1

#### MODIFIED — Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración

- GIVEN un proyecto en modo `sequence` con el remoto `origin`, la integración `develop` y `merge.push: true`; en `origin/develop`, `ROADMAP.md` con la fila `| 0427 | — | **Now solo lleva lo arrancado…** | ⏳ | — | M |` en `## Next` y una `🔄` 0399 en `## Now`; `develop` local por detrás de `origin/develop`; y la rama `feature/0427-now-started-next-pending` sin commits propios ni cambios sin commitear
- WHEN se ejecuta `sdd id claim` desde el worktree de esa rama
- THEN escribe, en este orden, `id: 0427 ya estaba en origin/develop` y `roadmap: la 0427 pasa a 🔄 en Now; publicada en origin/develop`, y sale con 0
- AND `origin/develop` lleva el commit `docs(roadmap): la 0427 arranca` sobre el `origin/develop` de antes, con la fila `🔄` en `## Now` tras la 0399 y sin ella en `## Next`; el resto de `ROADMAP.md` no cambia, y `sdd roadmap check` sobre él escribe `Roadmap válido`
- AND la rama apunta a ese commit
- AND con la fila `⏳ Ana`, queda `🔄 Ana`, junto a las demás `🔄 Ana` de Now
- AND con la fila `⏳ Ana` y la 0399 `🔄` sin persona como única fila de Now, la 0427 `🔄 Ana` entra por delante de la 0399, y `sdd roadmap check` escribe `Roadmap válido`
- AND con la fila ya `🔄`, `✅` o `🧪` en `origin/develop`, escribe `la 0427 ya está en curso: la arrancó Ana el 2026-12-29 a las 10:15`, no toca `develop` local ni la rama, no hace push y sale con 1, también si quien la arrancó es la misma persona o la rama tiene trabajo propio; el nombre y la hora (la local de quien lo lee) son los del commit que puso el `🔄` o, si nunca lo tuvo, los del que puso el `✅` o el `🧪`; si ningún commit lo enseña, escribe `la 0427 ya está en curso en origin/develop`
- AND si dos clones la arrancan a la vez, uno publica el `🔄` y sale con 0, y el otro para con ese error
- AND una fila `🔄` no caduca: solo la suelta quien cambia su estado en el roadmap
- AND con la fila `🔄`, `✅` o `🧪` en `origin/develop` y sin `merge.push: true`, o con la fila `⏸️`, o sin fila de la `0427`, escribe solo `id: 0427 ya estaba en origin/develop; nada que publicar`, no hace push y sale con 0
- AND con la fila `⏳` de la 0427 en `## Later`, escribe `roadmap: la 0427 está en Later; no se marca: súbela a Next con su brief` y no publica nada; con dos filas `0427`, escribe `roadmap: la 0427 no es una sola fila de Next; no se marca`
- AND con un estado no reconocido en otra fila de `ROADMAP.md`, o con otra `⏳` en Now de un proyecto sin migrar, marca igual y solo mueve la fila de la 0427: las demás filas no cambian de sitio
- AND con la fila `⏳` de la 0427 en `## Now` (sin migrar), la marca `🔄` y la coloca como si viniera de Next
- AND si la rama tiene trabajo propio (commits por delante de `develop` o cambios en ficheros con seguimiento; un fichero sin seguimiento no cuenta), escribe `roadmap: la rama tiene trabajo propio; la 0427 sigue ⏳ y la cierra el cierre`, no marca ni publica nada por el marcado y la rama no avanza
- AND con renumeración (la `0427` ya la tiene otro y pasa a `0430`), el commit `chore(roadmap): la 0427 pasa a 0430` va antes que `docs(roadmap): la 0430 arranca`, los dos en el mismo push, y escribe `id: la 0427 ya la tiene otro en origin/develop; la 0427 pasa a 0430`, `roadmap: la 0430 pasa a 🔄 en Now; publicada en origin/develop`, `rama: …` y `worktree: …`, en este orden
- AND si el push se rechaza porque el remoto avanzó, el reintento rehace el marcado sobre el `develop` integrado, con un solo commit de marcado; lo mismo si lo rechaza porque otro push tiene la rama bloqueada; tras 3 intentos sale con 1, no escribe línea `roadmap:` y `develop` local vuelve al commit de antes del claim
- AND con la integración protegida o sin `merge.push: true`, el commit queda en `develop` local, escribe `roadmap: la 0427 pasa a 🔄 en Now de 'develop' local, sin publicar` tras la línea `push:` de la etiqueta, y la etiqueta `sdd-id/0427` apunta a `develop` local con el marcado
- AND si el worktree donde está `develop` tiene cambios sin commitear, escribe `destino con cambios: <ruta>; límpialo y relanza sdd id claim`, no toca nada y sale con 1
- AND en modo `tracker`, en la rama `feature/4711-export` con la fila `4711` `⏳` en Next, no reclama, no numera ni etiqueta: escribe solo `roadmap: la 4711 pasa a 🔄 en Now; publicada en origin/develop` y sale con 0; con `--id 4711` en una rama sin número, igual; sin id en la rama ni `--id`, el `UsageError` vigente; en `feature/0000-x`, `roadmap: la 0000 no es una sola fila de Next; no se marca`; con la fila ya `🔄`, `✅` o `🧪` en `origin/develop`, para con el mismo error que en `sequence`; protegido o sin `merge.push: true`, deja el marcado en `develop` local, sin etiqueta
- AND con el roadmap 2.x (`.docs/sdd/roadmap.md`) no marca nada ni escribe línea `roadmap:`
