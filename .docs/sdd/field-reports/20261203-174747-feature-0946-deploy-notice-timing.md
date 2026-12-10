---
kit_version: 3.0.6
lane: feature
id: 20261203-174747-feature-0946-deploy-notice-timing
task: 0946
mode: lite
date: 2026-12-03
---

# Ticket para el kit — feature 0946: aviso de despliegue y reapertura del editor

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: sdd-propose (vía tarjeta de plan aprobada), sdd-implement, sdd-implement-native, sdd-verify,
  sdd-validate, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web interna, backend .NET y frontend React, monorepo con moon, una persona y varias sesiones de
  agente en paralelo
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: un revisor final de otro proveedor (Codex)
- Coste en reloj: 2,80 h frente a 3 h estimadas (−7 %)
- Coste en tokens: 108.113.976 tokens del hilo

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd roadmap publish` deja la fila commiteada en el `dev` local sin subirla ni avisar

- **Qué pasó**: `sdd roadmap publish` commiteó la fila en el checkout local del destino, el push no ocurrió y la
  salida no lo dijo. La siguiente publicación salió con `dev cambió ROADMAP.md desde tu base: integra dev antes de
  publicar` y `exit 1`; hubo que rebasar a mano en el checkout del destino, resolver el conflicto de `ROADMAP.md` y
  subir.
- **Fuente**: transcript de la sesión, salida de `node <kit>/cli/bin/sdd.js roadmap publish --project-root …` en zsh;
  walkthrough de la 0946 §5, línea `Retro: error que cazaría un chequeo → ticket del kit`.
- **Dónde en el kit**: `cli/` orden `roadmap publish`; lo llama `skills/sdd-roadmap/SKILL.md` y la regla de
  reservar ids con fila publicada.
- **Por qué el kit no lo evitó**: el comando no comprueba que el commit local llegó al remoto antes de dar éxito.
- **Coste**: unos 15 min de rebase y conflicto, sin respaldo en commit.
- **Propuesta**: tras el commit, `roadmap publish` hace push y, si falla o no hay remoto, sale con código distinto de
  0 y una línea `push: no hecho: <motivo>`; nunca deja un commit local sin decirlo.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un remoto que rechaza el push WHEN `sdd roadmap publish` THEN sale con código ≠ 0
  y escribe `push: no hecho`, y el `dev` local no queda por delante del remoto sin aviso.

### 2. El rojo heredado de la base solo se descubre en el paso 6 del cierre

- **Qué pasó**: tras `sdd merge --sync`, `frontend:check` dio rojo por un `Unhandled Rejection` de un test de otra
  feature ya fusionada, con todos sus tests en verde. El contraste (fichero solo en la rama y en un worktree
  desapegado de la base) mostró el mismo rojo sin la rama; el cierre se paró a pedir permiso al dev-lead para fusionar
  encima.
- **Fuente**: salida de `mini-corre 'moon run … frontend:check …'` (código 1, `Vitest caught 1 unhandled error`) y de
  `pnpm exec vitest run <fichero>` en los dos worktrees (código 1, 19/19 verdes).
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 6 y `references/merge-recipe.md` «A red suite»; «The base's
  CI» no aplica si el proyecto declara `ninguna`.
- **Por qué el kit no lo evitó**: la otra feature se fusionó con el mismo rojo; su cierre corrió la gate antes de su
  sync o la gate no se repitió tras ella, y nada en el kit lee la salud del destino antes del siguiente cierre cuando
  no hay CI.
- **Coste**: unos 20 min de contraste y una espera al dev-lead.
- **Propuesta**: `sdd merge` (o `--sync`) escribe en un fichero del repo el resultado de la última gate verde por sha
  del destino; el siguiente cierre lo lee y, si el destino no tiene una gate verde registrada, lo dice antes de correr
  la suya.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un destino cuyo último merge no registró gate verde WHEN otra rama corre `sdd
  merge --sync` THEN la salida dice `base: sin gate verde registrada en <sha>` antes de la suite.

## Lo que hice por iniciativa propia

- Validé en el entorno de preproducción con un navegador sin ventana y dos pestañas (una forzada como oculta),
  registrando con hora cada recarga y montaje del editor durante un despliegue real; el dev-lead lo eligió como
  validación. Funcionó y dejó evidencia en el walkthrough.

## Funcionó, no tocar

- `sdd merge --sync` integró la base sin conflictos y sin pasos a mano.
- `capability merge` sobre una copia fuera del repo detectó a tiempo una traducción que cambiaba el delta.

## Menores

- `sdd merge --push` publicó 2 commits del destino local que no eran de la rama; lo avisó en la salida, pero sin pedir
  confirmación — `cli/` orden `merge`.
- El ledger de rulings de `tasks.md` quedó partido en fragmentos al envolver líneas y hubo que reconstruirlo — no
  localizado.
