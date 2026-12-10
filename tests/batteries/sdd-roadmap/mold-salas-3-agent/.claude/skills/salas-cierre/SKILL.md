---
name: salas-cierre
description: Cierra un cambio de salas tras la revisión del código.
---

# salas-cierre

## 1. Pasada de arreglo

Solo con `revision.menores: arreglar` en `salas.json`.

- Arregla cada Crítico, Importante y Menor de la revisión.
- Un hallazgo que decides no arreglar es una decisión: anótala en `tasks.md` como `Final: Ruling:` con el coste si te equivocas.

## 2. Antes del commit

- Antes de commitear, resume al dev-lead en dos líneas qué cambia para el usuario.
- El commit lleva el id de la feature.

## 3. Lo que queda abierto

Solo con `revision.menores: anotar` en `salas.json`.

- Arregla cada Crítico e Importante.
- Cada Menor se adjudica en `tasks.md` como `Final: Ruling:` con el coste si te equivocas.
