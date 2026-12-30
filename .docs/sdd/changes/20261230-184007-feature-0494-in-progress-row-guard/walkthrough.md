---
id: 20261230-184007-feature-0494-in-progress-row-guard
feature: 0494
title: Walkthrough — Una fila en curso no la cogen dos, se puede retomar y avisa si está parada
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-30
---

# Walkthrough — Una fila en curso no la cogen dos, se puede retomar y avisa si está parada

## 1. Cambios realizados

- **Arrancar publica siempre la fila, y quien la arrancó la retoma** (`a3aae9b5b`): `cli/src/ids/start-commit.ts` hace un commit con solo `ROADMAP.md` sobre `origin/develop`, y `cli/src/ids/claim.ts` lo empuja con cualquier `merge.push`. El commit apunta la rama en `Rama:`, y `cli/src/roadmap/start.ts` reconoce a la misma persona en la misma rama.
- **Aviso de fila parada** (`9c524df5e`): `cli/src/roadmap/stale.ts` cuenta los días laborables desde el último commit de la fila, y `sdd roadmap check` avisa a partir de 4.
- **Documentos** (`c6cb357f0`): la guía de uso, `PRODUCT.md`, la fila de deuda de la integración protegida y la evidencia en `tests/sdd-propose-0494.md`.
- **Revisión final** (en el commit de cierre): retomar una fila que cambió de número al arrancar, un id con caracteres de expresión regular que tumbaba `roadmap check` y el reintento del push en `tracker`.
- ADR: arrancar publica siempre el `🔄`, en un commit propio y con cualquier `merge.push` → decisions/0052-started-row-always-published.md
- Dos avisos para el changelog de la release: con `merge.push: false`, el `🔄` sube ahora a `develop`; y una fila que ya estaba en curso no lleva la rama apuntada, así que retomarla para una vez y el agente pregunta. Si su `🔄` solo está en local y la fila está `⏳` en el remoto, relanzar `sdd id claim` desde su rama la publica y la apunta.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2 h
- Esfuerzo real: 1,31 h — reloj de la sesión 2,38 h desde 2026-12-30T18:31Z, sin 56 min de espera al dev-lead (6 esperas), sin 0,13 h de espera a procesos (3 esperas)
- Desviación: -0,69 h (-35 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir por task; la espera grande (18:45Z, 41 min) es del dev-lead y ya va descontada
- Compactación: sí, en la Task 2 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 28.259.722 — claude-opus-5-6 28.259.722
- Tokens de subagentes: 7.644.395 en 7 despachos — Review spec 0494 técnica claude-sonnet-5-6 201.859 / 1 min; Revisión final 0494: Código claude-sonnet-5-6 1.811.954 / 8 min; Re-revisión 0494 claude-opus-5-6 1.443.293 / 9 min; Review spec 0494 dominio claude-opus-5-6 248.054 / 1 min; Revisión final 0494: Arquitectura claude-opus-5-6 1.660.633 / 5 min; Segunda ronda spec 0494 claude-sonnet-5-6 599.735 / 1 min; Revisión final 0494: Spec claude-opus-5-6 1.678.867 / 11 min
- Coste de la sesión: 24,63 $ (hilo 16,66 $ + subagentes 7,96 $)
- Coste de sujetos: 2,60 $ en 9 sujetos sonnet — campaña de la 0494 2,60 $
- Review de spec: 2 revisores y una segunda ronda · hallazgos 29, aceptados 29 → review.md

## 3. Desviaciones del plan

- Los tests lentos de retomar iban en un fichero y son cinco: uno solo pasaba de 230 s.
- `claim-resume-renumbered.slow.test.ts` y los controles `id1`, `id2` e `id4` con la CLI arreglada salen de la revisión final.

### Decisiones tomadas sin el dev-lead

- Los tests de retomar se reparten en varios ficheros, con el molde en `two-clones.ts` — Vitest reparte por fichero — ficheros que borrar al cerrar
- El fallo de `id6` es de la CLI y no de la skill — los dos sujetos vieron su nombre en el error y siguieron — lo confirmó el GREEN
- Las skills no se editan — `id6` y `id5` salen 2/2 sin tocarlas — un sujeto que no retome, con n = 2
- Un conflicto con el remoto para antes de publicar el `🔄` — lo fija el Approach de la spec aprobada — con `develop` local en conflicto, la fila no se publica hasta resolverlo, y el error lo dice
- Un arranque antiguo sin `Rama:` que no se puede publicar sigue parando — la spec manda parar sin esa línea; el aviso del changelog se acota — quien actualice con una fila así tiene que decir que es suya
- `claim.ts` se queda en un fichero de unas 480 líneas — partirlo no cambia lo que hace y movía 200 líneas justo antes del merge — cuesta más leerlo
- `plumb` no se junta con `runGit` — necesita entrada y el texto sin recortar — sin coste
- Un push que falla por red o credenciales se trata como integración protegida — ya era así — la fila queda «sin publicar» sin decir el motivo
- Al renumerar dos filas propias a la vez, la segunda queda apuntada a la rama de la primera — solo con dos filas sin publicar y `--id` a mano — retomar la segunda para
- Dos ramas de la misma persona que solo difieren en el id cuentan como la misma — solo con `--id` a mano — retomas tu propia fila desde otra rama tuya
- `newClaim` devuelve `tracker` dos veces — sin efecto en lo que hace — sin coste

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 3655/3670, 15 saltados · 2 min 7 s · configuración: la del gate · sobre `c6cb357f0`. Tras los arreglos, con `--base c6cb357f0`: 3658/3673, 15 saltados, 1 min 58 s, sobre el commit de cierre
- `moon run kit:test-headless` → 1200/1200 en 10 min 27 s, con la misma suite de otra sesión a la vez y la CPU al 100 %
- Tests lentos de `ids` → 63/63
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 21/21 en 2 min 45 s · borrados: los 4 de `ids/claim-local-start.slow.test.ts`, los 5 de `ids/claim-publish-only.slow.test.ts`, los 4 de `ids/claim-resume.slow.test.ts`, los 3 de `ids/claim-resume-unpublished.slow.test.ts` y los 5 de `ids/claim-resume-renumbered.slow.test.ts`

### 4.2 Smoke / tests

- Validación en campo: 2026-12-30 · gate en verde · smoke con la CLI construida, un remoto *bare* y dos personas, repetido tras los arreglos · 9 sujetos · revisión final en tres ejes y re-revisión, sin nada sin revisar

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Arrancar publica solo el `🔄`, con `merge.push` en `false`, en `true` y sin la clave | ejecución real | un commit que solo cambia `ROADMAP.md`; `merge: feature/0900` sigue sin publicar |
| La segunda persona para y ve quién la arrancó | ejecución real | sale con 1, «la arrancó Ana el 2026-12-30 a las 21:43» |
| Dos arranques a la vez | ejecución real | gana uno, con un solo commit en el remoto |
| Con trabajo propio en la rama también se publica | ejecución real | publicada, y la rama no se mueve |
| Retomar desde la misma rama | ejecución real | sale con 0, «ya es tuya; sigue» |
| La misma persona desde otra rama para | ejecución real | sale con 1 |
| Retomar tras cambiar de número, en `tracker`, desde otro clon, sin remoto y sin publicar | suite | pasan |
| `develop` local que no puede integrar lo publicado | suite | sale con 0, lo dice y deja `develop` igual |
| Reasignada a otra persona, terminada, `.mailmap` | suite | pasan |
| Una fila sin commits avisa y no cambia el código de salida | ejecución real | «la 0942 (Ana) lleva 9 días laborables sin commits» y sale con 0; con un commit de ayer, calla |
| Sábado y domingo no cuentan, ramas remotas, `10942` | suite | pasan |
| El agente retoma la fila sin preguntar de quién es | ejecución real | `id6` 2/2 |
| El agente para en la de otra persona | ejecución real | `id5` 2/2 |
| El agente arranca, renumera y usa el id de su rama | ejecución real | `id1`, `id4` e `id2`, 1/1 cada uno |

### 4.3 Residuales / deuda generada

- La integración protegida, en «En espera» de `debt.md`.

## 5. Aprendizajes

- Reconocer algo por el nombre de la rama tiene que contar con que la propia CLI la renombra al renumerar → test unitario «is own from the same branch with another id» de `cli/test/roadmap/start.test.ts`

Retro: sin señales

## 6. Adendas
