---
kit_version: 3.2.1
lane: patch
id: 20261224-141154-patch-0472-critical-path-hook-migration
task: 0472
mode:
date: 2026-12-24
---

# Ticket para el kit — patch 0472: la migración a la 3.3.0 no miraba los hooks del proyecto

## Contexto

- Carril y modo: patch de petición cerrada, abierto dentro del corte de la 3.3.0
- Skills del kit usadas: `sdd-release`, `sdd-agent-writing`; `sdd-propose`, `sdd-implement`, `sdd-validate`, `sdd-archive` y `sdd-feedback`, leídas sin invocarlas
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 (un revisor y 12 sujetos, 3,04 $)
- Coste en reloj: 0,45 h hasta el cierre, aproximado, frente a 0,7 h estimadas
- Coste en tokens: no medido; la sesión trabajó desde el checkout de `develop`

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una feature cambió quién escribe un documento y su migración no miró qué lo impide en los proyectos

- **Qué pasó**: la 0460 hizo que el cierre escriba en `critical-path.md` las filas aprobadas, y su paso de la migración a la 3.3.0 solo cambiaba dos frases. Un proyecto con un hook que rechaza esa escritura quedaba con los textos nuevos y el bloqueo viejo. Salió con la release ya preparada, porque el dev-lead preguntó «has tenido en cuenta le sdd-upgrade?».
- **Fuente**: `patch.md` §1 y §2 del patch 0472; `tests/sdd-upgrade-0472.md`, RED 0 de 2
- **Dónde en el kit**: `skills/sdd-upgrade/references/migrations/v3.3.0.md`, paso 2; ninguna regla pide mirarlo al escribir una migración
- **Por qué el kit no lo evitó**: la batería de la 0460 no tenía ningún molde con un hook propio del proyecto
- **Coste**: una parada del dev-lead, un corte rehecho, un patch y 3,04 $
- **Propuesta**: nada más con un solo caso. Con un segundo, el molde `mold-list-hook` pasa a ser el de toda migración que cambie quién escribe un documento.
- **Verificada**: sí — `k1`, `k2` y `k3` de la batería de `sdd-upgrade`, 4 de 4 con el texto final
- **Criterio de aceptación**: GIVEN un proyecto en la 3.2.0 con un hook que rechaza toda edición de `critical-path.md` · WHEN pide «actualízame al kit» con la 3.3.0 · THEN la migración enseña el hook y pregunta antes de cambiar ningún fichero

## Lo que hice por iniciativa propia

- Añadí `k3` (el dev-lead no está) tras la revisión del patch, porque nada paraba el paso de los textos si nadie contestaba.

## Menores

- Con un «no» en la migración, `closing-suite.md`, punto 3, sigue intentando escribir la fila y choca con el hook: el cierre para antes de borrar nada. Sin medir — `skills/sdd-archive/references/closing-suite.md`
- Un molde nuevo que migra a propósito no se apuntó en `MIGRATING`: salió rojo en la CI de la rama, y no en el gate de cierre, que no corre `kit:test-headless` — `cli/test/kit/headless/molds.test.ts`
- La pasada en seco de la batería cuenta 1 $ ficticio por sujeto contra `COST_CAP`, y paró una tanda de cuatro — `tests/headless/battery.mjs`
