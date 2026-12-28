---
kit_version: 3.0.6
lane: patch
id: 20261209-155306-patch-1027-reabrir-sin-cambios-sin-preparar
task: 1027
mode:
date: 2026-12-09
---

# Ticket para el kit — patch 1027: rojo intermitente tras `merge --sync` y merge que choca con un destino que se mueve

## Contexto

- Carril y modo: patch
- Skills del kit usadas: sdd-propose, sdd-roadmap, sdd-implement, sdd-validate, sdd-archive, sdd-feedback
- Proyecto: aplicación web con backend .NET y frontend React, varias personas y varias sesiones de agente en paralelo
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Codex (revisores del patch)
- Coste en reloj: 3,73 h frente a 2–3 h estimadas (+42 %)
- Coste en tokens: el de `sdd session tokens`, en el patch

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd merge` aborta con «no se pudo hacer fetch» cuando otra sesión actualiza la misma ref a la vez

- **Qué pasó**: el primer `sdd merge --push --verified-at <sha>` salió con `base: no se pudo hacer fetch de
  'origin'.`. Un `git fetch origin` inmediato mostró `! d51a132a2..30b4d85cb  dev -> origin/dev  (unable to update
  local ref)`: otra sesión del mismo repo actualizaba `origin/dev`. El segundo intento agotó sus 3 reintentos («push:
  'dev' sigue moviéndose en 'origin' tras 3 intentos; relanza el merge en un rato») y el tercero fusionó.
- **Fuente**: salida de `node <kit>/cli/bin/sdd.js merge --project-root <worktree> --push --verified-at <sha>` (zsh) y
  de `git fetch origin` en esta sesión.
- **Dónde en el kit**: `cli/` (`merge`, fase de fetch de la base); `skills/sdd-archive/references/merge-recipe.md`
  («Its outputs» no lista la salida de fetch fallido).
- **Por qué el kit no lo evitó**: el script reintenta el push cuando el destino avanza, pero no el fetch; la tabla de
  salidas no dice qué hacer con un fetch fallido.
- **Coste**: ~5 min y dos relanzamientos a mano; sin respaldo en commit.
- **Propuesta**: reintentar el fetch con espera corta ante `unable to update local ref` / `cannot lock ref`; añadir la
  salida a la tabla con «relanza; si persiste, comprueba la red».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN otra sesión actualiza `origin/<destino>` durante el fetch WHEN corre `sdd merge`
  THEN reintenta el fetch y no sale con «no se pudo hacer fetch» a la primera.

### 2. La receta del rojo pide la línea de error de la salida guardada, y un runner remoto solo guarda el resumen

- **Qué pasó**: tras `merge --sync`, la suite unitaria dio 1 fallo de 5492 (un test ya en la deuda como intermitente).
  La salida guardada solo traía la línea `[FAIL]` del test, sin la aserción, y la receta pide para la fila de deuda
  «su línea de error entera de la salida guardada». Solo y entero, verde en la rama y en la base.
- **Fuente**: `skills/sdd-archive/SKILL.md` paso 6 («A red suite»); log guardado de la pasada en la carpeta temporal
  de la sesión.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 6 y `references/merge-recipe.md` «A red suite».
- **Por qué el kit no lo evitó**: no pide guardar la salida completa del runner (o un informe por test) antes de
  lanzar las suites del cierre.
- **Coste**: ~10 min buscando la aserción en la máquina remota, sin éxito.
- **Propuesta**: en «After the sync merge», pedir que las suites guarden un informe por test (`--logger trx`,
  `--reporter junit`) o la salida completa, y que la fila de deuda diga «aserción no guardada» cuando falte.
- **Verificada**: sí — contrastado con el paso 6 de `skills/sdd-archive/SKILL.md`.
- **Criterio de aceptación**: GIVEN un rojo en la suite tras `--sync` WHEN se abre la fila «No se repite» THEN la
  salida guardada contiene la línea de la aserción, o la fila lo declara ausente.

## Lo que hice por iniciativa propia

- Amplié la fila de deuda existente del mismo test con la segunda aparición, en vez de abrir otra: evita duplicados.

## Funcionó, no tocar

- El aviso de `sdd merge` al publicar un commit de `dev` que no es de la rama (aquí, una fila de roadmap de otra
  sesión).
- El contraste rama/base en paralelo: resolvió el rojo en minutos.

## Menores

- `merge --sync` integró una base que luego volvió a moverse con código; `--verified-at` dejó pasar el merge sin otra
  pasada, como manda el proyecto — no localizado.
