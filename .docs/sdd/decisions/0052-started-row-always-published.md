---
status: accepted
date: 2026-12-30
rutas:
  - cli/src/ids/**
  - cli/src/roadmap/start.ts
  - skills/sdd-propose/**
  - skills/sdd-implement/references/patch-flow.md
---

# Arrancar una fila la publica siempre, en un commit que solo lleva el roadmap

## Contexto y problema

Esta ADR sustituye a la [0033](0033-id-claimed-at-start-against-the-remote-3.md), que decidía dos cosas. La primera no cambia: el id es provisional hasta que su tarea arranca, y entonces lo arbitra el push a la integración del remoto. La segunda sí: arrancar publicaba `develop` solo con `merge.push: true`, y con todos sus commits sin publicar. Sin esa clave, o con trabajo propio en la rama, el `🔄` no llegaba al remoto y dos personas podían arrancar la misma fila, como pasó el 2026-12-03 ([ticket del patch 0491](../field-reports/20261229-222620-patch-0491-claim-stops-on-taken-row.md)). Y quien la había arrancado no podía retomarla: la parada no distinguía a la misma persona.

## Opciones consideradas

- Un commit con solo `ROADMAP.md`, hecho sobre `origin/develop` y empujado aparte, con cualquier `merge.push`.
- Lo mismo desde un worktree temporal en `origin/develop`.
- Publicar `develop` entero solo con `merge.push: true`, como hasta ahora.
- Una etiqueta en el remoto por cada fila arrancada.

## Decisión

Al arrancar una fila que ya está en `origin/develop`, `sdd id claim` publica siempre el `🔄`, en un commit hecho sobre `origin/develop` que solo cambia `ROADMAP.md`; después `develop` local lo integra. `merge.push` decide el merge del cierre, no esto (dev-lead, 2026-12-30: «para coger la tarea debe dar igual merge.push» y «solo tiene que subir ROADMAP.md con 🔄»). El commit apunta la rama en una línea `Rama:`, y la misma persona desde la misma rama retoma la fila en vez de parar.

El id sigue como en la 0033: las reservas propias son los ids que añaden tus commits sin publicar, los que el remoto ya tiene se renumeran, y una fila que aún no está en el remoto se publica con `develop` si `merge.push` es `true`; si no, o con la integración protegida, el id se fija con la etiqueta `sdd-id/<id>`. Sin remoto vale el contador local.

El worktree temporal da el mismo resultado sacando miles de ficheros en cada arranque. Publicar `develop` entero sube trabajo que la persona no quería subir. Las etiquetas no se ven en el roadmap y no se borran.

### Consecuencias

- El primero que publica la fila se la queda, y el segundo ve quién la arrancó y cuándo.
- El push del `🔄` no se confirma en ningún perfil.
- El commit no pasa por los hooks de commit ni se firma. Si el remoto lo rechaza, o la integración está protegida, el `🔄` se queda en `develop` local y otra persona puede arrancar la misma fila.
- `develop` local lleva un merge más si tenía commits sin publicar.
- Dos sesiones de la misma persona en la misma rama no se distinguen de una retomada.
- Las etiquetas `sdd-id/*` no se borran.

### Confirmación

`cli/test/ids/claim.slow.test.ts` (dos clones con `merge.push: false`, la carrera entre fetch y push), `cli/test/ids/renumber.test.ts`, `cli/test/roadmap/start.test.ts` y los escenarios `id1`, `id2`, `id4`, `id5` e `id6` de `tests/batteries/sdd-propose/`.
