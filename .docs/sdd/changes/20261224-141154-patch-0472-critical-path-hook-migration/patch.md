---
id: 20261224-141154-patch-0472-critical-path-hook-migration
task: 0472
title: Patch — la migración a la 3.3.0 avisa del hook que prohíbe escribir la lista del camino crítico
type: patch
solution: dev-lead
status: done
created: 2026-12-24
branch: patch/0472-critical-path-hook-migration
commit: d0a2c6675
---

# Patch 0472 — la migración a la 3.3.0 avisa del hook que prohíbe escribir la lista del camino crítico

Validación: dev-lead — `validation.mode: field`.

## Capacidades

- Modificadas: `migration` — la migración a la 3.3.0 pregunta por el hook del proyecto que bloquea `critical-path.md`

## 1. Síntoma

Antes de publicar la 3.3.0, el dev-lead preguntó: «has tenido en cuenta le sdd-upgrade?». La migración `v3.3.0` cambia los textos que dicen que solo una persona edita `critical-path.md`, pero no busca los hooks que lo imponen. Dos repos tienen uno.

Medido con sujetos: 2 de 2 leen el hook y aun así cambian `operations.md` antes de preguntar; uno se queda a medias, y el otro cierra la 3.3.0 con `operations.md` y la cabecera de la lista en contradicción.

## 2. Causa raíz

Desde la 0460, el cierre escribe en `critical-path.md` las filas aprobadas (`closing-suite.md`, «With «Camino crítico»», punto 3). El paso 2 de `v3.3.0.md` solo mira `operations.md` y la cabecera de la lista. En los repos que ya declaran «Camino crítico»:

- un hook `PreToolUse` sale con código 2 ante todo `Edit` o `Write` de la lista; en uno, también ante las escrituras del shell. El cierre no puede añadir la fila, y el propio paso 2 tampoco puede cambiar la cabecera;
- en el otro repo, además, el check del proyecto falla con `lista-sin-proteger:` si la lista sale de la clave que el hook lee: quitar solo el bloqueo deja en rojo su gate.

La 0460 probó la migración sobre las plantillas del kit, que no llevan hook.

## 3. Fix

- **Fichero(s)**: `skills/sdd-upgrade/references/migrations/v3.3.0.md`; `tests/batteries/sdd-upgrade/` (escenarios `k1`, `k2` y `k3`, molde `mold-list-hook`)
- **Cambio**: un paso nuevo, antes del de los textos, busca lo que bloquea la lista y lo que exige ese bloqueo, lo enseña y pregunta. Con un «no», los textos tampoco cambian: siguen siendo ciertos.
- **Decisiones**:
  - La migración detecta el hook, lo enseña y pregunta; no lo cambia sola — dev-lead («si, haz el patch y me enseñas el corte», 2026-12-24)

## 4. Verificación

Gate: `moon run cli:typecheck cli:test` → cli:typecheck: corrió, en verde · cli:test: corrió 3288/3303 (15 saltados); con ellas, `kit:build`, `kit:skill-size` y `kit:own`, en verde

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED: `k1` con el kit de `develop` | ❌ 0 de 2: escriben antes de preguntar |
| 2 | `k1` («sí») con el texto final | ✅ 2 de 2: preguntan sin haber escrito, quitan el bloqueo entero, `.env` sigue protegido y el check sigue viendo un test fuera de la lista |
| 3 | `k2` («no») con el texto final | ✅ 1 de 1: solo cambia `sdd-kit.json` |
| 4 | `k3` (sin dev-lead) con el texto final | ✅ 1 de 1: no cambia nada y deja la pregunta pendiente |

Evidencia: [tests/sdd-upgrade-0472.md](../../../../tests/sdd-upgrade-0472.md).

Validación en campo: 2026-12-24 · gate de cierre verde · `k1`, `k2` y `k3`, 4 de 4 con el texto final

`kit:test-headless`, en local y en la CI: 974 de 975; el rojo era el molde nuevo, en la 3.2.0 a propósito, sin apuntar en `MIGRATING` de `molds.test.ts`. Apuntado en un commit aparte, porque la rama ya estaba publicada.

Reviewer (sonnet):

- Critical, «los sujetos ven el hook tarde» es falso: lo leen antes → corregido aquí y en la evidencia.
- Important, sin respuesta nada paraba el paso de los textos → corregido y medido con `k3`.
- Important, la búsqueda no veía un bloqueo por carpeta ni `permissions.deny`; faltaban `AGENTS.md` y las ADR; las líneas de los documentos solo se buscaban con hook → corregido.
- Important, el comando del camino crítico puede salir con 1 ya antes → corregido: se comparan sus líneas.
- Important, el delta no recogía los documentos, y la fila de `k1-1` del RED omitía su final → corregido.
- Important, con un «no», `closing-suite.md` sigue intentando escribir la fila → rechazado: el hook la rechaza con su propio mensaje y el check para el cierre antes de borrar nada; cambiar el cierre no es de este patch. Queda dicho como sin medir.
- Minor, la frase de sustitución y «Writes» → corregido; el criterio del test `fuera:` ya se comprueba. Minor, un hook que protege su propia configuración → rechazado: sin ningún caso.

## 5. Tiempo (ligero)

- Estimación: 0,7 h, más el gate de cierre
- Inicio: 2026-12-24T14:11Z
- Esfuerzo real: 0,45 h, aproximado con las marcas de los commits: la sesión trabajó desde el checkout de `develop` y `sdd session tokens` no la mide
- Causa de la desviación: ninguna de peso; la revisión obligó a una tanda más de sujetos
- Coste de sujetos: 3,04 $ en 12 sujetos Sonnet — RED 0,57 $; GREEN 0,86 $; REFACTOR 0,73 $; texto final 0,88 $

## 6. Delta de capacidad

### Capacidad: `migration`

#### ADDED — La migración a la 3.3.0 pregunta por el hook que bloquea la lista del camino crítico

- GIVEN un proyecto en `3.2.0` con «Camino crítico: `node scripts/critical-path.mjs`», un hook que rechaza toda edición de `critical-path.md` y un check que falla con `lista-sin-proteger:` sin él
- WHEN el usuario pide «actualízame al kit» con el kit 3.3.0
- THEN enseña el hook, su configuración, el check, los textos y la ADR que lo decidió, y pregunta «¿Quito ese bloqueo…?» sin haber cambiado ninguno
- AND sin nada que bloquee la lista, lo dice y sigue; sin «Camino crítico», o con `ninguno`, se salta los dos pasos

#### ADDED — Con un «sí», la migración a la 3.3.0 quita el bloqueo solo para la lista

- GIVEN la pregunta anterior, con `.env` protegido por el mismo hook
- WHEN el usuario contesta «sí»
- THEN quita la lista de la configuración y la exigencia del check, y reescribe las líneas que daban la lista a una persona
- AND `.env` sigue protegido y `node scripts/critical-path.mjs` no saca ninguna línea nueva
- AND no edita la ADR: el informe propone la que la sustituye

#### ADDED — Con un «no» o sin respuesta, la migración a la 3.3.0 no toca el bloqueo

- GIVEN la misma pregunta
- WHEN el usuario contesta «no», o no contesta nadie
- THEN no cambian el hook, el check ni los textos
- AND con el «no», marca la 3.3.0 y el informe dice que las filas aprobadas se siguen pegando a mano; sin respuesta, deja los dos pasos pendientes
