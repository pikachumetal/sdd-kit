---
kit_version: 3.0.6
lane: feature
id: 20261203-120506-feature-0819-hyperlink-own-look
task: 0819
mode: full
date: 2026-12-03
---

# Ticket para el kit — feature 0819: delta MODIFIED viejo tras integrar la base y merge bloqueado por un checkout ajeno

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback (antes de la compactación:
  sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-plan-writing, sdd-implement, sdd-implement-native)
- Proyecto: aplicación web con backend .NET y frontend React, editor de documentos embebido con parches propios,
  equipo pequeño
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 y Opus 5.5 (revisión de spec, tres ejes de la revisión final, re-revisión)
- Coste en reloj: 6,52 h frente a 8,5 h estimadas
- Coste en tokens: 220.116.256 del hilo y 12.666.340 de subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un MODIFIED escrito antes de integrar la base borra lo que la base añadió al requisito

- **Qué pasó**: la spec traía dos `MODIFIED` de una capacidad, escritos sobre el texto del requisito antes de
  integrar la base. La base añadió después otro elemento a la misma lista del requisito. `sdd capability check` y
  `sdd capability merge` no dijeron nada; lo encontró el eje Spec de la revisión final: archivar habría sustituido el
  requisito y borrado lo que trajo la base.
- **Fuente**: `.docs/sdd/sdd-kit.json` → `"version": "3.0.6"`; informe del eje Spec de la revisión final (Important 1);
  `tasks.md` de la feature, línea `Pasada de fix:`.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 3 («The capability delta») y `cli` `capability check`;
  también `skills/sdd-validate/SKILL.md`, que no pide revisar los MODIFIED tras integrar la base.
- **Por qué el kit no lo evitó**: el check valida la forma del delta, no que el requisito vivo siga siendo el que el
  MODIFIED tenía delante al escribirse.
- **Coste**: un hallazgo Important y su arreglo en la pasada de fix, ~15 min (`tasks.md`, `Pasada de fix:`).
- **Propuesta**: que `sdd capability merge --dry-run` o `check` compare cada `MODIFIED` con el requisito vivo y avise
  cuando el vivo tenga frases que el delta ni conserva ni cambia; o que `sdd merge --sync` avise si la base tocó un
  requisito que un `MODIFIED` de la rama sustituye.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un `MODIFIED` cuyo requisito vivo gana una frase en la base tras escribirse WHEN se
  corre `sdd capability check` THEN avisa del requisito y de la frase que el delta perdería.

### 2. `destino sacado` sin salida cuando el cambio ajeno no es de nadie presente

- **Qué pasó**: `sdd merge --check` paró con `destino sacado: el checkout de 'dev' … tiene cambios sin commitear`, por
  un fichero de herramientas que otra persona o sesión cambió en el checkout principal. La receta prohíbe `stash`,
  `reset` o commit de lo ajeno. Con el «sí» de la persona, el agente copió el fichero aparte, lo devolvió a su versión,
  mergeó y lo restauró idéntico (mismo sha256).
- **Fuente**: salida de `sdd merge --check --project-root <worktree>`; `references/merge-recipe.md`, tabla «Its
  outputs», fila `destino sacado`.
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md`, «Its outputs», y `cli` `merge`.
- **Por qué el kit no lo evitó**: el script ya sabe fusionar en un worktree temporal `merge-<id>`, pero con el
  checkout del destino sucio se niega en vez de usar esa vía y dejar el checkout sin tocar.
- **Coste**: dos turnos con la persona y ~10 min.
- **Propuesta**: con el checkout del destino sucio, que `sdd merge` fusione en el worktree temporal y publique, y avise
  de que el checkout local queda detrás de su remoto, sin tocar los cambios ajenos.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN el checkout del destino con un fichero cambiado sin commitear WHEN se corre
  `sdd merge --push` THEN fusiona en un worktree temporal, publica, y el fichero ajeno sigue cambiado y sin tocar.

### 3. Un rojo por carga con la paralelización de la gate no tiene receta

- **Qué pasó**: la gate de E2E salió con 3 rojos y 11 sin correr por el tope global, con la máquina cargada. Tras el
  rojo, la regla de rehacer «los tests que fallaron y los que no corrieron» volvió a fallar igual con la misma
  paralelización; con un solo worker pasaron todos. El agente lo decidió sin paso del kit que lo cubriera.
- **Fuente**: `walkthrough.md` de la feature, §4.1.
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md`, «Running a gate», punto 3.
- **Por qué el kit no lo evitó**: el punto 3 no distingue un rojo de recursos de uno del código; el contraste de
  `merge-recipe.md` («A red suite») sí lo hace, pero solo tras el sync.
- **Coste**: dos pasadas de E2E de 5 min y una de 12 min (`walkthrough.md`, §4.1).
- **Propuesta**: llevar al punto 3 de «Running a gate» el contraste de «A red suite» (el fichero solo, en la rama y en
  la base) antes de repetir con otra paralelización, y que la línea `Gate:` diga la paralelización con que pasó.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un E2E rojo por un plazo con 3 workers que pasa solo WHEN se aplica el punto 3
  THEN la receta pide el contraste y la línea `Gate:` dice con cuántos workers quedó en verde.

## Lo que hice por iniciativa propia

- Para rehacer los sha256 de una cadena de parches que la base también cambió, sin el original a mano, deshice sobre el
  fichero instalado las ediciones de la rama, probando cada aparición de un reemplazo repetido, hasta dar el sha256
  original conocido. Funcionó: los hashes intermedios cuadraron con los de la base.
- Para la validación manual, una sonda recorrió el guion en el editor real y sacó las capturas con las que se armó una
  guía en PDF con marcas de dónde pulsar. La persona validó con ella sin preguntar.

## Funcionó, no tocar

- `sdd merge --sync` detectó la colisión de número de una ADR con la base antes de fusionar.
- El contraste de «A red suite» de `merge-recipe.md` separó dos rojos de la base de la rama en minutos.
- La revisión final en tres ejes encontró dos hallazgos reales que los tests no veían.

## Menores

- La ADR se numeró tras la más alta de la rama, no de `origin/<integración>`: el sync la rechazó dos veces (0009 y
  0010 ya existían) — `skills/sdd-archive/SKILL.md` paso 3, «ADR».
- El kit cambió de 3.0.5 a 3.0.6 a mitad de la sesión; las rutas de las referencias cambiaron sin aviso — no
  localizado.
